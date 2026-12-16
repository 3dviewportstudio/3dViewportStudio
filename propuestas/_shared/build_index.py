#!/usr/bin/env python3
"""Genera propuestas/index.html: rejilla de tarjetas con las 15 demos."""
import sys, pathlib, html
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build2 import ALL, ROOT
e = html.escape
cards = []
for slug, b in ALL.items():
    t = b["tokens"]
    kind = "Cita previa" if b["mode"] == "booking" else "Presupuesto"
    cards.append(f'''<a class="card" href="{slug}/index.html" style="--a:{t["accent"]};--ai:{t["accent-ink"]}">
  <img src="{slug}/preview-desktop.png" alt="Captura de la propuesta para {e(b["name"])}" loading="lazy">
  <div class="body"><span class="chip">{kind}</span><h2>{e(b["name"])}</h2><p>{e(b.get("trade", b["info_role"]))} · {e(b["district"])}</p></div>
</a>''')
doc = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Propuestas de web · ViewportStudio3D</title><meta name="robots" content="noindex">
<style>
:root{{color-scheme:light dark;--bg:#f6f4f0;--ink:#16181c;--muted:#5d636b;--card:#fff;--line:rgba(0,0,0,.08)}}
@media(prefers-color-scheme:dark){{:root{{--bg:#0f1114;--ink:#eef0f3;--muted:#98a0aa;--card:#171a1f;--line:rgba(255,255,255,.09)}}}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,Segoe UI,Inter,sans-serif}}
header{{padding:48px 24px 8px;max-width:1200px;margin:auto}}h1{{font-size:clamp(28px,4vw,44px);margin:0 0 8px;letter-spacing:-.02em}}header p{{color:var(--muted);max-width:60ch;margin:0}}
main{{max-width:1200px;margin:auto;padding:24px;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px}}
.card{{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;text-decoration:none;color:inherit;box-shadow:0 14px 34px -26px rgba(0,0,0,.45);transition:transform .2s,box-shadow .2s}}
.card:hover,.card:focus-visible{{transform:translateY(-3px);box-shadow:0 22px 40px -24px rgba(0,0,0,.5)}}
.card img{{width:100%;aspect-ratio:16/10;object-fit:cover;display:block;background:#222}}
.body{{padding:16px 18px 18px}}.body h2{{font-size:18px;margin:8px 0 2px}}.body p{{margin:0;color:var(--muted);font-size:14px}}
.chip{{display:inline-block;font-size:12px;font-weight:600;padding:3px 10px;border-radius:99px;background:var(--a);color:var(--ai)}}
footer{{max-width:1200px;margin:auto;padding:8px 24px 48px;color:var(--muted);font-size:13px}}
</style></head><body>
<header><h1>Propuestas de web · 15 oficios de Barcelona</h1><p>Diseños de ejemplo de ViewportStudio3D para negocios que, en Google Maps, no muestran web propia. Ninguna es la web oficial del negocio. Cita previa solo en clínicas.</p></header>
<main>{"".join(cards)}</main>
<footer>Datos: Google Maps (15/12/2026). 3D: modelos de BlenderKit y Poly Haven, renderizados en Blender. Contacto: 3dviewportstudio@gmail.com</footer>
</body></html>'''
(ROOT / "index.html").write_text(doc, encoding="utf-8")
print("index ok", len(cards))
