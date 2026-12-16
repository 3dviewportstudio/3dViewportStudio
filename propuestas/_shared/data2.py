# 11 negocios nuevos (Google Maps, 15/12/2026, sin web propia en Maps). Solo datos de Maps; nada inventado.
# Cada entrada se completa con tokens de color/tipografía a partir de una paleta corta.
EXTRA_ICONS = {
 "drop": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s6 6.4 6 10.5a6 6 0 0 1-12 0C6 9.4 12 3 12 3z"/></svg>',
 "bolt": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
 "brush": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21c3 0 5-1 5-3.5L6.5 16 16 6.5l1.5 1.5L8 17.5M14 4l6 6 1-3-4-4z"/></svg>',
 "shoe": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17V8l5 1 3 3 7 2a3 3 0 0 1 3 3v1H3zM3 14h18"/></svg>',
 "key": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3M14 9l2 2"/></svg>',
 "scissors": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8.5 8 12 10M8.5 16 20.5 6"/></svg>',
 "sofa": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2"/></svg>',
 "mobile": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg>',
 "foot": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3c3 0 4 3 3.5 7S11 15 12 18c.5 2-1 3-3 3s-3-1.5-3-4c0-5 0-14 3-14zM16 7h.01M18.5 9.5h.01M19.5 13h.01"/></svg>',
 "bone": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 16 8-8M6 14a2.5 2.5 0 1 1-2-4 2.5 2.5 0 0 1 4-2l1 1M18 10a2.5 2.5 0 1 1 2 4 2.5 2.5 0 0 1-4 2l-1-1"/></svg>',
 "lamp": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>',
 "car": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16v-4l2-5h12l2 5v4M3 16h18M7 16v2M17 16v2M4 12h16"/><circle cx="8" cy="14" r=".6"/><circle cx="16" cy="14" r=".6"/></svg>',
}

DARK = dict(line="rgba(255,255,255,.08)", **{"line-strong": "rgba(255,255,255,.18)"})
def tokens(p):
    """p: bg, ink, muted, card, accent, accent_ink, head, body, mono, dark(bool), hero_bg, aside, cta_bg, cta_ink, gw_color, gw_size, gw1, gw2, tag, weight"""
    dark = p["dark"]
    ln = "rgba(255,255,255,.08)" if dark else "rgba(20,25,30,.09)"
    ls = "rgba(255,255,255,.18)" if dark else "rgba(20,25,30,.2)"
    shade = "0,0,0" if dark else "10,20,30"
    t = {
     "bg": p["bg"], "ink": p["ink"], "muted": p["muted"], "card": p["card"], "input-bg": p.get("input", p["card"]),
     "line": ln, "line-strong": ls, "accent": p["accent"], "accent-ink": p["accent_ink"], "accent-soft": p["accent"] + ("22" if dark else "1f"),
     "aside-bg": p["aside"], "aside-ink": p.get("aside_ink", "#ffffff"),
     "hero-bg": p["bg"], "shadow": "0 28px 56px -40px rgba(%s,%s)" % (shade, ".85" if dark else ".3"),
     "font-head": f"'{p['head']}', system-ui, sans-serif", "font-body": "'Inter', system-ui, sans-serif",
     "font-giant": f"'{p['head']}', sans-serif", "font-hud": f"'{p.get('hud', p['head'])}', sans-serif", "font-mono": f"'{p['mono']}', monospace",
     "gw-weight": str(p.get("weight", 800)), "gw-track": p.get("track", "-.04em"), "gw-case": p.get("case", "none"), "title-weight": "700",
     "hud-ink": p["hud_ink"], "hud-ink-inv": p["bg"], "hud-accent": p["accent"], "hud-accent-ink": p["accent_ink"],
     "gw-color": p["gw_color"], "gw-size": p.get("gw_size", "210px"),
     "gw1-x": p["gw1"][0], "gw1-y": p["gw1"][1], "gw2-x": p["gw2"][0], "gw2-y": p["gw2"][1],
     "gw-size-p": p.get("gw_size_p", "150px"), "gw1-px": "330px", "gw1-py": "-250px", "gw2-px": "330px", "gw2-py": "520px",
     "tag-x": p["tag"][0], "tag-y": p["tag"][1], "tag-px": "900px", "tag-py": "330px",
     "dim": p.get("dim", "linear-gradient(180deg, rgba(0,0,0,.35), rgba(0,0,0,0) 26%, rgba(0,0,0,0) 68%, rgba(0,0,0,.4))" if dark else "linear-gradient(180deg, rgba(255,255,255,.45), rgba(255,255,255,0) 28%, rgba(255,255,255,0) 66%, rgba(0,0,0,.14))"),
     "bg-blur": "0px", "bg-bright": "1", "bg-sat": "1",
     "cta-bg": p["cta_bg"], "cta-ink": p["cta_ink"], "cta-bg-hover": p.get("cta_hover", p["cta_bg"]),
     "radius": p.get("radius", "16px"), "notice-bg": p["accent"], "notice-ink": p["accent_ink"],
    }
    if not dark:
        t["tag-bg"] = "rgba(255,255,255,.35)"; t["tag-ink"] = p["hud_ink"]
    return t

