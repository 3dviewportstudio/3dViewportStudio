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
- Higgsfield no sirve: 0 créditos (plan gratuito). **Nim Video descartado por el usuario: no usarlo.**

## Estilo: plantillas gratuitas de MotionSites (decisión del usuario, 15/12/2026)
Referencias elegidas por el usuario (motionsites.ai/templates/free): Honey Lab (`honey-lab`, prompt completo en `.claude/skills/motionsites-web-builder/examples/hiveform-nectar.md`), Mint Tin (`mint-tin`), Stone Mill Matcha (`stone-mill-matcha`), Pendant Lamp (`pendant-lamp`), Protein Snap Shop (`protein-snap-shop`), Puffle (`plush-shelf`), Emberbun (`burger-stack`), Seoul (`seoul-street-menu`), Alpine Tower Ride (`alpine-tower-ride`), Lantern Glow Store (`lantern-glow-store`), Casebook (`casebook`), Abyssal Ink Reveal (`abyssal-ink-reveal`), Cherry Float (`cherry-float-build`), Vineyard Ops (`vineyard-ops`). Del sector, también: `car-configurator`, `superbike-showroom`, `cozypaws`, `health-portal`, `prosthetics-hero`, `custom-spaces`.
- Patrón común: portada de una pantalla con **un objeto fotorrealista protagonista** en el centro, tipografía enorme partida por detrás, interfaz mínima tipo HUD y una entrada escalonada al cargar.
- Los prompts son gratis, pero solo aparecen al pulsar «Copy Prompt» en `https://motionsites.ai/design/<slug>`. Cópialos con Playwright (pulsa el botón y lee el portapapeles o el texto) y guárdalos en `examples/` con una fila nueva en `examples/INDEX.md`. Si alguno pide cuenta o es de pago, sáltalo.
- Úsalos como plantilla de estructura y precisión. Adapta textos, colores y objeto a cada negocio, sin marcas ajenas. **No enlaces los vídeos del CDN de los autores** (miel, latas…): no encajan con estos negocios y no son nuestros.
- El objeto protagonista de cada negocio tiene que ser real: un coche o un motor en el taller, un perro o un gato en la veterinaria, un modelo anatómico o material de fisio en Clinisport, un mueble de madera en la carpintería. Sácalo de vídeos o fotos de bancos gratuitos con licencia comercial (archivos directos de Pexels o Pixabay; la web bloquea, el CDN de vídeo suele funcionar) o de modelos GLB CC0 con HDRI de Poly Haven.
- Autoalojar modelos, HDRI y vídeos en `propuestas/<slug>/assets/` (licencia libre, con atribución). Para web, HDRI de 2k o convertidos a formato ligero.

## Entregables
- `propuestas/<slug>/index.html` + `preview-desktop.png` (1440x900) y `preview-movil.png` (390x844), verificados con Playwright (sin errores de consola, 3D visible, citas funcionando).
- `propuestas/index.html`: rejilla de tarjetas con las 4 demos.
- Borradores en Gmail, **sin enviar**: no se encontró correo público de ninguno, así que van sin destinatario y con la captura adjunta. El usuario dirá «envíalos todos siempre» cuando quiera que se envíen.
- Textos de correo en la voz de Lucas (artista 3D de Barcelona, fundador de Viewport Studio 3D), revisados con la skill `autorevision-texto-humano`.
