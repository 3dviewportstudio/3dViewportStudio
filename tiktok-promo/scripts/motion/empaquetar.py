"""Pasa las imágenes de giro.py a WebP con transparencia en public/motion/.

Uso: python scripts/motion/empaquetar.py <carpeta de giro.py> [calidad]
"""

import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

origen = Path(sys.argv[1])
calidad = int(sys.argv[2]) if len(sys.argv) > 2 else 82
destino = Path(__file__).resolve().parents[2] / "public" / "motion"


def pasar(png: Path) -> int:
    webp = destino / png.parent.name / f"{png.stem}.webp"
    if not webp.exists() or webp.stat().st_mtime < png.stat().st_mtime:
        webp.parent.mkdir(parents=True, exist_ok=True)
        Image.open(png).save(webp, quality=calidad, alpha_quality=90, method=5)
    return webp.stat().st_size


with ThreadPoolExecutor(3) as grupo:
    pesos = list(grupo.map(pasar, sorted(origen.glob("*/*.png"))))
print(f"{len(pesos)} imágenes, {sum(pesos) / 1e6:.1f} MB")
