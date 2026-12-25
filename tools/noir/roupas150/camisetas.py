"""30 camisetas. Tronco na folha de 48 x 50 (costas em x 10, frente em x 33, gola em y 10, barra em y 44) e braço na de 30 x 42."""
import numpy as np
from base import peca, curva, ruido, MOLDE

COMUM, ROXA, LEND = 0, 2, 4
T = "camiseta"
def base(q, art="cima-camiseta", partes=("peito", "braco"), z=None, nitido=1.): return [q.corte(art, p, z, nitido) for p in partes]
def gola(f, c, e=2.2, v=0):
    P = [[16.4, 10.6], [21, 13 + v * .4], [26, 12 + v], [28, 11]]; f.pinta(f.mfio(P, e), c); return P
def barra_manga(b, c, y=21, h=3): b.pinta((b.Y > y) & (b.Y < y + h), c)
def abre(f, c="#1a1418", x=30):
    """frente abotoada: a linha da abertura acompanha o peito"""
    m = f.mfio([[27, 12], [x, 20], [x + .6, 32], [x + .4, 44]], 1); f.pinta(m, c, .9); return m
def botoes(f, c, ys, x=29): [f.pt(x + (y > 18), y, c, 1.15) for y in ys]
def estrela(f, x, y, r, c, n=5):
    P = [[x + np.sin(i * np.pi / n) * (r if i % 2 == 0 else r * .45), y - np.cos(i * np.pi / n) * (r if i % 2 == 0 else r * .45)] for i in range(2 * n)]; f.pinta(f.mpol(P), c)

# ---------- comuns ----------
@peca(T, "gola-v", "Camiseta gola V", COMUM, "#5f7f93 #e8e0cc", "Malha,Gola")
def _(q):
    f, b = base(q); f.apaga(f.mpol([[21, 8], [29, 8], [30, 14], [28.4, 20], [24.6, 13]])); f.pinta(f.mfio([[17, 10.4], [24, 13.4], [28.4, 20.4], [30.6, 14]], 1.7), 2); barra_manga(b, 2, 22, 3); f.pinta(f.Y > 42.4, 2, .9)

@peca(T, "henley", "Camiseta de botão", COMUM, "#8a5a3c #e6d8bc #2c1e18", "Malha,Peitilho,Botão")
def _(q):
    f, b = base(q); f.pinta(f.mpol([[24, 11], [28.4, 11], [31.4, 24], [27.4, 25]]), 2); gola(f, 2); botoes(f, 3, [15, 18.4, 22], 28); f.fio([[27.4, 25], [31.4, 24]], .8, 1, l=-.3, fino=1, so=f.m)
    m = b.m.copy(); f.pinta(f.mfio([[14, 12], [12, 22], [13, 30]], 1), 2, .7); b.pinta(b.mfio([[8, 13], [13, 7], [20, 9]], 1), 2, .8); barra_manga(b, 1, 21, 3); b.escurece((b.Y > 20) & (b.Y < 21), .6)

@peca(T, "cropped", "Camiseta cortada", COMUM, "#d86a8a #f4ecdc", "Malha,Estampa")
def _(q):
    f, b = base(q); f.apaga(f.Y > 29 + np.sin(f.X * 1.7) * .9); gola(f, 1); f.escurece(f.Y > 27.6 + np.sin(f.X * 1.7) * .9, .72); f.pinta(f.melip(26.5, 20, 4.6, 4, 0, 1.3), 2); f.pinta(f.mfio([[22.6, 23], [30, 17.4]], 1.2), 2); b.apaga(b.Y > 16 + np.sin(b.X * 2) * .8)

