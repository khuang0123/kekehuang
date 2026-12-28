"""Build "Keke Hand", a font made from my handwritten alphabet.

    pip install fonttools brotli potracer
    python3 tools/build_hand_font.py

Reads tools/hand-alphabet.jpg (a photo of Aa Bb ... Zz written in pen, three
rows), finds each letter, traces it into outlines and writes
assets/fonts/keke-hand.woff2. Each letter is set on the baseline by its
own bottom (the writing wanders a little, so a ruled line would make letters
bob); letters that hang below the line take it from their neighbours.

Digits come from a second photo, tools/hand-digits.jpg (0 to 9 in one row),
traced the same way and sized so a typical digit stands as tall as a capital.
Punctuation was not on either sheet, so it is drawn here with a pen of the same
width (see draw_extras). Anything else falls back to the next font in the CSS stack.
"""
import math
import random
from collections import deque

import numpy as np
import potrace
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from PIL import Image, ImageDraw, ImageFilter

SRC = "tools/hand-alphabet.jpg"
DIGITS_SRC = "tools/hand-digits.jpg"
DIGITS_BAND = (600, 1150)  # rows of the digits photo that hold the writing (the counter top sits above)
DIGIT_HEIGHT = 0.95        # a typical digit's height, in cap heights
OUT = "assets/fonts/keke-hand.woff2"
UP = 4            # trace at 4x the photo's resolution, for smoother curves
UPM = 1000
CAP = 640         # cap height in font units

# Where each letter is on the sheet: its row and the x of its centre (photo px).
# Every piece of ink goes to the nearest letter in its row; None = skip it.
ROWS = [
    [("A", 205), ("a", 258), ("B", 389), ("b", 441), ("C", 559), ("c", 611), ("D", 728), ("d", 781),
     ("E", 917), ("e", 962), ("F", 1065), ("f", 1110), ("G", 1205), ("g", 1268), ("H", 1368), ("h", 1426),
     ("I", 1518), ("i", 1558), ("J", 1630), ("j", 1672), ("K", 1767), ("k", 1812)],
    [("L", 224), ("l", 272), ("M", 391), ("m", 453), ("N", 566), ("n", 624), ("O", 726), ("o", 777),
     ("P", 914), ("p", 947), ("Q", 1062), ("q", 1114), ("R", 1223), ("r", 1276), ("S", 1358), ("s", 1403),
     ("T", 1499), ("t", 1538), ("U", 1641), ("u", 1698), ("V", 1793), ("v", 1830)],
    [("W", 241), ("w", 310), ("X", 408), ("x", 466), ("Y", 575), ("y", 628), (None, 735), ("Z", 795), ("z", 839)],
]
ROW_SPLIT = [280, 400]                 # y centres between rows
DESC = set("fgjpqy")                   # letters that hang below the line
LOWER_X = set("acemnorsuvwxz")         # x-height letters, for measuring


def ink_mask(src=SRC):
    g = Image.open(src).convert("L")
    # divide out uneven lighting; the paper (and the text showing through it) goes white
    bg = g.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(25))
    r = np.array(g, float) / np.maximum(np.array(bg, float), 1)
    alpha = np.clip((0.74 - r) / 0.24, 0, 1)
    return alpha


def pieces(mask):
    H, W = mask.shape
    lab = np.zeros((H, W), int)
    out = []
    n = 0
    for y, x in zip(*np.nonzero(mask)):
        if lab[y, x]:
            continue
        n += 1
        q = deque([(y, x)])
        lab[y, x] = n
        pts = []
        while q:
            cy, cx = q.popleft()
            pts.append((cy, cx))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not lab[ny, nx]:
                        lab[ny, nx] = n
                        q.append((ny, nx))
        if len(pts) > 30:
            ys, xs = zip(*pts)
            out.append({"id": n, "x0": min(xs), "x1": max(xs), "y0": min(ys), "y1": max(ys), "n": len(pts)})
    return lab, out


