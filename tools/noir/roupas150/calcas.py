"""30 calças. Quadril (42 x 34, x 9 a 32, y 5 a 27), coxa (36 x 52, x 9 a 28, y 4 a 46), canela (32 x 46, x 7 a 20, y 4 a 41)."""
import numpy as np
from base import peca, curva, ruido

COMUM, ROXA, LEND = 0, 2, 4
C = "calca"; TRES = ("bacia", "coxa", "canela")
def base(q, art="baixo-lisa", partes=TRES, z=None, nitido=1.): return [q.corte(art, p, z, nitido) for p in partes]
def linha(g, P, c, e=1., f=1.): g.pinta(g.mfio(P, e), c, f)
def cos(b, c, h=3): b.pinta(b.Y < 7.4 + h, c)
def lado(gs, c, e=2., f=1.):
    """costura ou faixa do lado de fora: passa reta do quadril ao tornozelo"""
    for g, P in zip(gs, ([[20, 7], [20.4, 28]], [[18, 4], [18.6, 25], [18.6, 47]], [[15, 4], [13.6, 20], [13.6, 42]])): linha(g, P, c, e, f)
def largo(t, c, x0, x1, y1=43, **o):
    """perna que abre para baixo do joelho"""
    return t.pol([[9, 5], [20, 5], [20, 14], [x1, y1 - 2], [x1 - 1, y1], [x0 + 1, y1], [x0, y1 - 2], [7, 14]], c, **o)
def rebite(g, x, y, c): g.pt(x, y, c, 1.35); g.pt(x, y + 1, c, .6)

# ---------- comuns ----------
@peca(C, "skinny", "Skinny de zíper", COMUM, "#26272e #b8bcc4", "Jeans,Zíper")
def _(q):
    b, x, k = base(q); cos(b, 1, 2); linha(x, [[12, 14], [22, 19]], 2, 1.2); linha(x, [[13, 30], [24, 27]], 2, 1.2); linha(x, [[22, 19], [22, 22]], 2, 1); linha(k, [[16, 28], [15.6, 42]], 2, 1.2); [k.escurece((np.abs(k.Y - y + k.X * .2) < .6), .6) for y in (31, 34, 37, 40)]; linha(b, [[12, 14], [18, 12]], 2, 1)
@peca(C, "baggy", "Baggy anos 90", COMUM, "#5f7fa8 #d8b070", "Jeans,Costura")
def _(q):
    b, x, k = base(q, "baixo-jogger"); x.junta(x) ; t = q.folha("canela"); t.pol([[6, 4], [23, 4], [25, 24], [25, 40], [22, 43], [6, 43], [3, 40], [4, 22]], 1, dobra=lambda X, Y: Y * .7 + X * .25); linha(t, [[14, 4], [14, 43]], 2, .9); linha(x, [[18, 4], [18, 46]], 2, .9); linha(b, [[11, 13], [18, 10]], 2, .9); cos(b, 1, 2); b.escurece((b.Y > 9.4) & (b.Y < 10.4), .7); x.pinta(x.melip(17, 24, 6, 10), 1, 1.18); t.escurece(t.Y > 41, .7)
@peca(C, "duas-cores", "Meio a meio", COMUM, "#1d1e24 #d8d4c8 #c23028", "Lado de trás,Lado da frente,Costura")
def _(q):
    b, x, k = base(q); b.pinta(b.X > 20.4, 2); x.pinta(x.X > 18.6, 2); k.pinta(k.X > 13.8, 2); lado((b, x, k), 3, 1.2); cos(b, 1, 2)
@peca(C, "pintor", "Calça de pintor", COMUM, "#d8cfb8 #4a78a0 #c85a3a #e0b030", "Lona,Tinta 1,Tinta 2,Tinta 3")
def _(q):
    b, x, k = base(q, "baixo-cargo"); r = np.random.RandomState(4)
    for g, n, X, Y in ((x, 12, (10, 27), (6, 45)), (k, 8, (8, 19), (6, 40)), (b, 4, (10, 31), (10, 26))): [g.pinta(g.melip(r.uniform(*X), r.uniform(*Y), r.uniform(.8, 2.4), r.uniform(.7, 1.8)), int(r.randint(2, 5))) for _ in range(n)]
    s = q.solto("bacia", "mola", pivo=(50, 84)); s.fio([[50, 82], [50, 90]], 1.6, "#7a5a38", liso=1); s.caixa(47.6, 90, 5, 2, "#b8bcc4", liso=1); s.caixa(47.6, 92, 5, 4, 3); linha(x, [[13, 30], [13, 33], [20, 33], [20, 30]], 1, 1, .6)
