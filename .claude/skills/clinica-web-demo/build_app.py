#!/usr/bin/env python3
"""App de gestión (agenda, pacientes, tratamientos) con el mismo estilo que la web de la clínica.
python build_app.py clinics/<slug>.json [out_dir]           -> <out_dir>/gestion.html
python build_app.py clinics/<slug>.json [out_dir] --motion  -> <out_dir>/gestion-motion.html (variante con motion design:
  sidebar flotante, tarjetas, transiciones; misma lógica y datos que gestion.html, HTML único con Motion incrustado de motion/)
Usa la misma combinación de clinics/_asignadas.json (ejecuta antes build.py). Sin servidor: datos en localStorage."""
import json, sys
from pathlib import Path
H = Path(__file__).parent
MOTION = "--motion" in sys.argv
args = [a for a in sys.argv[1:] if a != "--motion"]
c = json.load(open(args[0], encoding="utf-8"))
out = Path(args[1]) if len(args) > 1 else Path("out") / c["slug"]
reg = json.load(open(H/"clinics"/"_asignadas.json"))
combo = c.get("template") or reg.get(c["slug"]) or sys.exit("Ejecuta antes build.py para asignar plantilla")
TH = json.load(open(H/"themes"/f'{combo.split("/")[0]}.json', encoding="utf-8"))
vars_ = dict(TH["vars"])
# fondo plano en la app (el degradado/vídeo es solo para la web pública)
css = TH["css"].replace(".arc{opacity:.5}", "")
t = (H/"app_template.html").read_text(encoding="utf-8")
seed = c.get("services") or []
note = ("Lista de partida tomada de su ficha pública; pendiente de confirmar por la clínica." if seed
        else "Añade los tratamientos de la clínica con «+ Tratamiento».")
bg = vars_["bg"].lstrip("#"); lum = sum(int(bg[i:i+2], 16)*w for i, w in ((0, .299), (2, .587), (4, .114)))/255
scheme = "dark" if lum < .5 else "light"
# tarjetas coherentes con cada estilo (radio, sombra, títulos)
APP_CSS = {
 "equilibrium": ":root{--r:18px;--sh:0 10px 30px rgba(0,0,0,.35)}.card,.row,.day{backdrop-filter:blur(6px)}",
 "crema": ":root{--r:22px}h3{font-size:22px}.kpi b{font-style:italic}h2{font-size:34px}",
 "clinico": ":root{--r:12px;--sh:0 1px 2px rgba(11,37,69,.06),0 4px 14px rgba(11,37,69,.06)}.card,.row,.day{background:#fff}",
 "salvia": ":root{--r:20px}h2{font-size:40px}h3{font-size:26px}dialog h3{font-size:30px}.kpi b{font-size:44px}",
 "noche": ":root{--r:14px;--sh:0 10px 30px rgba(0,0,0,.4)}.kpi:before{width:100%;height:3px;bottom:auto}",
 "coral": ":root{--r:24px}h2{font-size:36px}.kpi:before{background:var(--notbg)}",
}
def _rgb(h): h = h.lstrip("#"); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def _hex(c): return "#%02x%02x%02x" % tuple(round(max(0, min(255, v))) for v in c)
def _mix(a, b, k): a, b = _rgb(a), _rgb(b); return _hex([a[i]*(1-k)+b[i]*k for i in range(3)])  # k = cuánto de b
def _lum(h): f = lambda v: v/12.92 if v <= .03928 else ((v+.055)/1.055)**2.4; r, g, b = (x/255 for x in _rgb(h)); return .2126*f(r)+.7152*f(g)+.0722*f(b)
def _cr(a, b): x, y = sorted((_lum(a), _lum(b))); return (y+.05)/(x+.05)
def _toward(col, ink, bg, need=4.8):  # oscurece col hacia ink hasta contraste >= need sobre bg
    for k in range(0, 101, 2):
        m = _mix(col, ink, k/100)
        if _cr(m, bg) >= need: return m
    return ink
