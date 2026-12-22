#!/usr/bin/env python3
"""Build the raw 60-frame plates used by the two scrubbed sequences.

The source plates are illustrations made for this site. A soft, directional
wipe (horizontal for the house, bottom-up for the interior) keeps the camera
moving between matched plates without a cross-dissolve ghost. The encoded
frames are produced afterwards by the vendored motion-site-kit optimizer.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
PLATES = ROOT / "assets-src" / "plates"
RAW = ROOT / "assets-src" / "sequences"

FRAMES = 60
WIDTH, HEIGHT = 1280, 720
SEQUENCES = {
    "seq-a": {
        "plates": ["seqA-1.jpg", "seqA-2.jpg", "seqA-3.jpg"],
        "wipes": [(0.24, 0.34), (0.54, 0.64)],
        "direction": "horizontal",
    },
    "seq-b": {
        "plates": ["seqB-1.jpg", "seqB-2.jpg", "seqB-3.jpg"],
        "wipes": [(0.24, 0.34), (0.54, 0.64)],
        "direction": "vertical",
    },
}


def smoothstep(value: float) -> float:
    value = min(1.0, max(0.0, value))
    return value * value * (3 - 2 * value)


def zoomed(image: Image.Image, progress: float) -> Image.Image:
    scale = 1.015 + 0.045 * progress
    width = round(WIDTH / scale)
    height = round(HEIGHT / scale)
    left = (WIDTH - width) / 2
    top = (HEIGHT - height) / 2
    # Apply the same gentle push-in to every plate so wiped edges line up.
    crop = image.crop((left, top, left + width, top + height))
    return crop.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)


def vignette_array() -> np.ndarray:
    x = np.linspace(-1, 1, WIDTH, dtype=np.float32)
    y = np.linspace(-1, 1, HEIGHT, dtype=np.float32)
    xx, yy = np.meshgrid(x, y)
    radial = np.clip(1 - 0.20 * (xx**2 + yy**2), 0, 1)
    return radial[..., None]


def wipe(
    previous: np.ndarray,
    following: np.ndarray,
    amount: float,
    direction: str,
) -> np.ndarray:
    amount = smoothstep(amount)
    softness = 0.055
    if direction == "horizontal":
        coordinate = np.linspace(0, 1, WIDTH, dtype=np.float32)[None, :]
        edge = amount * (1 + softness)
        mask = np.clip((edge - coordinate) / softness, 0, 1)
        mask = mask[..., None]
    else:
        coordinate = np.linspace(1, 0, HEIGHT, dtype=np.float32)[:, None]
        edge = amount * (1 + softness)
        mask = np.clip((edge - coordinate) / softness, 0, 1)
        mask = mask[..., None]
    return previous * (1 - mask) + following * mask


def scan_line(image: Image.Image, amount: float, direction: str) -> None:
    if amount <= 0.01 or amount >= 0.99:
        return
    overlay = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    position = round(smoothstep(amount) * (WIDTH if direction == "horizontal" else HEIGHT))
    if direction == "horizontal":
        draw.rectangle((position - 2, 0, position + 2, HEIGHT), fill=(255, 238, 210, 105))
        draw.rectangle((position - 1, 0, position + 1, HEIGHT), fill=(255, 255, 255, 165))
    else:
        draw.rectangle((0, position - 2, WIDTH, position + 2), fill=(255, 238, 210, 105))
        draw.rectangle((0, position - 1, WIDTH, position + 1), fill=(255, 255, 255, 165))
    image.alpha_composite(overlay)


def build_sequence(key: str) -> None:
    spec = SEQUENCES[key]
    plates = [
        Image.open(PLATES / name)
        .convert("RGB")
        .resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)
        .convert("RGBA")
        for name in spec["plates"]
    ]
    vignette = vignette_array()
    target = RAW / key / "raw"
    target.mkdir(parents=True, exist_ok=True)
    for old in target.glob("*.png"):
        old.unlink()
    for index in range(FRAMES):
        progress = index / (FRAMES - 1)
        rendered = [
            np.asarray(zoomed(plate, progress), dtype=np.float32)
            for plate in plates
        ]
        current = rendered[0]
        active_transition = None
        for number, (start, end) in enumerate(spec["wipes"]):
            if start <= progress <= end:
                amount = (progress - start) / (end - start)
                current = wipe(rendered[number], rendered[number + 1], amount, spec["direction"])
                active_transition = amount
            elif progress > end:
                current = rendered[number + 1]
        current = np.clip(current * vignette, 0, 255).astype(np.uint8)
        frame = Image.fromarray(current, "RGBA")
        if active_transition is not None:
            scan_line(frame, active_transition, spec["direction"])
        frame.convert("RGB").save(target / f"{index:03d}.png", optimize=True)
    print(f"{key}: {FRAMES} frames -> {target}")


if __name__ == "__main__":
    for sequence in SEQUENCES:
        build_sequence(sequence)
