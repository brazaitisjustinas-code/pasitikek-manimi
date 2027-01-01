"""Pikselių piešinių paruošimas iš dizaino pavyzdžių.
python3 irankiai/grafika.py <aplankas su 01-05 PNG> client/src/pix
Vienas piešinio pikselis pavyzdžiuose užima 2x2 taškus, todėl viskas mažinama perpus ir telpa į vieną tinklelį.
Iš fono pašalinami įpiešti veikėjai ir statistikos ženklai: juos žaidimas piešia pats pagal tikrus duomenis."""
import sys, numpy as np
from PIL import Image, ImageDraw
SRC, OUT = sys.argv[1], sys.argv[2]
ref = {k: Image.open(f'{SRC}/{f}').convert('RGB') for k, f in dict(a='01-kabinetas.png', b='02-pasiulymas.png', c='03-sprendimas.png', d='04-miestas.png', e='05-mokytojas.png').items()}
def half(im):
    """Mažinimas perpus: iš 2x2 langelio imamas vidurkiui artimiausias tikras taškas, todėl kraštai lieka aštrūs."""
    a = np.asarray(im).astype(int); h, w = a.shape[0] // 2 * 2, a.shape[1] // 2 * 2; q = np.stack([a[0:h:2, 0:w:2], a[0:h:2, 1:w:2], a[1:h:2, 0:w:2], a[1:h:2, 1:w:2]]); m = q.mean(0); i = ((q - m) ** 2).sum(-1).argmin(0); return Image.fromarray(np.take_along_axis(q, i[None, ..., None], 0)[0].astype('uint8'))
def crop(k, x0, y0, x1, y1): return half(ref[k].crop((x0, y0, x1, y1)))
def fill(im, polys, src=None, patch=9, ban=None):
    """Kriterijus kaip Criminisi: skylė užpildoma panašiausiais to paties piešinio gabalėliais. src riboja, iš kur imama."""
    a = np.asarray(im).astype(np.float32).copy(); H, W = a.shape[:2]; r = patch // 2
    hole = Image.new('L', (W, H)); d = ImageDraw.Draw(hole)
    for p in polys: d.polygon(p, fill=1) if len(p) > 2 else d.ellipse([*p[0], *p[1]], fill=1)
    hole = np.asarray(hole).astype(bool).copy(); ok = ~hole.copy()
    if src: m = np.zeros((H, W), bool); [m.__setitem__((slice(y0, y1), slice(x0, x1)), True) for x0, y0, x1, y1 in src]; ok &= m
    if ban: [ok.__setitem__((slice(y0, y1), slice(x0, x1)), False) for x0, y0, x1, y1 in ban]
    from numpy.lib.stride_tricks import sliding_window_view as sw
    full = sw(ok, (patch, patch)).all((2, 3)); cy, cx = np.nonzero(full); P = sw(a, (patch, patch), axis=(0, 1))[cy, cx].transpose(0, 2, 3, 1).copy(); conf = (~hole).astype(np.float32)
    while hole.any():
        k = ~hole; edge = hole & (np.roll(k, 1, 0) | np.roll(k, -1, 0) | np.roll(k, 1, 1) | np.roll(k, -1, 1)); g = a.mean(2); gy, gx = np.gradient(g); gm = np.hypot(gx, gy) * k; best, by, bx = -1, 0, 0
        for y, x in zip(*np.nonzero(edge)):
            s = (slice(max(0, y - r), y + r + 1), slice(max(0, x - r), x + r + 1)); v = conf[s].mean() * (gm[s].max() + 6)
            if v > best: best, by, bx = v, y, x
        y0, x0 = min(max(by - r, 0), H - patch), min(max(bx - r, 0), W - patch); s = (slice(y0, y0 + patch), slice(x0, x0 + patch)); kn = ~hole[s]; t = a[s]
        e = (((P - t) ** 2).sum(-1) * kn).sum((1, 2)); j = int(e.argmin()); new = ~kn; t[new] = P[j][new]; conf[s][new] = conf[s].mean(); hole[s] = False
    return Image.fromarray(a.astype('uint8'))
