import { NextResponse } from 'next/server';
import { findRow, getRow, updateRow, type Row } from '@/lib/escudo/supabase';
import { stripe, summarize, verifySignature, type Subscription } from '@/lib/escudo/stripe';

// Webhook de Stripe: única fuente de verdad del plan. Verifica la firma antes de tocar nada.
export const dynamic = 'force-dynamic';

type Event = { id: string; type: string; data: { object: Record<string, unknown> } };

const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'object' && v && 'id' in v ? String((v as { id: unknown }).id) : undefined);

/** Busca la fila del usuario: primero por metadata/client_reference_id, luego por suscripción o cliente. */
async function rowFor(userId?: string, subId?: string, customerId?: string): Promise<Row | null> {
  if (userId && /^[0-9a-f-]{36}$/i.test(userId)) {
    const r = await getRow(userId);
    if (r) return r;
  }
  if (subId) {
    const r = await findRow('stripe_subscription_id', subId);
    if (r) return r;
  }
  return customerId ? findRow('stripe_customer_id', customerId) : null;
}

async function applySubscription(sub: Subscription, userId?: string) {
  const row = await rowFor(userId ?? sub.metadata?.user_id, sub.id, str(sub.customer));
  if (!row) return; // Usuario borrado (RGPD) o ajeno: no hay nada que actualizar.
  // Ignora eventos de una suscripción antigua si el usuario ya tiene otra.
  if (row.stripe_subscription_id && row.stripe_subscription_id !== sub.id) return;
  const s = summarize(sub);
  const ended = sub.status === 'canceled' || sub.status === 'incomplete_expired';
  await updateRow(row.user_id, {
    stripe_customer_id: str(sub.customer) ?? row.stripe_customer_id,
    stripe_subscription_id: sub.id,
    status: sub.status,
    plan: ended ? 'trial' : (s.plan ?? row.plan),
    current_period_end: s.current_period_end,
  });
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: 'Webhook no configurado' }, { status: 503 });

  const payload = await req.text(); // Cuerpo crudo: la firma se calcula sobre los bytes exactos.
  if (!verifySignature(payload, req.headers.get('stripe-signature'), secret)) {
    return NextResponse.json({ error: 'Firma no válida' }, { status: 400 });
  }

  let event: Event;
  try {
    event = JSON.parse(payload) as Event;
  } catch {
    return NextResponse.json({ error: 'JSON no válido' }, { status: 400 });
  }
  const o = event.data?.object ?? {};

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        if (o.mode !== 'subscription') break;
        const subId = str(o.subscription);
        const userId = str(o.client_reference_id);
        // Se consulta la suscripción en Stripe para tener precio, estado y periodo reales.
        const sub = subId ? await stripe<Subscription>(`/subscriptions/${encodeURIComponent(subId)}`) : null;
        if (!sub) throw new Error('Suscripción no encontrada');
        const row = await rowFor(userId, subId, str(o.customer));
        // Nueva suscripción: se enlaza al usuario aunque tuviera otra anterior.
        if (row && row.stripe_subscription_id !== sub.id) await updateRow(row.user_id, { stripe_subscription_id: sub.id });
        await applySubscription(sub, userId);
        break;
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await applySubscription(o as unknown as Subscription);
        break;
      case 'invoice.payment_failed': {
        const parent = o.parent as { subscription_details?: { subscription?: unknown } } | undefined;
        const subId = str(o.subscription) ?? str(parent?.subscription_details?.subscription);
        const row = await rowFor(undefined, subId, str(o.customer));
        if (row && (!subId || row.stripe_subscription_id === subId)) await updateRow(row.user_id, { status: 'past_due' });
        break;
      }
    }
  } catch {
    // 500 → Stripe reintenta más tarde.
    return NextResponse.json({ error: 'Error procesando el evento' }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
