"""Antraščių šriftas: „Fira Sans“ Bold (OFL) raidės perkeliamos į 22 pikselių tinklelį. Taip ą, č, ę, ė, į, š, ų, ū, ž ir € sutampa su pagrindinio šrifto formomis.
Paleisti: python3 irankiai/sriftas.py node_modules/@fontsource/fira-sans/files client/src/sriftas/vilnius16.woff"""
import sys, io
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from PIL import Image, ImageDraw, ImageFont
SRC, OUT = sys.argv[1:3]; EM = 22; U = 64; F = []
for sub in ('latin', 'latin-ext'):
    f = TTFont(f'{SRC}/fira-sans-{sub}-700-normal.woff2'); f.flavor = None; b = io.BytesIO(); f.save(b); F.append((set(f.getBestCmap()), ImageFont.truetype(io.BytesIO(b.getvalue()), EM * 8), f))
chars = [chr(c) for c in range(32, 127)] + list('ąčęėįšųūžĄČĘĖĮŠŲŪŽ€„“”–−·×\u00a0…’')
def bitmap(ch):
    for have, pil, _ in F:
        if ord(ch) in have:
            W = int(pil.getlength(ch) / 8 + .5); im = Image.new('L', ((W + 8) * 8, 40 * 8)); ImageDraw.Draw(im).text((32, 28 * 8), ch, font=pil, fill=255, anchor='ls'); im = im.resize((W + 8, 40), Image.BOX); return W, {(x - 4, 27 - y) for y in range(40) for x in range(W + 8) if im.getpixel((x, y)) > 122}
    return None
def loops(px):
    E = {}
    for x, y in px:
        for (a, b, n) in (((x, y), (x, y + 1), (x - 1, y)), ((x, y + 1), (x + 1, y + 1), (x, y + 1)), ((x + 1, y + 1), (x + 1, y), (x + 1, y)), ((x + 1, y), (x, y), (x, y - 1))):
            if n not in px: E.setdefault(a, []).append(b)
    out = []
    while E:
        s = next(iter(E)); p = s; d = None; L = []
        while True:
            c = E[p]; q = c[0] if d is None or len(c) == 1 else next(z for z in c if (z[0] - p[0], z[1] - p[1]) == (d[1], -d[0])); c.remove(q)
            if not c: del E[p]
            e = (q[0] - p[0], q[1] - p[1]); (e != d) and L.append(p); d = e; p = q
            if p == s: break
        out.append(L)
    return out
fb = FontBuilder(EM * U, isTTF=True); order = ['.notdef']; cm = {}; gl = {'.notdef': TTGlyphPen(None).glyph()}; mt = {'.notdef': (10 * U, 0)}
for ch in chars:
    b = bitmap(ch)
    if not b: print('nera', repr(ch)); continue
    n = f'u{ord(ch):04X}'; pen = TTGlyphPen(None); W, px = b
    for L in loops(px): pen.moveTo(tuple(v * U for v in L[0])); [pen.lineTo(tuple(v * U for v in q)) for q in L[1:]]; pen.closePath()
    order.append(n); cm[ord(ch)] = n; gl[n] = pen.glyph(); mt[n] = (W * U, min([x for x, _ in px], default=0) * U)
fb.setupGlyphOrder(order); fb.setupCharacterMap(cm); fb.setupGlyf(gl); fb.setupHorizontalMetrics(mt); fb.setupHorizontalHeader(ascent=21 * U, descent=-6 * U)
fb.setupNameTable({'familyName': 'Vilnius 16', 'styleName': 'Bold', 'licenseDescription': 'SIL Open Font License 1.1. Pagrindas: Fira Sans Bold.'}); fb.setupOS2(sTypoAscender=21 * U, sTypoDescender=-6 * U, usWinAscent=24 * U, usWinDescent=7 * U, usWeightClass=700); fb.setupPost(); fb.font.flavor = 'woff'; fb.save(OUT)
