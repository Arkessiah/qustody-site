import { MuxedAccount, StrKey } from '@stellar/stellar-sdk';

// Pure helpers for the quantum exposure check (app/[lang]/exposure). Runs in the browser:
// the address goes straight to Horizon, never to this site.

export type Net = 'public' | 'testnet';
export const NETS: readonly Net[] = ['public', 'testnet'];
export const HORIZON: Record<Net, string> = {
  public: 'https://horizon.stellar.org',
  testnet: 'https://horizon-testnet.stellar.org',
};
export const EXPLORER_BASE: Record<Net, string> = {
  public: 'https://stellar.expert/explorer/public',
  testnet: 'https://stellar.expert/explorer/testnet',
};

export type Parsed = { kind: 'account'; account: string } | { kind: 'contract' } | { kind: 'invalid' };

/** A G… address, or the G… account behind an M… muxed address. */
export function parseAddress(input: string): Parsed {
  const s = input.trim().toUpperCase();
  if (StrKey.isValidEd25519PublicKey(s)) return { kind: 'account', account: s };
  if (StrKey.isValidMed25519PublicKey(s)) return { kind: 'account', account: MuxedAccount.fromAddress(s, '0').baseAccount().accountId() };
  if (StrKey.isValidContract(s)) return { kind: 'contract' };
  return { kind: 'invalid' };
}

/**
 * The ledger an account was created in. A new account's sequence number starts at
 * ledger << 32, and each transaction adds one. An account that bumped its sequence gives a
 * later ledger than its real one, so the date shown is "no later than".
 */
export function creationLedger(sequence: string): number {
  return Number(BigInt(sequence) >> 32n);
}

type HorizonSigner = { key: string; weight: number; type: string };
type HorizonBalance = { balance: string; asset_type: string; asset_code?: string; asset_issuer?: string };
export type HorizonAccount = {
  account_id: string;
  sequence: string;
  home_domain?: string;
  signers: HorizonSigner[];
  thresholds: { low_threshold: number; med_threshold: number; high_threshold: number };
  balances: HorizonBalance[];
};

export type Summary = {
  account: string;
  homeDomain?: string;
  creationLedger: number;
  /** Keys that can sign (weight > 0), the master key first. */
  signers: HorizonSigner[];
  masterWeight: number;
  /** Weight a payment needs (the medium threshold; 0 still takes one signature). */
  paymentWeight: number;
  /** How many of the signers are Ed25519 public keys, readable by anyone on the ledger. */
  publicKeys: number;
  /** Non-zero balances, XLM first, then the largest. */
  balances: { code: string; issuer?: string; amount: string }[];
};

export function summarize(a: HorizonAccount, maxBalances = 6): Summary {
  const master = a.signers.find((s) => s.key === a.account_id);
  const signers = a.signers
    .filter((s) => s.weight > 0)
    .sort((x, y) => Number(y.key === a.account_id) - Number(x.key === a.account_id) || y.weight - x.weight);
  const balances = a.balances
    .filter((b) => Number(b.balance) > 0)
    .map((b) => ({ code: b.asset_type === 'native' ? 'XLM' : (b.asset_code ?? b.asset_type), issuer: b.asset_issuer, amount: b.balance }))
    .sort((x, y) => Number(y.code === 'XLM' && !y.issuer) - Number(x.code === 'XLM' && !x.issuer) || Number(y.amount) - Number(x.amount))
    .slice(0, maxBalances);
  return {
    account: a.account_id,
    homeDomain: a.home_domain || undefined,
    creationLedger: creationLedger(a.sequence),
    signers,
    masterWeight: master?.weight ?? 0,
    paymentWeight: Math.max(a.thresholds.med_threshold, 1),
    publicKeys: signers.filter((s) => s.type === 'ed25519_public_key').length,
    balances,
  };
}

/** Whole years and remaining days between two instants. */
export function age(from: Date, now: Date): { years: number; days: number } {
  let years = now.getUTCFullYear() - from.getUTCFullYear();
  const anniversary = (y: number) => Date.UTC(from.getUTCFullYear() + y, from.getUTCMonth(), from.getUTCDate(), from.getUTCHours(), from.getUTCMinutes(), from.getUTCSeconds());
  if (anniversary(years) > now.getTime()) years -= 1;
  const days = Math.floor((now.getTime() - anniversary(years)) / 86_400_000);
  return { years: Math.max(years, 0), days: Math.max(days, 0) };
}
