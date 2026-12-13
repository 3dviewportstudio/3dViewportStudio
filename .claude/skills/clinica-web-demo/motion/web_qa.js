// QA de la web pública con motion (index-motion.html).  node motion/web_qa.js <clinics/slug.json> <dir_salida>
// Genera index-motion.html (modo copiar) y otra con api_url local (modo servidor) y comprueba, en Pixel 7 táctil con CPU 4x,
// 320 y 1440 px, reduced-motion y JS desactivado: errores de consola, diálogos nativos, scroll horizontal, contenido visible
// tras la entrada y tras el scroll, sin transform residual, sin resaltado de toque, diálogos animados que abren/cierran,
// cabecera compacta, confirmación, pastilla del selector de huecos y reserva real en el servidor. Fotogramas + hoja.
'use strict';
const { chromium, devices } = require('playwright');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), net = require('node:net'), http = require('node:http');
const SK = path.resolve(__dirname, '..'), BK = path.join(SK, 'backend');
const [cjson, outArg] = process.argv.slice(2);
const OUT = path.resolve(outArg || 'out/web-qa'), SH = path.join(OUT, 'capturas'); fs.mkdirSync(SH, { recursive: true });
const fails = [], errs = [], frames = [];
const ok = (c, m) => { if (!c) { fails.push(m); console.log('  FALLO:', m) } else console.log('  ok:', m) };
const freePort = () => new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)) }) });
const c = JSON.parse(fs.readFileSync(cjson, 'utf8'));

