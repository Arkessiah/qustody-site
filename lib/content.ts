// Every figure on the site was measured on Stellar testnet (December 2026) and links to
// the transaction it came from. Keep it that way: no number without a source.

export const LANGS = ['en', 'es'] as const;
export type Lang = (typeof LANGS)[number];

export const REPO_URL = 'https://github.com/Arkessiah/qustody';
export const EXPLORER = 'https://stellar.expert/explorer/testnet';

export const PROOF = {
  account: 'CBCAU4QLNIEQWLUK2MBDZANTQW7JNQDCNN6P2L6Z7TBGKHXRHO2G35PI',
  factory: 'CCOEE62UULF5DHNI5T7A6IVW3PLMEZAM2BCIOGHWGAFGSQJMM3GZUX2J',
  transferTx: 'a10be0f897d86d5de8710e53ed01217377357b85dd65741d1d55fe530d72acea',
  channelsTx: '669ea210dee2afe1bd9ab1b9eb85e4b546ee807f78bfebd9db3e673b4e28865e',
  createTx: 'da7ee0c2236f67ea2b46174503bb6a0ab5e29e39234bd9628d34e03a387a387a',
  instructions: 3_564_925,
  feeStroops: 17_741,
  createFeeStroops: 30_697_412,
};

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
  hero: { kicker: string; title: string; lead: string; cta: string; code: string; rosette: string; rosetteShort: string };
  problem: { title: string; body: string[]; aside: string };
  how: { title: string; lead: string; steps: Step[] };
  proof: {
    title: string;
    lead: string;
    rows: { label: string; value: string; href?: string }[];
    note: string;
  };
  sizes: { title: string; rows: { label: string; bytes: number; pq?: boolean }[] };
  who: { title: string; items: { title: string; body: string }[] };
  security: { title: string; holds: string[]; limits: string[]; holdsTitle: string; limitsTitle: string };
  faq: { title: string; items: Faq[] };
  footer: { built: string; license: string; code: string };
}

const fmt = (n: number) => n.toLocaleString('en-US');
const xlm = (stroops: number, digits = 4) => (stroops / 1e7).toFixed(digits);

const en: Content = {
  meta: {
    title: 'Qustody: post-quantum custody accounts on Stellar',
    description:
      'A Stellar wallet whose only key is ML-DSA (FIPS 204). Funds move only with a lattice signature verified on-chain. Live on testnet.',
  },
  nav: { how: 'How it works', proof: 'Proof', who: 'Who it is for', security: 'Security', faq: 'FAQ', code: 'Code', open: 'Open the wallet' },
  hero: {
    kicker: 'Post-quantum custody · Stellar',
    title: 'Funds only a lattice key can move.',
    lead: 'Qustody is a Stellar account whose only key is ML-DSA, the signature standard NIST published as FIPS 204. Every transfer is verified on-chain, and no classical key can touch the funds, now or later.',
    cta: 'Open the wallet',
    code: 'Read the code',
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
        body: 'Your browser signs the payload under the context "qustody/auth/v1", so the same key cannot be tricked into authorizing something else.',
        figure: '3,309 B signature',
      },
      {
        n: '05',
        title: 'Verified on-chain',
        body: "The account's __check_auth runs ML-DSA verification as a native Soroban host function, added in Protocol 30 (CAP-87). A wrong key stops the transfer here.",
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
      { label: 'A USDC transfer relayed by OpenZeppelin Channels', value: `${PROOF.channelsTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.channelsTx}` },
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
    ],
    limits: [
      'Testnet only. The contracts have not been audited.',
      'One key, no co-signers or spending limits yet.',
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
        q: 'Why not sign with both Ed25519 and ML-DSA?',
        a: 'Any classical key with power over the account becomes the easier target for a quantum attacker. Qustody gives that power to ML-DSA alone.',
      },
      {
        q: 'What does it cost?',
        a: `On testnet, a transfer cost ${fmt(PROOF.feeStroops)} stroops (${xlm(PROOF.feeStroops)} XLM), verification included. Creating an account cost ${xlm(PROOF.createFeeStroops, 2)} XLM, mostly storage for the 1,952-byte key and its first 120 days of rent.`,
      },
      {
        q: 'What if I lose the device?',
        a: 'The 32-byte recovery seed rebuilds the key, and the account address follows from the key. Without the seed, the account cannot be recovered by anyone.',
      },
      {
        q: 'Can I use it on mainnet?',
        a: 'Not yet. The ML-DSA host functions are on mainnet since Protocol 30, but the contracts need an audit and the wallet needs a production relayer first.',
      },
    ],
  },
  footer: {
    built: 'Built for Stellar Hacks: Full Orbit, December 2026.',
    license: 'Apache-2.0',
    code: 'Source code',
  },
};

