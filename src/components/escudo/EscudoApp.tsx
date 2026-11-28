'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PasswordCheck } from './PasswordCheck';

const KEY = 'escudo.v1';
const TRIAL_DAYS = 15;
const DAY = 86_400_000;

type State = { consentAt: number | null; trialStart: number | null; plan: 'trial' | 'basic' | 'pro' };
type Check = { id: string; label: string; ok: boolean; tip: string };

const empty: State = { consentAt: null, trialStart: null, plan: 'trial' };

const persist = (next: State) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
};

const load = (): State => {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return empty;
  }
};

// Revisiones 100 % locales: no se envía nada fuera del dispositivo.
function runChecks(): Check[] {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return [
    { id: 'https', label: 'Conexión cifrada (HTTPS)', ok: location.protocol === 'https:' || location.hostname === 'localhost', tip: 'Usa solo webs con candado.' },
    { id: 'secure', label: 'Contexto seguro del navegador', ok: window.isSecureContext, tip: 'Actualiza el navegador.' },
    { id: 'dnt', label: 'Privacidad (no rastrear)', ok: n.doNotTrack === '1' || !!n.globalPrivacyControl, tip: 'Activa "No rastrear" en el navegador.' },
    { id: 'online', label: 'Dispositivo conectado a la red', ok: n.onLine, tip: 'Comprueba tu Wi-Fi.' },
  ];
}

const plans = [
  { id: 'trial', name: 'Prueba', price: 'Gratis', note: `${TRIAL_DAYS} días`, feats: ['Revisión básica del dispositivo', 'Consejos de seguridad', 'Sin tarjeta'] },
  { id: 'basic', name: 'Esencial', price: '20 €', note: 'por mes', feats: ['Todo lo de Prueba', 'Revisiones programadas', 'Alertas de brechas', 'Soporte por email'] },
  { id: 'pro', name: 'Pro', price: '100 €', note: 'por mes', feats: ['Todo lo de Esencial', 'Hasta 10 dispositivos', 'Informes para equipos', 'Soporte prioritario'] },
] as const;

const shown = (p: (typeof plans)[number], yearly: boolean) => (p.id === 'basic' && yearly ? '200 €' : p.id === 'pro' && yearly ? '1.000 €' : p.price);

const card = 'rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg-2)] p-6 shadow-[0_8px_30px_rgb(0_0_0/0.25)]';

