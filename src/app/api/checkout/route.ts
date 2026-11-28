import { NextResponse } from 'next/server';
import { currentUser, sameOrigin, site } from '@/lib/escudo/session';
import { access, configured, getRow } from '@/lib/escudo/supabase';
import { prices, stripe } from '@/lib/escudo/stripe';

// Pagos con Stripe Checkout (suscripción mensual o anual). La clave nunca llega al navegador.
// El plan real lo guarda el webhook (/api/stripe/webhook); aquí solo se abre el pago.
const off = () => NextResponse.json({ error: 'Pagos no configurados' }, { status: 503 });

export async function POST(req: Request) {
  if (!process.env.STRIPE_SECRET_KEY || !site() || !configured()) return off();
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });

  const userId = await currentUser();
  if (!userId) return NextResponse.json({ error: 'Inicia sesión primero' }, { status: 401 });
  const row = await getRow(userId).catch(() => null);
  if (!row) return NextResponse.json({ error: 'Acepta el consentimiento primero' }, { status: 403 });
  if (access(row).paid) return NextResponse.json({ error: 'Ya tienes un plan activo' }, { status: 409 });

  const { plan, yearly } = (await req.json().catch(() => ({}))) as { plan?: unknown; yearly?: unknown };
  if (plan !== 'basic' && plan !== 'pro') return NextResponse.json({ error: 'Plan no válido' }, { status: 400 });
  const price = prices()[yearly === true ? `${plan}_year` : plan];
  if (!price) return off();

  const body = new URLSearchParams({
    mode: 'subscription',
    client_reference_id: userId,
    'line_items[0][price]': price,
    'line_items[0][quantity]': '1',
    'metadata[user_id]': userId,
    'subscription_data[metadata][user_id]': userId,
    success_url: `${site()}/escudo/app?pago=ok`,
    cancel_url: `${site()}/escudo/app`,
  });
  if (row.stripe_customer_id) body.set('customer', row.stripe_customer_id);

  const data = await stripe<{ url?: string }>('/checkout/sessions', { method: 'POST', body });
  if (!data?.url) return NextResponse.json({ error: 'No se pudo iniciar el pago' }, { status: 502 });
  return NextResponse.json({ url: data.url });
}
