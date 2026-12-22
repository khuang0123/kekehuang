"""Trace the handwritten cover caption into pen strokes, so it can be written on.

    python3 tools/trace_caption.py

Reads assets/img/kaleidoscope-caption.webp (ink on a transparent background),
thins the ink down to its centre line, follows that line stroke by stroke
(letters left to right) and prints the SVG <path> elements for the caption's mask in index.html.
Each path has --d (when the pen starts that stroke) and --t (how long it takes),
so the pen moves at an even speed and the whole line takes TOTAL seconds.
"""
import numpy as np
from PIL import Image

SRC = "assets/img/kaleidoscope-caption.webp"
TOTAL = 1.75     # seconds for the whole line, pen lifts included
LIFT = 0.25      # time for each pen lift, as a share of the time an average stroke takes
MIN_LEN = 9      # shorter bits are thinning leftovers; the final reveal covers them


def thin(img):
    """Zhang-Suen thinning on a boolean array."""
    img = np.pad(img.astype(np.uint8), 1)
    changed = True
    while changed:
        changed = False
        for step in (0, 1):
            p = img
            P2, P3, P4 = p[:-2, 1:-1], p[:-2, 2:], p[1:-1, 2:]
            P5, P6, P7 = p[2:, 2:], p[2:, 1:-1], p[2:, :-2]
            P8, P9 = p[1:-1, :-2], p[:-2, :-2]
            ring = [P2, P3, P4, P5, P6, P7, P8, P9, P2]
            B = sum(ring[:8])
            A = sum(((ring[i] == 0) & (ring[i + 1] == 1)).astype(np.uint8) for i in range(8))
            if step == 0:
                c = (P2 * P4 * P6 == 0) & (P4 * P6 * P8 == 0)
            else:
                c = (P2 * P4 * P8 == 0) & (P2 * P6 * P8 == 0)
            kill = (p[1:-1, 1:-1] == 1) & (B >= 2) & (B <= 6) & (A == 1) & c
            if kill.any():
                img[1:-1, 1:-1][kill] = 0
                changed = True
    return img[1:-1, 1:-1].astype(bool)


NB = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]


def strokes_of(sk):
    pix = set(zip(*np.nonzero(sk)))
    nbrs = {p: [(p[0] + dy, p[1] + dx) for dy, dx in NB if (p[0] + dy, p[1] + dx) in pix] for p in pix}
    # connected pieces (letters, roughly), left to right
    seen, comps = set(), []
    for p in sorted(pix, key=lambda q: q[1]):
        if p in seen:
            continue
        stack, comp = [p], []
        seen.add(p)
        while stack:
            q = stack.pop()
            comp.append(q)
            for n in nbrs[q]:
                if n not in seen:
                    seen.add(n)
                    stack.append(n)
        comps.append(comp)
    comps.sort(key=lambda c: min(q[1] for q in c))

    out = []
    for comp in comps:
        if len(comp) < 4:
            continue
        used = set()   # edges walked
        cset = set(comp)

        def free(q):
            return [n for n in nbrs[q] if frozenset((q, n)) not in used]

        while True:
            left = [q for q in cset if free(q)]
            if not left:
                break
            # start where a pen would: an end of a line, top-left first
            ends = [q for q in left if len(nbrs[q]) == 1]
            start = min(ends or left, key=lambda q: (q[1] + q[0] * 0.6))
            path, q = [start], start
            while True:
                f = free(q)
                if not f:
                    break
                # keep going straight where the line forks
                if len(path) >= 3:
                    d0 = (q[0] - path[-3][0], q[1] - path[-3][1])
                    f.sort(key=lambda n: -((n[0] - q[0]) * d0[0] + (n[1] - q[1]) * d0[1]))
                else:
                    f.sort(key=lambda n: abs(n[0] - q[0]) + abs(n[1] - q[1]))
                n = f[0]
                used.add(frozenset((q, n)))
                path.append(n)
                q = n
            if len(path) >= 4:
                out.append(path)
    return out


def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    a, b = np.array(pts[0], float), np.array(pts[-1], float)
    ab = b - a
    nrm = np.hypot(*ab) or 1.0
    d = [abs(ab[0] * (p[1] - a[1]) - ab[1] * (p[0] - a[0])) / nrm for p in pts]
    i = int(np.argmax(d))
    if d[i] > eps:
        return rdp(pts[: i + 1], eps)[:-1] + rdp(pts[i:], eps)
    return [pts[0], pts[-1]]


def main():
    a = np.array(Image.open(SRC).getchannel("A")) > 90
    sk = thin(a)
    strokes = strokes_of(sk)
    lens = []
    paths = []
    for s in strokes:
        pts = [(x, y) for y, x in s]
        L = sum(np.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) for i in range(len(pts) - 1))
        if L < MIN_LEN:
            continue
        pts = rdp(pts, 0.8)
        lens.append(L)
        paths.append(pts)
    lift = LIFT * (sum(lens) / len(lens))
    budget = sum(lens) + lift * len(lens)
    t = 0.0
    for pts, L in zip(paths, lens):
        d = " ".join(("M" if i == 0 else "L") + f"{x} {y}" for i, (x, y) in enumerate(pts))
        dur = TOTAL * L / budget
        print(f'<path pathLength="1" style="--d:{t:.3f}s;--t:{dur:.3f}s" d="{d}"/>')
        t += dur + TOTAL * lift / budget


if __name__ == "__main__":
    main()
