#!/usr/bin/env python3
"""Genera la web demo de una clínica: python build.py clinics/<slug>.json [out_dir]
Escribe <out_dir>/index.html (por defecto ./out/<slug>/). Solo usa datos del JSON."""
import json, sys, re, urllib.parse
from pathlib import Path
H = Path(__file__).parent
THEMES = ["equilibrium", "crema", "clinico", "salvia", "noche", "coral"]
LAYOUTS = ["bl", "center", "split", "top"]
# 6 estilos x 4 composiciones = 24 combinaciones, todas distintas. Orden fijo: i -> (estilo i%6, composición (i+i//6)%4).
# Garantiza que dos clínicas consecutivas nunca comparten estilo ni composición y que las 24 salen una vez cada una.
SECUENCIA = [f"{THEMES[i % 6]}/{LAYOUTS[(i + i // 6) % 4]}" for i in range(24)]
reg_path = H / "clinics" / "_asignadas.json"

def asignar_todas():
    """Regenera clinics/_asignadas.json desde cero: La Serreta primero (equilibrium/bl, la aprobada) y el resto por slug."""
    slugs = sorted(p.stem for p in (H / "clinics").glob("*.json") if not p.stem.startswith("_"))
    slugs.sort(key=lambda x: x != "centre-dental-la-serreta")
    reg = {sl: SECUENCIA[i % 24] for i, sl in enumerate(slugs)}
    json.dump(reg, open(reg_path, "w"), indent=1, ensure_ascii=False)
    for sl, cb in reg.items(): print(f"{cb:20} {sl}")

MOTION = "--motion" in sys.argv  # variante con motion design -> index-motion.html (no sustituye a index.html)
sys.argv = [x for x in sys.argv if x != "--motion"]
if len(sys.argv) > 1 and sys.argv[1] == "--asignar":
    asignar_todas(); sys.exit(0)
c = json.load(open(sys.argv[1], encoding="utf-8"))
out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("out") / c["slug"]
reg = json.load(open(reg_path)) if reg_path.exists() else {}
combo = c.get("template")  # forzado a mano: "crema/center" (no se guarda en el registro)
forzado = bool(combo)
if not combo:
    combo = reg.get(c["slug"])
if not combo:  # clínica nueva: la siguiente combinación libre que no repita estilo ni composición con la última asignada
    usadas = set(reg.values())
    ult = list(reg.values())[-1].split("/") if reg else ["", ""]
    libres = [x for x in SECUENCIA if x not in usadas]
    combo = next((x for x in libres if x.split("/")[0] != ult[0] and x.split("/")[1] != ult[1]), libres[0])
if not forzado:
    reg[c["slug"]] = combo
    json.dump(reg, open(reg_path, "w"), indent=1, ensure_ascii=False)
theme_name, layout = combo.split("/")
TH = json.load(open(H / "themes" / f"{theme_name}.json", encoding="utf-8"))
t = (H / "template.html").read_text(encoding="utf-8")
typ = c.get("type", "dentista")
city = c.get("city", "Rubí")
phone = c["phone"]
tel = "+34" + re.sub(r"\D", "", phone)[-9:]
addr = f'{c["address"]}, {city}' + (" (dirección por confirmar)" if c.get("address_unconfirmed") else "")
D = {  # textos por tipo (nada inventado: solo tono y motivos genéricos de cita)
 "dentista": dict(tag=f"Clínica dental · {city}", h1=f"Cuidamos tu sonrisa,<br><em>aquí en {city}.</em>",
   mot=["Revisión", "Limpieza", "Dolor o urgencia", "Otro"], arc=True, sub="Pide cita y encontramos el mejor día para tu revisión."),
 "fisio": dict(tag=f"Fisioterapia · {city}", h1=f"Tu fisioterapia,<br><em>aquí en {city}.</em>",
   mot=["Primera consulta", "Dolor o lesión", "Seguimiento", "Otro"], arc=False, sub="Pide cita y encontramos el mejor día para valorar tu caso."),
 "psico": dict(tag=f"Psicología · {city}", h1=f"Un espacio para ti,<br><em>aquí en {city}.</em>",
   mot=["Primera consulta", "Seguimiento", "Otro"], arc=False, sub="Pide cita y encontramos un día que te venga bien."),
 "medico": dict(tag=f"Centro médico · {city}", h1=f"Tu centro médico,<br><em>aquí en {city}.</em>",
   mot=["Primera consulta", "Revisión", "Otro"], arc=False, sub="Pide cita y encontramos el mejor día para atenderte."),
}[typ]
src = c.get("services_source")  # p.ej. "Doctoralia"
services = c.get("services") or []
li = "".join(f"<li>{s}</li>" for s in services) or "<li>Consulta los tratamientos por teléfono</li>"
priv = " Atienden solo a pacientes privados, sin aseguradoras." if c.get("private_only") else ""
n_tot = f' (la clínica indica {c["services_total"]} en total)' if c.get("services_total") else ""
if services and src:
    note = f'Estos son algunos de los servicios que figuran en su ficha pública de {src}{n_tot}.{priv} <a href="tel:{tel}">Llama</a> para confirmar tratamientos y precios.'
