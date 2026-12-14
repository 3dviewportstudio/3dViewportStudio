// Conexión a Postgres (Supabase). DATABASE_URL = cadena del «Connection pooler» de Supabase, modo Transaction (puerto 6543),
// guardada SOLO en las variables de entorno de Netlify. prepare:false es obligatorio con el pooler en modo transacción.
import postgres from 'postgres';
let sql = null;
export function db() {
  if (sql) return sql;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('Falta DATABASE_URL');
  sql = postgres(url, { prepare: false, max: +process.env.PG_POOL_MAX || 1, idle_timeout: 20, connect_timeout: 10,
    ssl: process.env.PGSSL === 'disable' ? false : 'require', onnotice: () => {} });
  return sql;
}
