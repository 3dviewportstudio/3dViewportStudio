// Prueba end-to-end de la versión automática, todo en local (no llama a servicios externos ni envía emails).
// node backend/test/e2e.js [dir_capturas]   (por defecto backend/docs/capturas)
// Arranca: servidor de citas (puerto libre + BD temporal), un servidor estático para la web y la app,
// y recorre con Playwright (1440 y 390): reservar, hueco ocupado, doble reserva, sin consentimiento,
// honeypot, sin conexión, app conectada (reserva web pendiente, aviso de nueva, confirmar), RGPD, borrado
// automático y límite de peticiones. Falla si hay errores de consola o desbordes.
'use strict';
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('node:child_process');
const http = require('node:http'), net = require('node:net'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');

const SK = path.resolve(__dirname, '..', '..');           // carpeta de la skill
const BK = path.join(SK, 'backend');
const SHOTS = path.resolve(process.argv[2] || path.join(BK, 'docs', 'capturas'));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'citas-e2e-'));
const SLUG = 'centre-dental-la-serreta';
const fails = [], errs = [], shots = [];
const ok = (c, m) => { if (!c) { fails.push(m); console.log('  FALLO:', m); } else console.log('  ok:', m); };
const freePort = () => new Promise((r) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const addD = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const NODE_ENV = { ...process.env, NODE_OPTIONS: '--disable-warning=ExperimentalWarning', DB_PATH: path.join(TMP, 'citas.db'), RESEND_API_KEY: '', MAIL_FROM: '', N8N_WEBHOOK_URL: '', N8N_HMAC_SECRET: '' };
// E2E_IMPL=netlify: prueba la versión Netlify Functions + Postgres (backend-netlify/) con el MISMO recorrido.
// Necesita DATABASE_URL de una base vacía con el esquema aplicado (lo hace backend-netlify/test/run-tests.sh).
const NETLIFY = process.env.E2E_IMPL === 'netlify', BN = path.join(SK, 'backend-netlify');
const CLI = NETLIFY ? path.join(BN, 'cli.mjs') : path.join(BK, 'cli.js'), SERVER = NETLIFY ? path.join(BN, 'dev-server.mjs') : path.join(BK, 'server.js');

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const [apiPort, webPort] = [await freePort(), await freePort()];
  const API = `http://127.0.0.1:${apiPort}`, WEB = `http://127.0.0.1:${webPort}`;
  // 1) web + app con api_url (plantilla forzada: no toca clinics/_asignadas.json)
  const c = JSON.parse(fs.readFileSync(path.join(SK, 'clinics', SLUG + '.json'), 'utf8'));
  Object.assign(c, { api_url: API, api_retention_days: 365, template: 'equilibrium/bl' });
  const cj = path.join(TMP, SLUG + '.json'); fs.writeFileSync(cj, JSON.stringify(c));
  const out = path.join(TMP, 'out');
  execFileSync('python3', [path.join(SK, 'build.py'), cj, out], { cwd: SK });
  execFileSync('python3', [path.join(SK, 'build_app.py'), cj, out], { cwd: SK });
  const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  ok(html.includes('Pedir esta cita') && html.includes('encargado del tratamiento') && !/\{\{\w+\}\}/.test(html), 'web generada en modo API con texto legal ampliado');
  // 2) servidor estático (web y app) y servidor de citas
  const stat = http.createServer((q, s) => { const f = q.url.startsWith('/gestion') ? 'gestion.html' : 'index.html';
    s.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); s.end(fs.readFileSync(path.join(out, f))); }).listen(webPort, '127.0.0.1');
  const tokOut = execFileSync('node', [CLI, 'add-clinic', SLUG, '--name', c.name, '--email', 'clinica@example.test', '--origin', WEB, '--allow-http', '--type', 'dentista'], { env: NODE_ENV }).toString();
  const TOKEN = tokOut.match(/^ {2}(\S{40,})$/m)[1];
  const logs = [];
  const srv = spawn('node', [SERVER], { env: { ...NODE_ENV, PORT: String(apiPort), HOST: '127.0.0.1', RATE_POST_MAX: '12' } });
  srv.stdout.on('data', (d) => logs.push(d.toString())); srv.stderr.on('data', (d) => logs.push(d.toString()));
  for (let i = 0; i < 50; i++) { try { await fetch(API + '/health'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const adm = async (m, p, b) => { const r = await fetch(`${API}/api/${SLUG}/admin${p}`, { method: m, headers: { Authorization: 'Bearer ' + TOKEN, ...(b ? { 'Content-Type': 'application/json' } : {}) }, body: b ? JSON.stringify(b) : undefined }); return [r.status, await r.json()]; };
  const pub = async (b) => { const r = await fetch(`${API}/api/${SLUG}/citas`, { method: 'POST', headers: { Origin: WEB, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); return [r.status, await r.json()]; };
  ok((await adm('PUT', '/horario', { m1: '09:00', m2: '14:00', a1: '16:00', a2: '20:00', paso: 30, dias: [0, 1, 2, 3, 4, 5, 6] }))[0] === 200, 'horario guardado por la API de administración');
  const HOY = (await (await fetch(`${API}/api/${SLUG}/config`)).json()).hoy, D1 = addD(HOY, 1), D2 = addD(HOY, 2), D3 = addD(HOY, 3);
  const base = { nombre: 'Prueba Api', telefono: '600 111 222', motivo: 'Revisión', consentimiento: true };

  const br = await chromium.launch();
  const page = async (vp, tag) => {
    const ctx = await br.newContext({ viewport: vp, locale: 'es-ES', timezoneId: 'Europe/Madrid', reducedMotion: 'reduce' });
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => errs.push(`${tag} ${e.message}`));
    p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !/fonts\.g|net::ERR_FAILED|status of (400|409|429)/.test(t)) errs.push(`${tag} ${t}`); });
    p.on('dialog', (d) => d.accept());
    p.shot = async (n) => { await p.waitForTimeout(300); const f = path.join(SHOTS, n + '.png'); await p.screenshot({ path: f }); shots.push(f); };
    p.ovf = async (w) => ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${tag}: sin desborde (${w})`);
    return [ctx, p];
  };
  const openCita = async (p) => { await p.locator('.btns [data-cita]').click(); await p.waitForSelector('#days button[data-d]'); };
  const pickDaySlot = async (p, d, h) => { await p.click(`#days button[data-d="${d}"]`); await p.waitForSelector(`#slots button[data-h="${h}"]`); await p.click(`#slots button[data-h="${h}"]`); };
  const fill = async (p, nombre, tel, email) => { await p.fill('#n', nombre); await p.fill('#t', tel); await p.fill('#em', email || ''); };

  // ---------- WEB escritorio ----------
  console.log('Web 1440');
  let [ctx, p] = await page({ width: 1440, height: 900 }, 'web-d');
  await p.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
  await openCita(p); await p.click(`#days button[data-d="${D1}"]`); await p.waitForSelector('#slots button[data-h="10:00"]');
  await p.shot('web-1440-1-huecos'); await p.ovf('diálogo con huecos');
  await p.click('#slots button[data-h="10:00"]'); await fill(p, 'Ana Prueba', '600 123 456', 'ana@example.test'); await p.selectOption('#motivo', 'Limpieza');
  await p.check('#ok'); await p.click('#send'); await p.waitForSelector('#out.show');
  ok(/Solicitud enviada/.test(await p.textContent('#msg')), 'reserva desde la web confirmada en pantalla');
  await p.shot('web-1440-2-confirmada');
  let st = (await adm('GET', '/state'))[1];
  let cita = st.cit.find((x) => x.d === D1 && x.h === '10:00');
  ok(cita && cita.ok === 'w' && cita.mo === 'Limpieza' && cita.src === 'web', 'la cita queda en el servidor como «Pendiente (web)»');
  ok(st.pac.some((x) => x.n === 'Ana Prueba' && x.t === '600123456' && x.m === 'ana@example.test'), 'paciente creado con teléfono y email');
  // hueco ocupado
  await p.click('#out [data-close]'); await openCita(p); await p.click(`#days button[data-d="${D1}"]`); await p.waitForSelector('#slots button[data-h="10:30"]');
  ok(!(await p.$('#slots button[data-h="10:00"]')), 'el hueco reservado ya no aparece');
  await p.shot('web-1440-3-hueco-ocupado');
  // consentimiento ausente (cliente y servidor)
  await p.click('#slots button[data-h="11:00"]'); await fill(p, 'Luis Prueba', '600 765 432'); await p.click('#send');
  ok(/privacidad/.test(await p.textContent('#ferr')), 'sin casilla de consentimiento no se envía (aviso en pantalla)');
  await p.shot('web-1440-4-sin-consentimiento');
  let [s2, j2] = await pub({ ...base, fecha: D1, hora: '11:30', consentimiento: false });
  ok(s2 === 400 && j2.error === 'consentimiento', 'API rechaza sin consentimiento (400)');
  [s2] = await pub({ ...base, fecha: D1, hora: '11:30', consentimiento: true, diagnostico: 'x' });
  ok(s2 === 400, 'API rechaza campos no permitidos (sin datos de salud libres)');
  [s2] = await pub({ ...base, fecha: D1, hora: '11:30', motivo: 'Me duele la muela del juicio' });
  ok(s2 === 400, 'API solo acepta motivos de la lista');
  // doble reserva: otro paciente coge el 11:00 mientras el formulario está abierto
  [s2] = await pub({ ...base, nombre: 'Otra Persona', telefono: '611000111', fecha: D1, hora: '11:00' });
  ok(s2 === 201, 'otra persona reserva las 11:00 mientras tanto');
  await p.check('#ok'); await p.click('#send'); await p.waitForFunction(() => /acaba de ocupar/.test(document.querySelector('#ferr').textContent)).catch(async (e) => { console.log('ferr=', await p.textContent('#ferr'), await p.isVisible('#out')); throw e; });
  await p.waitForFunction(() => !document.querySelector('#slots button[data-h="11:00"]') && document.querySelector('#slots button[data-h="11:30"]'));
  ok(true, 'doble reserva: aviso «se acaba de ocupar» y huecos recargados');
  await p.shot('web-1440-5-doble-reserva');
  [s2] = await pub({ ...base, nombre: 'Otra Mas', telefono: '622000111', fecha: D1, hora: '11:00' });
  ok(s2 === 409, 'API: segunda reserva del mismo hueco = 409');
  // honeypot
  [s2, j2] = await pub({ ...base, nombre: 'Bot Spam', telefono: '633000111', fecha: D1, hora: '12:00', website: 'http://spam.example' });
  st = (await adm('GET', '/state'))[1];
  ok(s2 === 201 && !st.cit.some((x) => x.d === D1 && x.h === '12:00') && !st.pac.some((x) => x.n === 'Bot Spam'), 'honeypot: responde normal pero no guarda nada');
  // origen no permitido
  s2 = (await fetch(`${API}/api/${SLUG}/citas`, { method: 'POST', headers: { Origin: 'https://otra-web.example', 'Content-Type': 'application/json' }, body: JSON.stringify({ ...base, fecha: D1, hora: '12:30' }) })).status;
  ok(s2 === 403, 'CORS/origen: otra web no puede reservar (403)');
  // sin conexión al enviar
  await p.click('#slots button[data-h="11:30"]');
  await ctx.route(API + '/**', (r) => r.abort());
  await p.click('#send'); await p.waitForFunction(() => /No hay conexión/.test(document.querySelector('#ferr').textContent));
  ok(/no se ha enviado/.test(await p.textContent('#ferr')), 'sin conexión: avisa de que la cita no se ha enviado');
  await p.shot('web-1440-6-sin-conexion'); await p.ovf('errores');
  await ctx.unroute(API + '/**');
  // texto legal ampliado abierto desde la casilla
  await p.click('#f .chk [data-legal]'); await p.waitForSelector('#legal[open]');
  const lg = await p.textContent('#legal');
  ok(/Responsable:/.test(lg) && /Finalidad:/.test(lg) && /Base jurídica:/.test(lg) && /encargado del tratamiento/.test(lg) && /Conservación:/.test(lg) && /aepd\.es/.test(lg), 'privacidad: responsable, finalidad, base, destinatarios, conservación y derechos');
  await p.evaluate(() => document.querySelector('#legal h4:nth-of-type(2)').scrollIntoView());
  await p.shot('web-1440-7-privacidad');
  await ctx.close();

  // ---------- WEB móvil ----------
  console.log('Web 390');
  [ctx, p] = await page({ width: 390, height: 844 }, 'web-m');
  await p.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
  await openCita(p); await p.click(`#days button[data-d="${D2}"]`); await p.waitForSelector('#slots button[data-h="09:30"]');
  await p.shot('web-390-1-huecos'); await p.ovf('móvil diálogo');
  await pickDaySlot(p, D2, '09:30'); await fill(p, 'Marta Prueba', '644 555 666'); await p.check('#ok');
  await p.evaluate(() => document.querySelector('#send').scrollIntoView({ block: 'center' })); await p.shot('web-390-2-formulario');
  await p.click('#send'); await p.waitForSelector('#out.show'); await p.shot('web-390-3-confirmada'); await p.ovf('móvil confirmada');
  st = (await adm('GET', '/state'))[1];
  ok(st.cit.some((x) => x.d === D2 && x.h === '09:30' && x.ok === 'w'), 'reserva desde móvil guardada');
  await p.setViewportSize({ width: 320, height: 640 }); await p.click('#out [data-close]'); await openCita(p); await p.ovf('320 px');
  await ctx.close();

  // ---------- APP de gestión ----------
  console.log('App 1440');
  [ctx, p] = await page({ width: 1440, height: 900 }, 'app-d');
  await p.goto(WEB + '/gestion.html', { waitUntil: 'domcontentloaded' });
  ok(/No introduzcas datos reales/.test(await p.textContent('#dwarn')), 'modo local: mantiene el aviso de no meter datos reales');
  await p.click('nav button[data-t=datos]'); await p.fill('#su', API); await p.fill('#stk', TOKEN); await p.click('#sconn');
  await p.waitForFunction(() => /Conectado a/.test(document.querySelector('#srvst').textContent));
  ok(/Conectado al servidor/.test(await p.textContent('#dwarn')), 'conectada: el aviso cambia a «Conectado al servidor»');
  ok(await p.evaluate(() => Object.keys(localStorage).every((k) => k.endsWith(':servidor'))), 'conectada: no guarda pacientes ni citas en el navegador');
  await p.shot('app-1440-1-conectar'); await p.ovf('ajustes');
  await p.click('nav button[data-t=agenda]'); await p.fill('#fday', D1); await p.dispatchEvent('#fday', 'change');
  await p.waitForSelector('#lag .tag.w');
  ok((await p.textContent('#lag')).includes('Ana Prueba') && (await p.textContent('#lag')).includes('Pendiente (web)'), 'la reserva web aparece como «Pendiente (web)»');
  await p.shot('app-1440-2-agenda-web');
  // nueva reserva mientras la app está abierta → aviso (sondeo; aquí se fuerza con pollNow en vez de esperar 60 s)
  [s2] = await pub({ ...base, nombre: 'Nuevo Paciente', telefono: '655777888', fecha: D3, hora: '16:00' });
  ok(s2 === 201, 'entra una reserva nueva desde la web');
  await p.evaluate(() => pollNow()); await p.waitForSelector('#webnew.on');
  ok(/Nueva reserva web: Nuevo Paciente/.test(await p.textContent('#webnew')), 'la app avisa de la reserva nueva');
  await p.shot('app-1440-3-aviso-nueva');
  await p.click('#webver'); await p.waitForSelector('#lag [data-st]');
  await p.click('#lag [data-st]'); await p.waitForFunction(() => document.querySelector('#lag .tag').textContent === 'Confirmada');
  await p.waitForTimeout(500);
  st = (await adm('GET', '/state'))[1];
  ok(st.cit.find((x) => x.d === D3 && x.h === '16:00').ok === 'c', 'confirmar en la app guarda «Confirmada» en el servidor');
  await p.shot('app-1440-4-confirmada'); await p.ovf('agenda');
  // crear paciente desde la app → servidor
  await p.click('nav button[data-t=pac]'); await p.click('#newp'); await p.fill('#pn', 'Creado Desde App'); await p.fill('#pt', '600 999 000'); await p.click('#fp button[value=ok]');
  await p.waitForTimeout(500); st = (await adm('GET', '/state'))[1];
  ok(st.pac.some((x) => x.n === 'Creado Desde App'), 'paciente creado en la app se guarda en el servidor');
  ok(st.trat.length === c.services.length, 'tratamientos iniciales subidos al servidor al conectar');
  await ctx.close();
  console.log('App 390');
  [ctx, p] = await page({ width: 390, height: 844 }, 'app-m');
  await p.goto(WEB + '/gestion.html', { waitUntil: 'domcontentloaded' });
  await p.click('nav button[data-t=datos]'); await p.fill('#su', API); await p.fill('#stk', TOKEN); await p.click('#sconn');
  await p.waitForFunction(() => /Conectado a/.test(document.querySelector('#srvst').textContent));
  await p.click('nav button[data-t=agenda]'); await p.fill('#fday', D1); await p.dispatchEvent('#fday', 'change'); await p.waitForSelector('#lag .tag.w');
  await p.shot('app-390-1-agenda-web'); await p.ovf('móvil agenda');
  await p.click('nav button[data-t=hoy]'); await p.shot('app-390-2-hoy'); await p.ovf('móvil hoy');
  await ctx.close();

  // ---------- RGPD, borrado automático, token ----------
  console.log('RGPD y mantenimiento');
  const ana = st.pac.find((x) => x.n === 'Ana Prueba');
  const [se, ex] = await adm('GET', `/pacientes/${ana.id}/export`);
  ok(se === 200 && ex.paciente.m === 'ana@example.test' && ex.citas.length === 1 && ex.citas[0].consent, 'exportar datos de un paciente (con registro del consentimiento)');
  await adm('DELETE', `/pacientes/${ana.id}`); st = (await adm('GET', '/state'))[1];
  ok(!st.pac.some((x) => x.id === ana.id) && !st.cit.some((x) => x.p === ana.id), 'borrar paciente elimina también sus citas');
  const vieja = addD(HOY, -800);
  const otro = st.pac[0];
  ok((await adm('PUT', '/citas/vieja1', { p: otro.id, d: vieja, h: '10:00' }))[0] === 200, 'cita antigua creada para probar el borrado');
  execFileSync('node', [CLI, 'purge'], { env: NODE_ENV });
  st = (await adm('GET', '/state'))[1];
  ok(!st.cit.some((x) => x.id === 'vieja1'), 'borrado automático de citas antiguas (365 días)');
  ok((await fetch(`${API}/api/${SLUG}/admin/state`, { headers: { Authorization: 'Bearer malo' } })).status === 401, 'token incorrecto = 401');
  let th;
  if (NETLIFY) th = execFileSync('node', [CLI, 'token-hash', SLUG], { env: NODE_ENV }).toString().trim();
  else { const db = new (require('node:sqlite').DatabaseSync)(NODE_ENV.DB_PATH); th = db.prepare('SELECT token_hash FROM clinics').get().token_hash; db.close(); }
  ok(!th.includes(TOKEN) && th.length === 64, 'el token se guarda hasheado (sha-256), no en claro');

  // ---------- límite de peticiones (al final: bloquea la IP local) ----------
  console.log('Límite de peticiones');
  let n = 0, s429 = 0;
  for (; n < 20 && !s429; n++) { const [s] = await pub({ ...base, fecha: D1, hora: '13:00', consentimiento: false }); if (s === 429) s429 = 1; }
  ok(s429 === 1, `límite por IP: 429 tras varias peticiones seguidas (${n})`);
  [ctx, p] = await page({ width: 390, height: 844 }, 'web-m2');
  await p.goto(WEB + '/', { waitUntil: 'domcontentloaded' }); await openCita(p);
  await pickDaySlot(p, D2, '17:00'); await fill(p, 'Pepe Prueba', '600 222 333'); await p.check('#ok'); await p.click('#send');
  await p.waitForFunction(() => /demasiados intentos/i.test(document.querySelector('#ferr').textContent));
  ok(true, 'la web explica el límite y ofrece llamar');
  await p.evaluate(() => document.querySelector('#ferr').scrollIntoView({ block: 'center' })); await p.shot('web-390-4-limite');
  await ctx.close();
  await br.close();

  // ---------- logs sin datos personales y sin emails reales ----------
  const L = logs.join('');
  ok(/email_omitido/.test(L) && !/email_enviado/.test(L), 'sin RESEND_API_KEY: emails solo se registran, no se envían');
  ok(!/Ana|Prueba|600123456|600 123 456|example\.test|127\.0\.0\.1/.test(L.replace(/"ev":"arranque".*\n/, '')), 'logs sin nombres, teléfonos, emails ni IP');
  const bk = path.join(TMP, NETLIFY ? 'copia.json' : 'copia.db'); execFileSync('node', [CLI, 'backup', bk], { env: NODE_ENV });
  ok((NETLIFY ? JSON.parse(fs.readFileSync(bk, 'utf8')).citas.length : new (require('node:sqlite').DatabaseSync)(bk).prepare('SELECT count(*) n FROM citas').get().n) > 0, 'copia de seguridad con «cli backup»');
  srv.kill(); stat.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  try { // PNG pequeños (si hay Python + Pillow)
    execFileSync('python3', ['-c', "import sys\nfrom PIL import Image\nfor f in sys.argv[1:]:\n Image.open(f).convert('RGB').quantize(colors=96,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).save(f,optimize=True)", ...shots]);
  } catch { console.log('(sin Pillow: capturas sin comprimir)'); }
  console.log('\ncapturas:', shots.map((f) => path.relative(process.cwd(), f)).join('\n  '));
  console.log('errores de consola', errs, 'fallos', fails);
  process.exit(errs.length || fails.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
