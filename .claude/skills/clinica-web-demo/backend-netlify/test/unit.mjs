// Pruebas propias de la versión Netlify + Postgres (además del e2e completo de backend/test/e2e.js con E2E_IMPL=netlify).
// node test/unit.mjs   (con DATABASE_URL de una base de pruebas con el esquema aplicado y roles anon/authenticated)
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createClinic, handle, addDays, nowTz } from '../lib/core.mjs';
import { db } from '../lib/db.mjs';
import api, { config as apiConfig } from '../netlify/functions/api.mjs';
import purga, { config as purgaConfig } from '../netlify/functions/purga.mjs';

const fails = [];
const ok = (c, m) => { if (!c) { fails.push(m); console.log('  FALLO:', m) } else console.log('  ok:', m) };
const sql = db();
const SLUG = 'unit-' + crypto.randomBytes(3).toString('hex'), ORIGIN = 'https://clinica.example';
const token = await createClinic(sql, { slug: SLUG, name: 'Clínica Unit', email: 'clinica@example.test', origins: [ORIGIN] });
const call = (method, path, { body, headers = {}, ip = '10.0.0.1' } = {}) => api(new Request('http://api.local' + path, {
  method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined }), { ip });
const adm = (m, p, b) => call(m, `/api/${SLUG}/admin${p}`, { body: b, headers: { Authorization: 'Bearer ' + token } });

// 1) la función tal como la llama Netlify (Request + context.ip) y sus rutas
ok(JSON.stringify(apiConfig.path) === '["/api/*","/health"]' && purgaConfig.schedule === '@daily', 'configuración de las funciones (rutas /api/* y purga diaria)');
ok((await call('GET', '/health')).status === 200, '/health responde 200');
ok((await adm('PUT', '/horario', { m1: '09:00', m2: '14:00', a1: '16:00', a2: '20:00', paso: 30, dias: [0, 1, 2, 3, 4, 5, 6] })).status === 200, 'horario guardado con el token');
ok((await call('GET', `/api/${SLUG}/admin/state`, { headers: { Authorization: 'Bearer malo' } })).status === 401, 'token incorrecto = 401');

// 2) RLS: la clave pública de Supabase (roles anon/authenticated) no ve ni escribe nada
for (const role of ['anon', 'authenticated']) {
  const r = await sql.begin(async (tx) => { await tx.unsafe(`set local role ${role}`); await tx.unsafe('select * from clinics'); return 'leyó'; }).catch((e) => e.code);
  ok(r === '42501', `${role}: sin permiso sobre las tablas (${r})`);
  let n = -1; // aunque alguien le diera permisos por error, la RLS sigue bloqueando (todo dentro de una transacción que se deshace)
  const ins = await sql.begin(async (tx) => { await tx.unsafe(`grant select, insert on clinics to ${role}`); await tx.unsafe(`set local role ${role}`);
    n = (await tx.unsafe('select * from clinics')).length;
    await tx.unsafe("insert into clinics values('x','x','x','[]','x','{}','[]',1,1,1,'x')"); throw Object.assign(new Error('insertó'), { code: 'insertó' }); }).catch((e) => e.code);
  const r2 = [n, ins];
  ok(r2 && r2[0] === 0 && r2[1] === '42501', `${role}: aunque alguien le diera permisos, la RLS no deja leer (0 filas) ni insertar`);
}

// 3) reservas simultáneas al mismo hueco: solo una entra
const D = addDays(nowTz().date, 2);
const base = { nombre: 'Prueba Doble', motivo: 'Revisión', fecha: D, hora: '10:00', consentimiento: true };
const res = await Promise.all(Array.from({ length: 8 }, (_, i) => call('POST', `/api/${SLUG}/citas`, { body: { ...base, telefono: '60000000' + i }, headers: { Origin: ORIGIN }, ip: '10.1.0.' + i })));
const st = res.map((r) => r.status).sort();
ok(st.filter((s) => s === 201).length === 1 && st.filter((s) => s === 409).length === 7, `8 reservas a la vez del mismo hueco: 1 entra y 7 reciben «ocupado» (${st.join(',')})`);
ok((await call('POST', `/api/${SLUG}/citas`, { body: { ...base, hora: '11:00', telefono: '611111111' }, headers: { Origin: 'https://otra.example' } })).status === 403, 'CORS: otra web no puede reservar');

