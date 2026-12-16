# Genera propuestas/v2/<slug>/index.html y propuestas/v2/index.html.
# Uso: python3 propuestas/v2/_build/build.py [slug ...]
import importlib, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from common import load, page, e, rating_line  # noqa: E402

V2 = Path(__file__).resolve().parents[1]

ORDER = ["tallers-angel", "clinisport-barcelona", "veterinae", "carpinteria-el-madero", "podologia-condal",
         "osteopatia-santiago-gil", "fontanero-oliva", "electricista-marco-antonio", "tapiceria-lo-ar",
         "movil-i-care", "zapateria-rapido-mancha", "pintura-arts-kromia", "cerrajeria-rapido-cesar",
         "afilado-servi-rapit", "tapiceria-bh"]

# Resumen de la dirección de arte (se usa en el índice).
ART = {}


def main(only):
    B = load()
    built = []
    for slug in ORDER:
        mod_name = "d_" + slug.replace("-", "_")
        try:
            mod = importlib.import_module(mod_name)
        except ModuleNotFoundError:
            continue
        ART[slug] = getattr(mod, "ART", "")
        built.append(slug)
        if only and slug not in only:
            continue
        b = B[slug]
        out = mod.build(b)
        html = page(b, **out)
        d = V2 / slug
        d.mkdir(exist_ok=True)
        (d / "index.html").write_text(html, encoding="utf-8")
        print("ok", slug, f"{len(html)//1024} KB")
    index(B, built)


def index(B, slugs):
    cards = []
    for s in slugs:
        b = B[s]
        kind = "Cita previa" if b["mode"] == "booking" else ("Presupuesto por WhatsApp" if b["whatsapp"] else "Botón de llamada")
        cards.append(f'''<li class="card">
  <a href="{s}/index.html">
    <span class="shot"><img src="{s}/preview-desktop.png" alt="Portada de la propuesta para {e(b["name"])} en escritorio" loading="lazy" width="1440" height="900"></span>
    <span class="body">
      <span class="tag">{e(kind)}</span>
      <strong>{e(b["name"])}</strong>
      <span class="meta">{e(b["district"])} · {e(rating_line(b) or "sin reseñas en Google")}</span>
      <span class="art">{e(ART.get(s, ""))}</span>
    </span>
  </a>
  <a class="mob" href="{s}/preview-movil.png">Ver captura de móvil</a>
</li>''')
    html = f'''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Propuestas v2 · motion design</title><meta name="robots" content="noindex, nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;800&display=swap">
<style>
:root{{--bg:#f3f1ec;--ink:#151515;--mut:#66625a;--card:#fff;--line:rgba(0,0,0,.08)}}
@media (prefers-color-scheme:dark){{:root{{--bg:#121212;--ink:#f1efe9;--mut:#a29d93;--card:#1c1c1c;--line:rgba(255,255,255,.08)}}}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.5 'Inter Tight',system-ui,sans-serif}}
header{{padding:48px 20px 24px;max-width:1280px;margin:0 auto}}
h1{{font-weight:800;font-size:clamp(34px,5vw,56px);letter-spacing:-.03em;line-height:1;margin:0 0 12px}}
header p{{color:var(--mut);max-width:62ch;margin:0}}
ul{{list-style:none;padding:0 20px 64px;margin:0 auto;max-width:1280px;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:22px}}
.card{{background:var(--card);border-radius:18px;overflow:hidden;box-shadow:0 1px 0 var(--line),0 18px 40px -28px rgba(0,0,0,.35);display:flex;flex-direction:column;transition:transform .2s}}
.card:hover{{transform:translateY(-3px)}}
.card>a:first-child{{text-decoration:none;color:inherit;display:flex;flex-direction:column;flex:1}}
.shot{{aspect-ratio:16/10;overflow:hidden;background:#ddd}}.shot img{{width:100%;height:100%;object-fit:cover;object-position:top}}
.body{{padding:16px 18px 6px;display:grid;gap:6px}}
.tag{{justify-self:start;font-size:12px;font-weight:600;padding:4px 9px;border-radius:99px;background:var(--bg)}}
strong{{font-size:18px;letter-spacing:-.01em}}.meta{{color:var(--mut);font-size:14px}}.art{{font-size:14px}}
.mob{{padding:6px 18px 16px;font-size:13px;color:var(--mut)}}
a:focus-visible{{outline:3px solid #1a5cff;outline-offset:3px;border-radius:6px}}
footer{{padding:0 20px 40px;max-width:1280px;margin:0 auto;color:var(--mut);font-size:13px}}
</style></head><body>
<header><h1>Propuestas web · v2</h1>
<p>{len(slugs)} demos para negocios de Barcelona sin web propia. Motion design hecho con CSS, SVG y JS: sin 3D, sin fotos y sin librerías. Cada una con su propia dirección de arte.</p></header>
<ul>{"".join(cards)}</ul>
<footer>Propuestas de diseño de ViewportStudio3D · ninguna es la web oficial del negocio. Uso interno: no publicar.</footer>
</body></html>'''
    (V2 / "index.html").write_text(html, encoding="utf-8")
    print("index", len(slugs))


if __name__ == "__main__":
    main(set(sys.argv[1:]))
