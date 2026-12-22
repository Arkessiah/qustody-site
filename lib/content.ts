// Every figure on the site was measured on Stellar testnet (December 2026) and links to
// the transaction it came from. Keep it that way: no number without a source.

export const LANGS = ['en', 'es'] as const;
export type Lang = (typeof LANGS)[number];

export const REPO_URL = 'https://github.com/Arkessiah/qustody';
export const EXPLORER = 'https://stellar.expert/explorer/testnet';

/**
 * What runs now. The factory is deployed by the relayer with a fixed salt, so /api/heal can
 * redeploy it at this address after a testnet reset (lib/heal.ts). The demo account is the
 * same ML-DSA key as PROOF.account, deployed through this factory.
 */
export const LIVE = {
  factory: 'CCZ5AZSLQY2ZH47MWBAH3JLFRUFVPYJX5YPSQEEXLEBAIY5QCYJ3GMPI',
  account: 'CCQKIVIZ76U2GE55K5ESJ227VSRR5CFZIR4EGRXCBX22NDRWEXAF4YFR',
};

/** Where the measurements below were made (factory v3, before the reset-proof factory of 2026-12-23). */
export const PROOF = {
  account: 'CCXSIC46HCGTOVFHTBZUJ6S76GDPRKAN6ZBFXU3QRLB3VH5UEXD6XVVG',
  factory: 'CDKDIO5YNHAPAFE5JOJLEDZ26GYZLC2QXPBLD6YH3ZBCZSNXDVUZR5R5',
  transferTx: '661d77bef31c06ce4fd9e26f35f3ae8c50a527ea015e10ac1c35a54863bb3e0f',
  agentPayTx: 'ec720feaacbf67eb99394da3b441f95f7d6fb49eea252040072ae3742307d81b',
  sessionTx: '5c8580ffde4d24e16864dfb404bf42b8959becf203b4173f34454bf2fd865d8d',
  revokeTx: '2d91db7d20af07615fede142494818ce0048d117bac8e4e40b2dc0c0e9db6ce3',
  overBudgetTx: 'f5c730215918892b3c24e742de657b4aff0cd473d799a356360c4de13bd8e3a4',
  afterRevokeTx: '034a05db03fe4aa43878c7f3484687e6bbabfa731144e48683e57389a886a5f7',
  createTx: '0bc6d49d5083472d272645a67d85196fe96ed675e771661b10ab5a92ea69b74b',
  instructions: 3_670_655,
  feeStroops: 17_783,
  agentFeeStroops: 20_021,
  createFeeStroops: 32_322_799,
};

export const PAID_API = '/api/paid/pq-brief';
/** Demo video. Empty until it is published; the "Watch the demo" button only shows once it is set. */
export const VIDEO_URL = 'https://vimeo.com/1257469172';
export const AVOCATE_URL = 'https://avocate.io';
export const AUTHOR_GITHUB = 'https://github.com/Arkessiah';
export const HACKATHON_URL = 'https://dorahacks.io/hackathon/stellar-hacks-full-orbit';

interface Step {
  n: string;
  title: string;
  body: string;
  figure: string;
}

interface Faq {
  q: string;
  a: string;
}

export interface Content {
  meta: { title: string; description: string };
  nav: { how: string; proof: string; who: string; security: string; faq: string; code: string; open: string };
  hero: { kicker: string; title: string; lead: string; cta: string; code: string; watch: string; rosette: string; rosetteShort: string };
  problem: { title: string; body: string[]; aside: string };
  how: { title: string; lead: string; steps: Step[] };
  proof: {
    title: string;
    lead: string;
    rows: { label: string; value: string; href?: string }[];
    note: string;
  };
  sizes: { title: string; rows: { label: string; bytes: number; pq?: boolean }[] };
  agents: { kicker: string; title: string; lead: string; points: { title: string; body: string }[]; tryIt: string; cta: string };
  who: { title: string; items: { title: string; body: string }[] };
  security: { title: string; holds: string[]; limits: string[]; holdsTitle: string; limitsTitle: string };
  faq: { title: string; items: Faq[] };
  status: { live: string; factory: string; demo: string; restoring: string; unknown: string; note: string };
  footer: { license: string; code: string };
  credits: { kicker: string; hackathon: string; imageAlt: string; idea: string; roleBefore: string; roleAfter: string };
  ui: {
    tour: { open: string; next: string; back: string; skip: string; finish: string };
    tourSteps: Record<'hero' | 'how' | 'proof' | 'agents' | 'open', { title: string; body: string }>;
    tips: { open: string; code: string; paid: string; lang: string; tour: string };
    plug: { agent: string; wallet: string; idle: string; connecting: string; authorizing: string; authorized: string; revoked: string };
    plugLimits: string[];
    stepOf: string;
  };
}