@peca(C, "risca", "Social risca de giz", COMUM, "#3a3a42 #a8a8b0 #5a3a22", "Lã,Risca,Cinto")
def _(q):
    b, x, k = base(q)
    for g in (b, x, k): g.pinta(np.floor(g.X) % 3 == 1, 2, .8)
    linha(x, [[20, 4], [20, 47]], 1, 1, 1.5); linha(k, [[16, 4], [15.4, 42]], 1, 1, 1.5); cos(b, 3, 2.4); b.pt(29, 8, "#d8c070", 1.3); b.pt(28, 8, "#d8c070", 1.1); k.pinta(k.Y > 38.6, 1, .8)
@peca(C, "pijama", "Calça de pijama", COMUM, "#b83a3a #20304a #e8dcc4", "Xadrez,Faixa,Cordão")
def _(q):
    b, x, k = base(q, "baixo-jogger"); k = q.folha("canela"); k.pol([[7, 4], [21, 4], [21, 24], [20, 42], [5, 42], [4, 22]], 1, dobra=lambda X, Y: Y * .6)
    for g, s in ((b, 0), (x, 3), (k, 5)): u, v = np.floor(g.X + s) % 7, np.floor(g.Y + s) % 7; g.pinta((u < 2) ^ (v < 2), 2, 1.25); g.pinta((u < 2) & (v < 2), 2, .8); g.pinta((u == 5) | (v == 5), 3, .85)
    s = q.solto("bacia", "pendulo", pivo=(64, 80)); s.fio([[63, 80], [62, 89]], 1, 3, fino=1); s.fio([[65, 80], [66, 87]], 1, 3, fino=1); cos(b, 1, 1.4)
@peca(C, "desfiada", "Bermuda desfiada", COMUM, "#7898b8 #e8e4d8", "Jeans,Fiapo")
def _(q):
    b, x = base(q, "baixo-bermuda", ("bacia", "coxa"), z={2: 1}); x.apaga(x.Y > 33); m = (x.Y > 30) & (x.Y < 33 + 2 * ruido(x.X, 1, 1)); x.pinta(m & (np.floor(x.X) % 2 == 0), 2); [x.fio([[i, 32], [i + (i % 3 - 1), 34 + (i * 7 % 4)]], 1, 2, fino=1) for i in range(10, 29, 2)]; x.pinta(x.mcaixa(12, 13, 8, 4), 2, .8); x.pinta(x.mcaixa(12, 14, 8, 1), 1, .6); b.caixa(10, 13, 8, 9, 1, so=b.m, l=.06); linha(b, [[10, 15.6], [18, 15.6]], 2, .9, .8); cos(b, 1, 1.6)
@peca(C, "surfe", "Bermuda de surfe", COMUM, "#18a0a0 #f07a3a #f8ecc8", "Fundo,Flor,Faixa")
def _(q):
    b, x = base(q, "baixo-bermuda", ("bacia", "coxa"), z={2: 1})
    for g, L in ((b, [(13, 14), (25, 20)]), (x, [(14, 14), (24, 23), (13, 32), (25, 39)])):
        for cx, cy in L: [g.pinta(g.melip(cx + 2.4 * np.cos(a), cy + 2.4 * np.sin(a), 1.8, 1.8), 2) for a in np.arange(0, 6.2, 1.257)]; g.pinta(g.melip(cx, cy, 1, 1), 3)
    x.pinta(x.Y > 41, 3); linha(x, [[20, 4], [21, 24], [21, 41]], 3, 1.4); cos(b, 3, 1.6); s = q.solto("bacia", "pendulo", pivo=(65, 80)); s.fio([[65, 80], [66, 88]], 1, 3, fino=1); s.fio([[66, 80], [69, 86]], 1, 3, fino=1)
