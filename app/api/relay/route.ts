// Forwards the wallet's {func, auth} to OpenZeppelin Channels, adding the API key, which
// stays on the server. Channels pays fees from a quota tied to that key, so this endpoint
// only relays the calls the wallet makes: deploying an account through our factory and
// transferring XLM or USDC. Anything else is refused before it reaches Channels.
import { Address, Asset, Networks, xdr } from '@stellar/stellar-sdk';
import { NextResponse, type NextRequest } from 'next/server';

const CHANNELS_URL = process.env.CHANNELS_URL ?? 'https://channels.openzeppelin.com/testnet';
const FACTORY_ID = 'CBRHYWZG5ZVTT6DF6HLFLBZKYZN6W2JKBA4WSDT7X3LVMASJ47MKK673';
const XLM_SAC = Asset.native().contractId(Networks.TESTNET);
const USDC_SAC = 'CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA'; // Circle testnet USDC
const ALLOWED: Record<string, string> = { [FACTORY_ID]: 'deploy', [XLM_SAC]: 'transfer', [USDC_SAC]: 'transfer' };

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

/** Whether `func` invokes one of the calls we relay. */
function allowedCall(funcB64: string): boolean {
  let fn: xdr.HostFunction;
  try {
    fn = xdr.HostFunction.fromXdr(funcB64, 'base64');
  } catch {
    return false;
  }
  const invoke = (fn as unknown as { invokeContract?: { contractAddress: xdr.ScAddress; functionName: unknown } }).invokeContract;
  if (!invoke) return false;
  const contract = Address.fromScAddress(invoke.contractAddress).toString();
  return ALLOWED[contract] === String(invoke.functionName);
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.CHANNELS_API_KEY;
  if (!apiKey) return refuse(500, 'relay is not configured');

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
  if (!allowedCall(func)) return refuse(403, 'call not relayed');

  const upstream = await fetch(CHANNELS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ params: { func, auth } }),
    signal: AbortSignal.timeout(55_000),
  }).catch(() => null);
  if (!upstream) return refuse(502, 'relayer unreachable');

  const text = await upstream.text();
  return new NextResponse(text, { status: upstream.status, headers: { 'Content-Type': 'application/json' } });
}

export const maxDuration = 60;