const fmt = (n: number) => n.toLocaleString('en-US');
const xlm = (stroops: number, digits = 4) => (stroops / 1e7).toFixed(digits);

const en: Content = {
  meta: {
    title: 'Qustody: post-quantum custody accounts on Stellar',
    description:
      'A Stellar wallet whose only key is ML-DSA (FIPS 204), with limited post-quantum keys for AI agents. Verified on-chain. Live on testnet.',
  },
  nav: { how: 'How it works', proof: 'Proof', who: 'Who it is for', security: 'Security', faq: 'FAQ', code: 'Code', open: 'Open the wallet' },
  hero: {
    kicker: 'Post-quantum custody · keys for AI agents · Stellar',
    title: 'Funds only a lattice key can move.',
    lead: 'Qustody is a Stellar account whose only key is ML-DSA, the signature standard NIST published as FIPS 204. Every transfer is verified on-chain, and no classical key can touch the funds, now or later. AI agents get keys of their own, with limits the account enforces and you can revoke.',
    cta: 'Open the wallet',
    code: 'Read the code',
    watch: 'Watch the demo',
    rosette: "Drawn from the 1,952-byte ML-DSA public key of a live testnet account. Every key draws a different rosette.",
    rosetteShort: 'Drawn from the ML-DSA key of a live testnet account.',
  },
  problem: {
    title: 'Every Stellar address is a public key',
    body: [
      'A G… address is an Ed25519 public key written in base32. It has to be public: it is how others pay you. Ed25519 is safe against today\'s computers.',
      "A large enough quantum computer running Shor's algorithm could compute the private key from the public one, then sign anything that account can sign. Funds that sit for years, the ones custodians hold, are the ones most exposed when that day comes.",
      'Moving them later means signing with the very key that is under attack. The safer time to change the key is before it matters.',
    ],
    aside: 'Nobody knows when such a machine will exist. That uncertainty is the reason to have the option ready.',
  },
  how: {
    title: 'What happens when you send',
    lead: 'The wallet shows each of these stages with the real data it produces.',
    steps: [
      {
        n: '01',
        title: 'A key born in your browser',
        body: 'A random 32-byte seed becomes an ML-DSA-65 key pair. It is stored encrypted with your password and never leaves the device.',
        figure: '1,952 B public key',
      },
      {
        n: '02',
        title: 'An account that answers only to it',
        body: 'A factory contract deploys a Soroban smart account holding the public key. Its address is derived from the key, so it exists before the account does. No classical signature is involved.',
        figure: 'C… address = f(key)',
      },
      {
        n: '03',
        title: 'Exactly what you authorize',
        body: 'The call you approve, the network, a one-time nonce and an expiry ledger are hashed into 32 bytes. The signature covers that and nothing else.',
        figure: '32 B payload',
      },
      {
        n: '04',
        title: 'Signed with ML-DSA',
        body: 'Your browser signs the payload followed by the account address, under the context "qustody/auth/v2". The signature is valid for this account and this purpose only.',
        figure: '3,309 B signature',
      },
      {
        n: '05',
        title: 'Verified on-chain',
        body: "The account's __check_auth runs ML-DSA verification as a native Soroban host function, added in Protocol 30 (CAP-87) as the first stage of Stellar's quantum plan. A wrong key stops the transfer here.",
        figure: `${(PROOF.instructions / 1e6).toFixed(1)}M of 400M instructions`,
      },
      {
        n: '06',
        title: 'Settled',
        body: 'A relayer submits the transaction and pays the network fee. It carries a signature it could not have made and has no power over the funds.',
        figure: `${xlm(PROOF.feeStroops)} XLM fee`,
      },
    ],
  },
  proof: {
    title: 'Measured on testnet',
    lead: 'Each line links to the transaction or contract it comes from.',
    rows: [
      { label: 'Custody account (ML-DSA-65)', value: `${PROOF.account.slice(0, 6)}…${PROOF.account.slice(-6)}`, href: `${EXPLORER}/contract/${PROOF.account}` },
      { label: 'Transfer authorized only by ML-DSA', value: `${PROOF.transferTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.transferTx}` },
      { label: 'Instructions used, verification included', value: fmt(PROOF.instructions) },
      { label: 'Fee charged for that transfer', value: `${fmt(PROOF.feeStroops)} stroops (${xlm(PROOF.feeStroops)} XLM)` },
      { label: 'Agent key added from the wallet: 0.5 USDC per payment, 2 per day, one recipient', value: `${PROOF.sessionTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.sessionTx}` },
      { label: 'An AI agent paying an x402 API with its own post-quantum key', value: `${PROOF.agentPayTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.agentPayTx}` },
      { label: 'Agent key revoked; its next payment was refused', value: `${PROOF.revokeTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.revokeTx}` },
      { label: 'Refused on the ledger: an agent payment over its budget (contract error 7)', value: `${PROOF.overBudgetTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.overBudgetTx}` },
      { label: 'Refused on the ledger: a payment signed before its key was revoked (contract error 4)', value: `${PROOF.afterRevokeTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.afterRevokeTx}` },
      { label: 'Account created by the factory, no classical signature', value: `${PROOF.createTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.createTx}` },
      { label: 'Cost of creating an account (storage + 120 days of rent)', value: `${xlm(PROOF.createFeeStroops, 2)} XLM` },
    ],
    note: 'Signed with a different ML-DSA key, the same transfer is rejected with Error(Auth, InvalidAction). The wallet lets you try it.',
  },
  sizes: {
    title: 'The price of a lattice: size',
    rows: [
      { label: 'Ed25519 public key', bytes: 32 },
      { label: 'ML-DSA-65 public key', bytes: 1952, pq: true },
      { label: 'Ed25519 signature', bytes: 64 },
      { label: 'ML-DSA-65 signature', bytes: 3309, pq: true },
    ],
  },
  agents: {
    kicker: 'For AI agents',
    title: 'Give an agent a key, never your key',
    lead: 'This is what Qustody adds on top of Stellar. An agent that pays for APIs needs a key that can spend. Qustody gives it one of its own: post-quantum like the main key, with limits the account enforces itself. You set them, read them in plain words and sign them once.',
    points: [
      { title: 'Limits in the contract', body: 'One asset, a cap per payment, a budget per hour, day or week, optional recipients and an expiry. The account checks every call the agent signs against them, not the agent or a server.' },
      { title: 'Nothing beyond its limits', body: 'An agent key can only move that asset out of the account. It can never call the account itself: no new keys, no larger limits, no rotation, no upgrade.' },
      { title: 'Pays APIs over x402', body: 'An MCP server holds only the agent key and pays HTTP 402 resources with the standard x402 client. Claude or any MCP client can use it.' },
      { title: 'Revoked in one signature', body: 'Revoke from the wallet and the next payment is refused, whatever the agent does.' },
    ],
    tryIt: 'Paid API for agents to try: 0.05 USDC per call on testnet.',
    cta: 'Create an agent key',
  },
  who: {
    title: 'Who it is for',
    items: [
      {
        title: 'Custodians',
        body: 'Client assets held for years under keys that would outlive any migration window. A Qustody account has nothing classical to steal.',
      },
      {
        title: 'Issuers of tokenized assets',
        body: 'Treasury and reserve accounts behind bonds, funds or stablecoins on Stellar, where a stolen key is a market event.',
      },
      {
        title: 'Teams running AI agents',
        body: 'Agents that buy data, compute or API calls need spending power without holding the treasury key. A session key gives them a budget the account itself enforces.',
      },
      {
        title: 'Long-term treasuries',
        body: 'Foundations, DAOs and companies that keep reserves untouched for long periods and want the strongest available key from the start.',
      },
    ],
  },
  security: {
    title: 'What it guarantees, and what it does not',
    holdsTitle: 'Holds',
    limitsTitle: 'Limits today',
    holds: [
      'The only authority is the ML-DSA key. There is no admin, owner or recovery address.',
      'Changing the key or upgrading the code needs a signature from the current ML-DSA key. A new key must also prove it is held, so a rotation cannot lock the account. Upgrades accept plain Wasm only.',
      'Every signature is bound to the account address: one key holding two accounts cannot have a signature for one replayed on the other.',
      'Accounts are created without any classical signature, at an address derived from the key.',
      'Neither the relayer nor anyone paying fees can move funds.',
      'An agent key spends only within the limits its owner signed, and can never change them, the main key or the code.',
    ],
    limits: [
      'Testnet only. The contracts have not been audited.',
      'One main key, no co-signers. Agent budgets use fixed windows: up to twice the budget across a window boundary.',
      'The wallet keeps the seed in the browser, encrypted with a password. Hardware keys with ML-DSA are not supported yet.',
      'Fees are still paid by a classic account (the relayer). Its key can be replaced; it never holds value.',
    ],
  },
  faq: {
    title: 'Questions',
    items: [
      {
        q: 'Is this a new cryptographic scheme?',
        a: 'No. ML-DSA is the lattice signature NIST standardized in FIPS 204 (2024). Qustody uses it as published, through the verification Stellar added to Soroban in Protocol 30 (CAP-87).',
      },
      {
        q: 'Doesn\'t Stellar already support post-quantum signatures?',
        a: 'Yes, and Qustody builds on that. Stellar\'s public Quantum Preparedness Plan made ML-DSA verification available to smart accounts in Protocol 30, live on mainnet since late November 2026, and plans post-quantum signers for every account in 2027. Qustody is an account and a wallet on top: ML-DSA as the only authority, and keys for AI agents with limits the account enforces.',
      },
      {
        q: 'Why not sign with both Ed25519 and ML-DSA?',
        a: 'Any classical key with power over the account becomes the easier target for a quantum attacker. Qustody gives that power to ML-DSA alone.',
      },
      {
        q: 'What does it cost?',
        a: `On testnet, a transfer cost ${fmt(PROOF.feeStroops)} stroops (${xlm(PROOF.feeStroops)} XLM), verification included. Creating an account cost ${xlm(PROOF.createFeeStroops, 2)} XLM, mostly storage for the 1,952-byte key and its first 120 days of rent.`,
      },
      {
        q: 'Can an AI agent use it safely?',
        a: `Yes, with its own session key. You set an asset, a cap per payment, a budget per period, optional recipients and an expiry; the account refuses anything outside them, and the agent can never widen them. On testnet, an agent paid an x402 API this way for ${xlm(PROOF.agentFeeStroops)} XLM in network fees, paid by the facilitator.`,
      },
      {
        q: 'What if I lose the device?',
        a: 'The 32-byte recovery seed rebuilds the key, and the account address follows from the key. Without the seed, the account cannot be recovered by anyone.',
      },
      {
        q: 'What happens if testnet is reset?',
        a: 'The contracts come back on their own, at the same addresses. The factory is deployed by our relayer account with a fixed salt, and a contract address depends only on those two, so the site redeploys it where it was: when the wallet opens and finds it missing, and in a daily check. Account addresses follow from the factory and the key, so they stay the same too; their balances and agent keys are gone with the reset and have to be set up again. The transactions this page links to are kept in the repository.',
      },
      {
        q: 'Can I use it on mainnet?',
        a: 'Not yet. The ML-DSA host functions are on mainnet since Protocol 30, but the contracts need an audit and the wallet needs a production relayer first.',
      },
    ],
  },
  status: {
    live: 'Live on testnet now',
    factory: 'factory',
    demo: 'demo account',
    restoring: 'Testnet was reset: the contracts are being redeployed at the same addresses.',
    unknown: 'Testnet status unavailable right now.',
    note: 'If testnet is reset, the site redeploys these contracts at the same addresses on its own.',
  },
  credits: {
    kicker: 'Conceived at',
    hackathon: 'Stellar Hacks: Full Orbit',
    imageAlt: 'Stellar Hacks: Full Orbit, the 2026 Year in Review Hackathon',
    idea: 'An original idea by Antonio Maroto',
    roleBefore: 'CTO of the ',
    roleAfter: ' project',
  },
  footer: {
    license: 'Apache-2.0',
    code: 'Source code',
  },
  ui: {
    tour: { open: 'Tour', next: 'Next', back: 'Back', skip: 'Skip', finish: 'Finish' },
    tourSteps: {
      hero: { title: 'What Qustody is', body: 'A Stellar account whose only key is ML-DSA, the post-quantum signature in FIPS 204, and that can give AI agents limited keys of their own. The rosette is drawn from the live demo account\'s key.' },
      how: { title: 'How a payment is signed', body: 'Six steps from key to settlement. Each one is marked as you scroll past it.' },
      proof: { title: 'Proof on the ledger', body: 'Every number links to the testnet transaction it came from, refusals included.' },
      agents: { title: 'Keys for AI agents', body: 'An agent plugs in with its own key and limits the account enforces. You sign the limits; you can pull the plug.' },
      open: { title: 'Try it', body: 'The wallet runs in your browser on testnet. It has its own guided tour.' },
    },
    tips: {
      open: 'Opens the testnet wallet in your browser. No install, test money only.',
      code: 'Contracts, wallet and agent server, Apache-2.0.',
      paid: 'An HTTP 402 endpoint: agents pay 0.05 USDC per call through x402.',
      lang: 'Same page in Spanish.',
      tour: 'A short guided tour of this page.',
    },
    plug: {
      agent: 'Agent',
      wallet: 'Qustody account',
      idle: 'Agent waiting',
      connecting: 'It proposes limits',
      authorizing: 'Your main key signs them',
      authorized: 'Connected, within limits',
      revoked: 'Revoked: plug pulled',
    },
    plugLimits: ['≤ 0.5 USDC', '2 / day'],
    stepOf: 'Step',
  },
};