@peca(T, "oversized", "Camisetão largado", COMUM, "#c9c0ae #22242c", "Malha,Estampa")
def _(q):
    f, b = base(q); m = f.m.copy(); g = q.solto("bacia", "pano", apos="bacia", pivo=(56, 80)); t = lambda y: 1.6 * np.sin(y)
    g.pol([[42, 80], [68.4, 80], [70, 93], [66, 95.4], [56, 94.6], [45, 95.4], [41, 92]], 1, dobra=lambda x, y: x * .8 - y * .35, vol=.6); g.fio([[42, 93], [56, 93], [69, 93]], .9, 1, l=-.22, fino=1)
    f.pinta(f.mcaixa(19, 20, 13, 12) & ~f.mcaixa(20.4, 21.4, 10.4, 9.2), 2); f.pinta(f.mfio([[22, 28.6], [24.4, 23.4], [26.8, 27], [29, 23.4]], 1.3), 2); gola(f, 1, 2.6)
    c = q.corte("cima-longa", "braco"); c.apaga(c.Y > 33); c.escurece((c.Y > 30.4) & (c.Y < 31.4), .7)

@peca(T, "cavada", "Regata cavada", COMUM, "#2f3340 #e8b830", "Malha,Viés")
def _(q):
    f, = base(q, "cima-regata", ("peito",)); m = f.mpol([[9, 8], [18.4, 8], [19.6, 14], [18, 26], [14, 32], [9, 30]]) | f.mpol([[21.6, 6], [34, 6], [34, 16], [29, 20], [25, 19], [22.6, 13]]); f.apaga(m); f.pinta(f.borda() & (f.Y < 33), 2); f.pinta(f.Y > 42.5, 2); f.pinta(f.mpol([[23, 27], [30, 26], [30, 28.6], [26, 29], [26, 34.6], [23.4, 35]]), 2)

@peca(T, "rugby", "Camisa de rúgbi", COMUM, "#1f5a44 #e0b23a #efe9da", "Listra 1,Listra 2,Gola")
def _(q):
    f, b, a = base(q, "cima-longa", ("peito", "braco", "ante"))
    f.pinta(np.floor((f.Y - 9) / 6) % 2 == 1, 2); b.pinta(np.floor((b.Y - 5) / 6) % 2 == 1, 2); a.pinta(np.floor((a.Y - 1) / 6) % 2 == 1, 2); a.pinta(a.Y > 30, 3)
    f.pol([[15, 10], [20, 7.4], [28, 10], [30, 15], [25, 14]], 3, liso=1); f.pinta(f.mpol([[26, 13], [29.4, 13], [31, 22], [28, 22]]), 3)

@peca(T, "beisebol", "Camisa de beisebol", COMUM, "#e6e0d0 #b02a30 #2a3658", "Pano,Vivo,Risca")
def _(q):
    f, b = base(q); f.pinta(np.floor(f.X - f.Y * .04) % 4 == 0, 3, 1.1); b.pinta(np.floor(b.X) % 4 == 0, 3, 1.1); abre(f); f.pinta(f.mfio([[17, 11], [24, 13.4], [28.6, 20], [29, 43]], 1.3), 2); botoes(f, 2, [24, 30, 36, 42], 30); barra_manga(b, 2, 21.4, 2.6)
    f.pinta(f.mfio([[16, 27], [18, 23], [21, 27], [23, 22], [26, 26]], 1.8), 2)

@peca(T, "ska", "Camiseta quadriculada", COMUM, "#e8e4d8 #17171b #c22a2e", "Claro,Escuro,Gola")
def _(q):
    f, b = base(q)
    for g in (f, b): g.pinta((np.floor(g.X / 4) + np.floor(g.Y / 4)) % 2 == 0, 2)
    gola(f, 3, 2.6); barra_manga(b, 3, 22, 2.4)