@peca(C, "pelada", "Short de pelada", COMUM, "#f0ece0 #1f6a3c #e8b820", "Short,Lateral,Número")
def _(q):
    b, x = base(q, "baixo-short", ("bacia", "coxa"), z={2: 1}); b.pinta(b.mpol([[17, 5], [22, 5], [24, 30], [14, 30]]), 2); x.pinta(x.mpol([[14, 2], [22, 2], [25, 36], [12, 36]]), 2); x.pinta(x.Y > 31, 3); linha(x, [[25, 21], [28, 20], [28, 29]], 2, 1.6); cos(b, 2, 1.6); x.apaga((x.Y > 29) & (np.abs(x.X - 18.6) < (x.Y - 29) * .5))
@peca(C, "remendada", "Calça remendada", COMUM, "#6a5a44 #a8743a #3a6a5a #e8dcc0", "Brim,Remendo 1,Remendo 2,Linha")
def _(q):
    b, x, k = base(q)
    for g, L in ((x, [(11, 13, 9, 8, 2), (18, 27, 9, 9, 3), (12, 38, 7, 6, 2)]), (k, [(9, 11, 9, 8, 3), (10, 29, 7, 7, 2)]), (b, [(11, 16, 8, 8, 3)])):
        for i, j, w, h, c in L: m = g.mcaixa(i, j, w, h); g.pinta(m, c, 1.05); e = g.borda(m); g.escurece(e, .6); g.pinta(e & ((np.floor(g.X) + np.floor(g.Y)) % 3 == 0), 4)
    s = q.solto("bacia", "pendulo", pivo=(49, 82)); s.pol([[45, 82], [53, 82], [54, 92], [49, 97], [45, 92]], 2, l=.05); s.pinta(s.mcaixa(47, 86, 2, 2), 4); s.pinta(s.mcaixa(50, 89, 2, 2), 4); linha(b, [[10, 9], [32, 9]], 4, 1.2, .8)

# ---------- roxas ----------
@peca(C, "boca-sino", "Boca de sino", ROXA, "#7a2a5a #f0a840 #3a1a40", "Veludo,Flor,Barra")
def _(q):
    b, x, k = base(q, nitido=.8); t = q.folha("canela"); largo(t, 1, 0, 30, dobra=lambda X, Y: X * .9); t.pinta(t.Y > 39, 3); 
    for cx, cy in ((15, 27), (7, 35), (23, 35)): [t.pinta(t.melip(cx + 2.6 * np.cos(a), cy + 2.6 * np.sin(a), 1.8, 1.8), 2) for a in np.arange(.3, 6.4, 1.257)]; t.pinta(t.melip(cx, cy, 1.1, 1.1), 3)
    cos(b, 3, 2.4); b.caixa(28, 6, 4, 4, 2, liso=1); lado((b, x, x), 2, 1.1); 
@peca(C, "saruel", "Saruel de feira", ROXA, "#c8642a #2a5a5a #f0d8a0", "Pano,Faixa,Ponto")
def _(q):
    b = q.folha("bacia"); b.pol([[11, 5], [32, 5], [36, 18], [35, 31], [22, 34], [8, 31], [5, 18]], 1, dobra=lambda X, Y: X * .7 + Y * .4); b.pinta(b.Y < 10, 2); b.pinta((b.Y < 10) & (np.floor(b.X) % 3 == 0) & (np.floor(b.Y) == 7), 3)
    x = q.folha("coxa"); x.pol([[9, 4], [29, 4], [34, 20], [33, 40], [28, 48], [11, 48], [4, 38], [3, 18]], 1, dobra=lambda X, Y: X * .7); k = q.folha("canela"); k.pol([[6, 3], [22, 3], [24, 14], [19, 30], [19, 41], [8, 41], [8, 30], [3, 14]], 1, dobra=lambda X, Y: X * .8)
    for g, y in ((x, 14), (x, 30), (k, 10)): d = np.abs(g.Y - y); g.pinta(d < 3, 2); g.pinta((d < 1.6) & (np.abs(g.X % 5 - 2.5) + d < 1.8), 3)
    k.pinta(k.Y > 36, 2)
