"use client";

import { useState, type FormEvent } from 'react';
import type { Lang } from '@/lib/content';
import { EXAMPLE_MAINNET, EXAMPLE_TESTNET, EXPOSURE } from '@/lib/exposure-content';
import { EXPLORER_BASE, HORIZON, age, parseAddress, summarize, type HorizonAccount, type Net, type Summary } from '@/lib/exposure';

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'done'; net: Net; summary: Summary; createdAt: Date | null };

/**
 * The address never leaves the browser except to Horizon, and it is kept out of the URL so
 * that analytics only ever see the page path.
 */
export function ExposureCheck({ lang }: { lang: Lang }) {
  const t = EXPOSURE[lang];
  const [address, setAddress] = useState('');
  const [net, setNet] = useState<Net>('public');
  const [state, setState] = useState<State>({ status: 'idle' });
  const netName = (n: Net) => (n === 'public' ? t.form.mainnet : t.form.testnet);

  async function check(input: string, network: Net) {
    const parsed = parseAddress(input);
    if (parsed.kind === 'invalid') return setState({ status: 'error', message: t.errors.invalid });
    if (parsed.kind === 'contract') return setState({ status: 'error', message: t.errors.contract });
    setState({ status: 'loading' });
    try {
      const res = await fetch(`${HORIZON[network]}/accounts/${parsed.account}`, { signal: AbortSignal.timeout(10_000) });
      if (res.status === 404) return setState({ status: 'error', message: t.errors.notFound(netName(network)) });
      if (res.status === 429) return setState({ status: 'error', message: t.errors.rateLimited });
      if (!res.ok) return setState({ status: 'error', message: t.errors.failed });
      const summary = summarize((await res.json()) as HorizonAccount);
      let createdAt: Date | null = null;
      try {
        const when = await fetch(`/api/ledger-time?net=${network}&seq=${summary.creationLedger}`, { signal: AbortSignal.timeout(12_000) });
        if (when.ok) createdAt = new Date(((await when.json()) as { closedAt: string }).closedAt);
      } catch {
        // The date is a bonus: show the rest without it.
      }
      setState({ status: 'done', net: network, summary, createdAt });
    } catch {
      setState({ status: 'error', message: t.errors.failed });
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void check(address, net);
  }

  function example(a: string, n: Net) {
    setAddress(a);
    setNet(n);
    void check(a, n);
  }

  const num = (s: string) => new Intl.NumberFormat(lang, { maximumFractionDigits: 2 }).format(Number(s));
  const short = (k: string) => (k.length > 16 ? `${k.slice(0, 6)}…${k.slice(-6)}` : k);

  return (
    <div className="exposure">
      <form className="exposure-form" onSubmit={submit}>
        <label className="exposure-field">
          <span className="kicker">{t.form.address}</span>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={t.form.placeholder}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="characters"
            inputMode="text"
          />
        </label>
        <label className="exposure-field net">
          <span className="kicker">{t.form.network}</span>
          <select value={net} onChange={(e) => setNet(e.target.value as Net)}>
            <option value="public">{t.form.mainnet}</option>
            <option value="testnet">{t.form.testnet}</option>
          </select>
        </label>
        <button type="submit" className="btn primary" disabled={state.status === 'loading'}>
          {state.status === 'loading' ? t.form.checking : t.form.check}
        </button>
      </form>
      <p className="exposure-examples">
        <span>{t.examples.label}</span>
        <button type="button" className="btn small quiet" onClick={() => example(EXAMPLE_MAINNET, 'public')}>
          {t.examples.usdc}
        </button>
        <button type="button" className="btn small quiet" onClick={() => example(EXAMPLE_TESTNET, 'testnet')}>
          {t.examples.demo}
        </button>
      </p>
      <p className="note">{t.privacy}</p>

      <div aria-live="polite">
        {state.status === 'error' && <p className="exposure-error">{state.message}</p>}
        {state.status === 'done' && (
          <article className="exposure-result">
            <div className="exposure-since">
              <span className="kicker">{state.summary.masterWeight === 0 ? t.result.onLedgerSince : t.result.publicSince}</span>
              {state.createdAt ? (
                <>
                  <strong>
                    {state.createdAt.toLocaleDateString(lang, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}
                  </strong>
                  <span>
                    {(() => {
                      const a = age(state.createdAt, new Date());
                      return t.result.age(a.years, a.days);
                    })()}{' '}
                    · {t.result.ledger} {state.summary.creationLedger.toLocaleString(lang)}
                  </span>
                </>
              ) : (
                <span>{t.result.dateUnknown(state.summary.creationLedger.toLocaleString(lang))}</span>
              )}
              <small>{t.result.ageNote}</small>
              {state.summary.masterWeight === 0 && <small>{t.result.masterOffDate}</small>}
            </div>

            <dl className="exposure-facts">
              {state.summary.homeDomain && (
                <>
                  <dt>{t.result.homeDomain}</dt>
                  <dd className="mono">{state.summary.homeDomain}</dd>
                </>
              )}
              <dt>{t.result.keys}</dt>
              <dd>
                {state.summary.masterWeight === 0 && <p>{t.result.masterOff}</p>}
                <ul className="exposure-keys">
                  {state.summary.signers.map((s) => (
                    <li key={s.key}>
                      <span className="mono" title={s.key}>
                        {short(s.key)}
                      </span>{' '}
                      · {t.result.signerTypes[s.type] ?? s.type} · {t.result.weight} {s.weight}
                    </li>
                  ))}
                </ul>
                <p>{t.result.paymentNeeds(state.summary.paymentWeight)}</p>
              </dd>
              <dt>{t.result.balances}</dt>
              <dd>
                {state.summary.balances.length === 0 ? (
                  t.result.noBalances
                ) : (
                  <ul className="exposure-keys">
                    {state.summary.balances.map((b) => (
                      <li key={`${b.code}-${b.issuer ?? ''}`}>
                        <span className="mono">{num(b.amount)}</span> {b.code}
                        {b.issuer && (
                          <span className="muted">
                            {' '}
                            · {t.result.issuedBy} <span className="mono">{short(b.issuer)}</span>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </dd>
            </dl>

            {state.summary.publicKeys > 0 && (
              <p className="exposure-why">
                {t.result.why} <em>{t.result.allAccounts}</em>
              </p>
            )}
            <p className="exposure-actions">
              <a className="btn primary" href={`/app?lang=${lang}`}>
                {t.cta.button}
              </a>
              <a className="btn quiet" href={`${EXPLORER_BASE[state.net]}/account/${state.summary.account}`} target="_blank" rel="noopener noreferrer">
                {t.result.explorer}
              </a>
            </p>
            <p className="note">{t.cta.note}</p>
          </article>
        )}
      </div>
    </div>
  );
}
