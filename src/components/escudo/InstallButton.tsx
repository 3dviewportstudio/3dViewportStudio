'use client';

import { useEffect, useState } from 'react';

type InstallEvent = Event & { prompt: () => Promise<void> };

// Botón "Instalar": usa el aviso nativo del navegador (Android, Windows, Chrome/Edge).
export function InstallButton() {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const on = (e: Event) => {
      e.preventDefault();
      setEvt(e as InstallEvent);
    };
    const ok = () => setDone(true);
    window.addEventListener('beforeinstallprompt', on);
    window.addEventListener('appinstalled', ok);
    return () => {
      window.removeEventListener('beforeinstallprompt', on);
      window.removeEventListener('appinstalled', ok);
    };
  }, []);

  if (done) return <p className="font-medium">Murallo instalado. Ya lo tienes en tu pantalla de inicio.</p>;
  if (!evt)
    return (
      <p className="text-sm text-[var(--m-fg-60)]">
        Abre la app y, en el menú del navegador, elige «Instalar aplicación» (Android, Windows) o «Añadir a pantalla de inicio» (iPhone).
      </p>
    );
  return (
    <button onClick={() => evt.prompt().then(() => setEvt(null))} className="rounded-full bg-[var(--m-fg)] px-6 py-3 font-medium text-black transition-colors hover:bg-white">
      Instalar Murallo
    </button>
  );
}