FW = {"Manrope": "400;500;600;700;800", "Fraunces": "500;600;700", "Space Grotesk": "400;500;600;700", "Oswald": "400;500;600;700",
      "Playfair Display": "500;600;700;800", "Sora": "400;500;600;700;800", "DM Serif Display": "400", "Syne": "500;600;700;800",
      "Barlow Condensed": "500;600;700;800", "Archivo": "500;600;700;800;900", "Bebas Neue": "400",
      "DM Mono": "400;500", "IBM Plex Mono": "400;500", "JetBrains Mono": "400;500", "Share Tech Mono": "400", "Space Mono": "400;700"}

def fonts(head, hud=None, mono="JetBrains Mono"):
    fam = lambda f: "family=" + f.replace(" ", "+") + ":wght@" + FW[f]
    return "&".join([fam(head), fam(mono), "family=Inter:wght@400;500;600;700"])

def q(**k): return k

EXTRA = {}

def add(slug, **b):
    p = b.pop("palette")
    b["tokens"] = tokens(p)
    b["fonts"] = fonts(p["head"], mono=p["mono"])
    b.setdefault("hero", {})
    EXTRA[slug] = b

def wa(num): return "34" + num.replace(" ", "")

BOOK_CITY = "En una visita se ve qué necesitas."

# ---------------- Clínicas (cita previa) ----------------
add("podologia-condal", name="Centro Podológico Condal", brand_main="Condal", mark="C", trade="Podología",
 meta="Podología en Sant Martí. Pide cita online.", mode="booking", whatsapp=wa("667 34 14 07"),
 address="Gran Via de les Corts Catalanes, 929, 08018 Barcelona", district="Sant Martí", phone="667 34 14 07", rating="4,8", reviews="31",
 words=["Con", "dal"], title_html="Centro<br>podológico", title_sub="SANT MARTÍ · BCN", info_name="Gran Via, 929", info_role="Podología",
 info_lines=["Gran Via de les Corts", "Catalanes, 929", "08018 Barcelona", "Tel. 667 34 14 07", "4,8 en Google", "31 reseñas"],
 cta_html="Pide cita<br>en un minuto", cta_sub="Próximos 14 días",
 canvas_label="Un modelo anatómico de pie y esqueleto en una sala de consulta, en 3D.",
 services_kicker="Consulta", services_title="Cuidar tus pies, paso a paso.", services_text="Si no sabes qué elegir, pide una primera visita y lo vemos juntos.",
 services=[["foot", "Revisión podológica", "Una visita para mirar cómo pisas y qué te molesta."], ["clip", "Primera valoración", "Entender el problema y decidir contigo el siguiente paso."], ["check", "Seguimiento", "Revisiones para comprobar cómo evoluciona."]],
 booking_title="Pide cita en un minuto.", booking_text="Elige el motivo, el día y la franja. El centro te llama para cerrar la hora exacta.",
 booking_services=["Revisión podológica", "Primera valoración", "Seguimiento"], placeholder_name="Tu nombre", where_title="En Sant Martí, en la Gran Via.",
 credits="Fondo HDRI «Hospital Room 2» de Poly Haven (CC0). Modelo 3D de BlenderKit (licencia royalty free), render en Blender.",
 palette=dict(dark=False, bg="#eef4f3", ink="#10312f", muted="#5a7471", card="#ffffff", accent="#0f8b8d", accent_ink="#ffffff", head="Manrope", mono="DM Mono",
  aside="linear-gradient(160deg,#14504f,#0d3a39)", hud_ink="#0f2f2d", gw_color="rgba(15,47,45,.92)", gw1=("170px", "150px"), gw2=("760px", "440px"), tag=("880px", "600px"), cta_bg="#0f2f2d", cta_ink="#eaf6f5"))

