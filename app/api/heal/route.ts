// GET: the state of Qustody's contracts on testnet. POST: do the next restoring step, if any.
// The wallet calls GET on load and, after a testnet reset, POSTs until the state is ready.
// See lib/heal.ts for what is restored and why the addresses stay the same.
import { NextResponse, type NextRequest } from 'next/server';
import { healState, healStep } from '@/lib/heal';

const noStore = { 'Cache-Control': 'no-store' };

// Best effort, per serverless instance: a step only runs when something is missing anyway.
const WINDOW_MS = 60 * 1000;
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

export async function GET() {
  try {
    return NextResponse.json(await healState(), { headers: noStore });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 503, headers: noStore });
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const retryAfter = rateLimited(ip);
  if (retryAfter !== null) return NextResponse.json({ error: 'too many requests' }, { status: 429, headers: { ...noStore, 'Retry-After': String(retryAfter) } });
  try {
    const before = await healState();
    const done = await healStep(before);
    const state = done ? await healState() : before;
    return NextResponse.json({ done, state }, { headers: noStore });
  } catch (e) {
    // A racing caller may have done the same step first; the client simply reads the state again.
    return NextResponse.json({ error: (e as Error).message }, { status: 503, headers: noStore });
  }
}

export const maxDuration = 60;
