# Versión automática: cómo ponerla en marcha

Servidor de citas para las webs de clínicas: la web muestra los huecos libres reales y guarda la reserva, y la app de gestión la recibe como «Pendiente (web)». Es un solo `server.js` (Node 22.13 o superior, sin dependencias) con base de datos SQLite. **Un solo servidor sirve a todas las clínicas** (cada una con su `slug`, su token y su dominio).

> Nada de esto está desplegado. Este documento es lo que tienes que hacer tú cuando una clínica diga que sí.

## Lo que tienes que hacer tú (en orden)

1. **Papeles con la clínica (antes de tocar datos reales).**
   - Firma un **contrato de encargado del tratamiento** (art. 28 RGPD) entre la clínica (responsable) y tú (proveedor técnico). Que lo revise su gestoría o un abogado.
   - Pide los datos que faltan en el texto legal: razón social, NIF, email de contacto para privacidad y plazo de conservación de las citas.
   - Guarda en tu registro de actividades de tratamiento (como encargado) qué datos tratas y dónde están.
2. **Elige dónde alojarlo**, con el servidor en la UE (más abajo tienes 4 opciones y su coste).
3. **Dominio con HTTPS**: por ejemplo `citas.tudominio.es`. HTTPS es obligatorio (el servidor rechaza HTTP si `REQUIRE_HTTPS=1`).
4. **Despliega** con el `Dockerfile` de esta carpeta y un **disco persistente** montado en `/data`.
5. **Da de alta la clínica** (en el servidor):
   ```bash
   node cli.js add-clinic centre-dental-la-serreta --name "Centre Dental La Serreta" \
     --email email-de-la-clinica@... --origin https://dominio-de-su-web.es --type dentista --retention 365
   ```
   El token sale **una sola vez**. Dáselo a la clínica en persona o por teléfono (no por email) y guárdalo en tu gestor de contraseñas. Si se pierde: `node cli.js rotate-token <slug>`.
6. **Regenera su web en modo automático.** En `clinics/<slug>.json` añade:
   ```json
   "api_url": "https://citas.tudominio.es",
   "api_provider": "Tu nombre o empresa, NIF",
   "api_retention_days": 365,
   "email": "email de la clínica para privacidad"
   ```
   y ejecuta `python build.py clinics/<slug>.json`. Sin `api_url` la web sigue igual que siempre (copiar mensaje). Publica la web en el dominio que pusiste en `--origin` (si cambia, `node cli.js set-origins <slug> --origin https://...`).
7. **En la app de gestión de la clínica**: Ajustes → «Conectar con servidor» → dirección y token → Conectar. Después, **pon el horario** (sin horario la web dice «reserva online aún no disponible»).
8. **Emails (opcional).** Crea una cuenta en Resend, verifica el dominio del remitente, acepta su contrato de encargado (DPA) y pon `RESEND_API_KEY` y `MAIL_FROM` como secretos de la plataforma. Sin clave no se envía nada: solo se anota en el log. Resend es una empresa de EE. UU.: indica en el texto legal la garantía de la transferencia o no actives los emails.
9. **Copias de seguridad** (abajo) y una **prueba real**: reserva desde la web, mírala en la app, confírmala y bórrala.

## Opciones de despliegue

En todas: imagen del `Dockerfile` (carpeta `backend/`), disco persistente en `/data`, variables de `.env.example` en el panel (los secretos, solo en el panel; nunca en el repositorio).

### A. VPS propio (el más barato con varias clínicas)
Hetzner, OVH, Scaleway… con centro de datos en la UE. Caddy pone el HTTPS solo.
```bash
# en el VPS (Debian/Ubuntu con Docker)
docker build -t citas ./backend
docker volume create citas-data
docker run -d --name citas --restart unless-stopped -p 127.0.0.1:8080:8080 -v citas-data:/data --env-file .env citas
# Caddyfile:   citas.tudominio.es { reverse_proxy 127.0.0.1:8080 }
docker exec -it citas node cli.js add-clinic ...
```
Activa el cortafuegos (solo 22, 80 y 443) y las actualizaciones automáticas del sistema.

### B. Fly.io
```bash
cd backend && fly launch --no-deploy        # región europea (p. ej. cdg París o ams Ámsterdam)
fly volumes create data --size 1
# en fly.toml:  [mounts] source="data" destination="/data"   y   internal_port = 8080
fly secrets set RESEND_API_KEY=... MAIL_FROM="Citas <citas@tudominio.es>"
fly deploy && fly certs add citas.tudominio.es
fly ssh console -C "node cli.js add-clinic ..."
```
Una sola máquina (SQLite no se reparte entre varias).

### C. Railway
Nuevo proyecto desde el repositorio → carpeta raíz `backend` (usa el Dockerfile) → añade un **Volume** montado en `/data` → variables → dominio propio. Para la CLI: `railway ssh` y `node cli.js ...`.

### D. Render
Web Service tipo Docker (carpeta `backend`) + **Persistent Disk** en `/data` (el plan gratuito no tiene disco: los datos se perderían). La CLI se ejecuta desde la pestaña «Shell».

