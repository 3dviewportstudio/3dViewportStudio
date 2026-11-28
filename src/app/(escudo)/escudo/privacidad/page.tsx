import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Privacidad' };

const s = 'mt-8 text-xl font-semibold';

export default function Page() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-12 leading-relaxed text-[var(--color-fg-2)]">
      <h1 className="text-3xl font-semibold text-[var(--color-fg)]">Política de privacidad de Murallo</h1>
      <p className="mt-2 text-sm">Borrador pendiente de revisión legal antes de publicar con usuarios reales.</p>

      <h2 className={s}>1. Consentimiento</h2>
      <p>Murallo no hace ninguna revisión hasta que aceptas de forma expresa. Puedes retirar el consentimiento en cualquier momento con el botón «Retirar consentimiento y borrar mis datos».</p>

      <h2 className={s}>2. Qué datos tratamos</h2>
      <ul className="list-disc pl-5">
        <li>Tu email (para entrar con un enlace), la fecha de tu consentimiento, el inicio de la prueba y el plan contratado.</li>
        <li>Para que la prueba gratis se use una sola vez, guardamos una huella cifrada e irreversible de tu email (HMAC-SHA-256 con una clave secreta) y la fecha en que empezó tu prueba. Se conserva aunque borres tu cuenta, porque solo sirve para evitar pruebas repetidas (interés legítimo); no permite saber cuál es tu email ni contactarte.</li>
        <li>Las revisiones del dispositivo se hacen en tu propio navegador y no se envían.</li>
        <li>Al comprobar una contraseña, se calcula su huella (SHA-1) en tu dispositivo y solo se envían sus 5 primeros caracteres a Have I Been Pwned, que verá tu dirección IP. La contraseña nunca se envía ni se guarda.</li>
      </ul>

      <h2 className={s}>3. Proveedores y cookies</h2>
      <p>Tus datos de cuenta se guardan en Supabase (base de datos y envío del enlace de acceso) y los pagos los procesa Stripe; ambos actúan como encargados del tratamiento. Usamos una cookie técnica de sesión (necesaria para mantenerte conectado, dura 30 días) y otra temporal mientras confirmas el enlace del email. No usamos cookies de publicidad ni de analítica.</p>

      <h2 className={s}>4. Pagos</h2>
      <p>Los pagos los gestiona Stripe. Murallo no ve ni guarda los datos de tu tarjeta. Al borrar tu cuenta eliminamos también tu cliente en Stripe, aunque Stripe conserva las facturas el tiempo que exige la ley.</p>

      <h2 className={s}>5. Tus derechos (RGPD)</h2>
      <p>Puedes acceder, corregir, borrar u oponerte al tratamiento de tus datos, y reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>

      <h2 className={s}>6. Responsable y contacto</h2>
      <p>Lucas Expósito (España). NIF: 49553999Q. Email de contacto: <a className="underline" href="mailto:3dviewportstudio@gmail.com">3dviewportstudio@gmail.com</a>.</p>
    </article>
  );
}
