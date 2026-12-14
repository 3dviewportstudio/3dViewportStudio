---
name: clinica-web-demo
description: Crea rápido y bien la web demo (borrador para que la clínica dé el OK antes de pagar) de una clínica de Rubí (dentista, fisio, psicología, centro médico). Cada clínica recibe una plantilla distinta (6 estilos x 4 composiciones). Úsala cuando el usuario pida "haz la web de <clínica>", "hacemos otra clínica" o "la siguiente clínica".
---

# Web demo de clínica (una plantilla distinta por clínica)

Misma estructura y funciones en todas (Tratamientos / Primera visita / Contacto, formulario de cita que copia el mensaje, menú móvil, scrollspy, mapa, sonrisa de líneas finas solo en dentistas). **La estética cambia por clínica**: `build.py` asigna a cada una una combinación distinta (secuencia fija `SECUENCIA`: dos clínicas consecutivas nunca comparten estilo ni composición) y la guarda en `clinics/_asignadas.json`. `python build.py --asignar` lo regenera desde cero con todas las de `clinics/` (La Serreta primero = equilibrium/bl).
- **Estilos** (`themes/*.json`, colores + tipografías): `equilibrium` (oscuro verde azulado con vídeo, el aprobado para La Serreta), `crema` (Fraunces), `clinico` (azul claro, Manrope), `salvia` (Instrument Serif), `noche` (azul noche + ámbar, Bricolage), `coral` (DM Serif Display).
- **Composiciones** (`layouts.css`, solo escritorio): `bl` (texto abajo-izquierda), `center` (centrado), `split` (texto centrado a la izquierda), `top` (texto arriba, tarjeta abajo-izquierda). 6 x 4 = 24 combinaciones, todas revisadas con capturas y `qa.js`. En móvil las 4 composiciones son iguales (solo cambia el estilo).
- Solo `equilibrium` lleva vídeo de fondo; los demás son CSS puro (se ven completos en capturas).
- Para forzar una: `"template": "crema/center"` en el JSON (no se guarda en el registro; sirve para probar las 24 sin ensuciar `_asignadas.json`). Para otro estilo nuevo: copia un `themes/*.json` y añádelo a `THEMES` en `build.py`.

## Archivos
- `cita/`: diálogo «Pedir cita» en dos modos: `copiar.*` (el de siempre, copia el mensaje) y `api.*` (versión automática, se usa si el JSON trae `api_url`). Sin `api_url` la web sale idéntica.
- `template.html`: plantilla con `{{PLACEHOLDERS}}` y colores por variables CSS (`--bg`, `--fg`, `--accent`…). `arcs/smile.svg`: sonrisa (solo `type: dentista`).
- `build.py <clinics/slug.json> [out_dir]`: rellena la plantilla (salida por defecto `./out/<slug>/index.html`).
- `qa.js <index.html> <dir_shots>`: prueba con Playwright (menú, scroll, formulario, enfoque, mapa, desbordes en 1440/390/320, errores). Debe dar `errors []` y todos los `overflow false`.
- `clinics/*.json`: 16 clínicas de Rubí (nombre, tipo, dirección, teléfono, `note` con su problema web). **Solo La Serreta tiene datos completos**; las demás tienen lo básico.
- `layout_check.js <dir con subcarpetas/index.html>`: solapes tag/titular/texto/botones/tarjeta/sonrisa, titular >2 líneas, tag estirado y desborde en 1440x900, 1280x720, 1100x700, 390 y 320. Debe dar `PROBLEMAS 0`.
- Capturas: usa Playwright con `emulateMedia({reducedMotion:'reduce'})` (si no, las animaciones de entrada salen borrosas); o `python <skills>/motionsites-web-builder/scripts/shoot.py index.html dir/ --wait 4`.

