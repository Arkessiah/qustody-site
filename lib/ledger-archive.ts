import { gunzipSync } from 'node:zlib';
import { xdr } from '@stellar/stellar-sdk';
import type { Net } from './exposure';

// Close time of any ledger, from Stellar's public history archives. Horizon on SDF only
// keeps about a year of history, so it cannot date an older account; the archives go back
// to the network's first ledger. Each checkpoint file holds 64 ledger headers.

export const ARCHIVE: Record<Net, string> = {
  public: 'https://history.stellar.org/prd/core-live/core_live_001',
  testnet: 'https://history.stellar.org/prd/core-testnet/core_testnet_001',
};

/** Path of the checkpoint file that holds `seq`, e.g. ledger/02/00/ea/ledger-0200eabf.xdr.gz. */
export function checkpointPath(seq: number): string {
  const hex = (Math.floor(seq / 64) * 64 + 63).toString(16).padStart(8, '0');
  return `ledger/${hex.slice(0, 2)}/${hex.slice(2, 4)}/${hex.slice(4, 6)}/ledger-${hex}.xdr.gz`;
}

/** Unix close time of `seq` in a gzipped checkpoint file, or null if it is not there. */
export function closeTimeIn(gz: Uint8Array, seq: number): number | null {
  const buf = gunzipSync(gz);
  for (let off = 0; off + 4 <= buf.length; ) {
    // XDR record marking: 4-byte big-endian length, top bit set on the last fragment.
    const len = buf.readUInt32BE(off) & 0x7fffffff;
    off += 4;
    const header = xdr.LedgerHeaderHistoryEntry.fromXDR(buf.subarray(off, off + len)).header;
    off += len;
    if (Number(header.ledgerSeq) === seq) return Number(header.scpValue.closeTime);
  }
  return null;
}

export async function ledgerCloseTime(net: Net, seq: number): Promise<number | null> {
  const res = await fetch(`${ARCHIVE[net]}/${checkpointPath(seq)}`, { signal: AbortSignal.timeout(8000) });
  if (res.status === 404 || res.status === 403) return null;
  if (!res.ok) throw new Error(`archive answered ${res.status}`);
  return closeTimeIn(new Uint8Array(await res.arrayBuffer()), seq);
}
