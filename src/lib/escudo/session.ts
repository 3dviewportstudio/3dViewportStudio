import { createHmac, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { cookies } from 'next/headers';

// Sesión propia de Escudo: cookie httpOnly firmada con HMAC. Solo servidor.
// La clave se deriva de la service role de Supabase para no pedir otra variable.

const SESSION = 'escudo_s';
const PKCE = 'escudo_pkce';
const SESSION_DAYS = 30;

const b64url = (b: Buffer) => b.toString('base64url');
const key = () => {
  const k = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!k) throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  return createHmac('sha256', k).update('escudo-session-v1').digest();
};
const mac = (data: string) => b64url(createHmac('sha256', key()).update(data).digest());

export const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export const site = () => process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '');

/** Freno CSRF: las peticiones que cambian datos deben venir de nuestra propia web. */
export const sameOrigin = (req: Request) => {
  const s = site();
  return !!s && req.headers.get('origin') === new URL(s).origin;
};

const sign = (data: string) => `${data}.${mac(data)}`;
const unsign = (value: string | undefined) => {
  if (!value) return null;
  const i = value.lastIndexOf('.');
  if (i < 0) return null;
  const data = value.slice(0, i);
  return safeEqual(mac(data), value.slice(i + 1)) ? data : null;
};

const secure = process.env.NODE_ENV === 'production';
const base = { httpOnly: true, secure, sameSite: 'lax' as const, path: '/' };

/** Devuelve el user_id de la sesión o null. */
export async function currentUser(): Promise<string | null> {
  const data = unsign((await cookies()).get(SESSION)?.value);
  if (!data) return null;
  const [id, exp] = data.split('|');
  return id && Number(exp) > Date.now() ? id : null;
}

export async function startSession(userId: string) {
  const exp = Date.now() + SESSION_DAYS * 86_400_000;
  (await cookies()).set(SESSION, sign(`${userId}|${exp}`), { ...base, maxAge: SESSION_DAYS * 86_400 });
}

export async function endSession() {
  (await cookies()).delete(SESSION);
}

// PKCE del magic link: el verificador y la fecha del consentimiento viajan en una
// cookie firmada que solo existe en el navegador que pidió el enlace.
export async function startPkce(consentAt: number) {
  const verifier = b64url(randomBytes(32));
  const challenge = b64url(createHash('sha256').update(verifier).digest());
  (await cookies()).set(PKCE, sign(`${verifier}|${consentAt}`), { ...base, maxAge: 3600 });
  return challenge;
}

export async function takePkce(): Promise<{ verifier: string; consentAt: number } | null> {
  const jar = await cookies();
  const data = unsign(jar.get(PKCE)?.value);
  jar.delete(PKCE);
  if (!data) return null;
  const [verifier, at] = data.split('|');
  return verifier && Number(at) > 0 ? { verifier, consentAt: Number(at) } : null;
}
