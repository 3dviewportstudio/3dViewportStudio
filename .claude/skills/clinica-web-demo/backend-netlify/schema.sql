-- Esquema del servidor de citas en Supabase (Postgres). Ejecútalo una vez en Supabase → SQL Editor.
-- Mismas tablas y reglas que backend/server.js (SQLite). Fechas y horas como texto ISO ('2026-12-14', '10:30') igual que la API.
-- Seguridad: RLS activada en TODAS las tablas y SIN políticas: la clave «anon»/«authenticated» de Supabase (la que iría en
-- una web) no puede leer ni escribir nada. Solo las funciones de Netlify acceden, con la cadena de conexión secreta
-- (DATABASE_URL, rol propietario «postgres»), guardada en las variables de entorno de Netlify. Nunca en el repo ni en la web.

create table if not exists clinics (
  slug text primary key check (slug ~ '^[a-z0-9]([a-z0-9-]{0,58}[a-z0-9])?$'),
  name text not null,
  email text not null,
  origins jsonb not null,               -- ["https://web-de-la-clinica.es"]
  token_hash text not null,             -- sha-256 del token de la clínica (el token nunca se guarda en claro)
  cfg jsonb not null,                   -- horario {m1,m2,a1,a2,paso,dias}
  motivos jsonb not null,
  retention_days integer not null default 365,
  max_days integer not null default 60,
  min_notice_min integer not null default 120,
  created text not null
);
create table if not exists patients (
  slug text not null references clinics(slug) on delete cascade,
  id text not null, n text not null, t text not null default '', m text not null default '', e text not null default '',
  src text not null default 'app', created text not null,
  primary key (slug, id)
);
create table if not exists treatments (
  slug text not null references clinics(slug) on delete cascade,
  id text not null, n text not null, m integer not null default 30, p text not null default '',
  ord bigserial,
  primary key (slug, id)
);
create table if not exists citas (
  slug text not null, id text not null, p text not null, t text not null default '',
  d text not null, h text not null, dur integer not null, n text not null default '', mo text not null default '',
  ok text not null default '', src text not null default 'app', consent text, created text not null, updated text not null,
  primary key (slug, id),
  foreign key (slug, p) references patients(slug, id) on delete cascade
);
-- un solo gabinete: una cita activa por hora exacta (k = cancelada, n = no vino: no ocupan hueco)
create unique index if not exists citas_hueco on citas(slug, d, h) where ok not in ('k', 'n');
create index if not exists citas_dia on citas(slug, d);
create index if not exists pac_tel on patients(slug, t);
-- límite de peticiones por IP (en serverless no hay memoria compartida). La clave es un hash, no la IP.
create table if not exists rate_limits (key text primary key, n integer not null, reset_at timestamptz not null);

alter table clinics enable row level security;
alter table patients enable row level security;
alter table treatments enable row level security;
alter table citas enable row level security;
alter table rate_limits enable row level security;
-- sin políticas = denegado para anon/authenticated. Además se retiran los permisos por si alguien añade políticas por error.
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on clinics, patients, treatments, citas, rate_limits from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on clinics, patients, treatments, citas, rate_limits from authenticated;
  end if;
end $$;
