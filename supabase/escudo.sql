-- Escudo: estado de cada usuario (consentimiento, prueba y suscripción).
-- Ejecutar una vez en Supabase → SQL Editor.
-- El servidor escribe con la service role (que ignora RLS); el navegador nunca escribe aquí.

create table if not exists public.escudo_users (
  user_id                uuid primary key references auth.users (id) on delete cascade,
  consent_at             timestamptz not null,
  trial_start            timestamptz not null default now(),
  plan                   text not null default 'trial' check (plan in ('trial', 'basic', 'pro')),
  stripe_customer_id     text unique,
  stripe_subscription_id text unique,
  status                 text not null default 'trialing'
                           check (status in ('trialing', 'active', 'past_due', 'unpaid', 'canceled', 'incomplete', 'incomplete_expired', 'paused')),
  current_period_end     timestamptz,
  updated_at             timestamptz not null default now()
);

alter table public.escudo_users enable row level security;

-- Cada usuario autenticado solo puede LEER su propia fila. No hay políticas de
-- insert/update/delete: los cambios solo los hace el servidor (service role),
-- así nadie puede alargarse la prueba ni cambiarse el plan desde el navegador.
drop policy if exists "escudo: leer mi fila" on public.escudo_users;
create policy "escudo: leer mi fila"
  on public.escudo_users for select
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.escudo_users from anon;
revoke insert, update, delete on public.escudo_users from authenticated;
grant select on public.escudo_users to authenticated;

-- Mantiene updated_at al día.
create or replace function public.escudo_touch() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists escudo_touch on public.escudo_users;
create trigger escudo_touch before update on public.escudo_users
  for each row execute function public.escudo_touch();

-- Huellas de email que ya usaron la prueba gratis (impide repetirla tras borrar la cuenta).
-- Solo se guarda HMAC-SHA256(email, ESCUDO_EMAIL_PEPPER): sin el pepper del servidor no se puede
-- saber a qué email corresponde. No está ligada al usuario, así que sobrevive al borrado RGPD.
create table if not exists public.escudo_trials (
  email_hash  text primary key,
  trial_start timestamptz not null default now()
);
alter table public.escudo_trials enable row level security;
-- Sin políticas: nadie salvo la service role puede leerla ni escribirla.
revoke all on public.escudo_trials from anon, authenticated;
