#!/usr/bin/env python3
"""
Draw the pencil sketch of a paper kaleidoscope for the opening screen of the
home page, and put it into index.html between the sketch:start / sketch:end
markers.

The tube lies on its side; we look at it from a little to the right, so its
open end shows as a full ellipse with the triangle of mirrors inside. Every
line is drawn twice with a little hand wobble (seeded, so the drawing comes
out the same each run), and the doodled pattern on the tube is wrapped around
the cylinder and washed with the kaleidoscope's own colours.

    python3 tools/sketch_kaleidoscope.py
"""
import math
import os
import random

HERE = os.path.dirname(os.path.abspath(__file__))
INDEX = os.path.join(HERE, "..", "index.html")

W, H = 1000, 460
CY, R = 222, 124            # tube axis height and radius
X0, X1 = 170, 800           # left end, open (right) end
RX = 56                     # how wide the end ellipses look from this angle
INK = "#232326"
PINK, TEAL, BLUE, GOLD = "#eb94b2", "#69c9ab", "#98a4eb", "#e5bf6c"

rnd = random.Random(14)


def jitter(pts, amt):
    return [(x + rnd.uniform(-amt, amt), y + rnd.uniform(-amt, amt)) for x, y in pts]


def smooth(pts, closed=False):
    """Catmull-Rom through the points, as a cubic Bezier path."""
    if closed:
        pts = pts[-1:] + pts + pts[:2]
    else:
        pts = pts[:1] + pts + pts[-1:]
    d = "M%.1f %.1f" % pts[1]
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += " C%.1f %.1f %.1f %.1f %.1f %.1f" % (c1 + c2 + p2)
    return d + (" Z" if closed else "")


def line(a, b, n=6):
    return [(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n) for t in range(n + 1)]


def ellipse(cx, cy, rx, ry, a0, a1, n=18):
    """Points on an ellipse from angle a0 to a1 (degrees; 0 = right, 90 = down)."""
    out = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        out.append((cx + rx * math.cos(a), cy + ry * math.sin(a)))
    return out


def on_tube(u, phi):
    """A point drawn on the tube: u along it, phi around it (radians, 0 = facing us)."""
    return (u - RX * math.cos(phi), CY + R * math.sin(phi))


strokes = []   # (path d, width, opacity, delay order)
washes = []    # (path d, colour, opacity)


def pencil(pts, w=2.3, closed=False, wob=1.2, twice=True, op=0.92):
    strokes.append((smooth(jitter(pts, wob), closed), w, op))
    if twice:   # a lighter second pass, slightly off the first
        off = [(x + rnd.uniform(-1.6, 1.6), y + rnd.uniform(-1.6, 1.6)) for x, y in pts]
        strokes.append((smooth(jitter(off, wob * 1.4), closed), w * 0.5, op * 0.5))


def wash(pts, colour, op=0.5, shift=(2.5, 1.8)):
    pts = [(x + shift[0], y + shift[1]) for x, y in pts]
    washes.append((smooth(jitter(pts, 1.5), True), colour, op))


def motif(cx_u, phi0, size, petals, colour, centre):
    """A flower doodled on the tube (almond petals round a centre), wrapped around it."""
    c0 = size * 0.24                       # petals start at the centre's edge
    for i in range(petals):
        a = 2 * math.pi * i / petals
        ax, ay = math.cos(a), math.sin(a)  # along the petal
        nx, ny = -ay, ax                   # across it
        out_ = []
        for t in range(9):
            f = t / 8
            r = c0 + (size - c0) * f
            w = size * 0.2 * math.sin(math.pi * f) ** 0.9
            out_.append((r, w))
        side1 = [(r * ax + w * nx, r * ay + w * ny) for r, w in out_]
        side2 = [(r * ax - w * nx, r * ay - w * ny) for r, w in out_[::-1]][1:-1]
        loop = [(cx_u + x, phi0 + y / R) for x, y in side1 + side2]
        if all(-1.45 < q < 1.45 for _, q in loop):
            mapped = [on_tube(u, q) for u, q in loop]
            wash(mapped, colour, 0.55)
            pencil(mapped, 1.7, closed=True, wob=0.7)
    centre_pts = [on_tube(cx_u + c0 * math.cos(t * math.pi / 8), phi0 + c0 * math.sin(t * math.pi / 8) / R) for t in range(16)]
    wash(centre_pts, centre, 0.75)
    pencil(centre_pts, 1.6, closed=True, wob=0.5)
    # a dotted ring round the bigger flowers
    if size > 60:
        for t in range(20):
            q = 2 * math.pi * t / 20
            u, ph = cx_u + size * 1.12 * math.cos(q), phi0 + size * 1.12 * math.sin(q) / R
            if -1.4 < ph < 1.4:
                x, y = on_tube(u, ph)
                pencil([(x, y), (x + 1.5, y + 1)], 2.4, twice=False, wob=0.3, op=0.8)


def diamond(cx_u, phi0, hw, hh, colour):
    pts = [(cx_u, phi0 - hh / R), (cx_u + hw, phi0), (cx_u, phi0 + hh / R), (cx_u - hw, phi0)]
    pts = [p for q in zip(pts, pts[1:] + pts[:1]) for p in line(q[0], q[1], 3)[:-1]]
    mapped = [on_tube(u, p) for u, p in pts]
    wash(mapped, colour, 0.42)
    pencil(mapped, 1.5, closed=True, wob=0.7)