def save(im, name, colors=224):
    if im.mode == 'RGBA': im.save(f'{OUT}/{name}.png', optimize=True)
    else: im.quantize(colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(f'{OUT}/{name}.png', optimize=True)

def rgba(im, mask): a = np.dstack([np.asarray(im), (mask * 255).astype('uint8')]); return Image.fromarray(a, 'RGBA')
def poly(size, *ps): m = Image.new('L', size); d = ImageDraw.Draw(m); [d.polygon(p, fill=1) for p in ps]; return np.asarray(m).astype(bool)
def parts(im, cloth, skin, kind):
    """Drabužių ir odos sluoksniai: žaidimas juos perdažo pagal veikėją. Raudonas kanalas – šviesumas, žalias – dalis (drabužis arba oda)."""
    a = np.asarray(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]; L = (r * .35 + g * .5 + b * .15); size = im.size
    c = poly(size, *cloth) & ((g > r + 3) & (g >= b) & (L > 14) if kind == 'green' else (L > 62) & (r >= b)); s = poly(size, *skin) & (r > 95) & (r > b + 22) & ~c if kind == 'green' else poly(size, *skin) & (r > 95) & (r > b + 22)
    if kind != 'green': c &= ~s
    o = np.zeros((*L.shape, 4), 'uint8'); o[..., 0] = np.where(c | s, np.clip(L, 0, 255), 0); o[..., 1] = np.where(s, 255, 0); o[..., 3] = (c | s) * 255; return Image.fromarray(o, 'RGBA')

def palepe():
    im = crop('a', 0, 232, 910, 972); body = im.copy()
    head = [(99, 150), (104, 138), (118, 131), (150, 130), (176, 134), (190, 150), (190, 168), (180, 180), (175, 190), (172, 203), (162, 205), (152, 200), (146, 203), (118, 197), (108, 180), (100, 168)]
    im = fill(im, [head], src=[(36, 58, 152, 200), (150, 120, 205, 250)], ban=[(44, 72, 142, 158), (60, 158, 96, 206)])
    scr = [(213, 172), (254, 172), (256, 218), (212, 218)]; im = fill(im, [scr], src=[(206, 172, 264, 222)], patch=5); save(im, 'palepe')
    parts(im, [[(70, 192), (122, 190), (200, 222), (204, 290), (150, 320), (120, 300), (74, 240)]], [[(120, 186), (152, 196), (186, 196), (186, 232), (168, 232), (128, 204)]], 'green').save(f'{OUT}/palepe-kunas.png', optimize=True)
    env = crop('a', 420, 576, 516, 672); m = np.asarray(env).astype(int); save(rgba(env, (m[..., 0] > 120) & (m[..., 2] < 150)), 'laiskas')
def kavine():
    im = crop('c', 0, 232, 910, 768)
    L = [(88, 70), (92, 52), (108, 40), (134, 35), (162, 38), (180, 56), (181, 84), (172, 98), (168, 116), (150, 126), (140, 126), (122, 118), (106, 104), (96, 96)]; im = fill(im, [L], src=[(0, 0, 130, 150), (150, 0, 210, 150)], ban=[(160, 0, 240, 30)])
    R = [(292, 146), (292, 118), (300, 90), (312, 70), (336, 62), (362, 64), (384, 80), (392, 106), (402, 132), (396, 142), (378, 144), (366, 148), (358, 148), (350, 144), (330, 138), (316, 126), (308, 134), (304, 146)]
    im = fill(im, [R], src=[(200, 20, 300, 150), (372, 20, 420, 150)], ban=[(212, 40, 236, 150), (388, 10, 420, 60)]); save(im, 'kavine')
    parts(im, [[(24, 250), (60, 120), (80, 98), (112, 98), (194, 120), (200, 208), (60, 240)]], [[(108, 112), (146, 124), (170, 116), (172, 160), (148, 162), (108, 140)], [(80, 200), (96, 200), (96, 216), (80, 216)]], 'green').save(f'{OUT}/kavine-kaire.png', optimize=True)
    parts(im, [[(292, 146), (328, 150), (366, 136), (396, 138), (424, 232), (384, 233), (374, 221), (330, 212), (292, 200)]], [[(304, 126), (332, 128), (332, 156), (304, 152)], [(336, 134), (368, 134), (366, 158), (340, 160)]], 'cream').save(f'{OUT}/kavine-desine.png', optimize=True)
def miestas():
    im = crop('d', 0, 97, 1188, 838)
    for (x, y, rr, t) in ((157, 30, 15, 56), (75, 137, 16, 160), (509, 88, 14, 108)): c = [(x + rr * np.cos(k), y + rr * np.sin(k)) for k in np.linspace(0, 6.28, 24)]; im = fill(im, [c, [(x - 6, y + 8), (x + 6, y + 8), (x + 3, t), (x - 3, t)]], src=[(max(0, x - 70), max(0, y - 40), x + 75, y + 50)], patch=7)
    save(im, 'miestas'); return im
def zenklas(name, k, x0, y0, x1, y1, t=46, ban=None):
    """Ženkliukas be fono: nuo krašto pašalinamas vienspalvis skydelio fonas."""
    im = crop(k, x0, y0, x1, y1); a = np.asarray(im).astype(int); bg = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0); near = np.abs(a - bg).sum(2) < t
    h, w = near.shape; seen = np.zeros((h, w), bool); q = [(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)]
    while q:
        y, x = q.pop()
        if 0 <= y < h and 0 <= x < w and near[y, x] and not seen[y, x]: seen[y, x] = True; q += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    o = rgba(im, ~seen); b = o.getbbox(); o = o.crop(Image.fromarray((~seen).astype('uint8') * 255).getbbox()); save(o, name, 64)
