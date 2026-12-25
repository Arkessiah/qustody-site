import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { age, creationLedger, parseAddress, summarize, type HorizonAccount } from '../exposure';
import { checkpointPath, closeTimeIn } from '../ledger-archive';

const G = 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN';

describe('parseAddress', () => {
  it('accepts a G address, trimmed and in any case', () => {
    expect(parseAddress(`  ${G.toLowerCase()} `)).toEqual({ kind: 'account', account: G });
  });
  it('resolves an M address to its G account', () => {
    expect(parseAddress('MA7QYNF7SOWQ3GLR2BGMZEHXAVIRZA4KVWLTJJFC7MGXUA74P7UJUAAAAAAAAAAAAGZFQ')).toEqual({
      kind: 'account',
      account: 'GA7QYNF7SOWQ3GLR2BGMZEHXAVIRZA4KVWLTJJFC7MGXUA74P7UJVSGZ',
    });
  });
  it('tells a contract address and garbage apart', () => {
    expect(parseAddress('CCQKIVIZ76U2GE55K5ESJ227VSRR5CFZIR4EGRXCBX22NDRWEXAF4YFR')).toEqual({ kind: 'contract' });
    expect(parseAddress('GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVX')).toEqual({ kind: 'invalid' });
    expect(parseAddress('')).toEqual({ kind: 'invalid' });
  });
});

describe('creationLedger', () => {
  it('reads the ledger from the top 32 bits of the sequence number', () => {
    // Circle's USDC issuer on mainnet, as Horizon returned it on 2026-12-25.
    expect(creationLedger('144373126631784461')).toBe(33_614_488);
  });
});

describe('summarize', () => {
  const account: HorizonAccount = {
    account_id: G,
    sequence: '144373126631784461',
    home_domain: 'circle.com',
    thresholds: { low_threshold: 2, med_threshold: 2, high_threshold: 2 },
    signers: [
      { key: 'GAUKFO', weight: 1, type: 'ed25519_public_key' },
      { key: 'XHASH', weight: 1, type: 'sha256_hash' },
      { key: G, weight: 0, type: 'ed25519_public_key' },
    ],
    balances: [
      { balance: '0.0000000', asset_type: 'credit_alphanum4', asset_code: 'ZERO', asset_issuer: 'GX' },
      { balance: '500.0000000', asset_type: 'credit_alphanum4', asset_code: 'USDC', asset_issuer: 'GI' },
      { balance: '32122.3643599', asset_type: 'native' },
    ],
  };
  const s = summarize(account);
  it('keeps only the keys that can sign and counts the public ones', () => {
    expect(s.masterWeight).toBe(0);
    expect(s.signers.map((x) => x.key)).toEqual(['GAUKFO', 'XHASH']);
    expect(s.publicKeys).toBe(1);
    expect(s.paymentWeight).toBe(2);
  });
  it('lists non-zero balances, XLM first', () => {
    expect(s.balances.map((b) => b.code)).toEqual(['XLM', 'USDC']);
    expect(s.homeDomain).toBe('circle.com');
    expect(s.creationLedger).toBe(33_614_488);
  });
});

describe('age', () => {
  it('counts whole years, then days', () => {
    expect(age(new Date('2021-01-19T20:45:38Z'), new Date('2026-12-25T12:00:00Z'))).toEqual({ years: 5, days: 339 });
    expect(age(new Date('2026-12-24T18:00:00Z'), new Date('2026-12-25T12:00:00Z'))).toEqual({ years: 0, days: 0 });
  });
});

describe('history archive', () => {
  it('finds the checkpoint file of a ledger', () => {
    expect(checkpointPath(33_614_488)).toBe('ledger/02/00/ea/ledger-0200eabf.xdr.gz');
    expect(checkpointPath(63)).toBe('ledger/00/00/00/ledger-0000003f.xdr.gz');
  });
  it('reads a ledger close time from a real checkpoint file', () => {
    const gz = readFileSync(new URL('./fixtures/ledger-0200eabf.xdr.gz', import.meta.url));
    expect(new Date(closeTimeIn(gz, 33_614_488)! * 1000).toISOString()).toBe('2021-01-19T20:45:38.000Z');
    expect(closeTimeIn(gz, 1)).toBeNull();
  });
});
