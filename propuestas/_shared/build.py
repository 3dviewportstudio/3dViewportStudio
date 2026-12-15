#!/usr/bin/env python3
"""Genera propuestas/<slug>/index.html a partir de los datos de cada negocio.
Uso: python3 propuestas/_shared/build.py
"""
import json, html, pathlib, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
THREE = "https://cdn.jsdelivr.net/npm/three@0.170.0"
LUCAS = "3dviewportstudio@gmail.com"

ICON = {
 "star": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>',
 "phone": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
 "wa": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3z"/></svg>',
 "pin": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
 "mail": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
 "check": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
 "drag": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h18M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>',
 "cal": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 # iconos de servicios
 "run": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="14" cy="4.5" r="2"/><path d="m6 20 3-5 3 2v5M9 15l1-5 4 2 3-1M10 10 7 11l-1 3"/></svg>',
 "knee": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v7a4 4 0 0 0 4 4h0a4 4 0 0 1 4 4v3M16 3v4"/><circle cx="12" cy="12" r="1.2"/></svg>',
 "clip": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/></svg>',
 "paw": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="6" cy="10" r="2"/><circle cx="9.5" cy="6" r="2"/><circle cx="14.5" cy="6" r="2"/><circle cx="18" cy="10" r="2"/><path d="M12 11c-3 0-6 4.5-6 7a2.5 2.5 0 0 0 3.5 2.2c1.6-.6 3.4-.6 5 0A2.5 2.5 0 0 0 18 18c0-2.5-3-7-6-7z"/></svg>',
 "syringe": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 2 4 4M17 7l3-3M14 4l6 6M9 9l6 6M4.5 15.5 13 7l4 4-8.5 8.5H4.5z"/></svg>',
 "bowl": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h18a9 9 0 0 1-18 0zM8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4"/></svg>',
 "wrench": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 6.3-6.3M14.7 6.3 17 4a4 4 0 0 0-5 5l-9 9 3 3 9-9"/></svg>',
 "gauge": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18a9 9 0 1 1 16 0"/><path d="m12 14 4-5"/><circle cx="12" cy="14" r="1.3"/></svg>',
 "tyre": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/></svg>',
 "door": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V3h14v18M3 21h18"/><circle cx="15" cy="12" r="1"/></svg>',
 "floor": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h10M13 7h8M3 12h5M8 12h13M3 17h12M15 17h6M13 7v0M8 12v0"/><rect x="3" y="4" width="18" height="16" rx="1.5"/></svg>',
 "kitchen": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="10" width="18" height="11" rx="1.5"/><path d="M3 15h18M12 10v11M7 6h4M15 3v4"/></svg>',
 "wardrobe": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M12 3v18M10 11v2M14 11v2"/></svg>',
}

def maps_url(q):
    return "https://www.google.com/maps/search/?api=1&query=" + urllib.parse.quote(q)

