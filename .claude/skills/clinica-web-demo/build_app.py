#!/usr/bin/env python3
"""App de gestión (agenda, pacientes, tratamientos) con el mismo estilo que la web de la clínica.
python build_app.py clinics/<slug>.json [out_dir]  -> <out_dir>/gestion.html
Usa la misma combinación de clinics/_asignadas.json (ejecuta antes build.py). Sin servidor: datos en localStorage."""
import json, sys
from pathlib import Path
H = Path(__file__).parent
c = json.load(open(sys.argv[1], encoding="utf-8"))
out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("out") / c["slug"]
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
hor = c.get("horario")
hnote = (f"Horario publicado de la clínica: {hor}. Cópialo aquí si sigue vigente." if hor else
         "No viene rellenado: pon el horario real de la clínica. Sin horario no se calculan huecos.")
rep = dict(SCHEME=scheme, HORARIO_NOTE=hnote,NAME=c["name"], NAME_JS=json.dumps(c["name"], ensure_ascii=False), SLUG=c["slug"],
  ADDR_FULL=f'{c["address"]}, {c.get("city","Rubí")}', FONT_LINK=TH["font_link"],
  THEME_VARS=";".join(f"--{k}:{v}" for k, v in vars_.items() if k != "stage"),
  THEME_CSS_APP=css + APP_CSS.get(combo.split('/')[0], ''), TREAT_NOTE_APP=note, SEED_JS=json.dumps(seed, ensure_ascii=False))
for k, v in rep.items(): t = t.replace("{{"+k+"}}", v)
import re
assert not re.findall(r"\{\{[A-Z_]+\}\}", t), re.findall(r"\{\{[A-Z_]+\}\}", t)
out.mkdir(parents=True, exist_ok=True); (out/"gestion.html").write_text(t, encoding="utf-8"); print(out/"gestion.html", combo)