add("osteopatia-santiago-gil", name="Osteopatía Barcelona · Santiago Gil", brand_main="Santiago Gil", mark="SG", trade="Osteopatía",
 meta="Osteopatía en el Eixample. Pide cita online.", mode="booking", whatsapp=wa("620 60 32 42"),
 address="Carrer del Rosselló, 258, 3-1, 08037 Barcelona", district="Eixample", phone="620 60 32 42", rating="5,0", reviews="243",
 words=["Osteo", "patía"], title_html="Osteopatía<br>Barcelona", title_sub="EIXAMPLE · BCN", info_name="Rosselló, 258", info_role="Osteopatía",
 info_lines=["Carrer del Rosselló, 258", "3-1", "08037 Barcelona", "Tel. 620 60 32 42", "5,0 en Google", "243 reseñas"],
 cta_html="Pide cita<br>en un minuto", cta_sub="Próximos 14 días",
 canvas_label="Un esqueleto humano anatómico en una sala de consulta, en 3D.",
 services_kicker="Consulta", services_title="Escuchar el cuerpo antes de tocarlo.", services_text="Cuéntanos qué te pasa y en la primera sesión se decide el plan.",
 services=[["bone", "Primera sesión", "Valoración y primer tratamiento si procede."], ["run", "Dolor y molestias", "Espalda, cuello, articulaciones y lo que te limite el día a día."], ["check", "Sesiones de seguimiento", "Para ver cómo responde el cuerpo y ajustar."]],
 booking_title="Pide cita en un minuto.", booking_text="Elige el motivo, el día y la franja. Te llaman para confirmar la hora.",
 booking_services=["Primera sesión", "Dolor y molestias", "Sesión de seguimiento"], placeholder_name="Tu nombre", where_title="En el Eixample, en Rosselló.",
 credits="Fondo HDRI «Hospital Room» de Poly Haven (CC0). Modelo 3D de BlenderKit (licencia royalty free), render en Blender.",
 palette=dict(dark=False, bg="#f7f1ea", ink="#2b2118", muted="#7a6b5d", card="#ffffff", accent="#b4532a", accent_ink="#ffffff", head="Fraunces", mono="IBM Plex Mono", weight=600,
  aside="linear-gradient(160deg,#4a2b1b,#2f1b11)", hud_ink="#2b1d12", gw_color="rgba(43,29,18,.9)", gw1=("150px", "120px"), gw2=("720px", "470px"), tag=("930px", "610px"), cta_bg="#2b1d12", cta_ink="#fbf3ea", radius="20px"))

# ---------------- Oficios (presupuesto por WhatsApp) ----------------
def quote(kinds, extra, detail_ph, kind_label="Qué necesitas", err="qué necesitas", title="Necesito"):
    return dict(quote_kinds=kinds, quote_extra=extra, quote_detail_label="Cuéntanos qué pasa", quote_detail_ph=detail_ph,
                quote_kind_label=kind_label, quote_kind_err=err, quote_kind_title=title)

add("fontanero-oliva", name="Luis Fernando Oliva · Fontanero", brand_main="Oliva Fontanero", mark="LO", trade="Fontanería",
 meta="Fontanero en Gràcia. Pide presupuesto por WhatsApp.", mode="quote", whatsapp=wa("677 87 03 94"),
 address="Carrer del Profeta, 4, 1º 2ª, 08012 Barcelona", district="Gràcia", phone="677 87 03 94", rating="4,9", reviews="39",
 words=["Fonta", "nero"], title_html="Fontanero<br>en Gràcia", title_sub="GRÀCIA · BCN", info_name="Profeta, 4", info_role="Fontanería",
 info_lines=["Carrer del Profeta, 4", "1º 2ª", "08012 Barcelona", "Tel. 677 87 03 94", "4,9 en Google", "39 reseñas"],
 cta_html="Presupuesto<br>por WhatsApp", cta_sub="677 87 03 94",
 canvas_label="Una llave grifa sobre el borde de un baño, en 3D.",
 services_kicker="Fontanería", services_title="Que el agua vaya por donde toca.", services_text="Cuéntalo como puedas y te dicen qué hace falta.",
 services=[["drop", "Fugas y goteos", "Cuando algo pierde agua y no sabes por dónde."], ["wrench", "Grifos y sanitarios", "Cambiar o reparar lo que ya no funciona bien."], ["gauge", "Revisar la instalación", "Mirar tuberías y llaves antes de que den problemas."]],
 where_title="En Gràcia, en Carrer del Profeta.", quote_title="Presupuesto por WhatsApp.",
 quote_text="Marca qué necesitas y escribe lo que ves. Se abre WhatsApp con el mensaje listo.",
 credits="Fondo HDRI «Modern Bathroom» de Poly Haven (CC0). Modelo 3D de BlenderKit (CC0), render en Blender.",
 palette=dict(dark=True, bg="#0b1218", ink="#eaf3f8", muted="#8ea4b3", card="#111b24", accent="#2fb4ff", accent_ink="#041018", head="Space Grotesk", mono="JetBrains Mono",
  aside="linear-gradient(160deg,#14283a,#0d1822)", hud_ink="#f1f8fc", gw_color="rgba(238,247,252,.94)", gw1=("140px", "130px"), gw2=("780px", "470px"), tag=("930px", "610px"), cta_bg="#eaf3f8", cta_ink="#0b1218"),
 **quote(["Fuga", "Grifo o cisterna", "Atasco", "Instalación", "Otra cosa"], ["Dónde", "Cocina, baño… (opcional)"], "Ej.: gotea el grifo del baño desde ayer"))