def page(b):
    e = html.escape
    fonts = b["fonts"]
    tokens = "".join(f"--{k}:{v};" for k, v in b["tokens"].items())
    services = "".join(
        f'<article class="card reveal"><div class="ico">{ICON[s[0]]}</div><h3>{e(s[1])}</h3><p>{e(s[2])}</p></article>'
        for s in b["services"])
    tel_href = "tel:+34" + b["phone"].replace(" ", "")
    is_booking = b["mode"] == "booking"
    cta_label = "Pedir cita" if is_booking else "Pedir presupuesto"
    cta_href = "#cita" if is_booking else "#presupuesto"
    hero_cfg = json.dumps(b["hero"])
    portrait_boost = b.get("portrait_boost", 1)
    if is_booking:
        second_href, second_label, second_target, second_icon = "#cita", "Pedir cita", "", ICON["cal"]
    else:
        second_href, second_label, second_target, second_icon = f"https://wa.me/{b['whatsapp']}", "Escribir por WhatsApp", 'target="_blank" rel="noopener"', ICON["wa"]
    gmaps = maps_url(f'{b["name"]}, {b["address"]}, Barcelona')

    if is_booking:
        chips = lambda items: "".join(f'<button type="button" class="chip" aria-pressed="false" data-value="{e(i)}">{e(i)}</button>' for i in items)
        widget = f'''
<section class="block" id="cita">
  <div class="wrap">
    <div class="panel reveal" id="booking">
      <aside class="panel-aside">
        <span class="kicker" style="color:inherit;opacity:.8">Cita previa</span>
        <h2>{e(b["booking_title"])}</h2>
        <p>{e(b["booking_text"])}</p>
        <div class="spacer"></div>
        <div class="contact-line">{ICON["pin"]}<span>{e(b["address"])}</span></div>
        <div class="contact-line">{ICON["phone"]}<a href="{tel_href}">{e(b["phone"])}</a></div>
      </aside>
      <div class="panel-form">
        <form novalidate>
          <div style="display:grid;gap:22px">
            <div class="field"><span class="label" id="l-svc">Servicio</span><div class="chips" data-g="service" role="group" aria-labelledby="l-svc">{chips(b["booking_services"])}</div></div>
            <div class="field"><span class="label" id="l-day">Día · próximas dos semanas</span><div class="dates" data-g="day" role="group" aria-labelledby="l-day"></div></div>
            <div class="field"><span class="label" id="l-slot">Franja preferida</span><div class="chips" data-g="slot" role="group" aria-labelledby="l-slot">{chips(["Mañana", "Mediodía", "Tarde"])}</div></div>
            <div class="row2">
              <div class="field"><label for="f-nombre">Nombre</label><input id="f-nombre" name="nombre" type="text" autocomplete="name" placeholder="{e(b["placeholder_name"])}"></div>
              <div class="field"><label for="f-tel">Teléfono</label><input id="f-tel" name="telefono" type="tel" autocomplete="tel" inputmode="tel" placeholder="600 000 000"></div>
            </div>
            <p class="err" role="alert" aria-live="polite"></p>
            <button class="btn btn-primary" type="submit">{ICON["cal"]}Solicitar cita</button>
            <p class="small">La clínica te confirma la hora exacta por teléfono.</p>
          </div>
        </form>
        <div class="confirm" aria-live="polite">
          <div class="ok">{ICON["check"]}</div>
          <h3 tabindex="-1">Solicitud lista</h3>
          <dl class="summary"></dl>
          <div class="actions">
            <a class="btn btn-primary btn-sm" data-act="wa" target="_blank" rel="noopener">{ICON["wa"]}Enviar por WhatsApp</a>
            <a class="btn btn-line btn-sm" data-act="mail">{ICON["mail"]}Enviar por correo</a>
            <a class="btn btn-line btn-sm" href="{tel_href}">{ICON["phone"]}Llamar</a>
          </div>
          <p class="small">Esto es una demo: en la web real la solicitud llegaría directamente a la clínica. <button type="button" class="chip" data-act="edit" style="padding:4px 10px;font-size:13px">Cambiar datos</button></p>
        </div>
      </div>
    </div>
  </div>
</section>'''
        init_form = f'booking(document.querySelector("#booking"), {json.dumps({"business": b["name"]})});'
        form_import = "booking"
    else:
        chips = "".join(f'<button type="button" class="chip" aria-pressed="false" data-value="{e(i)}">{e(i)}</button>' for i in b["quote_kinds"])
        extra = ""
        if b.get("quote_extra"):
            x = b["quote_extra"]
            extra = f'<div class="field"><label for="f-extra">{e(x[0])}</label><input id="f-extra" name="extra" type="text" placeholder="{e(x[1])}"></div>'
        widget = f'''
<section class="block" id="presupuesto">
  <div class="wrap">
    <div class="panel reveal" id="quote">
      <aside class="panel-aside">
        <span class="kicker" style="color:inherit;opacity:.8">Presupuesto sin compromiso</span>
        <h2>{e(b["quote_title"])}</h2>
        <p>{e(b["quote_text"])}</p>
        <div class="spacer"></div>
        <a class="btn btn-ghost" href="https://wa.me/{b["whatsapp"]}" target="_blank" rel="noopener" style="align-self:flex-start">{ICON["wa"]}WhatsApp directo</a>
        <div class="contact-line">{ICON["phone"]}<a href="{tel_href}">{e(b["phone"])}</a></div>
        <div class="contact-line">{ICON["pin"]}<span>{e(b["address"])}</span></div>
      </aside>
      <div class="panel-form">
        <form novalidate>
          <div style="display:grid;gap:22px">
            <div class="field"><span class="label" id="l-kind">{e(b["quote_kind_label"])}</span><div class="chips" data-g="kind" role="group" aria-labelledby="l-kind">{chips}</div></div>
            {extra}
            <div class="field"><label for="f-detalle">{e(b["quote_detail_label"])}</label><textarea id="f-detalle" name="detalle" placeholder="{e(b["quote_detail_ph"])}"></textarea></div>
            <div class="field"><label for="f-nombre">Nombre</label><input id="f-nombre" name="nombre" type="text" autocomplete="name" placeholder="Tu nombre"></div>
            <p class="err" role="alert" aria-live="polite"></p>
            <button class="btn btn-primary" type="submit">{ICON["wa"]}Enviar por WhatsApp</button>
            <p class="small">Se abre WhatsApp con el mensaje ya escrito. Tú decides si lo envías.</p>
          </div>
        </form>
        <div class="confirm" aria-live="polite">
          <div class="ok">{ICON["check"]}</div>
          <h3 tabindex="-1">Mensaje preparado</h3>
          <dl class="summary"></dl>
          <div class="actions">
            <a class="btn btn-primary btn-sm" data-act="wa" target="_blank" rel="noopener">{ICON["wa"]}Abrir WhatsApp</a>
            <a class="btn btn-line btn-sm" href="{tel_href}">{ICON["phone"]}Llamar</a>
            <button type="button" class="btn btn-line btn-sm" data-act="edit">Cambiar datos</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>'''
        init_form = "quote(document.querySelector('#quote'), " + json.dumps({
            "whatsapp": b["whatsapp"], "kindLabel": b["quote_kind_err"],
            "kindTitle": b["quote_kind_title"], "extraTitle": (b.get("quote_extra") or ["", ""])[0]}) + ");"
        form_import = "quote"

    return f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(b["name"])} · propuesta de web</title>
