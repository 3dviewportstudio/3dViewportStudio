// Demo en vivo para visitas presenciales (TODO en local, nada se publica ni se envía).
// node backend/demo-lunes.js [carpeta_trabajo]    Requiere Node 22+ y python3.
// Crea una BD de prueba, da de alta las clínicas del lunes, genera web+gestión con la API activada,
// sirve todo en http://127.0.0.1:5500 y la API en http://127.0.0.1:8787 (también en la IP local del PC, para el móvil por wifi),
// y escribe CONECTAR.md con los tokens y las direcciones para el móvil.
'use strict';
const { spawn, execFileSync } = require('node:child_process');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const SK = path.resolve(__dirname, '..'), BK = __dirname;
// IPs de este PC en la red local (para abrir la demo desde el móvil por wifi)
const LAN = Object.values(require('node:os').networkInterfaces()).flat().filter((x) => x && x.family === 'IPv4' && !x.internal).map((x) => x.address);
const W = path.resolve(process.argv[2] || path.join(process.cwd(), 'demo-lunes'));
const SLUGS = ['centre-dental-la-serreta', 'clinica-liberas', 'odontologics-rubi', 'centro-dental-rubi-dent', 'dental-rubi', 'evoluciona', 'centre-dental-progres'];
const API_PORT = 8787, WEB_PORT = 5500, API = `http://127.0.0.1:${API_PORT}`, WEB = `http://127.0.0.1:${WEB_PORT}`;
fs.mkdirSync(path.join(W, 'out'), { recursive: true }); fs.mkdirSync(path.join(W, 'json'), { recursive: true });
const ENV = { ...process.env, NODE_OPTIONS: '--disable-warning=ExperimentalWarning', DB_PATH: path.join(W, 'citas-demo.db'), RESEND_API_KEY: '', MAIL_FROM: '' };
const asign = JSON.parse(fs.readFileSync(path.join(SK, 'clinics', '_asignadas.json'), 'utf8'));
const tokens = {};
for (const slug of SLUGS) {
  const c = JSON.parse(fs.readFileSync(path.join(SK, 'clinics', slug + '.json'), 'utf8'));
  Object.assign(c, { api_url: API, api_retention_days: 365, template: asign[slug] || c.template });
  const cj = path.join(W, 'json', slug + '.json'); fs.writeFileSync(cj, JSON.stringify(c));
  const out = path.join(W, 'out', slug);
  execFileSync('python3', [path.join(SK, 'build.py'), cj, out], { cwd: SK, stdio: 'pipe' });
  execFileSync('python3', [path.join(SK, 'build_app.py'), cj, out, '--motion'], { cwd: SK, stdio: 'pipe' });
  let o = '';
  try { o = execFileSync('node', [path.join(BK, 'cli.js'), 'add-clinic', slug, '--name', c.name, '--email', 'demo@example.test', '--origin', WEB, ...LAN.flatMap((ip) => ['--origin', `http://${ip}:${WEB_PORT}`]), '--allow-http', '--type', ({dentista:1,fisio:1,psico:1,medico:1})[c.type] ? c.type : 'dentista'], { env: ENV, stdio: 'pipe' }).toString(); }
  catch (e) { o = execFileSync('node', [path.join(BK, 'cli.js'), 'rotate-token', slug], { env: ENV, stdio: 'pipe' }).toString();
    execFileSync('node', [path.join(BK, 'cli.js'), 'set-origins', slug, '--origin', WEB, ...LAN.flatMap((ip) => ['--origin', `http://${ip}:${WEB_PORT}`]), '--allow-http'], { env: ENV, stdio: 'pipe' }); }
  tokens[slug] = { name: c.name, token: (o.match(/^ {2}(\S{40,})$/m) || [])[1] };
  console.log('listo', slug, tokens[slug].token ? 'token ok' : 'SIN TOKEN');
}
const srv = spawn('node', [path.join(BK, 'server.js')], { env: { ...ENV, PORT: String(API_PORT), HOST: '0.0.0.0', RATE_POST_MAX: '200' }, stdio: 'inherit' });
const stat = http.createServer((q, s) => {
  const m = q.url.split('?')[0].match(/^\/([\w-]+)\/(gestion)?/);
  const f = m && SLUGS.includes(m[1]) ? path.join(W, 'out', m[1], m[2] ? 'gestion-motion.html' : 'index.html') : null;
  if (!f) { s.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return s.end('<meta charset=utf-8><h1>Demo</h1>' + SLUGS.map((x) => `<p>${tokens[x].name}: <a href="/${x}/">web</a> · <a href="/${x}/gestion">gestión</a></p>`).join('')); }
  s.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); s.end(fs.readFileSync(f));
}).listen(WEB_PORT, '0.0.0.0'); // también en la red local: el móvil entra por http://IP-del-PC:5500
(async () => {
  for (let i = 0; i < 50; i++) { try { await fetch(API + '/health'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  for (const slug of SLUGS) { // horario de demostración (NO es el real de la clínica)
    await fetch(`${API}/api/${slug}/admin/horario`, { method: 'PUT', headers: { Authorization: 'Bearer ' + tokens[slug].token, 'Content-Type': 'application/json' }, body: JSON.stringify({ m1: '09:00', m2: '14:00', a1: '16:00', a2: '20:00', paso: 30, dias: [1, 2, 3, 4, 5] }) });
  }
  const lan = LAN.map((ip) => `http://${ip}:${WEB_PORT}/`).join(' o ') || '(no se encontró IP local: conecta el PC a la wifi)';
  let md = `# Demo en vivo (local)\n\nÍndice en este PC: ${WEB}/\n\n**Desde el móvil (misma wifi que el PC):** abre ${lan}. No abras los .html sueltos en el móvil: sin el servidor del PC «Pedir cita» pasa al modo sin servidor.\n\nEn la app de gestión: Ajustes → Conectar con servidor → URL \`${API}\` en este PC${LAN.length ? ` o \`http://${LAN[0]}:${API_PORT}\` en el móvil` : ''} + token.\nHorario de demostración L-V 9-14 y 16-20 (NO es el real de la clínica).\n\n`;
  for (const slug of SLUGS) md += `## ${tokens[slug].name}\n- Web: ${WEB}/${slug}/\n- Gestión: ${WEB}/${slug}/gestion\n- Token: \`${tokens[slug].token}\`\n\n`;
  fs.writeFileSync(path.join(W, 'CONECTAR.md'), md);
  console.log('\nDemo lista en ' + WEB + '/  (Ctrl+C para parar). Tokens en ' + path.join(W, 'CONECTAR.md'));
  if (LAN.length) console.log('Desde el móvil (misma wifi): ' + LAN.map((ip) => `http://${ip}:${WEB_PORT}/`).join('  o  ') + '\n(si no carga: permite Node en el cortafuegos del PC para redes privadas)');
  else console.log('No se encontró IP local: conecta el PC a la wifi para abrir la demo desde el móvil.');
})();
process.on('SIGINT', () => { srv.kill(); stat.close(); process.exit(0); });
