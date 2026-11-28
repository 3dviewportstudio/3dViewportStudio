import { NextResponse } from 'next/server';

// Crea una sesión de Stripe Checkout (suscripción: mensual). La clave nunca llega al navegador.
const prices: Record<string, string | undefined> = {
  basic: process.env.STRIPE_PRICE_BASIC,
  pro: process.env.STRIPE_PRICE_PRO,
  basic_year: process.env.STRIPE_PRICE_BASIC_YEAR,
  pro_year: process.env.STRIPE_PRICE_PRO_YEAR,
};

export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  const { plan, yearly } = (await req.json().catch(() => ({}))) as { plan?: string; yearly?: boolean };
  if (plan !== 'basic' && plan !== 'pro') return NextResponse.json({ error: 'Plan no válido' }, { status: 400 });
  const price = prices[yearly ? `${plan}_year` : plan];
  if (!key || !price) return NextResponse.json({ error: 'Pagos no configurados' }, { status: 503 });

  const origin = new URL(req.url).origin;
  const body = new URLSearchParams({
    mode: 'subscription',
    'line_items[0][price]': price,
    'line_items[0][quantity]': '1',
    success_url: `${origin}/escudo?pago=ok&plan=${plan}`,
    cancel_url: `${origin}/escudo?pago=cancelado`,
    'subscription_data[trial_period_days]': '0',
  });
  const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const data = (await res.json()) as { url?: string };
  if (!res.ok || !data.url) return NextResponse.json({ error: 'No se pudo iniciar el pago' }, { status: 502 });
  return NextResponse.json({ url: data.url });
}
