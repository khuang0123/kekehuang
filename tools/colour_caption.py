"""Colour each letter of "kaleidoscope" in the cover caption.

    python3 tools/colour_caption.py

The caption (assets/img/kaleidoscope-caption.webp) is my handwriting in ink on
a transparent background. This recolours the letters of its last word, one
colour per letter, cycling through the paper kaleidoscope's colours (the same
ones assets/js/landing.js uses for the word in my story). Safe to run again.
"""
import numpy as np
from PIL import Image

PATH = "assets/img/kaleidoscope-caption.webp"
# the kaleidoscope's colour blocks (cover.js): brick red, butter (deepened so
# it reads as ink), slate, dark green
COLOURS = ["#8a2f2a", "#c9a43a", "#7684a2", "#2f5d3a"]
# x where each letter of K-A-L-E-I-D-O-S-C-O-P-E starts, and where the word ends
CUTS = [1579, 1636, 1685, 1728, 1776, 1801, 1851, 1894, 1943, 1989, 2030, 2076, 2172]


def main():
    im = Image.open(PATH).convert("RGBA")
    a = np.array(im)
    for i in range(len(CUTS) - 1):
        h = COLOURS[i % len(COLOURS)].lstrip("#")
        rgb = [int(h[k:k + 2], 16) for k in (0, 2, 4)]
        a[:, CUTS[i]:CUTS[i + 1], :3] = rgb
    Image.fromarray(a).save(PATH, lossless=True, method=6)
    print("coloured", len(CUTS) - 1, "letters")


if __name__ == "__main__":
    main()
