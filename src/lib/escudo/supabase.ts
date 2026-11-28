// Acceso a Supabase por REST con la service role. Solo servidor: nunca importar desde un componente cliente.

export type Plan = 'trial' | 'basic' | 'pro';
export type Row = {
  user_id: string;
  consent_at: string;
  trial_start: string;
  plan: Plan;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: string;
  current_period_end: string | null;
};

const TABLE = 'escudo_users';
export const TRIAL_DAYS = 15;

export const configured = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

const url = (path: string) => `${process.env.SUPABASE_URL!.replace(/\/$/, '')}${path}`;
const headers = (extra: Record<string, string> = {}) => ({
  apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
  Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
  'Content-Type': 'application/json',
  ...extra,
});

async function call(path: string, init: RequestInit = {}) {
  const res = await fetch(url(path), { ...init, headers: headers(init.headers as Record<string, string>), cache: 'no-store' });
  if (!res.ok) throw new Error(`Supabase ${res.status} en ${path.split('?')[0]}`);
  return res.status === 204 ? null : res.json().catch(() => null);
}

const eq = (v: string) => `eq.${encodeURIComponent(v)}`;

// ---------- Una sola prueba gratis por email ----------
// Guardamos solo una huella (HMAC-SHA256 con una clave secreta del servidor) del email,
// no el email: sirve para saber si ya usó la prueba aunque borre su cuenta.
async function emailHash(email: string) {
  const { createHmac } = await import('node:crypto');
  return createHmac('sha256', process.env.ESCUDO_EMAIL_PEPPER ?? process.env.SUPABASE_SERVICE_ROLE_KEY!)
    .update(email.trim().toLowerCase())
    .digest('hex');
}

/** Devuelve el inicio de la primera prueba de ese email (o lo registra ahora si es la primera vez). */
async function firstTrialStart(email: string): Promise<string> {
  const hash = await emailHash(email);
  const seen = (await call(`/rest/v1/escudo_trials?email_hash=${eq(hash)}&select=trial_start`)) as { trial_start: string }[];
  if (seen[0]) return seen[0].trial_start;
  const now = new Date().toISOString();
  await call('/rest/v1/escudo_trials', { method: 'POST', body: JSON.stringify({ email_hash: hash, trial_start: now }) });
  return now;
}

// ---------- Tabla ----------

export async function getRow(userId: string): Promise<Row | null> {
  const rows = (await call(`/rest/v1/${TABLE}?user_id=${eq(userId)}&select=*`)) as Row[];
  return rows[0] ?? null;
}

export async function findRow(by: 'stripe_subscription_id' | 'stripe_customer_id', value: string): Promise<Row | null> {
  const rows = (await call(`/rest/v1/${TABLE}?${by}=${eq(value)}&select=*`)) as Row[];
  return rows[0] ?? null;
}

/** Guarda el consentimiento la primera vez. Si ya existe, se conserva la fecha original (prueba RGPD) y la prueba no se reinicia. */
export async function saveConsent(userId: string, consentAt: Date, email?: string): Promise<Row> {
  const current = await getRow(userId);
  if (current) return current;
  const trialStart = email ? await firstTrialStart(email) : new Date().toISOString();
  const rows = (await call(`/rest/v1/${TABLE}`, {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ user_id: userId, consent_at: consentAt.toISOString(), trial_start: trialStart }),
  })) as Row[];
  if (!rows[0]) throw new Error('Supabase no devolvió la fila');
  return rows[0];
}

export async function updateRow(userId: string, patch: Partial<Omit<Row, 'user_id'>>): Promise<Row | null> {
  const rows = (await call(`/rest/v1/${TABLE}?user_id=${eq(userId)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(patch),
  })) as Row[];
  return rows[0] ?? null;
}

// ---------- Auth (magic link con PKCE) ----------

export async function sendMagicLink(email: string, challenge: string, redirectTo: string) {
  await call(`/auth/v1/otp?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: 'POST',
    body: JSON.stringify({ email, create_user: true, code_challenge: challenge, code_challenge_method: 's256' }),
  });
}

export async function exchangeCode(code: string, verifier: string): Promise<{ id: string; email?: string } | null> {
  const data = (await call('/auth/v1/token?grant_type=pkce', {
    method: 'POST',
    body: JSON.stringify({ auth_code: code, code_verifier: verifier }),
  }).catch(() => null)) as { user?: { id?: string; email?: string } } | null;
  return data?.user?.id ? { id: data.user.id, email: data.user.email } : null;
}

export async function getEmail(userId: string): Promise<string | null> {
  const u = (await call(`/auth/v1/admin/users/${encodeURIComponent(userId)}`).catch(() => null)) as { email?: string } | null;
  return u?.email ?? null;
}

/** Borra el usuario de Auth; la fila de escudo_users cae en cascada. */
export async function deleteUser(userId: string) {
  await call(`/rest/v1/${TABLE}?user_id=${eq(userId)}`, { method: 'DELETE' });
  await call(`/auth/v1/admin/users/${encodeURIComponent(userId)}`, { method: 'DELETE' });
}

// ---------- Acceso ----------

export function access(row: Row | null, now = Date.now()) {
  if (!row) return { paid: false, trialEndsAt: null as string | null, allowed: false };
  const trialEnds = new Date(row.trial_start).getTime() + TRIAL_DAYS * 86_400_000;
  const paid = row.plan !== 'trial' && (row.status === 'active' || row.status === 'trialing');
  return { paid, trialEndsAt: new Date(trialEnds).toISOString(), allowed: paid || now < trialEnds };
}