add("electricista-marco-antonio", name="Marco Antonio · Fontanero y electricista", brand_main="Marco Antonio", mark="MA", trade="Electricidad",
 meta="Electricista y fontanero en Barcelona. Pide presupuesto por WhatsApp.", mode="quote", whatsapp=wa("637 41 93 53"),
 address="Po. Pujada, 21, Principal 1ª, 08018 Barcelona", district="Barcelona", phone="637 41 93 53", rating="4,6", reviews="35",
 words=["Electri", "cista"], title_html="Electricista<br>y fontanero", title_sub="BARCELONA", info_name="Marco Antonio", info_role="Electricidad y fontanería",
 info_lines=["Po. Pujada, 21", "Principal 1ª", "08018 Barcelona", "Tel. 637 41 93 53", "4,6 en Google", "35 reseñas"],
 cta_html="Presupuesto<br>por WhatsApp", cta_sub="637 41 93 53",
 canvas_label="Una bombilla de filamento sobre un banco de trabajo, en 3D.",
 services_kicker="Instalaciones", services_title="Luz, enchufes y lo que no funciona.", services_text="Cuéntalo como puedas y te dicen qué hace falta.",
 services=[["bolt", "Averías eléctricas", "Cortes de luz, enchufes que no van, diferenciales que saltan."], ["lamp", "Luces y puntos de luz", "Instalar o cambiar lámparas, focos e interruptores."], ["wrench", "Fontanería", "También se encargan de grifos, fugas y reparaciones de agua."]],
 where_title="En Barcelona, en Po. Pujada.", quote_title="Presupuesto por WhatsApp.",
 quote_text="Marca qué necesitas y escribe lo que pasa. Se abre WhatsApp con el mensaje listo.",
 credits="Fondo HDRI «Small Workshop» de Poly Haven (CC0). Modelo 3D de BlenderKit (CC0), render en Blender.",
 palette=dict(dark=True, bg="#12110c", ink="#f6f1e1", muted="#b0a98f", card="#1a1810", accent="#ffc928", accent_ink="#1a1400", head="Oswald", mono="Share Tech Mono", weight=700, case="uppercase",
  aside="linear-gradient(160deg,#2a2410,#1a1608)", hud_ink="#fff8e0", gw_color="rgba(255,248,224,.94)", gw1=("120px", "120px"), gw2=("760px", "480px"), tag=("940px", "610px"), cta_bg="#ffc928", cta_ink="#1a1400"),
 **quote(["Sin luz", "Enchufe o interruptor", "Lámpara o foco", "Cuadro eléctrico", "Otra cosa"], ["Dónde", "Piso, local… (opcional)"], "Ej.: se va la luz cuando pongo el horno"))

