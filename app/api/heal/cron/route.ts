// Daily check from Vercel Cron (vercel.json): restores the contracts even if nobody opens the
// wallet after a testnet reset. Runs the steps until nothing is pending or time runs short.
import { NextResponse } from 'next/server';
import { healState, healStep, type StepResult } from '@/lib/heal';

export async function GET() {
  const started = Date.now();
  const done: StepResult[] = [];
  try {
    let state = await healState();
    while (state.pending.length && Date.now() - started < 90_000) {
      const step = await healStep(state);
      if (!step) break;
      done.push(step);
      state = await healState();
    }
    return NextResponse.json({ done, state }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return NextResponse.json({ done, error: (e as Error).message }, { status: 503 });
  }
}

export const maxDuration = 120;
