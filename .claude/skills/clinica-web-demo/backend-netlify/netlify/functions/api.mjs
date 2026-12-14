// Netlify Function (v2): toda la API de citas en /api/* y /health. Mismo contrato que backend/server.js.
import { handle } from '../../lib/core.mjs';
import { db } from '../../lib/db.mjs';
export default async (req, context) => handle(db(), req, { ip: context.ip });
export const config = { path: ['/api/*', '/health'] };