add("tapiceria-lo-ar", name="Tapisseria y Decoración Lo Ar", brand_main="Lo Ar", mark="LA", trade="Tapicería",
 meta="Tapicería y decoración en Horta-Guinardó. Pide presupuesto por llamada.", mode="quote", whatsapp="",
 address="Carrer de Varsòvia, 77, 08041 Barcelona", district="Horta-Guinardó", phone="934 35 70 01", rating="5,0", reviews="115",
 words=["Tapi", "cería"], title_html="Tapicería<br>y decoración", title_sub="HORTA-GUINARDÓ · BCN", info_name="Varsòvia, 77", info_role="Tapicería",
 info_lines=["Carrer de Varsòvia, 77", "08041 Barcelona", "Tel. 934 35 70 01", "5,0 en Google", "115 reseñas"],
 cta_html="Cuéntanos<br>qué tapizar", cta_sub="934 35 70 01",
 canvas_label="Un sillón tapizado en verde en una tienda de decoración, en 3D.",
 services_kicker="Taller", services_title="Dar una segunda vida a lo que tienes.", services_text="Sillas, sillones, sofás… cuéntanos qué quieres renovar.",
 services=[["sofa", "Sillas y sillones", "Retapizar lo que tienes con la tela que elijas."], ["scissors", "Cortinas y textiles", "Confección y arreglos de tela para el hogar."], ["brush", "Decoración", "Ideas y materiales para renovar una estancia."]],
 where_title="En Horta-Guinardó, en Varsòvia.", quote_title="Cuéntanos qué quieres tapizar.",
 quote_text="Marca qué necesitas y escribe lo que tienes. En la web real, la solicitud llegaría al taller; aquí se prepara el mensaje.",
 credits="Fondo HDRI «Decor Shop» de Poly Haven (CC0). Modelo 3D «Green Chair 01» de BlenderKit (CC0), render en Blender.",
 hero_dark=True, palette=dict(dark=False, bg="#f4efe6", ink="#26331f", muted="#6b7660", card="#ffffff", accent="#4a6b2f", accent_ink="#ffffff", head="Playfair Display", mono="IBM Plex Mono", weight=700,
  aside="linear-gradient(160deg,#3a4f26,#26361a)", hud_ink="#f7f1e4", gw_color="rgba(247,241,228,.95)", gw1=("140px", "120px"), gw2=("740px", "470px"), tag=("920px", "610px"), cta_bg="#26331f", cta_ink="#f4efe6", radius="20px"),
 **quote(["Silla", "Sillón", "Sofá", "Cortinas", "Otra cosa"], ["Medidas", "Aprox. (opcional)"], "Ej.: sillón de abuela con el asiento hundido"))

add("movil-i-care", name="I Care · Reparación de móviles", brand_main="I Care", mark="IC", trade="Reparación de móviles",
 meta="Reparación de móviles en Ciutat Vella. Pide presupuesto por WhatsApp.", mode="quote", whatsapp=wa("674 27 55 21"),
 address="Carrer del Carme, 39, 08001 Barcelona", district="Ciutat Vella", phone="674 27 55 21", rating="4,9", reviews="522",
 words=["I", "Care"], title_html="Reparación<br>de móviles", title_sub="CIUTAT VELLA · BCN", info_name="Carme, 39", info_role="Reparación de móviles",
 info_lines=["Carrer del Carme, 39", "08001 Barcelona", "Tel. 674 27 55 21", "4,9 en Google", "522 reseñas"],
 cta_html="Presupuesto<br>por WhatsApp", cta_sub="674 27 55 21",
 canvas_label="Un teléfono móvil sobre un mostrador en una tienda, en 3D.",
 services_kicker="Reparación", services_title="Tu móvil, otra vez como nuevo.", services_text="Dinos el modelo y qué le pasa; te dicen qué se puede hacer.",
 services=[["mobile", "Pantalla rota", "Cambiar el cristal o la pantalla que se ha roto."], ["bolt", "Batería y carga", "Cuando dura poco o no carga bien."], ["gauge", "Otras averías", "Cuéntanos qué le pasa y lo miramos."]],
 where_title="En Ciutat Vella, en Carrer del Carme.", quote_title="Presupuesto por WhatsApp.",
 quote_text="Marca qué le pasa e indica el modelo. Se abre WhatsApp con el mensaje listo.",
 credits="Fondo HDRI «Phone Shop» de Poly Haven (CC0). Modelo 3D de BlenderKit, render en Blender.",
 palette=dict(dark=True, bg="#0e0b1a", ink="#f0ecff", muted="#a198c9", card="#16122a", accent="#8b6cff", accent_ink="#ffffff", head="Sora", mono="JetBrains Mono",
  aside="linear-gradient(160deg,#241c4a,#150f30)", hud_ink="#f6f3ff", gw_color="rgba(244,240,255,.94)", gw1=("280px", "140px"), gw2=("800px", "470px"), tag=("930px", "610px"), cta_bg="#f0ecff", cta_ink="#0e0b1a", gw_size="260px"),
 **quote(["Pantalla", "Batería", "No carga", "Cámara", "Otra cosa"], ["Modelo", "Ej.: iPhone 13 (opcional)"], "Ej.: se me cayó y la pantalla está rota"))

