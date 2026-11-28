import { NextResponse } from 'next/server';
import { site, startSession, takePkce } from '@/lib/escudo/session';
import { configured, exchangeCode, saveConsent } from '@/lib/escudo/supabase';

// Vuelta del magic link: canjea el código PKCE, guarda el consentimiento con su fecha y abre sesión.
export async function GET(req: Request) {
  const back = (q = '') => NextResponse.redirect(`${site() ?? new URL(req.url).origin}/escudo/app${q}`);
  if (!configured()) return back('?error=config');

  const code = new URL(req.url).searchParams.get('code');
  const pkce = await takePkce();
  if (!code || !pkce) return back('?error=enlace');

  const user = await exchangeCode(code, pkce.verifier);
  if (!user?.email) return back('?error=enlace');

  try {
    await saveConsent(user.id, user.email, new Date(pkce.consentAt));
  } catch {
    return back('?error=servidor');
  }
  await startSession(user.id);
  return back();
}
