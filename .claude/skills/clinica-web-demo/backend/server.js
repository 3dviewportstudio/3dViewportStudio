#!/usr/bin/env node
'use strict';
// Servidor de citas multi-clínica (versión automática). Node 22.13+, sin dependencias npm: node:http + node:sqlite.
// Arranque: node server.js   ·   Configuración por variables de entorno (ver .env.example y DEPLOY.md).
// Logs: una línea JSON por evento, SIN datos personales (ni nombres, ni teléfonos, ni emails, ni IP).
const http = require('node:http');
const crypto = require('node:crypto');
const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

const E = process.env;
const CONF = {
  port: +E.PORT || 8080,
  host: E.HOST || '0.0.0.0',
  db: E.DB_PATH || path.join(__dirname, 'data', 'citas.db'),
  requireHttps: E.REQUIRE_HTTPS === '1',      // en producción: 1 (el proxy de la plataforma termina TLS)
  trustProxy: E.TRUST_PROXY === '1',          // 1 detrás de Fly/Render/Railway/Caddy (lee X-Forwarded-For/Proto)
  resendKey: E.RESEND_API_KEY || '',
  mailFrom: E.MAIL_FROM || '',
  postMax: +E.RATE_POST_MAX || 5,             // reservas por IP y ventana
  postWin: +E.RATE_POST_WINDOW_MS || 10 * 60e3,
  getMax: +E.RATE_GET_MAX || 120,             // consultas públicas por IP y minuto
  authMax: +E.RATE_AUTH_FAIL_MAX || 10,       // tokens incorrectos por IP cada 15 min
  tz: E.CLINIC_TZ || 'Europe/Madrid',
};

// Motivos genéricos por tipo (los mismos que la web; nunca datos de salud detallados)
const MOTIVOS = {
  dentista: ['Revisión', 'Limpieza', 'Dolor o urgencia', 'Otro'],
  fisio: ['Primera consulta', 'Dolor o lesión', 'Seguimiento', 'Otro'],
  psico: ['Primera consulta', 'Seguimiento', 'Otro'],
  medico: ['Primera consulta', 'Revisión', 'Otro'],
};
const BLANK_CFG = { m1: '', m2: '', a1: '', a2: '', paso: 30, dias: [] };
const PASOS = [10, 15, 20, 30, 45, 60];
const ACTIVE = "ok NOT IN ('k','n')"; // k = cancelada, n = no vino: no ocupan hueco

