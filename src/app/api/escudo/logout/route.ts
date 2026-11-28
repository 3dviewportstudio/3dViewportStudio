import { NextResponse } from 'next/server';
import { endSession, sameOrigin } from '@/lib/escudo/session';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });
  await endSession();
  return NextResponse.json({ ok: true });
}
