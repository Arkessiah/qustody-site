// The relay spends our Channels quota, so it must forward only the wallet's own calls.
import { Address, nativeToScVal, xdr } from '@stellar/stellar-sdk';
import { describe, expect, it } from 'vitest';
import { ACCOUNT_WASM_B64 } from '../contracts-wasm';
import { FACTORY_ID, USDC_SAC, XLM_SAC, allowedCall } from '../relay-policy';

const call = (contract: string, fn: string) =>
  xdr.HostFunction.hostFunctionTypeInvokeContract(
    new xdr.InvokeContractArgs({ contractAddress: new Address(contract).toScAddress(), functionName: fn, args: [nativeToScVal(1)] }),
  ).toXDR('base64');

// The day-0 ML-DSA probe contract: real, ours, and not a contract the relay serves.
const OTHER = 'CCWWRXWHWJU7SP44QKV3FI5NHR2NV7DNIDDZUHN2J6EGN4FTFHNTZ7MK';
const ACCOUNT = 'CCQKIVIZ76U2GE55K5ESJ227VSRR5CFZIR4EGRXCBX22NDRWEXAF4YFR';
// Stand-ins for the network: the real account Wasm (the one the factory deploys), other code,
// and no answer at all.
const accountCode = async () => new Uint8Array(Buffer.from(ACCOUNT_WASM_B64, 'base64'));
const otherCode = async () => new Uint8Array([0, 97, 115, 109]);
const noNetwork = async () => {
  throw new Error('no network in tests');
};

describe('relay policy', () => {
  it('forwards deploying through our factory and XLM or USDC transfers', async () => {
    expect(await allowedCall(call(FACTORY_ID, 'deploy'), noNetwork)).toBe(true);
    expect(await allowedCall(call(XLM_SAC, 'transfer'), noNetwork)).toBe(true);
    expect(await allowedCall(call(USDC_SAC, 'transfer'), noNetwork)).toBe(true);
  });

  it('refuses any other function on those contracts', async () => {
    expect(await allowedCall(call(FACTORY_ID, 'upgrade'), noNetwork)).toBe(false);
    expect(await allowedCall(call(XLM_SAC, 'approve'), noNetwork)).toBe(false);
  });

  it('refuses calls to other contracts', async () => {
    expect(await allowedCall(call(OTHER, 'transfer'), noNetwork)).toBe(false);
    expect(await allowedCall(call(OTHER, 'deploy'), noNetwork)).toBe(false);
  });

  it('forwards an account call only when the contract runs the Qustody account Wasm', async () => {
    for (const fn of ['rotate_key', 'add_session', 'revoke_session']) {
      expect(await allowedCall(call(ACCOUNT, fn), accountCode), fn).toBe(true);
      expect(await allowedCall(call(ACCOUNT, fn), otherCode), fn).toBe(false);
    }
  });

  it('refuses an account call when the code cannot be read', async () => {
    expect(await allowedCall(call(ACCOUNT, 'rotate_key'), noNetwork)).toBe(false);
  });

  it('refuses account calls the wallet never makes, even on our code', async () => {
    expect(await allowedCall(call(ACCOUNT, 'upgrade'), accountCode)).toBe(false);
    expect(await allowedCall(call(ACCOUNT, '__check_auth'), accountCode)).toBe(false);
  });

  it('refuses malformed input', async () => {
    expect(await allowedCall('not xdr', noNetwork)).toBe(false);
    expect(await allowedCall('', noNetwork)).toBe(false);
  });
});