// ---------- utilidades ----------
const now = () => new Date().toISOString();
const log = (ev, o = {}) => console.log(JSON.stringify({ t: now(), ev, ...o }));
const hashToken = (tk) => crypto.createHash('sha256').update(String(tk)).digest('hex');
const newToken = () => crypto.randomBytes(32).toString('base64url');
const newId = () => crypto.randomBytes(6).toString('base64url');
const reDate = /^\d{4}-\d{2}-\d{2}$/, reTime = /^([01]\d|2[0-3]):[0-5]\d$/, reId = /^[A-Za-z0-9_-]{1,40}$/;
const reSlug = /^[a-z0-9](?:[a-z0-9-]{0,58}[a-z0-9])?$/;
const reEmail = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i;
const mi = (h) => { const [a, b] = h.split(':'); return +a * 60 + +b; };
const hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function validDate(s) {
  if (typeof s !== 'string' || !reDate.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === s;
}
function addDays(s, n) { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function nowTz(tz = CONF.tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
// Texto limpio: sin caracteres de control, recortado, con longitud máxima (si no cumple: null)
function txt(v, max, min = 0) {
  if (v == null) v = '';
  if (typeof v !== 'string') return null;
  const s = v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return s.length > max || s.length < min ? null : s;
}
class HttpError extends Error { constructor(status, code, mensaje) { super(mensaje); this.status = status; this.code = code; } }
const bad = (code, mensaje) => { throw new HttpError(400, code, mensaje); };

// ---------- base de datos ----------
function openDb(file = CONF.db) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
  CREATE TABLE IF NOT EXISTS clinics(slug TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, origins TEXT NOT NULL,
    token_hash TEXT NOT NULL, cfg TEXT NOT NULL, motivos TEXT NOT NULL, retention_days INTEGER NOT NULL DEFAULT 365,
    max_days INTEGER NOT NULL DEFAULT 60, min_notice_min INTEGER NOT NULL DEFAULT 120, created TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS patients(slug TEXT NOT NULL REFERENCES clinics(slug) ON DELETE CASCADE, id TEXT NOT NULL,
    n TEXT NOT NULL, t TEXT NOT NULL DEFAULT '', m TEXT NOT NULL DEFAULT '', e TEXT NOT NULL DEFAULT '', src TEXT NOT NULL DEFAULT 'app',
    created TEXT NOT NULL, PRIMARY KEY(slug,id));
  CREATE TABLE IF NOT EXISTS treatments(slug TEXT NOT NULL REFERENCES clinics(slug) ON DELETE CASCADE, id TEXT NOT NULL,
    n TEXT NOT NULL, m INTEGER NOT NULL DEFAULT 30, p TEXT NOT NULL DEFAULT '', PRIMARY KEY(slug,id));
  CREATE TABLE IF NOT EXISTS citas(slug TEXT NOT NULL, id TEXT NOT NULL, p TEXT NOT NULL, t TEXT NOT NULL DEFAULT '',
    d TEXT NOT NULL, h TEXT NOT NULL, dur INTEGER NOT NULL, n TEXT NOT NULL DEFAULT '', mo TEXT NOT NULL DEFAULT '',
    ok TEXT NOT NULL DEFAULT '', src TEXT NOT NULL DEFAULT 'app', consent TEXT, created TEXT NOT NULL, updated TEXT NOT NULL,
    PRIMARY KEY(slug,id), FOREIGN KEY(slug,p) REFERENCES patients(slug,id) ON DELETE CASCADE);
  CREATE UNIQUE INDEX IF NOT EXISTS citas_hueco ON citas(slug,d,h) WHERE ${ACTIVE};
  CREATE INDEX IF NOT EXISTS citas_dia ON citas(slug,d);
  CREATE INDEX IF NOT EXISTS pac_tel ON patients(slug,t);`);
  return db;
}
function getClinic(db, slug) {
  const r = db.prepare('SELECT * FROM clinics WHERE slug=?').get(slug);
  if (!r) return null;
  return { ...r, cfg: { ...BLANK_CFG, ...JSON.parse(r.cfg) }, motivos: JSON.parse(r.motivos), origins: JSON.parse(r.origins) };
}
function checkOrigin(o, allowHttp) {
  let u; try { u = new URL(o); } catch { return null; }
  if (u.origin !== o.replace(/\/$/, '')) return null;
  if (u.protocol !== 'https:' && !(allowHttp && u.protocol === 'http:')) return null;
  return u.origin;
}
function createClinic(db, { slug, name, email, origins, type = 'dentista', allowHttp = false, retention = 365 }) {
  if (!reSlug.test(slug || '')) throw new Error('slug no válido (minúsculas, números y guiones)');
  if (!reEmail.test(email || '')) throw new Error('email de la clínica no válido');
  const og = (origins || []).map((o) => checkOrigin(o, allowHttp));
  if (!og.length || og.includes(null)) throw new Error('origin no válido: usa https://dominio-de-la-clinica (sin ruta)');
  if (!MOTIVOS[type]) throw new Error('tipo no válido: ' + Object.keys(MOTIVOS).join(', '));
  if (db.prepare('SELECT 1 FROM clinics WHERE slug=?').get(slug)) throw new Error('ya existe una clínica con ese slug');
  const token = newToken();
  db.prepare('INSERT INTO clinics(slug,name,email,origins,token_hash,cfg,motivos,retention_days,created) VALUES(?,?,?,?,?,?,?,?,?)')
    .run(slug, txt(name, 120, 1) || slug, email, JSON.stringify(og), hashToken(token), JSON.stringify(BLANK_CFG), JSON.stringify(MOTIVOS[type]), retention, now());
  return token;
}
function rotateToken(db, slug) {
  const token = newToken();
  const r = db.prepare('UPDATE clinics SET token_hash=? WHERE slug=?').run(hashToken(token), slug);
  if (!r.changes) throw new Error('no existe esa clínica');
  return token;
}
function setOrigins(db, slug, origins, allowHttp) {
  const og = origins.map((o) => checkOrigin(o, allowHttp));
  if (!og.length || og.includes(null)) throw new Error('origin no válido');
  if (!db.prepare('UPDATE clinics SET origins=? WHERE slug=?').run(JSON.stringify(og), slug).changes) throw new Error('no existe esa clínica');
}
// Borrado automático: citas con fecha anterior al plazo y pacientes sin citas creados antes del plazo.
function purge(db) {
  let citas = 0, pac = 0;
  for (const c of db.prepare('SELECT slug,retention_days FROM clinics WHERE retention_days>0').all()) {
    const limite = addDays(nowTz().date, -c.retention_days);
    citas += Number(db.prepare('DELETE FROM citas WHERE slug=? AND d<?').run(c.slug, limite).changes);
    pac += Number(db.prepare('DELETE FROM patients WHERE slug=? AND created<? AND id NOT IN (SELECT p FROM citas WHERE slug=?)')
      .run(c.slug, limite + 'T00:00:00Z', c.slug).changes);
  }
  log('purga', { citas, pacientes: pac });
  return { citas, pacientes: pac };
}

// ---------- huecos ----------
function slotsFor(db, c, d) {
  const hoy = nowTz();
  if (!validDate(d)) bad('fecha', 'Fecha no válida.');
  const g = c.cfg;
  const abierto = g.dias.length && ((g.m1 && g.m2) || (g.a1 && g.a2));
  if (!abierto || d < hoy.date || d > addDays(hoy.date, c.max_days)) return { cerrado: true, slots: [] };
  const dow = new Date(d + 'T12:00:00Z').getUTCDay();
  if (!g.dias.includes(dow)) return { cerrado: true, slots: [] };
  const busy = db.prepare(`SELECT h,dur FROM citas WHERE slug=? AND d=? AND ${ACTIVE}`).all(c.slug, d).map((r) => [mi(r.h), mi(r.h) + r.dur]);
  const minT = d === hoy.date ? hoy.min + c.min_notice_min : -1;
  const out = [], paso = +g.paso || 30;
  for (const [a, b] of [[g.m1, g.m2], [g.a1, g.a2]]) {
    if (!a || !b) continue;
    for (let t = mi(a); t + paso <= mi(b); t += paso) if (t >= minT && !busy.some(([x, y]) => t < y && t + paso > x)) out.push(hm(t));
  }
  return { cerrado: false, slots: out };
}

// ---------- límites por IP (en memoria) ----------
const buckets = new Map();
function hit(key, max, win) {
  const t = Date.now(); let b = buckets.get(key);
  if (!b || t > b.reset) { b = { n: 0, reset: t + win }; buckets.set(key, b); }
  b.n++; return b.n > max ? Math.ceil((b.reset - t) / 1000) : 0;
}
setInterval(() => { const t = Date.now(); for (const [k, b] of buckets) if (t > b.reset) buckets.delete(k); }, 60e3).unref();

// ---------- email (Resend, API HTTP). Sin clave: solo se registra que se omitió ----------
async function sendMail(to, subject, text, kind) {
  if (!CONF.resendKey || !CONF.mailFrom) { log('email_omitido', { tipo: kind, motivo: 'sin RESEND_API_KEY/MAIL_FROM' }); return false; }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: 'Bearer ' + CONF.resendKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: CONF.mailFrom, to: [to], subject, text }), signal: AbortSignal.timeout(8000),
    });
    log(r.ok ? 'email_enviado' : 'email_error', { tipo: kind, status: r.status });
    return r.ok;
  } catch (e) { log('email_error', { tipo: kind, error: e.name }); return false; }
}
const fechaLarga = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

// ---------- HTTP ----------
function clientIp(req) {
  // Detrás de un proxy fiable: fly-client-ip, o la ÚLTIMA entrada de X-Forwarded-For (la añade el proxy; la primera la puede inventar el cliente y saltarse los límites).
  if (CONF.trustProxy) { const f = String(req.headers['fly-client-ip'] || String(req.headers['x-forwarded-for'] || '').split(',').pop()).trim(); if (f) return f; }
  return req.socket.remoteAddress || '?';
}
function send(res, status, body, extra = {}) {
  const s = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    ...(CONF.requireHttps ? { 'Strict-Transport-Security': 'max-age=31536000' } : {}), ...extra,
  });
  res.end(s);
}
function readJson(req, limit) {
  return new Promise((resolve, reject) => {
    if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return reject(new HttpError(415, 'tipo', 'Envía JSON.'));
    let n = 0; const ch = [];
    req.on('data', (c) => { n += c.length; if (n > limit) { reject(new HttpError(413, 'grande', 'Petición demasiado grande.')); req.destroy(); } else ch.push(c); });
    req.on('end', () => { try { const v = JSON.parse(Buffer.concat(ch).toString('utf8')); if (!v || typeof v !== 'object' || Array.isArray(v)) throw 0; resolve(v); } catch { reject(new HttpError(400, 'json', 'JSON no válido.')); } });
    req.on('error', () => reject(new HttpError(400, 'json', 'Lectura fallida.')));
  });
}

// --- API pública (web de la clínica) ---
function pubConfig(db, c) {
  const g = c.cfg;
  return { nombre: c.name, abierto: !!(g.dias.length && ((g.m1 && g.m2) || (g.a1 && g.a2))), horario: { m1: g.m1, m2: g.m2, a1: g.a1, a2: g.a2 },
    paso: g.paso, dias: g.dias, motivos: c.motivos, max_dias: c.max_days, hoy: nowTz().date };
}
const PUB_KEYS = new Set(['nombre', 'telefono', 'email', 'motivo', 'fecha', 'hora', 'consentimiento', 'website']);
async function pubCita(db, c, b) {
  for (const k of Object.keys(b)) if (!PUB_KEYS.has(k)) bad('campo', 'Campo no permitido: ' + k);
  if (b.website) { log('honeypot', { slug: c.slug }); return [201, { ok: true, email: false }]; } // bot: respuesta normal, no se guarda nada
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
  db.exec('BEGIN IMMEDIATE');
  try {
    if (!slotsFor(db, c, b.fecha).slots.includes(b.hora)) throw new HttpError(409, 'ocupado', 'Ese hueco ya no está libre. Elige otra hora.');
    let p = db.prepare('SELECT id,m FROM patients WHERE slug=? AND t=?').get(c.slug, tel);
    if (!p) { p = { id: newId() }; db.prepare("INSERT INTO patients(slug,id,n,t,m,e,src,created) VALUES(?,?,?,?,?,'', 'web',?)").run(c.slug, p.id, nombre, tel, email, ts); }
    else if (email && !p.m) db.prepare('UPDATE patients SET m=? WHERE slug=? AND id=?').run(email, c.slug, p.id);
    db.prepare("INSERT INTO citas(slug,id,p,t,d,h,dur,n,mo,ok,src,consent,created,updated) VALUES(?,?,?,'',?,?,?,'',?,'w','web',?,?,?)")
      .run(c.slug, id, p.id, b.fecha, b.hora, paso, b.motivo, 'web ' + ts, ts, ts);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    if (/UNIQUE/.test(e.message)) throw new HttpError(409, 'ocupado', 'Ese hueco ya no está libre. Elige otra hora.');
    throw e;
  }
  log('reserva_web', { slug: c.slug });
  const f = fechaLarga(b.fecha);
  let mail = false;
  if (email) mail = await sendMail(email, `Solicitud de cita en ${c.name}`,
    `Hola ${nombre.split(' ')[0]}:\n\nHemos recibido tu solicitud de cita en ${c.name} para el ${f} a las ${b.hora}.\nLa clínica te contactará para confirmarla. Si no la has pedido tú, ignora este mensaje.\n\n${c.name}`, 'paciente');
  sendMail(c.email, `Nueva reserva web: ${f}, ${b.hora}`, `Hay una nueva solicitud de cita desde la web para el ${f} a las ${b.hora}.\nÁbrela en el panel de gestión para ver los datos y confirmarla.`, 'clinica');
  return [201, { ok: true, id, fecha: b.fecha, hora: b.hora, email: mail }];
}

// --- API de administración (app de gestión; token por clínica) ---
const rowCita = (r) => ({ id: r.id, p: r.p, t: r.t, d: r.d, h: r.h, n: r.n, ok: r.ok, mo: r.mo, src: r.src, cr: r.created });
function state(db, c) {
  return {
    clinica: { slug: c.slug, nombre: c.name, email: c.email, motivos: c.motivos, retention_days: c.retention_days, max_days: c.max_days, min_notice_min: c.min_notice_min },
    cfg: c.cfg,
    pac: db.prepare('SELECT id,n,t,m,e,src FROM patients WHERE slug=? ORDER BY n').all(c.slug).map((r) => ({ ...r })),
    trat: db.prepare('SELECT id,n,m,p FROM treatments WHERE slug=? ORDER BY rowid').all(c.slug).map((r) => ({ ...r })),
    cit: db.prepare("SELECT * FROM citas WHERE slug=? AND ok!='k' ORDER BY d,h").all(c.slug).map(rowCita),
  };
}
function putPaciente(db, c, id, b) {
  const n = txt(b.n, 120, 1), t = txt(b.t, 30), m = txt(b.m, 120), e = txt(b.e, 1000);
  if (!n) bad('n', 'Falta el nombre.'); if (t === null || e === null) bad('campo', 'Teléfono o notas demasiado largos.');
  if (m === null || (m && !reEmail.test(m))) bad('m', 'Email no válido.');
  const tel = t.replace(/[\s.-]/g, '');
  db.prepare(`INSERT INTO patients(slug,id,n,t,m,e,created) VALUES(?,?,?,?,?,?,?)
    ON CONFLICT(slug,id) DO UPDATE SET n=excluded.n,t=excluded.t,m=excluded.m,e=excluded.e`).run(c.slug, id, n, tel, m, e, now());
  return { id, n, t: tel, m, e };
}
function putTratamiento(db, c, id, b) {
  const n = txt(b.n, 120, 1), m = Math.round(+b.m), p = txt(b.p == null ? '' : String(b.p), 20);
  if (!n || !(m >= 5 && m <= 600) || p === null) bad('trat', 'Revisa nombre, duración (5-600 min) y precio.');
  db.prepare(`INSERT INTO treatments(slug,id,n,m,p) VALUES(?,?,?,?,?) ON CONFLICT(slug,id) DO UPDATE SET n=excluded.n,m=excluded.m,p=excluded.p`).run(c.slug, id, n, m, p);
  return { id, n, m, p };
}
function putCita(db, c, id, b) {
  if (!reId.test(b.p || '') || !db.prepare('SELECT 1 FROM patients WHERE slug=? AND id=?').get(c.slug, b.p)) bad('p', 'Paciente no encontrado.');
  if (!validDate(b.d)) bad('d', 'Fecha no válida.');
  if (typeof b.h !== 'string' || !reTime.test(b.h)) bad('h', 'Hora no válida.');
  const ok = b.ok == null ? '' : b.ok; if (!['', 'w', 'c', 'x', 'n'].includes(ok)) bad('ok', 'Estado no válido.');
  const n = txt(b.n, 500), t = b.t || '';
  if (typeof t !== 'string' || (t && !reId.test(t))) bad('t', 'Tratamiento no válido.');
  if (n === null) bad('n', 'Notas demasiado largas.');
  const tr = t ? db.prepare('SELECT m FROM treatments WHERE slug=? AND id=?').get(c.slug, t) : null;
  if (t && !tr) bad('t', 'Tratamiento no encontrado.');
  const dur = tr ? tr.m : +c.cfg.paso || 30, ts = now();
  const old = db.prepare('SELECT mo FROM citas WHERE slug=? AND id=?').get(c.slug, id);
  const mo = b.mo === undefined ? (old ? old.mo : '') : txt(b.mo, 60);
  if (mo === null) bad('mo', 'Motivo no válido.');
  try {
    db.prepare(`INSERT INTO citas(slug,id,p,t,d,h,dur,n,mo,ok,src,created,updated) VALUES(?,?,?,?,?,?,?,?,?,?,'app',?,?)
      ON CONFLICT(slug,id) DO UPDATE SET p=excluded.p,t=excluded.t,d=excluded.d,h=excluded.h,dur=excluded.dur,n=excluded.n,mo=excluded.mo,ok=excluded.ok,updated=excluded.updated`)
      .run(c.slug, id, b.p, t, b.d, b.h, dur, n, mo, ok, ts, ts);
  } catch (e) {
    if (/UNIQUE/.test(e.message)) throw new HttpError(409, 'ocupado', 'Ya hay otra cita a esa misma hora.');
    throw e;
  }
  return rowCita(db.prepare('SELECT * FROM citas WHERE slug=? AND id=?').get(c.slug, id));
}
function putHorario(db, c, b) {
  const g = {};
  for (const k of ['m1', 'm2', 'a1', 'a2']) { const v = b[k] || ''; if (v && !reTime.test(v)) bad(k, 'Hora no válida.'); g[k] = v; }
  if ((g.m1 && g.m2 && g.m1 >= g.m2) || (g.a1 && g.a2 && g.a1 >= g.a2)) bad('horas', '«Hasta» debe ser después de «desde».');
  g.paso = +b.paso; if (!PASOS.includes(g.paso)) bad('paso', 'Paso no válido.');
  if (!Array.isArray(b.dias) || b.dias.some((x) => !Number.isInteger(x) || x < 0 || x > 6)) bad('dias', 'Días no válidos.');
  g.dias = [...new Set(b.dias)].sort();
  db.prepare('UPDATE clinics SET cfg=? WHERE slug=?').run(JSON.stringify(g), c.slug);
  return g;
}
function putAjustes(db, c, b) {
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
  db.prepare('UPDATE clinics SET retention_days=?,max_days=?,min_notice_min=?,motivos=?,email=? WHERE slug=?').run(r, x, mn, JSON.stringify(mot), email, c.slug);
  return { retention_days: r, max_days: x, min_notice_min: mn, motivos: mot, email };
}

const ROUTES = [
  ['GET', /^\/api\/([^/]+)\/config$/, 'pub', (db, c) => [200, pubConfig(db, c)]],
  ['GET', /^\/api\/([^/]+)\/slots$/, 'pub', (db, c, m, q) => [200, { fecha: q.get('date'), ...slotsFor(db, c, q.get('date')) }]],
  ['POST', /^\/api\/([^/]+)\/citas$/, 'pub', async (db, c, m, q, b) => pubCita(db, c, b)],
  ['GET', /^\/api\/([^/]+)\/admin\/state$/, 'adm', (db, c) => [200, state(db, c)]],
  ['GET', /^\/api\/([^/]+)\/admin\/citas$/, 'adm', (db, c, m, q) => {
    const desde = q.get('desde') || '0000-01-01', hasta = q.get('hasta') || '9999-12-31';
    return [200, db.prepare("SELECT * FROM citas WHERE slug=? AND ok!='k' AND d BETWEEN ? AND ? ORDER BY d,h").all(c.slug, desde, hasta).map(rowCita)];
  }],
  ['POST', /^\/api\/([^/]+)\/admin\/citas$/, 'adm', (db, c, m, q, b) => [201, putCita(db, c, newId(), b)]],
  ['PUT', /^\/api\/([^/]+)\/admin\/citas\/([^/]+)$/, 'adm', (db, c, m, q, b) => [200, putCita(db, c, m[2], b)]],
  ['DELETE', /^\/api\/([^/]+)\/admin\/citas\/([^/]+)$/, 'adm', (db, c, m) => {
    db.prepare("UPDATE citas SET ok='k',updated=? WHERE slug=? AND id=?").run(now(), c.slug, m[2]); return [200, { cancelada: true }];
  }],
  ['PUT', /^\/api\/([^/]+)\/admin\/pacientes\/([^/]+)$/, 'adm', (db, c, m, q, b) => [200, putPaciente(db, c, m[2], b)]],
  ['DELETE', /^\/api\/([^/]+)\/admin\/pacientes\/([^/]+)$/, 'adm', (db, c, m) => {
    const n = Number(db.prepare('DELETE FROM citas WHERE slug=? AND p=?').run(c.slug, m[2]).changes);
    const r = db.prepare('DELETE FROM patients WHERE slug=? AND id=?').run(c.slug, m[2]);
    log('paciente_borrado', { slug: c.slug }); return [200, { borrado: !!r.changes, citas: n }];
  }],
  ['GET', /^\/api\/([^/]+)\/admin\/pacientes\/([^/]+)\/export$/, 'adm', (db, c, m) => {
    const p = db.prepare('SELECT id,n,t,m,e,src,created FROM patients WHERE slug=? AND id=?').get(c.slug, m[2]);
    if (!p) throw new HttpError(404, 'no', 'Paciente no encontrado.');
    const citas = db.prepare('SELECT id,d,h,t,mo,n,ok,src,consent,created,updated FROM citas WHERE slug=? AND p=? ORDER BY d,h').all(c.slug, m[2]).map((r) => ({ ...r }));
    log('paciente_exportado', { slug: c.slug });
    return [200, { responsable: c.name, exportado: now(), paciente: { ...p }, citas }, { 'Content-Disposition': `attachment; filename="datos-paciente-${m[2]}.json"` }];
  }],
  ['PUT', /^\/api\/([^/]+)\/admin\/tratamientos\/([^/]+)$/, 'adm', (db, c, m, q, b) => [200, putTratamiento(db, c, m[2], b)]],
  ['DELETE', /^\/api\/([^/]+)\/admin\/tratamientos\/([^/]+)$/, 'adm', (db, c, m) => [200, { borrado: !!db.prepare('DELETE FROM treatments WHERE slug=? AND id=?').run(c.slug, m[2]).changes }]],
  ['PUT', /^\/api\/([^/]+)\/admin\/horario$/, 'adm', (db, c, m, q, b) => [200, putHorario(db, c, b)]],
  ['PUT', /^\/api\/([^/]+)\/admin\/ajustes$/, 'adm', (db, c, m, q, b) => [200, putAjustes(db, c, b)]],
];

function makeHandler(db) {
  return async (req, res) => {
    const t0 = Date.now(); let st = 500, slug, cors = {};
    const u = new URL(req.url, 'http://x');
    const done = (s, body, extra) => { st = s; send(res, s, body, extra); };
    try {
      if (u.pathname === '/health') return done(200, { ok: true });
      if (CONF.requireHttps) {
        const https = CONF.trustProxy ? String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https' : !!req.socket.encrypted;
        if (!https) return done(403, { error: 'https', mensaje: 'HTTPS obligatorio.' });
      }
      const seg = u.pathname.match(/^\/api\/([^/]+)\/(admin\/)?/);
      if (!seg) return done(404, { error: 'ruta', mensaje: 'No existe.' });
      slug = seg[1]; const isAdm = !!seg[2];
      const c = reSlug.test(slug) ? getClinic(db, slug) : null;
      if (!c) return done(404, { error: 'clinica', mensaje: 'Clínica no encontrada.' });
      const origin = req.headers.origin;
      cors = isAdm
        ? { 'Access-Control-Allow-Origin': '*' } // token en cabecera, sin cookies: el origen no da acceso por sí solo
        : origin && c.origins.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : { Vary: 'Origin' };
      if (req.method === 'OPTIONS') {
        if (!isAdm && !cors['Access-Control-Allow-Origin']) return done(403, { error: 'origen', mensaje: 'Origen no permitido.' }, cors);
        return done(204, undefined, { ...cors, 'Access-Control-Allow-Methods': isAdm ? 'GET,POST,PUT,DELETE' : 'GET,POST',
          'Access-Control-Allow-Headers': isAdm ? 'Authorization,Content-Type' : 'Content-Type', 'Access-Control-Max-Age': '600' });
      }
      const route = ROUTES.find(([m, re]) => m === req.method && re.test(u.pathname));
      if (!route) return done(404, { error: 'ruta', mensaje: 'No existe.' }, cors);
      const rid = u.pathname.match(route[1])[2]; // identificador en la ruta: solo caracteres seguros
      if (rid !== undefined && !reId.test(rid)) return done(400, { error: 'id', mensaje: 'Identificador no válido.' }, cors);
      const ip = clientIp(req);
      if (isAdm) {
        const tk = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
        const a = Buffer.from(hashToken(tk), 'hex'), b = Buffer.from(c.token_hash, 'hex');
        const blocked = (buckets.get('auth:' + ip) || { n: 0 }).n >= CONF.authMax && Date.now() < buckets.get('auth:' + ip).reset;
        if (blocked) return done(429, { error: 'limite', mensaje: 'Demasiados intentos. Espera unos minutos.' }, cors);
        if (!tk || !crypto.timingSafeEqual(a, b)) { hit('auth:' + ip, CONF.authMax, 15 * 60e3); return done(401, { error: 'token', mensaje: 'Token incorrecto.' }, cors); }
      } else {
        if (req.method === 'POST' && !cors['Access-Control-Allow-Origin']) return done(403, { error: 'origen', mensaje: 'Origen no permitido.' }, cors);
        const wait = req.method === 'POST' ? hit('post:' + ip, CONF.postMax, CONF.postWin) : hit('get:' + ip, CONF.getMax, 60e3);
        if (wait) return done(429, { error: 'limite', mensaje: 'Demasiados intentos. Espera unos minutos o llama a la clínica.' }, { ...cors, 'Retry-After': String(wait) });
      }
      const body = ['POST', 'PUT'].includes(req.method) ? await readJson(req, isAdm ? 16e3 : 2e3) : null;
      const [s, out, extra] = await route[3](db, c, u.pathname.match(route[1]), u.searchParams, body);
      done(s, out, { ...cors, ...(extra || {}) });
    } catch (e) {
      if (e instanceof HttpError) done(e.status, { error: e.code, mensaje: e.message }, cors);
      else { log('error', { error: e.name, msg: String(e.message).slice(0, 120) }); done(500, { error: 'interno', mensaje: 'Error interno.' }, cors); }
    } finally {
      log('req', { m: req.method, ruta: u.pathname.replace(/\/(citas|pacientes|tratamientos)\/[^/]+/, '/$1/:id'), slug, status: st, ms: Date.now() - t0 });
    }
  };
}

function start() {
  const db = openDb();
  const srv = http.createServer(makeHandler(db));
  srv.requestTimeout = 15e3; srv.headersTimeout = 10e3;
  srv.listen(CONF.port, CONF.host, () => log('arranque', { port: CONF.port, email: CONF.resendKey ? 'resend' : 'solo-log', https: CONF.requireHttps }));
  purge(db); setInterval(() => purge(db), 12 * 3600e3).unref();
  const stop = () => srv.close(() => { db.close(); process.exit(0); });
  process.on('SIGTERM', stop); process.on('SIGINT', stop);
  return srv;
}

module.exports = { openDb, createClinic, rotateToken, setOrigins, purge, getClinic, MOTIVOS, CONF };
if (require.main === module) start();
