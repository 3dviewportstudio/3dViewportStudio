import { NextResponse } from 'next/server';
import { sameOrigin, site, startPkce } from '@/lib/escudo/session';
import { configured, sendMagicLink } from '@/lib/escudo/supabase';

// Envía el magic link. Sin consentimiento explícito no se hace nada.
export async function POST(req: Request) {
  if (!configured() || !site()) return NextResponse.json({ error: 'Cuentas no configuradas' }, { status: 503 });
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });

  const { email, consent } = (await req.json().catch(() => ({}))) as { email?: unknown; consent?: unknown };
  if (consent !== true) return NextResponse.json({ error: 'Falta el consentimiento' }, { status: 400 });
  if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Email no válido' }, { status: 400 });
  }

  const challenge = await startPkce(Date.now());
  try {
    await sendMagicLink(email.trim().toLowerCase(), challenge, `${site()}/api/escudo/callback`);
  } catch {
    return NextResponse.json({ error: 'No se pudo enviar el enlace. Prueba en un minuto.' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
