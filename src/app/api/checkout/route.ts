import { NextResponse } from 'next/server';

// Pagos con Stripe Checkout (suscripción mensual o anual). La clave nunca llega al navegador.
const STRIPE = 'https://api.stripe.com/v1/checkout/sessions';
const prices: Record<string, string | undefined> = {
  basic: process.env.STRIPE_PRICE_BASIC,
  pro: process.env.STRIPE_PRICE_PRO,
  basic_year: process.env.STRIPE_PRICE_BASIC_YEAR,
  pro_year: process.env.STRIPE_PRICE_PRO_YEAR,
};
const site = () => process.env.NEXT_PUBLIC_SITE_URL;
const auth = () => ({ Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` });
const off = () => NextResponse.json({ error: 'Pagos no configurados' }, { status: 503 });

// Crea la sesión de pago.
export async function POST(req: Request) {
  if (!process.env.STRIPE_SECRET_KEY || !site()) return off();
  if (req.headers.get('origin') !== new URL(site()!).origin) return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });

  const { plan, yearly } = (await req.json().catch(() => ({}))) as { plan?: unknown; yearly?: unknown };
  if (plan !== 'basic' && plan !== 'pro') return NextResponse.json({ error: 'Plan no válido' }, { status: 400 });
  const price = prices[yearly === true ? `${plan}_year` : plan];
  if (!price) return off();

  const res = await fetch(STRIPE, {
    method: 'POST',
    headers: { ...auth(), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      mode: 'subscription',
      'line_items[0][price]': price,
      'line_items[0][quantity]': '1',
      success_url: `${site()}/escudo?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site()}/escudo`,
    }),
  }).catch(() => null);
  const data = res?.ok ? ((await res.json()) as { url?: string }) : null;
  if (!data?.url) return NextResponse.json({ error: 'No se pudo iniciar el pago' }, { status: 502 });
  return NextResponse.json({ url: data.url });
}

// Verifica en Stripe que la sesión está pagada y devuelve el plan real (no se fía de la URL).
export async function GET(req: Request) {
  if (!process.env.STRIPE_SECRET_KEY) return off();
  const id = new URL(req.url).searchParams.get('session_id') ?? '';
  if (!/^cs_[A-Za-z0-9_]+$/.test(id)) return NextResponse.json({ error: 'Sesión no válida' }, { status: 400 });

  const res = await fetch(`${STRIPE}/${id}?expand[]=line_items`, { headers: auth() }).catch(() => null);
  const s = res?.ok
    ? ((await res.json()) as { status?: string; payment_status?: string; line_items?: { data?: { price?: { id?: string } }[] } })
    : null;
  if (s?.status !== 'complete' || s.payment_status === 'unpaid') return NextResponse.json({ error: 'Pago no confirmado' }, { status: 402 });

  const priceId = s.line_items?.data?.[0]?.price?.id;
  const key = Object.keys(prices).find((k) => prices[k] && prices[k] === priceId);
  if (!key) return NextResponse.json({ error: 'Precio desconocido' }, { status: 400 });
  return NextResponse.json({ plan: key.replace('_year', '') });
}