else:
    note = f'La lista de tratamientos está pendiente de confirmar por la clínica. <a href="tel:{tel}">Llama</a> para consultarla.'
r = c.get("rating")
rate = ""
if r:
    rate = (f'<a class="rate" href="{r["url"]}" target="_blank" rel="noopener"><span class="stars" aria-hidden="true">★★★★★</span>'
            f'<span><b>{r["score"]}/5</b> · {r["count"]} opiniones <em>en {r["source"]}</em></span></a><hr>')
foot_parts = []
if r: foot_parts.append(f'valoración ({r["score"]}/5, {r["count"]} opiniones, consultadas en {r["date"]})')
if services and src: foot_parts.append("servicios")
foot = ("Borrador de diseño para su valoración. " +
        (" y ".join(foot_parts).capitalize() + f' tomados de su ficha pública de {src or (r or {}).get("source","directorios")}; ' if foot_parts else "") +
        ("Servicios, precios y horarios" if not foot_parts else "servicios, precios y horarios") + " pendientes de confirmar por la clínica.")
import html as _h
rv = c.get("reviews") or []
rvs = c.get("reviews_source") or {}
reviews_sec = ""
if rv and rvs:
    cards = "".join(f'<figure class="reveal"><blockquote>«{_h.escape(x["text"])}»</blockquote><figcaption><b>{_h.escape(x["author"])}</b>{(" · "+_h.escape(x["date"])) if x.get("date") else ""}{"<span class=vf>cita verificada</span>" if x.get("verified") else ""}</figcaption></figure>' for x in rv)
    reviews_sec = (f'<section class="sec" id="opiniones"><div class="wrap"><p class="kick reveal">Opiniones</p><h2 class="reveal">Lo que dicen <em>sus pacientes.</em></h2>'
      f'<div class="rv">{cards}</div><p class="rvnote reveal">Opiniones reales publicadas por pacientes en <a href="{rvs["url"]}" target="_blank" rel="noopener">{rvs["name"]}</a> (consultadas en {rvs["consulted"]}), copiadas tal cual.{(" "+_h.escape(rvs["note"])) if rvs.get("note") else ""} Selección de la propuesta de diseño; pendiente de que la clínica confirme cuáles quiere mostrar.</p></div></section>')

