/**
 * RELAYER_SECRET: the testnet account that pays fees when Channels cannot (app/api/relay) and
 * deploys the factory (lib/heal.ts). Pasted into a dashboard it may carry a newline or quotes;
 * a secret key has neither.
 */
export function relayerSecret(): string | undefined {
  return process.env.RELAYER_SECRET?.trim().replace(/^["']|["']$/g, '') || undefined;
}