@peca(T, "respingo", "Camiseta de pintor", COMUM, "#ded8c8 #e0452e #2a78c0 #f0b828 #3a9a5a", "Malha,Tinta 1,Tinta 2,Tinta 3,Tinta 4")
def _(q):
    f, b = base(q); r = np.random.RandomState(7)
    for i in range(20):
        x, y, s = r.uniform(12, 33), r.uniform(13, 42), r.uniform(.8, 2.7); c = 2 + i % 4; f.pinta(f.melip(x, y, s, s * .85), c); s > 1.6 and f.pinta(f.mfio([[x, y], [x + .2, y + s * 2.6]], 1), c)
    for i in range(7): b.pinta(b.melip(r.uniform(9, 20), r.uniform(8, 22), r.uniform(.8, 2), 1.4), 2 + i % 4)
    f.escurece(gola(f, 1) and f.mfio([[16.4, 11.6], [21, 14], [26, 13]], .9), .8)

@peca(T, "farrapo", "Camiseta em farrapos", COMUM, "#6b6458 #3a342c", "Malha,Sujeira")
def _(q):
    f, b = base(q); f.pinta((ruido(f.X // 3, f.Y // 2, 5) > .72), 2); f.apaga(f.Y > 40 - 4 * np.abs(np.sin(f.X * .62)) - 2 * np.abs(np.sin(f.X * 1.9)))
    for P in ([[16, 30], [23, 27], [22, 30], [17, 33]], [[24, 18], [31, 16], [30, 19], [26, 21]], [[27, 32], [32, 30], [32, 33]], [[13, 20], [17, 19], [14, 23]]): f.apaga(f.mpol(P)); f.pinta(f.mpol([[x, y + 1.3] for x, y in P]), 2, .7)
    b.apaga((b.Y > 15 + 5 * np.abs(np.sin(b.X * .8))) | b.mpol([[11, 11], [17, 9], [15, 13]])); b.pinta(ruido(b.X // 3, b.Y // 2, 6) > .75, 2)

# ---------- roxas ----------
@peca(T, "tie-dye", "Camiseta tie-dye", ROXA, "#e8402e #f2b52a #2f9a5a #2a6ad0 #8a3ab8", "Cor 1,Cor 2,Cor 3,Cor 4,Cor 5")
def _(q):
    f, b = base(q)
    for g, cx, cy in ((f, 24, 25), (b, 15, 14)):
        r, a = np.hypot(g.X - cx, g.Y - cy), np.arctan2(g.Y - cy, g.X - cx); k = np.floor((a / 6.283 * 5 + r * .17 + ruido(g.X, g.Y, 3) * .28) % 5)
        for i in range(5): g.pinta(k == i, i + 1, 1 + .16 * np.sin(r * 1.5))

@peca(T, "degrade", "Camiseta degradê", ROXA, "#f0a03a #d8486a #5a2a8a #f4e6d0", "Topo,Meio,Barra,Sol")
def _(q):
    f, b = base(q)
    for g, y0, h in ((f, 9, 35), (b, 5, 19)):
        v = (g.Y - y0) / h + (ruido(g.X, g.Y, 2) - .5) * .17; g.pinta(v > .36, 2); g.pinta(v > .68, 3); g.pinta((np.abs(v - .36) < .02) | (np.abs(v - .68) < .02), 1, .9)
    m = f.melip(26, 24, 5.4, 5.4); f.pinta(m & ((f.Y < 24) | (np.floor(f.Y) % 2 == 0)), 4)

@peca(T, "goleiro", "Camisa de goleiro", ROXA, "#e8d42a #17181e #2a9a8a", "Camisa,Zigue-zague,Detalhe")
def _(q):
    f, b, a = base(q, "cima-longa", ("peito", "braco", "ante"))
    for i, y in enumerate((19, 25, 31)): f.pinta(np.abs(f.Y - y - np.abs((f.X + i * 3) % 8 - 4) * 1.1 + 2) < 1.5, 2 if i != 1 else 3)
    b.pinta(np.abs(b.Y - 14 - np.abs(b.X % 8 - 4)) < 1.4, 2); b.caixa(8, 28, 13, 9, 2, q=2, so=b.m); b.escurece((np.floor(b.Y) % 3 == 0) & (b.Y > 28), .7); a.caixa(8, 3, 11, 9, 2, q=2, so=a.m); a.pinta(a.Y > 30, 2); gola(f, 2, 3); f.pinta(f.mpol([[17, 34], [20.4, 34], [20.4, 42], [17, 42]]) | f.mpol([[15, 36], [17, 34], [17, 37]]), 2)

@peca(T, "pedal", "Camisa de ciclista", ROXA, "#1c9ab0 #f0ece0 #e8482a #14161c", "Camisa,Faixa,Bolso,Zíper")
def _(q):
    f, b = base(q); f.pinta(f.mpol([[9, 24], [34, 15], [34, 22], [9, 31]]), 2); f.pinta(f.mpol([[9, 27], [34, 18.4], [34, 20], [9, 28.6]]), 3); f.fio([[28, 11], [31.6, 20], [32, 43]], 1, 4, fino=1); f.fio([[16, 9.6], [22, 11.4], [28, 10.4]], 2.8, 4, l=.05); f.pol([[9.6, 33], [19, 34], [19, 43.6], [11, 43.4]], 3, l=-.06, so=f.m); f.fio([[14.4, 34], [14.6, 43]], .8, 3, l=-.3, fino=1); f.pol([[12, 30], [14, 30], [14, 34], [12, 34]], "#e0f4ff", liso=1); barra_manga(b, 4, 21, 3); b.pinta(np.abs(b.Y - 15) < 1.4, 2)

@peca(T, "boliche", "Camisa de boliche", ROXA, "#1b1c22 #d84a3a #f0e4c8", "Camisa,Painel,Vivo")
def _(q):
    f, b = base(q); f.pinta(f.mpol([[21, 10], [29, 10], [29.6, 44], [21.6, 44]]), 2); f.pinta(f.mfio([[21, 12], [21.4, 44]], 1), 3); f.pinta(f.mfio([[29, 14], [29.6, 44]], 1), 3); f.pol([[15, 11], [19, 8], [25, 12], [28, 17], [22, 16]], 3, liso=1); botoes(f, 3, [22, 28, 34, 40], 31); f.pinta(f.melip(25.4, 26, 2.4, 2.4), 1); f.pt(26, 25, 3); f.pt(24.6, 25.4, 3); barra_manga(b, 2, 20, 4); b.pinta(np.abs(b.Y - 20) < .7, 3)

@peca(T, "mata", "Camisa da mata", ROXA, "#143a34 #3f9a5a #e8622e #f2c84a", "Fundo,Folha,Flor,Miolo")
def _(q):
    f, b = base(q); r = np.random.RandomState(3)
    def folha(g, x, y, a, s):
        d = np.array([np.cos(a), np.sin(a)]); n = np.array([-d[1], d[0]]); p = np.array([x, y]); g.pinta(g.mpol([p, p + d * s * .5 + n * s * .26, p + d * s, p + d * s * .5 - n * s * .26]), 2, 1.05); g.pinta(g.mfio([p, p + d * s * .9], .7), 1, 1.3)
    for g, n, X, Y in ((f, 17, (9, 34), (10, 44)), (b, 8, (7, 21), (5, 23))):
        for i in range(n): folha(g, r.uniform(*X), r.uniform(*Y), r.uniform(0, 6.3), r.uniform(6, 9))
    for g, L in ((f, [(17, 19), (28, 26), (18, 34), (30, 39)]), (b, [(14, 13)])):
        for x, y in L: [g.pinta(g.melip(x + np.cos(k) * 2, y + np.sin(k) * 2, 1.5, 1.5), 3) for k in np.arange(0, 6.2, 1.257)]; g.pinta(g.melip(x, y, 1, 1), 4)
    f.pol([[15, 11], [19, 8.4], [25, 12], [28, 17], [22, 16]], 1, l=.12); abre(f, 1); barra_manga(b, 1, 22.4, 2)

@peca(T, "guayabera", "Guayabera do coroa", ROXA, "#d9e2d2 #8fa89a #5a4a38", "Pano,Prega,Botão")
def _(q):
    f, b = base(q); 
    for x in (15, 17, 24.4, 26.4): f.pinta(f.mfio([[x, 12], [x + .4, 44]], .9), 2)
    f.pol([[14, 10.4], [19, 7.8], [25, 11.6], [28, 17], [21.6, 16]], 1, l=.1, liso=1); abre(f, 2); botoes(f, 3, [20, 26, 32, 38], 30)
    for y in (21, 33): f.caixa(18, y, 6.4, 7.4, 1, q=1, l=.08, so=f.m); f.pinta(f.mfio([[18, y + 1.6], [24.4, y + 1.6]], .9), 2); f.pt(21, y + 2.6, 3)
    barra_manga(b, 2, 20.4, 1); b.pinta(b.mfio([[14, 6], [14.6, 20]], .9), 2)

@peca(T, "flanela", "Flanela xadrez", ROXA, "#8e2420 #1c1a20 #e0b04a", "Fundo,Faixa,Fio")
def _(q):
    f, b, a = base(q, "cima-social", ("peito", "braco", "ante"))
    for g, s in ((f, 0), (b, 3), (a, 1)):
        u, v = np.floor(g.X + s) % 9, np.floor(g.Y + s) % 9; g.pinta((u < 4) & (v < 4), 2, .95); m = ((u < 4) ^ (v < 4)) & ((np.floor(g.X) + np.floor(g.Y)) % 2 == 0); g.pinta(m, 2, 1.1); g.pinta((u == 6) | (v == 6), 3, .9)
    botoes(f, 3, [20, 27, 34, 41], 30); a.pinta(a.Y > 31, 2)

@peca(T, "losango", "Camisa de losangos", ROXA, "#33506e #c6a24a #8e2f3a #ece4d0", "Fundo,Losango 1,Losango 2,Risco")
def _(q):
    f, b = base(q, "cima-polo"); f.pinta(gola(f, 4, 3) and f.Y > 42.6, 4); barra_manga(b, 4, 21.6, 3)
    for g, ox in ((f, 21.5), (b, 14)):
        u, v = (g.X - ox) / 9, (g.Y - 7) / 14; d = np.abs((u + .5) % 1 - .5) + np.abs((v + .5) % 1 - .5); k = (np.floor(u + .5) + np.floor(v + .5)) % 2; pano = g.Z == 1
        g.pinta(pano & (d < .42) & (k == 0), 2); g.pinta(pano & (d < .42) & (k == 1), 3); e = np.minimum(np.abs((u + v) % 1 - .5), np.abs((u - v) % 1 - .5)); g.pinta(pano & (np.abs(d - .5) > .3) & (e > .46), 4)

@peca(T, "arpoador", "Pôr do sol no Arpoador", ROXA, "#23254a #f0862e #f4cf4a #121320", "Malha,Sol,Clarão,Morro")
def _(q):
    f, b = base(q); m = f.mcaixa(14, 17, 19, 19, 2); f.pinta(m, 2); f.pinta(m & (f.Y < 22), "#c0405a"); f.pinta(m & f.melip(24, 27, 5, 5), 3); f.pinta(m & (f.Y > 29), "#2a5a8a"); f.pinta(m & (f.Y > 29) & (np.floor(f.Y) % 2 == 0) & (np.abs(f.X - 24) < 6 - (f.Y - 29) * .5), 3)
    f.pinta(m & f.mpol([[13, 30], [13, 25], [16, 22], [19, 26], [21, 27.6], [22, 30]]), 4); f.pinta(m & f.mpol([[27, 30], [29, 26], [31, 21.6], [33, 21], [34, 30]]), 4); f.pt(20, 20, 4); f.pt(21, 21, 4); f.pt(22, 20, 4); barra_manga(b, 2, 21, 3); gola(f, 2)

# ---------- lendárias ----------
@peca(T, "caveira-viva", "Caveira que encara", LEND, "#16161b #e6dfca #6a1018", "Malha,Osso,Rachadura")
def _(q):
    f, b = base(q); f.pinta(f.melip(23.6, 23, 8.4, 8), 2); f.pinta(f.mcaixa(18.4, 27, 11.6, 8, 1.5), 2); f.pinta(f.mpol([[21, 14], [23, 19], [21.4, 20], [23, 24]]) | f.mfio([[24, 15], [22.4, 18.4], [25, 21]], .9), 3)
    for x in (20.4, 27.4): f.pinta(f.melip(x, 24.6, 2.7, 2.6), 1); f.acende(f.melip(x + .3, 24.8, 1.3, 1.3), "#ff3a1c")
    f.pinta(f.mpol([[23.8, 26.4], [25.4, 29.4], [22.4, 29.4]]), 1)
    for x in range(19, 31, 2): f.pinta(f.mcaixa(x, 31, 1, 4), 1)
    f.pinta(f.mfio([[18.6, 31], [30, 31]], .8), 1); b.pinta(b.mfio([[9, 20], [19, 14]], 2.2), 2); b.pinta(b.mfio([[9, 14], [19, 20]], 2.2), 2)

@peca(T, "labareda", "Camisa em labareda", LEND, "#17161c #c0281c #f08a22 #ffd84a", "Malha,Fogo,Brasa,Clarão")
def _(q):
    f, b = base(q)
    def fogo(g, y0, k, c, s, viva=0): 
        m = g.Y > y0 - k * np.abs(np.sin(g.X * .42 + s)) ** 1.6 - k * .5 * np.abs(np.sin(g.X * .9 + s * 2)); g.acende(m & g.m, viva) if viva else g.pinta(m, c)
    fogo(f, 38, 17, 2, .4); fogo(f, 41, 13, 3, 1.1); fogo(f, 44, 10, 4, .7); fogo(f, 47, 9, 4, .5, "#fff0a0"); fogo(b, 20, 9, 2, .4); fogo(b, 23, 7, 3, 1.2); fogo(b, 25, 5, 4, .7)

@peca(T, "raio", "Camisa do trovão", LEND, "#1d2350 #4a6ae0 #fff2a0", "Malha,Nuvem,Raio")
def _(q):
    f, b = base(q); f.pinta(f.melip(17, 14, 7, 4) | f.melip(26, 13, 8, 4.4) | f.melip(31, 17, 5, 3), 2); P = [[27, 15], [18, 27], [23.4, 27], [17, 42], [31, 23.6], [25.4, 23.6], [31, 15]]; f.pinta(f.mpol([[x + (1 if x > 23 else -1), y] for x, y in P]), 2); f.acende(f.mpol(P), "#ffe45a"); f.acende(f.mfio([[27.6, 16], [21.6, 25.6], [26, 25.4], [20.4, 36]], 1.1), "#fffbe0")
    b.pinta(b.melip(14, 8, 9, 4.6), 2); b.acende(b.mpol([[16, 9], [11, 16], [14, 16], [12, 23], [19, 14], [15.6, 14], [18, 9]]), "#ffe45a")

@peca(T, "circuito", "Segunda pele de circuito", LEND, "#14161d #2b303c #7a828e", "Malha,Placa,Costura")
def _(q):
    f, b, a = base(q, "cima-longa", ("peito", "braco", "ante"), nitido=.8)
    for P in ([[20, 14], [30, 14], [32.6, 21], [30, 25], [22, 25], [18, 20]], [[21, 27], [31.6, 27], [31, 33], [22.6, 33]], [[23, 35], [31.6, 35], [31.6, 42], [24.6, 42]], [[11, 17], [16, 14], [17, 24], [12, 26]]): f.pol(P, 2, liso=1, l=.05, so=f.m)
    f.fio([[14, 28], [18, 34], [19, 43]], 1, 3, fino=1, so=f.m); L = "#38f0e0"
    f.acende(f.mfio([[24.6, 13], [25.6, 19.6], [28.6, 22], [28.4, 28], [25, 32], [25, 38]], 1), L); f.acende(f.melip(25.6, 19.6, 2, 2, 0, 1), L); f.acende(f.mfio([[13, 30], [16, 36], [16, 43]], 1), L); f.pt(25.6, 19.6, "#e0fffb")
    b.pol([[9, 9], [19, 8], [20, 19], [9, 20]], 2, liso=1, l=.06, so=b.m); b.acende(b.mfio([[14, 9], [14, 18], [16.4, 22], [16, 36]], 1), L); a.acende(a.mfio([[12, 5], [12.6, 20], [14, 24], [13.6, 33]], 1), L)

@peca(T, "calcadao", "Calçadão de Copacabana", LEND, "#ece6d6 #15151a #d8a832", "Pedra clara,Pedra escura,Vivo")
def _(q):
    f, b = base(q)
    for g, s in ((f, 0), (b, 2)): v = (g.X - 5 + 3.1 * np.sin((g.Y + s) * .46)) / 4.6; g.pinta(np.floor(v) % 2 == 0, 2, 1.05); g.escurece((ruido(g.X // 2, g.Y // 2, 4) > .8), .86)
    gola(f, 3, 2.8); barra_manga(b, 3, 22, 2.6); f.pinta(f.Y > 42.4, 3)

@peca(T, "azulejo", "Escadaria de azulejo", LEND, "#e8b42c #c02a28 #1f7a4a #2a5ab0 #f0ebdc", "Amarelo,Vermelho,Verde,Azul,Rejunte")
def _(q):
    f, b = base(q)
    for g, s in ((f, 1), (b, 5)):
        i, j = np.floor(g.X / 6), np.floor(g.Y / 6); u, v = np.floor(g.X) % 6, np.floor(g.Y) % 6; k = np.floor(ruido(i, j, s) * 4); d = np.abs(u - 3) + np.abs(v - 3); t = ruido(i, j, s + 3)
        for c in range(4): g.pinta(k == c, c + 1)
        g.pinta((d < 2) & (t > .3), 5); g.pinta((d == 0) & (t > .3), 2); g.pinta((t <= .3) & (u == v), 5); g.pinta((u == 0) | (v == 0), 5, .72)

@peca(T, "maos", "Marcas da horda", LEND, "#dcd6c8 #8c1418 #4a0a10", "Malha,Sangue,Escorrido")
def _(q):
    f, b = base(q)
    def mao(g, x, y, s, e):
        g.pinta(g.melip(x, y, 3 * s, 3.2 * s), 2)
        for i in range(4): px = x + (i - 1.5) * 1.7 * s; g.pinta(g.mfio([[px, y - 2 * s], [px + (i - 1.5) * .7 * s, y - (6.6 - abs(i - 1.6) * .8) * s]], 1.2), 2)
        g.pinta(g.mfio([[x + e * 2.6 * s, y + s], [x + e * 5 * s, y - 1.6 * s]], 1.3), 2)
        for d, l in ((-1.5, 6), (.4, 9), (1.8, 5)): g.pinta(g.mfio([[x + d, y + 2 * s], [x + d + .2, y + (2 + l) * s]], .9), 3)
        g.pinta(g.melip(x + .3, y + .4, 1.1 * s, 1.1 * s), 1, .8)
    mao(f, 17, 24, 1.05, -1); mao(f, 27.6, 31, 1.1, 1); mao(b, 14, 16, .9, 1); f.pinta((ruido(f.X, f.Y, 9) > .95), 2); f.pinta(f.mpol([[9, 45], [34, 45], [34, 42], [27, 43.4], [20, 40.6], [13, 43]]), 3)

@peca(T, "escama", "Couraça de escamas", LEND, "#1f7a5a #0e3a32 #d8b04a", "Escama,Sombra,Ouro")
def _(q):
    f, b = base(q)
    for g in (f, b):
        j = np.floor(g.Y / 3); u = (g.X + (j % 2) * 2) % 4 - 2; v = g.Y % 3; g.pinta(g.m, 1, .8 + .5 * ruido(np.floor((g.X + (j % 2) * 2) / 4), j, 2)); g.pinta((np.abs(u) * .75 + v > 3.1), 2); g.pinta((v < 1) & (np.abs(u) < 1), 1, 1.45)
    f.fio([[15, 11.6], [21, 13], [27, 12.6]], 3, 3, liso=1); f.fio([[11, 43], [33, 43]], 2.4, 3, liso=1, so=f.m); f.pol([[23, 17], [30, 17], [31, 22], [27, 27], [23, 22]], 3, liso=1); f.acende(f.mpol([[25.4, 18.6], [28.8, 18.6], [28.6, 21.6], [27, 24], [25.4, 21.6]]), "#5affa8"); b.fio([[7, 22.4], [21, 22.4]], 2.4, 3, liso=1, so=b.m)

@peca(T, "bicheiro", "Camisa do bicheiro", LEND, "#f0e8d6 #7a1420 #d8a832 #17151a", "Seda,Suspensório,Ouro,Gravata")
def _(q):
    f, b, a = base(q, "cima-social", ("peito", "braco", "ante")); f.pinta(f.mfio([[15, 11], [18, 24], [18.6, 44]], 2.8), 2); f.pinta(f.mfio([[15, 11], [18, 24], [18.6, 44]], .8), 3); f.pinta(f.mfio([[23, 12], [25, 26], [25.4, 44]], 2.4), 2)
    for x, y in ((18.6, 38), (25.4, 38)): f.caixa(x - 1.8, y, 3.6, 3.6, 3, liso=1, l=.1)
    f.pol([[27, 13], [30.4, 13], [31, 16], [33, 30], [30.6, 35], [28.6, 30], [28.6, 16]], 4, liso=1); f.pinta(f.mpol([[28, 20], [33, 23], [33, 25], [28, 22]]) | f.mpol([[28, 26], [33, 29], [33, 30.6], [28, 28]]), 3); f.caixa(28, 23.6, 5, 1.2, 3, liso=1, l=.2)
    b.fio([[7, 24], [21, 25.4]], 2, 2, liso=1, so=b.m); b.pt(15, 24, 3, 1.3); a.fio([[7, 30], [19, 30]], 1, 3, so=a.m, fino=1); a.pt(13, 32, 3, 1.5)

@peca(T, "raio-x", "Camisa raio X", LEND, "#101624 #1c2a44", "Chapa,Sombra")
def _(q):
    f, b, a = base(q, "cima-longa", ("peito", "braco", "ante"), nitido=.7); O, C = "#8fe8ff", "#e8fbff"; f.pinta(f.melip(23, 25, 11, 14), 2); f.acende(f.mfio([[17, 12], [15.4, 22], [15.6, 33], [18, 43]], 1.8), O)
    for i, y in enumerate((16, 20, 24, 28)): f.acende(f.mfio(curva([15.6, y - 1], [24, y - 3], [31 - i * .7, y + 3]), 1.1), O)
    f.acende(f.mfio([[30, 17], [30.4, 29]], 1), C); f.acende(f.mfio(curva([17, 38], [24, 34], [30, 40]), 1.8), O); f.acende(f.mfio([[17, 13], [24, 13.4], [29, 15]], 1), C); f.acende(f.melip(26, 24, 2, 2.2), "#ff5a6a"); b.acende(b.mfio([[14.6, 8], [14.6, 36]], 2), O); b.acende(b.melip(14.6, 7.6, 2.4, 2.2), C); b.acende(b.melip(14.6, 36.6, 2, 1.6), C); a.acende(a.mfio([[12.4, 6], [12, 32]], 1.2), O); a.acende(a.mfio([[15, 6], [15, 32]], 1), O)
