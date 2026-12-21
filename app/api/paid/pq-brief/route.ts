// A paid API for the agent demo: 0.05 USDC per call over x402 on Stellar testnet.
//
// Built on the reference x402 server (@x402/core + @x402/stellar) without a browser paywall,
// which would pull a large Ethereum wallet stack into the site. Agents pay with a signed
// Soroban authorization; the facilitator verifies and settles it, so this route never holds
// a key. A Qustody session key pays here exactly like any other x402 client.
import { HTTPFacilitatorClient, decodePaymentSignatureHeader, encodePaymentRequiredHeader, encodePaymentResponseHeader } from '@x402/core/http';
import { x402ResourceServer } from '@x402/core/server';
import { ExactStellarScheme } from '@x402/stellar/exact/server';
import { NextResponse, type NextRequest } from 'next/server';

const NETWORK = 'stellar:testnet';
const PRICE = '$0.05';
const PAY_TO = process.env.X402_PAY_TO ?? 'GD7NL4VGMHTTMLICSPSEOJXZRJRFDWOQ47BFNDM2WDMHVX43J5NXXNPR';
const FACILITATOR_URL = process.env.X402_FACILITATOR_URL ?? 'https://x402.org/facilitator';

const FACTS = [
  'NIST published ML-DSA as FIPS 204 in August 2024.',
  'An ML-DSA-65 signature is 3,309 bytes; an Ed25519 signature is 64.',
  'Stellar Protocol 30 added native ML-DSA verification to Soroban (CAP-87).',
  "Shor's algorithm would recover an Ed25519 private key from its public key on a large enough quantum computer.",
  'Every Stellar G… address is an Ed25519 public key encoded in base32.',
];

// One resource server per instance; initialize() fetches what the facilitator supports.
let ready: Promise<x402ResourceServer> | null = null;
function resourceServer() {
  ready ??= (async () => {
    const server = new x402ResourceServer(new HTTPFacilitatorClient({ url: FACILITATOR_URL })).register(NETWORK, new ExactStellarScheme());
    await server.initialize();
    return server;
  })().catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}

export async function GET(req: NextRequest) {
  const server = await resourceServer();
  const [requirements] = await server.buildPaymentRequirements({ scheme: 'exact', network: NETWORK, payTo: PAY_TO, price: PRICE, maxTimeoutSeconds: 60 });
  const resource = { url: req.nextUrl.href, description: 'A one-line post-quantum readiness brief', mimeType: 'application/json' };

  const signature = req.headers.get('payment-signature');
  if (!signature) {
    const required = await server.createPaymentRequiredResponse([requirements], resource);
    return NextResponse.json(required, { status: 402, headers: { 'PAYMENT-REQUIRED': encodePaymentRequiredHeader(required), 'Cache-Control': 'no-store' } });
  }

  let payload;
  try {
    payload = decodePaymentSignatureHeader(signature);
  } catch {
    return NextResponse.json({ error: 'malformed PAYMENT-SIGNATURE' }, { status: 400 });
  }
  const verified = await server.verifyPayment(payload, requirements);
  if (!verified.isValid) {
    const required = await server.createPaymentRequiredResponse([requirements], resource, verified.invalidReason ?? 'payment invalid');
    return NextResponse.json(required, { status: 402, headers: { 'PAYMENT-REQUIRED': encodePaymentRequiredHeader(required), 'Cache-Control': 'no-store' } });
  }
  const settled = await server.settlePayment(payload, requirements);
  if (!settled.success) {
    return NextResponse.json({ error: settled.errorReason ?? 'settlement failed' }, { status: 402 });
  }

  const fact = FACTS[Math.floor(Date.now() / 1000) % FACTS.length];
  return NextResponse.json(
    { brief: fact, paidBy: settled.payer, transaction: settled.transaction, network: NETWORK },
    { headers: { 'PAYMENT-RESPONSE': encodePaymentResponseHeader(settled), 'Cache-Control': 'no-store' } },
  );
}

export const maxDuration = 60;
