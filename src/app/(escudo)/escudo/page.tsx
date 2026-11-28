import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { InstallButton } from '@/components/escudo/InstallButton';
import { BgVideo, Reveal } from '@/components/escudo/MotionBits';
import { IconApple, IconArrow, IconChat, IconDevice, IconHand, IconKey, IconLock, IconPhone, IconShield, IconWindows } from '@/components/escudo/Icons';

export const metadata: Metadata = {
  title: { absolute: 'Murallo — tu muralla digital en el móvil y el PC' },
  description: 'Un chequeo rápido de seguridad desde el navegador de tu móvil o tu PC, con consejos claros y siempre con tu permiso. 15 días gratis.',
};

const steps = [
  {
    n: '01',
    icon: <IconDevice />,
    title: 'Chequeo rápido',
    text: 'En segundos, Murallo mira ajustes básicos de tu navegador (conexión cifrada, privacidad) y te dice qué mejorar. Todo ocurre en tu dispositivo. No sustituye a un antivirus.',
  },
  {
    n: '02',
    icon: <IconKey />,
    title: 'Comprueba filtraciones',
    text: 'Si quieres, mira si una contraseña aparece en filtraciones públicas. Se comprueba con una huella cifrada: la contraseña nunca sale de tu dispositivo.',
  },
  {
    n: '03',
    icon: <IconHand />,
    title: 'Tú tienes la llave',
    text: 'Sin tu permiso no hacemos nada. Lo retiras y borras tus datos con un solo botón, cuando quieras.',
  },
];

const plans = [
  { name: 'Prueba', price: '0 €', note: '15 días · sin tarjeta', feats: ['Chequeo rápido del navegador', 'Comprobador de filtraciones', 'Consejos claros'], featured: false },
  { name: 'Esencial', price: '20 €', note: 'al mes · o 200 € al año', feats: ['Todo lo de Prueba', 'Soporte por email', 'Revisiones programadas (próximamente)', 'Alertas de brechas (próximamente)'], featured: true },
  { name: 'Pro', price: '100 €', note: 'al mes · o 1.000 € al año', feats: ['Todo lo de Esencial', 'Soporte prioritario', 'Hasta 10 dispositivos (próximamente)', 'Informes para equipos (próximamente)'], featured: false },
];

const principles: [ReactNode, string, string][] = [
  [<IconShield key="s" />, 'Primero tu permiso', 'Sin consentimiento no hay revisión.'],
  [<IconLock key="l" />, 'Tus datos son tuyos', 'Lo mínimo, cifrado y borrable.'],
  [<IconChat key="c" />, 'Claro y sin miedo', 'Qué pasa y qué hacer, sin alarmas falsas.'],
];

function Cta({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="m-btn m-btn-primary">
      {children}
      <span className="m-btn-dot"><IconArrow /></span>
    </Link>
  );
}