@peca(C, "paraquedista", "Calça de paraquedista", ROXA, "#4a4a3a #e8702a #1c1c1a", "Lona,Fita,Fivela")
def _(q):
    b, x, k = base(q, "baixo-tatica"); x.caixa(12, 19, 12, 13, 1, l=.08); x.caixa(12, 19, 12, 4, 1, l=.16); linha(x, [[8, 11], [30, 14]], 2, 2); linha(x, [[8, 37], [30, 35]], 2, 2); x.caixa(17, 11.4, 3.6, 3.4, 3, liso=1); x.caixa(17, 34.4, 3.6, 3.4, 3, liso=1); linha(k, [[5, 14], [22, 16]], 2, 1.6)
    s = q.solto("coxa", "pano", pivo=(60, 97)); s.fio([[60, 96], [62, 112]], 2, 2, fino=1); s = q.solto("bacia", "pano", pivo=(47, 82)); s.fio([[47, 82], [44, 101]], 2, 2, fino=1); s.caixa(42, 100, 4, 3, 3, liso=1); cos(b, 3, 2.4); b.pinta(b.mcaixa(18, 6, 5, 5), 2)
@peca(C, "motoca", "Calça de motociclista", ROXA, "#1e1e24 #e8e4da #c82a2a", "Couro,Faixa,Joelheira")
def _(q):
    b, x, k = base(q, nitido=1.3); lado((b, x, k), 2, 3.4); lado((b, x, k), 3, 1.2); [x.escurece(x.mfio([[10, y], [28, y - 1]], 1), .5) for y in (32, 35, 38)]; x.pol([[21, 38], [28, 37], [27, 47], [20, 47]], 3, liso=1, l=.08); k.pol([[14, 3], [21, 5], [21, 13], [17, 16], [13, 12]], 3, liso=1, l=.08); k.pt(18, 8, 2, 1.3); [k.escurece(k.mfio([[8, y], [20, y]], .9), .55) for y in (19, 22)]; cos(b, 1, 2); b.pt(29, 8, 2, 1.2)
@peca(C, "macacao", "Macacão amarrado", ROXA, "#2f5a86 #d8d0bc #e0a030", "Brim,Forro,Etiqueta")
def _(q):
    b, x, k = base(q, "baixo-cargo"); b.fio([[9, 8], [20, 10], [33, 8.6]], 5, 1, liso=0, dobra=lambda X, Y: X * .9 + Y * 2); x.pinta(x.mcaixa(14, 20, 7, 3), 3); linha(k, [[7, 33], [20, 33]], 2, 2.6)
    s = q.solto("bacia", "pano", pivo=(64, 80)); s.pol([[60, 79], [66, 79], [65, 100], [58, 101]], 1, dobra=lambda X, Y: Y * .6); s.pol([[63, 79], [69, 79], [74, 97], [67, 99]], 1, dobra=lambda X, Y: Y * .6, l=.08); s.pinta(s.Y > 95.6, 2); s.elip(65, 80, 4, 3.4, 1, l=.12)
@peca(C, "kilt", "Kilt da resistência", ROXA, "#1f4a3a #8a1f2a #e0c050 #2a2018", "Lã,Xadrez,Fio,Couro")
def _(q):
    b, = base(q, "baixo-short", ("bacia",), z={2: 1}); s = q.solto("bacia", "pano", apos="bacia", pivo=(56, 80)); s.pol([[42, 77], [68, 77], [75, 108], [57, 110], [36, 108]], 1, dobra=lambda X, Y: (X - 56) / (1 + (Y - 77) * .012) * 1.5)
    for g in (b, s): u, v = np.floor((g.X - (56 if g is s else 21)) / (1 + ((g.Y - 77) * .012 if g is s else 0)) + 60) % 9, np.floor(g.Y) % 9; g.pinta((u < 3) ^ (v < 3), 2, 1.1); g.pinta((u < 3) & (v < 3), 2, .75); g.pinta((u == 6) | (v == 6), 3, .9)
    linha(s, [[42, 79], [69, 79]], 4, 3); p = q.solto("bacia", "pendulo", pivo=(66, 80)); p.fio([[60, 79], [66, 84], [71, 80]], 1, 3, fino=1); p.elip(66, 89, 4.4, 5, 4, l=.1); p.fio([[62, 86], [70, 86]], 1.6, 3, liso=1); [p.fio([[i, 91], [i, 98]], 1, 2, fino=1) for i in (64, 66, 68)]
