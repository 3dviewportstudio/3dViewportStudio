import { NextResponse } from 'next/server';
import { currentUser, endSession, sameOrigin } from '@/lib/escudo/session';
import { access, configured, deleteUser, getEmail, getRow } from '@/lib/escudo/supabase';
import { stripe } from '@/lib/escudo/stripe';

export const dynamic = 'force-dynamic';

// Estado de la cuenta: el servidor decide si la prueba sigue viva o si hay plan de pago.
export async function GET() {
  if (!configured()) return NextResponse.json({ error: 'Cuentas no configuradas' }, { status: 503 });
  const id = await currentUser();
  if (!id) return NextResponse.json({ user: null });

  const row = await getRow(id).catch(() => null);
  if (!row) {
    // Sesión sin fila (p. ej. datos borrados en otro dispositivo): se cierra.
    await endSession();
    return NextResponse.json({ user: null });
  }
  const a = access(row);
  return NextResponse.json(
    {
      user: { email: await getEmail(id) },
      consentAt: row.consent_at,
      trialEndsAt: a.trialEndsAt,
      plan: a.paid ? row.plan : 'trial',
      status: row.status,
      currentPeriodEnd: row.current_period_end,
      allowed: a.allowed,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

// Retirar el consentimiento (RGPD): cancela la suscripción, borra la fila y el usuario, y cierra sesión.
export async function DELETE(req: Request) {
  if (!configured()) return NextResponse.json({ error: 'Cuentas no configuradas' }, { status: 503 });
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });
  const id = await currentUser();
  if (!id) return NextResponse.json({ error: 'Sin sesión' }, { status: 401 });

  const row = await getRow(id).catch(() => null);
  const subId = row?.stripe_subscription_id;
  if (subId && row?.status !== 'canceled' && process.env.STRIPE_SECRET_KEY) {
    const cancelled = await stripe(`/subscriptions/${encodeURIComponent(subId)}`, { method: 'DELETE' });
    if (!cancelled) return NextResponse.json({ error: 'No se pudo cancelar la suscripción. Inténtalo de nuevo.' }, { status: 502 });
  }
  try {
    await deleteUser(id);
  } catch {
    return NextResponse.json({ error: 'No se pudieron borrar los datos. Inténtalo de nuevo.' }, { status: 502 });
  }
  await endSession();
  return NextResponse.json({ ok: true });
}
