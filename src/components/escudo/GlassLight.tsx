'use client';

import { useEffect } from 'react';

/** Hace que el brillo del cristal líquido siga al cursor (solo con ratón y sin "reducir movimiento"). */
export function GlassLight() {
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.('.m-glass') as HTMLElement | null;
      if (last && last !== el) last.style.setProperty('--m-glow', '0');
      last = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
      el.style.setProperty('--m-glow', '1');
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);
  return null;
}
