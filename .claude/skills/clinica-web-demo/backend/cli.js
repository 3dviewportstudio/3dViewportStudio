#!/usr/bin/env node
'use strict';
// Gestión de clínicas del servidor de citas. Usa la misma base de datos (DB_PATH) que server.js.
//   node cli.js add-clinic <slug> --email clinica@dominio --origin https://web-de-la-clinica [--origin ...] [--name "Nombre"] [--type dentista|fisio|psico|medico] [--retention 365]
//   node cli.js rotate-token <slug>          (genera token nuevo; el anterior deja de valer)
//   node cli.js set-origins <slug> --origin https://...
//   node cli.js list
//   node cli.js purge                         (aplica ya el borrado automático de citas antiguas)
//   node cli.js backup <archivo.db>           (copia consistente de la base de datos, aunque el servidor esté en marcha)
// --allow-http solo para pruebas en local (permite origin http://127.0.0.1:PUERTO).
const S = require('./server.js');

const [cmd, ...rest] = process.argv.slice(2);
const args = { _: [], origin: [] };
for (let i = 0; i < rest.length; i++) {
  const a = rest[i];
  if (a === '--allow-http') args.allowHttp = true;
  else if (a.startsWith('--')) { const k = a.slice(2); const v = rest[++i]; if (v === undefined) die(`Falta valor para ${a}`); if (k === 'origin') args.origin.push(v); else args[k] = v; }
  else args._.push(a);
}
function die(m) { console.error('Error: ' + m); process.exit(1); }
function showToken(slug, token) {
  console.log(`\nToken de administración de «${slug}» (se muestra UNA sola vez; guárdalo en el gestor de contraseñas de la clínica):\n\n  ${token}\n`);
  console.log('En la app de gestión: Ajustes → Conectar con servidor → pega la URL del servidor y este token.');
}

const db = S.openDb();
try {
  if (cmd === 'add-clinic') {
    const slug = args._[0];
    if (!slug) die('uso: add-clinic <slug> --email ... --origin https://...');
    const token = S.createClinic(db, { slug, name: args.name, email: args.email, origins: args.origin, type: args.type || 'dentista',
      allowHttp: !!args.allowHttp, retention: args.retention ? +args.retention : 365 });
    console.log(`Clínica «${slug}» creada. Orígenes permitidos: ${args.origin.join(', ')}`);
    console.log('Siguiente paso: pon el horario en la app de gestión (Ajustes) para que la web muestre huecos.');
    showToken(slug, token);
  } else if (cmd === 'rotate-token') {
    const slug = args._[0]; if (!slug) die('uso: rotate-token <slug>');
    showToken(slug, S.rotateToken(db, slug));
  } else if (cmd === 'set-origins') {
    const slug = args._[0]; if (!slug) die('uso: set-origins <slug> --origin https://...');
    S.setOrigins(db, slug, args.origin, !!args.allowHttp); console.log('Orígenes actualizados.');
  } else if (cmd === 'list') {
    for (const r of db.prepare('SELECT slug,name,origins,retention_days,created FROM clinics ORDER BY slug').all())
      console.log(`${r.slug}\t${r.name}\t${JSON.parse(r.origins).join(' ')}\tconserva ${r.retention_days || '∞'} días\t${r.created.slice(0, 10)}`);
  } else if (cmd === 'backup') {
    const dest = args._[0]; if (!dest || /'/.test(dest)) die('uso: backup <archivo.db>');
    if (require('node:fs').existsSync(dest)) die('ese archivo ya existe');
    db.exec(`VACUUM INTO '${dest}'`); require('node:fs').chmodSync(dest, 0o600); console.log('Copia creada: ' + dest + ' (cífrala antes de sacarla del servidor: contiene datos personales).');
  } else if (cmd === 'purge') {
    console.log(S.purge(db));
  } else {
    console.log('Comandos: add-clinic, rotate-token, set-origins, list, purge, backup (ver cabecera de cli.js)');
    process.exit(cmd ? 1 : 0);
  }
} catch (e) { die(e.message); } finally { db.close(); }