(async () => {
  execFileSync('python3', [path.join(SK, 'build.py'), cjson, OUT, '--motion'], { cwd: SK });
  const FILE = path.join(OUT, 'index-motion.html'), html = fs.readFileSync(FILE, 'utf8');
  ok(!/\{\{\w+\}\}/.test(html) && !/<script[^>]+src=/.test(html) && /noindex/.test(html) && /Propuesta de diseño \(borrador\)/.test(html), 'HTML único, noindex y aviso de borrador');
  const br = await chromium.launch();
  const mk = async (tag, opt = {}) => {
    const { cpu, rm, nojs, ...vp } = opt;
    const ctx = await br.newContext({ ...vp, locale: 'es-ES', reducedMotion: rm ? 'reduce' : 'no-preference', javaScriptEnabled: !nojs });
    await ctx.route(/cloudfront\.net|fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', e => errs.push(`${tag} ${e.message}`));
    p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load|status of (409|429)/.test(m.text())) errs.push(`${tag} ${m.text()}`) });
    p.on('dialog', d => { errs.push(`${tag} diálogo nativo: ${d.message()}`); d.dismiss() });
    if (cpu) await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: cpu });
    p.shot = async (n, label) => { const f = `${tag}-${n}.png`; await p.screenshot({ path: path.join(SH, f) }); if (label) frames.push({ f, label, tag }); return f };
    p.film = async (n, act, times) => { const t0 = Date.now(); await act(); for (const t of times) { const w = t - (Date.now() - t0); if (w > 0) await p.waitForTimeout(w); await p.shot(`${n}-${t}`, `${n} · ${Date.now() - t0} ms`) } };
    p.ovf = async w => ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${tag}: sin scroll horizontal (${w})`);
    p.tap2 = async sel => (vp.hasTouch ? p.locator(sel).first().tap() : p.locator(sel).first().click());
    return [ctx, p];
  };
  // estado en reposo: todo visible y sin transform residual en el contenido
  const rest = (heroOnly) => { const vis = e => { for (let x = e; x && x !== document.body; x = x.parentElement) { if (+getComputedStyle(x).opacity < 0.99 && !x.matches('.arc')) return false } return true };
    const els = [...document.querySelectorAll(heroOnly ? '.hero .tag,.hero h1,.hero p.sub,.hero .btns,.stage>aside.card' : '.hero .tag,.hero h1,.hero p.sub,.hero .btns,.stage>aside.card,.reveal,.tlist li,.rv figure,.step,.cbox')];
    const hidden = els.filter(e => !vis(e)).map(e => e.className || e.tagName);
    const tf = [...document.querySelectorAll('.hero *,.stage>aside *,.stage>aside,.wrap *,footer *')].filter(e => getComputedStyle(e).transform !== 'none').map(e => e.className || e.tagName);
    return { hidden, tf: tf.slice(0, 6), mo: document.documentElement.classList.contains('mo') } };

  for (const [tag, opt] of [['m', { ...devices['Pixel 7'], cpu: 4 }], ['m320', { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }], ['d', { viewport: { width: 1440, height: 900 } }]]) {
    console.log('Vista', tag);
    const [ctx, p] = await mk(tag, opt);
    await p.film('carga', () => p.goto('file://' + FILE, { waitUntil: 'commit' }), [60, 200, 380, 600, 900, 1500]);
    await p.waitForTimeout(1200);
    let r = await p.evaluate(rest, true); ok(!r.hidden.length, `${tag}: hero visible tras la entrada ${r.hidden.slice(0, 4)}`);
    await p.shot('1-hero', 'Hero (reposo)'); await p.ovf('hero');
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.btn')).webkitTapHighlightColor === 'rgba(0, 0, 0, 0)'), `${tag}: sin resaltado de toque`);
    // scroll por toda la página con fotogramas del reveal
    const H = await p.evaluate(() => document.documentElement.scrollHeight), vh = await p.evaluate(() => innerHeight);
    let i = 0;
    for (let y = vh * 0.8; y < H; y += vh * 0.8, i++) { await p.evaluate(y => scrollTo(0, y), y); if (i < 3) { await p.waitForTimeout(90); await p.shot(`scroll-${i}a`, `scroll ${i} · 90 ms`); await p.waitForTimeout(260); await p.shot(`scroll-${i}b`, `scroll ${i} · 350 ms`) } else await p.waitForTimeout(250) }
    await p.waitForTimeout(1200);
    r = await p.evaluate(rest); ok(!r.hidden.length, `${tag}: todo visible tras el scroll ${r.hidden.slice(0, 4)}`); ok(!r.tf.length, `${tag}: sin transform residual ${r.tf}`);
    ok(await p.evaluate(() => document.querySelector('#mhead').classList.contains('on') && !document.querySelector('#mhead').inert), `${tag}: cabecera compacta visible al bajar`);
    await p.evaluate(() => document.querySelector('#tratamientos').scrollIntoView()); await p.waitForTimeout(500); await p.shot('2-tratamientos', 'Tratamientos'); await p.ovf('tratamientos');
    if (await p.$('#opiniones')) { await p.evaluate(() => document.querySelector('#opiniones').scrollIntoView()); await p.waitForTimeout(500); await p.shot('3-opiniones', 'Opiniones') }
    await p.evaluate(() => document.querySelector('#contacto').scrollIntoView()); await p.waitForTimeout(500); await p.shot('4-contacto', 'Contacto'); await p.ovf('contacto');
    // cita desde la cabecera compacta: apertura animada, envío (modo copiar), confirmación, cierre animado
    await p.film('cita', () => p.tap2('#mhead [data-cita]'), [40, 120, 260, 500]);
    ok(await p.$eval('#cita', d => d.open), `${tag}: «Pedir cita» de la cabecera compacta abre el diálogo`); await p.ovf('diálogo');
    await p.fill('#n', 'Ana Prueba'); await p.fill('#t', '600123456'); await p.tap2('#f button[type=submit]'); await p.waitForTimeout(60); await p.shot('5-confirmacion-60', 'confirmación · 60 ms');
    await p.waitForTimeout(500); ok(/Ana Prueba/.test(await p.textContent('#msg')), `${tag}: mensaje preparado y visible`); await p.shot('5-confirmacion', 'Confirmación');
    await p.film('cerrar', () => p.tap2('#cita .xbtn'), [40, 120, 300]);
    ok(await p.waitForFunction(() => !document.querySelector('#cita').open, null, { timeout: 2000 }).then(() => true, () => false), `${tag}: cierra con animación`);
    // aviso legal: abrir y cerrar con Escape
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(400);
    await p.tap2('footer [data-legal]'); await p.waitForTimeout(450); ok(await p.$eval('#legal', d => d.open), `${tag}: aviso legal abre`); await p.shot('6-legal', 'Aviso legal');
    await p.keyboard.press('Escape'); ok(await p.waitForFunction(() => !document.querySelector('#legal').open, null, { timeout: 2000 }).then(() => true, () => false), `${tag}: Escape cierra el aviso legal`);
    await p.waitForTimeout(600); r = await p.evaluate(rest); ok(!r.tf.length, `${tag}: sin transform residual al final ${r.tf}`); await p.ovf('final');
    if (tag === 'm') { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500); await p.tap2('#burger'); await p.waitForTimeout(300); await p.shot('7-menu', 'Menú móvil'); await p.tap2('#mm a[href="#visita"]'); await p.waitForTimeout(1500);
      ok(await p.evaluate(() => { const r = document.querySelector('#visita').getBoundingClientRect(); return r.top > -5 && r.top < 140 }), 'm: el ancla del menú lleva a la sección sin quedar tapada') }
    await ctx.close();
  }

  // reduced-motion: sin movimiento, todo visible al instante
  { const [ctx, p] = await mk('rm', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, rm: true });
    await p.addInitScript(() => { window.__kf = []; const o = Element.prototype.animate; Element.prototype.animate = function (k, t) { window.__kf.push(JSON.stringify(k)); return o.call(this, k, t) } });
    await p.goto('file://' + FILE); await p.waitForTimeout(150);
    let r = await p.evaluate(rest); ok(!r.mo && !r.hidden.length, 'reduced-motion: todo visible al instante');
    await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(300); await p.tap2('#mhead [data-cita]'); await p.waitForTimeout(200);
    const kf = await p.evaluate(() => window.__kf); ok(kf.every(k => !/transform/.test(k)), `reduced-motion: sin desplazamientos (${kf.length} animaciones)`);
    await p.shot('cita', 'Reduced motion · cita'); await ctx.close() }
  // sin JavaScript: todo el contenido visible
  for (const [tag, vp] of [['nojs-m', { viewport: { width: 390, height: 844 } }], ['nojs-d', { viewport: { width: 1440, height: 900 } }]]) {
    const [ctx, p] = await mk(tag, { ...vp, nojs: true }); await p.goto('file://' + FILE); await p.waitForTimeout(300);
    const r = await p.evaluate(rest); ok(!r.mo && !r.hidden.length, `${tag}: sin JS todo visible`);
    await p.shot('1-hero', 'Sin JS · hero'); await p.evaluate(() => document.querySelector('#tratamientos').scrollIntoView()); await p.shot('2-tratamientos', 'Sin JS · tratamientos'); await ctx.close() }

  // modo servidor (api_url): selector de día y hora con pastilla, reserva real
  { const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'web-qa-'));
    const ENV = { ...process.env, NODE_OPTIONS: '--disable-warning=ExperimentalWarning', DB_PATH: path.join(TMP, 'citas.db'), RESEND_API_KEY: '', MAIL_FROM: '' };
    const [apiPort, webPort] = [await freePort(), await freePort()]; const API = `http://127.0.0.1:${apiPort}`, WEB = `http://127.0.0.1:${webPort}`;
    const cj = path.join(TMP, c.slug + '.json'); fs.writeFileSync(cj, JSON.stringify({ ...c, api_url: API, api_retention_days: 365 }));
    execFileSync('python3', [path.join(SK, 'build.py'), cj, path.join(TMP, 'out'), '--motion'], { cwd: SK });
    const stat = http.createServer((q, s) => { s.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); s.end(fs.readFileSync(path.join(TMP, 'out', 'index-motion.html'))) }).listen(webPort, '127.0.0.1');
    const TOKEN = execFileSync('node', [path.join(BK, 'cli.js'), 'add-clinic', c.slug, '--name', c.name, '--email', 'clinica@example.test', '--origin', WEB, '--allow-http', '--type', c.type || 'dentista'], { env: ENV }).toString().match(/^ {2}(\S{40,})$/m)[1];
    const srv = spawn('node', [path.join(BK, 'server.js')], { env: { ...ENV, PORT: String(apiPort), HOST: '127.0.0.1' } });
    for (let k = 0; k < 50; k++) { try { await fetch(API + '/health'); break } catch { await new Promise(r => setTimeout(r, 100)) } }
    const adm = async (m, pth, b) => { const r = await fetch(`${API}/api/${c.slug}/admin${pth}`, { method: m, headers: { Authorization: 'Bearer ' + TOKEN, ...(b ? { 'Content-Type': 'application/json' } : {}) }, body: b ? JSON.stringify(b) : undefined }); return [r.status, await r.json()] };
    await adm('PUT', '/horario', { m1: '09:00', m2: '14:00', a1: '16:00', a2: '20:00', paso: 30, dias: [0, 1, 2, 3, 4, 5, 6] });
    for (const [tag, opt] of [['api-m', { ...devices['Pixel 7'], cpu: 4 }], ['api-d', { viewport: { width: 1440, height: 900 } }]]) {
      const [ctx, p] = await mk(tag, opt);
      await p.goto(WEB + '/'); await p.waitForTimeout(1500);
      await p.tap2('.hero [data-cita]'); await p.waitForSelector('#days button[data-d]'); await p.waitForTimeout(400);
      const ds = await p.$$eval('#days button[data-d]', b => b.map(x => x.dataset.d));
      await p.tap2(`#days button[data-d="${ds[1]}"]`); const H0 = tag === 'api-m' ? '10:00' : '11:00'; await p.waitForSelector(`#slots button[data-h="${H0}"]`, { timeout: 15000 });
      await p.film('hueco', () => p.tap2(`#slots button[data-h="${H0}"]`), [40, 100, 200, 400]);
      ok(await p.evaluate(() => { const b = document.querySelector('#slots button[aria-pressed=true]'), pl = document.querySelector('#slots > .pill'); if (!b || !pl) return false;
        const a = b.getBoundingClientRect(), q = pl.getBoundingClientRect(); return Math.abs(a.left - q.left) < 2 && Math.abs(a.top - q.top) < 2 }), `${tag}: pastilla bajo la hora elegida`);
      await p.fill('#n', 'Web Motion'); await p.fill('#t', tag === 'api-m' ? '600111222' : '600333444'); await p.check('#ok');
      await p.tap2('#send'); await p.waitForSelector('#out.show'); await p.waitForTimeout(500); await p.shot('confirmada', 'Reserva enviada (servidor)');
      ok(/Solicitud enviada/.test(await p.textContent('#msg')), `${tag}: reserva confirmada en pantalla`); await p.ovf('reserva');
      await ctx.close();
    }
    const st = (await adm('GET', '/state'))[1];
    ok(st.cit.filter(x => x.src === 'web' && (x.h === '10:00' || x.h === '11:00')).length === 2, 'servidor: las dos reservas web están guardadas');
    srv.kill(); stat.close();
  }

  // servidor caído o inaccesible (api_url que el móvil no ve): pasa solo al modo de respaldo y «Volver a intentarlo» recupera
  { const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'web-down-')), DEAD = 'http://127.0.0.1:9';
    const cj = path.join(TMP, c.slug + '.json'); fs.writeFileSync(cj, JSON.stringify({ ...c, api_url: DEAD, api_retention_days: 365 }));
    execFileSync('python3', [path.join(SK, 'build.py'), cj, TMP], { cwd: SK }); execFileSync('python3', [path.join(SK, 'build.py'), cj, TMP, '--motion'], { cwd: SK });
    for (const [file, how] of [['index.html', 'rechaza'], ['index-motion.html', 'rechaza'], ['index-motion.html', 'no contesta']]) {
      const tag = `down-${file === 'index.html' ? 'normal' : 'motion'}-${how === 'rechaza' ? 'rechaza' : 'timeout'}`;
      const [ctx, p] = await mk(tag, { ...devices['Pixel 7'] });
      let live = false;
      await p.route(/127\.0\.0\.1:9\//, r => { const u = r.request().url();
        if (live && u.endsWith('/config')) return r.fulfill({ json: { abierto: true, dias: [0, 1, 2, 3, 4, 5, 6], max_dias: 14, hoy: '2026-12-14', motivos: ['Revisión', 'Otro'], paso: 30 } });
        if (live && u.includes('/slots')) return r.fulfill({ json: { slots: ['10:00', '10:30'] } });
        if (how === 'no contesta') return; return r.abort('connectionrefused') });
      await p.goto('file://' + path.join(TMP, file)); await p.waitForTimeout(1200);
      const t0 = Date.now(); await p.tap2('.hero [data-cita]');
      await p.waitForSelector('#fbnote:not([hidden])', { timeout: 7000 }); const ms = Date.now() - t0;
      ok(how === 'rechaza' || ms < 6000, `${tag}: pasa al respaldo (${ms} ms)`);
      ok(await p.evaluate(() => document.querySelector('#fdays').hidden && document.querySelector('#fslots').hidden && !document.querySelector('#fpref').hidden && document.querySelector('#motivo').options.length > 0 && /Preparar mensaje/.test(document.querySelector('#send').textContent)), `${tag}: formulario usable sin día/hora`);
      await p.waitForTimeout(400); await p.shot('1-respaldo', 'Servidor caído · respaldo');
      await p.tap2('#send'); ok(/nombre/.test(await p.textContent('#ferr')), `${tag}: validación sin servidor`);
      await p.fill('#n', 'Ana Prueba'); await p.fill('#t', '600123456'); await p.tap2('#send'); await p.waitForSelector('#out.show');
      ok(/Ana Prueba/.test(await p.textContent('#msg')) && /no se ha enviado/.test(await p.textContent('#msg')) && !(await p.$eval('#copyfb', b => b.hidden)), `${tag}: mensaje preparado con «Copiar mensaje»`);
      await p.waitForTimeout(400); await p.shot('2-mensaje', 'Servidor caído · mensaje'); await p.ovf('respaldo');
      await p.tap2('#cita [data-close]'); await p.waitForTimeout(500); live = true;
      await p.tap2('.hero [data-cita]'); await p.waitForSelector('#days button[data-d]', { timeout: 7000 });
      ok(await p.evaluate(() => document.querySelector('#fbnote').hidden && !document.querySelector('#fdays').hidden && document.querySelector('#copyfb').hidden), `${tag}: al volver el servidor, vuelve el modo normal`);
      await ctx.close() }
  }

  // hoja de fotogramas
  const groups = {}; for (const f of frames) (groups[f.tag + ' · ' + f.label.split(' · ')[0]] ||= []).push(f);
  fs.writeFileSync(path.join(OUT, 'hoja-web.html'), `<!doctype html><meta charset=utf-8><style>body{font:14px system-ui;margin:24px;background:#eef1f1;color:#061a1f}h2{font-size:15px;margin:20px 0 8px}.g{display:flex;gap:10px;flex-wrap:wrap}.f{background:#fff;border-radius:10px;padding:6px}.f img{display:block;border-radius:6px;height:300px}.f span{display:block;font-size:12px;margin-top:4px;color:#555}</style><h1>${c.name} · web con motion · fotogramas</h1>` +
    Object.entries(groups).filter(([, v]) => v.length > 1).map(([k, v]) => `<h2>${k}</h2><div class="g">${v.map(f => `<div class="f"><img src="capturas/${f.f}"><span>${f.label}</span></div>`).join('')}</div>`).join(''));
  const sp = await (await br.newContext({ viewport: { width: 1600, height: 900 } })).newPage(); await sp.goto('file://' + path.join(OUT, 'hoja-web.html')); await sp.waitForTimeout(500);
  await sp.screenshot({ path: path.join(OUT, 'hoja-web.png'), fullPage: true });
  await br.close(); console.log('errores', errs, 'fallos', fails); process.exit(errs.length || fails.length ? 1 : 0);
})();
