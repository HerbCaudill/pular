"""Raise the hook of ƴ in Fira Sans, so that it doesn't pass for a plain y at reading size.

Run: uvx --from fonttools python fonts/fira-sans/raise-hook.py && pnpm fonts:build

As drawn, the hook stands barely higher than a y, above all in the bold weights. This lengthens the
right arm, so that the hook comes up nearly as high as those of ɓ and ɗ. It changes the fonts in
`fonts` where they are, and leaves alone any that it has already changed.
"""

import glob
import os

from fontTools.ttLib import TTFont

FONTS = os.path.join(os.path.dirname(__file__), "..")

# how far up the hook goes, and how much more room the letter takes for it, in thousandths of an em
RISE = 100
ROOM = 14
# a hook no higher than this is as Fira Sans draws it
UNCHANGED = 600


def main():
    for path in sorted(glob.glob(os.path.join(FONTS, "FiraSans*.ttf"))):
        # the time stamp stays, so that running this again gives the same file
        font = TTFont(path, recalcTimestamp=False)
        if raise_hook(font):
            font.save(path)
            print(os.path.basename(path))


def raise_hook(font):
    """Lengthen the right arm of ƴ; false if it was already done."""
    glyphs = font["glyf"]
    name = font.getBestCmap()[0x1B4]
    glyph = glyphs[name]
    if glyph.yMax > UNCHANGED:
        return False
    points = glyph.coordinates
    top = arm_top(points)
    # the arm keeps the slope it has between the crotch of the letter, the point before, and the hook
    (x1, y1), (x2, y2) = points[top[0] - 1], points[top[0]]
    slope = (x2 - x1) / (y2 - y1)
    for i in top:
        x, y = points[i]
        points[i] = (round(x + RISE * slope), y + RISE)
    # the hints were for the old shape
    glyph.removeHinting()
    glyph.recalcBounds(glyphs)
    advance, left = font["hmtx"][name]
    font["hmtx"][name] = (advance + ROOM, left)
    return True


def arm_top(points):
    """The points of the hook, which start where the straight part of the arm ends."""
    high = [i for i, (x, y) in enumerate(points) if y > 400 or (y > 380 and x > 400)]
    # the left arm's top is the two leftmost of these
    left = sorted(high, key=lambda i: points[i][0])[:2]
    return [i for i in high if i not in left]


main()