nm = _h.escape(c["name"])
fonts_note = "tipografías de Google Fonts (tu navegador se conecta a los servidores de Google, que reciben tu dirección IP)"
video_note = " y un vídeo de fondo alojado en un servidor externo (CDN)" if TH.get("video") else ""
extra_links = (" y a " + _h.escape(rvs["name"])) if rvs else ""
# Versión automática: si el JSON trae api_url, «Pedir cita» reserva en el servidor (backend/) y la privacidad lo explica.
api = (c.get("api_url") or "").rstrip("/")
assert not api or re.match(r"^(https://[a-z0-9.-]+(:\d+)?|http://(127\.0\.0\.1|localhost)(:\d+)?)$", api), "api_url debe ser https://dominio (sin ruta)"
if api:
    api_host = urllib.parse.urlparse(api).hostname
    prov = f' ({_h.escape(c["api_provider"])})' if c.get("api_provider") else " (nombre y datos: <b>pendiente</b>)"
    ret = c.get("api_retention_days")
    cons = (f"las citas se borran automáticamente {int(ret)} días después de su fecha, y los datos de contacto que no tengan ninguna cita en ese plazo, también. Antes, si lo pides tú."
            if ret else "plazo <b>pendiente de fijar por la clínica</b>; el sistema borra automáticamente las citas antiguas cuando se cumple ese plazo.")
    contacto = _h.escape(c["email"]) if c.get("email") else "email de contacto: <b>pendiente</b>"
    priv_html = f"""<p><b>Cuando pides cita desde esta web</b> se guardan en el sistema de citas de la clínica tu nombre, tu teléfono, tu email (si lo das), el motivo general que eliges, el día y la hora, y el momento en que aceptaste esta información.</p>
  <ul><li><b>Responsable:</b> {nm} (razón social, NIF y contacto de privacidad: <b>pendiente de la clínica</b>). Domicilio: {_h.escape(addr)}.</li>
  <li><b>Finalidad:</b> gestionar tu solicitud de cita y contactarte para confirmarla, cambiarla o recordártela.</li>
  <li><b>Base jurídica:</b> tu consentimiento al marcar la casilla y la gestión, a petición tuya, de la cita que solicitas (art. 6.1.a y 6.1.b RGPD). Puedes retirar el consentimiento cuando quieras.</li>
  <li><b>Destinatarios:</b> no se ceden datos a terceros salvo obligación legal. El proveedor técnico que aloja y mantiene el sistema de citas{prov} accede a ellos como encargado del tratamiento, con contrato (art. 28 RGPD). Si la clínica activa avisos por email, el servicio de envío de correo también es encargado del tratamiento; si alguno está fuera del Espacio Económico Europeo, aquí se indicarán las garantías aplicables (<b>pendiente</b>).</li>
  <li><b>Conservación:</b> {cons}</li>
  <li><b>Derechos:</b> acceso, rectificación, supresión, oposición, limitación y portabilidad, escribiendo a la clínica ({contacto}) o en el propio centro. Puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</li></ul>
  <p>No escribas datos de salud: solo te pedimos un motivo general de una lista.</p>"""
    api_note = f" Al pedir cita, la web se conecta al sistema de citas de la clínica ({_h.escape(api_host)}) solo para mostrar los huecos libres y enviar tu solicitud; no usa cookies."
else:
    priv_html = """<p><b>En esta versión de prueba la web no recoge, envía ni guarda datos personales:</b> el formulario solo prepara un texto en tu dispositivo. Si la clínica activa un formulario o un sistema de citas real, deberá informar de: responsable del tratamiento (la clínica), finalidad (atender tu solicitud de cita), base jurídica (tu consentimiento o medidas precontractuales a petición tuya), destinatarios (proveedores que alojen o envíen el mensaje, con contrato de encargado de tratamiento), plazo de conservación, tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad, y el derecho a reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>
  <p>No escribas datos de salud en formularios web: son datos de categoría especial y exigen medidas adicionales.</p>"""
    api_note = ""