<meta name="description" content="{e(b["meta"])}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="{b["tokens"]["bg"]}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?{fonts}&display=swap" rel="stylesheet">
<link rel="preload" href="assets/env.hdr" as="fetch" crossorigin>
<link rel="stylesheet" href="../_shared/demo.css">
<link rel="stylesheet" href="../_shared/hud.css">
<style>:root{{{tokens}}}{b.get("css", "")}</style>
<script type="importmap">{{"imports":{{"three":"{THREE}/build/three.module.js","three/addons/":"{THREE}/examples/jsm/"}}}}</script>
</head>
<body>
<div class="notice" role="note"><strong>Propuesta de diseño de ViewportStudio3D</strong> · no es la web oficial de {e(b["name"])}</div>

<main>
<section class="hero" aria-label="Portada">
  <canvas id="bg3d" aria-hidden="true"></canvas>
  <div class="bg-dim"></div>
  <div class="stage" aria-hidden="true"><span class="gw gw1 wd" style="--d:.15s">{e(b["words"][0])}</span><span class="gw gw2 wd" style="--d:.3s">{e(b["words"][1])}</span></div>
  <canvas id="fg3d" role="img" aria-label="{e(b["canvas_label"])}"></canvas>
  <div class="stage stage-front" aria-hidden="true"><div class="tag wd" style="--d:.5s"><b>{e(b["rating"])}</b><span>GOOGLE · {e(b["reviews"])}</span></div></div>
  <div class="ui">
    <a class="logo rv" style="--d:.1s" href="#" aria-label="{e(b["name"])}, inicio"><span class="mark">{e(b["mark"])}</span><span class="word">{e(b["brand_main"])}</span></a>
    <div class="title rv" style="--d:.2s"><h1>{b["title_html"]}</h1><div class="date">{e(b["title_sub"])}</div>{ICON["star"]}</div>
    <div class="social rv" style="--d:.25s">
      <a href="{tel_href}" aria-label="Llamar al {e(b["phone"])}">{ICON["phone"]}</a>
      <a href="{second_href}" aria-label="{second_label}" {second_target}>{second_icon}</a>
      <a href="{gmaps}" target="_blank" rel="noopener" aria-label="Ver en Google Maps">{ICON["pin"]}</a>
    </div>
    <ul class="menu" aria-label="Secciones">
      <li class="rv" style="--d:.30s"><a class="on" href="#">Inicio</a></li>
      <li class="rv" style="--d:.36s"><a href="#servicios">Servicios</a></li>
      <li class="rv" style="--d:.42s"><a href="{cta_href}">{"Cita previa" if is_booking else "Presupuesto"}</a></li>
      <li class="rv" style="--d:.48s"><a href="#donde">Dónde estamos</a></li>
      <li class="rv" style="--d:.54s"><a href="#contacto">Contacto</a></li>
    </ul>
    <div class="rail rail-l rv" style="--d:.6s" aria-hidden="true"><span>001</span><i></i><b></b><i></i><span>004</span></div>
    <div class="rail rail-r rv" style="--d:.6s" aria-hidden="true"><i></i><span class="en">ES</span><i></i></div>
    <div class="info rv" style="--d:.7s"><span class="bar"></span><div><span class="name">{e(b["info_name"])}</span><span class="role">{e(b["info_role"])}</span>{"".join(f'<span class="l">{e(x)}</span>' for x in b["info_lines"])}</div></div>
    <a class="scroll rv" style="--d:.8s" href="#servicios"><svg viewBox="0 0 14 16" aria-hidden="true"><path d="M7 1v13M2 9l5 5 5-5"/></svg>Desliza</a>
    <span class="drag-hint rv" style="--d:1s">Arrastra para girar</span>
    <a class="cta-card rv" style="--d:.9s" href="{cta_href}"><span class="strip"><span><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 0l8 5-8 5z"/></svg>{"Cita" if is_booking else "Presupuesto"}</span></span><span class="body"><b>{b["cta_html"]}</b><small><span>{e(b["cta_sub"])}</span><span aria-hidden="true">→</span></small></span></a>
  </div>