export default function Page() {
  return (
    <>
      {/* HERO: la muralla con su grieta de luz */}
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden" aria-labelledby="hero-title">
        <BgVideo src="/murallo/muralla.mp4" poster="/murallo/muralla.jpg" className="absolute inset-0 h-full w-full object-cover object-[60%_30%] md:object-[50%_35%]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(10_10_10/0.55)_0%,rgb(10_10_10/0)_26%,rgb(10_10_10/0.25)_55%,rgb(10_10_10/0.85)_82%,#0a0a0a_100%)]" />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-[linear-gradient(90deg,rgb(10_10_10/0.6)_0%,rgb(10_10_10/0)_55%)]" />
        <div className="m-grain" />

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-6 pb-14 pt-32 md:px-8 md:pb-20">
          <p className="m-label m-in" style={{ animationDelay: '0.15s' }}>
            <span className="mr-3 inline-block h-1.5 w-1.5 rounded-full bg-[var(--m-ember)] align-middle" />
            Seguridad con permiso
          </p>
          <h1 id="hero-title" className="m-display m-in mt-5 text-[clamp(46px,7.4vw,112px)]" style={{ animationDelay: '0.3s' }}>
            <span className="block md:whitespace-nowrap">Tu muralla digital.</span>
            <span className="m-muted-word block md:whitespace-nowrap">Tú decides quién entra.</span>
          </h1>
          <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[30rem]">
              <p className="m-in text-[17px] leading-relaxed text-[var(--m-fg-80)]" style={{ animationDelay: '0.45s' }}>
                Un chequeo rápido de seguridad desde tu móvil o tu PC, y consejos claros sobre qué mejorar. Nada se revisa sin tu permiso.
              </p>
              <div className="m-in mt-7 flex flex-wrap items-center gap-3" style={{ animationDelay: '0.6s' }}>
                <Cta href="/escudo/app">Revisar mi dispositivo</Cta>
                <Link href="#como" className="m-btn m-btn-ghost m-glass">Cómo funciona</Link>
              </div>
            </div>
            <ul className="m-in m-glass grid grid-cols-3 divide-x divide-[var(--m-line)] rounded-3xl py-4 text-center md:w-[360px]" style={{ animationDelay: '0.75s' }}>
              {[
                ['15', 'días gratis'],
                ['1', 'minuto'],
                ['0', 'anuncios'],
              ].map(([n, l]) => (
                <li key={l} className="px-3">
                  <p className="text-[28px] font-light tracking-tight">{n}</p>
                  <p className="m-label mt-1 !text-[10px] !tracking-[0.16em]">{l}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CÓMO TE PROTEGE */}
      <section id="como" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-24 md:px-8 md:py-32">
        <Reveal>
          <p className="m-label">Cómo te protege</p>
          <h2 className="m-display mt-4 max-w-3xl text-[clamp(36px,5.5vw,72px)]">
            Tres pasos. <span className="m-muted-word">Ninguno a tus espaldas.</span>
          </h2>
        </Reveal>
        <ol className="mt-16 border-t border-[var(--m-line)]">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 100} className="grid gap-4 border-b border-[var(--m-line)] py-9 md:grid-cols-[120px_1fr_1.2fr] md:items-baseline md:gap-10">
                <span className="m-label !text-[var(--m-ember)]">{s.n}</span>
                <h3 className="flex items-center gap-3 text-[26px] font-medium tracking-tight md:text-[32px]">
                  <span className="text-[var(--m-fg-60)]">{s.icon}</span>
                  {s.title}
                </h3>
                <p className="max-w-[34rem] text-[16px] leading-relaxed text-[var(--m-fg-60)]">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* PLANES */}
      <section id="planes" className="mx-auto max-w-6xl scroll-mt-28 px-6 pb-24 md:px-8 md:pb-32">
        <Reveal>
          <p className="m-label">Planes</p>
          <h2 className="m-display mt-4 text-[clamp(36px,5.5vw,72px)]">
            Empieza gratis. <span className="m-muted-word">Quédate si te sirve.</span>
          </h2>
          <p className="mt-5 text-[16px] text-[var(--m-fg-60)]">Paga al año y te regalamos 2 meses.</p>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {plans.map((p, i) => (
            <Reveal key={p.name} delay={i * 100}>
              <article
                className={`m-glass flex h-full flex-col rounded-[28px] p-7 ${p.featured ? 'bg-[rgb(255_122_69/0.07)] shadow-[0_0_0_1px_rgb(255_122_69/0.35)]' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[18px] font-medium">{p.name}</h3>
                  {p.featured && <span className="m-label rounded-full bg-[var(--m-ember)] px-3 py-1 !text-[10px] !text-black">Recomendado</span>}
                </div>
                <p className="mt-8 text-[52px] font-light leading-none tracking-[-0.04em]">{p.price}</p>
                <p className="mt-2 text-[13px] text-[var(--m-fg-60)]">{p.note}</p>
                <ul className="mt-8 space-y-3 border-t border-[var(--m-line)] pt-6 text-[14px] text-[var(--m-fg-80)]">
                  {p.feats.map((f) => (
                    <li key={f} className="flex gap-3">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--m-ember)]" />
                      {f}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
        <div className="mt-10">
          <Cta href="/escudo/app">Empezar 15 días gratis</Cta>
        </div>
      </section>

      {/* DESCARGAR */}
      <section id="descargar" className="mx-auto max-w-6xl scroll-mt-28 px-6 pb-24 md:px-8 md:pb-32">
        <Reveal>
          <div className="m-glass rounded-[32px] p-8 md:p-12">
            <p className="m-label">Descargar</p>
            <h2 className="m-display mt-4 text-[clamp(32px,4.5vw,56px)]">Llévala contigo.</h2>
            <div className="mt-10 grid gap-10 md:grid-cols-3">
              <div>
                <p className="flex items-center gap-2 text-[16px] font-medium"><IconPhone /><IconWindows /> Android y Windows</p>
                <div className="mt-4"><InstallButton /></div>
              </div>
              <div>
                <p className="flex items-center gap-2 text-[16px] font-medium"><IconApple /> iPhone</p>
                <p className="mt-4 text-[14px] leading-relaxed text-[var(--m-fg-60)]">Abre la app en Safari, pulsa Compartir y elige «Añadir a pantalla de inicio».</p>
              </div>
              <div>
                <p className="flex items-center gap-2 text-[16px] font-medium"><IconPhone /> Google Play</p>
                <p className="mt-4 text-[14px] leading-relaxed text-[var(--m-fg-60)]">Muy pronto.</p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* QUIÉNES SOMOS: el umbral de luz */}
      <section id="quienes-somos" className="relative scroll-mt-20 overflow-hidden" aria-labelledby="qs-title">
        <div className="relative z-10 mx-auto max-w-6xl px-6 py-28 md:px-8 md:py-32">
          <div className="max-w-[30rem]">
            <Reveal>
              <p className="m-label">Quiénes somos</p>
              <h2 id="qs-title" className="m-display mt-4 text-[clamp(36px,5vw,64px)]">
                Seguridad que <span className="m-muted-word">se entiende.</span>
              </h2>
              <p className="mt-6 text-[16px] leading-relaxed text-[var(--m-fg-80)]">
                Murallo nace de una idea sencilla: proteger tu vida digital no debería exigir ser experto. Igual que cierras la puerta de casa con llave, deberías poder revisar lo básico en un minuto y entender qué mejorar.
              </p>
              <p className="mt-4 text-[16px] leading-relaxed text-[var(--m-fg-80)]">
                Es un proyecto independiente creado en España por Lucas Expósito. No vendemos tus datos, no usamos publicidad y nunca revisamos nada sin tu permiso.
              </p>
            </Reveal>
            <Reveal delay={150}>
              <ul className="mt-10 space-y-5 border-t border-[var(--m-line)] pt-8">
                {principles.map(([icon, t, d]) => (
                  <li key={t} className="flex gap-4">
                    <span className="text-[var(--m-ember)]">{icon}</span>
                    <div>
                      <p className="text-[16px] font-medium">{t}</p>
                      <p className="mt-1 text-[14px] text-[var(--m-fg-60)]">{d}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
        {/* Móvil: la puerta debajo del texto. PC: a la derecha, detrás. */}
        <div className="relative -mt-16 h-[70vw] max-h-[460px] md:absolute md:inset-y-0 md:right-0 md:mt-0 md:h-auto md:max-h-none md:w-[62%]">
          <BgVideo lazy src="/murallo/umbral.mp4" poster="/murallo/umbral.jpg" className="h-full w-full object-cover object-center" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#0a0a0a_0%,rgb(10_10_10/0)_30%,rgb(10_10_10/0)_75%,#0a0a0a_100%)] md:bg-[linear-gradient(90deg,#0a0a0a_0%,rgb(10_10_10/0)_45%)]" />
          <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(180deg,#0a0a0a_0%,rgb(10_10_10/0)_22%,rgb(10_10_10/0)_58%,#0a0a0a_86%)] md:block" />
        </div>
      </section>

      {/* CIERRE */}
      <section className="mx-auto max-w-6xl px-6 py-24 text-center md:px-8 md:py-32">
        <Reveal>
          <h2 className="m-display text-[clamp(40px,7vw,96px)]">
            Levanta tu muralla. <span className="m-muted-word block">Hoy, en un minuto.</span>
          </h2>
          <div className="mt-10 flex justify-center">
            <Cta href="/escudo/app">Revisar mi dispositivo</Cta>
          </div>
        </Reveal>
      </section>
    </>
  );
}
