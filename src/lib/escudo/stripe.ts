import { createHmac } from 'node:crypto';
import { safeEqual } from './session';
import type { Plan } from './supabase';

// Stripe por REST (sin SDK). Solo servidor.

const API = 'https://api.stripe.com/v1';

export const prices = (): Record<string, string | undefined> => ({
  basic: process.env.STRIPE_PRICE_BASIC,
  pro: process.env.STRIPE_PRICE_PRO,
  basic_year: process.env.STRIPE_PRICE_BASIC_YEAR,
  pro_year: process.env.STRIPE_PRICE_PRO_YEAR,
});

export function planForPrice(priceId: string | undefined): Plan | null {
  if (!priceId) return null;
  const key = Object.entries(prices()).find(([, v]) => v && v === priceId)?.[0];
  return key ? (key.replace('_year', '') as Plan) : null;
}

export async function stripe<T>(path: string, init: { method?: string; body?: URLSearchParams } = {}): Promise<T | null> {
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? 'GET',
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: init.body,
    cache: 'no-store',
  }).catch(() => null);
  return res?.ok ? ((await res.json()) as T) : null;
}

/** Borra un recurso en Stripe. Un 404 cuenta como éxito (ya no existía), así un reintento no se queda bloqueado. */
export async function stripeDelete(path: string): Promise<boolean> {
  const res = await fetch(`${API}${path}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
    cache: 'no-store',
  }).catch(() => null);
  return !!res && (res.ok || res.status === 404);
}

export type Subscription = {
  id: string;
  customer: string;
  status: string;
  current_period_end?: number;
  metadata?: Record<string, string>;
  items?: { data?: { price?: { id?: string }; current_period_end?: number }[] };
};

/** Datos que guardamos de una suscripción (el periodo puede venir en la raíz o en el item según la versión de la API). */
export function summarize(sub: Subscription) {
  const item = sub.items?.data?.[0];
  const end = sub.current_period_end ?? item?.current_period_end;
  return {
    plan: planForPrice(item?.price?.id),
    status: sub.status,
    current_period_end: end ? new Date(end * 1000).toISOString() : null,
  };
}

const TOLERANCE_S = 300;

/** Verifica la cabecera Stripe-Signature (t=…,v1=…) con HMAC SHA-256 y tolerancia de 5 minutos. */
export function verifySignature(payload: string, header: string | null, secret: string, now = Date.now()): boolean {
  if (!header) return false;
  let t = '';
  const v1: string[] = [];
  for (const part of header.split(',')) {
    const [k, v] = part.split('=', 2);
    if (k?.trim() === 't') t = v ?? '';
    else if (k?.trim() === 'v1' && v) v1.push(v.trim());
  }
  const ts = Number(t);
  if (!Number.isInteger(ts) || !v1.length) return false;
  if (Math.abs(now / 1000 - ts) > TOLERANCE_S) return false;
  const expected = createHmac('sha256', secret).update(`${t}.${payload}`, 'utf8').digest('hex');
  return v1.some((sig) => safeEqual(sig, expected));
}