add("zapateria-rapido-mancha", name="Rápido Mancha · Calzado y llaves", brand_main="Rápido Mancha", mark="RM", trade="Reparación de calzado",
 meta="Reparación de calzado y duplicado de llaves en Sant Martí. Pide presupuesto por WhatsApp.", mode="quote", whatsapp=wa("635 11 47 73"),
 address="Gran Via de les Corts Catalanes, 873, 08018 Barcelona", district="Sant Martí", phone="635 11 47 73", rating="4,9", reviews="99",
 words=["Rápido", "Mancha"], title_html="Calzado<br>y llaves", title_sub="SANT MARTÍ · BCN", info_name="Gran Via, 873", info_role="Calzado y llaves",
 info_lines=["Gran Via de les Corts", "Catalanes, 873", "08018 Barcelona", "Tel. 635 11 47 73", "4,9 en Google", "99 reseñas"],
 cta_html="Presupuesto<br>por WhatsApp", cta_sub="635 11 47 73",
 canvas_label="Unas botas de cuero sobre una mesa de madera, en 3D.",
 services_kicker="Zapatería", services_title="Arreglar antes que tirar.", services_text="Manda una foto o cuéntalo; te dicen si tiene arreglo.",
 services=[["shoe", "Reparación de calzado", "Suelas, tacones y lo que haga falta para seguir usándolo."], ["key", "Duplicado de llaves", "Copias de llaves."], ["scissors", "Otros arreglos", "Cuéntanos qué tienes y lo miramos."]],
 where_title="En Sant Martí, en la Gran Via.", quote_title="Presupuesto por WhatsApp.",
 quote_text="Marca qué traes y escribe qué le pasa. Se abre WhatsApp con el mensaje listo.",
 credits="Fondo HDRI «Wooden Studio 05» de Poly Haven (CC0). Modelo 3D de BlenderKit, render en Blender.",
 palette=dict(dark=False, bg="#f6efe6", ink="#2a1c12", muted="#7b6654", card="#ffffff", accent="#9a4a1f", accent_ink="#ffffff", head="DM Serif Display", mono="DM Mono", weight=400, track="-.02em",
  aside="linear-gradient(160deg,#4e2a14,#321a0c)", hud_ink="#2a1c12", gw_color="rgba(42,28,18,.9)", gw1=("110px", "120px"), gw2=("740px", "470px"), tag=("930px", "610px"), cta_bg="#2a1c12", cta_ink="#fbf3ea", gw_size="230px"),
 **quote(["Suelas", "Tacones", "Cremallera", "Llaves", "Otra cosa"], ["Qué traes", "Zapatos, botas, bolso… (opcional)"], "Ej.: unas botas con la suela despegada"))

add("pintura-arts-kromia", name="Arts-kromia Pintores", brand_main="Arts-kromia", mark="AK", trade="Pintura",
 meta="Pintores en Gràcia. Pide presupuesto por WhatsApp.", mode="quote", whatsapp=wa("609 32 55 77"),
 address="Carrer del Progrés, 17, 08012 Barcelona", district="Gràcia", phone="609 32 55 77", rating="", reviews="",
 words=["Arts", "kromia"], title_html="Pintores<br>en Gràcia", title_sub="GRÀCIA · BCN", info_name="Progrés, 17", info_role="Pintura",
 info_lines=["Carrer del Progrés, 17", "08012 Barcelona", "Tel. 609 32 55 77"],
 cta_html="Presupuesto<br>por WhatsApp", cta_sub="609 32 55 77",
 canvas_label="Un pincel y pintura en un estudio de arte, en 3D.",
 services_kicker="Pintura", services_title="Paredes limpias y con color.", services_text="Cuéntanos qué quieres pintar y te dicen qué hace falta.",
 services=[["brush", "Pintura de interiores", "Paredes y techos de pisos y locales."], ["check", "Preparación de paredes", "Arreglar y dejar la pared lista antes de pintar."], ["floor", "Acabados", "Que quede bien rematado, sin prisas."]],
 where_title="En Gràcia, en Carrer del Progrés.", quote_title="Presupuesto por WhatsApp.",
 quote_text="Marca qué quieres pintar y escribe los detalles. Se abre WhatsApp con el mensaje listo.",
 credits="Fondo HDRI «Art Studio» de Poly Haven (CC0). Modelo 3D de BlenderKit, render en Blender.",
 palette=dict(dark=False, bg="#f3f1ee", ink="#1a1a24", muted="#6c6c7a", card="#ffffff", accent="#e5473d", accent_ink="#ffffff", head="Syne", mono="Space Mono", weight=800, track="-.05em",
  aside="linear-gradient(160deg,#1f1f33,#13131f)", hud_ink="#16161f", gw_color="rgba(26,26,36,.92)", gw1=("120px", "130px"), gw2=("740px", "470px"), tag=("930px", "610px"), cta_bg="#16161f", cta_ink="#f6f4f0", gw_size="230px"),
 **quote(["Salón o habitación", "Cocina o baño", "Fachada o portal", "Local", "Otra cosa"], ["Metros", "Aprox. (opcional)"], "Ej.: pintar un piso de 60 m² antes de mudarnos"))