## Coste mensual estimado (orientativo, diciembre de 2026: comprueba el precio actual antes de presupuestar)

| Concepto | Coste aproximado |
|---|---|
| VPS pequeño en la UE (opción A) | 4-7 €/mes para todas las clínicas |
| Fly.io / Railway / Render con disco (B, C, D) | 5-10 €/mes |
| Dominio (si no tienes) | 1 €/mes |
| Resend (emails) | 0 € con poco volumen (tiene plan gratuito); de pago si se supera |
| Almacenamiento para copias (UE) | 0-2 €/mes |

Con el precio orientativo de venta (~300 € de alta + 15 €/mes por clínica), desde la primera clínica se cubre el coste; a partir de la segunda, el servidor es el mismo.

## Copias de seguridad de la base de datos

La base de datos tiene datos personales: **cifra las copias** y guárdalas en la UE.
```bash
# diaria (cron del VPS o tarea programada de la plataforma)
node cli.js backup /data/copia-$(date +%F).db          # copia consistente aunque el servidor esté funcionando
age -r <tu-clave-publica> -o copia-$(date +%F).db.age /data/copia-$(date +%F).db && rm /data/copia-$(date +%F).db
# sube el .age a tu almacenamiento (p. ej. un bucket en la UE) y conserva 30 días
```
Restaurar: para el servidor, sustituye `/data/citas.db` por la copia descifrada y arranca. **Prueba una restauración una vez al mes.**

## Seguridad que ya trae

- HTTPS obligatorio (`REQUIRE_HTTPS=1`) y cabecera HSTS.
- La web pública solo puede reservar desde el dominio de la clínica (CORS + comprobación de `Origin`); sin ese origen, 403.
- Validación estricta: nombre, teléfono, email opcional, motivo de una lista cerrada (sin texto libre de salud), día y hora que estén libres de verdad. Casilla de consentimiento obligatoria (se guarda cuándo se aceptó).
- Sin doble reserva: comprobación dentro de una transacción + índice único por clínica, día y hora.
- Campo trampa (honeypot) para bots y límite de peticiones por IP (5 reservas cada 10 min por defecto).
- Token de administración por clínica, guardado **hasheado** (SHA-256; es aleatorio de 256 bits). Bloqueo tras 10 tokens incorrectos en 15 min.
- Logs en JSON **sin datos personales** (ni nombres, ni teléfonos, ni emails, ni IP).
- Borrado automático: cada 12 h se borran las citas más antiguas que el plazo de la clínica (`--retention`, 365 días por defecto; 0 = no borrar) y los pacientes sin citas en ese plazo.
- Derechos RGPD desde la API de administración: exportar (`GET /admin/pacientes/:id/export`) y borrar (`DELETE /admin/pacientes/:id`, borra también sus citas).

## Límites (díselos a la clínica)

- Un solo gabinete: no admite dos citas a la misma hora exacta.
- Las reservas web quedan **pendientes**: la clínica confirma por teléfono. No hay recordatorios automáticos ni WhatsApp (solo el botón «Recordar», que abre WhatsApp).
- La app revisa cada 60 s si hay reservas nuevas (no hay notificaciones al móvil).
- Un token por clínica (no hay usuarios ni permisos por persona). El token se guarda en el navegador del ordenador de la clínica: no lo uses en ordenadores compartidos.
- No es una historia clínica: que no escriban diagnósticos en «Notas».
- Una sola instancia (SQLite): para muchísimo tráfico habría que pasar a PostgreSQL.
- Los textos legales son orientativos: los revisa la gestoría o el abogado de la clínica.

## API (referencia rápida)

Pública (solo desde el dominio de la clínica):
- `GET /api/:slug/config` → horario, paso, días, motivos, `hoy`.
- `GET /api/:slug/slots?date=AAAA-MM-DD` → huecos libres.
- `POST /api/:slug/citas` `{nombre, telefono, email?, motivo, fecha, hora, consentimiento:true}` → 201; 400 datos, 403 origen, 409 hueco ocupado, 429 límite.

Administración (cabecera `Authorization: Bearer <token>`):
- `GET /admin/state` (todo), `GET /admin/citas?desde=&hasta=`.
- `POST /admin/citas`, `PUT|DELETE /admin/citas/:id` (DELETE = cancelar). Estados: `''` pendiente, `w` pendiente web, `c` confirmada, `x` atendida, `n` no vino.
- `PUT|DELETE /admin/pacientes/:id`, `GET /admin/pacientes/:id/export`.
- `PUT|DELETE /admin/tratamientos/:id`, `PUT /admin/horario`, `PUT /admin/ajustes` (`retention_days`, `max_days`, `min_notice_min`, `motivos`, `email`).

Campos cortos (como la app): paciente `{n nombre, t teléfono, m email, e notas}`, cita `{p paciente, t tratamiento, d día, h hora, n notas, ok estado, mo motivo}`.
