// Forwards the wallet's {func, auth} to OpenZeppelin Channels, adding the API key, which
// stays on the server. Only the calls in lib/relay-policy.ts are forwarded; anything else is
// refused before it reaches Channels.
import { BASE_FEE, Keypair, Networks, Operation, TransactionBuilder, rpc, xdr } from '@stellar/stellar-sdk';
import { NextResponse, type NextRequest } from 'next/server';
import { allowedCall } from '@/lib/relay-policy';
import { relayerSecret } from '@/lib/relayer';

const CHANNELS_URL = process.env.CHANNELS_URL ?? 'https://channels.openzeppelin.com/testnet';
const RPC_URL = process.env.RPC_URL ?? 'https://soroban-testnet.stellar.org';
// An ML-DSA-65 auth entry is about 5 KB in base64; 32 KB leaves room without inviting abuse.
const MAX_BODY_BYTES = 32 * 1024;
const MAX_AUTH_ENTRIES = 4;

// Best effort: counters live per serverless instance, so this caps bursts, not global volume.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, { count: number; since: number }>();

function rateLimited(ip: string): number | null {
  const now = Date.now();
  for (const [key, entry] of hits) if (now - entry.since > WINDOW_MS) hits.delete(key);
  const entry = hits.get(ip) ?? { count: 0, since: now };
  entry.count++;
  hits.set(ip, entry);
  return entry.count > MAX_PER_WINDOW ? Math.ceil((entry.since + WINDOW_MS - now) / 1000) : null;
}

function refuse(status: number, error: string, headers?: HeadersInit) {
  return NextResponse.json({ success: false, error }, { status, headers });
}

// Channels answers these when it could not take the transaction at all, so sending it
// ourselves cannot double-spend the signed authorization. WAIT_TIMEOUT is not here: that
// transaction may already be on its way.
const FALLBACK_CODES = new Set(['FEE_LIMIT_EXCEEDED', 'POOL_CAPACITY', 'RELAYER_UNAVAILABLE', 'NO_CHANNELS_CONFIGURED']);

/**
 * Fallback relayer: a testnet account of ours (RELAYER_SECRET) that only pays fees. It
 * submits the call with the authorization exactly as signed and returns as soon as the
 * network accepts it; the wallet polls for the result, as it does with Channels.
 */
async function submitOurselves(secret: string, func: string, auth: string[]) {
  const server = new rpc.Server(RPC_URL);
  const relayer = Keypair.fromSecret(secret);
  const op = Operation.invokeHostFunction({
    func: xdr.HostFunction.fromXdr(func, 'base64'),
    auth: auth.map((a) => xdr.SorobanAuthorizationEntry.fromXdr(a, 'base64')),
  });
  const tx = new TransactionBuilder(await server.getAccount(relayer.publicKey()), {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(op)
    .setTimeout(30)
    .build();
  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) return refuse(400, sim.error);
  const prepared = rpc.assembleTransaction(tx, sim).build();
  prepared.sign(relayer);
  const sent = await server.sendTransaction(prepared);
  if (sent.status !== 'PENDING') return refuse(502, `fallback relayer: ${sent.status}`);
  return NextResponse.json({ success: true, data: { hash: sent.hash, status: 'pending', relayer: 'fallback' } });
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.CHANNELS_API_KEY;
  const fallbackSecret = relayerSecret();
  if (!apiKey && !fallbackSecret) return refuse(500, 'relay is not configured');

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const retryAfter = rateLimited(ip);
  if (retryAfter !== null) return refuse(429, 'too many requests', { 'Retry-After': String(retryAfter) });

  const declared = Number(req.headers.get('content-length') ?? '0');
  if (!declared || declared > MAX_BODY_BYTES) return refuse(413, 'request too large');
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return refuse(413, 'request too large');

  let body: { params?: { func?: unknown; auth?: unknown } };
  try {
    body = JSON.parse(raw);
  } catch {
    return refuse(400, 'invalid JSON');
  }
  const { func, auth } = body.params ?? {};
  const authOk = Array.isArray(auth) && auth.length <= MAX_AUTH_ENTRIES && auth.every((a) => typeof a === 'string');
  if (typeof func !== 'string' || !authOk) return refuse(400, 'expected params.func and params.auth');
  if (!(await allowedCall(func))) return refuse(403, 'call not relayed');

  const signedAuth = auth as string[];
  if (!apiKey) return submitOurselves(fallbackSecret!, func, signedAuth);

  const upstream = await fetch(CHANNELS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ params: { func, auth } }),
    signal: AbortSignal.timeout(50_000),
  }).catch(() => null);
  const text = upstream ? await upstream.text() : '';
  const code = upstream ? codeOf(text) : null;
  const channelsDown = !upstream || upstream.status >= 500 || (code !== null && FALLBACK_CODES.has(code));
  if (channelsDown && fallbackSecret) {
    console.warn(`relay: Channels unavailable (${upstream?.status ?? 'no answer'} ${code ?? ''}), using the fallback relayer`);
    return submitOurselves(fallbackSecret, func, signedAuth);
  }
  if (!upstream) return refuse(502, 'relayer unreachable');
  return new NextResponse(text, { status: upstream.status, headers: { 'Content-Type': 'application/json' } });
}

function codeOf(text: string): string | null {
  try {
    return (JSON.parse(text) as { data?: { code?: string } }).data?.code ?? null;
  } catch {
    return null;
  }
}

export const maxDuration = 60;
