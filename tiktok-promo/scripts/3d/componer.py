"""Remata las fotos 3D: halo de luz de la lámpara y montaje de las fotos de la cremallera.

Uso: python componer.py <carpeta de fotos> <carpeta de productos>
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

src, out = Path(sys.argv[1]), Path(sys.argv[2])
load = lambda p: np.asarray(Image.open(p).convert("RGBA")).astype(np.float64) / 255


def save(a, p):
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(p, optimize=True)


# Halo cálido detrás de la lámpara, bajo la pantalla.
a = load(src / "lampara.png")
n = len(a)
y, x = np.mgrid[0:n, 0:n] / n
halo = np.clip(1 - np.hypot((x - 0.5) / 0.48, (y - 0.52) / 0.42), 0, 1) ** 1.6 * 0.6
al = a[..., 3] + halo * (1 - a[..., 3])
rgb = (a[..., :3] * a[..., 3:] + np.array([1, 0.84, 0.52]) * (halo * (1 - a[..., 3]))[..., None]) / np.maximum(al, 1e-6)[..., None]
save(np.dstack([rgb, al]), out / "ejemplo-lumbrika.png")
Image.open(src / "taza.png").save(out / "ejemplo-tazuro.png", optimize=True)

# Cada foto de la cremallera trae solo el trozo que se mueve: se funde sobre la mochila entera.
base = load(src / "moch.png")
n = len(base)
x0, x1, y0, y1 = 0.22, 0.85, 1 - 0.89, 1 - 0.27
y, x = np.mgrid[0:n, 0:n] / n
edge = np.minimum.reduce([x - x0, x1 - x, y - y0, y1 - y])
m = np.clip((edge - 0.004) / 0.02, 0, 1)[..., None]
pre = lambda a: np.dstack([a[..., :3] * a[..., 3:], a[..., 3]])
for p in sorted(src.glob("moch-??.png")):
    r = pre(base) * (1 - m) + pre(load(p)) * m
    r[..., :3] /= np.maximum(r[..., 3:], 1e-6)
    save(r, out / f"ejemplo-mochilunga-{p.stem[-2:]}.png")
save(base, out / "ejemplo-mochilunga.png")