## Flujo (hazlo todo seguido, sin preguntar)
1. **Datos reales** de la clínica con Firecrawl: `firecrawl_search "<nombre> Rubí horario tratamientos"` y `firecrawl_scrape` de su ficha en Doctoralia (servicios, nº de opiniones/nota) y Facebook (teléfono/email). Contrasta el teléfono con el JSON. Si el dominio propio está muerto, **no uses emails de ese dominio**.
2. **Completa el JSON** (`clinics/<slug>.json`): `services` (lista literal de la ficha), `services_source`, `services_total`, `private_only`, `rating {score,count,source,url,date}`, `horario` (solo si está publicado; si no, `null`). **Nunca inventes** servicios, horarios, precios, años ni opiniones. Los huecos se quedan en «consúltalo por teléfono».
3. `python build.py clinics/<slug>.json` → revisa que no quede `{{...}}`.
4. `node qa.js <out>/index.html <out>` y corrige hasta `errors []`.
5. **REGLA OBLIGATORIA: captura y MIRA con Read (PNG) antes y después de cada cambio** (escritorio 1440x900, móvil 390x844, formulario a 320, menú móvil y diálogo de cita). Nada se da por arreglado sin verlo; si falla, corrige y repite (hasta 3 rondas). Pasa también `layout_check.js`. Para cambios de plantilla/estilos, genera las 24 combinaciones (`template`) y mira el hero de todas y la página completa de al menos una por estilo. Comprueba: titular sin romperse en 3 líneas, nada cortado a 320 px, **texto legible en estilos claros** (contraste) y que no se parezca a la de otra clínica ya hecha.
6. Entrega con `SendUserFile`: `index.html` + captura desktop + captura mobile, caption corto.

## Límites y advertencias (repítelas siempre)
- Con el estilo `equilibrium`, en el sandbox **el vídeo de fondo no carga** (cloudfront bloqueado): solo se ve el degradado. Díselo al usuario; que lo compruebe en su navegador.
- El formulario **no envía nada**: copia el mensaje o llama. Para enviar de verdad hace falta email o WhatsApp de la clínica (pídelo en la llamada).
- Valoración y servicios son datos de terceros (Doctoralia): salen marcados «pendiente de confirmar por la clínica». Pide a la clínica horario y lista final.
- Tipos no dentales (`fisio`, `psico`, `medico`): sin sonrisa, logo neutro y titulares neutros («Tu fisioterapia», «Un espacio para ti», «Tu centro médico»); no prometas resultados ni tratamientos.
- Dirección dudosa en el JSON (`note`): pon `"address_unconfirmed": true` y la web muestra «(dirección por confirmar)». Hoy: Sazuri Medi. Natx solo tiene WhatsApp (640 571 626) pero la web dice «llamar»: pendiente de decidir con la clínica.
- Los diálogos y el menú móvil deben ser opacos: el tema define `.glass` con casi 0 de opacidad, por eso `.dlg.glass` y `.mmenu.glass` fijan fondo propio.
- Mantén siempre el aviso «Propuesta de diseño (borrador) · No es la web oficial de la clínica».

## Web pública con motion (en prueba con La Serreta)
- `python build.py clinics/<slug>.json [out_dir] --motion` → `index-motion.html` (no sustituye a `index.html`). Misma web (colores, tipografías, composición, aviso de borrador, aviso legal, reseñas tal cual, `noindex`, reserva con o sin servidor) con movimiento añadido: entrada escalonada del hero y la sonrisa, aparición al hacer scroll (50 ms entre elementos), cabecera compacta al bajar, diálogos «Pedir cita» y aviso legal animados, confirmación animada, pastilla bajo el día y la hora elegidos (con servidor), hover/tap y toasts.
- Archivos: `motion/web.css` (solo añade; oculta lo que entra **solo** con `html.mo`, que pone JS) y `motion/motion-web.js` (usa el núcleo `motion-app.js`). Mejora progresiva: sin JS o si falla, todo se ve (la clase `mo` se quita sola a los 2,5 s). Solo transform/opacity, sin blur; con reduced-motion no hay movimiento.
- QA: `node motion/web_qa.js clinics/<slug>.json <dir>` (Pixel 7 táctil CPU 4x, 320, 1440, reduced-motion, sin JS, reserva real con servidor local, hoja `hoja-web.png`) → `errores [] fallos []`; además `qa.js` y `layout_check.js` sobre el `index-motion.html`. Mira las capturas.
- Demo: `motion/demo/centre-dental-la-serreta/index-motion.html` y `web-*.jpg`. Pendiente de que el usuario la apruebe antes de generarla para las demás.

