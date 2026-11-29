import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import '../globals.css';
import './murallo.css';
import { fontVariables } from '@/lib/fonts';
import { GlassLight } from '@/components/escudo/GlassLight';

// Web propia de Murallo, separada de ViewportStudio3D.
export const metadata: Metadata = {
  title: { default: 'Murallo — detector de estafas', template: '%s — Murallo' },
  robots: { index: false },
  manifest: '/escudo.webmanifest',
  icons: { icon: '/escudo-icon.svg', apple: '/escudo-icon.svg' },
};
export const viewport: Viewport = { themeColor: '#05070d', colorScheme: 'dark' };

// Marca la página como "con JS" antes de pintar: solo entonces se ocultan los elementos que aparecen al hacer scroll.
const jsFlag = `document.documentElement.classList.add('m-js')`;

function Mark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 21V8l3-2v15M9 21V5l3-2 3 2v16M18 21V6l3 2v13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 21v-5" stroke="#8af0c8" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export default function MuralloLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
      </head>
      <body className="m-root flex min-h-svh flex-col">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-[var(--m-fg)] focus:px-4 focus:py-2 focus:text-black">
          Saltar al contenido
        </a>
        <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 sm:pt-5">
          <div className="m-glass mx-auto flex max-w-6xl items-center justify-between rounded-full py-2 pl-5 pr-2">
            <Link href="/escudo" className="flex items-center gap-2.5 text-[15px] font-medium tracking-tight">
              <Mark />
              Murallo
            </Link>
            <nav className="flex items-center gap-1 text-[13px] text-[var(--m-fg-80)]" aria-label="Principal">
              <Link href="/escudo#estafas" className="hidden rounded-full px-4 py-2 transition-colors hover:text-[var(--m-fg)] md:inline">Estafas</Link>
              <Link href="/escudo#simulacro" className="hidden rounded-full px-4 py-2 transition-colors hover:text-[var(--m-fg)] md:inline">Simulacro</Link>
              <Link href="/escudo#planes" className="hidden rounded-full px-4 py-2 transition-colors hover:text-[var(--m-fg)] md:inline">Planes</Link>
              <Link href="/escudo#descargar" className="hidden rounded-full px-4 py-2 transition-colors hover:text-[var(--m-fg)] lg:inline">Descargar</Link>
              <Link href="/escudo#quienes-somos" className="hidden rounded-full px-4 py-2 transition-colors hover:text-[var(--m-fg)] lg:inline">Quiénes somos</Link>
              <Link href="/escudo/app" className="ml-2 inline-flex min-h-[40px] items-center rounded-full bg-[var(--m-fg)] px-5 text-[13px] font-medium text-black transition-colors hover:bg-white">
                Abrir app
              </Link>
            </nav>
          </div>
        </header>
        <main id="contenido" className="flex-1">{children}</main>
        <GlassLight />
        <footer className="border-t border-[var(--m-line)] px-6 py-10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-[13px] text-[var(--m-fg-60)]">
            <p className="flex items-center gap-2.5 text-[var(--m-fg-80)]">
              <Mark /> Murallo · hecho en España por Lucas Expósito
            </p>
            <nav className="flex gap-6" aria-label="Pie">
              <Link href="/escudo/privacidad" className="hover:text-[var(--m-fg)]">Privacidad</Link>
              <a href="mailto:3dviewportstudio@gmail.com" className="hover:text-[var(--m-fg)]">Contacto</a>
              <span>© {new Date().getFullYear()}</span>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
