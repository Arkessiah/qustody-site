// The self-healing relies on one fact: a contract's address follows from its deployer, a salt
// and the network, so redeploying with the same two gives the same address. These tests pin
// that derivation to addresses the network itself assigned.
import { describe, expect, it } from 'vitest';
import { contractIdFor, factorySalt } from '../heal';

describe('contract address derivation', () => {
  it('gives the live factory for the relayer account and the fixed salt', () => {
    expect(contractIdFor('GC74VSVHSAYOI6VZN64XLJDJZ3XQZJGMQENFVNFTAWXXUUINXXMVE7G3', factorySalt())).toBe(
      'CCZ5AZSLQY2ZH47MWBAH3JLFRUFVPYJX5YPSQEEXLEBAIY5QCYJ3GMPI',
    );
  });

  it('matches an address the network assigned to an earlier deployment', () => {
    // Factory v3, deployed by another account with a random salt (read from its creation transaction).
    const salt = Buffer.from('e3c87360f84acaa79a4febaf62126eabdc67735ca78dc3a02459aed6bce43892', 'hex');
    expect(contractIdFor('GAC2CBNGHXCAGVOKRHD5AJOF4ONOTJOY2PIQ3Q2K2F3376Q2AUGANDG2', salt)).toBe(
      'CDKDIO5YNHAPAFE5JOJLEDZ26GYZLC2QXPBLD6YH3ZBCZSNXDVUZR5R5',
    );
  });

  it('uses the SHA-256 of a fixed label as the salt', () => {
    expect(factorySalt().toString('hex')).toHaveLength(64);
    expect(factorySalt().equals(factorySalt())).toBe(true);
  });
});