legal_dialog = f"""<dialog id="legal" aria-labelledby="lgt"><div class="dlg glass">
  <button class="xbtn" type="button" aria-label="Cerrar" data-close>×</button>
  <h3 id="lgt">Información legal</h3>
  <p class="warn"><b>Borrador de diseño.</b> Esta página no es la web oficial de {nm}. Los textos siguientes son un modelo orientativo y deben ser revisados y completados por la clínica y su asesor legal antes de publicar la web. Los datos marcados «pendiente» no se conocen y no se han inventado.</p>
  <h4>Aviso legal</h4>
  <ul><li>Titular: {nm} (razón social y NIF/CIF: <b>pendiente de la clínica</b>).</li>
  <li>Domicilio: {_h.escape(addr)}. Teléfono: {_h.escape(phone)}. Correo electrónico de contacto: <b>pendiente</b>.</li>
  <li>Centro sanitario: n.º de registro o autorización del Departament de Salut: <b>pendiente</b>. Colegiación de los profesionales: <b>pendiente</b>.</li></ul>
  <p>Los contenidos de esta web son informativos y no sustituyen a una consulta con un profesional sanitario. No se garantizan resultados concretos de ningún tratamiento. Textos, diseño e imágenes están protegidos por la normativa de propiedad intelectual; las opiniones de pacientes, si las hay, pertenecen a sus autores y a la fuente indicada. Ley aplicable: española.</p>
  <h4>Privacidad (RGPD y LOPDGDD)</h4>
  {priv_html}
  <h4>Cookies</h4>
  <p>Esta web no instala cookies propias ni de analítica o publicidad, por lo que no muestra banner de cookies. Sí carga {fonts_note}{video_note}.{api_note} Los enlaces a Google Maps{extra_links} te llevan a sitios de terceros con sus propias políticas. Antes de publicar, la clínica puede alojar las tipografías en su propio servidor para evitar el contacto con Google; si añade analítica, mapas incrustados o píxeles, deberá incluir un banner de consentimiento.</p>
</div></dialog>"""
hor = c.get("horario")
arc = (H / "arcs/smile.svg").read_text(encoding="utf-8") if D["arc"] else ""
maps_q = urllib.parse.quote_plus(f'{c["name"]} {re.sub(r"^(C/|Av\.|Ctra\.)\s*", "", c["address"])} {city}')
V = dict(NAME=c["name"], SHORT=c.get("short", c["name"]), CITY=city, ADDR_FULL=addr, PHONE_DISPLAY=phone, PHONE_TEL=tel,
  MAPS_Q=maps_q, TAG=D["tag"], H1=D["h1"], SUB=f'{c["name"]}, {c["address"]}{" (dirección por confirmar)" if c.get("address_unconfirmed") else ""}. {D["sub"]}',
  MOTIVOS="".join(f"<option>{m}</option>" for m in D["mot"]), TREAT_LI=li, TREAT_NOTE=note, RATE_BLOCK=rate, REVIEWS_SEC=reviews_sec, LEGAL_DIALOG=legal_dialog, FOOT_NOTE=foot,
  HORARIO_CARD=f"Horario: {hor}" if hor else "Horario: consúltalo por teléfono",
  HORARIO_CONTACT=hor or "No publicado. Llama y te lo confirman.", ARC=arc)
LOGO_SMILE = '<path d="M4 9c3 9 13 9 16 0"/><path d="M8 5.5c1.5 1 6.5 1 8 0"/>'
if typ != "dentista":
    assert LOGO_SMILE in t
    t = t.replace(LOGO_SMILE, '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2"/>')
V.update(LAYOUT=layout, FONT_LINK=TH["font_link"], VIDEO=TH["video"],
  THEME_VARS=";".join(f"--{k}:{v}" for k, v in TH["vars"].items()),
  THEME_CSS=(H / "layouts.css").read_text(encoding="utf-8") + TH["css"])
modo = "api" if api else "copiar"
t = (t.replace("{{CITA_DIALOG}}", (H / "cita" / f"{modo}.dialog.html").read_text(encoding="utf-8"))
      .replace("{{CITA_JS}}", (H / "cita" / f"{modo}.js").read_text(encoding="utf-8"))
      .replace("{{STEPS_12}}", (H / "cita" / f"{modo}.steps.html").read_text(encoding="utf-8")))
if api: V.update(API_URL_JS=json.dumps(api), SLUG_JS=json.dumps(c["slug"]))
for k, v in V.items():
    t = t.replace("{{" + k + "}}", v)
left = re.findall(r"\{\{\w+\}\}", t)
assert not left, left
fn = "index.html"
if MOTION:
    fn = "index-motion.html"; M = H / "motion"
    head = ('<script>document.documentElement.classList.add("mo");setTimeout(function(){if(!window.__moReady)document.documentElement.classList.remove("mo")},2500)</script>\n'
            '<style>' + (M / "web.css").read_text(encoding="utf-8") + '</style>\n</head>')
    mhead = (f'<div class="mhead" id="mhead" inert><a class="logo" href="#inicio">{_h.escape(V["SHORT"])}</a><span class="mtag">Borrador · no es la web oficial</span>'
             '<button class="btn w" type="button" data-cita style="border:0;cursor:pointer;font-family:inherit">Pedir cita</button></div>\n<main class="stage" id="inicio">')
    js = "".join(f"<script>{(M / n).read_text(encoding='utf-8').replace('</script', '<\\/script')}</script>\n" for n in ("vendor.min.js", "motion-app.js", "motion-web.js"))
    assert t.count("</head>") == 1 and t.count('<main class="stage" id="inicio">') == 1 and t.count("</body>") == 1
    t = t.replace("</head>", head).replace('<main class="stage" id="inicio">', mhead).replace("</body>", js + "</body>")
out.mkdir(parents=True, exist_ok=True)
(out / fn).write_text(t, encoding="utf-8")
print("OK", out / fn, "· plantilla:", combo)
