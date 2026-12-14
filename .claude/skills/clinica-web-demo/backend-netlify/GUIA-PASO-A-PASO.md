# Guía paso a paso (muy sencilla): webs y citas en Netlify + Supabase + n8n + Cloudflare

Piensa en una tienda: **Netlify** es el escaparate (la web) y el dependiente que atiende (la API de citas), **Supabase** es el
almacén donde se guardan las citas, **n8n** es el recadero que manda los avisos y **Cloudflare** es la dirección de la tienda (el
dominio). Nada de esto está creado todavía: aquí solo está el código. Cuentas y pagos los haces tú.

> Antes de nada: con datos reales de pacientes hace falta el **contrato de encargado del tratamiento** firmado con la clínica y los
> textos legales revisados por su asesor. Hasta entonces, prueba solo con datos inventados.

## Orden de las cuentas
1. **Supabase** (base de datos) · 2. **Netlify** (API y webs) · 3. **n8n** (avisos, opcional) · 4. **Cloudflare** (dominio, de la clínica).

## 1. Supabase: el almacén (15 min)
1. Crea cuenta en supabase.com → **New project**. Región: **Europa (Frankfurt)**. Apunta la contraseña de la base de datos.
2. Abre **SQL Editor** → pega el contenido de `backend-netlify/schema.sql` → **Run**. Crea las tablas y cierra el acceso público (RLS).
3. **Project Settings → Database → Connection string → Transaction pooler** (puerto 6543). Copia esa dirección y pon tu contraseña.
   Esa es tu `DATABASE_URL`. **Es secreta**: no la pegues en chats, webs ni en el repositorio.

## 2. Netlify: la API de citas (15 min)
1. Crea cuenta en netlify.com → **Add new site → Import from Git** → elige este repositorio y como carpeta base
   `.claude/skills/clinica-web-demo/backend-netlify` (o súbelo con `netlify deploy` desde esa carpeta).
2. **Site configuration → Environment variables**: añade `DATABASE_URL` (la del paso anterior), `REQUIRE_HTTPS` = `1`
   y `CLINIC_TZ` = `Europe/Madrid`. Si puedes, elige una región de funciones en Europa.
3. Despliega. Abre `https://TU-API.netlify.app/health`: debe decir `{"ok":true}`.

## 3. Dar de alta una clínica (5 min, en tu ordenador)
1. En una terminal, dentro de `backend-netlify`: `npm ci`, y crea un archivo `.env` copiando `.env.example` con tu `DATABASE_URL`.
2. `node --env-file=.env cli.mjs add-clinic centre-dental-la-serreta --email EMAIL-DE-LA-CLINICA --origin https://WEB-DE-LA-CLINICA --name "Centre Dental La Serreta" --type dentista`
3. Te da un **token**: es la llave de la clínica para su app de gestión. Guárdalo y entrégalo en persona (no se puede volver a ver;
   si se pierde: `rotate-token`).

## 4. Netlify: la web de cada clínica (10 min por clínica)
1. En el repo: `python netlify-web/publicar.py clinics/centre-dental-la-serreta.json publicar --api https://TU-API.netlify.app --motion`
2. Se crea `publicar/centre-dental-la-serreta/` con la web, la app (`/gestion/`) y las cabeceras de seguridad (y `noindex`).
3. En Netlify: **Add new site → Deploy manually** → arrastra esa carpeta. Te da una dirección `…netlify.app`.
4. Si esa dirección no era la del paso 3, añádela como origen, junto con las que ya tenga (la orden sustituye la lista): `node --env-file=.env cli.mjs set-origins <slug> --origin https://WEB-DE-LA-CLINICA --origin https://…netlify.app`.
5. En la app (`…/gestion/`) → Ajustes → **Conectar con servidor**: dirección de la API + token. Pon el horario real de la clínica.

## 5. n8n: avisos por email (opcional, 20 min)
Sigue `backend-netlify/n8n/LEEME.md`: importar el flujo, poner el secreto y la URL. Los emails vienen **apagados**; actívalos
cuando la clínica tenga su cuenta de correo y hayas probado con tu email. Luego añade en Netlify (API) `N8N_WEBHOOK_URL` y
`N8N_HMAC_SECRET`.

## 6. Cloudflare: el dominio (de la clínica)
Sigue `netlify-web/CLOUDFLARE.md`. El dominio va **a nombre de la clínica**. Al final, añade el dominio como origen (paso 4.4).

## Si algo falla
- La web dice «El sistema de citas no responde»: revisa `/health` de la API y que el origen de la web esté dado de alta.
- La app dice «Token incorrecto»: token mal copiado; genera otro con `rotate-token`.
- Antes de enseñar la web a nadie: sigue siendo un **borrador** (`noindex`, aviso de propuesta) hasta que la clínica diga que sí.
