// Restores Qustody's contracts on testnet after a reset, with nobody having to do anything.
//
// A contract's address follows from who deploys it and a salt. The factory is deployed by the
// relayer account (RELAYER_SECRET) with a fixed salt, so redeploying it after a reset gives the
// same address, and every account address (factory + key) comes back the same too. Accounts
// themselves, their balances and their agent keys are not restored: they belong to their owners.
//
// Each call does at most one step and returns the state, so the wallet can show progress and
// a function never runs long. It acts only on a successful RPC answer that says something is
// missing; an RPC error is reported, never treated as "missing". It takes no input from the
// caller and only builds the fixed transactions below.
import { createHash } from 'node:crypto';
import {
  Address,
  Asset,
  BASE_FEE,
  Keypair,
  Networks,
  Operation,
  StrKey,
  TransactionBuilder,
  hash,
  nativeToScVal,
  rpc,
  xdr,
} from '@stellar/stellar-sdk';
import { relayerSecret } from './relayer';
import { ACCOUNT_WASM_B64, ACCOUNT_WASM_SHA256, FACTORY_WASM_B64, FACTORY_WASM_SHA256 } from './contracts-wasm';

const RPC_URL = process.env.RPC_URL ?? 'https://soroban-testnet.stellar.org';
const FRIENDBOT_URL = 'https://friendbot.stellar.org';
const PASSPHRASE = Networks.TESTNET;
/** Changing the label moves the factory to a new address: only for tests (HEAL_SALT_LABEL). */
const SALT_LABEL = process.env.HEAL_SALT_LABEL ?? 'qustody/factory/v3';
const USDC = new Asset('USDC', 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5'); // Circle testnet USDC
const PAY_TO = process.env.X402_PAY_TO ?? 'GD7NL4VGMHTTMLICSPSEOJXZRJRFDWOQ47BFNDM2WDMHVX43J5NXXNPR';

const accountWasm = Buffer.from(ACCOUNT_WASM_B64, 'base64');
const factoryWasm = Buffer.from(FACTORY_WASM_B64, 'base64');
const sha256 = (b: Buffer) => createHash('sha256').update(b).digest();
// Never upload anything but the two Wasm the repository builds.
if (sha256(accountWasm).toString('hex') !== ACCOUNT_WASM_SHA256 || sha256(factoryWasm).toString('hex') !== FACTORY_WASM_SHA256) {
  throw new Error('contracts-wasm.ts is corrupt: run scripts/sync-wasm.mjs');
}
const ACCOUNT_HASH = sha256(accountWasm);
const FACTORY_HASH = sha256(factoryWasm);

export type StepName = 'fund-deployer' | 'xlm-contract' | 'upload-account' | 'upload-factory' | 'deploy-factory' | 'fund-seller' | 'usdc-contract';

export interface HealState {
  /** The wallet can create accounts and send XLM. */
  ready: boolean;
  /** Everything we can restore is in place, including the paid API's account and the USDC contract. */
  complete: boolean;
  factory: string;
  deployer: string;
  /** Steps still to do, in order. */
  pending: StepName[];
  /** Things outside our control that are still missing. */
  waiting: string[];
  /** Ledger at which the factory instance was last written, if it exists. */
  factoryLedger: number | null;
  latestLedger: number;
}

export interface StepResult {
  step: StepName;
  tx?: string;
  note?: string;
}

function deployerKeypair(): Keypair {
  const secret = relayerSecret();
  if (!secret) throw new Error('RELAYER_SECRET is not set');
  return Keypair.fromSecret(secret);
}

/** The contract id `deployer` gets for `salt` on testnet: what the network computes on deploy. */
export function contractIdFor(deployer: string, salt: Buffer): string {
  const preimage = xdr.HashIdPreimage.envelopeTypeContractId(
    new xdr.HashIdPreimageContractId({
      networkId: hash(Buffer.from(PASSPHRASE)),
      contractIdPreimage: xdr.ContractIdPreimage.contractIdPreimageFromAddress(
        new xdr.ContractIdPreimageFromAddress({ address: new Address(deployer).toScAddress(), salt }),
      ),
    }),
  );
  return StrKey.encodeContract(hash(preimage.toXDR()));
}

export const factorySalt = () => sha256(Buffer.from(SALT_LABEL));

const accountKey = (g: string) => xdr.LedgerKey.account(new xdr.LedgerKeyAccount({ accountId: Keypair.fromPublicKey(g).xdrPublicKey() }));
const codeKey = (h: Buffer) => xdr.LedgerKey.contractCode(new xdr.LedgerKeyContractCode({ hash: h }));
const instanceKey = (contract: string) =>
  xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(contract).toScAddress(),
      key: xdr.ScVal.scvLedgerKeyContractInstance(),
      durability: xdr.ContractDataDurability.persistent,
    }),
  );