add("cerrajeria-rapido-cesar", name="Rápido César · Llaves y calzado", brand_main="Rápido César", mark="RC", trade="Cerrajería",
 meta="Cerrajero, duplicado de llaves y calzado en Ciutat Vella. Pide presupuesto por llamada.", mode="quote", whatsapp="",
 address="Carrer de l'Hospital, 65, baixos, 08001 Barcelona", district="Ciutat Vella", phone="931 81 49 50", rating="4,7", reviews="157",
 words=["Rápido", "César"], title_html="Llaves<br>y cerrajería", title_sub="CIUTAT VELLA · BCN", info_name="Hospital, 65", info_role="Llaves y calzado",
 info_lines=["Carrer de l'Hospital, 65", "Baixos", "08001 Barcelona", "Tel. 931 81 49 50", "4,7 en Google", "157 reseñas"],
 cta_html="Llámanos<br>o cuéntanos", cta_sub="931 81 49 50",
 canvas_label="Un candado antiguo sobre un banco de trabajo, en 3D.",
 services_kicker="Cerrajería", services_title="Una llave que abre, y bien.", services_text="Cuéntanos qué necesitas y te dicen cómo lo hacen.",
 services=[["key", "Duplicado de llaves", "Copias de llaves."], ["door", "Cerrajería", "Cerraduras y puertas que no cierran bien."], ["shoe", "Reparación de calzado", "También arreglan calzado."]],
 where_title="En Ciutat Vella, en Carrer de l'Hospital.", quote_title="Cuéntanos qué necesitas.",
 quote_text="Marca qué necesitas y escribe los detalles. En la web real, el mensaje llegaría directo al local.",
 credits="Fondo HDRI «Workshop» de Poly Haven (CC0). Modelo 3D de BlenderKit, render en Blender.",
 palette=dict(dark=True, bg="#101214", ink="#eef0f2", muted="#9aa2aa", card="#171a1d", accent="#ff9f1c", accent_ink="#1a1000", head="Barlow Condensed", mono="Share Tech Mono", weight=800, case="uppercase", track="-.01em",
  aside="linear-gradient(160deg,#25292e,#16181b)", hud_ink="#f4f6f8", gw_color="rgba(244,246,248,.94)", gw1=("110px", "100px"), gw2=("740px", "480px"), tag=("930px", "610px"), cta_bg="#ff9f1c", cta_ink="#1a1000", gw_size="250px"),
 **quote(["Llaves", "Cerradura", "Puerta", "Calzado", "Otra cosa"], ["Dónde", "Piso, local… (opcional)"], "Ej.: necesito copiar dos llaves de seguridad"))

