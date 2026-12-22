"""Aplica los vinilos renderizados sobre las furgonetas limpias.

Las bases limpias viven en assets-src/vans/*-clean.webp y los vinilos en
assets-src/livery/van-livery-*.png. El resultado se publica en
public/media/vans/van-*.webp.

    python scripts/media/apply_van_livery.py

Requiere Pillow y numpy.
"""

from pathlib import Path

import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parents[2]

CASES = {
    "van-01": {
        "decal": "van-livery-wide.png",
        "quad": [(616, 145), (1015, 165), (998, 345), (628, 375)],
    },
    "van-02": {
        "decal": "van-livery-compact.png",
        "quad": [(74, 90), (314, 102), (306, 291), (94, 280)],
    },
}


def homography(destination: list[tuple[int, int]], source: list[tuple[int, int]]) -> np.ndarray:
    """Coeficientes para Pillow: coordenada destino -> coordenada origen."""
    rows: list[list[float]] = []
    rhs: list[float] = []
    for (x, y), (u, v) in zip(destination, source, strict=True):
        rows.append([x, y, 1, 0, 0, 0, -u * x, -u * y])
        rhs.append(u)
        rows.append([0, 0, 0, x, y, 1, -v * x, -v * y])
        rhs.append(v)
    return np.linalg.solve(np.asarray(rows, dtype=float), np.asarray(rhs, dtype=float))


def apply_case(name: str, decal_name: str, quad: list[tuple[int, int]]) -> None:
    base_path = ROOT / "assets-src" / "vans" / f"{name}-clean.webp"
    decal_path = ROOT / "assets-src" / "livery" / decal_name
    output_path = ROOT / "public" / "media" / "vans" / f"{name}.webp"

    base = Image.open(base_path).convert("RGBA")
    decal = Image.open(decal_path).convert("RGBA")
    width, height = decal.size
    coefficients = homography(
        quad,
        [(0, 0), (width, 0), (width, height), (0, height)],
    )
    layer = decal.transform(
        base.size,
        Image.Transform.PERSPECTIVE,
        coefficients,
        resample=Image.Resampling.BICUBIC,
        fillcolor=(0, 0, 0, 0),
    )
    result = Image.alpha_composite(base, layer)
    result.save(output_path, "WEBP", quality=90, method=6)
    print(f"{name}: {result.size[0]}x{result.size[1]} -> {output_path.relative_to(ROOT)}")


def main() -> None:
    for name, config in CASES.items():
        apply_case(name, config["decal"], config["quad"])


if __name__ == "__main__":
    main()
