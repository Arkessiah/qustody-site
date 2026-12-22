"use client";

import { useEffect, useState } from 'react';

interface Labels {
  live: string;
  factory: string;
  demo: string;
  restoring: string;
  unknown: string;
  note: string;
}

/**
 * Asks /api/heal whether Qustody's contracts are on testnet right now. After a testnet reset
 * the wallet (and a daily cron) redeploy them at the same addresses; this line says which.
 */
export function TestnetStatus({ factory, account, explorer, t }: { factory: string; account: string; explorer: string; t: Labels }) {
  const [state, setState] = useState<'loading' | 'live' | 'restoring' | 'unknown'>('loading');
  const [ledger, setLedger] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/heal', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((s: { ready: boolean; latestLedger: number }) => {
        setState(s.ready ? 'live' : 'restoring');
        setLedger(s.latestLedger);
      })
      .catch(() => setState('unknown'));
  }, []);

  const short = (id: string) => `${id.slice(0, 6)}…${id.slice(-6)}`;
  return (
    <p className="testnet-status" role="status">
      {state === 'live' && (
        <>
          <span className="dot ok" aria-hidden="true" /> {t.live}
          {ledger !== null && <span className="mono"> · ledger {ledger.toLocaleString('en-US')}</span>}
          {' · '}
          {t.factory} <a href={`${explorer}/contract/${factory}`}>{short(factory)}</a>
          {' · '}
          {t.demo} <a href={`${explorer}/contract/${account}`}>{short(account)}</a>
        </>
      )}
      {state === 'restoring' && (
        <>
          <span className="dot wait" aria-hidden="true" /> {t.restoring}
        </>
      )}
      {state === 'unknown' && t.unknown}
      {state !== 'unknown' && <span className="testnet-note">{t.note}</span>}
    </p>
  );
}
