#!/usr/bin/env python3
"""Hojas de capturas tras motion/qa_todas.sh:  python3 motion/hojas.py <dir_trabajo>
Por clínica: motion/demo/<slug>/hoja.jpg (Hoy 1440 + Hoy 390 + Agenda con estados 390 + confirmar borrado 1440).
Resumen: motion/demo/hoja-resumen-15.jpg (Hoy 1440 de cada clínica, con su nombre y estilo)."""
import sys, json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
H = Path(__file__).resolve().parent.parent; W = Path(sys.argv[1])
reg = json.load(open(H/"clinics"/"_asignadas.json"))
try: F = ImageFont.truetype("DejaVuSans-Bold.ttf", 22); f = ImageFont.truetype("DejaVuSans.ttf", 16)
except OSError: F = f = ImageFont.load_default()
fit = lambda im, h: im.resize((round(im.width*h/im.height), h))
thumbs = []
for d in sorted(p for p in W.iterdir() if p.is_dir()):
    s = d.name; name = json.load(open(H/"clinics"/f"{s}.json"))["name"]
    try:
        hoy = Image.open(d/"mq/capturas/d-1-hoy.png"); mh = Image.open(d/"mq/capturas/m-1-hoy.png")
        est = Image.open(d/"rows/390-1-estados.png"); conf = Image.open(d/"mq/capturas/d-confirmar.png")
    except FileNotFoundError as e: print("falta", s, e); continue
    est = est.crop((0, 0, est.width, min(est.height, est.width*3)))
    h = 700; ims = [fit(hoy, h), fit(mh, h), fit(est, h), fit(conf, h)]
    sheet = Image.new("RGB", (sum(i.width for i in ims)+16*5, h+70), "#eef1f1"); dr = ImageDraw.Draw(sheet)
    dr.text((16, 18), f"{name} · {reg[s]}", fill="#061a1f", font=F); x = 16
    for i in ims: sheet.paste(i.convert("RGB"), (x, 56)); x += i.width+16
    (H/"motion/demo"/s).mkdir(parents=True, exist_ok=True)
    sheet.save(H/"motion/demo"/s/"hoja.jpg", quality=80, optimize=True)
    thumbs.append((name, reg[s], fit(hoy, 300).convert("RGB")))
cols = 3; tw, th = thumbs[0][2].size; rows = (len(thumbs)+cols-1)//cols
R = Image.new("RGB", (cols*(tw+20)+20, rows*(th+60)+20), "#eef1f1"); dr = ImageDraw.Draw(R)
for i, (n, st, im) in enumerate(thumbs):
    x, y = 20+(i % cols)*(tw+20), 20+(i//cols)*(th+60)
    dr.text((x, y), n, fill="#061a1f", font=f); dr.text((x, y+20), st, fill="#555", font=f); R.paste(im, (x, y+44))
R.save(H/"motion/demo/hoja-resumen-15.jpg", quality=80, optimize=True); print(len(thumbs), "clínicas en el resumen")
