import type { Metadata } from 'next';
import { EscudoApp } from '@/components/escudo/EscudoApp';

export const metadata: Metadata = {
  title: { absolute: 'Escudo — seguridad para móvil y PC' },
  description: 'Revisión de seguridad con consentimiento explícito. 15 días gratis.',
};

export default function Page() {
  return <EscudoApp />;
}