@peca(C, "muay-thai", "Short de muay thai", ROXA, "#d81f2a #f4c430 #f4f0e4", "Cetim,Bordado,Franja")
def _(q):
    b, x = base(q, "baixo-short", ("bacia", "coxa"), z={2: 1}, nitido=1.3); b.pinta(b.Y < 13, 2); [b.escurece(np.abs(b.Y - y) < .5, .65) for y in (8, 10, 12)]; x.pinta(x.Y > 28.6, 2); x.apaga((x.Y > 24) & (np.abs(x.X - 19) < (x.Y - 24) * .4)); 
    for cx, cy in ((13, 17), (25, 17)): x.pinta(np.abs(x.X - cx) + np.abs(x.Y - cy) * .7 < 3, 2); x.pinta(np.abs(x.X - cx) + np.abs(x.Y - cy) * .7 < 1.4, 3)
    b.pinta(b.mfio([[14, 17], [18, 21], [22, 17], [26, 21], [30, 17]], 1.6), 3); s = q.solto("coxa", "pano", pivo=(56, 112)); [s.fio([[45 + i * 2.2, 117], [44.6 + i * 2.3, 124]], 1.2, 3 if i % 2 else 2, fino=1) for i in range(11)]
@peca(C, "botoes", "Calça de aquecimento", ROXA, "#1f3f8a #f0f0ea #e8b820", "Tactel,Faixa,Botão")
def _(q):
    b, x, k = base(q, "baixo-listra", z={2: 2}); t = q.folha("canela"); t.pol([[7, 4], [20, 4], [20, 20], [16, 20], [22, 43], [15, 43], [12, 20], [9, 43], [3, 43], [6, 18]], 1, dobra=lambda X, Y: X * .8); lado((b, x, t), 2, 5); t.pinta(t.mpol([[12, 20], [15, 20], [18, 43], [15, 43]]) | t.mpol([[10.6, 20], [12, 20], [9.4, 43], [7, 43]]), 2)
    for g, L in ((b, (12, 17, 22)), (x, (9, 15, 21, 27, 33, 39)), (t, (8, 14, 19))): [rebite(g, {0: 20}.get(0) if g is b else 18 if g is x else 13, y, 3) for y in L]
@peca(C, "pescador", "Calça de pescador", ROXA, "#8a9a5a #5a4a30 #e07a3a", "Borracha,Bota,Isca")
def _(q):
    b, x, k = base(q, "baixo-jogger", nitido=.7); k = q.folha("canela"); k.pol([[5, 4], [23, 4], [22, 24], [20, 43], [6, 43], [4, 22]], 2, l=.04, liso=1); k.fio([[5, 6], [23, 6]], 2.4, 1, l=.1); x.caixa(13, 18, 11, 11, 1, l=.1); linha(x, [[13, 21], [24, 21]], 2, 1.2); rebite(x, 18, 23, 3)
    s = q.solto("bacia", "pendulo", pivo=(48, 82)); s.fio([[48, 81], [48, 90]], 1, "#d0d0c8", fino=1); s.elip(48, 92.6, 2.4, 3, 3, liso=1); s.pinta(s.Y > 93, "#f4f0e4"); s.fio([[48, 96], [50, 98], [47, 99]], .9, "#d0d4da", fino=1); linha(b, [[9, 11], [33, 11]], 2, 2)
@peca(C, "pantalona", "Pantalona do samba", ROXA, "#f0ead8 #c81f3a #d8a830", "Linho,Faixa,Brilho")
def _(q):
    b = q.corte("baixo-bermuda", "bacia", {2: 1}); x = q.folha("coxa"); x.pol([[9, 4], [28, 4], [32, 26], [33, 49], [6, 49], [6, 24]], 1, dobra=lambda X, Y: X * .9); k = q.folha("canela"); k.pol([[3, 3], [26, 3], [31, 40], [28, 43], [2, 43], [0, 40]], 1, dobra=lambda X, Y: X * .9); b.pinta(b.Y < 12, 2); linha(b, [[9, 12.4], [33, 12.4]], 3, 1.2)
    for g, X in ((x, 19), (k, 14)): g.pinta(np.abs(g.X - X - np.sin(g.Y * .5) * 1.5) < 1.1, 2); g.pinta((np.abs(g.X - X + np.sin(g.Y * .5) * 1.5) < .8) & (np.floor(g.Y) % 2 == 0), 3)
    s = q.solto("bacia", "pano", pivo=(48, 80)); s.pol([[45, 80], [51, 80], [50, 104], [42, 106]], 2, dobra=lambda X, Y: X * 1.6); s.pinta(s.Y > 102.6, 3)

