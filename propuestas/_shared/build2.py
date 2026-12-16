#!/usr/bin/env python3
"""Genera las 15 demos con héroe renderizado en Blender (fondo + objeto con alfa; el texto gigante va entre ambos)."""
import pathlib, re, sys, json
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import build
from build import page, ICON, ROOT, DARK_SCRIM
from data import BUSINESSES
import data2
from titles import TITLES, JOIN, base_css
_LAY = pathlib.Path(__file__).parent / 'title_layout.json'
LAYOUT = json.loads(_LAY.read_text(encoding='utf-8')) if _LAY.exists() else {}
ICON.update(data2.EXTRA_ICONS)
ALL = {}
ALL.update(BUSINESSES)
ALL.update(data2.EXTRA)
OVR = {"clinisport-barcelona": {"gw_scale": .78}, "carpinteria-el-madero": {"gw_scale": .8}, "veterinae": {"gw_scale": .85}}
for _k, _v in OVR.items():
    if _k in ALL: ALL[_k].update(_v)
_cr = pathlib.Path(__file__).parent / "credits.json"
if _cr.exists():
    for _k, _v in json.loads(_cr.read_text(encoding="utf-8")).items():
        if _k in ALL: ALL[_k]["credits"] = _v

PARALLAX = """
const imgs = [...document.querySelectorAll('.hero img.still')], words = [...document.querySelectorAll('.stage')];
if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let tx = 0, ty = 0, cx = 0, cy = 0;
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; });
  hero.addEventListener('pointerleave', () => { tx = ty = 0; });
  (function loop() { cx += (tx - cx) * .06; cy += (ty - cy) * .06;
    imgs.forEach((i) => (i.style.transform = `translate(${(-cx * 10).toFixed(2)}px,${(-cy * 6).toFixed(2)}px) scale(1.03)`));
    words.forEach((w, k) => (w.style.translate = `${(cx * (k ? 22 : 18)).toFixed(2)}px ${(cy * 10).toFixed(2)}px`));
    requestAnimationFrame(loop); })();
}
"""

def lum(hexc):
    hexc = hexc.lstrip("#"); r, g, bl = (int(hexc[i:i + 2], 16) for i in (0, 2, 4)); return (r * 299 + g * 587 + bl * 114) / 1000

def layout(b):
    """Posición y tamaño del texto gigante: palabra 1 arriba a la izquierda, palabra 2 abajo a la derecha, objeto en el centro."""
    t = b["tokens"]
    n = max(len(w) for w in b["words"])
    size = max(120, min(235, int(560 / (0.62 * n))))
    size = int(size * b.get("gw_scale", 1))
    t["gw-size"] = f"{size}px"
    t["gw1-x"] = "190px"; t["gw1-y"] = b.get("gw1_y", "150px")
    t["gw-size-p"] = f"{int(size * .72)}px"
    t["tag-x"] = "1150px"; t["tag-y"] = "640px"
    dark = b.get("hero_dark", lum(t["bg"]) < 110)
    t["hud-ink-inv"] = "#f7f4ee" if lum(t["hud-ink"]) < 140 else "#101010"
    t["bg-blur"] = "0px"; t["bg-bright"] = "1"; t["bg-sat"] = "1"
    t["dim"] = ("linear-gradient(180deg, rgba(0,0,0,.4), rgba(0,0,0,0) 26%, rgba(0,0,0,0) 70%, rgba(0,0,0,.42))" if dark
                else "linear-gradient(180deg, rgba(255,255,255,.4), rgba(255,255,255,0) 26%, rgba(255,255,255,0) 70%, rgba(0,0,0,.1))")
    tv = TITLES.get(b["_slug"])
    if tv:
        t["gw-case"] = tv["case"]; t["gw-weight"] = str(tv["weight"]); t["font-giant"] = f"'{tv['font']}', sans-serif"
        fam = tv["font"].replace(" ", "+") + (":" + tv["spec"] if tv["spec"] else "")
        b["fonts"] += "&family=" + fam
        return base_css(b["_slug"]) + title_pos(LAYOUT.get(b["_slug"], {}))
    return f".gw2{{left:auto;right:{b.get('gw2_r', '120px')};top:{b.get('gw2_y', '415px')}}}"