export function EscudoApp() {
  const [s, setS] = useState<State>(empty);
  const [ready, setReady] = useState(false);
  const [agree, setAgree] = useState(false);
  const [yearly, setYearly] = useState(false);
  const [checks, setChecks] = useState<Check[]>([]);

  useEffect(() => {
    // Lectura de localStorage solo posible en cliente.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setS(load());
    setReady(true);
  }, []);

  // Solo tras el consentimiento: registra la app instalable.
  useEffect(() => {
    if (s.consentAt && 'serviceWorker' in navigator) navigator.serviceWorker.register('/escudo-sw.js', { scope: '/escudo' }).catch(() => {});
  }, [s.consentAt]);

  // Vuelta de Stripe: el servidor confirma el pago y el plan reales.
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('session_id');
    if (!id) return;
    history.replaceState(null, '', '/escudo');
    fetch(`/api/checkout?session_id=${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { plan?: 'basic' | 'pro' } | null) => {
        if (d?.plan) {
          const next = { ...load(), plan: d.plan };
          persist(next);
          setS(next);
        }
        else alert('No pudimos confirmar el pago. Si te han cobrado, escríbenos.');
      })
      .catch(() => alert('No pudimos confirmar el pago. Inténtalo de nuevo.'));
  }, []);

  const save = (next: State) => {
    setS(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  if (!ready) return null;

  // eslint-disable-next-line react-hooks/purity
  const left = s.trialStart ? Math.max(0, Math.ceil((s.trialStart + TRIAL_DAYS * DAY - Date.now()) / DAY)) : TRIAL_DAYS;
  const expired = s.plan === 'trial' && s.trialStart !== null && left === 0;

  // 1) Sin consentimiento no se hace nada.
  if (!s.consentAt) {
    return (
      <div className="mx-auto max-w-2xl px-4 pb-16 pt-10">
        <div className={card}>
          <h1 className="text-2xl font-semibold">Antes de empezar</h1>
          <p className="mt-3 text-[var(--color-fg-2)]">Escudo solo revisa tu dispositivo si tú lo permites. Esto es lo que haremos:</p>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-[var(--color-fg-2)]">
            <li>Revisiones de seguridad que se ejecutan en tu dispositivo.</li>
            <li>No enviamos tus archivos, contraseñas ni historial a ningún servidor.</li>
            <li>Al comprobar una contraseña, solo se envía un trocito cifrado de ella a Have I Been Pwned (que verá tu IP).</li>
            <li>Puedes retirar el consentimiento y borrar tus datos cuando quieras.</li>
          </ul>
          <label className="mt-6 flex items-start gap-3">
            <input type="checkbox" className="mt-1 size-5" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>He leído la <Link className="underline" href="/escudo/privacidad">política de privacidad</Link> y acepto estas revisiones.</span>
          </label>
          <button
            disabled={!agree}
            onClick={() => save({ ...s, consentAt: Date.now(), trialStart: s.trialStart ?? Date.now() })}
            className="mt-6 rounded-xl bg-[var(--color-accent)] px-5 py-3 font-semibold text-[var(--color-accent-ink)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Aceptar y empezar prueba de {TRIAL_DAYS} días
          </button>
        </div>
      </div>
    );
  }

  const score = checks.length ? Math.round((checks.filter((c) => c.ok).length / checks.length) * 100) : null;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 pb-12 pt-10">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-semibold">Tu panel</h1>
        <span className="rounded-full border border-[var(--color-line-strong)] px-4 py-1 text-sm">
          {s.plan === 'trial' ? (expired ? 'Prueba terminada' : `Prueba: ${left} días`) : `Plan ${s.plan === 'basic' ? 'Esencial' : 'Pro'}`}
        </span>
      </header>

      <section className={card}>
        <h2 className="text-xl font-semibold">Revisión del dispositivo</h2>
        {expired ? (
          <p className="mt-3 text-[var(--color-danger)]">Tu prueba terminó. Elige un plan para seguir.</p>
        ) : (
          <>
            <button onClick={() => setChecks(runChecks())} className="mt-4 rounded-xl bg-[var(--color-accent)] px-5 py-3 font-semibold text-[var(--color-accent-ink)]">
              Revisar ahora
            </button>
            {score !== null && <p className="mt-4 text-4xl font-semibold">{score}/100</p>}
            <ul className="mt-4 divide-y divide-[var(--color-line)]">
              {checks.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-4 py-3">
                  <span>{c.ok ? '✅' : '⚠️'} {c.label}</span>
                  {!c.ok && <span className="text-sm text-[var(--color-fg-2)]">{c.tip}</span>}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className={card}>
        <h2 className="text-xl font-semibold">¿Te han robado la contraseña?</h2>
        {expired ? <p className="mt-3 text-[var(--color-danger)]">Disponible con un plan activo.</p> : <div className="mt-3"><PasswordCheck /></div>}
      </section>

      <div className="flex items-center justify-center gap-2">
        {[false, true].map((y) => (
          <button
            key={String(y)}
            onClick={() => setYearly(y)}
            aria-pressed={yearly === y}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${yearly === y ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)]' : 'border border-[var(--color-line-strong)]'}`}
          >
            {y ? 'Anual · 2 meses gratis' : 'Mensual'}
          </button>
        ))}
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <div key={p.id} className={`${card} ${s.plan === p.id ? 'ring-2 ring-[var(--color-accent)]' : ''}`}>
            <h3 className="text-lg font-semibold">{p.name}</h3>
            <p className="mt-2 text-3xl font-semibold">{shown(p, yearly)} <span className="text-sm font-normal text-[var(--color-fg-2)]">{p.id === 'trial' ? p.note : yearly ? 'al año' : 'por mes'}</span></p>
            <ul className="mt-4 space-y-1 text-sm text-[var(--color-fg-2)]">{p.feats.map((f) => <li key={f}>✓ {f}</li>)}</ul>
            {p.id !== 'trial' && (
              <button
                onClick={async () => {
                  try {
                    const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan: p.id, yearly }) });
                    const d = (await r.json().catch(() => ({}))) as { url?: string };
                    if (d.url) location.href = d.url;
                    else alert('Los pagos aún no están activados.');
                  } catch {
                    alert('Sin conexión. Inténtalo de nuevo.');
                  }
                }}
                className="mt-5 w-full rounded-xl border border-[var(--color-line-strong)] px-4 py-2 font-semibold hover:bg-[var(--color-bg-3)]"
              >
                Elegir {p.name}
              </button>
            )}
          </div>
        ))}
      </section>

      <button
        onClick={() => { try { localStorage.removeItem(KEY); } catch {} setS(empty); setChecks([]); setAgree(false); }}
        className="text-sm text-[var(--color-fg-3)] underline"
      >
        Retirar consentimiento y borrar mis datos
      </button>
    </div>
  );
}
