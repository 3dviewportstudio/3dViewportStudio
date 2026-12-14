// Función programada (Netlify Scheduled Function): borrado automático diario según la conservación de cada clínica.
import { purge } from '../../lib/core.mjs';
import { db } from '../../lib/db.mjs';
export default async () => { await purge(db()); return new Response('ok'); };
export const config = { schedule: '@daily' };