# ---------- lendárias ----------
@peca(C, "brasa", "Calça de brasa", LEND, "#1a1618 #3a2420", "Carvão,Rachado")
def _(q):
    b, x, k = base(q, nitido=1.3); r = np.random.RandomState(8)
    for g, n, X, Y in ((b, 5, (11, 30), (10, 26)), (x, 9, (10, 26), (8, 44)), (k, 8, (8, 18), (6, 39))):
        g.pinta(ruido(g.X // 3, g.Y // 3, 5) > .6, 2)
        for i in range(n):
            p = np.array([r.uniform(*X), r.uniform(*Y)]); P = [p]
            for j in range(4): p = p + [r.uniform(-3, 3), r.uniform(1, 3.4)]; P.append(p)
            v = g.mfio(P, 2.2) & (r.rand(g.h, g.w) > .4); g.pinta(v, "#7a1c0c"); g.acende(g.mfio(P, 1), "#ff7a1c" if i % 3 else "#ffd24a")
    y = k.Y > 34 + 5 * np.abs(np.sin(k.X * .8)); k.acende(y, "#ff5a14"); k.acende(k.Y > 38 + 3 * np.abs(np.sin(k.X * .9 + 1)), "#ffc83a")
@peca(C, "fita-led", "Calça de fita de LED", LEND, "#14151c #2a2d3a", "Tecido,Placa")
def _(q):
    b, x, k = base(q, "baixo-tatica", nitido=.8); V, R = "#8aff3a", "#b04aff"; x.pol([[12, 12], [25, 14], [25, 27], [13, 26]], 2, liso=1, l=.06); k.pol([[9, 6], [20, 6], [18, 18], [9, 18]], 2, liso=1, l=.06)
    lado((b, x, k), 2, 3); [g.acende(g.mfio(P, 1.1), V) for g, P in ((b, [[20, 7], [20.4, 28]]), (x, [[18, 4], [18.6, 25], [18.6, 47]]), (k, [[15, 4], [13.6, 20], [13.6, 42]]))]; x.acende(x.mfio([[10, 30], [18, 34], [27, 30]], 1.1), R); x.acende(x.mfio([[10, 34], [18, 38], [27, 34]], 1.1), R); k.acende(k.mfio([[7, 25], [13, 28], [19, 25]], 1.1), R); k.acende(k.mfio([[7, 39.6], [20, 39.6]], 1.1), V); b.acende(b.mfio([[10, 10], [32, 10]], 1.1), R)
@peca(C, "franja", "Chaparreira de vaqueiro", LEND, "#7a4824 #c89050 #d8dce0 #3a4a68", "Couro,Franja,Prata,Jeans")
def _(q):
    b, x, k = base(q, z={1: 4}); x.pinta(~x.mpol([[24, 0], [36, 0], [36, 22]]), 1); k.pinta(k.m, 1); b.pinta(b.mpol([[8, 12], [20, 12], [27, 30], [8, 30]]), 1); linha(b, [[9, 9], [33, 9]], 1, 3); b.caixa(27.6, 6.6, 5, 5, 3, liso=1, l=.12); [rebite(x, 21, y, 3) for y in (10, 18, 26, 34, 42)]; [rebite(k, 16, y, 3) for y in (8, 16, 24, 32)]; linha(x, [[13, 14], [16, 18], [13, 22], [16, 26], [13, 30]], 2, 1.2)
    s = q.solto("coxa", "pano", pivo=(47, 110)); [s.fio([[49, 95 + i * 2], [43 - (i % 2) * 1.4, 100 + i * 2]], 1.2, 2, l=(i % 2) * .2 - .1, fino=1) for i in range(14)]; s = q.solto("canela", "pano", pivo=(48, 134)); [s.fio([[49, 120 + i * .7], [44, 124 + i * .4]], 1, 2, l=(i % 2) * .2 - .1, fino=1) for i in range(8)]
@peca(C, "sucata-perna", "Perneira de sucata", LEND, "#5a5e66 #a0522a #d8b020 #26262c", "Lata,Ferrugem,Tinta,Couro")
def _(q):
    b, x, k = base(q, z={1: 4}, nitido=.9); x.pol([[9, 7], [27, 9], [28, 30], [11, 30]], 1, liso=1); x.pol([[12, 31], [26, 31], [25, 44], [13, 44]], 2, l=.05); x.pinta(x.mpol([[9, 20], [28, 12], [28, 16], [9, 24]]), 3); x.pinta((ruido(x.X // 2, x.Y // 2, 3) > .8) & (x.Z == 1), 2); [rebite(x, i, j, "#d8dce0") for i, j in ((11, 9), (25, 11), (13, 28), (26, 28), (14, 33), (24, 33))]
    k.pol([[8, 4], [21, 4], [22, 11], [15, 16], [7, 11]], 3, liso=1, l=.06); k.pol([[8, 17], [20, 16], [19, 38], [9, 38]], 1, liso=1); k.pinta(k.mfio([[8, 32], [20, 24]], 2.6), 2); [rebite(k, i, j, "#d8dce0") for i, j in ((10, 19), (18, 18), (10, 35), (17, 35), (14, 8))]; b.pol([[9, 13], [21, 12], [22, 26], [10, 26]], 2, l=.04); linha(b, [[9, 9], [33, 9]], 1, 2.6)
    s = q.solto("bacia", "pendulo", pivo=(63, 81)); s.fio([[60, 80], [62, 92]], 1.2, 1, fino=1); s.elip(62.4, 95, 3.4, 3.4, 1, liso=1); s.apaga(s.melip(62.4, 95, 1.3, 1.3))
@peca(C, "correntes", "Calça das correntes", LEND, "#1b1a20 #c8ccd4 #8a1f2a", "Couro,Corrente,Fita")
def _(q):
    b, x, k = base(q, nitido=1.3); [linha(x, [[11, y], [26, y + 1]], 3, 1.6) for y in (16, 27, 38)]; [rebite(x, 18, y, 2) for y in (16, 27, 38)]; [linha(k, [[7, y], [21, y]], 3, 1.6) for y in (12, 22, 32)]; [rebite(k, 14, y, 2) for y in (12, 22, 32)]; linha(b, [[9, 9], [33, 9]], 3, 2.6); [rebite(b, i, 8, 2) for i in range(11, 32, 4)]
    def cor(s, P): s.fio(P, 2, 2, liso=1, l=.08); s.escurece(s.mfio(P, 2.4) & ((np.floor(s.X) + np.floor(s.Y)) % 3 == 0), .4)
    s = q.solto("bacia", "pendulo", pivo=(56, 80)); cor(s, curva([44, 81], [54, 112], [67, 81], 24)); s = q.solto("bacia", "pendulo", pivo=(54, 80)); cor(s, curva([47, 81], [55, 98], [63, 81], 20)); s.elip(55, 90.6, 2.6, 2.8, 2, liso=1); s.pt(54, 90, 1); s.pt(56, 90, 1)
@peca(C, "cobra", "Couro de cobra", LEND, "#8a9a3a #2a3018 #e0cc80", "Escama,Mancha,Barriga")
def _(q):
    for g, s in zip(base(q, nitido=.7), (0, 1, 2)):
        u, v = (g.X + g.Y * .6) % 3, (g.X - g.Y * .6) % 3; g.pinta(g.m, 1, .85 + .35 * ruido((g.X + g.Y * .6) // 3, (g.X - g.Y * .6) // 3, s)); cx = {0: 21, 1: 18, 2: 14}[s]; d = np.abs(g.X - cx) * .8 + np.abs((g.Y + 3) % 13 - 6.5); g.pinta(d < 6, 2); g.pinta(d < 3.2, 3); g.pinta(d < 1.4, 2); g.pinta((g.X > cx + 7) & (np.floor(g.Y) % 3 != 0), 3); g.escurece((u < 1) | (v < 1), .72)
    b = q.p["bacia"]; linha(b, [[9, 9], [33, 9]], 2, 3); b.elip(29, 9, 3, 3, "#d8b040", liso=1, l=.1); b.acende(b.mcaixa(29, 8, 1, 1), "#ff4a2a")
@peca(C, "paete", "Calça de paetê", LEND, "#d8a020 #fff0b0 #8a5a10", "Paetê,Brilho,Sombra")
def _(q):
    b, x, k = base(q, nitido=1.2); t = q.folha("canela"); largo(t, 1, 3, 25, liso=1)
    for i, g in enumerate((b, x, t)):
        n = ruido(g.X, g.Y, i); m = (np.floor(g.X) + np.floor(g.Y)) % 2 == 0; g.pinta(m & (n > .5), 2, .95); g.pinta(~m & (n < .3), 3); g.acende((ruido(g.X, g.Y, i + 4) > .955), "#fffbe0")
    cos(b, 3, 2)
@peca(C, "esqueleto", "Perna de osso aceso", LEND, "#121118 #24222e", "Malha,Sombra")
def _(q):
    b, x, k = base(q, nitido=.8); O = "#d8ffe0"; G = "#6affa0"; b.acende(b.melip(21, 14, 9, 6, 0, 2) & (b.Y < 17), O); b.acende(b.mfio([[21, 10], [21, 22]], 1.8), O); b.acende(b.melip(17, 19, 2.6, 2.6, 0, 1.2), G); b.acende(b.melip(25, 19, 2.6, 2.6, 0, 1.2), G); x.acende(x.mfio([[18, 9], [18.6, 42]], 2.4), O); x.acende(x.melip(16.4, 8, 2.2, 2.2) | x.melip(20, 9, 1.8, 1.8) | x.melip(16.8, 43, 2, 2) | x.melip(20.4, 43, 2, 2), O); k.acende(k.mfio([[14.6, 10], [13.4, 37]], 2), O); k.acende(k.mfio([[10.6, 13], [10.8, 36]], 1), G); k.acende(k.melip(14.4, 6.4, 2.6, 2.2) | k.melip(13.4, 38, 2.4, 1.6), O)
@peca(C, "galaxia", "Calça da galáxia", LEND, "#1a1440 #6a2a9a #2a6ac8 #e85aa8", "Espaço,Nebulosa 1,Nebulosa 2,Nebulosa 3")
def _(q):
    for i, g in enumerate(base(q, nitido=.7)):
        Y = g.Y + (0, 18, 54)[i]; n = np.sin(g.X * .24 + Y * .13) + np.sin(Y * .21 - g.X * .11 + 1.4) + (ruido(g.X, g.Y, i) - .5) * .9; g.pinta(n > .3, 2); g.pinta(n > .95, 4); g.pinta(n < -.7, 3); e = ruido(g.X, g.Y, i + 6); g.acende(e > .965, "#ffffff"); g.acende((e > .95) & (e <= .965), "#8ad8ff")
    x = q.p["coxa"]; x.acende(x.mfio([[14, 20], [20, 20]], .9) | x.mfio([[17, 17], [17, 23]], .9), "#ffffff"); k = q.p["canela"]; k.acende(k.melip(14, 28, 3, 3), "#ffd88a"); k.acende(k.mfio([[8, 30], [20, 26]], 1), "#ffb0e0")
@peca(C, "mecanica", "Perna mecânica", LEND, "#c8ccd4 #2a2c34 #d86a1e", "Blindagem,Junta,Detalhe")
def _(q):
    b, x, k = base(q, z={1: 2}, nitido=.7); L = "#3ad8ff"; x.pol([[10, 8], [24, 7], [28, 13], [27, 30], [22, 35], [13, 33], [9, 22]], 1, liso=1); x.escurece(x.mfio([[11, 20], [27, 17]], 1), .45); x.pinta(x.mpol([[22, 9], [27, 13], [27, 18], [23, 18]]), 3); x.elip(19, 42, 5.4, 4.6, 2, liso=1, l=.12); x.acende(x.melip(19, 42, 2, 2), L); x.acende(x.mfio([[14, 24], [14, 30]], 1.2), L)
    k.elip(14, 7, 6, 5, 2, liso=1, l=.12); k.pol([[9, 12], [19, 11], [21, 20], [18, 38], [9, 38], [6, 22]], 1, liso=1); k.escurece(k.mfio([[14, 13], [13, 38]], 1), .5); k.pinta(k.mpol([[8, 32], [19, 32], [18, 36], [9, 36]]), 3); k.fio([[5.4, 14], [5, 30], [8, 38]], 1.6, "#9aa0aa", liso=1); k.acende(k.mfio([[17, 16], [17, 24]], 1.1), L); b.pol([[10, 14], [20, 13], [22, 25], [13, 27], [9, 20]], 1, liso=1); linha(b, [[9, 9], [33, 9]], 1, 3); b.acende(b.mfio([[24, 9], [29, 9]], 1.1), L); b.pt(15, 18, 3, 1.3)
