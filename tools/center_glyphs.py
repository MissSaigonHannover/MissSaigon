# Centre every glyph's ink in its em box (horizontally and vertically) in Miss Saigon Brush.
# The brush characters were cut from Gemini sheets and sat up to 8 % off-centre, which showed in the small
# menu seals. Run on its own:  python tools/center_glyphs.py   (rewrites assets/fonts/MissSaigonBrush.woff)
# build_font.py calls center(font) before saving, so a rebuilt font stays centred.
import os
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.transformPen import TransformPen


def center(font):
    cff = font['CFF '].cff
    top = cff[cff.fontNames[0]]
    gs, hmtx = font.getGlyphSet(), font['hmtx']
    asc, desc = font['hhea'].ascent, font['hhea'].descent
    moved = 0
    for name in font.getGlyphOrder():
        if name in ('.notdef', 'space'):
            continue
        bp = BoundsPen(gs); gs[name].draw(bp)
        if not bp.bounds:
            continue
        x0, y0, x1, y1 = bp.bounds
        adv = hmtx[name][0]
        dx = round(adv / 2 - (x0 + x1) / 2)
        dy = round((asc + desc) / 2 - (y0 + y1) / 2)
        if not dx and not dy:
            continue
        pen = T2CharStringPen(adv, gs)
        gs[name].draw(TransformPen(pen, (1, 0, 0, 1, dx, dy)))
        cs = pen.getCharString(private=top.Private, globalSubrs=cff.GlobalSubrs)
        top.CharStrings[name] = cs
        moved += 1
    return moved


if __name__ == '__main__':
    path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'fonts', 'MissSaigonBrush.woff')
    f = TTFont(path)
    n = center(f)
    f.flavor = 'woff'
    f.save(path)
    print(n, 'glyphs centred ->', path)