## App de gestión (agenda del propio negocio)
- `python build_app.py clinics/<slug>.json [out_dir]` → `gestion.html` con el mismo estilo que su web (usa `_asignadas.json`: ejecuta antes `build.py`). Para las 16: `for f in clinics/[a-z]*.json; do python build_app.py $f; done`.
- Incluye: Hoy (resumen en tarjetas), Agenda día/semana con huecos libres (solo si la clínica pone su horario en «Ajustes»; no viene rellenado), pacientes con historial, tratamientos (lista pública marcada «pendiente de confirmar»), estados Pendiente/Confirmada/Atendida/No vino, aviso de solapes, «Recordar» por WhatsApp (abre wa.me con el texto), CSV, copia/restaurar .json. Datos de ejemplo solo con el botón y marcados «EJEMPLO».
- Borrar/restaurar/cargar ejemplo/desconectar piden confirmación con un `<dialog id="dq">` propio (función `ask()`), nunca `confirm()`/`alert()` nativos: en visores móviles y WebViews se bloquean y no dejan borrar. Tras borrar sale «Deshacer» 6 s. Las pruebas fallan si aparece un diálogo nativo.
- QA: `node app_qa.js <gestion.html> <dir> <etiqueta>` (1440 y 390, flujo completo, contraste ≥4.5) → debe dar `errores [] fallos []`; mira las capturas con Read.
- **Límites (díselos al usuario): las citas NO son automáticas.** Sin servidor: no envía nada solo (ni WhatsApp ni email), los datos viven solo en ese navegador (si borran el navegador se pierden: que descarguen copia) y no se comparte entre ordenadores ni con la web pública. Para reservas reales desde la web está la **versión automática** (abajo), que se presupuesta aparte.

### Variante con motion design (en prueba con La Serreta)
- `python build_app.py clinics/<slug>.json [out_dir] --motion` → `gestion-motion.html` (no sustituye a `gestion.html`: se generan las dos para comparar). Sidebar oscura flotante tipo píldora (en móvil, barra inferior), panel claro con tarjetas, banner con el mismo cielo de la web, cifras grandes, avatares de iniciales, chips de estado, barras «Próximos 7 días».
- **Misma lógica**: `build_app.py` copia tal cual el `<script>` y los `<dialog>` de `app_template.html` (localStorage `gestion:<slug>`, validaciones, servidor…) y encima pone una capa visual que envuelve `draw()` y `tab()`. Un arreglo en `app_template.html` vale para las dos.
- Colores derivados del estilo de la clínica (`themes/*.json`): tinta = fondo oscuro de la web, acento = `accent`, y tonos de texto calculados para contraste ≥4.8 sobre blanco/papel. Sirve para los 6 estilos.
- `motion/`: `motion-app.js` (módulo único: tokens 150/250/400 ms, springs, stagger 50 ms; `pageTransition`, `staggerIn`, `countUp`, `slidingPill`, `tooltip`, `dialogs`, `listDiff` (entrada/salida/FLIP), `toast`, `fillBars`, `hoverTap`), `vendor.min.js` (Motion 15.0.2 `animate` mini + `stagger`/`inView`/`spring`, ~15 KB) e `icons.json` (lucide 1.91.0). Todo se incrusta: HTML único, sin CDN. Transición de sección: indicador y contenido cambian a la vez; entrada 220 ms (opacity + 8 px); blur ≤2 px solo en escritorio con ratón; en móvil el indicador salta con un «pop» (no desliza) y sin resaltado de toque. Con `prefers-reduced-motion` solo hay fundidos.
- Rehacer el bundle (solo si se cambian versiones o iconos): `cd motion && npm ci && npm run build` (esbuild 0.28.2). `node_modules` no se sube.
- Móvil lento: `node motion/motion_touch_qa.js <gestion-motion.html> <dir> m` (Pixel 7 + CPU 4x): indicador y sección siempre iguales, sin blur en móvil y 0 elementos a medias.
- Campos fecha/hora/select: `node motion/motion_inputs_qa.js <gestion-motion.html> <dir>` (320/360/390/412: texto entero y ≥128 px, sin scroll).
- Filas de cita en móvil: `node motion/motion_rows_qa.js <gestion-motion.html> <dir>` (los 5 estados a 390 y 320: chip sin solapar la papelera, papelera ≥40 px, sin scroll ni transform residual). Ojo: el chip «Atendida» lleva clase `tag x`; los estilos de la papelera van siempre con `button.x`.
- QA: `node app_qa.js <gestion-motion.html> <dir> motion` (igual que la normal) **y** `node motion/motion_qa.js clinics/<slug>.json <dir>` (secciones 1440/390, fotogramas de transiciones, diálogo, crear/editar/borrar, validación, tooltips ratón/teclado, reduced-motion, servidor local real, hoja `hoja-transiciones.png`). Deben dar `errores [] fallos []`. Mira las capturas.
- Demo y hoja de La Serreta: `motion/demo/centre-dental-la-serreta/`. Para las demás: `for f in clinics/[a-z]*.json; do python build_app.py $f --motion; done` (antes `build.py`), y revisa capturas de al menos un estilo claro.

