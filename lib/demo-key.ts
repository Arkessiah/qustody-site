// First 72 bytes of the ML-DSA-65 public key of the demo accounts on testnet (LIVE.account and,
// before the reset-proof factory, PROOF.account). The rosette uses three bytes per
// ring, 24 rings. Anyone can read the full key from the account: key() on the contract.
export const DEMO_KEY_PREFIX = Uint8Array.from(
  '8443846eafeaff0eca7fade5c999391dde8bbe46b7b1ead068ecd08c87ca452214dec7c709879eb21a5c8f0a99aee933bc142df624e442225201facc0ff661c7f1a9b1d21c19d2f1'.match(/../g)!,
  (h) => parseInt(h, 16),
);
