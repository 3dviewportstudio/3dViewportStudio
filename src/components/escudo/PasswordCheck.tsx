'use client';

import { useState } from 'react';

// Comprueba si una contraseña aparece en filtraciones públicas (Have I Been Pwned).
// Privado por diseño (k-anonimato): se calcula el SHA-1 en el dispositivo y solo
// se envían los 5 primeros caracteres del hash. La contraseña nunca sale del equipo.
async function timesLeaked(pw: string): Promise<number> {
  const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(pw));
  const hash = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  const res = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, { headers: { 'Add-Padding': 'true' } });
  if (!res.ok) throw new Error('servicio');
  const line = (await res.text()).split('\n').find((l) => l.startsWith(hash.slice(5)));
  return line ? Number(line.split(':')[1]) : 0;
}

function strength(pw: string) {
  let n = 0;
  if (pw.length >= 12) n++;
  if (pw.length >= 16) n++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) n++;
  if (/\d/.test(pw)) n++;
  if (/[^A-Za-z0-9]/.test(pw)) n++;
  return ['Muy débil', 'Débil', 'Regular', 'Buena', 'Fuerte', 'Muy fuerte'][n];
}

export function PasswordCheck() {
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const check = async () => {
    setBusy(true);
    try {
      const n = await timesLeaked(pw);
      setMsg(n ? { ok: false, text: `Peligro: esta contraseña apareció ${n.toLocaleString('es-ES')} veces en filtraciones. Cámbiala ya.` } : { ok: true, text: 'No aparece en filtraciones conocidas.' });
    } catch {
      setMsg({ ok: false, text: 'No se pudo comprobar ahora. Inténtalo más tarde.' });
    } finally {
      setBusy(false);
      setPw('');
    }
  };

  return (
    <div>
      <p className="text-sm text-[var(--color-fg-2)]">Tu contraseña no sale de este dispositivo: solo se envía un trocito cifrado.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <input
          type="password"
          autoComplete="new-password"
          aria-label="Contraseña a comprobar"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="Escribe una contraseña"
          className="min-w-0 flex-1 rounded-xl border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-4 py-3"
        />
        <button disabled={!pw || busy} onClick={check} className="rounded-xl bg-[var(--color-accent)] px-5 py-3 font-semibold text-[var(--color-accent-ink)] disabled:opacity-40">
          {busy ? 'Comprobando…' : 'Comprobar'}
        </button>
      </div>
      {pw && <p className="mt-2 text-sm">Fuerza: {strength(pw)}</p>}
      {msg && <p aria-live="polite" className={`mt-3 ${msg.ok ? '' : 'text-[var(--color-danger)]'}`}>{msg.ok ? '✅' : '⚠️'} {msg.text}</p>}
    </div>
  );
}