</section>
<section class="block" id="servicios">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">{e(b["services_kicker"])}</span>
      <h2>{e(b["services_title"])}</h2>
      <p>{e(b["services_text"])}</p>
    </div>
    <div class="cards">{services}</div>
  </div>
</section>
{widget}
<section class="block" id="donde" style="padding-top:0">
  <div class="wrap">
    <div class="section-head reveal"><span class="kicker">Dónde estamos</span><h2>{e(b["where_title"])}</h2></div>
    <div class="where">
      <div class="card reveal">
        <p class="big">{e(b["address"])}</p>
        <p class="small">{e(b["district"])}</p>
        <div class="hero-ctas" style="margin-top:6px">
          <a class="btn btn-primary btn-sm" href="{gmaps}" target="_blank" rel="noopener">{ICON["pin"]}Cómo llegar</a>
          <a class="btn btn-line btn-sm" href="{tel_href}">{ICON["phone"]}{e(b["phone"])}</a>
        </div>
      </div>
      <div class="card reveal">
        <div class="ico">{ICON["star"].replace('aria-hidden', 'fill="currentColor" aria-hidden')}</div>
        <p class="big">{e(b["rating"])} de 5</p>
        <p class="small">Valoración media en Google Maps con {e(b["reviews"])} reseñas (diciembre de 2026).</p>
      </div>
    </div>
  </div>
</section>
</main>

<footer id="contacto">
  <div class="wrap">
    <div class="foot-top">
      <strong style="color:var(--ink)">{e(b["name"])}</strong>
      <span>{e(b["address"])} · <a href="{tel_href}">{e(b["phone"])}</a></span>
    </div>
    <p class="disclaimer">Propuesta de diseño de ViewportStudio3D · no es la web oficial de {e(b["name"])}. Diseño y 3D: Lucas, Viewport Studio 3D · <a href="mailto:{LUCAS}">{LUCAS}</a>. {e(b["credits"])}</p>
  </div>
</footer>

<script type="module">
import {{ initHero }} from '../_shared/hero3d.js';
import {{ {form_import}, reveal }} from '../_shared/forms.js';
{init_form}
reveal();
// Escala del escenario 1440x900 (como en las plantillas MotionSites).
const hero = document.querySelector('.hero');
function fit() {{
  const W = hero.clientWidth, H = hero.clientHeight, portrait = W / H < 1;
  document.body.classList.toggle('portrait', portrait);
  const s = portrait ? Math.min(W / 800, H * 0.62 / 900) * {portrait_boost} : Math.min(W / 1440, H / 900);
  document.documentElement.style.setProperty('--s', s.toFixed(4));
}}
fit(); addEventListener('resize', fit);
Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(() => requestAnimationFrame(() => document.body.classList.add('ready')));
initHero({hero_cfg}).then((h) => (window.__h = h)).catch((err) => {{ console.warn('3D no disponible:', err && err.message); hero.classList.add('is-ready', 'no-webgl'); }});
</script>
</body>
</html>
'''

DARK_SCRIM = ("linear-gradient(90deg,rgba(0,0,0,.74) 0%,rgba(0,0,0,.42) 34%,rgba(0,0,0,0) 60%),"
              "linear-gradient(0deg,rgba(0,0,0,.5) 0%,rgba(0,0,0,0) 38%),"
              "linear-gradient(180deg,rgba(0,0,0,.5) 0%,rgba(0,0,0,0) 20%)")
MOBILE_SCRIM_CSS = ("@media (max-width:820px){.hero-scrim{background:linear-gradient(0deg,rgba(0,0,0,.86) 0%,rgba(0,0,0,.62) 34%,rgba(0,0,0,0) 62%),"
                    "linear-gradient(180deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 18%)}}")

BUSINESSES = {}
from data import BUSINESSES  # noqa: E402  (datos en data.py, junto a este archivo)

if __name__ == "__main__":
    for slug, b in BUSINESSES.items():
        b["tokens"].setdefault("scrim", DARK_SCRIM)
        out = ROOT / slug / "index.html"
        out.write_text(page(b), encoding="utf-8")
        print("ok", out.relative_to(ROOT.parent))
