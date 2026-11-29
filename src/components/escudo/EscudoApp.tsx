'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ScamChecker } from './ScamChecker';
import { ScamQuiz } from './ScamQuiz';
import { StatusDot } from './StatusDot';

type Me = {
  user: { email: string | null } | null;
  consentAt?: string;
  trialEndsAt?: string | null;
  plan?: 'trial' | 'basic' | 'pro';
  status?: string;
  allowed?: boolean;
  // Modo abierto: aún no hay cuentas (Supabase sin configurar). Funciona todo lo local, sin registro ni pagos.
  local?: boolean;
};
type Check = { id: string; label: string; ok: boolean; tip: string };

const TRIAL_DAYS = 15;
const DAY = 86_400_000;

const errors: Record<string, string> = {
  enlace: 'El enlace no es válido o ha caducado. Pide otro desde este mismo navegador.',
  servidor: 'No pudimos guardar tu consentimiento. Inténtalo de nuevo.',
  config: 'Las cuentas aún no están activadas.',
};

const getMe = async (): Promise<Me | null> => {
  const r = await fetch('/api/escudo/me', { cache: 'no-store' }).catch(() => null);
  if (r?.ok) return (await r.json()) as Me;
  const d = (await r?.json().catch(() => null)) as { error?: string } | null;
  return d?.error === 'Cuentas no configuradas' ? { user: null, local: true } : null;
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
  { id: 'trial', name: 'Prueba', price: 'Gratis', note: `${TRIAL_DAYS} días`, feats: ['Detector de estafas ilimitado', 'Simulacro para practicar', 'Sin tarjeta'] },
  { id: 'basic', name: 'Particular', price: '7 €', note: 'por mes', feats: ['Todo lo de Prueba', 'Detector automático en Android y PC', 'Simulacros para practicar'] },
  { id: 'pro', name: 'Comercio', price: '29 €', note: 'por mes', feats: ['Hasta 5 móviles', 'Estafas a negocios: IBAN, facturas, falso jefe', 'Simulacro mensual para tu equipo', 'Panel del responsable (próximamente)'] },
] as const;

const shown = (p: (typeof plans)[number], yearly: boolean) => (p.id === 'basic' && yearly ? '70 €' : p.id === 'pro' && yearly ? '290 €' : p.price);

const card = 'm-glass rounded-[28px] p-6 md:p-8';