// 4) aviso firmado a n8n (receptor simulado) y comprobación con el código real del nodo «Firmar comprobación»
const SECRET = crypto.randomBytes(24).toString('hex'); let got = null;
const recv = http.createServer((q, s) => { const ch = []; q.on('data', (c) => ch.push(c)); q.on('end', () => { got = { h: q.headers, raw: Buffer.concat(ch).toString() }; s.end('ok'); }); });
await new Promise((r) => recv.listen(0, '127.0.0.1', r));
Object.assign(process.env, { N8N_WEBHOOK_URL: `http://127.0.0.1:${recv.address().port}/webhook/citas-aviso`, N8N_HMAC_SECRET: SECRET });
const r1 = await call('POST', `/api/${SLUG}/citas`, { body: { ...base, hora: '12:00', telefono: '622222222', email: 'paciente@example.test' }, headers: { Origin: ORIGIN }, ip: '10.2.0.1' });
const cita = await r1.json();
ok(r1.status === 201 && got, 'la reserva avisa al webhook de n8n');
const body = got && JSON.parse(got.raw);
// así lo calcula el workflow (nodos «Calcular firma» + «¿Firma válida…?»): HMAC(ts + '.' + JSON.stringify(body))
const calc = 'sha256=' + crypto.createHmac('sha256', SECRET).update(got.h['x-citas-ts'] + '.' + JSON.stringify(body)).digest('hex');
ok(calc === got.h['x-citas-firma'] && Math.abs(Date.now() / 1000 - +got.h['x-citas-ts']) < 300, 'firma HMAC del aviso verificable tal como la comprueba n8n');
ok(body.evento === 'cita.creada' && body.cita.id === cita.id && body.paciente.email === 'paciente@example.test' && body.clinica.email === 'clinica@example.test', 'el aviso lleva lo necesario para los emails (y nada más)');
const wf = JSON.parse(fs.readFileSync(new URL('../n8n/citas-aviso-recordatorio.json', import.meta.url), 'utf8'));
const code = wf.nodes.find((n) => n.name === 'Firmar comprobación').parameters.jsCode.replace("'PEGA_AQUI_N8N_HMAC_SECRET'", JSON.stringify(SECRET));
const run = new Function('require', '$', code); // ejecuta el código del nodo de n8n con sus mismas entradas
const [{ json: firma }] = run((m) => (m === 'crypto' ? crypto : null), () => ({ item: { json: { body } } }));
const hook = (h) => call('GET', firma.ruta, { headers: h });
const rh = await hook({ 'X-Citas-Ts': firma.ts, 'X-Citas-Firma': firma.firma });
const jh = await rh.json();
ok(rh.status === 200 && jh.activa === true && jh.paciente.email === 'paciente@example.test', 'n8n comprueba la cita antes del recordatorio (firma del nodo de n8n aceptada)');
ok((await hook({ 'X-Citas-Ts': firma.ts, 'X-Citas-Firma': 'sha256=' + '0'.repeat(64) })).status === 401, 'firma falsa = 401');
const viejo = String(Math.floor(Date.now() / 1000) - 3600);
ok((await hook({ 'X-Citas-Ts': viejo, 'X-Citas-Firma': 'sha256=' + crypto.createHmac('sha256', SECRET).update(viejo + '.GET ' + firma.ruta).digest('hex') })).status === 401, 'firma de hace una hora (reenvío) = 401');
await adm('DELETE', '/citas/' + cita.id);
const [{ json: f2 }] = run((m) => (m === 'crypto' ? crypto : null), () => ({ item: { json: { body } } }));
ok((await (await hook({ 'X-Citas-Ts': f2.ts, 'X-Citas-Firma': f2.firma })).json()).activa === false, 'si la clínica cancela, n8n no manda el recordatorio');
recv.close();

// 5) purga programada
ok((await purga()).status === 200, 'la función programada de purga se ejecuta');
await sql.unsafe('delete from clinics where slug=$1', [SLUG]);
await sql.end();
console.log('fallos', fails); process.exit(fails.length ? 1 : 0);