def motion_page(app):
    """Monta la variante motion: plantilla nueva + script y diálogos de app_template.html (misma lógica) + Motion e iconos."""
    M = H/"motion"
    mt = (H/"app_template_motion.html").read_text(encoding="utf-8")
    script = re.search(r"<script>\n(.*?)</script></body>", app, re.S).group(1)
    dialogs = app[app.index('<dialog id="dc"'):app.rindex("</dialog>")+len("</dialog>")]
    # paleta: tinta oscura (sidebar y texto) + papel claro derivados del estilo de la web
    fgc = vars_["fgc"] if vars_["fgc"].startswith("#") and len(vars_["fgc"]) == 7 else "#ffffff"
    dark_theme = scheme == "dark"
    ink = vars_["bg"] if dark_theme else (fgc if _lum(fgc) < .2 else "#14181b")
    acc = vars_["accent"] if vars_["accent"].startswith("#") else "#7fe3c8"
    if dark_theme: paper = _mix(ink, "#ffffff", .955); page = _mix(ink, "#ffffff", .9); paper2 = _mix(ink, "#ffffff", .91)
    else: paper = vars_["bg"]; page = _mix(paper, ink, .07); paper2 = _mix(paper, ink, .08)  # estilos claros: su propio fondo (crema, azul claro…)
    on_acc = ink if _cr(ink, acc) >= _cr("#ffffff", acc) else "#ffffff"  # icono activo sobre el acento
    acc_soft = _mix(acc, "#ffffff", .62); acc_ink = _toward(acc, ink, "#ffffff"); acc_ink2 = _toward(acc, ink, acc_soft, 5)
    mut = _toward(_mix(ink, "#ffffff", .55), ink, paper, 4.8)
    sand, sand_ink = "#f4ead3", _toward("#9a6a14", "#000000", "#f4ead3", 5)
    rose, rose_ink = "#f8e3df", _toward("#b23a2c", "#000000", "#f8e3df", 5)
    stage = vars_.get("stage") if dark_theme else f"radial-gradient(120% 90% at 70% 20%,{_mix(ink, acc, .35)} 0%,{_mix(ink, acc, .12)} 45%,{ink} 100%)"
    hero_bg = _mix(ink, acc, .35) if not dark_theme else "#14525a"  # parte más clara del banner
    kick = next((k for k in (acc, _mix(acc, "#ffffff", .45), _mix(acc, "#ffffff", .7), "#ffffff") if _cr(k, hero_bg) >= 4.5 and _cr(k, ink) >= 4.5), "#ffffff")
    r, g, b = _rgb(ink)
    mv = {"ink": ink, "ink-rgb": f"{r},{g},{b}", "ink2": _mix(ink, "#ffffff", .16), "acc": acc, "on-acc": on_acc, "kick": kick, "acc-soft": acc_soft, "acc-soft2": _mix(acc, "#ffffff", .8),
          "acc-ink": acc_ink, "acc-ink2": acc_ink2, "paper": paper, "paper2": paper2, "page": page, "mut": mut, "sand": sand, "sand-ink": sand_ink,
          "rose": rose, "rose-ink": rose_ink, "stage": stage, "font": vars_["font"], "fonth": vars_["fonth"]}
    logo = ('<path d="M4 9c3 9 13 9 16 0"/><path d="M8 5.5c1.5 1 6.5 1 8 0"/>' if c.get("type", "dentista") == "dentista"
            else '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2"/>')
    icons = json.loads((M/"icons.json").read_text(encoding="utf-8")); icons.pop("_license", None)
    parts = {"MOTION_VARS": ";".join(f"--{k}:{v}" for k, v in mv.items()), "LOGO_SVG": logo, "DIALOGS": dialogs,
             "MOTION_VENDOR": (M/"vendor.min.js").read_text(encoding="utf-8"), "MOTION_APP": (M/"motion-app.js").read_text(encoding="utf-8"),
             "ICONS_JS": json.dumps(icons), "APP_SCRIPT": script}
    for k, v in parts.items():
        assert "{{"+k+"}}" in mt, k
        mt = mt.replace("{{"+k+"}}", v.replace("</script", "<\\/script"))
    return mt
hor = c.get("horario")
hnote = (f"Horario publicado de la clínica: {hor}. Cópialo aquí si sigue vigente." if hor else
         "No viene rellenado: pon el horario real de la clínica. Sin horario no se calculan huecos.")
rep = dict(SCHEME=scheme, HORARIO_NOTE=hnote,NAME=c["name"], NAME_JS=json.dumps(c["name"], ensure_ascii=False), SLUG=c["slug"],
  ADDR_FULL=f'{c["address"]}, {c.get("city","Rubí")}', FONT_LINK=TH["font_link"],
  THEME_VARS=";".join(f"--{k}:{v}" for k, v in vars_.items() if k != "stage"),
  THEME_CSS_APP=css + APP_CSS.get(combo.split('/')[0], ''), TREAT_NOTE_APP=note, SEED_JS=json.dumps(seed, ensure_ascii=False))
import re
if MOTION:
    t = motion_page(t)
for k, v in rep.items(): t = t.replace("{{"+k+"}}", v)
assert not re.findall(r"\{\{[A-Z_]+\}\}", t), re.findall(r"\{\{[A-Z_]+\}\}", t)
fn = "gestion-motion.html" if MOTION else "gestion.html"
out.mkdir(parents=True, exist_ok=True); (out/fn).write_text(t, encoding="utf-8"); print(out/fn, combo)
