'use client';

import { useEffect, useRef, useState } from 'react';

// Simulacro: mensajes inventados con el patrón de estafas y avisos reales habituales en España.
const CARDS = [
  { from: '+34 6•• ••• 412', text: 'Hola papá, se me ha caído el móvil al váter. Este es mi número nuevo, guárdalo. ¿Puedes hacerme un Bizum de 380 €? Es urgente.', scam: true, why: 'Número desconocido, «móvil nuevo», prisa y dinero: es la estafa del hijo en apuros. Llama a su número de siempre.' },
  { from: 'Correos', text: 'Tu envío ES2847… se entregará mañana entre 10:00 y 14:00. Consulta el estado en la app de Correos.', scam: false, why: 'No pide pagos ni datos y te manda a la app oficial. Es un aviso normal.' },
  { from: 'BBVA', text: 'Se ha bloqueado su tarjeta por seguridad. Reactívela antes de 2 h en bbva-clientes-verificacion.com', scam: true, why: 'Prisa + una web que imita al banco. Tu banco nunca te pide reactivar nada desde un enlace.' },
  { from: 'Hacienda', text: 'Le corresponde una devolución de 312,40 €. Para recibirla, facilite su número de tarjeta y CVV aquí.', scam: true, why: 'Hacienda devuelve por transferencia a tu cuenta, nunca pide la tarjeta ni el CVV.' },
  { from: 'Tu médico', text: 'Recordatorio: cita el jueves 4 a las 9:30 en el centro de salud. Si no puede acudir, llame al centro.', scam: false, why: 'Sin enlaces, sin pagos, y te pide llamar al centro. Es legítimo.' },
  { from: 'Desconocido', text: 'Gané 4.000 € en un mes con este método de inversión en cripto. Plazas limitadas, escríbeme por Telegram.', scam: true, why: 'Ganancias fáciles, prisa («plazas limitadas») y te saca a otra app: falsa inversión.' },
];

export function ScamQuiz() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<boolean | null>(null);
  const [hits, setHits] = useState(0);
  const nextRef = useRef<HTMLButtonElement>(null);
  // Al responder, el foco pasa al botón «Siguiente» (los botones de respuesta desaparecen).
  useEffect(() => {
    if (pick !== null) nextRef.current?.focus();
  }, [pick]);
  const end = i >= CARDS.length;
  const c = CARDS[Math.min(i, CARDS.length - 1)]!;

  const answer = (scam: boolean) => {
    if (pick !== null) return;
    setPick(scam);
    if (scam === c.scam) setHits((h) => h + 1);
  };
  const next = () => {
    setPick(null);
    setI((n) => n + 1);
  };
  const restart = () => {
    setI(0);
    setHits(0);
    setPick(null);
  };

  if (end) {
    const msg = hits === CARDS.length ? 'Impecable. Eres una muralla.' : hits >= 4 ? 'Muy bien. Un par de trampas más y no se te escapa ninguna.' : 'Las estafas están muy bien hechas. Por eso existe Murallo.';
    return (
      <div className="m-in text-center" style={{ animationDuration: '0.6s' }}>
        <p className="m-label">Resultado</p>
        <p className="mt-3 text-[72px] font-light leading-none tracking-[-0.05em]">
          {hits}
          <span className="text-[var(--m-fg-40)]">/{CARDS.length}</span>
        </p>
        <p className="mx-auto mt-4 max-w-sm text-[16px] text-[var(--m-fg-80)]">{msg}</p>
        <button type="button" onClick={restart} className="m-btn m-btn-ghost m-glass mt-6">
          Repetir el simulacro
        </button>
      </div>
    );
  }

  const right = pick !== null && pick === c.scam;
  return (
    <div>
      <p role="status" className="sr-only">
        {pick === null ? '' : `${right ? 'Correcto' : 'Incorrecto'}. ${c.scam ? 'Era una estafa' : 'Era un mensaje real'}. ${c.why}`}
      </p>
      <div className="flex items-center justify-between">
        <p className="m-label">
          Mensaje {i + 1} / {CARDS.length}
        </p>
        <div className="flex gap-1.5" aria-hidden="true">
          {CARDS.map((_, n) => (
            <span key={n} className={`h-1 w-6 rounded-full ${n < i ? 'bg-[var(--m-accent)]' : n === i ? 'bg-[var(--m-fg-60)]' : 'bg-[var(--m-line)]'}`} />
          ))}
        </div>
      </div>
      {/* La burbuja del mensaje */}
      <div key={i} className="m-in mt-6 max-w-[34rem]" style={{ animationDuration: '0.5s' }}>
        <p className="text-[12px] text-[var(--m-fg-60)]">{c.from}</p>
        <p className="mt-2 rounded-3xl rounded-tl-md bg-white/[0.07] px-5 py-4 text-[16px] leading-relaxed">{c.text}</p>
      </div>
      {pick === null ? (
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => answer(true)} className="m-btn m-btn-ghost m-glass min-w-[140px] justify-center">
            Es estafa
          </button>
          <button type="button" onClick={() => answer(false)} className="m-btn m-btn-ghost m-glass min-w-[140px] justify-center">
            Es real
          </button>
        </div>
      ) : (
        <div className="m-in mt-6" style={{ animationDuration: '0.5s' }}>
          <p className="text-[18px] font-medium" style={{ color: right ? 'var(--m-accent)' : 'var(--m-danger)' }}>
            {right ? '¡Bien visto!' : 'Te la han colado.'} {c.scam ? 'Era una estafa.' : 'Era un mensaje real.'}
          </p>
          <p className="mt-2 max-w-[34rem] text-[15px] leading-relaxed text-[var(--m-fg-80)]">{c.why}</p>
          <button ref={nextRef} type="button" onClick={next} className="m-btn m-btn-primary mt-5">
            {i + 1 < CARDS.length ? 'Siguiente mensaje' : 'Ver mi resultado'}
          </button>
        </div>
      )}
    </div>
  );
}
