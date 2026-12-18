#!/usr/bin/env python3
"""
BZ Family — cases provisoires de la BD au scroll, style « riso deux encres ».

Transforme des photos en cases de BD imprimées : trait d'encre, aplats bleus,
trame de points bleue, seconde encre orange en surimpression légèrement décalée,
grain de papier. Sert tant que les vraies cases dessinées n'existent pas.

Usage :  python3 scripts/bd-riso.py            (depuis la racine du projet)
Dépendances : pip install opencv-python-headless numpy
"""
import os
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "public", "images")
OUT = os.path.join(SRC, "bd", "provisoire")

PAPER = np.array([227, 237, 242], np.float32)  # BGR de #f2ede3
BLUE = np.array([235, 99, 37], np.float32)  # #2563eb
NAVY = np.array([138, 58, 30], np.float32)  # #1e3a8a
INK = np.array([40, 20, 13], np.float32)  # encre bleu-noir
ORANGE = np.array([26, 79, 255], np.float32)  # #ff4f1a

# nom de sortie, source, (x0, y0, x1, y1) en fractions, taille de sortie, gain de la seconde encre
JOBS = [
    ("case-terrain", "gallery/6.jpg", (0, 0, 1, 1), (1800, 1200), 0.55),
    ("case-declic", "gallery/8.jpg", (0.22, 0.0, 0.70, 1.0), (1080, 1500), 0.7),
    ("case-rendez-vous", "gallery/7.jpg", (0, 0, 1, 1), (1800, 1200), 1.0),
    ("medaillon-colis", "events/cuisine.jpg", (0.30, 0.22, 0.80, 0.98), (620, 640), 0.7),
    ("medaillon-ballon", "gallery/4.jpg", (0.22, 0.08, 0.76, 0.98), (620, 640), 0.8),
]


def halftone(dark, cell, angle):
    """Trame de points : 1 là où il y a un point. dark ∈ [0,1] → rayon du point."""
    h, w = dark.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    a = np.deg2rad(angle)
    u = xx * np.cos(a) + yy * np.sin(a)
    v = -xx * np.sin(a) + yy * np.cos(a)
    du = (u / cell) - np.round(u / cell)
    dv = (v / cell) - np.round(v / cell)
    d = np.sqrt(du * du + dv * dv)  # 0 au centre de la cellule, ~0.7 au coin
    r = np.sqrt(np.clip(dark, 0, 1)) * 0.62
    return np.clip((r - d) * cell * 0.9 + 0.5, 0, 1)  # bord antialiasé


def stylise(name, src, box, size, warm_gain):
    im = cv2.imread(os.path.join(SRC, src))
    h, w = im.shape[:2]
    x0, y0, x1, y1 = box
    im = im[int(y0 * h) : int(y1 * h), int(x0 * w) : int(x1 * w)]
    W, H = size
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_CUBIC)

    # lissage qui garde les bords (aplats de BD)
    sm = im
    for _ in range(3):
        sm = cv2.bilateralFilter(sm, 9, 40, 7)
    lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB)
    L = lab[:, :, 0]
    L = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(6, 6)).apply(L)
    lum = L.astype(np.float32) / 255.0

    # trait d'encre
    g = cv2.medianBlur(L, 7)
    edges = cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY, 15, 8)
    ink = (255 - edges).astype(np.float32) / 255.0
    ink = cv2.GaussianBlur(ink, (3, 3), 0)
    ink = np.clip((ink - 0.25) * 1.6, 0, 1)

    # tons : papier > trame bleue > aplat bleu > bleu nuit
    out = np.empty_like(im, dtype=np.float32)
    out[:] = PAPER
    cell = max(6.0, W / 230.0)
    mid = np.clip((0.9 - lum) / 0.55, 0, 1) ** 1.25
    dots = halftone(mid, cell, 15)
    out = out * (1 - dots[..., None]) + BLUE * dots[..., None]
    solid = np.clip((0.34 - lum) / 0.12, 0, 1)[..., None]
    out = out * (1 - solid) + BLUE * solid
    deep = np.clip((0.17 - lum) / 0.1, 0, 1)[..., None]
    out = out * (1 - deep) + NAVY * deep

    # seconde encre : orange sur les tons chauds, trame à 75°, repérage décalé
    hsv = cv2.cvtColor(sm, cv2.COLOR_BGR2HSV).astype(np.float32)
    hue, sat, val = hsv[..., 0], hsv[..., 1] / 255.0, hsv[..., 2] / 255.0
    warm = ((hue < 25) | (hue > 165)).astype(np.float32) * np.clip((sat - 0.18) / 0.5, 0, 1) * np.clip(val * 1.3, 0, 1)
    warm = cv2.GaussianBlur(warm, (0, 0), 3) * warm_gain
    od = halftone(np.clip(warm * 1.4, 0, 1), cell * 1.15, 75)
    shift = max(2, W // 500)
    od = np.roll(od, (shift, -shift), axis=(0, 1))
    # surimpression (multiply) de l'orange
    mult = (ORANGE / 255.0)[None, None, :]
    out = out * (1 - od[..., None]) + out * mult * od[..., None]

    out = out * (1 - ink[..., None]) + INK * ink[..., None]

    # grain de papier
    rng = np.random.default_rng(7)
    noise = rng.normal(0, 4, (H, W, 1)).astype(np.float32)
    out = np.clip(out + noise, 0, 255).astype(np.uint8)

    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name + ".webp")
    cv2.imwrite(path, out, [cv2.IMWRITE_WEBP_QUALITY, 72])
    print(path, out.shape[1], "x", out.shape[0])


if __name__ == "__main__":
    for job in JOBS:
        stylise(*job)
