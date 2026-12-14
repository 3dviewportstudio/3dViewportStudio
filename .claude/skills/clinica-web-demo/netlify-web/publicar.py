#!/usr/bin/env python3
"""Carpeta lista para subir a Netlify, una por clínica: web pública + app de gestión + netlify.toml con cabeceras de seguridad.
python netlify-web/publicar.py clinics/<slug>.json [carpeta_salida] [--api https://citas-api.netlify.app] [--motion]
  --api     URL de la API de citas (backend-netlify). Sin ella, la web sale en modo «copiar mensaje» y la gestión en modo local.
  --motion  usa las variantes con motion design (index-motion.html y gestion-motion.html).
Resultado: <salida>/<slug>/index.html, gestion/index.html, netlify.toml, robots.txt  (por defecto salida = ./publicar)
No sube nada: arrastra la carpeta a Netlify (Deploys → «Drag and drop») o usa «netlify deploy --dir=…»."""
import json, sys, subprocess, tempfile, shutil, re
from pathlib import Path
from urllib.parse import urlparse
H = Path(__file__).resolve().parent.parent
args = sys.argv[1:]
motion = "--motion" in args; args = [a for a in args if a != "--motion"]
api = ""
if "--api" in args:
    i = args.index("--api"); api = args[i + 1].rstrip("/"); del args[i:i + 2]
    assert re.match(r"^https://[a-z0-9.-]+(:\d+)?$", api) or re.match(r"^http://(127\.0\.0\.1|localhost)(:\d+)?$", api), "--api debe ser https://dominio (sin ruta)"
c = json.load(open(args[0], encoding="utf-8"))
out = Path(args[1] if len(args) > 1 else "publicar") / c["slug"]
if api: c["api_url"] = api
tmp = Path(tempfile.mkdtemp()); cj = tmp / (c["slug"] + ".json"); cj.write_text(json.dumps(c, ensure_ascii=False), encoding="utf-8")
extra = ["--motion"] if motion else []
subprocess.run([sys.executable, str(H / "build.py"), str(cj), str(tmp)] + extra, check=True, cwd=H, stdout=subprocess.DEVNULL)
subprocess.run([sys.executable, str(H / "build_app.py"), str(cj), str(tmp)] + extra, check=True, cwd=H, stdout=subprocess.DEVNULL)
if out.exists(): shutil.rmtree(out)
(out / "gestion").mkdir(parents=True)
shutil.copy(tmp / ("index-motion.html" if motion else "index.html"), out / "index.html")
shutil.copy(tmp / ("gestion-motion.html" if motion else "gestion.html"), out / "gestion" / "index.html")
shutil.rmtree(tmp)
api_origin = "{0.scheme}://{0.netloc}".format(urlparse(api)) if api else ""
csp = ("default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; "
       "img-src 'self' data:; media-src https:; connect-src " + (api_origin or "'none'") + "; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
(out / "netlify.toml").write_text(f"""# Web de {c['name']} (borrador). Generado por netlify-web/publicar.py: no lo edites a mano, vuelve a generarlo.
# Cabeceras de seguridad y noindex: la demo no debe aparecer en buscadores hasta que la clínica la apruebe.
[build]
  publish = "."

[[headers]]
  for = "/*"
  [headers.values]
    X-Robots-Tag = "noindex, nofollow, noarchive"
    Content-Security-Policy = "{csp}"
    X-Content-Type-Options = "nosniff"
    X-Frame-Options = "DENY"
    Referrer-Policy = "no-referrer"
    Permissions-Policy = "camera=(), microphone=(), geolocation=(), payment=()"
    Strict-Transport-Security = "max-age=31536000"

[[headers]]
  for = "/gestion/*"
  [headers.values]
    Cache-Control = "no-store"
""", encoding="utf-8")
(out / "robots.txt").write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")
print("OK", out, "· API:", api or "sin servidor (modo local)", "· motion" if motion else "")
