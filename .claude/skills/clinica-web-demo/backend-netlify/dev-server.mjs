// Servidor local para probar la función sin Netlify: node dev-server.mjs  (PORT, HOST, DATABASE_URL, PGSSL=disable)
// Convierte cada petición node:http en un Request estándar y llama al mismo handle() que la función de Netlify.
import http from 'node:http';
import { handle, purge, log } from './lib/core.mjs';
import { db } from './lib/db.mjs';
const PORT = +process.env.PORT || 8888, HOST = process.env.HOST || '127.0.0.1';
const srv = http.createServer(async (req, res) => {
  const ch = []; for await (const c of req) ch.push(c);
  const body = ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : Buffer.concat(ch);
  const r = await handle(db(), new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers, body }), { ip: req.socket.remoteAddress });
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
});
srv.listen(PORT, HOST, () => { log('arranque', { port: PORT, avisos: process.env.N8N_WEBHOOK_URL ? 'n8n' : 'solo-log' }); purge(db()).catch(() => {}); });
const stop = () => srv.close(async () => { await db().end(); process.exit(0); });
process.on('SIGTERM', stop); process.on('SIGINT', stop);