add("afilado-servi-rapit", name="Servi Rapit · Calzado, llaves y afilado", brand_main="Servi Rapit", mark="SR", trade="Afilado",
 meta="Reparación de calzado, llaves y afilado en el Eixample. Pide presupuesto por WhatsApp.", mode="quote", whatsapp=wa("663 53 48 32"),
 address="Gran Via de les Corts Catalanes, 685 (esq. Nàpols), 08013 Barcelona", district="Eixample", phone="663 53 48 32", rating="4,5", reviews="69",
 words=["Servi", "Rapit"], title_html="Afilado<br>y llaves", title_sub="EIXAMPLE · BCN", info_name="Gran Via, 685", info_role="Calzado, llaves, afilado",
 info_lines=["Gran Via de les Corts", "Catalanes, 685", "Esq. Nàpols", "08013 Barcelona", "Tel. 663 53 48 32", "4,5 en Google", "69 reseñas"],
 cta_html="Presupuesto<br>por WhatsApp", cta_sub="663 53 48 32",
 canvas_label="Unas tijeras y herramientas de afilado en un taller, en 3D.",
 services_kicker="Servicios", services_title="Todo lo que se arregla en un momento.", services_text="Calzado, llaves y filos: cuéntanos qué traes.",
 services=[["scissors", "Afilado", "Tijeras, cuchillos y herramientas con el filo gastado."], ["key", "Duplicado de llaves", "Copias de llaves."], ["shoe", "Reparación de calzado", "Arreglos para seguir usando lo que tienes."]],
 where_title="En el Eixample, en la Gran Via.", quote_title="Presupuesto por WhatsApp.",
 quote_text="Marca qué traes y escribe qué necesitas. Se abre WhatsApp con el mensaje listo.",
 credits="Fondo HDRI «Machine Shop 01» de Poly Haven (CC0). Modelo 3D de BlenderKit, render en Blender.",
 hero_dark=True, palette=dict(dark=False, bg="#eceff1", ink="#1b2530", muted="#62707d", card="#ffffff", accent="#d92d20", accent_ink="#ffffff", head="Archivo", mono="JetBrains Mono", weight=900, track="-.04em",
  aside="linear-gradient(160deg,#1f2a36,#121a22)", hud_ink="#f4f7f9", gw_color="rgba(244,247,249,.95)", gw1=("120px", "120px"), gw2=("740px", "470px"), tag=("930px", "610px"), cta_bg="#16202a", cta_ink="#f2f5f7"),
 **quote(["Afilado", "Llaves", "Calzado", "Otra cosa"], ["Qué traes", "Cuchillos, tijeras… (opcional)"], "Ej.: cuatro cuchillos de cocina que ya no cortan"))

add("tapiceria-bh", name="Tapisseria B&H", brand_main="B&H", mark="BH", trade="Tapicería de coche y cortinas",
 meta="Tapicería de coche, cortinas y gomaespuma en Horta-Guinardó. Pide presupuesto por WhatsApp.", mode="quote", whatsapp=wa("625 59 36 43"),
 address="Carrer de Garriga i Roca, 4-6, 08041 Barcelona", district="Horta-Guinardó", phone="625 59 36 43", rating="5,0", reviews="33",
 words=["Tapis", "seria"], title_html="Tapicería<br>de coche", title_sub="HORTA-GUINARDÓ · BCN", info_name="Garriga i Roca, 4-6", info_role="Tapicería",
 info_lines=["Carrer de Garriga", "i Roca, 4-6", "08041 Barcelona", "Tel. 625 59 36 43", "5,0 en Google", "33 reseñas"],
 cta_html="Presupuesto<br>por WhatsApp", cta_sub="625 59 36 43",
 canvas_label="Un asiento de coche tapizado en un taller, en 3D.",
 services_kicker="Taller", services_title="Asientos, cortinas y gomaespuma.", services_text="Cuéntanos qué quieres renovar y de qué material.",
 services=[["car", "Tapicería de automóvil", "Asientos y revestimientos del coche."], ["sofa", "Gomaespuma", "Relleno a medida para asientos y cojines."], ["scissors", "Cortinas", "Confección de cortinas."]],
 where_title="En Horta-Guinardó, en Garriga i Roca.", quote_title="Presupuesto por WhatsApp.",
 quote_text="Marca qué quieres renovar y escribe los detalles. Se abre WhatsApp con el mensaje listo.",
 credits="Fondo HDRI «Autoshop 01» de Poly Haven (CC0). Modelo 3D de BlenderKit, render en Blender.",
 palette=dict(dark=True, bg="#140b0c", ink="#f6ecec", muted="#b39a9b", card="#1d1112", accent="#e03a3e", accent_ink="#ffffff", head="Bebas Neue", mono="Share Tech Mono", weight=400, case="uppercase", track="0",
  aside="linear-gradient(160deg,#3a1517,#220c0d)", hud_ink="#fff3f3", gw_color="rgba(255,243,243,.94)", gw1=("120px", "100px"), gw2=("760px", "470px"), tag=("930px", "610px"), cta_bg="#f6ecec", cta_ink="#140b0c", gw_size="270px"),
 **quote(["Asientos de coche", "Gomaespuma", "Cortinas", "Otra cosa"], ["Qué coche o medidas", "(opcional)"], "Ej.: tapizar los asientos delanteros"))