# ---------- the drawing ----------

# shadow on the table: a few soft hatch strokes under the tube
for i in range(16):
    x = 210 + i * 38 + rnd.uniform(-6, 6)
    strokes.append((smooth(jitter(line((x, 392), (x + 44, 362), 3), 1.5)), 1.1, 0.22))
strokes.append((smooth(jitter(ellipse(500, 378, 380, 18, 160, 380, 26), 2)), 1.1, 0.25))
SHADOW = len(strokes)   # these stay on the table when the tube is picked up

# wrapped pattern first, so the outline draws over it
motif(492, 0.0, 70, 8, PINK, GOLD)
for u, col in ((330, TEAL), (654, TEAL)):
    motif(u, 0.0, 44, 6, col, PINK)
for u in (410, 574):
    diamond(u, -0.95, 30, 34, BLUE)
    diamond(u, 0.95, 30, 34, BLUE)
for u in (268, 716):
    diamond(u, -0.9, 18, 26, GOLD)
    diamond(u, 0.9, 18, 26, GOLD)
# a zigzag trim next to each band
for u0 in (238, 744):
    pts = [on_tube(u0 + (8 if i % 2 else -8), -1.35 + i * 0.15) for i in range(19)]
    pencil(pts, 1.4, wob=0.6)

# tube outline
pencil(line((X0, CY - R), (X1, CY - R), 10), 2.6)
pencil(line((X0, CY + R), (X1, CY + R), 10), 2.6)
pencil(ellipse(X0, CY, RX, R, 270, 90, 20)[::-1], 2.6)          # far end
pencil(ellipse(X0 + 44, CY, RX, R, 270, 90, 20)[::-1], 1.8)     # eyepiece cap band
pencil(ellipse(X1 - 36, CY, RX, R, 270, 90, 20)[::-1], 1.8)     # band by the open end

# open end: rim, inner wall, the triangle of mirrors
rim = ellipse(X1, CY, RX, R, 0, 360, 36)
wash(rim, "#f4efe6", 0.9, shift=(0, 0))
pencil(rim, 2.6, closed=True)
inner = ellipse(X1, CY, RX - 8, R - 12, 0, 360, 36)
pencil(inner, 1.6, closed=True)
tri = [(X1 + (RX - 8) * math.cos(math.radians(a)), CY - (R - 12) * math.sin(math.radians(a))) for a in (90, 210, 330)]
centre = (sum(p[0] for p in tri) / 3 - 10, sum(p[1] for p in tri) / 3)
# two mirror faces catch the light; the third sits in shade
wash([tri[0], centre, tri[1]], BLUE, 0.45, shift=(0, 0))
wash([tri[1], centre, tri[2]], "#c9d0f2", 0.55, shift=(0, 0))
wash([tri[2], centre, tri[0]], "#7f8bc9", 0.4, shift=(0, 0))
for a, b in zip(tri, tri[1:] + tri[:1]):
    pencil(line(a, b, 5), 2.1)
for p in tri:
    pencil(line(p, centre, 4), 1.3, wob=0.6)
# a glint on the mirror
pencil(line((X1 - 6, CY - 40), (X1 + 8, CY - 16), 2), 1.2, twice=False, op=0.6)
pencil(line((X1 - 2, CY - 52), (X1 + 4, CY - 42), 1), 1.2, twice=False, op=0.6)


# ---------- write it out ----------

def svg():
    n = len(strokes)

    def ink(group, cls):
        out = ['<g class="%s" fill="none" stroke="%s" stroke-linecap="round" stroke-linejoin="round">' % (cls, INK)]
        for i, (d, w, op) in group:
            out.append('<path d="%s" stroke-width="%.1f" stroke-opacity="%.2f" pathLength="1" style="--i:%.3f"/>' % (d, w, op, i / n))
        return out + ["</g>"]

    out = ['<svg class="sketch" viewBox="0 0 %d %d" aria-hidden="true" focusable="false">' % (W, H)]
    out += ink(list(enumerate(strokes))[:SHADOW], "sketch-ink sketch-shadow")
    out.append('<g class="sketch-tube">')
    out.append('<g class="sketch-wash">')
    for d, c, op in washes:
        out.append('<path d="%s" fill="%s" fill-opacity="%.2f"/>' % (d, c, op))
    out.append("</g>")
    out += ink(list(enumerate(strokes))[SHADOW:], "sketch-ink")
    # the tube's outline, invisible: the only part of the drawing that takes a click
    out.append('<path class="sketch-hit" d="M%d %d L%d %d A%d %d 0 0 1 %d %d L%d %d A%d %d 0 0 1 %d %d Z" fill="transparent"/>' % (
        X0, CY - R, X1, CY - R, RX, R, X1, CY + R, X0, CY + R, RX, R, X0, CY - R))
    out.append("</g></svg>")
    return "\n".join(out)


if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:   # preview: write a standalone SVG instead
        open(sys.argv[1], "w").write(svg().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1))
        raise SystemExit
    html = open(INDEX, encoding="utf-8").read()
    a, b = "<!-- sketch:start -->", "<!-- sketch:end -->"
    i, j = html.index(a) + len(a), html.index(b)
    html = html[:i] + "\n" + svg() + "\n" + html[j:]
    open(INDEX, "w", encoding="utf-8").write(html)
    print("sketch: %d strokes, %d washes" % (len(strokes), len(washes)))
