import { NETS, type Net } from '@/lib/exposure';
import { ledgerCloseTime } from '@/lib/ledger-archive';

export const runtime = 'nodejs';

/**
 * GET /api/ledger-time?net=public|testnet&seq=N → { seq, closedAt }.
 * Used by the exposure check to date an account's creation ledger. It receives a ledger
 * number only, never an address, and a ledger's close time never changes, so the answer is
 * cached for a year.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const net = url.searchParams.get('net') as Net;
  const seq = Number(url.searchParams.get('seq'));
  if (!NETS.includes(net) || !Number.isSafeInteger(seq) || seq < 2 || seq > 2 ** 32) {
    return Response.json({ error: 'expected net=public|testnet and seq, a ledger number' }, { status: 400 });
  }
  try {
    const closeTime = await ledgerCloseTime(net, seq);
    if (closeTime === null) return Response.json({ error: 'ledger not in the archive' }, { status: 404 });
    return Response.json(
      { seq, closedAt: new Date(closeTime * 1000).toISOString() },
      { headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=31536000, immutable' } },
    );
  } catch {
    return Response.json({ error: 'history archive unavailable' }, { status: 502 });
  }
}
