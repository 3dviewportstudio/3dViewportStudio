# Servidor de citas en Netlify + Supabase · LEEME técnico

La misma API que `backend/server.js` (rutas, respuestas, códigos de error, CORS por origen, token por clínica, límites de
peticiones, conservación y validaciones), pero como **Netlify Function** con la base de datos en **Supabase (Postgres)**.
La web (`cita/api.js`) y la app de gestión funcionan sin cambios: solo cambia `api_url`.
La guía para el usuario, paso a paso, está en [GUIA-PASO-A-PASO.md](GUIA-PASO-A-PASO.md).

## Piezas
| Archivo | Qué hace |
|---|---|
| `lib/core.mjs` | Toda la lógica (Request → Response). Igual que `server.js`, en Postgres. |
| `lib/db.mjs` | Conexión con `DATABASE_URL` (pooler de Supabase, modo Transaction, `prepare:false`). |
| `netlify/functions/api.mjs` | Función en `/api/*` y `/health`. |
| `netlify/functions/purga.mjs` | Función programada diaria: borra citas y pacientes según la conservación de cada clínica. |
| `schema.sql` | Tablas, índices (una cita activa por hora) y **RLS activada sin políticas**. |
| `cli.mjs` | Alta de clínicas, token, orígenes, purga, copia JSON (se usa en tu ordenador). |
| `n8n/` | Flujo de ejemplo: aviso a la clínica y recordatorio 24 h antes (emails desactivados). |
| `dev-server.mjs` | Servidor local para probar sin Netlify. |
| `test/` | Pruebas con un Postgres 16 local temporal. |

## Seguridad
- **Solo las funciones tocan la base de datos**, con `DATABASE_URL` (contraseña de la base) guardada en las variables de entorno de
  Netlify. La web y la app nunca hablan con Supabase directamente ni llevan claves de Supabase.
- **RLS activada en todas las tablas y sin políticas**, y permisos retirados a `anon`/`authenticated`: aunque alguien encontrara la
  clave pública de Supabase, no puede leer ni escribir nada (probado en `test/unit.mjs`).
- Token por clínica guardado como hash SHA-256. Comparaciones en tiempo constante.
- Límite de peticiones en la tabla `rate_limits` (en serverless no hay memoria compartida); la clave es un hash, no la IP.
- Reservas del mismo día de una en una (bloqueo `pg_advisory_xact_lock`) + índice único: dos reservas simultáneas al mismo hueco → una
  entra y la otra recibe «ocupado» (probado con 8 a la vez).
- Avisos a n8n firmados con HMAC-SHA256 (`X-Citas-Ts`, `X-Citas-Firma`); la comprobación de n8n antes del recordatorio
  (`GET /api/<slug>/hook/citas/<id>`) exige firma de menos de 5 minutos.
- Logs sin datos personales (ni nombres, ni teléfonos, ni emails, ni IP).

## RGPD (díselo a la clínica; revisar con su asesor)
- **Región UE**: crea el proyecto de Supabase en una región de la UE (p. ej. Frankfurt `eu-central-1`). Pon también las funciones
  de Netlify en una región de la UE si tu plan lo permite (Site configuration → Functions → Region); si no, se ejecutan en EE. UU. y
  hay **transferencia internacional**: revisar con el asesor (cláusulas contractuales tipo / Data Privacy Framework).
- **Encargados del tratamiento**: Supabase, Netlify, el proveedor de n8n (o tu servidor si lo alojas tú) y el de email. Hace falta
  **contrato de encargado** con la clínica (art. 28 RGPD) y aceptar los DPA de cada proveedor. La clínica es la responsable.
- **Conservación**: cada clínica tiene `retention_days` (por defecto 365); la función `purga` borra a diario. El texto legal de la
  web lo explica (sale de `api_retention_days` del JSON de la clínica).
- **Copias**: Supabase hace copias diarias en los planes de pago; en el gratuito no. Además, `node cli.mjs backup` genera una
  copia JSON (contiene datos personales: guárdala cifrada y bórrala según el plazo).
- **Datos de salud**: solo se pide un motivo general de una lista; no meter diagnósticos ni notas clínicas en las notas.

## Probar en local
```bash
cd backend-netlify && npm ci
bash test/run-tests.sh          # Postgres 16 local temporal: pruebas propias + e2e completo del backend con Playwright
```
Requiere Postgres 16 instalado (`initdb`, `pg_ctl`) y Playwright con Chromium.
