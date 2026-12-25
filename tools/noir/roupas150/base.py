"""Pincéis das 150 roupas novas. Tudo é desenhado na mesma grade de pixel do ateliê (noir/pecas/atelie e noir/pecas/corpo).

Uma folha (F) tem cor, transparência e zona de cada pixel. `c` numa pincelada é o número da cor da peça (1 a 5, a pessoa pode trocar
no ateliê) ou um "#rrggbb" fixo. A luz vem de cima e da frente, como no resto da roupa.
"""
import json, os
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
AT, CO = os.path.join(RAIZ, "noir/pecas/atelie"), os.path.join(RAIZ, "noir/pecas/corpo")
LUZ = 250  # transparência que o motor lê como pixel aceso

def hexa(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def lum(c): return c[..., 0] * .3 + c[..., 1] * .59 + c[..., 2] * .11
def ruido(x, y, n):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + n * 37.719) * 43758.5453
    return v - np.floor(v)
def tom(f, c):
    """mesma conta do ateliê: f = claro ou escuro em volta de 1, c = cor"""
    f = np.asarray(f, float)[..., None]
    return np.where(f <= 1, c * np.power(np.maximum(f, 0), .9), c + (255 - c) * np.minimum(.62, (f - 1) * .34))
def rampa(c):
    p = 14 if c.max() < 60 else 0
    return np.array([np.clip((c + p) * k + np.array(s), 0, 255) for k, s in zip([.3, .52, .76, 1, 1.24], [[4, 4, 9], [3, 2, 5], [0, 0, 0], [0, 0, 0], [14, 11, 6]])])
