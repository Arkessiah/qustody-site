// 0.05 USDC: a one-line post-quantum readiness brief.
import { FACTS, paidRoute } from '@/lib/paid';

export const GET = paidRoute('$0.05', 'A one-line post-quantum readiness brief', () => ({
  brief: FACTS[Math.floor(Date.now() / 1000) % FACTS.length],
}));

export const maxDuration = 60;