export async function healState(): Promise<HealState> {
  const server = new rpc.Server(RPC_URL);
  const deployer = deployerKeypair().publicKey();
  const factory = contractIdFor(deployer, factorySalt());
  const xlmSac = Asset.native().contractId(PASSPHRASE);
  const usdcSac = USDC.contractId(PASSPHRASE);
  const keys = {
    deployer: accountKey(deployer),
    xlm: instanceKey(xlmSac),
    accountCode: codeKey(ACCOUNT_HASH),
    factoryCode: codeKey(FACTORY_HASH),
    factory: instanceKey(factory),
    seller: accountKey(PAY_TO),
    usdcIssuer: accountKey(USDC.getIssuer() as string),
    usdc: instanceKey(usdcSac),
  };
  // Throws on an RPC error, so a network problem can never look like a reset.
  const res = await server.getLedgerEntries(...Object.values(keys));
  const id = (k: xdr.LedgerKey) => Buffer.from(k.toXdr()).toString('base64');
  const found = new Map(res.entries.map((e) => [id(e.key), e]));
  const has = (k: xdr.LedgerKey) => found.has(id(k));

  // The factory counts only if it runs our factory code with our account code inside.
  let factoryOk = false;
  let factoryLedger: number | null = null;
  const inst = found.get(id(keys.factory));
  if (inst) {
    factoryLedger = inst.lastModifiedLedgerSeq ?? null;
    // The instance entry holds its executable's hash and its storage, where the constructor put
    // the account code's hash: both must be ours.
    const bytes = Buffer.from(inst.val.toXdr());
    factoryOk = bytes.includes(FACTORY_HASH) && bytes.includes(ACCOUNT_HASH);
  }

  const pending: StepName[] = [];
  if (!has(keys.deployer)) pending.push('fund-deployer');
  if (!has(keys.xlm)) pending.push('xlm-contract');
  if (!has(keys.accountCode)) pending.push('upload-account');
  if (!has(keys.factoryCode)) pending.push('upload-factory');
  if (!inst) pending.push('deploy-factory');
  const ready = pending.length === 0 && factoryOk;
  if (!has(keys.seller)) pending.push('fund-seller');
  const waiting: string[] = [];
  if (!has(keys.usdcIssuer)) waiting.push('USDC issuer (Circle)');
  else if (!has(keys.usdc)) pending.push('usdc-contract');
  if (has(keys.seller) && has(keys.usdcIssuer)) {
    // The seller's USDC trustline needs the seller's own signature, which the server does not hold.
    const line = await server
      .getLedgerEntries(
        xdr.LedgerKey.trustline(
          new xdr.LedgerKeyTrustLine({ accountId: Keypair.fromPublicKey(PAY_TO).xdrPublicKey(), asset: USDC.toTrustLineXDRObject() }),
        ),
      )
      .then((r) => r.entries.length > 0);
    if (!line) waiting.push('USDC trustline of the paid API account');
  }
  if (inst && !factoryOk) waiting.push('a different contract sits at the factory address');
  return { ready, complete: ready && pending.length === 0 && waiting.length === 0, factory, deployer, pending, waiting, factoryLedger, latestLedger: res.latestLedger };
}

async function friendbot(g: string): Promise<void> {
  const r = await fetch(`${FRIENDBOT_URL}?addr=${encodeURIComponent(g)}`, { signal: AbortSignal.timeout(30_000) });
  // A second caller racing this one gets "already funded": fine, the next state read shows it.
  if (!r.ok && r.status !== 400) throw new Error(`friendbot: ${r.status}`);
}

async function submit(op: xdr.Operation): Promise<string> {
  const server = new rpc.Server(RPC_URL);
  const kp = deployerKeypair();
  const tx = new TransactionBuilder(await server.getAccount(kp.publicKey()), { fee: BASE_FEE, networkPassphrase: PASSPHRASE })
    .addOperation(op)
    .setTimeout(60)
    .build();
  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) throw new Error(`simulation: ${sim.error}`);
  const prepared = rpc.assembleTransaction(tx, sim).build();
  prepared.sign(kp);
  const sent = await server.sendTransaction(prepared);
  if (sent.status !== 'PENDING') throw new Error(`send: ${sent.status}`);
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const got = await server.getTransaction(sent.hash);
    if (got.status === rpc.Api.GetTransactionStatus.SUCCESS) return sent.hash;
    if (got.status === rpc.Api.GetTransactionStatus.FAILED) throw new Error(`transaction ${sent.hash} failed`);
  }
  throw new Error(`transaction ${sent.hash} not confirmed in 30 s`);
}

/** Do the first pending step, if any. Safe to call concurrently: a lost race fails, the next read is right. */
export async function healStep(state: HealState): Promise<StepResult | null> {
  const step = state.pending[0];
  if (!step) return null;
  switch (step) {
    case 'fund-deployer':
      await friendbot(state.deployer);
      return { step };
    case 'fund-seller':
      await friendbot(PAY_TO);
      return { step, note: 'its USDC trustline needs its own key' };
    case 'xlm-contract':
      return { step, tx: await submit(Operation.createStellarAssetContract({ asset: Asset.native() })) };
    case 'usdc-contract':
      return { step, tx: await submit(Operation.createStellarAssetContract({ asset: USDC })) };
    case 'upload-account':
      return { step, tx: await submit(Operation.uploadContractWasm({ wasm: accountWasm })) };
    case 'upload-factory':
      return { step, tx: await submit(Operation.uploadContractWasm({ wasm: factoryWasm })) };
    case 'deploy-factory':
      return {
        step,
        tx: await submit(
          Operation.createCustomContract({
            address: new Address(state.deployer),
            wasmHash: FACTORY_HASH,
            salt: factorySalt(),
            constructorArgs: [nativeToScVal(ACCOUNT_HASH, { type: 'bytes' })],
          }),
        ),
      };
  }
}
