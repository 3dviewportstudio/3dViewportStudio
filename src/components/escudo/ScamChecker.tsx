'use client';

import { useMemo, useState } from 'react';
import { analyze, EXAMPLES, MAX_LEN, type Verdict } from '@/lib/escudo/scam';

const COLOR: Record<Verdict['level'], string> = {
  seguro: 'var(--m-accent)',
  dudoso: 'var(--m-warn)',
  peligro: 'var(--m-danger)',
};

/** Medidor semicircular de riesgo (0–100). */
function Gauge({ score, level }: { score: number; level: Verdict['level'] }) {
  const r = 70;
  const len = Math.PI * r;
  return (
    <svg viewBox="0 0 180 104" className="w-[180px] shrink-0" role="img" aria-label={`Riesgo ${score} de 100`}>
      <path d={`M20 92 A${r} ${r} 0 0 1 160 92`} fill="none" stroke="rgb(238 242 247 / 0.1)" strokeWidth="12" strokeLinecap="round" />
      <path
        d={`M20 92 A${r} ${r} 0 0 1 160 92`}
        fill="none"
        stroke={COLOR[level]}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - score / 100)}
        style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(0.22,1,0.36,1), stroke 0.4s' }}
      />
      <text x="90" y="80" textAnchor="middle" fill="currentColor" style={{ font: '300 34px var(--font-sans)', letterSpacing: '-0.04em' }}>
        {score}
      </text>
      <text x="90" y="98" textAnchor="middle" fill="rgb(238 242 247 / 0.6)" style={{ font: '500 9px var(--font-mono)', letterSpacing: '0.2em' }}>
        RIESGO
      </text>
    </svg>
  );
}

/**
 * Detector de estafas: pega un SMS, WhatsApp o email y Murallo lo analiza en el propio dispositivo.
 * `compact` es la versión de la portada (demo).
 */
export function ScamChecker({ compact = false }: { compact?: boolean }) {
  const [text, setText] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const v = useMemo(() => (done ? analyze(done) : null), [done]);

  const run = (t = text) => {
    setText(t);
    setDone(t.trim() ? t : null);
  };

  return (
    <div>
      <label htmlFor={compact ? 'scam-demo' : 'scam-app'} className="m-label block">
        Pega el mensaje sospechoso
      </label>
      <textarea
        id={compact ? 'scam-demo' : 'scam-app'}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (done) setDone(null);
        }}
        rows={compact ? 3 : 5}
        maxLength={MAX_LEN}
        placeholder="Ej.: «Su paquete está retenido. Pague 1,79 € aquí…»"
        className="mt-3 w-full resize-none rounded-2xl border border-[var(--m-fg-40)] bg-black/30 px-4 py-3 text-[15px] leading-relaxed placeholder:text-[var(--m-fg-40)]"
      />
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Ejemplos">
        {EXAMPLES.map((e) => (
          <button
            key={e.label}
            type="button"
            onClick={() => run(e.text)}
            className="m-glass rounded-full px-3.5 py-2 text-[12px] text-[var(--m-fg-80)] transition-colors hover:text-[var(--m-fg)]"
          >
            {e.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => run()}
        disabled={!text.trim()}
        className="m-btn m-btn-primary mt-4 disabled:cursor-not-allowed disabled:opacity-40"
      >
        ¿Es una estafa?
        <span className="m-btn-dot" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="11" cy="11" r="6" />
            <path d="m20 20-4.2-4.2" />
          </svg>
        </span>
      </button>

      <div aria-live="polite">
        {v && (
          <div key={done} className="m-in mt-6 border-t border-[var(--m-line)] pt-6" style={{ animationDuration: '0.6s' }}>
            <div className="flex flex-wrap items-center gap-5">
              <Gauge score={v.score} level={v.level} />
              <div className="min-w-0 flex-1 basis-[220px]">
                <p className="text-[20px] font-medium leading-tight tracking-tight" style={{ color: COLOR[v.level] }}>
                  {v.title}
                </p>
                {v.kind && <p className="m-label mt-2">{v.kind}</p>}
              </div>
            </div>
            {v.signals.length > 0 && (
              <ul className="mt-5 space-y-2.5">
                {v.signals.slice(0, compact ? 3 : 8).map((s, i) => (
                  <li key={s.id} className="m-in flex gap-3 text-[14px]" style={{ animationDelay: `${0.1 + i * 0.08}s`, animationDuration: '0.5s' }}>
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: s.weight < 0 ? 'var(--m-accent)' : COLOR[v.level] }} />
                    <span>
                      <span className="text-[var(--m-fg)]">{s.label}.</span> {!compact && s.tip && <span className="text-[var(--m-fg-60)]">{s.tip}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {!compact && (
              <div className="mt-6 rounded-2xl bg-white/[0.03] p-5">
                <p className="text-[14px] font-medium">Qué hacer ahora</p>
                <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[14px] text-[var(--m-fg-80)]">
                  {v.advice.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ol>
              </div>
            )}
            <p className="mt-4 text-[12px] text-[var(--m-fg-60)]">Analizado en tu dispositivo: el mensaje no se ha enviado a ningún sitio. Es una orientación, no una garantía.</p>
          </div>
        )}
      </div>
    </div>
  );
}