def trace(bitmap):
    """Bitmap (True = ink, y down) -> list of contours, each a list of segments."""
    # potracer counts False as ink, so hand it the inverse
    path = potrace.Bitmap(~bitmap).trace(turdsize=20, alphamax=1.0, opticurve=True, opttolerance=0.3)
    return path


def draw_contours(pen, path, tf):
    for curve in path:
        pen.moveTo(tf(curve.start_point))
        for seg in curve.segments:
            if seg.is_corner:
                pen.lineTo(tf(seg.c))
                pen.lineTo(tf(seg.end_point))
            else:
                pen.curveTo(tf(seg.c1), tf(seg.c2), tf(seg.end_point))
        pen.closePath()


def main():
    alpha = ink_mask()
    mask = alpha > 0.5
    lab, ps = pieces(mask)

    # assign pieces to letters
    groups = {}
    for p in ps:
        cy, cx = (p["y0"] + p["y1"]) / 2, (p["x0"] + p["x1"]) / 2
        row = 0 if cy < ROW_SPLIT[0] else 1 if cy < ROW_SPLIT[1] else 2
        ch, _ = min(ROWS[row], key=lambda c: abs(c[1] - cx))
        if ch:
            groups.setdefault(ch, {"row": row, "pieces": []})["pieces"].append(p)

    def box(ch):
        g = groups[ch]["pieces"]
        return min(p["x0"] for p in g), min(p["y0"] for p in g), max(p["x1"] for p in g), max(p["y1"] for p in g)

    # Every letter that sits on the line is set by its own bottom (handwriting
    # wanders, so a fitted line would make letters bob). Letters that hang below
    # the line take it from the letters on either side of them on the sheet.
    def baseline(ch):
        if ch not in DESC:
            return box(ch)[3]
        row = [c for c, _ in ROWS[groups[ch]["row"]] if c]
        k = row.index(ch)
        near = [box(c)[3] for c in row[max(0, k - 1):k + 2] if c not in DESC]
        return sum(near) / len(near)

    caps = [baseline(c) - box(c)[1] for c in "EFHIKLNTXZ" if c in groups]
    xh = [baseline(c) - box(c)[1] for c in LOWER_X if c in groups]
    cap_px = float(np.median(caps))
    scale = CAP / cap_px          # font units per photo pixel
    xheight = float(np.median(xh)) * scale
    stroke_px = estimate_stroke(mask)
    print(f"cap {cap_px:.1f}px  x-height {xheight:.0f}u  stroke {stroke_px:.1f}px  scale {scale:.2f}u/px")

    side = round(0.07 * CAP)
    glyphs = {}
    for ch, g in groups.items():
        x0, y0, x1, y1 = box(ch)
        pad = 4
        X0, Y0, X1, Y1 = x0 - pad, y0 - pad, x1 + pad + 1, y1 + pad + 1
        ids = {p["id"] for p in g["pieces"]}
        sel = np.isin(lab[Y0:Y1, X0:X1], list(ids))
        # grow the selection a little so the soft edge of the ink comes along
        selimg = Image.fromarray((sel * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
        a = alpha[Y0:Y1, X0:X1] * (np.array(selimg) > 0)
        big = Image.fromarray((a * 255).astype(np.uint8)).resize(((X1 - X0) * UP, (Y1 - Y0) * UP), Image.BICUBIC)
        big = big.filter(ImageFilter.GaussianBlur(UP * 0.6))
        bm = np.array(big) > 127
        bl = baseline(ch)

        def tf(pt, X0=X0, Y0=Y0, bl=bl, x0=x0):
            px, py = pt.x, pt.y
            return (round((X0 + px / UP - x0) * scale + side), round((bl - (Y0 + py / UP)) * scale))

        glyphs[ch] = (trace(bm), tf, round((x1 - x0 + 1) * scale + 2 * side))

    extra = draw_extras(stroke_px * scale, xheight)
    for ch, glyph in digit_glyphs(side, stroke_px * scale).items():
        extra.pop(ch, None)   # my own digits replace the drawn ones
        glyphs[ch] = glyph

    # ---- build the font ----
    names = {".notdef": ".notdef", " ": "space"}
    order = [".notdef", "space"]
    cmap = {32: "space", 160: "space"}
    for ch in sorted(glyphs) + sorted(extra):
        gname = "u%04X" % ord(ch)
        order.append(gname)
        cmap[ord(ch)] = gname
    fb = FontBuilder(UPM, isTTF=False)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    charstrings, metrics = {}, {}

    def empty(w):
        pen = T2CharStringPen(w, None)
        return pen.getCharString()

    charstrings[".notdef"] = empty(500)
    metrics[".notdef"] = (500, 0)
    charstrings["space"] = empty(round(0.5 * CAP))
    metrics["space"] = (round(0.5 * CAP), 0)
    for ch, (path, tf, adv) in glyphs.items():
        pen = T2CharStringPen(adv, None)
        draw_contours(pen, path, tf)
        charstrings["u%04X" % ord(ch)] = pen.getCharString()
        metrics["u%04X" % ord(ch)] = (adv, side)
    for ch, (path, tf, adv) in extra.items():
        pen = T2CharStringPen(adv, None)
        draw_contours(pen, path, tf)
        charstrings["u%04X" % ord(ch)] = pen.getCharString()
        metrics["u%04X" % ord(ch)] = (adv, side)

    fb.setupCFF("KekeHand-Regular", {"FullName": "Keke Hand"}, charstrings, {})
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=900, descent=-300)
    fb.setupNameTable({"familyName": "Keke Hand", "styleName": "Regular"})
    fb.setupOS2(sTypoAscender=900, sTypoDescender=-300, sTypoLineGap=0, usWinAscent=1000, usWinDescent=350,
                sxHeight=round(xheight), sCapHeight=CAP)
    fb.setupPost()
    fb.font.flavor = "woff2"
    fb.save(OUT)
    print("wrote", OUT, "with", len(glyphs), "letters and", len(extra), "drawn marks")


def digit_glyphs(side, pen_u):
    """0-9 from the digits photo: pieces of ink left to right, each digit set on its own bottom."""
    alpha = ink_mask(DIGITS_SRC)
    mask = alpha > 0.5
    mask[:DIGITS_BAND[0]] = False
    mask[DIGITS_BAND[1]:] = False
    lab, ps = pieces(mask)
    ps = sorted((p for p in ps if p["n"] > 100), key=lambda p: p["x0"])  # drop pen specks
    # pieces that overlap side to side belong to one digit (the 1 came out in two)
    digits = []
    for p in ps:
        if digits and p["x0"] <= digits[-1][-1]["x1"] + 4:
            digits[-1].append(p)
        else:
            digits.append([p])
    assert len(digits) == 10, "expected 10 digits, found %d" % len(digits)
    boxes = [(min(p["x0"] for p in g), min(p["y0"] for p in g), max(p["x1"] for p in g), max(p["y1"] for p in g)) for g in digits]
    heights = sorted(b[3] - b[1] for b in boxes)
    median = heights[len(heights) // 2]
    scale = DIGIT_HEIGHT * CAP / median
    # this photo was taken closer, so its pen line is thinner next to the letters: thicken it to match
    grow_px = max(0.0, (pen_u / scale - estimate_stroke(mask)) / 2)
    out = {}
    for ch, g, (x0, y0, x1, y1) in zip("0123456789", digits, boxes):
        # a digit written much smaller than the rest (my 2) is brought up close to the others
        k = max(1.0, 0.85 * median / (y1 - y0))
        pad = 6
        X0, Y0, X1, Y1 = x0 - pad, y0 - pad, x1 + pad + 1, y1 + pad + 1
        sel = np.isin(lab[Y0:Y1, X0:X1], [p["id"] for p in g])
        selimg = Image.fromarray((sel * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
        a = alpha[Y0:Y1, X0:X1] * (np.array(selimg) > 0)
        up = 2  # this photo is already sharper than the alphabet sheet
        big = Image.fromarray((a * 255).astype(np.uint8)).resize(((X1 - X0) * up, (Y1 - Y0) * up), Image.BICUBIC)
        size = int(round(grow_px / k * up)) * 2 + 1
        if size > 1:
            big = big.filter(ImageFilter.MaxFilter(size))
        big = big.filter(ImageFilter.GaussianBlur(up * 0.8))
        bm = np.array(big) > 127
        sc = scale * k

        def tf(pt, X0=X0, Y0=Y0, bl=y1, x0=x0, up=up, sc=sc):
            return (round((X0 + pt.x / up - x0) * sc + side), round((bl - (Y0 + pt.y / up)) * sc))

        out[ch] = (trace(bm), tf, round((x1 - x0 + 1) * sc + 2 * side))
    return out


def estimate_stroke(mask):
    """Typical pen width in photo px: ink area over the length of its centre line."""
    # erode until gone; width ~ 2 * number of erosions to clear 90% of the ink
    img = Image.fromarray((mask * 255).astype(np.uint8))
    total = mask.sum()
    k = 0
    while True:
        img = img.filter(ImageFilter.MinFilter(3))
        k += 1
        if (np.array(img) > 127).sum() < total * 0.1 or k > 20:
            return 2 * k + 1


# Digits and punctuation, drawn as pen strokes in units of the x-height (y up from
# the baseline; 1 = x-height). Each mark is a list of strokes, each a list of points.
def draw_extras(pen_u, xh):
    c = CAP / xh  # cap height in x-heights

    def arc(cx, cy, rx, ry, a0, a1, n=14):
        return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
                 cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

    dot = lambda x, y: [[(x, y), (x + 0.01, y + 0.01)]]
    X = {
        ".": (0.25, dot(0.1, 0.05)),
        ",": (0.3, [[(0.14, 0.08), (0.12, -0.05), (0.02, -0.22)]]),
        "'": (0.25, [[(0.1, c), (0.08, c - 0.32)]]),
        "\u2019": (0.3, [[(0.15, c), (0.13, c - 0.13), (0.04, c - 0.32)]]),
        "\u2018": (0.3, [[(0.12, c - 0.32), (0.06, c - 0.18), (0.14, c)]]),
        '"': (0.45, [[(0.1, c), (0.08, c - 0.32)], [(0.3, c), (0.28, c - 0.32)]]),
        "\u201c": (0.5, [[(0.12, c - 0.32), (0.06, c - 0.18), (0.14, c)], [(0.34, c - 0.32), (0.28, c - 0.18), (0.36, c)]]),
        "\u201d": (0.5, [[(0.15, c), (0.13, c - 0.13), (0.04, c - 0.32)], [(0.37, c), (0.35, c - 0.13), (0.26, c - 0.32)]]),
        "-": (0.6, [[(0.05, 0.5), (0.5, 0.53)]]),
        "\u2013": (0.8, [[(0.05, 0.5), (0.72, 0.53)]]),
        "\u2014": (1.2, [[(0.05, 0.5), (1.1, 0.53)]]),
        ":": (0.25, dot(0.1, 0.05) + dot(0.12, 0.7)),
        ";": (0.3, [[(0.14, 0.08), (0.12, -0.05), (0.02, -0.22)]] + dot(0.15, 0.7)),
        "!": (0.3, [[(0.14, c), (0.11, 0.38)]] + dot(0.1, 0.05)),
        "?": (0.8, [arc(0.36, c - 0.33, 0.3, 0.3, 160, -60) + [(0.37, 0.62), (0.36, 0.38)]] + dot(0.36, 0.05)),
        "/": (0.75, [[(0.05, -0.1), (0.68, c)]]),
        "(": (0.4, [arc(0.42, (c - 0.25) / 2, 0.34, (c + 0.25) / 2, 125, 235)]),
        ")": (0.4, [arc(-0.02, (c - 0.25) / 2, 0.34, (c + 0.25) / 2, 55, -55)]),
        "\u00b7": (0.3, dot(0.12, 0.5)),
        "&": (1.0, [[(0.92, 0.0), (0.2, 0.75), (0.18, 0.95), (0.22, c - 0.12), (0.4, c), (0.56, c - 0.14), (0.5, c - 0.42),
                       (0.12, 0.42), (0.06, 0.16), (0.24, 0.0), (0.5, 0.04), (0.88, 0.5)]]),
        "+": (0.8, [[(0.08, 0.45), (0.68, 0.47)], [(0.38, 0.14), (0.37, 0.8)]]),
        "0": (0.85, [arc(0.4, c / 2, 0.33, c / 2, 90, 450, 24)]),
        "1": (0.5, [[(0.08, c - 0.3), (0.28, c), (0.26, 0.0)]]),
        "2": (0.8, [arc(0.36, c - 0.32, 0.3, 0.3, 170, -20) + [(0.06, 0.0), (0.72, 0.02)]]),
        "3": (0.8, [arc(0.34, c - 0.3, 0.27, 0.28, 160, -90) + arc(0.34, 0.36, 0.32, 0.36, 90, -160)]),
        "4": (0.8, [[(0.5, c), (0.04, 0.5), (0.74, 0.5)], [(0.54, c - 0.2), (0.52, 0.0)]]),
        "5": (0.8, [[(0.68, c), (0.16, c), (0.1, 0.78)] + arc(0.36, 0.38, 0.33, 0.4, 130, -150)]),
        "6": (0.8, [[(0.6, c), (0.22, 0.8)] + arc(0.38, 0.36, 0.3, 0.36, 170, 530, 22)]),
        "7": (0.75, [[(0.05, c), (0.7, c), (0.24, 0.0)]]),
        "8": (0.8, [arc(0.38, (c + 0.76) / 2, 0.26, (c - 0.76) / 2, 270, 630, 20), arc(0.38, 0.38, 0.32, 0.38, 90, 450, 22)]),
        "9": (0.8, [arc(0.38, c - 0.34, 0.28, 0.32, 0, 360, 20) + [(0.66, c - 0.34), (0.58, 0.0)]]),
    }
    rnd = random.Random(7)
    scale = 3.0                                      # font units per raster px (before the 4x)
    out = {}
    side = round(0.07 * CAP)
    for ch, (w, strokes) in X.items():
        W = int((w * xh + pen_u * 2) / scale) + 8
        top = c * xh + 0.5 * xh + pen_u
        bot = -0.45 * xh - pen_u
        H = int((top - bot) / scale) + 8
        img = Image.new("L", (W * 4, H * 4), 0)
        d = ImageDraw.Draw(img)
        lw = max(2, int(pen_u / scale * 4))
        for s in strokes:
            pts = [((x * xh + pen_u) / scale * 4 + 16 + rnd.uniform(-2, 2),
                    (top - y * xh) / scale * 4 + 16 + rnd.uniform(-2, 2)) for x, y in s]
            d.line(pts, fill=255, width=lw, joint="curve")
            for p in (pts[0], pts[-1]):
                d.ellipse([p[0] - lw / 2, p[1] - lw / 2, p[0] + lw / 2, p[1] + lw / 2], fill=255)
        bm = np.array(img.filter(ImageFilter.GaussianBlur(2))) > 127

        def tf(pt, top=top):
            px, py = pt.x, pt.y
            return (round((px - 16) / 4 * scale + side), round(top - (py - 16) / 4 * scale))

        out[ch] = (trace(bm), tf, round(w * xh + pen_u + 2 * side))
    return out


if __name__ == "__main__":
    main()
