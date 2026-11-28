import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import '../globals.css';
import { fontVariables } from '@/lib/fonts';

// Web propia de Murallo, separada de ViewportStudio3D.
export const metadata: Metadata = {
  title: { default: 'Murallo — tu muralla digital en el móvil y el PC', template: '%s — Murallo' },
  robots: { index: false },
  manifest: '/escudo.webmanifest',
  icons: { icon: '/escudo-icon.svg', apple: '/escudo-icon.svg' },
};
export const viewport: Viewport = { themeColor: '#141517', colorScheme: 'dark' };

export default function MuralloLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={fontVariables}>
      <body className="flex min-h-svh flex-col bg-bg text-fg">
        <header className="border-b border-[var(--color-line)]">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/escudo" className="flex items-center gap-2 text-lg font-semibold">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/escudo-icon.svg" alt="" width={28} height={28} />
              Murallo
            </Link>
            <nav className="flex items-center gap-5 text-sm text-[var(--color-fg-2)]">
              <Link href="/escudo#quienes-somos" className="hidden hover:text-[var(--color-fg)] sm:inline">Quiénes somos</Link>
              <Link href="/escudo#descargar" className="hidden hover:text-[var(--color-fg)] sm:inline">Descargar</Link>
              <Link href="/escudo/app" className="rounded-full bg-[var(--color-accent)] px-4 py-2 font-semibold text-[var(--color-accent-ink)]">Abrir app</Link>
            </nav>
          </div>
        </header>
        <main id="contenido" className="flex-1">{children}</main>
        <footer className="border-t border-[var(--color-line)] px-4 py-6 text-center text-sm text-[var(--color-fg-3)]">
          © {new Date().getFullYear()} Murallo · <Link href="/escudo/privacidad" className="underline">Privacidad</Link>
        </footer>
      </body>
    </html>
  );
}
