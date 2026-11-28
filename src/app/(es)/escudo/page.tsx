import type { Metadata } from 'next';
import { EscudoApp } from '@/components/escudo/EscudoApp';

export const metadata: Metadata = {
  title: 'Escudo — seguridad para móvil y PC',
  description: 'Revisión de seguridad con consentimiento explícito. 15 días gratis.',
  robots: { index: false },
  manifest: '/escudo.webmanifest',
  icons: { apple: '/escudo-icon.svg' },
};

export default function Page() {
  return <EscudoApp />;
}
