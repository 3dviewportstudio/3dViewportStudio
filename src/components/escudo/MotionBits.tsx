'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Vídeo de fondo silencioso. El póster se ve siempre; el vídeo lo sustituye al reproducirse.
 * Con `lazy`, no descarga nada hasta acercarse a la pantalla y se pausa al salir.
 * Si el usuario pide menos movimiento, se queda el póster quieto.
 */
export function BgVideo({ src, poster, className = '', lazy = false }: { src: string; poster: string; className?: string; lazy?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!lazy) {
      v.play().catch(() => {});
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          if (!v.src) v.src = src;
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: '200px' },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [lazy, src]);
  return (
    <video
      ref={ref}
      className={`m-video ${className}`}
      src={lazy ? undefined : src}
      poster={poster}
      muted
      loop
      playsInline
      preload={lazy ? 'none' : 'metadata'}
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}

/** Muestra el contenido al entrar en pantalla (una vez). Sin JS, todo es visible. */
export function Reveal({ children, className = '', delay = 0, as = 'div' }: { children: ReactNode; className?: string; delay?: number; as?: 'div' | 'li' }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          el.dataset.shown = '1';
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const props = { className: `m-reveal ${className}`, style: { transitionDelay: `${delay}ms` } };
  return as === 'li' ? (
    <li ref={ref as React.RefObject<HTMLLIElement>} {...props}>{children}</li>
  ) : (
    <div ref={ref as React.RefObject<HTMLDivElement>} {...props}>{children}</div>
  );
}
