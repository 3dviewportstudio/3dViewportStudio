import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BgVideo, Reveal } from '@/components/escudo/MotionBits';
import { ScamChecker } from '@/components/escudo/ScamChecker';
import { ScamQuiz } from '@/components/escudo/ScamQuiz';
import { IconApple, IconArrow, IconChat, IconHand, IconLock, IconPhone, IconShield, IconWindows } from '@/components/escudo/Icons';

export const metadata: Metadata = {
  title: { absolute: 'Murallo — antiestafas para tiendas, clínicas y negocios' },
  description: 'Murallo vigila los mensajes de los móviles de tu negocio y avisa al momento de facturas falsas, cambios de IBAN, falsos jefes y estafas por SMS o WhatsApp. Todo se analiza en cada móvil. 15 días gratis.',
};

const scams = [
  { tag: 'Email', name: 'El proveedor que «cambia de banco»', line: '«Hemos cambiado de cuenta. A partir de ahora ingrese las facturas en ES12…»', tell: 'Llama a tu proveedor al número de siempre antes de pagar.' },
  { tag: 'WhatsApp', name: 'El falso jefe', line: '«Estoy en una reunión, no puedo hablar. Haz una transferencia urgente. Confidencial.»', tell: 'Prisa + secreto + dinero: confirma en persona.' },
  { tag: 'Email', name: 'La factura que no es tuya', line: '«Factura pendiente de pago. Abone hoy para evitar recargos.»', tell: 'Compruébala en tu contabilidad, no en el enlace.' },
  { tag: 'Llamada', name: 'El falso inspector', line: '«Su clínica no cumple el RGPD. Evite la sanción llamando hoy.»', tell: 'La AEPD no avisa por SMS ni cobra por teléfono.' },
  { tag: 'SMS', name: 'El técnico del datáfono', line: '«Actualización obligatoria de su TPV. Un técnico pasará hoy.»', tell: 'Llama al número que aparece en el propio datáfono.' },
  { tag: 'SMS', name: 'El banco alarmado', line: '«Acceso no autorizado a su cuenta de empresa. Verifique en 24 h.»', tell: 'Tu banco nunca te manda a verificar desde un enlace.' },
];

const plans = [
  { name: 'Particular', price: '7 €', note: 'al mes · 1 persona', feats: ['Detector automático en Android', 'Detector en la web para cualquier móvil o PC', 'Simulacros para practicar'], soon: [] as string[], featured: false },
  { name: 'Comercio', price: '29 €', note: 'al mes · hasta 5 móviles', feats: ['Todo lo de Particular', 'Estafas a negocios: IBAN, facturas, falso jefe', 'Simulacro mensual para tu equipo', 'Soporte por email en 24 h'], soon: ['Panel del responsable con las alertas del equipo'], featured: true },
  { name: 'Clínica', price: '59 €', note: 'al mes · hasta 15 móviles', feats: ['Todo lo de Comercio', 'Alertas de falsas inspecciones y RGPD', 'Formación online para el personal', 'Soporte prioritario'], soon: ['Informe mensual para tu responsable de protección de datos'], featured: false },
];

const principles: [ReactNode, string, string][] = [
  [<IconShield key="s" />, 'Tus mensajes no salen de tu móvil', 'El análisis se hace en tu dispositivo.'],
  [<IconLock key="l" />, 'Sin anuncios ni venta de datos', 'Vivimos de la suscripción, no de ti.'],
  [<IconChat key="c" />, 'Claro y sin miedo', 'Te decimos qué pasa y qué hacer, sin tecnicismos.'],
];

function Cta({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="m-btn m-btn-primary">
      {children}
      <span className="m-btn-dot">
        <IconArrow />
      </span>
    </Link>
  );
}

