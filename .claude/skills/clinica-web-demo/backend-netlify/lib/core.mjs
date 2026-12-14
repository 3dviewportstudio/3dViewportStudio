// Núcleo del servidor de citas para Netlify Functions + Postgres (Supabase).
// MISMO contrato HTTP que backend/server.js (rutas, respuestas, códigos, CORS por origen, token por clínica, límites,
// retención y validación), para que la web (cita/api.js) y la app de gestión funcionen sin cambios.
// Recibe un Request estándar y devuelve un Response: lo usan la función de Netlify y el servidor local de pruebas.
// Logs: una línea JSON por evento, SIN datos personales (ni nombres, teléfonos, emails ni IP).
import crypto from 'node:crypto';

const E = process.env;
export const conf = () => ({
  requireHttps: E.REQUIRE_HTTPS === '1',
  postMax: +E.RATE_POST_MAX || 5, postWin: +E.RATE_POST_WINDOW_MS || 10 * 60e3,
  getMax: +E.RATE_GET_MAX || 120, authMax: +E.RATE_AUTH_FAIL_MAX || 10,
  tz: E.CLINIC_TZ || 'Europe/Madrid',
  n8nUrl: E.N8N_WEBHOOK_URL || '', n8nSecret: E.N8N_HMAC_SECRET || '',
});
export const MOTIVOS = {
  dentista: ['Revisión', 'Limpieza', 'Dolor o urgencia', 'Otro'],
  fisio: ['Primera consulta', 'Dolor o lesión', 'Seguimiento', 'Otro'],
  psico: ['Primera consulta', 'Seguimiento', 'Otro'],
  medico: ['Primera consulta', 'Revisión', 'Otro'],
};
const BLANK_CFG = { m1: '', m2: '', a1: '', a2: '', paso: 30, dias: [] };
const PASOS = [10, 15, 20, 30, 45, 60];
const ACTIVE = "ok not in ('k','n')";

