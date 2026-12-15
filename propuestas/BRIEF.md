# Propuestas web para negocios de Barcelona sin web

Brief para la sesión que construye las demos (15/12/2026).

## Objetivo
Una web-demo de una sola página por negocio, con 3D **ultra realista**, para enviar como propuesta por correo.
- Clínicas: con sistema de **citas**. Oficios sin citas: botón de **presupuesto** (llamada o WhatsApp).
- Solo negocios **sin web propia** (comprobado con búsqueda; Clínica Dental Kane se descartó porque sí tiene: clinicakane.com).

## Negocios (datos de Google Maps a 15/12/2026; no inventar nada más)
| slug | Negocio | Dirección | Teléfono | Google | Tipo |
|---|---|---|---|---|---|
| clinisport-barcelona | Clinisport Barcelona (fisioterapia deportiva y readaptación) | Carrer de París, 138, local izq., 08036 (Eixample) | 930 09 22 83 | 5,0 · 102 reseñas | Con citas |
| veterinae | Veterinae Clínica Veterinària | Carrer de Galileu, 314, 08028 (Les Corts) | 931 87 03 20 | 4,6 · 502 reseñas | Con citas |
| tallers-angel | Tallers Àngel (taller mecánico) | Carrer de Siracusa, 11, 08012 (Gràcia) | 673 16 54 78 | 4,9 · 209 reseñas | Presupuesto, wa.me/34673165478 |
| carpinteria-el-madero | Carpintería El Madero (puertas, parquet, cocinas, armarios a medida, según su Instagram @elmaderobcn) | Carrer del Dos de Maig, 315, 08025 (Eixample) | 623 42 77 43 | 4,8 · 12 reseñas | Presupuesto, wa.me/34623427743 |

Otros sin web encontrados (reserva): Taller Alama (Bolívia 181, 933 07 27 19, 5,0 · 71), MOTORZONE (l'Olivera 1, 934 23 22 78, 4,8 · 78), Fisioterapia a domicilio Barcelona (669 56 20 59, 5,0 · 13).

## Reglas de contenido
- Sin testimonios, precios, horarios, equipo ni certificaciones inventados. Servicios genéricos y prudentes.
- Sin logos del negocio; solo su nombre. Aviso visible: «Propuesta de diseño de ViewportStudio3D · no es la web oficial de <negocio>».
- Español natural y breve, sin tono de IA. Contacto de Lucas en el pie: 3dviewportstudio@gmail.com.
- Citas (solo clínicas): widget front-end (servicio, día en los próximos 14 días sin domingos, franja, nombre, teléfono) que confirma y abre mailto/WhatsApp con los datos. Sin backend.

## 3D ultra realista
- Lo que ya se probó: el coche `ferrari.glb` de three.js con fondo hecho a mano quedó plano y "de plástico"; un garaje construido con cajas tampoco es realista. **Descartado.**
- Camino elegido: **fondo fotográfico real con HDRI** proyectado al suelo (`GroundedSkybox` de three.js) + el mismo HDRI como luz (PMREM), pintura con clearcoat, cristal con transmisión, ACES, sombra de contacto bajo el modelo.
  - Taller: HDRI `autoshop_01` de Poly Haven (CC0): https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/autoshop_01_2k.hdr (también `garage`, `industrial_workshop_foundry`). El usuario quiere el fondo **como un garaje**.
  - Buscar HDRI equivalentes de Poly Haven para clínica, veterinaria y carpintería.
- Higgsfield no sirve: 0 créditos (plan gratuito).
- **Nim Video** (plugin `nim@nim`, activado en `.claude/settings.json`): úsalo para imágenes o vídeos fotorrealistas (portadas, b-roll de cada negocio). Requiere iniciar sesión en nim.video la primera vez y gasta créditos de la cuenta de Nim del usuario: avisa del coste antes de generar en serie.
- Autoalojar modelos, HDRI y vídeos en `propuestas/<slug>/assets/` (licencia libre, con atribución). Para web, HDRI de 2k o convertidos a formato ligero.

## Entregables
- `propuestas/<slug>/index.html` + `preview-desktop.png` (1440x900) y `preview-movil.png` (390x844), verificados con Playwright (sin errores de consola, 3D visible, citas funcionando).
- `propuestas/index.html`: rejilla de tarjetas con las 4 demos.
- Borradores en Gmail, **sin enviar**: no se encontró correo público de ninguno, así que van sin destinatario y con la captura adjunta. El usuario dirá «envíalos todos siempre» cuando quiera que se envíen.
- Textos de correo en la voz de Lucas (artista 3D de Barcelona, fundador de Viewport Studio 3D), revisados con la skill `autorevision-texto-humano`.