## Versión automática (extra de pago, `backend/`)
Reserva real desde la web + recepción en la app. **Preparada, no desplegada.** Detalle en `backend/DEPLOY.md` (pasos, coste, copias, HTTPS) y `backend/LEEME.md` (probar en local).
- **Cómo activarla para una clínica** (solo cuando diga que sí y firme el contrato de encargado del tratamiento): 1) servidor desplegado con HTTPS (uno para todas); 2) `node backend/cli.js add-clinic <slug> --email … --origin https://su-web --type <tipo>` → token (se ve una vez; entregarlo en persona); 3) en `clinics/<slug>.json`: `api_url`, `api_provider`, `api_retention_days`, `email` → `python build.py …`; 4) en su `gestion.html`: Ajustes → «Conectar con servidor» y poner el horario.
- **Si el servidor no responde** (en 4 s, sin red, o `api_url` que el móvil no ve, p. ej. localhost): «Pedir cita» pasa solo a un modo de respaldo con aviso discreto (sin día/hora; nombre, teléfono, motivo y preferencia → mensaje preparado para copiar o llamar) y «Volver a intentarlo» recupera el modo normal. Si falla al enviar, avisa «No hay conexión… Tu cita no se ha enviado» con enlace para preparar el mensaje. Lo prueba `motion/web_qa.js` (servidor que rechaza y que no contesta).
- **Qué cambia**: la web muestra días y huecos libres reales, casilla de consentimiento con enlace al texto legal, honeypot y mensajes claros (hueco ocupado, sin conexión, demasiados intentos); la privacidad pasa a indicar responsable, finalidad, base jurídica, destinatarios (proveedor técnico = encargado), conservación y derechos (lo que no se sabe sale «pendiente»). La app guarda en el servidor, muestra «Pendiente (web)» y avisa de reservas nuevas (revisa cada 60 s). Sin conectar, sigue en modo local con su aviso.
- **Precio orientativo**: ~300 € de alta + 15 €/mes por clínica. Coste: 4-10 €/mes de servidor para todas (ver tabla en DEPLOY.md).
- **Límites (díselos)**: un solo gabinete (una cita por hora exacta), la clínica confirma por teléfono, sin recordatorios automáticos ni WhatsApp, un token por clínica (sin usuarios), emails solo si se configura Resend (empresa de EE. UU.: revisar transferencia), textos legales orientativos (abogado/gestoría).
- **QA**: `node backend/test/e2e.js` (servidor local en puerto libre y BD temporal, Playwright 1440 y 390) → `errores de consola [] fallos []`; mira las capturas de `backend/docs/capturas/` con Read. No envía emails ni llama a servicios externos.

