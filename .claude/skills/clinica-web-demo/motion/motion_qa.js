// QA visual y funcional de gestion-motion.html (además de app_qa.js, que debe pasar igual).
// node motion/motion_qa.js <clinics/slug.json> <dir_salida>
// Genera la app motion, captura cada sección (1440 y 390), fotogramas intermedios de las transiciones,
// diálogo, alta/borrado de cita, tooltips (ratón y teclado), validación inline, reduced-motion (sin transform/blur),
// conexión real con el servidor local (backend/server.js, BD temporal, sin servicios externos) y una hoja de capturas.
'use strict';
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), net = require('node:net'), http = require('node:http');
const SK = path.resolve(__dirname, '..'), BK = path.join(SK, 'backend');
const [cjson, outArg] = process.argv.slice(2);
const OUT = path.resolve(outArg || 'out/motion-qa'), SH = path.join(OUT, 'capturas');
fs.mkdirSync(SH, { recursive: true });
const fails = [], errs = [], frames = [];
const ok = (c, m) => { if (!c) { fails.push(m); console.log('  FALLO:', m) } else console.log('  ok:', m) };
const freePort = () => new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)) }) });

(async () => {
  const c = JSON.parse(fs.readFileSync(cjson, 'utf8'));
  execFileSync('python3', [path.join(SK, 'build_app.py'), cjson, OUT, '--motion'], { cwd: SK });
  const FILE = path.join(OUT, 'gestion-motion.html');
  const html = fs.readFileSync(FILE, 'utf8');
  ok(!/\{\{[A-Z_]+\}\}/.test(html) && !/<script[^>]+src=/.test(html) && !/cdn|unpkg|jsdelivr/.test(html), 'HTML único sin placeholders ni scripts externos');
  const br = await chromium.launch();
  const mk = async (vp, tag, rm) => {
    const ctx = await br.newContext({ viewport: vp, locale: 'es-ES', reducedMotion: rm ? 'reduce' : 'no-preference', acceptDownloads: true });
    const p = await ctx.newPage(); p.setDefaultTimeout(6000);
    p.on('pageerror', e => errs.push(`${tag} ${e.message}`));
    p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|status of (400|409|429)/.test(m.text())) errs.push(`${tag} ${m.text()}`) });
    p.on('dialog', d => { errs.push(`${tag} diálogo nativo: ${d.message()}`); d.dismiss() });
    p.yes = async () => { await p.click('#dq button[value=ok]'); await p.waitForFunction(() => !document.querySelector('#dq').open) };
    p.shot = async (n, label) => { const f = `${tag}-${n}.png`; await p.screenshot({ path: path.join(SH, f) }); if (label) frames.push({ f, label, tag }); return f };
    p.ovf = async w => ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${tag}: sin desborde horizontal (${w})`);
    p.tab = t => p.click(`nav button[data-t=${t}]`);
    return [ctx, p];
  };
  // fotogramas: dispara la acción y captura a tiempos reales (se anota el ms de cada captura)
  const film = async (p, name, act, times) => { const t0 = Date.now(); await act(); for (const t of times) { const w = t - (Date.now() - t0); if (w > 0) await p.waitForTimeout(w); await p.shot(`${name}-${t}`, `${name} · ${Date.now() - t0} ms`) } };

  for (const [vp, tag] of [[{ width: 1440, height: 900 }, 'd'], [{ width: 390, height: 844 }, 'm']]) {
    console.log('Vista', tag);
    const [ctx, p] = await mk(vp, tag);
    await film(p, 'carga', () => p.goto('file://' + FILE), [120, 260, 420, 700, 1400]);
    // datos de ejemplo y horario para que las vistas tengan contenido
    await p.tab('datos'); await p.waitForTimeout(900);
    await p.fill('#m1', '09:00'); await p.fill('#m2', '14:00'); await p.fill('#a1', '16:00'); await p.fill('#a2', '20:00');
    for (const i of await p.$$('#dd input')) await i.check(); await p.click('#fh button');
    await p.click('#demo'); await p.yes(); await p.waitForTimeout(300);
    await p.tab('hoy'); await p.waitForTimeout(1300); await p.shot('1-hoy', 'Hoy (reposo)'); await p.ovf('hoy');
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('#k1')).filter === 'none' && document.querySelector('#k1').textContent === String(onDay(hoy).length)), `${tag}: cifras finales correctas y nítidas`);
    // transición Hoy -> Agenda: salida, esqueleto, entrada escalonada
    await film(p, 'trans-agenda', () => p.tab('agenda'), [40, 110, 190, 270, 360, 480, 650, 1000]);
    ok(await p.evaluate(() => document.querySelector('#agenda').classList.contains('on') && document.getElementById('skel').hidden), `${tag}: tras la transición se ve Agenda y el esqueleto se ha ido`);
    await p.shot('2-agenda-dia', 'Agenda día (reposo)'); await p.ovf('agenda día');
    await film(p, 'filtro-semana', () => p.click('.seg [data-v=w]'), [60, 160, 400]);
    await p.waitForTimeout(400); await p.shot('3-agenda-semana', 'Agenda semana'); await p.ovf('semana');
    await p.click('.seg [data-v=d]');
    // diálogo animado + validación inline
    await film(p, 'dialogo', () => p.click('#agenda [data-new]'), [30, 90, 180, 400]);
    await p.fill('#ch', ''); await p.click('#fc button[value=ok]');
    ok(await p.$eval('#dc', d => d.open) && /Falta rellenar: hora/i.test(await p.textContent('#fc p.err')), `${tag}: validación inline (hora vacía) sin cerrar el diálogo`);
    await p.waitForTimeout(200); await p.shot('4-validacion', 'Validación inline');
    await p.fill('#ch', '12:15');
    const n0 = await p.$$eval('#lag .row', r => r.length);
    await film(p, 'crear-cita', () => p.click('#fc button[value=ok]'), [40, 120, 220, 450]);
    ok((await p.$$('#lag .row')).length === n0 + 1 && !(await p.$eval('#dc', d => d.open)), `${tag}: cita creada y diálogo cerrado con animación`);
    // editar
    await p.click('#lag [data-ec]'); await p.waitForTimeout(350); await p.fill('#cn', 'editada motion'); await p.click('#fc button[value=ok]'); await p.waitForTimeout(350);
    ok((await p.textContent('#lag')).includes('editada motion'), `${tag}: editar y guardar cita`);
    // confirmar (chip) y borrar (salida en fantasma)
    await p.click('#lag [data-st]'); await p.waitForTimeout(60); await p.shot('5-chip', 'Cambio de estado (chip)');
    const n1 = await p.$$eval('#lag .row', r => r.length);
    // confirmación propia (no confirm() nativo): Cancelar, Esc y clic fuera no borran; Eliminar borra; Deshacer recupera
    await p.click('#lag [data-del]'); await p.waitForTimeout(450);
    ok(await p.evaluate(() => document.querySelector('#dq').open && document.activeElement.id === 'dqno' && /Eliminar esta cita/.test(dqt.textContent)), `${tag}: papelera abre la confirmación (foco en Cancelar)`);
    await p.shot('confirmar', 'Confirmar eliminar cita');
    await p.click('#dqno'); await p.waitForTimeout(350); ok((await p.$$('#lag .row')).length === n1, `${tag}: Cancelar no borra`);
    await p.click('#lag [data-del]'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(350); ok((await p.$$('#lag .row')).length === n1 && !(await p.$eval('#dq', d => d.open)), `${tag}: Esc no borra`);
    await p.click('#lag [data-del]'); await p.waitForTimeout(300); await p.mouse.click(5, 5); await p.waitForTimeout(350); ok((await p.$$('#lag .row')).length === n1 && !(await p.$eval('#dq', d => d.open)), `${tag}: clic fuera no borra`);
    await p.click('#lag [data-del]'); await p.waitForTimeout(300);
    await film(p, 'borrar', () => p.click('#dq button[value=ok]'), [40, 120, 220, 400]);
    ok((await p.$$('#lag .row')).length === n1 - 1 && (await p.$$('#ghosts .ghost')).length === 0, `${tag}: borrar cita (fantasma retirado)`);
    ok(await p.evaluate(k => JSON.parse(localStorage.getItem(k)).cit.length === S.cit.length, 'gestion:' + c.slug), `${tag}: borrado guardado en localStorage`);
    await p.click('#toast .undo'); await p.waitForTimeout(400); ok((await p.$$('#lag .row')).length === n1, `${tag}: Deshacer recupera la cita`);
    await p.click('#lag [data-del]'); await p.waitForTimeout(300); await p.click('#dq button[value=ok]'); await p.waitForTimeout(400);
    // resto de secciones
    for (const [t, n] of [['pac', '6-pacientes'], ['trat', '7-tratamientos'], ['datos', '8-ajustes']]) { await p.tab(t); await p.waitForTimeout(1100); await p.shot(n, n.slice(2)); await p.ovf(t) }
    await p.tab('pac'); await p.waitForTimeout(900);
    await p.click('#lpac [data-dp]'); await p.waitForTimeout(450); ok(/Eliminar a .*EJEMPLO/.test(await p.textContent('#dqt')) && /cita/.test(await p.textContent('#dqm')), `${tag}: confirmación de paciente con nombre y nº de citas`);
    await p.shot('confirmar-paciente', 'Confirmar eliminar paciente'); await p.click('#dqno'); await p.waitForTimeout(350);
    await p.click('#lpac [data-ep]'); await p.waitForTimeout(450); await p.shot('9-historial', 'Paciente + historial'); await p.keyboard.press('Escape');
    ok(await p.waitForFunction(() => !document.querySelector('#dp').open, null, { timeout: 2000 }).then(() => true, () => false), `${tag}: Escape cierra el diálogo con animación`);
    // tooltip con ratón (escritorio) y con teclado
    if (tag === 'd') { await p.hover('nav button[data-t=agenda]'); await p.waitForTimeout(250); ok(await p.evaluate(() => !tip.hidden && tip.textContent === 'Agenda'), 'tooltip al pasar el ratón'); await p.shot('10-tooltip', 'Tooltip (ratón)'); await p.mouse.move(700, 450); await p.waitForTimeout(250) }
    await p.focus('nav button[data-t=hoy]'); await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(250);
    ok(await p.evaluate(() => !tip.hidden && tip.textContent === 'Hoy'), `${tag}: tooltip con foco de teclado`); await p.shot('11-tooltip-teclado', 'Tooltip (teclado)');
    await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok(await p.evaluate(() => tip.hidden), `${tag}: Escape oculta el tooltip`);
    await p.keyboard.press('Enter'); await p.waitForTimeout(1100); ok(await p.evaluate(() => document.querySelector('#hoy').classList.contains('on')), `${tag}: navegar con teclado (Enter)`);
    // toast
    await p.tab('datos'); await p.waitForTimeout(900); await film(p, 'toast', () => p.click('#fh button'), [40, 140, 400]);
    // la barra/indicador queda bajo el botón activo
    ok(await p.evaluate(() => { const b = document.querySelector('nav [aria-selected=true]'); return getComputedStyle(b).backgroundColor !== 'rgba(0, 0, 0, 0)' && !document.querySelector('nav').classList.contains('moving') }), `${tag}: indicador activo en reposo bajo el botón`);
    await ctx.close();
  }

  // reduced motion: solo fundidos (sin transform ni filter en las animaciones) y sin esqueleto
  {
    const [ctx, p] = await mk({ width: 1440, height: 900 }, 'rm', true);
    await p.goto('file://' + FILE); await p.waitForTimeout(500);
    await p.evaluate(() => { window.__kf = []; const o = Element.prototype.animate; Element.prototype.animate = function (k, t) { window.__kf.push(JSON.stringify(k)); return o.call(this, k, t) } });
    await p.tab('agenda'); await p.waitForTimeout(60); const sk = await p.evaluate(() => !document.getElementById('skel').hidden);
    await p.waitForTimeout(600); await p.click('#agenda [data-new]'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    const kf = await p.evaluate(() => window.__kf);
    ok(!sk, 'reduced-motion: sin esqueleto');
    ok(kf.length > 0 && kf.every(k => !/transform|filter/.test(k)), 'reduced-motion: solo opacidad (' + kf.length + ' animaciones)');
    await p.shot('agenda', 'Reduced motion · agenda'); await ctx.close();
  }

  // servidor real (local, BD temporal): conectar, reserva web, aviso, confirmar
  {
    const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-qa-'));
    const ENV = { ...process.env, NODE_OPTIONS: '--disable-warning=ExperimentalWarning', DB_PATH: path.join(TMP, 'citas.db'), RESEND_API_KEY: '', MAIL_FROM: '' };
    const [apiPort, webPort] = [await freePort(), await freePort()];
    const API = `http://127.0.0.1:${apiPort}`, WEB = `http://127.0.0.1:${webPort}`;
    const stat = http.createServer((q, s) => { s.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); s.end(fs.readFileSync(FILE)) }).listen(webPort, '127.0.0.1');
    const TOKEN = execFileSync('node', [path.join(BK, 'cli.js'), 'add-clinic', c.slug, '--name', c.name, '--email', 'clinica@example.test', '--origin', WEB, '--allow-http', '--type', c.type || 'dentista'], { env: ENV }).toString().match(/^ {2}(\S{40,})$/m)[1];
    const srv = spawn('node', [path.join(BK, 'server.js')], { env: { ...ENV, PORT: String(apiPort), HOST: '127.0.0.1' } });
    for (let i = 0; i < 50; i++) { try { await fetch(API + '/health'); break } catch { await new Promise(r => setTimeout(r, 100)) } }
    const adm = async (m, pth, b) => { const r = await fetch(`${API}/api/${c.slug}/admin${pth}`, { method: m, headers: { Authorization: 'Bearer ' + TOKEN, ...(b ? { 'Content-Type': 'application/json' } : {}) }, body: b ? JSON.stringify(b) : undefined }); return [r.status, await r.json()] };
    await adm('PUT', '/horario', { m1: '09:00', m2: '14:00', a1: '16:00', a2: '20:00', paso: 30, dias: [0, 1, 2, 3, 4, 5, 6] });
    const CFG = await (await fetch(`${API}/api/${c.slug}/config`)).json(), HOY = CFG.hoy, MOT = (CFG.motivos || [])[0] || 'Revisión';
    const D1 = new Date(HOY + 'T12:00:00Z'); D1.setUTCDate(D1.getUTCDate() + 1); const d1 = D1.toISOString().slice(0, 10);
    const [ctx, p] = await mk({ width: 1440, height: 900 }, 'srv');
    await p.goto(WEB + '/gestion-motion.html'); await p.waitForTimeout(600);
    await p.tab('datos'); await p.fill('#su', API); await p.fill('#stk', TOKEN); await p.click('#sconn');
    await p.waitForFunction(() => /Conectado a/.test(document.querySelector('#srvst').textContent));
    ok(/Conectado al servidor/.test(await p.textContent('#dwarn')) && /Conectado al servidor/.test(await p.textContent('#mode')), 'servidor: conecta y lo indica (aviso y chip)');
    await p.waitForTimeout(500); await p.shot('1-conectado', 'Servidor conectado');
    const r = await fetch(`${API}/api/${c.slug}/citas`, { method: 'POST', headers: { Origin: WEB, 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: 'Reserva Web', telefono: '655777888', motivo: MOT, consentimiento: true, fecha: d1, hora: '16:00' }) });
    ok(r.status === 201, 'servidor: entra una reserva desde la web');
    await p.evaluate(() => pollNow()); await p.waitForSelector('#webnew.on'); await p.waitForTimeout(400); await p.shot('2-aviso', 'Aviso de reserva web');
    await p.click('#webver'); await p.waitForSelector('#lag .tag.w'); await p.waitForTimeout(1100); await p.shot('3-agenda-web', 'Pendiente (web)');
    await p.click('#lag [data-st]'); await p.waitForFunction(() => document.querySelector('#lag .tag').textContent === 'Confirmada'); await p.waitForTimeout(500);
    let st = (await adm('GET', '/state'))[1];
    ok(st.cit.some(x => x.d === d1 && x.h === '16:00' && x.ok === 'c'), 'servidor: confirmar en la app guarda «Confirmada» en el servidor');
    await p.click('#lag [data-del]'); await p.waitForTimeout(300); await p.click('#dq button[value=ok]'); await p.waitForTimeout(800);
    st = (await adm('GET', '/state'))[1];
    ok(!st.cit.some(x => x.d === d1 && x.h === '16:00'), 'servidor: eliminar cita (con confirmación) la borra del servidor');
    await ctx.close(); srv.kill(); stat.close();
  }

  // hoja de capturas (transiciones)
  const groups = {}; for (const f of frames) (groups[f.tag + ' · ' + f.label.split(' · ')[0]] ||= []).push(f);
  const sheet = `<!doctype html><meta charset=utf-8><style>body{font:14px system-ui;margin:24px;background:#eef1f1;color:#061a1f}h1{font-size:22px}h2{font-size:15px;margin:22px 0 8px}
   .g{display:flex;gap:10px;overflow:hidden;flex-wrap:wrap}.f{background:#fff;border-radius:10px;padding:6px;box-shadow:0 2px 8px rgba(0,0,0,.08)}.f img{display:block;border-radius:6px}.f span{display:block;font-size:12px;margin-top:4px;color:#555}
   .d img{width:288px}.m img{width:120px}</style><h1>${c.name} · gestión con motion · fotogramas de las transiciones</h1>` +
    Object.entries(groups).filter(([k, v]) => v.length > 1).map(([k, v]) => `<h2>${k}</h2><div class="g ${v[0].tag}">${v.map(f => `<div class="f"><img src="capturas/${f.f}"><span>${f.label}</span></div>`).join('')}</div>`).join('');
  fs.writeFileSync(path.join(OUT, 'hoja-transiciones.html'), sheet);
  const sp = await (await br.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
  await sp.goto('file://' + path.join(OUT, 'hoja-transiciones.html')); await sp.waitForTimeout(500);
  await sp.screenshot({ path: path.join(OUT, 'hoja-transiciones.png'), fullPage: true });
  await br.close();
  console.log('errores', errs, 'fallos', fails); process.exit(errs.length || fails.length ? 1 : 0);
})();
