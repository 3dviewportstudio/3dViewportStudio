"""Dirección de arte de los títulos de portada.

Cada demo tiene su propia tipografía, caja, tracking y acabado (personalidad), pero todas comparten
el mismo sistema de composición (coherencia):
  * el nombre va completo en UNA pieza; solo se parte en líneas por los espacios del propio nombre;
  * se apoya en uno de dos raíles: banda alta (bajo el titular del HUD) o banda baja (sobre "Desliza"),
    alineado al margen izquierdo de la rejilla (a la derecha del menú) o centrado con el titular;
  * nunca toca el HUD (menú, ficha, valoración, CTA) y el objeto 3D solo puede montar un solape mínimo.
La posición y el tamaño exactos los calcula `fit_titles.py` midiendo la página real (escritorio y móvil)
y se guardan en `title_layout.json`; este archivo solo define el estilo.
"""

SHADOW_LIGHT = "0 2px 2px rgba(0,0,0,.10),0 10px 40px rgba(0,0,0,.28)"   # texto claro sobre foto
SHADOW_DARK = "0 1px 0 rgba(255,255,255,.25),0 10px 40px rgba(255,255,255,.35)"  # texto oscuro sobre foto clara


def T(font, spec="", weight=400, case="none", italic=False, track="-.02em", lh=".92", shadow=SHADOW_LIGHT,
      extra="", color=None, wrap=True, anchors=None, front=False, cover=0.008, color_m=None, shadow_m=None):
    return dict(font=font, spec=spec, weight=weight, case=case, italic=italic, track=track, lh=lh,
                shadow=shadow, extra=extra, color=color, wrap=wrap, anchors=anchors, front=front, cover=cover, color_m=color_m, shadow_m=shadow_m)


TITLES = {
    # Fisioterapia deportiva: grotesca ancha y rotunda, de equipación deportiva.
    # El esqueleto es fino: se admite que una tibia cruce una letra (solape deliberado, ~2 %).
    'clinisport-barcelona': T('Unbounded', 'wght@800', 800, 'uppercase', track="-.045em", lh=".9", cover=0.025),
    # Podología: romana itálica de alto contraste, calma clínica y elegante.
    'podologia-condal': T('Cormorant Garamond', 'ital,wght@1,600', 600, italic=True, track="-.015em", shadow=SHADOW_DARK),
    # Clínica veterinaria: grotesca amable en minúsculas, cercana.
    'veterinae': T('Bricolage Grotesque', 'opsz,wght@96,800', 800, 'lowercase', track="-.055em", shadow=SHADOW_DARK),
    # Osteopatía: serif editorial itálica, ligera, de consulta.
    'osteopatia-santiago-gil': T('Instrument Serif', 'ital@1', 400, italic=True, track="-.025em", shadow=SHADOW_DARK),
    # Taller mecánico: condensada de cartel de taller.
    'tallers-angel': T('Anton', '', 400, 'uppercase', track=".005em", lh=".95"),
    # Carpintería: slab de tipo de madera, como los tipos móviles de imprenta.
    'carpinteria-el-madero': T('Alfa Slab One', '', 400, track="-.01em"),
    # Fontanero: sans redondeada y pesada, de furgoneta rotulada.
    'fontanero-oliva': T('Rubik', 'wght@800', 800, 'uppercase', track="-.035em"),
    # Electricista: condensada de rótulo luminoso con halo cálido.
    'electricista-marco-antonio': T('Big Shoulders Display', 'wght@900', 900, 'uppercase', track=".01em", lh=".9",
                                    shadow="0 0 18px rgba(255,201,40,.45),0 0 60px rgba(255,170,30,.35),0 4px 30px rgba(0,0,0,.35)",
                                    color="#fff1c2"),
    # Tapicería y decoración: Didone itálica, de catálogo de interiorismo.
    'tapiceria-lo-ar': T('Bodoni Moda', 'ital,opsz,wght@1,96,600', 600, italic=True, track="-.03em"),
    # Reparación de móviles: grotesca técnica en minúsculas, de interfaz.
    'movil-i-care': T('Space Grotesk', 'wght@700', 700, 'lowercase', track="-.06em", lh=".85"),
    # Zapatería y llaves exprés: condensada itálica de rótulo, con sensación de rapidez.
    'zapateria-rapido-mancha': T('Barlow Condensed', 'ital,wght@1,800', 800, 'uppercase', italic=True, track="-.01em", lh=".88", shadow=SHADOW_DARK),
    # Pintores: trazo de rotulador/pincel, ligeramente inclinado como una firma.
    'pintura-arts-kromia': T('Permanent Marker', '', 400, track="-.01em", lh=".95", shadow=SHADOW_DARK, extra="transform:rotate(-3deg);"),
    # Cerrajería: estarcido industrial, como las chapas de llaves.
    'cerrajeria-rapido-cesar': T('Big Shoulders Stencil Display', 'wght@800', 800, 'uppercase', track=".02em", lh=".88",
                                 color="#221c16", shadow=SHADOW_DARK, color_m="#f4f6f8", shadow_m=SHADOW_LIGHT),
    # Afilado: condensada alta y cortante.
    'afilado-servi-rapit': T('League Gothic', '', 400, 'uppercase', track=".015em", lh=".9"),
    # Tapicería de coche: sans ancha itálica de competición. El asiento ocupa toda la escena, así que el
    # título va DELANTE del objeto (sobre la tapicería negra se lee perfecto) en lugar de detrás.
    'tapiceria-bh': T('Archivo', 'ital,wdth,wght@1,125,900', 900, 'uppercase', track="-.03em", lh=".88", front=True),
}
JOIN = {'tallers-angel': ' ', 'movil-i-care': ' ', 'zapateria-rapido-mancha': ' ', 'cerrajeria-rapido-cesar': ' ',
        'afilado-servi-rapit': ' ', 'pintura-arts-kromia': '-'}


def base_css(slug):
    """Estilo tipográfico del título (sin posición)."""
    t = TITLES[slug]
    css = (f".gw1{{font-style:{'italic' if t['italic'] else 'normal'};letter-spacing:{t['track']};line-height:{t['lh']};"
           f"text-shadow:{t['shadow']};{('color:' + t['color'] + '!important;') if t['color'] else ''}{t['extra']}}}"
           ".gw1 .ln{display:block}")
    if t['color_m']:  # en móvil el título cae sobre otra zona de la foto: color propio para mantener contraste
        css += f"body.portrait .stage .gw1{{color:{t['color_m']}!important;text-shadow:{t['shadow_m'] or t['shadow']}}}"
    if t['front']:
        css += ".stage:not(.stage-front){z-index:4}"
    return css
