import type { Metadata } from 'next';
import Link from 'next/link';
import { InstallButton } from '@/components/escudo/InstallButton';

export const metadata: Metadata = {
  title: { absolute: 'Murallo — tu muralla digital en el móvil y el PC' },
  description: 'Comprueba si tus contraseñas se han filtrado y revisa la seguridad de tu dispositivo. Siempre con tu permiso. 15 días gratis.',
};

const card = 'rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg-2)] p-6 shadow-[0_8px_30px_rgb(0_0_0/0.25)]';
const h2 = 'text-2xl font-semibold sm:text-3xl';

const features = [
  { icon: '🔑', title: 'Contraseñas filtradas', text: 'Descubre si una contraseña aparece en filtraciones públicas sin que salga de tu dispositivo.' },
  { icon: '🛡️', title: 'Revisión del dispositivo', text: 'Una nota de seguridad y consejos claros para mejorarla, en segundos.' },
  { icon: '✋', title: 'Tú decides', text: 'Sin tu permiso no hacemos nada. Puedes retirarlo y borrar tus datos con un botón.' },
];

const plans = [
  { name: 'Prueba', price: 'Gratis', note: '15 días', feats: ['Revisión básica', 'Comprobador de contraseñas', 'Sin tarjeta'] },
  { name: 'Esencial', price: '20 €', note: 'al mes · 200 € al año', feats: ['Todo lo de Prueba', 'Revisiones programadas', 'Alertas de brechas', 'Soporte por email'] },
  { name: 'Pro', price: '100 €', note: 'al mes · 1.000 € al año', feats: ['Todo lo de Esencial', 'Hasta 10 dispositivos', 'Informes para equipos', 'Soporte prioritario'] },
];

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl space-y-20 px-4 py-14">
      <section className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">Seguridad con permiso</p>
        <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">Tu muralla digital, en el móvil y en el PC</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-[var(--color-fg-2)]">Murallo te avisa si tus contraseñas se han filtrado y te dice cómo proteger tu dispositivo. Sin letra pequeña.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/escudo/app" className="rounded-xl bg-[var(--color-accent)] px-6 py-3 font-semibold text-[var(--color-accent-ink)]">Probar 15 días gratis</Link>
          <Link href="#descargar" className="rounded-xl border border-[var(--color-line-strong)] px-6 py-3 font-semibold">Descargar app</Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className={card}>
            <p className="text-3xl" aria-hidden>{f.icon}</p>
            <h3 className="mt-3 text-lg font-semibold">{f.title}</h3>
            <p className="mt-2 text-[var(--color-fg-2)]">{f.text}</p>
          </div>
        ))}
      </section>

      <section id="planes" className="scroll-mt-24">
        <h2 className={`${h2} text-center`}>Planes</h2>
        <p className="mt-2 text-center text-[var(--color-fg-2)]">Paga al año y te regalamos 2 meses.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {plans.map((p) => (
            <div key={p.name} className={card}>
              <h3 className="text-lg font-semibold">{p.name}</h3>
              <p className="mt-2 text-3xl font-semibold">{p.price}</p>
              <p className="text-sm text-[var(--color-fg-2)]">{p.note}</p>
              <ul className="mt-4 space-y-1 text-sm text-[var(--color-fg-2)]">{p.feats.map((x) => <li key={x}>✓ {x}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section id="descargar" className={`${card} scroll-mt-24`}>
        <h2 className={h2}>Descarga Murallo</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div>
            <h3 className="font-semibold">📱 Android y 💻 Windows</h3>
            <div className="mt-3"><InstallButton /></div>
          </div>
          <div>
            <h3 className="font-semibold">🍎 iPhone</h3>
            <p className="mt-3 text-sm text-[var(--color-fg-2)]">Abre la app en Safari, pulsa Compartir y luego «Añadir a pantalla de inicio».</p>
          </div>
          <div>
            <h3 className="font-semibold">▶️ Google Play</h3>
            <p className="mt-3 text-sm text-[var(--color-fg-2)]">Muy pronto.</p>
          </div>
        </div>
      </section>

      <section id="quienes-somos" className="scroll-mt-24 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className={h2}>Quiénes somos</h2>
          <p className="mt-4 text-[var(--color-fg-2)]">Murallo nace con una idea sencilla: la seguridad digital tiene que entenderse sin ser experto. Igual que cierras la puerta de casa con llave, deberías saber en un minuto si tus contraseñas están a salvo.</p>
          <p className="mt-4 text-[var(--color-fg-2)]">Murallo es un proyecto independiente creado en España por Lucas Expósito. No vendemos tus datos, no usamos publicidad y nunca revisamos nada sin tu permiso.</p>
        </div>
        <div className={card}>
          <h3 className="text-lg font-semibold">Nuestros principios</h3>
          <ul className="mt-4 space-y-3 text-[var(--color-fg-2)]">
            <li>✋ <strong className="text-[var(--color-fg)]">Primero tu permiso.</strong> Sin consentimiento no hay revisión.</li>
            <li>🔒 <strong className="text-[var(--color-fg)]">Tus datos son tuyos.</strong> Lo mínimo, cifrado y borrable.</li>
            <li>💬 <strong className="text-[var(--color-fg)]">Claro y sin miedo.</strong> Te explicamos qué pasa y qué hacer, sin alarmas falsas.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
