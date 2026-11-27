# Trace the brush glyphs (assets/glyphs/<hex>.webp) into vector outlines and build "Miss Saigon Brush" (CFF, WOFF)
import sys, os
import numpy as np
from PIL import Image
import potrace
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # the website folder
G = SITE + r"\assets\glyphs"
UPM, ASC, DESC, PX = 1000, 880, -120, 256
k = UPM / PX
H = lambda p: (p.x / 2, p.y / 2)  # potrace point at 2x -> bitmap pixels
def P(pt):  # bitmap pixel -> font units (y up)
    return (round(pt[0] * k), round(ASC - pt[1] * k))

chars = sorted(int(f[:-5], 16) for f in os.listdir(G) if f.endswith('.webp'))
names = ['.notdef', 'space'] + [f"uni{c:04X}" for c in chars]
cmap = {0x20: 'space', **{c: f"uni{c:04X}" for c in chars}}
charstrings, metrics = {}, {}

pen = T2CharStringPen(UPM, None); charstrings['.notdef'] = pen.getCharString(); metrics['.notdef'] = (UPM, 0)
pen = T2CharStringPen(UPM // 2, None); charstrings['space'] = pen.getCharString(); metrics['space'] = (UPM // 2, 0)
for c in chars:
    a = np.asarray(Image.open(f"{G}\\{c:x}.webp").getchannel('A'))
    big = np.asarray(Image.fromarray(a).resize((PX * 2, PX * 2), Image.LANCZOS)) > 110   # trace at 2x for smoother curves
    plist = potrace.Bitmap(~big).trace(  # potracer treats False pixels as ink
        turdsize=6, alphamax=1.0, opticurve=True, opttolerance=0.3)
    pen = T2CharStringPen(UPM, None)
    for curve in plist:
        pen.moveTo(P(H(curve.start_point)))
        for seg in curve.segments:
            if seg.is_corner:
                pen.lineTo(P(H(seg.c))); pen.lineTo(P(H(seg.end_point)))
            else:
                pen.curveTo(P(H(seg.c1)), P(H(seg.c2)), P(H(seg.end_point)))
        pen.closePath()
    charstrings[f"uni{c:04X}"] = pen.getCharString(); metrics[f"uni{c:04X}"] = (UPM, 0)

fb = FontBuilder(UPM, isTTF=False)
fb.setupGlyphOrder(names)
fb.setupCharacterMap(cmap)
fb.setupCFF("MissSaigonBrush-Regular", {"FullName": "Miss Saigon Brush"}, charstrings, {})
fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=ASC, descent=DESC)
fb.setupNameTable({"familyName": "Miss Saigon Brush", "styleName": "Regular",
                   "copyright": "Brush characters drawn with Google Gemini for Miss Saigon Hannover, traced to outlines."})
fb.setupOS2(sTypoAscender=ASC, sTypoDescender=DESC, usWinAscent=ASC, usWinDescent=-DESC)
fb.setupPost()
from center_glyphs import center  # ink centred in the em box (see center_glyphs.py)
center(fb.font)
fb.font.flavor = 'woff'
fb.save(SITE + r"\assets\fonts\MissSaigonBrush.woff")
print(len(chars), 'glyphs', os.path.getsize(SITE + r"\assets\fonts\MissSaigonBrush.woff"), 'bytes')
