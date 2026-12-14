// Alta y mantenimiento de clínicas en Supabase (se ejecuta en TU ordenador, con DATABASE_URL en el entorno; nunca en la web).
//   node cli.mjs schema                       aplica schema.sql (tablas, índices, RLS)
//   node cli.mjs add-clinic <slug> --email clinica@dominio --origin https://web-de-la-clinica [--origin ...] [--name "Nombre"] [--type dentista|fisio|psico|medico] [--retention 365]
//   node cli.mjs rotate-token <slug>          nuevo token (el anterior deja de valer)
//   node cli.mjs set-origins <slug> --origin https://...
//   node cli.mjs list | purge | backup <archivo.json> | token-hash <slug>
// --allow-http solo para pruebas en local (permite origin http://127.0.0.1:PUERTO).
import fs from 'node:fs';
import { createClinic, rotateToken, setOrigins, purge } from './lib/core.mjs';
import { db } from './lib/db.mjs';
const [cmd, ...rest] = process.argv.slice(2);
const args = { _: [], origin: [] };
for (let i = 0; i < rest.length; i++) { const a = rest[i];
  if (a === '--allow-http') args.allowHttp = true;
  else if (a.startsWith('--')) { const k = a.slice(2), v = rest[++i]; if (v === undefined) die('Falta valor para ' + a); if (k === 'origin') args.origin.push(v); else args[k] = v; }
  else args._.push(a); }
function die(m) { console.error(m); process.exit(1); }
const sql = db();
try {
  if (cmd === 'schema') { await sql.unsafe(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8')); console.log('Esquema aplicado (tablas, índices y RLS).'); }
  else if (cmd === 'add-clinic') {
    const slug = args._[0]; if (!slug) die('uso: add-clinic <slug> --email ... --origin https://...');
    const token = await createClinic(sql, { slug, name: args.name, email: args.email, origins: args.origin, type: args.type || 'dentista', allowHttp: !!args.allowHttp, retention: args.retention ? +args.retention : 365 });
    console.log(`Clínica «${slug}» creada. Orígenes permitidos: ${args.origin.join(', ')}`);
    console.log('Token de la clínica (guárdalo: no se puede volver a ver; entrégalo en persona):\n  ' + token);
  } else if (cmd === 'rotate-token') { const t = await rotateToken(sql, args._[0]); console.log('Nuevo token (el anterior ya no vale):\n  ' + t); }
  else if (cmd === 'set-origins') { await setOrigins(sql, args._[0], args.origin, !!args.allowHttp); console.log('Orígenes actualizados.'); }
  else if (cmd === 'list') { for (const r of await sql.unsafe('select slug,name,origins,retention_days,created from clinics order by slug')) console.log(`${r.slug}\t${r.name}\t${r.origins.join(' ')}\tconserva ${r.retention_days || '∞'} días\t${r.created.slice(0, 10)}`); }
  else if (cmd === 'purge') { console.log(JSON.stringify(await purge(sql))); }
  else if (cmd === 'backup') { // copia lógica en JSON (además de las copias automáticas de Supabase)
    const f = args._[0] || `copia-citas-${new Date().toISOString().slice(0, 10)}.json`, out = {};
    for (const t of ['clinics', 'patients', 'treatments', 'citas']) out[t] = await sql.unsafe(`select * from ${t}`);
    fs.writeFileSync(f, JSON.stringify(out), { mode: 0o600 }); console.log('Copia guardada en ' + f + ' (contiene datos personales: guárdala cifrada).');
  } else if (cmd === 'token-hash') { const [r] = await sql.unsafe('select token_hash from clinics where slug=$1', [args._[0]]); console.log(r ? r.token_hash : ''); }
  else console.log('Comandos: schema, add-clinic, rotate-token, set-origins, list, purge, backup, token-hash (ver cabecera de cli.mjs)');
} catch (e) { console.error(e.message); process.exitCode = 1; }
finally { await sql.end(); }