## Netlify + Supabase + n8n + Cloudflare (preparado, no desplegado)
- `backend-netlify/`: la misma API que `backend/server.js` como Netlify Function con Postgres de Supabase (RLS activada sin políticas; solo las funciones acceden con `DATABASE_URL` en las variables de Netlify). `cli.mjs` da de alta clínicas. Guía para el usuario: `backend-netlify/GUIA-PASO-A-PASO.md`; técnica y RGPD: `backend-netlify/LEEME.md`.
- `backend-netlify/n8n/`: flujo de ejemplo (aviso a la clínica y recordatorio 24 h antes, firmado con HMAC, emails desactivados).
- `netlify-web/publicar.py clinics/<slug>.json [salida] --api https://… [--motion]`: carpeta publicable por clínica (web + `/gestion/` + `netlify.toml` con CSP, noindex y cabeceras de seguridad). Dominio: `netlify-web/CLOUDFLARE.md` (a nombre de la clínica).
- QA (Postgres 16 local temporal, sin Supabase ni Netlify reales): `bash backend-netlify/test/run-tests.sh` (pruebas propias + el e2e completo de `backend/test/e2e.js` con `E2E_IMPL=netlify`) y `node netlify-web/test_publicar.js` (con `DATABASE_URL` de `backend-netlify/test/pg-local.sh`). Deben dar 0 fallos.

## Respuesta al usuario (CLAUDE.md)
Corta (≤3 frases): fallos primero, y cierra con el siguiente paso para hoy y el dato que falta (normalmente horario/tratamientos y email o WhatsApp de la clínica). Tarjeta/resumen y archivos con `SendUserFile`.

## Reseñas (sección #opiniones)
- Campos: `reviews` [{text, author, date, verified?}], `reviews_source` {name, url, consulted, note?}; sin reseñas no se pinta. `note` se añade a la nota de la sección (úsala para avisar de negativas recientes; no se ocultan).
- Fuente: Doctoralia si tiene opiniones; si no, Google Maps vía Firecrawl Alexandria `firecrawl-maps` (`businesses/search` con country es + locality Rubí → `businesses/reviews` con `sort newest` y otra con `sort lowest` para ver negativas). Usa `original_text` si existe (nunca la traducción). Comprueba dirección/teléfono antes de usarla.
- Texto literal (solo se unen los saltos de línea), autor como lo publica la fuente, fecha; `verified` solo si la fuente dice «cita verificada». Máx. 6 positivas recientes.

## Ideas de mejora ya detectadas
Comentarios de pacientes (pedir permiso), vídeo propio de la clínica, fotos reales del local (si las dan), conectar el formulario a su email/WhatsApp.

## Legal (revisar siempre antes de enseñar o publicar)
- Las demos llevan `noindex`, el aviso «No es la web oficial» y un diálogo «Información legal» (aviso legal LSSI, privacidad RGPD/LOPDGDD, cookies) con los datos desconocidos marcados «pendiente». Son textos orientativos: los debe revisar un abogado o gestoría y rellenar la clínica (razón social, NIF, email, registro sanitario, colegiación).
- No se inventan datos legales. Las reseñas son de terceros: texto literal, autor y fuente enlazada; si la clínica no las quiere, se quitan.
- Las apps de gestión muestran un aviso: no meter datos reales de pacientes (datos de salud, sin cumplimiento RGPD en esta versión).
- Hay que corregir antes de publicar: tipografías de Google Fonts (alojarlas en local) y vídeo externo del estilo equilibrium; publicidad sanitaria sujeta a la normativa del Departament de Salut. Con la versión automática: contrato de encargado de tratamiento firmado y datos legales de la clínica rellenados antes de recibir reservas reales.
- No enviar las demos por correo masivo (LSSI art. 21): contacto por teléfono o en persona, y enseñarla en privado.