export default function Page() {
  return (
    <>
      {/* HERO: la esfera que protege + demo en vivo */}
      <section className="relative overflow-hidden" aria-labelledby="hero-title">
        <BgVideo src="/murallo/esfera.mp4" poster="/murallo/esfera.jpg" className="absolute inset-0 h-full w-full object-cover object-[62%_30%]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(5_7_13/0.5)_0%,rgb(5_7_13/0)_25%,rgb(5_7_13/0.3)_60%,#05070d_100%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(5_7_13/0.8)_0%,rgb(5_7_13/0.2)_55%,rgb(5_7_13/0.5)_100%)]" />
        <div className="m-grain" />

        <div className="relative z-10 mx-auto grid min-h-[100svh] max-w-6xl items-end gap-10 px-6 pb-14 pt-32 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:pb-20">
          <div>
            <p className="m-label m-in" style={{ animationDelay: '0.15s' }}>
              <span className="mr-3 inline-block h-1.5 w-1.5 rounded-full bg-[var(--m-accent)] align-middle" />
              Antiestafas para negocios · hecho en España
            </p>
            <h1 id="hero-title" className="m-display m-in mt-5 text-[clamp(42px,5.4vw,82px)]" style={{ animationDelay: '0.3s' }}>
              Que nadie estafe a tu negocio.
              <span className="m-muted-word block">Ni a tu equipo.</span>
            </h1>
            <p className="m-in mt-7 max-w-[30rem] text-[17px] leading-relaxed text-[var(--m-fg-80)]" style={{ animationDelay: '0.45s' }}>
              Murallo vigila los mensajes de los móviles de tu tienda o clínica y avisa al momento de facturas falsas, cambios de IBAN o falsos jefes. Pruébalo aquí: pega un mensaje sospechoso.
            </p>
            <div className="m-in mt-7 flex flex-wrap items-center gap-3" style={{ animationDelay: '0.6s' }}>
              <Cta href="/escudo/app">Probar 15 días gratis</Cta>
              <Link href="#simulacro" className="m-btn m-btn-ghost m-glass">
                Hacer el simulacro
              </Link>
            </div>
          </div>

          <div className="m-in m-glass rounded-[32px] p-6 md:p-8" style={{ animationDelay: '0.75s' }}>
            <ScamChecker compact />
          </div>
        </div>
      </section>

      {/* LAS ESTAFAS DE AQUÍ */}
      <section id="estafas" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-24 md:px-8 md:py-32">
        <Reveal>
          <p className="m-label">Lo que llega cada semana</p>
          <h2 className="m-display mt-4 max-w-3xl text-[clamp(36px,5.5vw,72px)]">
            Las estafas que llegan a los negocios. <span className="m-muted-word">Murallo las reconoce.</span>
          </h2>
        </Reveal>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {scams.map((s, i) => (
            <Reveal key={s.name} delay={(i % 3) * 90}>
              <article className="m-glass h-full rounded-[28px] p-6 transition-transform duration-300 hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <span className="m-label">{s.tag}</span>
                  <span className="h-2 w-2 rounded-full bg-[var(--m-danger)] opacity-70" />
                </div>
                <h3 className="mt-6 text-[22px] font-medium tracking-tight">{s.name}</h3>
                <p className="mt-3 text-[15px] italic leading-relaxed text-[var(--m-fg-80)]">{s.line}</p>
                <p className="mt-5 border-t border-[var(--m-line)] pt-4 text-[14px] text-[var(--m-fg-60)]">
                  <span className="text-[var(--m-accent)]">La pista:</span> {s.tell}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SIMULACRO */}
      <section id="simulacro" className="mx-auto max-w-6xl scroll-mt-28 px-6 pb-24 md:px-8 md:pb-32">
        <Reveal>
          <div className="m-glass grid gap-10 rounded-[36px] p-7 md:grid-cols-[0.8fr_1.2fr] md:p-12">
            <div>
              <p className="m-label">Simulacro</p>
              <h2 className="m-display mt-4 text-[clamp(34px,4.6vw,60px)]">
                ¿Te la colarían? <span className="m-muted-word">Compruébalo en un minuto.</span>
              </h2>
              <p className="mt-5 max-w-[24rem] text-[16px] leading-relaxed text-[var(--m-fg-60)]">
                Seis mensajes. Unos reales, otros no. Practica aquí, donde equivocarse no cuesta dinero.
              </p>
            </div>
            <ScamQuiz />
          </div>
        </Reveal>
      </section>

      {/* CÓMO FUNCIONA */}
      <section id="como" className="mx-auto max-w-6xl scroll-mt-28 px-6 pb-24 md:px-8 md:pb-32">
        <Reveal>
          <p className="m-label">Cómo funciona</p>
          <h2 className="m-display mt-4 max-w-3xl text-[clamp(36px,5.5vw,72px)]">
            Automático. <span className="m-muted-word">Y ningún dato fuera.</span>
          </h2>
        </Reveal>
        <ol className="mt-16 border-t border-[var(--m-line)]">
          {[
            ['01', 'Instala Murallo en los móviles del equipo', 'Cada persona acepta y activa el vigilante en su Android. En dos minutos está funcionando.'],
            ['02', 'Vigila solo, en cada móvil', 'Revisa los avisos de SMS, WhatsApp y correo y busca las trampas típicas: prisa, IBAN nuevos, enlaces que imitan a tu banco. Nada sale del móvil: la app no tiene internet.'],
            ['03', 'Avisa antes de que alguien pague', 'Si algo huele a estafa, salta un aviso con qué hacer: no pagar, llamar al proveedor de siempre o al 017 de INCIBE.'],
          ].map(([n, t, d], i) => (
            <Reveal as="li" key={n} delay={i * 100} className="grid gap-4 border-b border-[var(--m-line)] py-9 md:grid-cols-[120px_1fr_1.2fr] md:items-baseline md:gap-10">
              <span className="m-label !text-[var(--m-accent)]">{n}</span>
              <h3 className="text-[26px] font-medium tracking-tight md:text-[32px]">{t}</h3>
              <p className="max-w-[34rem] text-[16px] leading-relaxed text-[var(--m-fg-60)]">{d}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* PLANES */}
      <section id="planes" className="mx-auto max-w-6xl scroll-mt-28 px-6 pb-24 md:px-8 md:pb-32">
        <Reveal>
          <p className="m-label">Planes</p>
          <h2 className="m-display mt-4 text-[clamp(36px,5.5vw,72px)]">
            Menos que una sola transferencia perdida. <span className="m-muted-word">Mucho menos.</span>
          </h2>
          <p className="mt-5 text-[16px] text-[var(--m-fg-60)]">15 días gratis sin tarjeta. Paga al año y te regalamos 2 meses. ¿Más de 15 móviles? <a className="underline" href="mailto:3dviewportstudio@gmail.com">Escríbenos</a>.</p>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {plans.map((p, i) => (
            <Reveal key={p.name} delay={i * 100}>
              <article className={`m-glass flex h-full flex-col rounded-[28px] p-7 ${p.featured ? 'shadow-[0_0_0_1px_rgb(138_240_200/0.4)]' : ''}`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-[18px] font-medium">{p.name}</h3>
                  {p.featured && <span className="m-label rounded-full bg-[var(--m-accent)] px-3 py-1 !text-[10px] !text-black">Para tiendas</span>}
                </div>
                <p className="mt-8 text-[56px] font-light leading-none tracking-[-0.04em]">{p.price}</p>
                <p className="mt-2 text-[13px] text-[var(--m-fg-60)]">{p.note}</p>
                <ul className="mt-8 space-y-3 border-t border-[var(--m-line)] pt-6 text-[14px] text-[var(--m-fg-80)]">
                  {p.feats.map((f) => (
                    <li key={f} className="flex gap-3">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--m-accent)]" />
                      {f}
                    </li>
                  ))}
                  {p.soon.map((f) => (
                    <li key={f} className="flex gap-3 text-[var(--m-fg-60)]">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full border border-[var(--m-fg-60)]" />
                      <span>
                        {f} <span className="m-label !text-[10px] !tracking-[0.12em]">pronto</span>
                      </span>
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
            <h2 className="m-display mt-4 text-[clamp(32px,4.5vw,56px)]">Llévala en el bolsillo.</h2>
            <div className="mt-10 grid gap-10 md:grid-cols-3">
              <div>
                <p className="flex items-center gap-2 text-[16px] font-medium">
                  <IconPhone />
                  Android · avisa solo
                </p>
                <p className="mt-4 text-[14px] leading-relaxed text-[var(--m-fg-60)]">La app vigila los mensajes y avisa sola. Pídenos el enlace de instalación para tu equipo mientras llega a Google Play.</p>
              </div>
              <div>
                <p className="flex items-center gap-2 text-[16px] font-medium">
                  <IconApple /><IconWindows /> iPhone y PC
                </p>
                <p className="mt-4 text-[14px] leading-relaxed text-[var(--m-fg-60)]">Usa el detector web: pega el mensaje y te dice si es estafa. En iPhone, Apple no permite vigilar mensajes de forma automática.</p>
              </div>
              <div>
                <p className="flex items-center gap-2 text-[16px] font-medium">
                  <IconPhone /> Google Play
                </p>
                <p className="mt-4 text-[14px] leading-relaxed text-[var(--m-fg-60)]">Muy pronto.</p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* QUIÉNES SOMOS */}
      <section id="quienes-somos" className="relative scroll-mt-20 overflow-hidden" aria-labelledby="qs-title">
        <div className="relative z-10 mx-auto max-w-6xl px-6 py-28 md:px-8 md:py-32">
          <div className="max-w-[30rem]">
            <Reveal>
              <p className="m-label">Quiénes somos</p>
              <h2 id="qs-title" className="m-display mt-4 text-[clamp(36px,5vw,64px)]">
                Para que ningún mensaje <span className="m-muted-word">le cueste dinero a tu negocio.</span>
              </h2>
              <p className="mt-6 text-[16px] leading-relaxed text-[var(--m-fg-80)]">
                Murallo nace de ver cómo pequeños negocios pierden dinero por un solo mensaje: un proveedor que «cambia de banco», un falso jefe con prisa, una factura que no era suya. Las grandes empresas tienen departamentos de seguridad; una tienda o una clínica, no.
              </p>
              <p className="mt-4 text-[16px] leading-relaxed text-[var(--m-fg-80)]">
                Es un proyecto independiente creado en España por Lucas Expósito. Sin anuncios, sin vender datos y sin revisar nada sin tu permiso.
              </p>
            </Reveal>
            <Reveal delay={150}>
              <ul className="mt-10 space-y-5 border-t border-[var(--m-line)] pt-8">
                {principles.map(([icon, t, d]) => (
                  <li key={t} className="flex gap-4">
                    <span className="text-[var(--m-accent)]">{icon}</span>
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
        <div className="relative -mt-16 h-[70vw] max-h-[460px] md:absolute md:inset-y-0 md:right-0 md:mt-0 md:h-auto md:max-h-none md:w-[62%]">
          <BgVideo lazy src="/murallo/umbral.mp4" poster="/murallo/umbral.jpg" className="h-full w-full object-cover object-center" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#05070d_0%,rgb(5_7_13/0)_30%,rgb(5_7_13/0)_75%,#05070d_100%)] md:bg-[linear-gradient(90deg,#05070d_0%,rgb(5_7_13/0)_45%)]" />
          <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(180deg,#05070d_0%,rgb(5_7_13/0)_22%,rgb(5_7_13/0)_58%,#05070d_86%)] md:block" />
        </div>
      </section>

      {/* CIERRE */}
      <section className="mx-auto max-w-6xl px-6 py-24 text-center md:px-8 md:py-32">
        <Reveal>
          <p className="mx-auto flex w-fit items-center gap-2 text-[var(--m-accent)]">
            <IconHand />
          </p>
          <h2 className="m-display mt-4 text-[clamp(40px,7vw,96px)]">
            La próxima vez, <span className="m-muted-word block">pregunta antes de pulsar.</span>
          </h2>
          <div className="mt-10 flex justify-center">
            <Cta href="/escudo/app">Probar 15 días gratis</Cta>
          </div>
        </Reveal>
      </section>
    </>
  );
}
