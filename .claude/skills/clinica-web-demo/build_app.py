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
rep = dict(NAME=c["name"], NAME_JS=json.dumps(c["name"], ensure_ascii=False), SLUG=c["slug"],
  ADDR_FULL=f'{c["address"]}, {c.get("city","Rubí")}', FONT_LINK=TH["font_link"],
  THEME_VARS=";".join(f"--{k}:{v}" for k, v in vars_.items() if k != "stage"),
  THEME_CSS_APP=css, TREAT_NOTE_APP=note, SEED_JS=json.dumps(seed, ensure_ascii=False))
for k, v in rep.items(): t = t.replace("{{"+k+"}}", v)
out.mkdir(parents=True, exist_ok=True); (out/"gestion.html").write_text(t, encoding="utf-8"); print(out/"gestion.html", combo)
