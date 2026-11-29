/** Indicador de estado sin emojis: círculo con tic (bien) o con exclamación (atención). */
export function StatusDot({ ok }: { ok: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-label={ok ? 'Correcto' : 'Atención'} role="img" className="mt-[1px] shrink-0">
      <circle cx="10" cy="10" r="9" fill={ok ? 'rgb(242 239 233 / 0.12)' : 'rgb(138 240 200 / 0.18)'} stroke={ok ? 'rgb(242 239 233 / 0.5)' : '#8af0c8'} />
      {ok ? <path d="m6 10.2 2.6 2.6L14 7.4" fill="none" stroke="#f2efe9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M10 5.5v5.5M10 14v.5" stroke="#8af0c8" strokeWidth="1.8" strokeLinecap="round" />}
    </svg>
  );
}