// ---------- utilidades ----------
// Nota: los campos jsonb se pasan como objetos JS (el driver los serializa); con JSON.stringify quedarían como texto.
const now = () => new Date().toISOString();
export const log = (ev, o = {}) => console.log(JSON.stringify({ t: now(), ev, ...o }));
export const hashToken = (tk) => crypto.createHash('sha256').update(String(tk)).digest('hex');
export const newToken = () => crypto.randomBytes(32).toString('base64url');
const newId = () => crypto.randomBytes(6).toString('base64url');
const reDate = /^\d{4}-\d{2}-\d{2}$/, reTime = /^([01]\d|2[0-3]):[0-5]\d$/, reId = /^[A-Za-z0-9_-]{1,40}$/;
export const reSlug = /^[a-z0-9](?:[a-z0-9-]{0,58}[a-z0-9])?$/;
export const reEmail = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i;
const mi = (h) => { const [a, b] = h.split(':'); return +a * 60 + +b; };
const hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function validDate(s) { if (typeof s !== 'string' || !reDate.test(s)) return false; const d = new Date(s + 'T00:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === s; }
export function addDays(s, n) { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
export function nowTz(tz = conf().tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
export function txt(v, max, min = 0) {
  if (v == null) v = '';
  if (typeof v !== 'string') return null;
  const s = v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return s.length > max || s.length < min ? null : s;
}
export class HttpError extends Error { constructor(status, code, mensaje) { super(mensaje); this.status = status; this.code = code; } }
const bad = (code, mensaje) => { throw new HttpError(400, code, mensaje); };
const isUnique = (e) => e && (e.code === '23505' || /unique/i.test(String(e.message)));
const hmac = (secret, s) => 'sha256=' + crypto.createHmac('sha256', secret).update(s).digest('hex');
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

// ---------- clínicas ----------
export async function getClinic(db, slug) {
  const [r] = await db.unsafe('select * from clinics where slug=$1', [slug]);
  if (!r) return null;
  return { ...r, cfg: { ...BLANK_CFG, ...r.cfg }, motivos: r.motivos, origins: r.origins };
}
export function checkOrigin(o, allowHttp) {
  let u; try { u = new URL(o); } catch { return null; }
  if (u.origin !== o.replace(/\/$/, '')) return null;
  if (u.protocol !== 'https:' && !(allowHttp && u.protocol === 'http:')) return null;
  return u.origin;
}
export async function createClinic(db, { slug, name, email, origins, type = 'dentista', allowHttp = false, retention = 365 }) {
  if (!reSlug.test(slug || '')) throw new Error('slug no válido (minúsculas, números y guiones)');
  if (!reEmail.test(email || '')) throw new Error('email de la clínica no válido');
  const og = (origins || []).map((o) => checkOrigin(o, allowHttp));
  if (!og.length || og.includes(null)) throw new Error('origin no válido: usa https://dominio-de-la-clinica (sin ruta)');
  if (!MOTIVOS[type]) throw new Error('tipo no válido: ' + Object.keys(MOTIVOS).join(', '));
  if ((await db.unsafe('select 1 from clinics where slug=$1', [slug])).length) throw new Error('ya existe una clínica con ese slug');
  const token = newToken();
  await db.unsafe('insert into clinics(slug,name,email,origins,token_hash,cfg,motivos,retention_days,created) values($1,$2,$3,$4,$5,$6,$7,$8,$9)',
    [slug, txt(name, 120, 1) || slug, email, og, hashToken(token), BLANK_CFG, MOTIVOS[type], retention, now()]);
  return token;
}
export async function rotateToken(db, slug) {
  const token = newToken();
  const r = await db.unsafe('update clinics set token_hash=$1 where slug=$2', [hashToken(token), slug]);
  if (!r.count) throw new Error('no existe esa clínica');
  return token;
}
export async function setOrigins(db, slug, origins, allowHttp) {
  const og = origins.map((o) => checkOrigin(o, allowHttp));
  if (!og.length || og.includes(null)) throw new Error('origin no válido');
  if (!(await db.unsafe('update clinics set origins=$1 where slug=$2', [og, slug])).count) throw new Error('no existe esa clínica');
}
// Borrado automático: citas anteriores al plazo y pacientes sin citas creados antes del plazo (+ límites caducados).
export async function purge(db) {
  let citas = 0, pac = 0;
  for (const c of await db.unsafe('select slug,retention_days from clinics where retention_days>0')) {
    const limite = addDays(nowTz().date, -c.retention_days);
    citas += (await db.unsafe('delete from citas where slug=$1 and d<$2', [c.slug, limite])).count;
    pac += (await db.unsafe('delete from patients where slug=$1 and created<$2 and id not in (select p from citas where slug=$1)', [c.slug, limite + 'T00:00:00Z'])).count;
  }
  await db.unsafe('delete from rate_limits where reset_at < now()');
  log('purga', { citas, pacientes: pac });
  return { citas, pacientes: pac };
}

// ---------- huecos ----------
async function slotsFor(db, c, d) {
  const hoy = nowTz();
  if (!validDate(d)) bad('fecha', 'Fecha no válida.');
  const g = c.cfg;
  const abierto = g.dias.length && ((g.m1 && g.m2) || (g.a1 && g.a2));
  if (!abierto || d < hoy.date || d > addDays(hoy.date, c.max_days)) return { cerrado: true, slots: [] };
  const dow = new Date(d + 'T12:00:00Z').getUTCDay();
  if (!g.dias.includes(dow)) return { cerrado: true, slots: [] };
  const busy = (await db.unsafe(`select h,dur from citas where slug=$1 and d=$2 and ${ACTIVE}`, [c.slug, d])).map((r) => [mi(r.h), mi(r.h) + r.dur]);
  const minT = d === hoy.date ? hoy.min + c.min_notice_min : -1;
  const out = [], paso = +g.paso || 30;
  for (const [a, b] of [[g.m1, g.m2], [g.a1, g.a2]]) {
    if (!a || !b) continue;
    for (let t = mi(a); t + paso <= mi(b); t += paso) if (t >= minT && !busy.some(([x, y]) => t < y && t + paso > x)) out.push(hm(t));
  }
  return { cerrado: false, slots: out };
}

// ---------- límites por IP (en la base de datos: en serverless no hay memoria compartida) ----------
const rlKey = (k, ip) => k + ':' + crypto.createHash('sha256').update('rl|' + ip).digest('hex').slice(0, 24);
async function hit(db, key, max, win) {
  const [r] = await db.unsafe(`insert into rate_limits(key,n,reset_at) values($1,1,now() + make_interval(secs => $2::float8))
    on conflict(key) do update set n = case when rate_limits.reset_at < now() then 1 else rate_limits.n + 1 end,
      reset_at = case when rate_limits.reset_at < now() then excluded.reset_at else rate_limits.reset_at end
    returning n, ceil(extract(epoch from (reset_at - now())))::int as secs`, [key, win / 1000]);
  return r.n > max ? Math.max(1, r.secs) : 0;
}
async function blocked(db, key, max) {
  const [r] = await db.unsafe('select n from rate_limits where key=$1 and reset_at > now()', [key]);
  return !!r && r.n >= max;
}

// ---------- avisos (n8n). Sin N8N_WEBHOOK_URL: solo se registra que se omitió ----------
// El cuerpo va firmado: X-Citas-Ts (segundos) y X-Citas-Firma = sha256=HMAC(N8N_HMAC_SECRET, ts + "." + cuerpo).
export async function notify(evento, data) {
  const { n8nUrl, n8nSecret } = conf();
  if (!n8nUrl || !n8nSecret) { log('email_omitido', { tipo: evento, motivo: 'sin N8N_WEBHOOK_URL/N8N_HMAC_SECRET' }); return false; }
  const body = JSON.stringify({ evento, ...data }), ts = String(Math.floor(Date.now() / 1000));
  try {
    const r = await fetch(n8nUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Citas-Ts': ts, 'X-Citas-Firma': hmac(n8nSecret, ts + '.' + body) }, body, signal: AbortSignal.timeout(4000) });
    log(r.ok ? 'aviso_n8n' : 'aviso_n8n_error', { tipo: evento, status: r.status }); return r.ok;
  } catch (e) { log('aviso_n8n_error', { tipo: evento, error: e.name }); return false; }
}

// ---------- API pública (web de la clínica) ----------
function pubConfig(c) {
  const g = c.cfg;
  return { nombre: c.name, abierto: !!(g.dias.length && ((g.m1 && g.m2) || (g.a1 && g.a2))), horario: { m1: g.m1, m2: g.m2, a1: g.a1, a2: g.a2 },
    paso: g.paso, dias: g.dias, motivos: c.motivos, max_dias: c.max_days, hoy: nowTz().date };
}
const PUB_KEYS = new Set(['nombre', 'telefono', 'email', 'motivo', 'fecha', 'hora', 'consentimiento', 'website']);
async function pubCita(db, c, b) {
  for (const k of Object.keys(b)) if (!PUB_KEYS.has(k)) bad('campo', 'Campo no permitido: ' + k);
  if (b.website) { log('honeypot', { slug: c.slug }); return [201, { ok: true, email: false }]; }
  if (b.consentimiento !== true) bad('consentimiento', 'Debes aceptar la información de privacidad para pedir cita.');
  const nombre = txt(b.nombre, 80, 2);
  if (!nombre || !/^[\p{L}][\p{L} .'’-]*$/u.test(nombre)) bad('nombre', 'Escribe tu nombre (solo letras).');
  const tel = typeof b.telefono === 'string' ? b.telefono.replace(/[\s.-]/g, '') : '';
  if (!/^\+?\d{9,15}$/.test(tel)) bad('telefono', 'Escribe un teléfono válido (9 cifras o con prefijo).');
  const email = txt(b.email, 120);
  if (email === null || (email && !reEmail.test(email))) bad('email', 'El email no es válido.');
  if (!c.motivos.includes(b.motivo)) bad('motivo', 'Elige un motivo de la lista.');
  if (!validDate(b.fecha)) bad('fecha', 'Elige un día.');
  if (typeof b.hora !== 'string' || !reTime.test(b.hora)) bad('hora', 'Elige una hora.');
  const paso = +c.cfg.paso || 30, ts = now(), id = newId();
  try {
    await db.begin(async (tx) => {
      await tx.unsafe('select pg_advisory_xact_lock(hashtext($1))', [c.slug + '|' + b.fecha]); // reservas del mismo día, de una en una
      if (!(await slotsFor(tx, c, b.fecha)).slots.includes(b.hora)) throw new HttpError(409, 'ocupado', 'Ese hueco ya no está libre. Elige otra hora.');
      let [p] = await tx.unsafe('select id,m from patients where slug=$1 and t=$2', [c.slug, tel]);
      if (!p) { p = { id: newId() }; await tx.unsafe("insert into patients(slug,id,n,t,m,e,src,created) values($1,$2,$3,$4,$5,'','web',$6)", [c.slug, p.id, nombre, tel, email, ts]); }
      else if (email && !p.m) await tx.unsafe('update patients set m=$1 where slug=$2 and id=$3', [email, c.slug, p.id]);
      await tx.unsafe("insert into citas(slug,id,p,t,d,h,dur,n,mo,ok,src,consent,created,updated) values($1,$2,$3,'',$4,$5,$6,'',$7,'w','web',$8,$9,$9)",
        [c.slug, id, p.id, b.fecha, b.hora, paso, b.motivo, 'web ' + ts, ts]);
    });
  } catch (e) {
    if (e instanceof HttpError) throw e;
    if (isUnique(e)) throw new HttpError(409, 'ocupado', 'Ese hueco ya no está libre. Elige otra hora.');
    throw e;
  }
  log('reserva_web', { slug: c.slug });
  // aviso a n8n: email a la clínica y recordatorio al paciente 24 h antes (lo hace n8n, ver n8n/LEEME.md)
  await notify('cita.creada', { slug: c.slug, cita: { id, fecha: b.fecha, hora: b.hora, motivo: b.motivo },
    clinica: { nombre: c.name, email: c.email }, paciente: { nombre, telefono: tel, email: email || '' } });
  return [201, { ok: true, id, fecha: b.fecha, hora: b.hora, email: false }];
}

// ---------- API de administración (app de gestión; token por clínica) ----------
const rowCita = (r) => ({ id: r.id, p: r.p, t: r.t, d: r.d, h: r.h, n: r.n, ok: r.ok, mo: r.mo, src: r.src, cr: r.created });
async function state(db, c) {
  return {
    clinica: { slug: c.slug, nombre: c.name, email: c.email, motivos: c.motivos, retention_days: c.retention_days, max_days: c.max_days, min_notice_min: c.min_notice_min },
    cfg: c.cfg,
    pac: (await db.unsafe('select id,n,t,m,e,src from patients where slug=$1 order by n', [c.slug])).map((r) => ({ ...r })),
    trat: (await db.unsafe('select id,n,m,p from treatments where slug=$1 order by ord', [c.slug])).map((r) => ({ ...r })),
    cit: (await db.unsafe("select * from citas where slug=$1 and ok!='k' order by d,h", [c.slug])).map(rowCita),
  };
}
async function putPaciente(db, c, id, b) {
  const n = txt(b.n, 120, 1), t = txt(b.t, 30), m = txt(b.m, 120), e = txt(b.e, 1000);
  if (!n) bad('n', 'Falta el nombre.'); if (t === null || e === null) bad('campo', 'Teléfono o notas demasiado largos.');
  if (m === null || (m && !reEmail.test(m))) bad('m', 'Email no válido.');
  const tel = t.replace(/[\s.-]/g, '');
  await db.unsafe(`insert into patients(slug,id,n,t,m,e,created) values($1,$2,$3,$4,$5,$6,$7)
    on conflict(slug,id) do update set n=excluded.n,t=excluded.t,m=excluded.m,e=excluded.e`, [c.slug, id, n, tel, m, e, now()]);
  return { id, n, t: tel, m, e };
}
async function putTratamiento(db, c, id, b) {
  const n = txt(b.n, 120, 1), m = Math.round(+b.m), p = txt(b.p == null ? '' : String(b.p), 20);
  if (!n || !(m >= 5 && m <= 600) || p === null) bad('trat', 'Revisa nombre, duración (5-600 min) y precio.');
  await db.unsafe('insert into treatments(slug,id,n,m,p) values($1,$2,$3,$4,$5) on conflict(slug,id) do update set n=excluded.n,m=excluded.m,p=excluded.p', [c.slug, id, n, m, p]);
  return { id, n, m, p };
}
async function putCita(db, c, id, b) {
  if (!reId.test(b.p || '') || !(await db.unsafe('select 1 from patients where slug=$1 and id=$2', [c.slug, b.p])).length) bad('p', 'Paciente no encontrado.');
  if (!validDate(b.d)) bad('d', 'Fecha no válida.');
  if (typeof b.h !== 'string' || !reTime.test(b.h)) bad('h', 'Hora no válida.');
  const ok = b.ok == null ? '' : b.ok; if (!['', 'w', 'c', 'x', 'n'].includes(ok)) bad('ok', 'Estado no válido.');
  const n = txt(b.n, 500), t = b.t || '';
  if (typeof t !== 'string' || (t && !reId.test(t))) bad('t', 'Tratamiento no válido.');
  if (n === null) bad('n', 'Notas demasiado largas.');
  const [tr] = t ? await db.unsafe('select m from treatments where slug=$1 and id=$2', [c.slug, t]) : [null];
  if (t && !tr) bad('t', 'Tratamiento no encontrado.');
  const dur = tr ? tr.m : +c.cfg.paso || 30, ts = now();
  const [old] = await db.unsafe('select mo from citas where slug=$1 and id=$2', [c.slug, id]);
  const mo = b.mo === undefined ? (old ? old.mo : '') : txt(b.mo, 60);
  if (mo === null) bad('mo', 'Motivo no válido.');
  try {
    await db.unsafe(`insert into citas(slug,id,p,t,d,h,dur,n,mo,ok,src,created,updated) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'app',$11,$11)
      on conflict(slug,id) do update set p=excluded.p,t=excluded.t,d=excluded.d,h=excluded.h,dur=excluded.dur,n=excluded.n,mo=excluded.mo,ok=excluded.ok,updated=excluded.updated`,
    [c.slug, id, b.p, t, b.d, b.h, dur, n, mo, ok, ts]);
  } catch (e) { if (isUnique(e)) throw new HttpError(409, 'ocupado', 'Ya hay otra cita a esa misma hora.'); throw e; }
  return rowCita((await db.unsafe('select * from citas where slug=$1 and id=$2', [c.slug, id]))[0]);
}
async function putHorario(db, c, b) {
  const g = {};
  for (const k of ['m1', 'm2', 'a1', 'a2']) { const v = b[k] || ''; if (v && !reTime.test(v)) bad(k, 'Hora no válida.'); g[k] = v; }
  if ((g.m1 && g.m2 && g.m1 >= g.m2) || (g.a1 && g.a2 && g.a1 >= g.a2)) bad('horas', '«Hasta» debe ser después de «desde».');
  g.paso = +b.paso; if (!PASOS.includes(g.paso)) bad('paso', 'Paso no válido.');
  if (!Array.isArray(b.dias) || b.dias.some((x) => !Number.isInteger(x) || x < 0 || x > 6)) bad('dias', 'Días no válidos.');
  g.dias = [...new Set(b.dias)].sort();
  await db.unsafe('update clinics set cfg=$1 where slug=$2', [g, c.slug]);
  return g;
}
async function putAjustes(db, c, b) {
  const r = b.retention_days ?? c.retention_days, x = b.max_days ?? c.max_days, mn = b.min_notice_min ?? c.min_notice_min;
  if (!(Number.isInteger(r) && (r === 0 || (r >= 30 && r <= 3650)))) bad('retention_days', 'Conservación: 0 (sin borrado) o entre 30 y 3650 días.');
  if (!(Number.isInteger(x) && x >= 1 && x <= 365)) bad('max_days', 'Días de antelación máxima: 1-365.');
  if (!(Number.isInteger(mn) && mn >= 0 && mn <= 2880)) bad('min_notice_min', 'Antelación mínima: 0-2880 min.');
  let mot = c.motivos;
  if (b.motivos !== undefined) {
    if (!Array.isArray(b.motivos) || !b.motivos.length || b.motivos.length > 10) bad('motivos', 'Entre 1 y 10 motivos.');
    mot = b.motivos.map((m) => txt(m, 40, 1)); if (mot.includes(null)) bad('motivos', 'Motivo no válido.');
  }
  let email = c.email; if (b.email !== undefined) { if (!reEmail.test(b.email)) bad('email', 'Email no válido.'); email = b.email; }
  await db.unsafe('update clinics set retention_days=$1,max_days=$2,min_notice_min=$3,motivos=$4,email=$5 where slug=$6', [r, x, mn, mot, email, c.slug]);
  return { retention_days: r, max_days: x, min_notice_min: mn, motivos: mot, email };
}
// n8n comprueba antes del recordatorio que la cita sigue activa (petición firmada, ver n8n/LEEME.md)
async function hookCita(db, c, id) {
  const [r] = await db.unsafe('select c.d,c.h,c.ok,p.n,p.m from citas c join patients p on p.slug=c.slug and p.id=c.p where c.slug=$1 and c.id=$2', [c.slug, id]);
  if (!r) throw new HttpError(404, 'no', 'Cita no encontrada.');
  return { id, fecha: r.d, hora: r.h, activa: ['w', 'c'].includes(r.ok), paciente: { nombre: r.n, email: r.m }, clinica: { nombre: c.name } };
}

const ROUTES = [
  ['GET', /^\/api\/([^/]+)\/config$/, 'pub', (db, c) => [200, pubConfig(c)]],
  ['GET', /^\/api\/([^/]+)\/slots$/, 'pub', async (db, c, m, q) => [200, { fecha: q.get('date'), ...(await slotsFor(db, c, q.get('date'))) }]],
  ['POST', /^\/api\/([^/]+)\/citas$/, 'pub', (db, c, m, q, b) => pubCita(db, c, b)],
  ['GET', /^\/api\/([^/]+)\/hook\/citas\/([^/]+)$/, 'hook', async (db, c, m) => [200, await hookCita(db, c, m[2])]],
  ['GET', /^\/api\/([^/]+)\/admin\/state$/, 'adm', async (db, c) => [200, await state(db, c)]],
  ['GET', /^\/api\/([^/]+)\/admin\/citas$/, 'adm', async (db, c, m, q) => {
    const desde = q.get('desde') || '0000-01-01', hasta = q.get('hasta') || '9999-12-31';
    return [200, (await db.unsafe("select * from citas where slug=$1 and ok!='k' and d between $2 and $3 order by d,h", [c.slug, desde, hasta])).map(rowCita)];
  }],
  ['POST', /^\/api\/([^/]+)\/admin\/citas$/, 'adm', async (db, c, m, q, b) => [201, await putCita(db, c, newId(), b)]],
  ['PUT', /^\/api\/([^/]+)\/admin\/citas\/([^/]+)$/, 'adm', async (db, c, m, q, b) => [200, await putCita(db, c, m[2], b)]],
  ['DELETE', /^\/api\/([^/]+)\/admin\/citas\/([^/]+)$/, 'adm', async (db, c, m) => {
    await db.unsafe("update citas set ok='k',updated=$1 where slug=$2 and id=$3", [now(), c.slug, m[2]]); return [200, { cancelada: true }];
  }],
  ['PUT', /^\/api\/([^/]+)\/admin\/pacientes\/([^/]+)$/, 'adm', async (db, c, m, q, b) => [200, await putPaciente(db, c, m[2], b)]],
  ['DELETE', /^\/api\/([^/]+)\/admin\/pacientes\/([^/]+)$/, 'adm', async (db, c, m) => {
    const n = (await db.unsafe('delete from citas where slug=$1 and p=$2', [c.slug, m[2]])).count;
    const r = await db.unsafe('delete from patients where slug=$1 and id=$2', [c.slug, m[2]]);
    log('paciente_borrado', { slug: c.slug }); return [200, { borrado: !!r.count, citas: n }];
  }],
  ['GET', /^\/api\/([^/]+)\/admin\/pacientes\/([^/]+)\/export$/, 'adm', async (db, c, m) => {
    const [p] = await db.unsafe('select id,n,t,m,e,src,created from patients where slug=$1 and id=$2', [c.slug, m[2]]);
    if (!p) throw new HttpError(404, 'no', 'Paciente no encontrado.');
    const citas = (await db.unsafe('select id,d,h,t,mo,n,ok,src,consent,created,updated from citas where slug=$1 and p=$2 order by d,h', [c.slug, m[2]])).map((r) => ({ ...r }));
    log('paciente_exportado', { slug: c.slug });
    return [200, { responsable: c.name, exportado: now(), paciente: { ...p }, citas }, { 'Content-Disposition': `attachment; filename="datos-paciente-${m[2]}.json"` }];
  }],
  ['PUT', /^\/api\/([^/]+)\/admin\/tratamientos\/([^/]+)$/, 'adm', async (db, c, m, q, b) => [200, await putTratamiento(db, c, m[2], b)]],
  ['DELETE', /^\/api\/([^/]+)\/admin\/tratamientos\/([^/]+)$/, 'adm', async (db, c, m) => [200, { borrado: !!(await db.unsafe('delete from treatments where slug=$1 and id=$2', [c.slug, m[2]])).count }]],
  ['PUT', /^\/api\/([^/]+)\/admin\/horario$/, 'adm', async (db, c, m, q, b) => [200, await putHorario(db, c, b)]],
  ['PUT', /^\/api\/([^/]+)\/admin\/ajustes$/, 'adm', async (db, c, m, q, b) => [200, await putAjustes(db, c, b)]],
];

function respond(status, body, extra = {}) {
  return new Response(body === undefined ? null : JSON.stringify(body), { status, headers: {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    ...(conf().requireHttps ? { 'Strict-Transport-Security': 'max-age=31536000' } : {}), ...extra } });
}
async function readJson(req, limit) {
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) throw new HttpError(415, 'tipo', 'Envía JSON.');
  if (+(req.headers.get('content-length') || 0) > limit) throw new HttpError(413, 'grande', 'Petición demasiado grande.');
  const s = await req.text();
  if (Buffer.byteLength(s) > limit) throw new HttpError(413, 'grande', 'Petición demasiado grande.');
  try { const v = JSON.parse(s); if (!v || typeof v !== 'object' || Array.isArray(v)) throw 0; return v; } catch { throw new HttpError(400, 'json', 'JSON no válido.'); }
}

// Punto de entrada: Request -> Response. ctx.ip la da Netlify (context.ip) o el servidor local.
export async function handle(db, req, ctx = {}) {
  const C = conf(), t0 = Date.now(); let st = 500, slug, cors = {};
  const u = new URL(req.url);
  const done = (s, body, extra) => { st = s; return respond(s, body, extra); };
  try {
    if (u.pathname === '/health' || u.pathname === '/api/health') return done(200, { ok: true });
    if (C.requireHttps && u.protocol !== 'https:' && req.headers.get('x-forwarded-proto') !== 'https') return done(403, { error: 'https', mensaje: 'HTTPS obligatorio.' });
    const seg = u.pathname.match(/^\/api\/([^/]+)\/(admin\/|hook\/)?/);
    if (!seg) return done(404, { error: 'ruta', mensaje: 'No existe.' });
    slug = seg[1]; const isAdm = seg[2] === 'admin/', isHook = seg[2] === 'hook/';
    const c = reSlug.test(slug) ? await getClinic(db, slug) : null;
    if (!c) return done(404, { error: 'clinica', mensaje: 'Clínica no encontrada.' });
    const origin = req.headers.get('origin');
    cors = isAdm ? { 'Access-Control-Allow-Origin': '*' }
      : isHook ? {} : origin && c.origins.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : { Vary: 'Origin' };
    if (req.method === 'OPTIONS') {
      if (!isAdm && !cors['Access-Control-Allow-Origin']) return done(403, { error: 'origen', mensaje: 'Origen no permitido.' }, cors);
      return done(204, undefined, { ...cors, 'Access-Control-Allow-Methods': isAdm ? 'GET,POST,PUT,DELETE' : 'GET,POST',
        'Access-Control-Allow-Headers': isAdm ? 'Authorization,Content-Type' : 'Content-Type', 'Access-Control-Max-Age': '600' });
    }
    const route = ROUTES.find(([m, re]) => m === req.method && re.test(u.pathname));
    if (!route) return done(404, { error: 'ruta', mensaje: 'No existe.' }, cors);
    const rid = u.pathname.match(route[1])[2];
    if (rid !== undefined && !reId.test(rid)) return done(400, { error: 'id', mensaje: 'Identificador no válido.' }, cors);
    const ip = ctx.ip || '?';
    if (isHook) { // solo n8n: firma HMAC del método+ruta con marca de tiempo (máx. 5 min)
      const ts = req.headers.get('x-citas-ts') || '', f = req.headers.get('x-citas-firma') || '';
      if (!C.n8nSecret || !/^\d{10}$/.test(ts) || Math.abs(Date.now() / 1000 - +ts) > 300 || !safeEq(f, hmac(C.n8nSecret, ts + '.' + req.method + ' ' + u.pathname)))
        return done(401, { error: 'firma', mensaje: 'Firma no válida.' });
    } else if (isAdm) {
      const tk = String(req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
      const key = rlKey('auth', ip);
      if (await blocked(db, key, C.authMax)) return done(429, { error: 'limite', mensaje: 'Demasiados intentos. Espera unos minutos.' }, cors);
      if (!tk || !safeEq(hashToken(tk), c.token_hash)) { await hit(db, key, C.authMax, 15 * 60e3); return done(401, { error: 'token', mensaje: 'Token incorrecto.' }, cors); }
    } else {
      if (req.method === 'POST' && !cors['Access-Control-Allow-Origin']) return done(403, { error: 'origen', mensaje: 'Origen no permitido.' }, cors);
      const wait = req.method === 'POST' ? await hit(db, rlKey('post', ip), C.postMax, C.postWin) : await hit(db, rlKey('get', ip), C.getMax, 60e3);
      if (wait) return done(429, { error: 'limite', mensaje: 'Demasiados intentos. Espera unos minutos o llama a la clínica.' }, { ...cors, 'Retry-After': String(wait) });
    }
    const body = ['POST', 'PUT'].includes(req.method) ? await readJson(req, isAdm ? 16e3 : 2e3) : null;
    const [s, out, extra] = await route[3](db, c, u.pathname.match(route[1]), u.searchParams, body);
    return done(s, out, { ...cors, ...(extra || {}) });
  } catch (e) {
    if (e instanceof HttpError) return done(e.status, { error: e.code, mensaje: e.message }, cors);
    log('error', { error: e.name, msg: String(e.message).slice(0, 120) });
    return done(500, { error: 'interno', mensaje: 'Error interno.' }, cors);
  } finally {
    log('req', { m: req.method, ruta: u.pathname.replace(/\/(citas|pacientes|tratamientos)\/[^/]+/, '/$1/:id'), slug, status: st, ms: Date.now() - t0 });
  }
}
