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

  let row;
  try {
    row = await getRow(id);
  } catch {
    // Fallo temporal de la base de datos: no se toca la sesión.
    return NextResponse.json({ error: 'Servicio no disponible' }, { status: 503 });
  }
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

  let row;
  try {
    row = await getRow(id);
  } catch {
    return NextResponse.json({ error: 'Servicio no disponible. Inténtalo de nuevo.' }, { status: 503 });
  }
  // Borrar el Customer en Stripe cancela también sus suscripciones (Stripe conserva las facturas por obligación legal).
  const customer = row?.stripe_customer_id;
  if (customer) {
    if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: 'Pagos no configurados' }, { status: 503 });
    const gone = await stripe(`/customers/${encodeURIComponent(customer)}`, { method: 'DELETE' });
    if (!gone) return NextResponse.json({ error: 'No se pudo cancelar la suscripción. Inténtalo de nuevo.' }, { status: 502 });
  }
  try {
    await deleteUser(id);
  } catch {
    return NextResponse.json({ error: 'No se pudieron borrar los datos. Inténtalo de nuevo.' }, { status: 502 });
  }
  await endSession();
  return NextResponse.json({ ok: true });
}