def title_pos(L):
    """Posición calculada por fit_titles.py: escritorio (d) y retrato/móvil (m), en px del escenario 1440x900."""
    css = ""
    for key, sel, cls in (("d", "body:not(.portrait) .stage .gw1", "bd"), ("m", "body.portrait .stage .gw1", "bm")):
        v = L.get(key)
        if not v: continue
        css += f"{sel}{{left:{v['left']:.1f}px;top:{v['top']:.1f}px;font-size:{v['size']:.1f}px;text-align:{v['align']}}}"
        css += f"{sel} .sp.{cls}{{display:block}}"
    return css

def title_html(slug, joined):
    """Nombre en una sola pieza; los cortes posibles (tras espacio o guion) quedan marcados para escritorio/móvil."""
    L = LAYOUT.get(slug, {}); bd = set(L.get("d", {}).get("brk", [])); bm = set(L.get("m", {}).get("brk", []))
    parts = re.split(r"(?<=[ -])", joined); out = []
    for i, p in enumerate(parts):
        word = p.rstrip(" "); sp = " " if p.endswith(" ") else ""
        out.append(word.replace("&", "&amp;"))
        if i < len(parts) - 1:
            c = " ".join(x for x, on in (("bd", i in bd), ("bm", i in bm)) if on)
            out.append(f'<span class="sp{(" " + c) if c else ""}">{sp}</span>')
    return "".join(out)

def still(b):
    css2 = layout(b)
    h = page(b)
    w = b["words"]; joined = w[0] + JOIN.get(b["_slug"], "") + w[1]
    h = re.sub(r'(<span class="gw gw1 wd"[^>]*>).*?(</span>)<span class="gw gw2 wd"[^>]*>.*?</span>', lambda m: m.group(1) + title_html(b["_slug"], joined) + m.group(2), h, count=1, flags=re.S)
    h = h.replace('<link rel="preload" href="assets/env.hdr" as="fetch" crossorigin>\n', '')
    h = re.sub(r'<script type="importmap">.*?</script>\n', '', h, flags=re.S)
    h = h.replace('<canvas id="bg3d" aria-hidden="true"></canvas>', '<img id="bg3d" class="still" src="assets/bg.webp" alt="" fetchpriority="high" decoding="async">')
    h = re.sub(r'<canvas id="fg3d" role="img" aria-label="([^"]*)"></canvas>', r'<img id="fg3d" class="still" src="assets/fg.webp" alt="\1" decoding="async">', h)
    h = re.sub(r'<span class="drag-hint[^>]*>.*?</span>\n?', '', h)
    h = h.replace("import { initHero } from '../_shared/hero3d.js';\n", '')
    h = re.sub(r"initHero\(.*?\)\.then\(.*?\)\.catch\(.*?\}\);\n", "hero.classList.add('is-ready');\n" + PARALLAX, h, flags=re.S)
    h = h.replace('</style>', '.hero::before{background-image:url(assets/bg.webp)}#bg3d{filter:none;transform:scale(1.03)}#fg3d{cursor:default;pointer-events:none}' + css2 + '</style>', 1)
    # sin WhatsApp (teléfono fijo): llamada en lugar de wa.me
    if b["mode"] == "quote" and not b.get("whatsapp"):
        tel = "tel:+34" + b["phone"].replace(" ", "")
        h = re.sub(r'<a class="btn btn-ghost" href="https://wa\.me/"[^>]*>.*?</a>\n?', '', h)
        h = h.replace('href="https://wa.me/" aria-label="Escribir por WhatsApp" target="_blank" rel="noopener"', f'href="{tel}" aria-label="Llamar"')
        h = h.replace('Enviar por WhatsApp</button>', 'Preparar el mensaje</button>')
        h = h.replace('Se abre WhatsApp con el mensaje ya escrito. Tú decides si lo envías.', 'Se prepara el mensaje y puedes llamar para contárselo.')
        h = h.replace('{"whatsapp": ""', '{"whatsapp": "", "tel": "%s"' % tel)
    # sin valoración (pocas reseñas): se quita la etiqueta
    if not b.get('rating'):
        h = re.sub(r'<div class="stage stage-front".*?</div></div>\n', '', h, flags=re.S)
    return h

if __name__ == "__main__":
    only = sys.argv[1:]
    for slug, b in ALL.items():
        if only and slug not in only: continue
        b["_slug"] = slug
        b.setdefault('_fonts0', b['fonts']); b['fonts'] = b['_fonts0']
        b["tokens"].setdefault("scrim", DARK_SCRIM)
        if not b["reviews"]:
            b["rating"] = b["rating"] or ""
        out = ROOT / slug / "index.html"
        out.parent.mkdir(exist_ok=True)
        out.write_text(still(b), encoding="utf-8")
        print("ok", slug)
