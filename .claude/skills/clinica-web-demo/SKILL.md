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

## Respuesta al usuario (CLAUDE.md)
Corta (≤3 frases): fallos primero, y cierra con el siguiente paso para hoy y el dato que falta (normalmente horario/tratamientos y email o WhatsApp de la clínica). Tarjeta/resumen y archivos con `SendUserFile`.

## Ideas de mejora ya detectadas
Comentarios de pacientes (pedir permiso), vídeo propio de la clínica, fotos reales del local (si las dan), conectar el formulario a su email/WhatsApp.
