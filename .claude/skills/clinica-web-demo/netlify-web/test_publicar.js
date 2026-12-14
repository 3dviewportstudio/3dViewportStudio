// Prueba de la carpeta publicable (publicar.py) con las MISMAS cabeceras que pondrá Netlify (leídas de su netlify.toml) y la API
// de backend-netlify en local (Postgres de prueba). Comprueba: sin errores de consola ni bloqueos de CSP, noindex, reserva real
// desde la web y conexión de la gestión. Necesita DATABASE_URL (lo prepara backend-netlify/test/pg-local.sh).
// node netlify-web/test_publicar.js [dir_capturas]
'use strict';
const { chromium, devices } = require('playwright');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http'), net = require('node:net');
const SK = path.resolve(__dirname, '..'), BN = path.join(SK, 'backend-netlify');
const SHOTS = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'publicar-qa')); fs.mkdirSync(SHOTS, { recursive: true });
const fails = [], errs = []; const ok = (c, m) => { if (!c) { fails.push(m); console.log('  FALLO:', m) } else console.log('  ok:', m) };
const freePort = () => new Promise((r) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)) }) });
// cabeceras de netlify.toml ([[headers]] for = "..." + clave = "valor")
function headersFrom(toml) { const out = []; for (const b of toml.split('[[headers]]').slice(1)) { const f = b.match(/for = "([^"]+)"/)[1], h = {};
  for (const m of b.matchAll(/^\s+([A-Za-z-]+) = "(.*)"$/gm)) h[m[1]] = m[2]; out.push([f, h]); } return out; }
(async () => {
  const SLUG = 'centre-dental-la-serreta', TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'pub-'));
  const [apiPort, webPort] = [await freePort(), await freePort()], API = `http://127.0.0.1:${apiPort}`, WEB = `http://127.0.0.1:${webPort}`;
  const ENV = { ...process.env, N8N_WEBHOOK_URL: '', N8N_HMAC_SECRET: '' };
  const TOKEN = execFileSync('node', [path.join(BN, 'cli.mjs'), 'add-clinic', SLUG, '--name', 'Centre Dental La Serreta', '--email', 'clinica@example.test', '--origin', WEB, '--allow-http'], { env: ENV }).toString().match(/^ {2}(\S{40,})$/m)[1];
  const srv = spawn('node', [path.join(BN, 'dev-server.mjs')], { env: { ...ENV, PORT: String(apiPort) } });
  for (let i = 0; i < 50; i++) { try { await fetch(API + '/health'); break } catch { await new Promise((r) => setTimeout(r, 100)) } }
  await fetch(`${API}/api/${SLUG}/admin/horario`, { method: 'PUT', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ m1: '09:00', m2: '14:00', a1: '16:00', a2: '20:00', paso: 30, dias: [0, 1, 2, 3, 4, 5, 6] }) });
  for (const variant of ['motion', 'normal']) {
    console.log('Variante', variant);
    const pub = path.join(TMP, variant);
    execFileSync('python3', [path.join(SK, 'netlify-web', 'publicar.py'), path.join(SK, 'clinics', SLUG + '.json'), pub, '--api', API, ...(variant === 'motion' ? ['--motion'] : [])], { cwd: SK });
    const dir = path.join(pub, SLUG), H = headersFrom(fs.readFileSync(path.join(dir, 'netlify.toml'), 'utf8'));
    ok(H.length === 2 && /noindex/.test(H[0][1]['X-Robots-Tag']) && /connect-src http:\/\/127\.0\.0\.1:\d+;/.test(H[0][1]['Content-Security-Policy']), `${variant}: netlify.toml con noindex y CSP que solo deja conectar con la API`);
    const stat = http.createServer((q, s) => { const u = q.url.split('?')[0]; const f = u.startsWith('/gestion') ? path.join(dir, 'gestion', 'index.html') : u === '/robots.txt' ? path.join(dir, 'robots.txt') : path.join(dir, 'index.html');
      const hs = {}; for (const [pat, h] of H) if (pat === '/*' || u.startsWith(pat.replace('*', ''))) Object.assign(hs, h);
      s.writeHead(200, { 'Content-Type': f.endsWith('.txt') ? 'text/plain' : 'text/html; charset=utf-8', ...hs }); s.end(fs.readFileSync(f)); }).listen(webPort, '127.0.0.1');
    const br = await chromium.launch();
    for (const [tag, opt] of [['m', devices['Pixel 7']], ['d', { viewport: { width: 1440, height: 900 } }]]) {
      const ctx = await br.newContext({ ...opt, locale: 'es-ES' }); await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
      const p = await ctx.newPage(); p.setDefaultTimeout(10000); const T = `${variant}-${tag}`;
      p.on('pageerror', (e) => errs.push(`${T} ${e.message}`));
      p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED_BY_CLIENT|fonts\.g/.test(m.text())) errs.push(`${T} ${m.text()}`) });
      p.on('dialog', (d) => { errs.push(`${T} diálogo nativo`); d.dismiss() });
      const r = await p.goto(WEB + '/'); await p.waitForTimeout(1200);
      ok(/noindex/.test(r.headers()['x-robots-tag'] || '') && await p.$('meta[name=robots][content*=noindex]'), `${T}: web con noindex (cabecera y meta)`);
      const tap = (s) => (opt.hasTouch ? p.locator(s).first().tap() : p.locator(s).first().click());
      await tap('.hero [data-cita]'); await p.waitForSelector('#days button[data-d]');
      const ds = await p.$$eval('#days button[data-d]', (b) => b.map((x) => x.dataset.d));
      const hora = { 'motion-m': '10:00', 'motion-d': '10:30', 'normal-m': '11:00', 'normal-d': '11:30' }[T];
      await tap(`#days button[data-d="${ds[1]}"]`); await p.waitForSelector(`#slots button[data-h="${hora}"]`); await tap(`#slots button[data-h="${hora}"]`);
      await p.fill('#n', 'Netlify Prueba'); await p.fill('#t', '600' + String(Math.floor(Math.random() * 1e6)).padStart(6, '0')); await p.check('#ok'); await tap('#send');
      await p.waitForSelector('#out.show'); ok(/Solicitud enviada/.test(await p.textContent('#msg')), `${T}: reserva real desde la web publicada (CSP permite la API)`);
      await p.waitForTimeout(400); await p.screenshot({ path: path.join(SHOTS, `${T}-web.png`) });
      await p.goto(WEB + '/gestion/'); await p.waitForTimeout(800);
      await tap('nav button[data-t=datos]'); await p.waitForTimeout(700); await p.fill('#su', API); await p.fill('#stk', TOKEN); await tap('#sconn');
      await p.waitForFunction(() => /Conectado a/.test(document.querySelector('#srvst').textContent));
      ok(true, `${T}: la gestión publicada conecta con la API`);
      await p.waitForTimeout(500); await p.screenshot({ path: path.join(SHOTS, `${T}-gestion.png`) });
      ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${T}: sin scroll horizontal`);
      await ctx.close();
    }
    await br.close(); stat.close();
  }
  srv.kill(); fs.rmSync(TMP, { recursive: true, force: true });
  console.log('errores', errs, 'fallos', fails); process.exit(errs.length || fails.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