export function EscudoApp() {
  const [me, setMe] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);
  const [agree, setAgree] = useState(false);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [yearly, setYearly] = useState(false);
  const [checks, setChecks] = useState<Check[]>([]);

  // El estado (consentimiento, prueba y plan) lo decide el servidor.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const err = q.get('error');
    const paid = q.get('pago') === 'ok';
    if (err || paid) history.replaceState(null, '', '/escudo/app');
    try {
      localStorage.removeItem('escudo.v1'); // Restos de la versión anterior.
    } catch {}

    let tries = paid ? 8 : 1;
    const poll = async () => {
      const d = await getMe();
      setMe(d);
      setReady(true);
      if (err) setNotice(errors[err] ?? 'Algo salió mal.');
      else if (paid) setNotice(d?.plan && d.plan !== 'trial' ? '¡Pago confirmado! Gracias.' : 'Confirmando el pago…');
      // El webhook de Stripe puede tardar unos segundos: se reintenta.
      if (paid && (!d?.plan || d.plan === 'trial') && --tries > 0) setTimeout(poll, 2000);
      else if (paid && d?.plan === 'trial') setNotice('El pago aún no aparece. Si te han cobrado, recarga en un minuto o escríbenos.');
    };
    poll();
  }, []);

  // Solo tras el consentimiento: registra la app instalable.
  useEffect(() => {
    if (me?.consentAt && 'serviceWorker' in navigator) navigator.serviceWorker.register('/escudo-sw.js', { scope: '/escudo' }).catch(() => {});
  }, [me?.consentAt]);

  if (!ready) return null;

  const btn = 'rounded-full bg-[var(--m-fg)] px-6 py-3 font-medium text-black transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40';
  const banner = notice && <p role="status" className="m-glass rounded-2xl px-5 py-4 text-sm">{notice}</p>;

  if (!me) {
    return (
      <div className="mx-auto max-w-2xl px-4 pb-16 pt-28">
        <div className={card}>
          <h1 className="text-2xl font-semibold">Murallo no está disponible ahora</h1>
          <p className="mt-3 text-[var(--m-fg-60)]">No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.</p>
        </div>
      </div>
    );
  }

  // 1a) Modo abierto: consentimiento sin cuenta. Sin aceptar, no se hace nada.
  if (!me.user && me.local) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 pb-16 pt-28">
        {banner}
        <div className={card}>
          <h1 className="m-display text-[clamp(30px,4vw,44px)]">Antes de empezar</h1>
          <p className="mt-3 text-[var(--m-fg-60)]">Murallo solo actúa si tú lo permites. Esto es lo que haremos:</p>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-[var(--m-fg-60)]">
            <li>Analizar los mensajes que tú pegues para detectar estafas. El análisis se hace en tu dispositivo: el mensaje no se envía a ningún sitio.</li>
            <li>Un chequeo básico de los ajustes de tu navegador.</li>
            <li>En esta versión no guardamos ningún dato tuyo.</li>
          </ul>
          <label className="mt-6 flex items-start gap-3">
            <input type="checkbox" className="mt-1 size-5" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>He leído la <Link className="underline" href="/escudo/privacidad">política de privacidad</Link> y acepto estas condiciones.</span>
          </label>
          <button
            disabled={!agree}
            onClick={() => setMe({ user: { email: null }, local: true, consentAt: new Date().toISOString(), plan: 'trial', allowed: true })}
            className={`mt-6 ${btn}`}
          >
            Aceptar y empezar
          </button>
        </div>
      </div>
    );
  }

  // 1b) Sin consentimiento (ni cuenta) no se hace nada.
  if (!me.user) {
    const send = async () => {
      setBusy(true);
      setNotice('');
      try {
        const r = await fetch('/api/escudo/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, consent: agree }) });
        const d = (await r.json().catch(() => ({}))) as { error?: string };
        if (r.ok) setSent(true);
        else setNotice(d.error ?? 'No se pudo enviar el enlace.');
      } catch {
        setNotice('Sin conexión. Inténtalo de nuevo.');
      }
      setBusy(false);
    };
    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 pb-16 pt-28">
        {banner}
        <div className={card}>
          <h1 className="m-display text-[clamp(30px,4vw,44px)]">Antes de empezar</h1>
          <p className="mt-3 text-[var(--m-fg-60)]">Murallo solo actúa si tú lo permites. Esto es lo que haremos:</p>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-[var(--m-fg-60)]">
            <li>Analizar los mensajes que tú pegues para detectar estafas. El análisis se hace en tu dispositivo: el mensaje no se envía a ningún sitio.</li>
            <li>Un chequeo básico de los ajustes de tu navegador.</li>
                        <li>Guardamos tu email, la fecha de este consentimiento y tu plan para gestionar la prueba y el pago.</li>
            <li>Puedes retirar el consentimiento y borrar tus datos cuando quieras.</li>
          </ul>
          {sent ? (
            <p className="mt-6 font-semibold">Te hemos enviado un enlace a {email}. Ábrelo en este mismo navegador para empezar.</p>
          ) : (
            <form
              className="mt-6 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (agree && !busy) send();
              }}
            >
              <label className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 size-5" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <span>He leído la <Link className="underline" href="/escudo/privacidad">política de privacidad</Link> y acepto estas condiciones.</span>
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-full border border-[var(--m-fg-40)] bg-transparent px-4 py-3"
              />
              <button type="submit" disabled={!agree || busy} className={btn}>
                Aceptar y recibir enlace · {TRIAL_DAYS} días gratis
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // eslint-disable-next-line react-hooks/purity
  const left = me.trialEndsAt ? Math.max(0, Math.ceil((new Date(me.trialEndsAt).getTime() - Date.now()) / DAY)) : 0;
  const plan = me.plan ?? 'trial';
  const expired = !me.allowed;

  const score = checks.length ? Math.round((checks.filter((c) => c.ok).length / checks.length) * 100) : null;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 pb-12 pt-28">
      {banner}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="m-display text-[clamp(36px,5vw,56px)]">Tu panel</h1>
          {me.user.email && <p className="text-sm text-[var(--m-fg-60)]">{me.user.email}</p>}
        </div>
        <span className="rounded-full border border-[var(--m-line)] px-4 py-1 text-sm">
          {me.local ? 'Versión abierta · gratis' : plan === 'trial' ? (expired ? 'Prueba terminada' : `Prueba: ${left} días`) : `Plan ${plan === 'basic' ? 'Particular' : 'Comercio'}${me.status === 'past_due' ? ' · pago pendiente' : ''}`}
        </span>
      </header>

      <section className={card}>
        <h2 className="text-xl font-semibold">¿Es una estafa?</h2>
        <p className="mt-2 text-sm text-[var(--m-fg-60)]">Pega un SMS, WhatsApp o email sospechoso. Se analiza en tu dispositivo.</p>
        {expired ? <p className="mt-3 text-[var(--m-warn)]">{plan === 'trial' ? 'Tu prueba terminó. Elige un plan para seguir.' : 'Tu suscripción no está activa. Revisa el pago para seguir.'}</p> : <div className="mt-5"><ScamChecker /></div>}
      </section>

      <section className={card}>
        <h2 className="text-xl font-semibold">Simulacro</h2>
        <p className="mt-2 mb-6 text-sm text-[var(--m-fg-60)]">Practica a distinguir estafas de mensajes reales.</p>
        <ScamQuiz />
      </section>

      <section className={card}>
        <h2 className="text-xl font-semibold">Chequeo rápido</h2>
        <p className="mt-2 text-sm text-[var(--m-fg-60)]">Mira ajustes básicos de tu navegador. Es una ayuda, no sustituye a un antivirus.</p>
        {expired ? (
          <p className="mt-3 text-[var(--m-warn)]">{plan === 'trial' ? 'Tu prueba terminó. Elige un plan para seguir.' : 'Tu suscripción no está activa. Revisa el pago para seguir.'}</p>
        ) : (
          <>
            <button onClick={() => setChecks(runChecks())} className="mt-4 rounded-full bg-[var(--m-fg)] px-6 py-3 font-medium text-black transition-colors hover:bg-white">
              Revisar ahora
            </button>
            {score !== null && <p className="mt-4 text-4xl font-semibold">{score}/100</p>}
            <ul className="mt-4 divide-y divide-[var(--m-line)]">
              {checks.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-4 py-3">
                  <span className="flex items-center gap-3"><StatusDot ok={c.ok} /> {c.label}</span>
                  {!c.ok && <span className="text-sm text-[var(--m-fg-60)]">{c.tip}</span>}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <div className="flex items-center justify-center gap-2">
        {[false, true].map((y) => (
          <button
            key={String(y)}
            onClick={() => setYearly(y)}
            aria-pressed={yearly === y}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${yearly === y ? 'bg-[var(--m-fg)] text-black' : 'border border-[var(--m-line)]'}`}
          >
            {y ? 'Anual · 2 meses gratis' : 'Mensual'}
          </button>
        ))}
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <div key={p.id} className={`${card} ${plan === p.id ? 'ring-2 ring-[var(--m-accent)]' : ''}`}>
            <h3 className="text-lg font-semibold">{p.name}</h3>
            <p className="mt-2 text-3xl font-semibold">{shown(p, yearly)} <span className="text-sm font-normal text-[var(--m-fg-60)]">{p.id === 'trial' ? p.note : yearly ? 'al año' : 'por mes'}</span></p>
            <ul className="mt-4 space-y-1 text-sm text-[var(--m-fg-60)]">{p.feats.map((f) => <li key={f} className="flex gap-3"><span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--m-accent)]" />{f}</li>)}</ul>
            {p.id !== 'trial' && plan === 'trial' && (
              <button
                onClick={async () => {
                  if (me.local) {
                    setNotice('Los planes de pago llegan muy pronto. Por ahora Murallo es gratis.');
                    return window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                  try {
                    const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan: p.id, yearly }) });
                    const d = (await r.json().catch(() => ({}))) as { url?: string; error?: string };
                    if (d.url) location.href = d.url;
                    else setNotice(d.error ?? 'Los pagos aún no están activados.');
                  } catch {
                    setNotice('Sin conexión. Inténtalo de nuevo.');
                  }
                }}
                className="mt-5 w-full rounded-full border border-[var(--m-line)] px-4 py-2 font-semibold hover:bg-white/5"
              >
                Elegir {p.name}
              </button>
            )}
          </div>
        ))}
      </section>

      <div className="flex flex-wrap gap-6">
        {!me.local && (
          <button
            onClick={async () => {
              await fetch('/api/escudo/logout', { method: 'POST' }).catch(() => null);
              setMe({ user: null });
              setChecks([]);
            }}
            className="text-sm text-[var(--m-fg-60)] underline"
          >
            Cerrar sesión
          </button>
        )}
        <button
          onClick={async () => {
            if (me.local) {
              setMe({ user: null, local: true });
              setChecks([]);
              setAgree(false);
              setNotice('Consentimiento retirado. No guardábamos ningún dato tuyo.');
              return;
            }
            const paid = plan !== 'trial';
            if (!confirm(paid ? 'Se cancelará tu suscripción y se borrarán tu cuenta y tus datos. ¿Seguro?' : 'Se borrarán tu cuenta y tus datos. ¿Seguro?')) return;
            const r = await fetch('/api/escudo/me', { method: 'DELETE' }).catch(() => null);
            const d = r ? ((await r.json().catch(() => ({}))) as { error?: string }) : { error: 'Sin conexión. Inténtalo de nuevo.' };
            if (r?.ok) {
              setMe({ user: null });
              setChecks([]);
              setAgree(false);
              setSent(false);
              setNotice('Consentimiento retirado y datos borrados.');
            } else setNotice(d.error ?? 'No se pudieron borrar los datos.');
          }}
          className="text-sm text-[var(--m-fg-60)] underline"
        >
          Retirar consentimiento y borrar mis datos
        </button>
      </div>
    </div>
  );
}
