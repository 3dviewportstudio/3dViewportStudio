import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import '../globals.css';
import { fontVariables } from '@/lib/fonts';

// Layout propio de Escudo: sin la cabecera ni el pie de ViewportStudio3D.
export const metadata: Metadata = {
  title: { default: 'Escudo — seguridad para móvil y PC', template: '%s — Escudo' },
  robots: { index: false },
  manifest: '/escudo.webmanifest',
  icons: { icon: '/escudo-icon.svg', apple: '/escudo-icon.svg' },
};
export const viewport: Viewport = { themeColor: '#141517', colorScheme: 'dark' };

export default function EscudoLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={fontVariables}>
      <body className="flex min-h-svh flex-col bg-bg text-fg">
        <header className="border-b border-[var(--color-line)]">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/escudo" className="flex items-center gap-2 text-lg font-semibold">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/escudo-icon.svg" alt="" width={28} height={28} />
              Escudo
            </Link>
            <Link href="/escudo/privacidad" className="text-sm text-[var(--color-fg-2)] hover:text-[var(--color-fg)]">Privacidad</Link>
          </div>
        </header>
        <main id="contenido" className="flex-1">{children}</main>
        <footer className="border-t border-[var(--color-line)] px-4 py-6 text-center text-sm text-[var(--color-fg-3)]">
          © {new Date().getFullYear()} Escudo · <Link href="/escudo/privacidad" className="underline">Privacidad</Link>
        </footer>
      </body>
    </html>
  );
}