def curva(a, b, c, k=14):
    t = np.linspace(0, 1, k + 1)[:, None]; a, b, c = map(np.array, (a, b, c))
    return ((1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c).tolist()

class F:
    def __init__(s, w, h, cores):
        s.w, s.h, s.cores, s.n = w, h, cores, 0
        s.P = np.zeros((h, w, 3)); s.A = np.zeros((h, w), int); s.Z = np.zeros((h, w), int); s.T = np.ones((h, w))
        s.Y, s.X = np.mgrid[0:h, 0:w] + .5
    def cor(s, c): return (hexa(s.cores[c - 1]), c) if isinstance(c, int) else (hexa(c), 0)
    # ---------- máscaras ----------
    def mpol(s, P):
        d = np.zeros((s.h, s.w), bool); j = len(P) - 1
        for i in range(len(P)):
            (x1, y1), (x2, y2) = P[i], P[j]
            if y1 != y2: d ^= ((y1 > s.Y) != (y2 > s.Y)) & (s.X < (x2 - x1) * (s.Y - y1) / (y2 - y1) + x1)
            j = i
        return d
    def melip(s, cx, cy, a, b, g=0, oco=0):
        c, n = np.cos(g), np.sin(g); u = ((s.X - cx) * c + (s.Y - cy) * n); v = ((s.Y - cy) * c - (s.X - cx) * n)
        m = (u / a) ** 2 + (v / b) ** 2 <= 1
        return m & ((u / max(.1, a - oco)) ** 2 + (v / max(.1, b - oco)) ** 2 > 1) if oco else m
    def mcaixa(s, x, y, w, h, q=0):
        u = np.maximum(np.maximum(x + q - s.X, s.X - (x + w - q)), 0); v = np.maximum(np.maximum(y + q - s.Y, s.Y - (y + h - q)), 0)
        return (s.X >= x) & (s.X < x + w) & (s.Y >= y) & (s.Y < y + h) & (u * u + v * v <= q * q + .3)
    def mfio(s, P, e):
        m = np.zeros((s.h, s.w), bool); n = len(P) - 1
        for i in range(n):
            (a, b), (c, d) = P[i], P[i + 1]; k = np.clip(((s.X - a) * (c - a) + (s.Y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 or 1), 0, 1)
            g = e[0] + (e[1] - e[0]) * (i + k) / n if isinstance(e, (list, tuple)) else e
            m |= np.hypot(s.X - a - (c - a) * k, s.Y - b - (d - b) * k) <= g / 2
        return m
    # ---------- volumes ----------
    def forma(s, m, c, l=0, liso=0, dobra=None, fino=0, so=None, vol=1):
        """preenche a máscara com volume: claro em cima e na frente, beirada de baixo e de trás no escuro, pano salpicado"""
        if so is not None: m = m & so
        s.n += 1
        if not m.any(): return m
        base, z = s.cor(c); r = rampa(base); ys, xs = np.nonzero(m)
        cx, cy, w, h = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, max(3, np.ptp(xs) / 2), max(3, np.ptp(ys) / 2)
        x, y = s.X - .5, s.Y - .5
        v = .56 + l + vol * (.15 * (x - cx) / w - .19 * (y - cy) / h) + (ruido(x, y, s.n) - .5) * (.05 if liso else .15) + (0 if liso else (ruido(x // 2, y // 3, s.n + 9) - .5) * .16)
        if dobra is not None: v = v + .13 * np.sin(dobra(x, y))
        if not fino:
            p = np.pad(m, 1); cima, baixo, tras, frente = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
            v = v + np.where(~baixo | ~tras, -.26, np.where(~cima, .16, np.where(~frente, -.08, 0)))
        s.P[m] = r[np.clip((v * 5).astype(int), 0, 4)][m]; s.A[m] = 255; s.Z[m] = z; s.T[m] = np.clip(v / .62, .3, 1.7)[m]
        return m
    def pol(s, P, c, **o): return s.forma(s.mpol(P), c, **o)
    def elip(s, cx, cy, a, b, c, g=0, oco=0, **o): return s.forma(s.melip(cx, cy, a, b, g, oco), c, **o)
    def caixa(s, x, y, w, h, c, q=0, **o): return s.forma(s.mcaixa(x, y, w, h, q), c, **o)
    def fio(s, P, e, c, **o): return s.forma(s.mfio(P, e), c, **o)
    def pt(s, x, y, c, l=1.):
        x, y = int(x), int(y)
        if 0 <= x < s.w and 0 <= y < s.h: b, z = s.cor(c); s.P[y, x] = tom(l, b); s.A[y, x] = 255; s.Z[y, x] = z
    # ---------- pintura por cima do pano, mantendo as dobras ----------
    def pinta(s, m, c, f=1.):
        m = m & (s.A > 0); b, z = s.cor(c); s.P[m] = tom(s.T * f, b)[m]; s.Z[m] = z; return m
    def escurece(s, m, k=.7): m = m & (s.A > 0); s.P[m] *= k; s.T[m] *= k
    def acende(s, m, h, fora=0):
        """pixel de luz: cor pura, sem sombra, ilumina o cenário"""
        if not fora: m = m & (s.A > 0)
        s.P[m] = hexa(h); s.A[m] = LUZ; s.Z[m] = 0
    def apaga(s, m): s.A[m] = 0; s.Z[m] = 0; s.P[m] = 0
    def borda(s, m=None):
        """pixels da beirada do desenho"""
        a = (s.A > 0) if m is None else m; p = np.pad(a, 1); return a & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])
    def contorno(s, k=.45, m=None): b = s.borda(m); s.P[b & (s.A != LUZ)] *= k + .2
    @property
    def m(s): return s.A > 0
    def junta(s, o):
        m = o.A > 0; s.P[m] = o.P[m]; s.A[m] = o.A[m]; s.Z[m] = o.Z[m]; s.T[m] = o.T[m]
    def rgba(s): return np.dstack([np.clip(np.rint(s.P), 0, 255), s.A]).astype(np.uint8)
    def medias(s):
        """cor média de cada zona, que é a referência da troca de cor no ateliê"""
        return [[int(round(v)) for v in s.P[s.Z == i + 1].mean(0)] if (s.Z == i + 1).any() else None for i in range(len(s.cores))]

# ---------- moldes: as dobras de tecido que o Diego desenhou servem de base para o corte novo ----------
class Molde:
    def __init__(s):
        s.j = json.load(open(os.path.join(CO, "atlas.json"))); s.im = np.array(Image.open(os.path.join(CO, "atlas.png")).convert("RGBA"), float)
        s.zo = np.array(Image.open(os.path.join(CO, "zonas.png")).convert("RGB"), int)[..., 0]; s.cx = s.j["cx"]
    def recorte(s, art, p):
        c = s.j["itens"][art]["p"][p]; x, y, w, h = c[:4]; return s.im[y:y + h, x:x + w], np.rint(s.zo[y:y + h, x:x + w] / 25).astype(int)
    def folha(s, p, cores): w, h = s.cx[p][:2]; return F(w, h, cores)
    def corte(s, art, p, cores, zonas=None, nitido=1.):
        """peça vestida com o pano de `art`; zonas = {zona original: cor nova}. Zona sem par usa a cor 1"""
        a, z = s.recorte(art, p); f = s.folha(p, cores); m = a[..., 3] > 0; l = lum(a[..., :3])
        for k in np.unique(z[m]):
            q = m & (z == k); r = max(6., l[q].mean()); f.T[q] = np.clip((l[q] / r) ** nitido, .2, 2.4)
        f.A[m] = 255
        for k in np.unique(z[m]): f.pinta(m & (z == k), (zonas or {}).get(int(k), 1))
        return f
    def corpo(s, p): return s.recorte("corpo-normal", p)[0][..., 3] > 0

MOLDE = Molde()
PECAS = []  # (lugar, id, nome, raridade, cores, nomes das cores, partes, soltos)

class Peca:
    """o que cada função de desenho recebe"""
    def __init__(s, lugar, cores): s.lugar, s.cores, s.p, s.soltos = lugar, cores, {}, []
    def corte(s, art, p, zonas=None, nitido=1.): f = MOLDE.corte(art, p, s.cores, zonas, nitido); s.p[p] = f; return f
    def folha(s, p): f = MOLDE.folha(p, s.cores) if p != "chapeu" else F(70, 74, s.cores); s.p[p] = f; return f
    def solto(s, em, fis, w=120, h=178, apos=None, atras=0, pivo=None):
        """pedaço que balança (noir/balanco.js). Folha de 120 x 178 com o corpo parado: pescoço em (56, 52), cintura em (56, 82), joelho em (56, 127), chão em y 171"""
        f = F(w, h, s.cores); s.soltos.append(dict(f=f, em=em, fis=fis, apos=apos, atras=atras, pivo=pivo)); return f

def peca(lugar, id, nome, rar, cores, partes):
    def d(fn):
        q = Peca(lugar, cores.split()); r = fn(q); PECAS.append(dict(lugar=lugar, id="nv-" + id, nome=nome, rar=rar, cores=q.cores, nomes=partes.split(","), q=q)); return r or fn
    return d