const es: Content = {
  meta: {
    title: 'Qustody: cuentas de custodia poscuánticas en Stellar',
    description:
      'Una wallet de Stellar cuya única clave es ML-DSA (FIPS 204). Los fondos solo se mueven con una firma de retículos verificada en la cadena. En testnet.',
  },
  nav: { how: 'Cómo funciona', proof: 'Pruebas', who: 'Para quién', security: 'Seguridad', faq: 'Preguntas', code: 'Código', open: 'Abrir la wallet' },
  hero: {
    kicker: 'Custodia poscuántica · Stellar',
    title: 'Fondos que solo mueve una clave de retículos.',
    lead: 'Qustody es una cuenta de Stellar cuya única clave es ML-DSA, el estándar de firma que el NIST publicó como FIPS 204. Cada transferencia se verifica en la cadena y ninguna clave clásica puede tocar los fondos, ni hoy ni más adelante.',
    cta: 'Abrir la wallet',
    code: 'Ver el código',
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
        body: 'Tu navegador firma el payload con el contexto "qustody/auth/v1", así que no se puede engañar a la misma clave para que autorice otra cosa.',
        figure: 'firma de 3309 B',
      },
      {
        n: '05',
        title: 'Verificado en la cadena',
        body: 'El __check_auth de la cuenta ejecuta la verificación ML-DSA como función nativa de Soroban, añadida en el Protocolo 30 (CAP-87). Con otra clave, la transferencia se para aquí.',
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
      { label: 'Una transferencia de USDC enviada por OpenZeppelin Channels', value: `${PROOF.channelsTx.slice(0, 10)}…`, href: `${EXPLORER}/tx/${PROOF.channelsTx}` },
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
    ],
    limits: [
      'Solo testnet. Los contratos no están auditados.',
      'Una sola clave; todavía sin cofirmantes ni límites de gasto.',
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
        q: '¿Por qué no firmar con Ed25519 y ML-DSA a la vez?',
        a: 'Cualquier clave clásica con poder sobre la cuenta se convierte en el objetivo fácil de un atacante cuántico. Qustody le da ese poder solo a ML-DSA.',
      },
      {
        q: '¿Cuánto cuesta?',
        a: `En testnet, una transferencia costó ${PROOF.feeStroops.toLocaleString('es-ES')} stroops (${xlm(PROOF.feeStroops).replace('.', ',')} XLM), verificación incluida. Crear una cuenta costó ${xlm(PROOF.createFeeStroops, 2).replace('.', ',')} XLM, sobre todo por guardar la clave de 1952 bytes y sus primeros 120 días de alquiler.`,
      },
      {
        q: '¿Y si pierdo el dispositivo?',
        a: 'La semilla de recuperación de 32 bytes reconstruye la clave, y la dirección de la cuenta sale de la clave. Sin la semilla, nadie puede recuperar la cuenta.',
      },
      {
        q: '¿Se puede usar en mainnet?',
        a: 'Todavía no. Las funciones ML-DSA están en mainnet desde el Protocolo 30, pero antes los contratos necesitan una auditoría y la wallet un relayer de producción.',
      },
    ],
  },
  footer: {
    built: 'Hecho para Stellar Hacks: Full Orbit, diciembre de 2026.',
    license: 'Apache-2.0',
    code: 'Código fuente',
  },
};

export const CONTENT: Record<Lang, Content> = { en, es };