def remas(name, line, inner, fill, lip=None, c=5, top=None):
    """Devynių dalių rėmelis: laiptuoti kampai, kontūras ir apatinė briauna. Naudojamas kaip CSS border-image."""
    N = 24; im = Image.new('RGBA', (N, N), (0, 0, 0, 0)); px = im.load(); L = 3 if lip else 0
    def inside(x, y, m, H): return m <= x < N - m and m <= y < H - m and min(x, N - 1 - x) - m + min(y, H - 1 - y) - m >= c - m * .6
    h = lambda q: tuple(int(q[i:i + 2], 16) for i in (1, 3, 5)) + ((int(q[7:9], 16),) if len(q) > 7 else (255,))
    H = N - L
    for y in range(N):
        for x in range(N):
            if lip and inside(x, y - L, 0, H): px[x, y] = h(lip)
            if inside(x, y, 0, H): px[x, y] = h(line if not (top and y < 2) else top)
            if inside(x, y, 1, H): px[x, y] = h(inner)
            if inside(x, y, 2 if inner != fill else 1, H): px[x, y] = h(fill)
    im = im.resize((N * 2, N * 2), 0); im.save(f'{OUT}/r-{name}.png', optimize=True)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
def dangus(w, h, stops):
    o = np.zeros((h, w, 3)); cs = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in stops])
    for y in range(h):
        for x in range(w): t = y / (h - 1) * (len(cs) - 1); k = int(t); o[y, x] = cs[min(len(cs) - 1, k + (t - k > BAYER[y % 4, x % 4]))]
    return Image.fromarray(o.astype('uint8'))
