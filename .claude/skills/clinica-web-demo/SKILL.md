---
name: clinica-web-demo
description: Crea rápido y bien la web demo (borrador para que la clínica dé el OK antes de pagar) de una clínica de Rubí (dentista, fisio, psicología, centro médico) con la plantilla oscura "Equilibrium" ya aprobada. Úsala cuando el usuario pida "haz la web de <clínica>", "hacemos otra clínica" o "la siguiente clínica".
---

# Web demo de clínica (plantilla Equilibrium, ya aprobada)

Plantilla oscura verde azulado, cristal líquido, hero abajo-izquierda, sonrisa de líneas finas (solo dentistas), secciones Tratamientos / Primera visita / Contacto, formulario de cita (copia mensaje, no envía), menú móvil, scrollspy, enlace al mapa. Lo aprobó el usuario con La Serreta; **no cambies estética, colores, tipografía ni la sonrisa** salvo que lo pida.

## Archivos
- `template.html`: plantilla con `{{PLACEHOLDERS}}`. `arcs/smile.svg`: sonrisa (solo `type: dentista`).
- `build.py <clinics/slug.json> [out_dir]`: rellena la plantilla (salida por defecto `./out/<slug>/index.html`).
- `qa.js <index.html> <dir_shots>`: prueba con Playwright (menú, scroll, formulario, enfoque, mapa, desbordes en 1440/390/320, errores). Debe dar `errors []` y todos los `overflow false`.
- `clinics/*.json`: 16 clínicas de Rubí (nombre, tipo, dirección, teléfono, `note` con su problema web). **Solo La Serreta tiene datos completos**; las demás tienen lo básico.
- Capturas: `python <skills>/motionsites-web-builder/scripts/shoot.py index.html dir/ --wait 4`.

## Flujo (hazlo todo seguido, sin preguntar)
1. **Datos reales** de la clínica con Firecrawl: `firecrawl_search "<nombre> Rubí horario tratamientos"` y `firecrawl_scrape` de su ficha en Doctoralia (servicios, nº de opiniones/nota) y Facebook (teléfono/email). Contrasta el teléfono con el JSON. Si el dominio propio está muerto, **no uses emails de ese dominio**.
2. **Completa el JSON** (`clinics/<slug>.json`): `services` (lista literal de la ficha), `services_source`, `services_total`, `private_only`, `rating {score,count,source,url,date}`, `horario` (solo si está publicado; si no, `null`). **Nunca inventes** servicios, horarios, precios, años ni opiniones. Los huecos se quedan en «consúltalo por teléfono».
3. `python build.py clinics/<slug>.json` → revisa que no quede `{{...}}`.
4. `node qa.js <out>/index.html <out>` y corrige hasta `errors []`.
5. **Mira las capturas** (desktop, mobile, formulario) con Read antes de entregar: titular sin romperse en 3 líneas, nada cortado a 320 px.
6. Entrega con `SendUserFile`: `index.html` + captura desktop + captura mobile, caption corto.

## Límites y advertencias (repítelas siempre)
- En el sandbox **el vídeo de fondo no carga** (cloudfront bloqueado): solo se ve el degradado. Díselo al usuario; que lo compruebe en su navegador.
- El formulario **no envía nada**: copia el mensaje o llama. Para enviar de verdad hace falta email o WhatsApp de la clínica (pídelo en la llamada).
- Valoración y servicios son datos de terceros (Doctoralia): salen marcados «pendiente de confirmar por la clínica». Pide a la clínica horario y lista final.
- Tipos no dentales (`fisio`, `psico`, `medico`): sin sonrisa y con logo neutro; revisa que el titular encaje y no prometas tratamientos.
- Mantén siempre el aviso «Propuesta de diseño (borrador) · No es la web oficial de la clínica».

## Respuesta al usuario (CLAUDE.md)
Corta (≤3 frases): fallos primero, y cierra con el siguiente paso para hoy y el dato que falta (normalmente horario/tratamientos y email o WhatsApp de la clínica). Tarjeta/resumen y archivos con `SendUserFile`.

## Ideas de mejora ya detectadas
Comentarios de pacientes (pedir permiso), vídeo propio de la clínica, fotos reales del local (si las dan), conectar el formulario a su email/WhatsApp.
