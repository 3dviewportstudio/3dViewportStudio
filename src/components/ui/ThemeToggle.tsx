'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from '@/components/ui/Icons';

export type Theme = 'light' | 'dark';
export const THEME_KEY = 'vs3d-theme';

/**
 * Se ejecuta antes del primer pintado: aplica el tema guardado o, si no hay, el del sistema.
 * Sin JS la web se queda en oscuro (el diseño original).
 */
export const themeScript = `(function(){try{var s=localStorage.getItem('${THEME_KEY}');var t=s==='light'||s==='dark'?s:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})();`;

function read(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  // Si el usuario no ha elegido, se sigue el cambio de tema del sistema en vivo
  const mq = window.matchMedia('(prefers-color-scheme: light)');
  const onSystem = () => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(THEME_KEY);
    } catch {}
    if (!stored) apply(mq.matches ? 'light' : 'dark');
  };
  mq.addEventListener('change', onSystem);
  return () => {
    mo.disconnect();
    mq.removeEventListener('change', onSystem);
  };
}

export function ThemeToggle({ labels }: { labels: { toLight: string; toDark: string } }) {
  const theme = useSyncExternalStore<Theme>(subscribe, read, () => 'dark');
  const next: Theme = theme === 'dark' ? 'light' : 'dark';

  const toggle = () => {
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !reduce) doc.startViewTransition(() => apply(next));
    else apply(next);
  };

  return (
    <button
      type="button"
      className="icon-btn theme-toggle h-10 w-10"
      aria-label={next === 'light' ? labels.toLight : labels.toDark}
      onClick={toggle}
    >
      <span className="swap">
        <span data-on={theme === 'dark'}>
          <Sun />
        </span>
        <span data-on={theme === 'light'}>
          <Moon />
        </span>
      </span>
    </button>
  );
}
