#!/usr/bin/env python3
"""
Frame Her Triplets images so every look shares one canvas.

All the looks are drawn on the same sketched model. This script finds that
model in a new look image (by matching its thin black body lines against the
reference look) and places it on a shared white canvas at the reference's
position and scale, so on the site the model never moves and only the
clothes change. Origami photos are fitted, centred, into the same canvas.

    python3 tools/frame_fashion.py figure  <source image> <out.webp>
    python3 tools/frame_fashion.py origami <source image> <out.webp>

A look drawn on a different model (another pose) can't be matched line for
line. Read off its chin (x, y) and the bottom of its feet (y) in the source
image instead; the model is then scaled and placed so its chin and feet
land where the reference model's do:

    python3 tools/frame_fashion.py figure-at <source image> <out.webp> <chin x> <chin y> <feet y>

Needs Pillow and numpy. The reference is assets/fashion/earthlings-01.webp,
which is already framed. Canvas: 1025 x 1830 px, pure white.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
REF = os.path.join(HERE, "..", "assets", "fashion", "earthlings-01.webp")
W, H = 1025, 1830            # the shared canvas
REF_CHIN = (545, 288)        # the reference model's chin on the canvas
REF_FEET = 1760              # ... and the bottom of its feet
ORIGAMI_BOX = (0.86, 0.82)   # origami fits inside this share of the canvas


def line_mask(im):
    """The model's body lines: dark, unsaturated pixels (hair, shoes and paper are coloured or light)."""
    a = np.asarray(im.convert("RGB")).astype(float)
    mx, mn = a.max(2), a.min(2)
    sat = (mx - mn) / (mx + 1e-6)
    return Image.fromarray(((mx < 140) & (sat < 0.3)).astype(np.uint8) * 255)


def _prep(mask, s, d, blur):
    w, h = mask.size
    m = mask.resize((max(1, int(w * s / d)), max(1, int(h * s / d))), Image.BOX)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(blur))).astype(float)


def register(mask, ref_mask, scales, d, blur):
    """Best (score, scale, dx, dy) placing `mask` onto `ref_mask`, by FFT cross-correlation."""
    r = _prep(ref_mask, 1.0, d, blur)
    best = None
    for s in scales:
        a = _prep(mask, s, d, blur)
        hh, ww = max(r.shape[0], a.shape[0]) * 2, max(r.shape[1], a.shape[1]) * 2
        c = np.fft.irfft2(np.fft.rfft2(r, (hh, ww)) * np.conj(np.fft.rfft2(a, (hh, ww))), (hh, ww))
        c /= np.sqrt((a ** 2).sum() * (r ** 2).sum()) + 1e-9
        i = np.unravel_index(c.argmax(), c.shape)
        if best is None or c[i] > best[0]:
            dy = i[0] if i[0] < hh // 2 else i[0] - hh
            dx = i[1] if i[1] < ww // 2 else i[1] - ww
            best = (float(c[i]), float(s), dx * d, dy * d)
    return best


def content_box(im, thr=235, min_count=4):
    """Bounding box of the drawing, ignoring stray specks."""
    a = np.asarray(im.convert("L"))
    m = a < thr
    ys = np.where(m.sum(1) >= min_count)[0]
    xs = np.where(m.sum(0) >= min_count)[0]
    return int(xs[0]), int(ys[0]), int(xs[-1]) + 1, int(ys[-1]) + 1


def clean_outside(im, box, pad=16):
    """Pure white outside the drawing's box, so specks don't show on the white page."""
    a = np.asarray(im.convert("RGB")).copy()
    x0, y0, x1, y1 = box
    keep = np.zeros(a.shape[:2], bool)
    keep[max(0, y0 - pad):y1 + pad, max(0, x0 - pad):x1 + pad] = True
    a[~keep] = 255
    return Image.fromarray(a)


def frame_figure(src):
    im = Image.open(src).convert("RGB")
    im = clean_outside(im, content_box(im))
    ref = line_mask(Image.open(REF))
    mask = line_mask(im)
    _, s, _, _ = register(mask, ref, np.arange(0.80, 1.25, 0.01), 4, 1.5)
    score, s, dx, dy = register(mask, ref, np.arange(s - 0.02, s + 0.0201, 0.004), 2, 1.0)
    if score < 0.35:
        print("warning: weak match (%.2f); check the result by eye" % score, file=sys.stderr)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x0, y0, x1, y1 = content_box(im)
    if x0 + dx < 0 or y0 + dy < 0 or x1 + dx > W or y1 + dy > H:
        print("warning: the look runs past the canvas edge and will be cropped", file=sys.stderr)
    canvas = Image.new("RGB", (W, H), (255, 255, 255))
    canvas.paste(im, (round(dx), round(dy)))
    print("figure: match %.2f, scale %.3f, offset (%d, %d)" % (score, s, dx, dy))
    return canvas


def frame_figure_at(src, chin_x, chin_y, feet_y):
    im = Image.open(src).convert("RGB")
    im = clean_outside(im, content_box(im))
    s = (REF_FEET - REF_CHIN[1]) / float(feet_y - chin_y)
    dx, dy = REF_CHIN[0] - s * chin_x, REF_CHIN[1] - s * chin_y
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x0, y0, x1, y1 = content_box(im)
    if x0 + dx < 0 or y0 + dy < 0 or x1 + dx > W or y1 + dy > H:
        print("warning: the look runs past the canvas edge and will be cropped", file=sys.stderr)
    canvas = Image.new("RGB", (W, H), (255, 255, 255))
    canvas.paste(im, (round(dx), round(dy)))
    print("figure: scale %.3f, offset (%d, %d)" % (s, dx, dy))
    return canvas


def frame_origami(src):
    im = Image.open(src).convert("RGB")
    x0, y0, x1, y1 = content_box(im)
    piece = clean_outside(im, (x0, y0, x1, y1), pad=0).crop((x0, y0, x1, y1))
    k = min(ORIGAMI_BOX[0] * W / piece.width, ORIGAMI_BOX[1] * H / piece.height)
    piece = piece.resize((round(piece.width * k), round(piece.height * k)), Image.LANCZOS)
    canvas = Image.new("RGB", (W, H), (255, 255, 255))
    canvas.paste(piece, ((W - piece.width) // 2, (H - piece.height) // 2))
    print("origami: fitted at %.2fx" % k)
    return canvas


def main():
    kind = sys.argv[1] if len(sys.argv) > 1 else ""
    if kind == "figure-at" and len(sys.argv) == 7:
        src, out = sys.argv[2:4]
        img = frame_figure_at(src, *[float(v) for v in sys.argv[4:]])
    elif kind in ("figure", "origami") and len(sys.argv) == 4:
        src, out = sys.argv[2:]
        img = frame_figure(src) if kind == "figure" else frame_origami(src)
    else:
        sys.exit(__doc__)
    # pure white stays pure white (no faint ringing round the edges)
    a = np.asarray(img).copy()
    a[(a >= 251).all(2)] = 255
    Image.fromarray(a).save(out, quality=90, method=6)


if __name__ == "__main__":
    main()
