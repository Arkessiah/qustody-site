import type { Lang } from './content';

// Copy for the quantum exposure check. Facts only: no risk score, no date for a quantum
// computer, no price. What it shows comes from Horizon and Stellar's history archive.

export type ExposureContent = {
  nav: string;
  teaser: string;
  meta: { title: string; description: string };
  kicker: string;
  title: string;
  lead: string;
  form: { address: string; placeholder: string; network: string; mainnet: string; testnet: string; check: string; checking: string };
  examples: { label: string; usdc: string; demo: string };
  privacy: string;
  result: {
    publicSince: string;
    onLedgerSince: string;
    masterOffDate: string;
    issuedBy: string;
    ledger: string;
    age: (years: number, days: number) => string;
    ageNote: string;
    dateUnknown: (ledger: string) => string;
    homeDomain: string;
    keys: string;
    masterOff: string;
    weight: string;
    paymentNeeds: (weight: number) => string;
    signerTypes: Record<string, string>;
    balances: string;
    noBalances: string;
    why: string;
    allAccounts: string;
    explorer: string;
  };
  cta: { button: string; note: string };
  errors: { invalid: string; contract: string; notFound: (net: string) => string; rateLimited: string; failed: string };
  back: string;
};

export const EXPOSURE: Record<Lang, ExposureContent> = {
  en: {
    nav: 'Exposure check',
    teaser: 'See since when any Stellar account’s key has been public',
    meta: {
      title: 'Stellar quantum exposure check · Qustody',
      description: 'Paste a Stellar address to see since when its Ed25519 public key has been on the ledger, which keys can sign for it and what they control.',
    },
    kicker: 'Quantum exposure check',
    title: 'How long has this account’s key been public?',
    lead: 'Every Stellar G… address is the account’s Ed25519 public key. Paste one to see since when that key has been on the ledger, which keys can sign for the account and what they control.',
    form: { address: 'Stellar address', placeholder: 'G… or M…', network: 'Network', mainnet: 'Mainnet', testnet: 'Testnet', check: 'Check', checking: 'Checking…' },
    examples: { label: 'Try:', usdc: 'Circle’s USDC issuer (mainnet)', demo: 'Qustody’s paid API account (testnet)' },
    privacy: 'The address goes from your browser to Horizon only. The date comes from Stellar’s public history archive through this site, which receives a ledger number, not the address. Nothing is stored.',
    result: {
      publicSince: 'Public since',
      onLedgerSince: 'Account on the ledger since',
      masterOffDate: 'This is the account’s own key, now disabled. The keys that sign for it were added later; their dates are not shown.',
      issuedBy: 'issued by',
      ledger: 'ledger',
      age: (y, d) => `${y > 0 ? `${y} ${y === 1 ? 'year' : 'years'} and ` : ''}${d} ${d === 1 ? 'day' : 'days'} on the ledger`,
      ageNote: 'Read from the account’s starting sequence number, which encodes the ledger it was created in. An account that bumped its sequence was created earlier than this.',
      dateUnknown: (l) => `Created in ledger ${l}; its date is not available right now.`,
      homeDomain: 'Home domain',
      keys: 'Keys that can sign for it',
      masterOff: 'The master key is disabled (weight 0): the keys below sign instead.',
      weight: 'weight',
      paymentNeeds: (w) => `A payment needs signatures adding up to weight ${w}.`,
      signerTypes: {
        ed25519_public_key: 'Ed25519 public key',
        sha256_hash: 'hash signer (not a public key)',
        preauth_tx: 'pre-authorized transaction (not a public key)',
        ed25519_signed_payload: 'Ed25519 signed payload',
      },
      balances: 'Balances',
      noBalances: 'No balances.',
      why: 'Each Ed25519 public key above can be read by anyone, and a large enough quantum computer running Shor’s algorithm could derive its private key. No one knows when such a computer will exist. The keys cannot be hidden again, and moving the funds means signing with them.',
      allAccounts: 'This holds for every classic Stellar account; it is not a flaw of this one.',
      explorer: 'Open in Stellar Expert',
    },
    cta: {
      button: 'Try a post-quantum account on testnet',
      note: 'Qustody runs on testnet only and is not audited: do not move mainnet funds to it.',
    },
    errors: {
      invalid: 'That is not a valid Stellar account address (G… or M…).',
      contract: 'That is a contract address (C…). A smart account is as safe as the keys its contract checks, which Horizon does not list. Qustody accounts are C… addresses whose only key is ML-DSA.',
      notFound: (n) => `No account with that address on ${n}. It may be unfunded, or on the other network.`,
      rateLimited: 'Horizon is limiting requests right now. Try again in a minute.',
      failed: 'Could not reach Horizon. Try again.',
    },
    back: 'Back to Qustody',
  },
  es: {
    nav: 'Exposición',
    teaser: 'Mira desde cuándo es pública la clave de cualquier cuenta de Stellar',
    meta: {
      title: 'Exposición cuántica de cuentas Stellar · Qustody',
      description: 'Pega una dirección de Stellar y mira desde cuándo su clave pública Ed25519 está en el ledger, qué claves pueden firmar y qué controlan.',
    },
    kicker: 'Exposición cuántica',
    title: '¿Desde cuándo es pública la clave de esta cuenta?',
    lead: 'Cada dirección G… de Stellar es la clave pública Ed25519 de la cuenta. Pega una y mira desde cuándo esa clave está en el ledger, qué claves pueden firmar por la cuenta y qué controlan.',
    form: { address: 'Dirección de Stellar', placeholder: 'G… o M…', network: 'Red', mainnet: 'Mainnet', testnet: 'Testnet', check: 'Comprobar', checking: 'Comprobando…' },
    examples: { label: 'Prueba:', usdc: 'Emisor de USDC de Circle (mainnet)', demo: 'Cuenta de la API de pago de Qustody (testnet)' },
    privacy: 'La dirección va de tu navegador a Horizon y a nada más. La fecha sale del archivo histórico público de Stellar a través de esta web, que recibe un número de ledger, no la dirección. No se guarda nada.',
    result: {
      publicSince: 'Pública desde',
      onLedgerSince: 'Cuenta en el ledger desde',
      masterOffDate: 'Es la clave propia de la cuenta, hoy desactivada. Las claves que firman por ella se añadieron después; sus fechas no se muestran.',
      issuedBy: 'emitido por',
      ledger: 'ledger',
      age: (y, d) => `${y > 0 ? `${y} ${y === 1 ? 'año' : 'años'} y ` : ''}${d} ${d === 1 ? 'día' : 'días'} en el ledger`,
      ageNote: 'Sale del número de secuencia inicial de la cuenta, que codifica el ledger en que se creó. Si la cuenta adelantó su secuencia, se creó antes de esta fecha.',
      dateUnknown: (l) => `Creada en el ledger ${l}; su fecha no está disponible ahora mismo.`,
      homeDomain: 'Dominio',
      keys: 'Claves que pueden firmar por ella',
      masterOff: 'La clave maestra está desactivada (peso 0): firman las claves de abajo.',
      weight: 'peso',
      paymentNeeds: (w) => `Un pago necesita firmas que sumen peso ${w}.`,
      signerTypes: {
        ed25519_public_key: 'clave pública Ed25519',
        sha256_hash: 'firmante hash (no es una clave pública)',
        preauth_tx: 'transacción preautorizada (no es una clave pública)',
        ed25519_signed_payload: 'payload firmado Ed25519',
      },
      balances: 'Saldos',
      noBalances: 'Sin saldos.',
      why: 'Cualquiera puede leer cada clave pública Ed25519 de arriba, y un ordenador cuántico lo bastante grande que ejecute el algoritmo de Shor podría obtener su clave privada. Nadie sabe cuándo existirá. Las claves no se pueden volver a ocultar, y mover los fondos exige firmar con ellas.',
      allAccounts: 'Esto vale para cualquier cuenta clásica de Stellar; no es un fallo de esta.',
      explorer: 'Abrir en Stellar Expert',
    },
    cta: {
      button: 'Prueba una cuenta post-cuántica en testnet',
      note: 'Qustody funciona solo en testnet y no está auditado: no muevas fondos de mainnet a él.',
    },
    errors: {
      invalid: 'Esa no es una dirección de cuenta de Stellar válida (G… o M…).',
      contract: 'Esa es una dirección de contrato (C…). Una smart account es tan segura como las claves que comprueba su contrato, y Horizon no las lista. Las cuentas de Qustody son direcciones C… cuya única clave es ML-DSA.',
      notFound: (n) => `No hay ninguna cuenta con esa dirección en ${n}. Puede que no tenga fondos o que esté en la otra red.`,
      rateLimited: 'Horizon está limitando las peticiones ahora mismo. Prueba dentro de un minuto.',
      failed: 'No se ha podido conectar con Horizon. Vuelve a intentarlo.',
    },
    back: 'Volver a Qustody',
  },
};

/** Public institutional account used as the one-click mainnet example. */
export const EXAMPLE_MAINNET = 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN';
/** Qustody's own paid API account on testnet. */
export const EXAMPLE_TESTNET = 'GD7NL4VGMHTTMLICSPSEOJXZRJRFDWOQ47BFNDM2WDMHVX43J5NXXNPR';