const es: Content = {
  meta: {
    title: 'Qustody: cuentas de custodia poscuánticas en Stellar',
    description:
      'Una wallet de Stellar cuya única clave es ML-DSA (FIPS 204), con claves poscuánticas limitadas para agentes de IA. Verificada en la cadena. En testnet.',
  },
  nav: { how: 'Cómo funciona', proof: 'Pruebas', who: 'Para quién', security: 'Seguridad', faq: 'Preguntas', code: 'Código', open: 'Abrir la wallet' },
  hero: {
    kicker: 'Custodia poscuántica · claves para agentes de IA · Stellar',
    title: 'Fondos que solo mueve una clave de retículos.',
    lead: 'Qustody es una cuenta de Stellar cuya única clave es ML-DSA, el estándar de firma que el NIST publicó como FIPS 204. Cada transferencia se verifica en la cadena y ninguna clave clásica puede tocar los fondos, ni hoy ni más adelante. Los agentes de IA reciben claves propias, con límites que impone la cuenta y que puedes revocar.',
    cta: 'Abrir la wallet',
    code: 'Ver el código',
    watch: 'Ver la demo',
    rosette: 'Dibujada a partir de la clave pública ML-DSA, de 1952 bytes, de una cuenta real de testnet. Cada clave dibuja una roseta distinta.',
    rosetteShort: 'Dibujada con la clave ML-DSA de una cuenta real de testnet.',
  },
  problem: {
    title: 'Cada dirección de Stellar es una clave pública',
    body: [
      'Una dirección G… es una clave pública Ed25519 escrita en base32. Tiene que ser pública: es como te pagan. Ed25519 es segura frente a los ordenadores de hoy.',
      'Un ordenador cuántico suficientemente grande, con el algoritmo de Shor, podría calcular la clave privada a partir de la pública y firmar todo lo que esa cuenta puede firmar. Los fondos que pasan años quietos, los que guardan los custodios, son los más expuestos cuando llegue ese día.',
      'Moverlos entonces exige firmar con la misma clave que está bajo ataque. El momento seguro para cambiar de clave es antes de que importe.',
    ],
    aside: 'Nadie sabe cuándo existirá esa máquina. Esa incertidumbre es la razón para tener la opción lista.',
  },
  how: {
    title: 'Qué pasa cuando envías',
    lead: 'La wallet enseña cada una de estas etapas con los datos reales que produce.',
    steps: [
      {
        n: '01',
        title: 'Una clave que nace en tu navegador',
        body: 'Una semilla aleatoria de 32 bytes se convierte en un par de claves ML-DSA-65. Se guarda cifrada con tu contraseña y nunca sale del dispositivo.',
        figure: 'clave pública de 1952 B',
      },
      {
        n: '02',
        title: 'Una cuenta que solo le obedece a ella',
        body: 'Un contrato factoría despliega una smart account de Soroban con la clave pública. Su dirección sale de la clave, así que existe antes que la cuenta. No interviene ninguna firma clásica.',
        figure: 'dirección C… = f(clave)',
      },
      {
        n: '03',
        title: 'Exactamente lo que autorizas',
        body: 'La llamada que apruebas, la red, un nonce de un solo uso y un ledger de caducidad se resumen en 32 bytes. La firma cubre eso y nada más.',
        figure: 'payload de 32 B',
      },
      {
        n: '04',
        title: 'Firmado con ML-DSA',
        body: 'Tu navegador firma el payload seguido de la dirección de la cuenta, con el contexto "qustody/auth/v2". La firma solo vale para esta cuenta y para este fin.',
        figure: 'firma de 3309 B',
      },
      {
        n: '05',
        title: 'Verificado en la cadena',
        body: 'El __check_auth de la cuenta ejecuta la verificación ML-DSA como función nativa de Soroban, añadida en el Protocolo 30 (CAP-87) como primera etapa del plan cuántico de Stellar. Con otra clave, la transferencia se para aquí.',
        figure: `${(PROOF.instructions / 1e6).toFixed(1).replace('.', ',')}M de 400M instrucciones`,
      },
      {
        n: '06',
        title: 'Liquidada',
        body: 'Un relayer envía la transacción y paga la comisión de red. Transporta una firma que no podía fabricar y no tiene ningún poder sobre los fondos.',
        figure: `comisión de ${xlm(PROOF.feeStroops).replace('.', ',')} XLM`,
      },
    ],
  },
  proof: {
    title: 'Medido en testnet',
    lead: 'Cada línea enlaza a la transacción o al contrato del que sale.',
    rows: [
      { label: 'Cuenta de custodia (ML-DSA-65)', value: `${PROOF.account.slice(0, 6)}…${PROOF.account.slice(-6)}`, href: `${EXPLORER}/contract/${PROOF.account}` },
      { label: 'Transferencia autorizada solo con ML-DSA', value: `${PROOF.transferTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.transferTx}` },
      { label: 'Instrucciones usadas, verificación incluida', value: PROOF.instructions.toLocaleString('es-ES') },
      { label: 'Comisión cobrada por esa transferencia', value: `${PROOF.feeStroops.toLocaleString('es-ES')} stroops (${xlm(PROOF.feeStroops).replace('.', ',')} XLM)` },
      { label: 'Clave de agente creada desde la wallet: 0,5 USDC por pago, 2 al día, un destinatario', value: `${PROOF.sessionTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.sessionTx}` },
      { label: 'Un agente de IA pagando una API x402 con su propia clave poscuántica', value: `${PROOF.agentPayTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.agentPayTx}` },
      { label: 'Clave de agente revocada; su siguiente pago se rechazó', value: `${PROOF.revokeTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.revokeTx}` },
      { label: 'Rechazado en el ledger: un pago del agente por encima de su presupuesto (error 7 del contrato)', value: `${PROOF.overBudgetTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.overBudgetTx}` },
      { label: 'Rechazado en el ledger: un pago firmado antes de revocar su clave (error 4 del contrato)', value: `${PROOF.afterRevokeTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.afterRevokeTx}` },
      { label: 'Cuenta creada por la factoría, sin firma clásica', value: `${PROOF.createTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.createTx}` },
      { label: 'Coste de crear una cuenta (almacenamiento + 120 días de alquiler)', value: `${xlm(PROOF.createFeeStroops, 2).replace('.', ',')} XLM` },
    ],
    note: 'Firmada con otra clave ML-DSA, la misma transferencia se rechaza con Error(Auth, InvalidAction). La wallet te deja probarlo.',
  },
  sizes: {
    title: 'El precio de un retículo: el tamaño',
    rows: [
      { label: 'Clave pública Ed25519', bytes: 32 },
      { label: 'Clave pública ML-DSA-65', bytes: 1952, pq: true },
      { label: 'Firma Ed25519', bytes: 64 },
      { label: 'Firma ML-DSA-65', bytes: 3309, pq: true },
    ],
  },
  agents: {
    kicker: 'Para agentes de IA',
    title: 'Dale una clave a tu agente, nunca la tuya',
    lead: 'Esto es lo que Qustody añade sobre Stellar. Un agente que paga APIs necesita una clave que pueda gastar. Qustody le da una propia: poscuántica como la principal y con límites que impone la propia cuenta. Los fijas tú, los lees en palabras claras y los firmas una vez.',
    points: [
      { title: 'Límites en el contrato', body: 'Un activo, un máximo por pago, un presupuesto por hora, día o semana, destinatarios opcionales y una caducidad. La cuenta comprueba contra ellos cada llamada que firma el agente; no el agente ni un servidor.' },
      { title: 'Nada fuera de sus límites', body: 'Una clave de agente solo puede sacar ese activo de la cuenta. Nunca puede llamar a la propia cuenta: ni claves nuevas, ni límites mayores, ni rotación, ni actualización.' },
      { title: 'Paga APIs con x402', body: 'Un servidor MCP guarda solo la clave del agente y paga recursos HTTP 402 con el cliente estándar de x402. Lo puede usar Claude o cualquier cliente MCP.' },
      { title: 'Revocada con una firma', body: 'Revócala desde la wallet y el siguiente pago se rechaza, haga lo que haga el agente.' },
    ],
    tryIt: 'API de pago para que la prueben los agentes: 0,05 USDC por llamada en testnet.',
    cta: 'Crear una clave de agente',
  },
  who: {
    title: 'Para quién es',
    items: [
      {
        title: 'Custodios',
        body: 'Activos de clientes guardados durante años con claves que sobrevivirían a cualquier ventana de migración. Una cuenta Qustody no tiene nada clásico que robar.',
      },
      {
        title: 'Emisores de activos tokenizados',
        body: 'Cuentas de tesorería y reservas detrás de bonos, fondos o stablecoins en Stellar, donde una clave robada es un suceso de mercado.',
      },
      {
        title: 'Equipos con agentes de IA',
        body: 'Los agentes que compran datos, cómputo o llamadas a APIs necesitan poder gastar sin tener la clave de la tesorería. Una clave de sesión les da un presupuesto que impone la propia cuenta.',
      },
      {
        title: 'Tesorerías a largo plazo',
        body: 'Fundaciones, DAO y empresas que mantienen reservas quietas mucho tiempo y quieren la clave más fuerte disponible desde el principio.',
      },
    ],
  },
  security: {
    title: 'Qué garantiza y qué no',
    holdsTitle: 'Garantiza',
    limitsTitle: 'Límites hoy',
    holds: [
      'La única autoridad es la clave ML-DSA. No hay administrador, propietario ni dirección de recuperación.',
      'Cambiar la clave o actualizar el código exige una firma de la clave ML-DSA actual. La clave nueva también tiene que demostrar que alguien la tiene, así que rotar no puede bloquear la cuenta. Las actualizaciones solo aceptan Wasm.',
      'Cada firma va atada a la dirección de la cuenta: si una clave controla dos cuentas, la firma para una no se puede repetir en la otra.',
      'Las cuentas se crean sin ninguna firma clásica, en una dirección derivada de la clave.',
      'Ni el relayer ni quien paga las comisiones puede mover fondos.',
      'Una clave de agente solo gasta dentro de los límites que firmó su dueño, y nunca puede cambiarlos, ni la clave principal ni el código.',
    ],
    limits: [
      'Solo testnet. Los contratos no están auditados.',
      'Una sola clave principal, sin cofirmantes. Los presupuestos de agente usan ventanas fijas: hasta el doble en el cambio de ventana.',
      'La wallet guarda la semilla en el navegador, cifrada con contraseña. Aún no admite llaves hardware con ML-DSA.',
      'Las comisiones las sigue pagando una cuenta clásica (el relayer). Su clave se puede sustituir y nunca guarda valor.',
    ],
  },
  faq: {
    title: 'Preguntas',
    items: [
      {
        q: '¿Es un esquema criptográfico nuevo?',
        a: 'No. ML-DSA es la firma de retículos que el NIST estandarizó en FIPS 204 (2024). Qustody la usa tal como está publicada, mediante la verificación que Stellar añadió a Soroban en el Protocolo 30 (CAP-87).',
      },
      {
        q: '¿Stellar no admite ya firmas poscuánticas?',
        a: 'Sí, y Qustody se apoya en ello. El plan público de preparación cuántica de Stellar abrió la verificación ML-DSA a las smart accounts en el Protocolo 30, activo en mainnet desde finales de noviembre de 2026, y prevé firmantes poscuánticos para todas las cuentas en 2027. Qustody es una cuenta y una wallet encima: ML-DSA como única autoridad y claves para agentes de IA con límites que impone la cuenta.',
      },
      {
        q: '¿Por qué no firmar con Ed25519 y ML-DSA a la vez?',
        a: 'Cualquier clave clásica con poder sobre la cuenta se convierte en el objetivo fácil de un atacante cuántico. Qustody le da ese poder solo a ML-DSA.',
      },
      {
        q: '¿Cuánto cuesta?',
        a: `En testnet, una transferencia costó ${PROOF.feeStroops.toLocaleString('es-ES')} stroops (${xlm(PROOF.feeStroops).replace('.', ',')} XLM), verificación incluida. Crear una cuenta costó ${xlm(PROOF.createFeeStroops, 2).replace('.', ',')} XLM, sobre todo por guardar la clave de 1952 bytes y sus primeros 120 días de alquiler.`,
      },
      {
        q: '¿Puede usarlo un agente de IA con seguridad?',
        a: `Sí, con su propia clave de sesión. Fijas un activo, un máximo por pago, un presupuesto por periodo, destinatarios opcionales y una caducidad; la cuenta rechaza todo lo que se salga y el agente nunca puede ampliarlos. En testnet, un agente pagó así una API x402 con ${xlm(PROOF.agentFeeStroops).replace('.', ',')} XLM de comisión de red, pagada por el facilitador.`,
      },
      {
        q: '¿Y si pierdo el dispositivo?',
        a: 'La semilla de recuperación de 32 bytes reconstruye la clave, y la dirección de la cuenta sale de la clave. Sin la semilla, nadie puede recuperar la cuenta.',
      },
      {
        q: '¿Qué pasa si reinician testnet?',
        a: 'Los contratos vuelven solos, en las mismas direcciones. La factoría la despliega nuestra cuenta de relayer con una sal fija, y la dirección de un contrato solo depende de esas dos cosas, así que la web la vuelve a desplegar donde estaba: cuando la wallet se abre y no la encuentra, y en una comprobación diaria. Las direcciones de las cuentas salen de la factoría y de la clave, así que tampoco cambian; sus saldos y las claves de agente se pierden con el reinicio y hay que volver a crearlos. Las transacciones que enlaza esta página se guardan en el repositorio.',
      },
      {
        q: '¿Se puede usar en mainnet?',
        a: 'Todavía no. Las funciones ML-DSA están en mainnet desde el Protocolo 30, pero antes los contratos necesitan una auditoría y la wallet un relayer de producción.',
      },
    ],
  },
  status: {
    live: 'Activo ahora en testnet',
    factory: 'factoría',
    demo: 'cuenta de demo',
    restoring: 'Testnet se ha reiniciado: los contratos se están volviendo a desplegar en las mismas direcciones.',
    unknown: 'Ahora mismo no se puede consultar el estado de testnet.',
    note: 'Si reinician testnet, la web vuelve a desplegar estos contratos sola, en las mismas direcciones.',
  },
  credits: {
    kicker: 'Concebido en el',
    hackathon: 'Stellar Hacks: Full Orbit',
    imageAlt: 'Stellar Hacks: Full Orbit, el hackathon del resumen de 2026',
    idea: 'Una idea original de Antonio Maroto',
    roleBefore: 'CTO del proyecto ',
    roleAfter: '',
  },
  footer: {
    license: 'Apache-2.0',
    code: 'Código fuente',
  },
  ui: {
    tour: { open: 'Guía', next: 'Siguiente', back: 'Atrás', skip: 'Saltar', finish: 'Terminar' },
    tourSteps: {
      hero: { title: 'Qué es Qustody', body: 'Una cuenta de Stellar cuya única clave es ML-DSA, la firma poscuántica de FIPS 204, y que puede dar a los agentes de IA claves propias y limitadas. La roseta sale de la clave de la cuenta de demo real.' },
      how: { title: 'Cómo se firma un pago', body: 'Seis pasos de la clave a la liquidación. Cada uno se marca al pasar por él.' },
      proof: { title: 'Pruebas en el ledger', body: 'Cada cifra enlaza a la transacción de testnet de la que sale, también los rechazos.' },
      agents: { title: 'Claves para agentes de IA', body: 'Un agente se conecta con su propia clave y límites que aplica la cuenta. Tú firmas los límites y puedes desconectarlo.' },
      open: { title: 'Pruébalo', body: 'La wallet funciona en tu navegador sobre testnet. Tiene su propia guía.' },
    },
    tips: {
      open: 'Abre la wallet de testnet en tu navegador. Sin instalar nada y con dinero de prueba.',
      code: 'Contratos, wallet y servidor para agentes, con licencia Apache-2.0.',
      paid: 'Un endpoint HTTP 402: los agentes pagan 0,05 USDC por llamada con x402.',
      lang: 'La misma página en inglés.',
      tour: 'Un recorrido guiado y corto por esta página.',
    },
    plug: {
      agent: 'Agente',
      wallet: 'Cuenta Qustody',
      idle: 'Agente esperando',
      connecting: 'Propone sus límites',
      authorizing: 'Tu clave principal los firma',
      authorized: 'Conectado, dentro de límites',
      revoked: 'Revocado: desconectado',
    },
    plugLimits: ['≤ 0,5 USDC', '2 / día'],
    stepOf: 'Paso',
  },
};

export const CONTENT: Record<Lang, Content> = { en, es };
