// 1 USDC: the full list. Priced above the demo agent's 0.5 USDC cap per payment, so the
// demo can show an agent refusing to pay it.
import { FACTS, paidRoute } from '@/lib/paid';

export const GET = paidRoute('$1.00', 'Full post-quantum readiness report', () => ({ report: FACTS }));

export const maxDuration = 60;
