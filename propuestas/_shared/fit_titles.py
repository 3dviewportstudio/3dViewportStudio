#!/usr/bin/env python3
"""Coloca el título de cada portada a partir de las medidas de fit_titles.js.

Sistema común: el título (tinta real) se apoya en un raíl alto (bajo el titular del HUD) o bajo
(sobre "Desliza"/CTA), alineado al margen de la rejilla o centrado. Se busca el mayor tamaño que:
  - no toca ninguna caja del HUD,
  - deja tapado por el objeto 3D como mucho un 0,8 % de la tinta (solape mínimo) en el viewport principal
    y un 4 % en los demás tamaños de pantalla comprobados,
  - no se sale de la portada.
Uso: python3 fit_titles.py <carpeta de medidas> [slug...]   → escribe title_layout.json
"""
import json, sys, pathlib
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from titles import TITLES
from PIL import Image

HERE = pathlib.Path(__file__).parent
src = pathlib.Path(sys.argv[1]); only = sys.argv[2:]
meta = json.loads((src / "meta.json").read_text())
out_p = HERE / "title_layout.json"
out = json.loads(out_p.read_text()) if out_p.exists() else {}

_cache = {}
def alpha(f, thr):
    k = (f, thr)
    if k not in _cache: _cache[k] = np.array(Image.open(src / f).getchannel("A")) > thr
    return _cache[k]

def hud_mask(v, shape, pad):
    m = np.zeros(shape, bool)
    for boxes in v["hud"].values():
        for x0, y0, x1, y1 in boxes:
            m[max(0, int(y0 - pad)):max(0, int(y1 + pad)), max(0, int(x0 - pad)):max(0, int(x1 + pad))] = True
    return m

def ink_info(v, ink):
    a = alpha(ink["file"], 60); ys, xs = np.where(a)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    s, ref = v["s"], ink["ref"]; st = ink["stage"]
    # caja de tinta en unidades de escenario por px de fuente, relativa al punto left/top del elemento
    off = (((x0 - st[0]) / s - ink["at"][0]) / ref, ((y0 - st[1]) / s - ink["at"][1]) / ref)
    size = ((x1 - x0) / s / ref, (y1 - y0) / s / ref)
    return dict(crop=a[y0:y1, x0:x1], off=off, size=size, **ink)

def place(v, ink, f, L, T):
    """Tinta rasterizada en coordenadas de página para el viewport v."""
    s = v["s"]; st = v["stage"]
    X = st[0] + (L + ink["off"][0] * f) * s; Y = st[1] + (T + ink["off"][1] * f) * s
    w = max(1, int(round(ink["size"][0] * f * s))); h = max(1, int(round(ink["size"][1] * f * s)))
    m = np.array(Image.fromarray(ink["crop"]).resize((w, h), Image.NEAREST))
    return int(round(X)), int(round(Y)), m

def check(v, fg, hud, ink, f, L, T, margin):
    X, Y, m = place(v, ink, f, L, T)
    H, W = fg.shape; hx0, hy0, hx1, hy1 = v["hero"]
    if X < hx0 + margin or Y < hy0 + margin or X + m.shape[1] > hx1 - margin or Y + m.shape[0] > min(H, hy1) - margin:
        return None
    n = m.sum()
    cov = (fg[Y:Y + m.shape[0], X:X + m.shape[1]] & m).sum() / n
    hit = (hud[Y:Y + m.shape[0], X:X + m.shape[1]] & m).sum() / n
    return cov, hit

def fit(slug, mode):
    vs = meta[slug][mode]; v0 = vs[0]
    fgs = [alpha(v["tag"] + "-fg.png", 128) for v in vs]
    huds = [hud_mask(v, fgs[i].shape, 28 if i == 0 else 6) for i, v in enumerate(vs)]
    s = v0["s"]; st = v0["stage"]; hx0, hy0, hx1, hy1 = v0["hero"]; H = v0["hud"]
    toS = lambda px, axis: (px - st[axis]) / s  # página → escenario
    title_b = max(b[3] for b in H["title"])
    if mode == "d":
        gl = max([b[2] for b in H["menu"] + H["logo"]] + [hx0]) + 40
        xs = [("left", gl), ("center", (hx0 + hx1) / 2)]
        ys = [("top", title_b + 30), ("bottom", hy1 - 52)]
        maxw = 0.58 * (hx1 - hx0); maxh = 0.22 * (hy1 - hy0); minh = 60; margin = 24
    else:
        xs = [("left", hx0 + 22), ("center", (hx0 + hx1) / 2)]
        ys = [("top", title_b + 18), ("bottom", min(b[1] for b in H["cta"]) - 20)]
        maxw = (hx1 - hx0) - 44; maxh = 0.11 * (hy1 - hy0); minh = 30; margin = 16
    best = None
    for ink in (ink_info(v0, i) for i in v0["inks"]):
        multi = bool(ink["brk"])
        if ink["align"] == "center" and not multi: pass
        fmax = min(maxw / (ink["size"][0] * s), maxh / (ink["size"][1] * s))
        fmin = minh / (ink["size"][1] * s)
        for xa, xp in xs:
            if multi and ((xa == "left") != (ink["align"] == "left")): continue
            yopts = [(ya, yp, 1.0) for ya, yp in ys]
            # alternativa: columna libre a cualquier altura (penalizada frente a los raíles)
            yopts += [("free", yp, 0.6) for yp in np.arange(title_b + 30, hy1 - 40, 14)]
            for ya, yp, pen in yopts:
                f = fmax
                while f >= fmin:
                    iw, ih = ink["size"][0] * f, ink["size"][1] * f  # escenario
                    il = toS(xp, 0) - (iw / 2 if xa == "center" else 0)
                    it = toS(yp, 1) - (ih if ya == "bottom" else 0)
                    if ya == "free": it = toS(yp, 1)
                    L, T = il - ink["off"][0] * f, it - ink["off"][1] * f
                    ok = True; covs = []
                    for i, v in enumerate(vs):
                        r = check(v, fgs[i], huds[i], ink, f, L, T, margin if i == 0 else 4)
                        lim_c, lim_h = (TITLES[slug]['cover'], 0.0) if i == 0 else (TITLES[slug]['cover'] * 5, 0.01)
                        if TITLES[slug]['front']: lim_c = 1.0
                        if r is None or r[0] > lim_c or r[1] > lim_h: ok = False; break
                        covs.append(r[0])
                    if ok:
                        area = iw * ih * s * s
                        score = area * pen * (0.82 if multi else 1) * (1 - 4 * covs[0])
                        if not best or score > best[0]:
                            best = (score, dict(size=round(float(f), 1), left=round(float(L), 1), top=round(float(T), 1), align=ink["align"], brk=ink["brk"],
                                                rail=f"{xa}/{ya}", cover=round(float(covs[0]) * 100, 1), worst=round(float(max(covs)) * 100, 1)))
                        break
                    f *= 0.97
    return best[1] if best else None

for slug in sorted(meta):
    if only and slug not in only: continue
    out.setdefault(slug, {})
    for mode in ("d", "m"):
        r = fit(slug, mode)
        print(f"{slug:28s} {mode} {r}")
        if r: out[slug][mode] = r
out_p.write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")
