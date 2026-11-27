# Cut Gemini calligraphy sheets into one transparent glyph per character (assets/glyphs/<hex>.webp)
import os, numpy as np
from PIL import Image
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # the website folder
SRC = SITE + r"\assets\otherImages"
OUT = SITE + r"\assets\glyphs"
os.makedirs(OUT, exist_ok=True)
sheets = [("ktj0otktj0otktj0", "西貢小姐菜譜請慢"), ("vh2qzvh2qzvh2qzv", "用告第頁一二三四"), ("l432r5l432r5l432", "五六七八九十午市"),
          ("tytvdftytvdftytv", "套餐前湯品越南風"), ("wvt647wvt647wvt6", "味純素咖喱炒麵飯"), ("vbt4sqvbt4sqvbt4", "河粉絲酥炸雞脆皮"),
          ("10hndr10hndr10hn", "鴨鮮蝦時蔬沙拉甜"), ("gnqf0egnqf0egnqf", "食福")]
S = 256
preview = Image.new('L', (S // 2 * 8, S // 2 * len(sheets)), 255)
for row, (tag, chars) in enumerate(sheets):
    g = np.asarray(Image.open(f"{SRC}\\Gemini_Generated_Image_{tag}.jpg").convert('L')).astype(float)
    paper = np.percentile(g, 99)
    ink = np.clip((paper - g) / (paper - 20), 0, 1)                    # 0 = paper, 1 = full black ink
    mask = ink > .25
    ys, xs = np.where(mask)
    top, bot, left, right = ys.min(), ys.max(), xs.min(), xs.max()
    n = len(chars); width = right - left
    col = mask[top:bot + 1, :].sum(axis=0).astype(float)
    cuts = [left]
    for k in range(1, n):                                              # cut at the emptiest column near each ideal split
        ideal = left + width * k / n; r = int(width / n * .28)
        lo, hi = int(ideal - r), int(ideal + r)
        cuts.append(lo + int(np.argmin(col[lo:hi + 1])))
    cuts.append(right + 1)
    for k, ch in enumerate(chars):
        seg = ink[:, cuts[k]:cuts[k + 1]]
        m = seg > .06
        yy, xx = np.where(m)
        seg = seg[max(top - 4, 0):bot + 5, max(xx.min() - 4, 0):xx.max() + 5]   # whole-row height keeps sizes consistent
        h, w = seg.shape
        side = max(h, w)
        canvas = np.zeros((side, side)); canvas[(side - h) // 2:(side - h) // 2 + h, (side - w) // 2:(side - w) // 2 + w] = seg
        a = Image.fromarray((canvas * 255).astype('uint8')).resize((S, S), Image.LANCZOS)
        rgba = Image.merge('RGBA', [Image.new('L', (S, S), 0)] * 3 + [a])
        rgba.save(f"{OUT}\\{ord(ch):x}.webp", 'WEBP', quality=85, method=6)
        preview.paste(Image.eval(a, lambda v: 255 - v).resize((S // 2, S // 2)), (k * S // 2, row * S // 2))
preview.save(os.path.join(OUT, "_preview.png"))
print(len(os.listdir(OUT)), 'glyphs')