def sritys(city):
    for n, (x, y) in dict(tech=(74, 40), shops=(434, 92), food=(0, 192), fun=(434, 240), services=(164, 110), homes=(182, 24), river=(262, 186)).items(): im = city.crop((x, y, x + 160, y + 90)); save(im, 's-' + n)
    # Energija ir gamykla: nauji piešiniai ant to paties tinklelio, tolumoje ta pati upė ir kalvos.
    far = city.crop((196, 22, 356, 62)); rnd = np.random.RandomState(4)
    im = dangus(160, 90, ['#3a4aa8', '#6a5cc0', '#b86cae', '#f08c7c', '#ffb86a']); d = ImageDraw.Draw(im)
    def hill(y0, amp, f, ph, c, c2):
        for x in range(160):
            y = int(y0 + amp * np.sin(x * f + ph)); d.line((x, y, x, 90), fill=c); d.point((x, y), fill=c2)
            for yy in range(y + 2, 90, 3):
                if rnd.rand() < .25: d.point((x, yy + rnd.randint(3)), fill=c2)
    hill(50, 4, .05, 1, '#3c3f7c', '#55549a'); hill(60, 5, .035, 2, '#24506a', '#3c7a72')
    def turb(x, y, r, a):
        d.line((x, y, x, y + int(r * 2.1)), fill='#c9cfe6'); d.line((x + 1, y, x + 1, y + int(r * 2.1)), fill='#7c84b4')
        for k in range(3):
            t = a + k * 2.094; X, Y = x + r * np.cos(t), y + r * np.sin(t); d.line((x, y, X, Y), fill='#fff3d2', width=2 if r > 14 else 1); d.line((x + 1, y + 1, X, Y), fill='#a9aed6')
        d.rectangle((x - 1, y - 1, x + 2, y + 1), fill='#ffffff')
    turb(118, 26, 11, .5); turb(142, 32, 9, 1.4); turb(38, 27, 20, .25); turb(84, 30, 15, 1.1); hill(69, 2, .06, 0, '#1e5a44', '#3f8a4c')
    for r, y in enumerate((68, 78)):
        for k in range(4):
            x = 4 + k * 40 - r * 8; d.polygon([(x + 6, y), (x + 34, y), (x + 30, y + 8), (x, y + 8)], fill='#163a86', outline='#a8c4ff'); [d.line((x + 6 + q * 7, y + 1, x + 1 + q * 7, y + 7), fill='#4d78d6') for q in range(1, 4)]; d.line((x + 3, y + 4, x + 31, y + 4), fill='#4d78d6'); d.line((x + 8, y + 1, x + 14, y + 1), fill='#ffd15c'); d.line((x + 15, y + 9, x + 15, y + 11), fill='#0b1430')
    save(im, 's-energy')
    im = dangus(160, 90, ['#3346c4', '#5a50b4', '#8a5cc0', '#8a5cc0', '#8a5cc0']); d = ImageDraw.Draw(im); im.paste(far.resize((160, 40), 0), (0, 22)); d = ImageDraw.Draw(im)
    def bricks(x0, y0, x1, y1, a='#9c4434', b='#7a3030', c='#b85a40'):
        d.rectangle((x0, y0, x1, y1), fill=a)
        for yy in range(y0, y1 + 1, 3):
            d.line((x0, yy, x1, yy), fill=b)
            for xx in range(x0 + (yy // 3 % 2) * 3, x1, 6): d.line((xx, yy, xx, yy + 2), fill=b); (rnd.rand() < .25) and d.line((xx + 1, yy + 1, min(x1, xx + 4), yy + 1), fill=c)
        d.rectangle((x0, y0, x1, y1), outline='#2a1224')
    bricks(20, 8, 31, 46); bricks(40, 18, 49, 46); d.rectangle((18, 6, 33, 9), fill='#d8a070', outline='#2a1224'); d.rectangle((38, 16, 51, 19), fill='#d8a070', outline='#2a1224')
    for x, y, r in ((29, 1, 4), (36, -1, 5), (47, 11, 3), (53, 7, 4), (61, 4, 5)): d.ellipse((x - r, y - r, x + r, y + r), fill='#d9cdea'); d.arc((x - r, y - r, x + r, y + r), 20, 170, fill='#9a8cc4')
    for k in range(5): x = 8 + k * 29; d.polygon([(x, 46), (x, 32), (x + 29, 46)], fill='#3a3560', outline='#14102c'); d.polygon([(x + 2, 44), (x + 2, 35), (x + 19, 44)], fill='#ffc35a'); d.line((x + 7, 37, x + 7, 44), fill='#8a4a20'); d.line((x + 12, 39, x + 12, 44), fill='#8a4a20')
    bricks(8, 46, 153, 77)
    for k in range(6):
        x = 14 + k * 23
        if k == 2: d.rectangle((x - 2, 54, x + 20, 77), fill='#2c2038', outline='#14102c'); d.rectangle((x + 1, 57, x + 17, 77), fill='#ffb648'); d.rectangle((x + 4, 66, x + 10, 77), fill='#7a4a24', outline='#3a2010'); d.rectangle((x + 9, 70, x + 15, 77), fill='#a8683a', outline='#3a2010'); continue
        if k == 3: continue
        d.rectangle((x, 52, x + 13, 68), fill='#ffc860', outline='#2a1224'); d.line((x + 6, 52, x + 6, 68), fill='#8a4a20'); d.line((x, 60, x + 13, 60), fill='#8a4a20'); d.rectangle((x - 1, 69, x + 14, 70), fill='#d8a070')
    d.rectangle((0, 78, 159, 89), fill='#4a3c66'); [d.point((rnd.randint(160), 78 + rnd.randint(12)), fill=c) for c in ('#6a568a', '#33284e') for _ in range(140)]; d.line((0, 78, 159, 78), fill='#8a74a8')
    d.rectangle((92, 64, 122, 79), fill='#2f8f6a', outline='#0c2a2a'); d.rectangle((94, 66, 120, 69), fill='#56c48e'); d.polygon([(122, 79), (122, 68), (131, 68), (136, 74), (136, 79)], fill='#f0e2bc', outline='#0c2a2a'); d.polygon([(125, 74), (125, 70), (130, 70), (133, 74)], fill='#8ec8f4')
    for x in (99, 129): d.ellipse((x - 4, 76, x + 4, 84), fill='#14102c'); d.ellipse((x - 1, 79, x + 1, 81), fill='#c8c0d8')
    for x in (4, 150): g = city.crop((508, 262, 528, 282)); im.paste(city.crop((126, 236, 142, 252)), (x - 4, 66))
    save(im, 's-factory')
if __name__ == '__main__':
    palepe(); kavine(); M = miestas(); save(crop('b', 0, 232, 910, 758), 'kepykla'); save(crop('e', 0, 107, 1672, 295), 'krantine'); sritys(M.convert('RGB'))
    for z in (('i-kabinetas', 'a', 46, 1566, 196, 1652), ('i-projektai', 'a', 274, 1566, 404, 1652), ('i-pasiulymai', 'a', 490, 1570, 634, 1652, 60), ('i-zaidejai', 'a', 714, 1566, 872, 1648), ('i-pinigai', 'a', 158, 130, 228, 198), ('i-zvaigzde', 'a', 410, 134, 472, 194), ('i-laikrodis', 'a', 702, 130, 766, 198), ('i-varpa', 'a', 66, 16, 138, 98), ('i-riestainis', 'd', 408, 862, 500, 922), ('i-projektorius', 'e', 592, 866, 702, 920), ('i-taip', 'e', 1336, 414, 1400, 474), ('i-laukia', 'e', 1336, 504, 1400, 570)): zenklas(*z)
    remas('skydelis', '#628AC9', '#2A4C8C', '#08142F'); remas('langelis', '#628AC9', '#13295A', '#102349'); remas('auksas', '#FFC23C', '#B8641E', '#0A1630'); remas('pasirinkta', '#FFC23C', '#B8641E', '#241C22')
    remas('zalias', '#9CFFC6', '#61EFA0', '#61EFA0', '#12945A', top='#D8FFE6'); remas('melynas', '#7FA6EA', '#1D3B74', '#1A3569', '#0E2250'); remas('raudonas', '#FFB3AE', '#FF807C', '#FF807C', '#A03A44', top='#FFD8D4'); remas('pilkas', '#3D5686', '#15264C', '#15264C', '#0C1936')
