// Which calls /api/relay forwards. Channels pays fees from a quota tied to our key, so the
// relay only takes the calls the wallet makes: deploying an account through our factory,
// transferring XLM or USDC, and a Qustody account's own calls (rotating its key, adding or
// revoking a session key), checked on-chain to run our account code.
import { Address, Asset, Networks, hash, rpc, xdr } from '@stellar/stellar-sdk';

const RPC_URL = process.env.RPC_URL ?? 'https://soroban-testnet.stellar.org';
/** Same as LIVE.factory in lib/content.ts: redeployed at this address after a reset (lib/heal.ts). */
export const FACTORY_ID = 'CCZ5AZSLQY2ZH47MWBAH3JLFRUFVPYJX5YPSQEEXLEBAIY5QCYJ3GMPI';
/** Wasm the factory deploys; only contracts running it may have their own calls relayed. */
export const ACCOUNT_WASM = '835bd5bde4b3b8d2fc1aa5f8a611d100a09b2cfc0c119e40caaf0e8e8e6a94fd';
/** Calls a Qustody account makes on itself, all authorized by its main key. */
const ACCOUNT_CALLS = new Set(['rotate_key', 'add_session', 'revoke_session']);
export const XLM_SAC = Asset.native().contractId(Networks.TESTNET);
export const USDC_SAC = 'CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA'; // Circle testnet USDC
const ALLOWED: Record<string, string> = { [FACTORY_ID]: 'deploy', [XLM_SAC]: 'transfer', [USDC_SAC]: 'transfer' };

/** The Wasm a contract runs, read from the network. Replaced in tests. */
export type WasmOf = (contract: string) => Promise<Uint8Array>;
const wasmOnChain: WasmOf = (contract) => new rpc.Server(RPC_URL).getContractWasmByContractId(contract);

/** Whether `funcB64` (a HostFunction in base64 XDR) invokes one of the calls we relay. */
export async function allowedCall(funcB64: string, wasmOf: WasmOf = wasmOnChain): Promise<boolean> {
  let fn: xdr.HostFunction;
  try {
    fn = xdr.HostFunction.fromXdr(funcB64, 'base64');
  } catch {
    return false;
  }
  const invoke = (fn as unknown as { invokeContract?: { contractAddress: xdr.ScAddress; functionName: unknown } }).invokeContract;
  if (!invoke) return false;
  const contract = Address.fromScAddress(invoke.contractAddress).toString();
  const name = String(invoke.functionName);
  if (ALLOWED[contract] === name) return true;
  if (!ACCOUNT_CALLS.has(name)) return false;
  try {
    return Buffer.from(hash(Buffer.from(await wasmOf(contract)))).toString('hex') === ACCOUNT_WASM;
  } catch {
    return false;
  }
}
