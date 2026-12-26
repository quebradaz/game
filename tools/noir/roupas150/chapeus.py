"""30 chapéus e capacetes. A cabeça ocupa x 22 a 47 e y 22 a 52 da folha de 70 x 74; a testa fica em y 30."""
import numpy as np
from base import peca, curva, ruido

COMUM, ROXA, LEND = 0, 2, 4
def copa(f, x0, x1, topo, c, tras=35.5, frente=31.5, e=2.2, **o):
    """cúpula em volta do crânio, com a boca subindo da nuca para a testa"""
    cx, r = (x0 + x1) / 2, (x1 - x0) / 2; base = tras + (f.X - x0) / (x1 - x0) * (frente - tras)
    m = (np.abs((f.X - cx) / r) ** e + np.clip((base - f.Y) / (base - topo), 0, 9) ** e <= 1) & (f.Y < base) & (f.X > x0) & (f.X < x1); f.forma(m, c, **o); return m
def faixa(f, m, a, b, c, x0=20, x1=47, tras=35.5, frente=31.5, **o):
    base = tras + (f.X - x0) / (x1 - x0) * (frente - tras); f.forma(m & (f.Y > base - a) & (f.Y < base - b), c, **o)
T = "chapeu"

# ---------- comuns ----------
@peca(T, "skate", "Capacete de skate", COMUM, "#3b6ea8 #1c1d22 #d9d4c6", "Casco,Correia,Adesivo")
def _(q):
    f = q.folha(T); m = copa(f, 19, 48, 17, 1, 37, 31, 2.7, liso=1); f.pol([[20, 35], [27, 34], [28, 40], [22, 41]], 1, liso=1, l=-.1)
    for x, y in [(27, 21), (33, 20), (39, 22), (25, 26), (43, 26)]: f.caixa(x - 1, y, 3, 2, "#0c0d10", q=1, fino=1, l=-.3)
    f.fio([[20.5, 36], [47, 31.4]], 1.2, 1, l=-.34, fino=1); f.fio([[29, 35], [31, 41], [37, 48]], 1.3, 2, fino=1); f.fio([[36, 33], [37, 48]], 1.3, 2, fino=1)
    f.pol([[31, 24], [36, 23.4], [34, 26.4], [37.5, 26], [31.4, 31], [33, 27.6], [30, 28]], 3, liso=1, fino=1, l=.1)

@peca(T, "ciclista", "Capacete de ciclista", COMUM, "#c8352c #ece8dc #15161a", "Casco,Friso,Forro")
def _(q):
    f = q.folha(T); f.pol([[14, 31], [19, 21], [29, 16], [39, 17], [47, 24], [50, 30], [45, 31], [30, 32], [20, 36]], 1, liso=1)
    for k in range(4): f.fio(curva([18 + k * 7.4, 31.5 - k * .6], [18.5 + k * 7, 23], [25 + k * 6, 18.6 + k * .8]), [2.8, 1.4], 3, l=-.12, fino=1)
    f.fio(curva([15, 31], [24, 19], [46, 25]), 1.5, 2, liso=1, fino=1, l=.1); f.fio([[27, 32], [31, 42], [38, 48]], 1.2, 3, fino=1, l=.1); f.pol([[14, 31], [11, 33.5], [20, 36]], 2, liso=1)

@peca(T, "cone-palha", "Chapéu cônico de palha", COMUM, "#c9a25c #7e1f1c", "Palha,Cordão")
def _(q):
    f = q.folha(T); f.pol([[33, 13], [36, 13], [60, 32], [58, 35], [9, 38.5], [7, 36]], 1); ang = np.arctan2(f.Y - 11, f.X - 34.5)
    f.escurece((np.sin(ang * 42) > .62) & f.m, .74); f.escurece((np.abs((f.Y - 11) - 9 - (f.X - 34) * -.05) < .6) | (np.abs(f.Y - 28 + (f.X - 34) * .05) < .6), .72)
    f.pol([[8, 37], [59, 33.6], [58, 35.4], [9, 39]], 1, l=-.22, liso=1); f.fio(curva([27, 37], [30, 47], [38, 49]), 1.3, 2, fino=1)

@peca(T, "legionario", "Boné com pano na nuca", COMUM, "#8b8358 #e4d9b4", "Boné,Pano")
def _(q):
    f = q.folha(T); m = copa(f, 19.5, 46, 18, 1); f.fio(curva([33, 18], [35, 24], [34, 34]), 1, 1, l=-.32, fino=1); f.pol([[42, 29], [55, 30.5], [57, 33.5], [44, 33.5]], 1, l=.04); f.caixa(31, 16.6, 4, 2, 1); faixa(f, m, 3, .6, 1, l=-.18, fino=1)
    s = q.solto("cabeca", "pano", atras=0, pivo=(45, 36)); s.pol([[43, 33], [54, 33], [54, 41], [53, 56], [47, 58], [40, 55], [42, 42]], 2, dobra=lambda x, y: x * 1.1 + y * .1); s.fio([[43, 34], [54, 34]], 1.2, 2, l=-.3, fino=1)

@peca(T, "gatinho", "Touca de gatinho", COMUM, "#e07a9a #f6d9de #2a2026", "Lã,Orelha,Bordado")
def _(q):
    f = q.folha(T)
    for a, b, l in [(22, 31, -.1), (37, 45, .04)]: f.pol([[a, 24], [a + 2.4, 11], [b, 21]], 1, l=l); f.pol([[a + 2, 22], [a + 3.2, 15], [b - 2.4, 21]], 2, l=l, fino=1)
    m = copa(f, 19, 47, 17, 1); f.escurece(m & (np.sin(f.X * 2.1) > .55), .84); faixa(f, m, 5, 0, 1, l=.08); f.escurece((np.floor(f.X) % 2 == 0) & m & (f.Y > 30.4 - (f.X - 33) * .15), .8)
    for x, y in [(38, 24), (44, 24)]: f.caixa(x, y, 1.6, 2.6, 3, fino=1)
    f.fio([[40.4, 27], [41.4, 28], [42.6, 27]], 1, 3, fino=1); f.fio([[33, 25.4], [36.5, 26]], .9, 3, fino=1); f.fio([[33, 27.6], [36.5, 27.2]], .9, 3, fino=1)

@peca(T, "festa", "Chapeuzinho de festa", COMUM, "#2f7fc4 #f2c230 #e2434f", "Cone,Listra,Pompom")
def _(q):
    f = q.folha(T); f.pol([[30, 3], [33, 3], [42.5, 25], [25.5, 28]], 1, liso=1); f.pinta(np.sin((f.Y + f.X * .75) * 1.05) > .35, 2); f.fio(curva([28, 28], [30, 41], [38, 49]), .9, "#e8e4d8", fino=1, liso=1)
    for x in range(26, 43, 2): f.pt(x, 27 - (x - 26) * .17 + (x // 2 % 2), 3, 1.15)
    s = q.solto("cabeca", "mola", pivo=(57.4, 9)); s.elip(57.4, 6, 4.2, 4.2, 3); [s.pt(57.4 + np.cos(a) * 4.6, 6 + np.sin(a) * 4.6, 3, 1.1) for a in np.arange(0, 6.3, .7)]

@peca(T, "vaqueiro", "Chapéu de couro de vaqueiro", COMUM, "#8a5228 #e0c08a", "Couro,Costura")
def _(q):
    f = q.folha(T); f.elip(33, 32.4, 20, 4, 1, g=-.1, l=-.12); m = copa(f, 21, 46, 16.5, 1, 34, 30.6, 2.5); f.elip(34, 31.4, 20.5, 3, 1, g=-.1, l=.1); f.forma(m & (f.Y < 29.4), 1)
    f.fio(curva([22, 29], [33, 26.6], [46, 26]), 1, 2, fino=1); f.fio(curva([33.6, 17], [35, 21], [34, 26]), 1, 2, fino=1)
    for x in range(15, 53, 3): f.pt(x, 32.2 - (x - 33) * .1, 2)
    f.fio([[28, 34], [31, 43], [38, 49.4]], 1.2, 1, l=-.2, fino=1); f.elip(38, 50, 1.4, 1.4, 2)

@peca(T, "detetive", "Boné de detetive", COMUM, "#7a5f42 #3b2c20 #b69468", "Lã,Xadrez,Laço")
def _(q):
    f = q.folha(T); f.pol([[43, 29], [54, 32], [55, 35], [44, 34]], 1, l=-.04); f.pol([[21, 32], [11, 36], [11, 39], [22, 37]], 1, l=-.14); copa(f, 19.5, 47, 16.5, 1, 35, 31)
    f.pinta(((np.floor(f.X - f.Y * .2) % 5 == 0) | (np.floor(f.Y + f.X * .1) % 5 == 0)), 2); f.pinta((np.floor(f.X - f.Y * .2) % 5 == 2) & (np.floor(f.Y) % 2 == 0), 3)
    f.pol([[24, 32], [36, 31], [35, 20], [30, 17.6], [26, 21]], 1, l=.06); f.pinta(f.mpol([[24, 32], [36, 31], [35, 20], [30, 17.6], [26, 21]]) & (np.floor(f.X + f.Y) % 4 == 0), 2); f.pol([[32, 14], [27, 12], [28, 17]], 3); f.pol([[32, 14], [38, 12], [37, 17]], 3, l=.06); f.elip(32.5, 15, 1.4, 1.6, 2)

@peca(T, "panela", "Panela na cabeça", COMUM, "#9aa1a8 #1d1e22 #b8452e", "Alumínio,Cabo,Queimado")
def _(q):
    f = q.folha(T); f.pol([[21, 14], [44, 12], [47.4, 32], [20, 35.5]], 1, liso=1); f.pol([[20.6, 14], [44.4, 11.6], [44.6, 14], [21, 16.4]], 1, liso=1, l=.16); f.pol([[18.4, 34], [48.6, 30.6], [48.8, 33.4], [18.6, 36.6]], 1, liso=1, l=.08)
    f.fio([[46, 25], [58, 22], [62, 23]], [3, 4], 2, liso=1); f.pt(61, 22, 1); f.caixa(17, 24, 4, 5, 2, q=1, liso=1); f.fio([[26, 17], [27.4, 31]], 1.4, "#eef2f4", fino=1, liso=1); f.pinta((ruido(f.X // 2, f.Y // 2, 4) > .8) & (f.Y < 22), 3, .7); f.elip(38, 24, 2.6, 2, 1, l=-.26, fino=1)

@peca(T, "formatura", "Capelo de formatura", COMUM, "#1c1d26 #d8a832", "Tecido,Borla")
def _(q):
    f = q.folha(T); copa(f, 20.5, 46.5, 21, 1, 35.5, 31.4, 3); f.pol([[8, 21], [34, 14], [59, 18.6], [33, 26]], 1, l=.07, liso=1); f.pol([[8, 21], [33, 26], [59, 18.6], [59, 20], [33, 27.8], [8, 22.4]], 1, l=-.2, liso=1); f.elip(33.5, 19.4, 1.6, 1.1, 2); f.fio([[33, 19.6], [46, 22.4]], 1, 2, fino=1)
    s = q.solto("cabeca", "pendulo", pivo=(70, 21.4)); s.fio([[70, 21], [70, 31]], 1.1, 2, fino=1); s.elip(70, 32, 1.8, 1.6, 2, l=.1); s.pol([[68.4, 33], [71.6, 33], [72.6, 41], [67.4, 41]], 2, dobra=lambda x, y: x * 3.1)

# ---------- roxas ----------
@peca(T, "mototaxi", "Capacete de mototáxi", ROXA, "#e8a21c #17181c #5fa8c8 #f0ece0", "Casco,Forro,Viseira,Faixa")
def _(q):
    f = q.folha(T); f.pol([[19, 40], [18, 30], [21, 21], [28, 16], [37, 15.4], [44, 19], [48, 26], [48, 31], [38, 32], [34, 35], [33, 44], [24, 45]], 1, liso=1); f.fio([[47, 31.4], [38, 32.4], [34.4, 35], [33, 44]], 1.8, 2, fino=1); f.pinta(f.mfio(curva([19, 33], [26, 23], [46, 23]), 3.4), 4); f.pinta(f.mfio(curva([19, 35.4], [26, 25.4], [47, 25.4]), 1.2), 2)
    f.pol([[34, 17], [37, 11], [46, 8], [54, 11], [57, 18], [51, 19], [44, 19.4]], 3, liso=1); f.fio([[39, 11.6], [46, 9.6], [53, 12.6], [55.6, 17]], 1, "#dff4ff", fino=1, liso=1); f.elip(37, 18, 2, 2, 2, liso=1); f.fio([[30, 44], [34, 48], [39, 49]], 1.3, 2, fino=1)

@peca(T, "motocross", "Capacete de motocross", ROXA, "#2ba05a #f1eee4 #15161b #f0862a", "Casco,Gráfico,Óculos,Raio")
def _(q):
    f = q.folha(T); f.pol([[19, 43], [18, 30], [22, 20], [31, 15.6], [40, 17], [46, 23], [47, 29], [47, 38], [54, 43], [52, 50], [40, 51], [30, 48]], 1, liso=1); f.pol([[33, 18], [40, 15], [59, 13], [62, 17], [50, 22], [43, 25]], 2, liso=1); f.fio([[38, 18.6], [58, 15]], 1.2, 1, fino=1, liso=1)
    f.pol([[35, 28], [48, 26], [50, 36], [38, 38]], 3, liso=1); f.pol([[39, 29], [48, 28], [49, 34], [41, 35.6]], 4, liso=1); f.fio([[42, 30], [47, 29]], 1.2, "#ffe9b8", fino=1, liso=1); f.fio([[35, 32], [19, 34]], 2.6, 3, fino=1)
    f.pinta(f.mpol([[22, 28], [32, 20], [29, 26], [36, 24], [24, 33]]), 2); f.pinta(f.mpol([[32, 40], [46, 42], [50, 48], [38, 47]]), 2)
    for x in (43, 46, 49): f.fio([[x, 43.4], [x + .4, 47]], 1, 3, fino=1)

@peca(T, "sombrero", "Sombrero bordado", ROXA, "#b8862e #a8242c #f1e6c2 #2a7a4a", "Palha,Fita,Bordado,Pontas")
def _(q):
    f = q.folha(T); f.elip(34, 32, 33, 6.4, 1, g=-.05, l=-.18); f.pol([[26, 31], [27, 17], [31, 7], [37, 6.6], [41, 15], [44.6, 30]], 1); f.elip(34, 32.6, 33, 4.4, 1, g=-.05, l=.06); f.pol([[26, 31], [27, 17], [31, 7], [37, 6.6], [41, 15], [44.6, 29.4], [35, 32]], 1)
    f.pinta(f.mpol([[26, 26], [43.6, 24], [44.6, 29.6], [35, 32], [26, 31]]), 2)
    for k in range(6): f.pt(27 + k * 3, 28.4 - k * .4, 3, 1.1); f.pt(28 + k * 3, 27 - k * .4, 3)
    for k in range(17): x = 3 + k * 3.8; f.pt(x, 32.4 - (x - 34) * .05 + 1.6 * np.sin(np.arccos(np.clip((x - 34) / 33, -1, 1))) * 1.2, 3 if k % 2 else 4, 1.1)
    f.pinta(f.mfio(curva([28, 18], [34, 21], [41, 16]), 1.4), 4); f.pinta(f.mpol([[33, 9], [36, 12], [33, 15], [31, 12]]), 2)

@peca(T, "ushanka", "Gorro de pelo com orelheira", ROXA, "#6b5140 #d8c9ae #a8242c", "Couro,Pelo,Broche")
def _(q):
    f = q.folha(T); copa(f, 20, 47, 14.5, 1, 34, 30, 2.6); pelo = lambda P, l=0: (f.pol(P, 2, l=l), f.escurece(f.mpol(P) & (np.sin(f.X * 2.4 + np.sin(f.Y * 1.7) * 2) > .5), .8))
    pelo([[36, 18], [48, 17], [50, 24], [48, 31], [36, 32]], .08); pelo([[19, 25], [32, 24], [34, 34], [32, 46], [25, 48], [19, 42]]); f.pol([[21, 26], [27, 25], [28, 42], [24, 45], [20, 40]], 1, l=-.08)
    f.pol([[41, 20], [42.4, 22.6], [45, 22.8], [43, 24.6], [43.8, 27], [41.4, 25.8], [39.2, 27.2], [39.8, 24.6], [38, 23], [40.4, 22.6]], 3, liso=1, fino=1, l=.16); f.fio([[28, 46], [33, 50]], 1, 1, fino=1)

@peca(T, "peruana", "Touca peruana", ROXA, "#c0392b #f0c040 #2a6fb0 #efe8d8", "Lã,Zigue-zague,Faixa,Pompom")
def _(q):
    f = q.folha(T); m = copa(f, 19, 47, 14, 1, 35.5, 31.4, 1.9); f.pol([[22, 34], [35, 32], [34, 42], [30, 47], [25, 44]], 1); a = f.m
    f.pinta(a & (np.abs(f.Y - 28.6 + (f.X - 33) * .14 - np.abs((f.X % 5) - 2.5)) < .9), 2); f.pinta(a & (np.abs(f.Y - 32.4 + (f.X - 33) * .14) < 1.1), 3); f.pinta(a & (np.abs(f.Y - 22.4 + (f.X - 33) * .1) < 1), 3); f.pinta(a & (np.abs(f.Y - 20 + (f.X - 33) * .1) < .6) & (np.floor(f.X) % 3 == 0), 4); f.pinta(a & (np.abs(f.Y - 25) < 1) & (np.floor(f.X) % 4 == 0), 4)
    s = q.solto("cabeca", "pendulo", pivo=(52, 48)); s.fio([[52, 47], [52, 62]], 1.4, 2, fino=1); s.elip(52, 64, 3, 3, 4); s = q.solto("cabeca", "mola", pivo=(56, 17)); s.elip(56, 14.4, 4.4, 4, 4); s.elip(57, 13, 2, 1.6, 2, fino=1)

@peca(T, "helice", "Boné com hélice", ROXA, "#2a62b8 #f2c230 #d8342c #3aa05a", "Azul,Amarelo,Vermelho,Hélice")
def _(q):
    f = q.folha(T); m = copa(f, 20, 46.5, 18, 1); a = np.arctan2(f.Y - 17, f.X - 33.5); f.pinta(m & (a > .8) & (a < 1.35), 2); f.pinta(m & (a > 1.35) & (a < 2.05), 3); f.pinta(m & (a > 2.05), 2); f.pol([[42, 29], [55, 30], [56, 33], [44, 33.4]], 3, liso=1); f.fio([[33.5, 12], [33.5, 18]], 1.4, "#c8ccd0", fino=1, liso=1); f.elip(33.5, 17.6, 2, 1.2, 1, l=.1)
    s = q.solto("cabeca", "helice", pivo=(55.5, 10)); s.pol([[43, 8.6], [54, 9.4], [54, 11], [43, 11.6]], 4, liso=1); s.pol([[57, 9.4], [68, 8.6], [68, 11.6], [57, 11]], 3, liso=1); s.elip(55.5, 10, 1.6, 1.6, 2, liso=1, l=.1)

@peca(T, "aviador", "Touca de aviador", ROXA, "#5d3a22 #b08a4c #6fb4c4 #e8dcc0", "Couro,Metal,Lente,Pelo")
def _(q):
    f = q.folha(T); m = copa(f, 20, 47, 18.6, 1, 38, 31, 2.4); f.pol([[23, 34], [36, 32], [36, 41], [33, 48], [26, 47]], 1); f.fio(curva([34, 19], [36, 25], [35, 33]), 1, 1, l=-.32, fino=1); f.elip(29.4, 37.6, 3.6, 4, 1, l=.1); f.elip(29.4, 37.6, 2, 2.2, 1, l=-.24); f.fio([[31, 47], [38, 50]], 1.4, 1, fino=1); f.pt(37, 49, 2, 1.3)
    f.fio([[21, 29], [46, 24]], 2.4, 1, l=-.26, fino=1)
    for x in (37.5, 44.4): f.elip(x, 24.6 - (x - 40) * .12, 3.9, 3.6, 2, liso=1); f.elip(x, 24.6 - (x - 40) * .12, 2.6, 2.4, 3, liso=1); f.pt(x + .4, 23 - (x - 40) * .12, "#f2ffff")
    f.fio([[20.6, 37], [24, 47]], 2, 4)

@peca(T, "fez", "Fez com borla", ROXA, "#8e1f2a #d8a832 #1a1518", "Feltro,Friso,Borla")
def _(q):
    f = q.folha(T); f.pol([[25, 12], [41, 10.4], [46, 30.6], [21, 34.4]], 1); f.pol([[25, 12], [33, 9.6], [41, 10.4], [33, 13.4]], 1, l=.14); f.pinta(f.mpol([[21.6, 31], [45.6, 27.4], [46, 30.6], [21, 34.4]]), 2)
    for k in range(8): f.pt(23 + k * 3, 32.4 - k * .45, 1, .7)
    f.pinta(f.mpol([[33, 17], [35.4, 21], [33, 25], [30.8, 21]]), 2); f.fio([[33, 11.4], [25, 12.6]], 1, 3, fino=1); s = q.solto("cabeca", "pendulo", pivo=(46.6, 12.6)); s.fio([[46.6, 12], [46.6, 21]], 1.1, 3, fino=1); s.elip(46.6, 22, 1.8, 1.6, 2, liso=1); s.pol([[45, 23], [48.2, 23], [49.4, 31], [43.8, 31]], 3, dobra=lambda x, y: x * 3, l=.08)

@peca(T, "cangaco", "Chapéu de cangaceiro", ROXA, "#7c4a24 #e2b84a #f0e4c4 #a8242c", "Couro,Estrela,Medalha,Fita")
def _(q):
    f = q.folha(T); f.elip(33.5, 20, 19.5, 14.6, 1); f.apaga(f.Y > 33.6 - (f.X - 33) * .1); f.elip(33.5, 21, 16.6, 12, 1, l=-.12, fino=1, so=f.m); f.fio([[14, 34.6], [53, 31]], 2.8, 1, l=.1); b = f.melip(33.5, 20, 19.5, 14.6, 0, 2) & f.m; f.pinta(b & (np.floor(np.arctan2(f.Y - 20, f.X - 33.5) * 9) % 2 == 0), 2)
    def estrela(x, y, r, c): f.pol([[x + np.cos(i * np.pi / 4 - np.pi / 2) * (r if i % 2 == 0 else r * .42), y + np.sin(i * np.pi / 4 - np.pi / 2) * (r if i % 2 == 0 else r * .42)] for i in range(8)], c, liso=1, fino=1, l=.14)
    estrela(24, 19, 4, 2); estrela(43, 19, 4, 2); estrela(33.5, 15.5, 4.6, 3); f.elip(33.5, 15.5, 1.4, 1.4, 4, fino=1); f.pinta(f.mfio([[18, 29.4], [49, 26.4]], 2.2), 4)
    for x in range(20, 48, 4): f.pt(x, 29 - (x - 20) * .1, 2, 1.3); f.pt(x + 1, 29 - (x - 20) * .1, 3, 1.1)
    f.fio([[28, 34], [32, 44], [38, 49]], 1.3, 1, fino=1, l=-.1)

@peca(T, "caixa", "Caixa de papelão", ROXA, "#b48752 #6e4c2a #c23a30 #1a1410", "Papelão,Dobra,Carimbo,Furo")
def _(q):
    f = q.folha(T); f.pol([[17, 17], [41, 14], [43, 49], [19, 51]], 1, l=-.06, liso=1); f.pol([[41, 14], [52, 17], [53, 47], [43, 49]], 1, l=.12, liso=1); f.pol([[17, 17], [28, 11], [52, 17], [41, 14.4]], 2, liso=1); f.pol([[17, 17], [12, 12], [22, 9], [28, 11.4]], 1, l=.05, liso=1); f.pol([[52, 17], [58, 12], [44, 9.4], [36, 11.6]], 1, l=.1, liso=1)
    f.fio([[41.4, 14], [43, 49]], 1, 2, fino=1); f.caixa(44.4, 27, 6.4, 5, 4, q=1, fino=1, liso=1, l=-.2); f.elip(47, 29.4, 1, 1.2, "#f0e8d8", fino=1, liso=1); f.fio([[45, 40], [48, 42], [51, 39]], 1.3, 4, fino=1); f.pinta(f.mcaixa(22, 24, 13, 9) & ~f.mcaixa(23.4, 25.4, 10.2, 6.2), 3); f.pinta(f.mpol([[28.5, 26], [31, 29], [29.4, 29], [29.4, 31], [27.6, 31], [27.6, 29], [26, 29]]), 3); f.pinta(f.mcaixa(28, 34, 4, 17), "#cdb98a", .95)

# ---------- lendárias ----------
@peca(T, "mineiro", "Capacete da mina abandonada", LEND, "#d8a02a #23252b #8c949c #6a3f22", "Casco,Suporte,Lanterna,Couro")
def _(q):
    f = q.folha(T); m = copa(f, 18.6, 48, 15, 1, 35, 30.6, 2.3, liso=1)
    for d in (-6, 0, 6): f.fio(curva([33 + d, 15.6 + abs(d) * .25], [34 + d * 1.5, 23], [33 + d * 1.6, 32]), 1.4, 1, l=.12 if d == 0 else -.24, fino=1, so=m)
    f.fio([[17, 36], [50, 31]], 2.6, 1, liso=1, l=.08); f.pinta((ruido(f.X // 2, f.Y // 2, 8) > .84), "#5a4630", .9); f.fio([[19, 30], [47, 26.4]], 2, 4, fino=1, so=m); f.caixa(43, 18, 7, 9, 2, q=2, liso=1); f.elip(51, 22.4, 4.4, 5.4, 3, liso=1); f.acende(f.melip(52, 22.4, 3, 4), "#fff2b0"); f.acende(f.melip(52.6, 22.4, 1.4, 2.2), "#ffffff"); f.fio(curva([44, 20], [30, 11], [19, 24]), 1.2, 2, fino=1); f.fio([[29, 34], [32, 43], [38, 49]], 1.4, 4, fino=1)

@peca(T, "escafandro", "Escafandro das profundezas", LEND, "#c07a34 #5c3318 #2f7f8c #e4b660", "Cobre,Rebite,Vidro,Latão")
def _(q):
    f = q.folha(T); f.elip(34, 34, 18, 18.4, 1, liso=1); f.pol([[18, 45], [50, 45], [54, 53], [14, 53]], 4, liso=1); f.caixa(29, 12.4, 10, 4.6, 4, q=1, liso=1); f.elip(45, 34, 9.4, 10, 4, liso=1); f.elip(46, 34, 7, 7.6, 3, liso=1, l=-.1); f.fio(curva([42, 31], [44, 28], [48, 28]), 1.4, "#d8fbff", fino=1, liso=1); f.acende(f.melip(47, 37, 1.3, 1.3), "#5ff2ff"); f.acende(f.melip(43.4, 38.6, .8, .8), "#5ff2ff")
    for x in (43, 46.4, 49.6): f.fio([[x, 25], [x + .4, 43]], .9, 4, fino=1, l=-.1)
    f.fio([[37, 34], [54, 34]], .9, 4, fino=1, l=-.1); f.elip(24.6, 34, 5.6, 6, 4, liso=1); f.elip(24.6, 34, 3.8, 4.2, 3, liso=1, l=-.16)
    for a in np.arange(0, 6.2, .785): f.pt(45 + np.cos(a) * 8.6, 34 + np.sin(a) * 9.2, 2)
    for x in range(18, 52, 5): f.pt(x, 49, 2, .8)
    f.fio(curva([20, 26], [10, 26], [9, 40]), 3, 2, liso=1)

@peca(T, "solda", "Máscara de solda em brasa", LEND, "#3a3d46 #17181c #e8632a #b8bcc4", "Chapa,Forro,Pintura,Metal")
def _(q):
    f = q.folha(T); f.pol([[22, 22], [30, 17], [41, 17], [49, 23], [51, 36], [49, 47], [43, 52], [36, 51], [33, 42], [23, 36]], 1, liso=1); f.pol([[33, 42], [23, 36], [24, 33], [34, 38]], 2, fino=1); f.fio([[20, 27], [34, 25]], 2.6, 2, liso=1); f.elip(28, 27, 3, 3, 4, liso=1); f.elip(28, 27, 1.2, 1.2, 2, fino=1)
    f.pol([[41, 25], [50, 25], [51, 33], [42, 34]], 2, liso=1); f.acende(f.mpol([[42.6, 27], [50, 26.6], [50.4, 31], [43.4, 32]]), "#7dff5a"); f.acende(f.mfio([[44, 28], [47, 27.8]], 1), "#e8ffd8")
    for P in ([[36, 51], [37, 41], [39.4, 45], [41.4, 37], [43.6, 44], [46.4, 39], [47, 46], [43, 52]],): f.pinta(f.mpol(P), 3)
    f.pinta(f.mpol([[38.4, 50.6], [39.4, 46.4], [41.6, 42], [43.4, 47], [45.6, 44], [44, 51]]), "#ffd04a"); f.fio(curva([24, 23], [34, 15.6], [48, 22]), 1, 4, fino=1, liso=1)
    for x, y in [(35, 40), (49, 39)]: f.pt(x, y, 4, 1.2)

@peca(T, "mosqueteiro", "Chapéu de mosqueteiro", LEND, "#20242f #d8a832 #a8242c #f4eee0", "Feltro,Galão,Fita,Pluma")
def _(q):
    f = q.folha(T); f.pol([[8, 38], [14, 31], [30, 27], [46, 25], [58, 20], [61, 23], [54, 31], [36, 33.6], [20, 38], [10, 41]], 1, l=-.08); f.pol([[23, 30], [24, 18], [30, 13], [40, 13], [44, 18], [46, 28], [34, 31]], 1); f.pinta(f.mpol([[22, 26], [46, 22.4], [46.4, 27.6], [34, 30], [23, 30.6]]), 3); f.fio([[9, 39.4], [20, 36.6], [36, 32.4], [54, 30], [60.4, 22]], 1.3, 2, fino=1, liso=1); f.caixa(38, 22, 5, 6, 2, q=1, liso=1); f.caixa(39.4, 23.6, 2.2, 2.8, 3, fino=1)
    s = q.solto("cabeca", "pluma", pivo=(52, 24), atras=0); P = curva([54, 25], [40, 2], [24, 14], 18) + curva([24, 14], [18, 20], [20, 30], 8); s.fio(P, [5, 10], 4)
    s.escurece(np.sin((s.X * .9 - s.Y * .8) * 1.9) > .5, .8); s.fio(P, .9, 4, l=-.3, fino=1, liso=1); s.pinta(s.mfio(P[-6:], 5), 3)

@peca(T, "abobora", "Cabeça de abóbora", LEND, "#d8701c #4a5a26 #2a1408", "Casca,Cabo,Buraco")
def _(q):
    f = q.folha(T); f.elip(35, 36, 18.4, 16.4, 1, liso=1); f.pol([[31, 21], [32, 14], [28, 11], [33, 9.4], [37, 13], [38, 21]], 2)
    for d in (-12, -5.4, 2, 9): f.fio(curva([35 + d * .3, 20], [35 + d * 1.5, 35], [35 + d * .45, 52]), 1.1, 1, l=-.28, fino=1)
    f.fio(curva([25, 24], [19, 34], [24, 46]), 1.6, 1, l=.16, fino=1)
    olho, boca = [[42, 27], [51, 30], [50.6, 34], [43, 33.6]], [[36, 40], [40, 42], [42, 40.6], [45, 42.6], [47.4, 40.4], [51.4, 41], [49, 46.6], [46, 45], [44, 48], [41, 45.6], [39, 46]]
    for P in (olho, boca, [[34, 29], [38, 28], [38.6, 33], [35, 33.4]]): f.pol(P, 3, fino=1, liso=1, l=-.1); m = f.mpol([[x + .7, y + .9] for x, y in P]) & f.mpol(P); f.acende(m, "#ffb02a"); f.acende(f.mpol([[x + 1.2, y + 2.1] for x, y in P]) & f.mpol(P), "#fff0a0")

@peca(T, "bobo", "Gorro do bobo da corte", LEND, "#7a1f8c #e0a428 #1f8a5a", "Roxo,Dourado,Verde")
def _(q):
    f = q.folha(T); m = copa(f, 19, 47, 15, 1, 35.5, 31.4, 2.1); f.pinta(m & (f.X > 34), 3); f.fio([[19, 35], [47.4, 30.8]], 3.4, 2, liso=1)
    for x in range(20, 47, 4): f.pol([[x, 35 - (x - 19) * .15], [x + 4, 34.4 - (x - 19) * .15], [x + 2, 39 - (x - 19) * .15]], 2, l=-.06)
    for c, P, pv, sino in [(1, curva([47, 22], [32, 8], [24, 27]), (47, 21), (24, 29)), (3, curva([66, 21], [80, 7], [88, 24]), (66, 20), (88, 26)), (2, curva([56, 17], [60, -2], [72, 4]), (57, 16), (74, 5))]:
        s = q.solto("cabeca", "mola", pivo=pv); s.fio(P, [11, 3], c); s.elip(*sino, 2.8, 2.8, 2 if c != 2 else 3, liso=1, l=.12); s.pt(sino[0], sino[1] + 1, "#1a1010")

@peca(T, "frutas", "Turbante de frutas", LEND, "#c8303c #f0c030 #5a9a34 #7a3a9a #e8782a", "Pano,Banana,Folha,Uva,Laranja")
def _(q):
    f = q.folha(T); m = copa(f, 19, 47, 18, 1, 35.5, 31, 2.2, dobra=lambda x, y: (x * .5 + y) * 1.2)
    for a, b in [((24, 19), (13, 12)), ((29, 15), (20, 4)), ((44, 17), (55, 9)), ((40, 14), (47, 3))]: f.pol([a, [(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2 - 1], b, [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2 + 2]], 3); f.fio([a, b], .8, 3, l=-.28, fino=1)
    f.fio(curva([25, 18], [27, 6], [36, 3]), [5, 2.4], 2, liso=1); f.fio(curva([28, 19], [31, 8], [40, 5]), [5, 2.4], 2, liso=1, l=.06); f.pt(36, 2.6, "#4a3010"); f.pt(40, 4.6, "#4a3010"); f.elip(41, 14.6, 5.2, 5, 5, liso=1); f.pt(42, 11.6, 3); f.elip(34, 16.6, 4, 4, "#c8242c", liso=1); f.pt(35, 14.4, "#ffd8d0")
    for x, y in [(23, 21), (26, 20), (24.4, 24), (27.6, 23), (26, 26.6), (29.4, 21)]: f.elip(x, y, 2.1, 2.1, 4, liso=1); f.pt(x + .4, y - 1, "#c89ae0")
    f.elip(31, 41.4, 2.2, 2.2, 2, oco=1, liso=1)

@peca(T, "varzea", "Capacete do capitão da várzea", LEND, "#1f3f8c #e8e4da #b8bcc4 #e0a428", "Casco,Listra,Grade,Emblema")
def _(q):
    f = q.folha(T); f.pol([[18, 41], [17, 30], [20, 21], [28, 15], [38, 15], [46, 20], [48.6, 28], [40, 30], [36, 34], [37, 42], [30, 46], [23, 46]], 1, liso=1); f.pinta(f.mfio(curva([18, 31], [24, 15.4], [47, 21]), 2.6), 2); f.elip(30.6, 38, 2.2, 2.4, "#0e1016", fino=1, liso=1)
    for P in ([[38, 33], [52, 33], [53, 44], [48, 50], [38, 45]], [[38, 38.6], [53, 38.6]], [[38, 43], [52.6, 44]], [[46.6, 33], [47, 50]], [[52, 33], [48, 28]]): f.fio(P, 1.7, 3, liso=1)
    f.pinta(f.mpol([[23, 33], [31, 24], [29.4, 28.6], [35, 27], [27, 36.4], [28.6, 31.6]]), 4); f.acende(f.mfio([[27, 31], [31, 28]], .9), "#ffe27a")

@peca(T, "sirene", "Capacete sirene", LEND, "#2b2d34 #e8b820 #8e949c", "Casco,Faixa,Metal")
def _(q):
    f = q.folha(T); m = copa(f, 18.6, 48, 18, 1, 37, 31, 2.7, liso=1); f.pol([[20, 35], [30, 34], [31, 43], [24, 44]], 1, liso=1, l=-.06); f.pinta(m & (np.abs(f.Y - 29.6 + (f.X - 33) * .16) < 2), 2); f.pinta(m & (np.abs(f.Y - 29.6 + (f.X - 33) * .16) < 2) & (np.floor((f.X + f.Y) / 3) % 2 == 0), "#15161a"); f.caixa(24, 15.4, 20, 4, 3, q=1, liso=1)
    f.acende(f.mcaixa(24.6, 7, 9, 8.6, 3), "#ff2a22", 1); f.acende(f.mcaixa(34.6, 7, 9, 8.6, 3), "#2a6aff", 1); f.acende(f.mfio([[27, 9.4], [27, 13]], 1.6), "#ffd0c0"); f.acende(f.mfio([[37, 9.4], [37, 13]], 1.6), "#d0e4ff"); f.fio(curva([22, 34], [12, 28], [15, 14]), 1.3, 3, fino=1); f.fio([[29, 43], [34, 48], [39, 49]], 1.3, 1, fino=1)

@peca(T, "onca", "Cabeça de onça-pintada", LEND, "#d89a3c #f0dcb4 #1c1410 #b8443c", "Pelo,Focinho,Mancha,Boca")
def _(q):
    f = q.folha(T); f.pol([[19, 24], [17, 14], [22, 12], [27, 18]], 1); f.pol([[20, 21], [19.4, 15.6], [22, 14.4], [25, 18]], 4, fino=1, l=-.12); f.pol([[16, 47], [15, 32], [18, 22], [26, 16], [37, 15.4], [46, 18], [56, 23], [58, 27], [55, 30.4], [45, 31], [38, 31], [34, 36], [33, 45], [27, 51], [19, 53]], 1); f.pinta(f.mpol([[46, 24], [57, 25], [58, 28], [54, 30.4], [45, 31], [44, 28]]), 2); f.caixa(54.6, 22.4, 3.6, 2.6, 3, q=1, fino=1)
    f.fio([[45, 31], [55, 30.6]], 1.2, 4, fino=1)
    for x in (47, 53): f.pol([[x, 30.4], [x + 2.4, 30.2], [x + 1.4, 35.6]], "#f8f2e0", liso=1, fino=1, l=.1)
    f.pol([[43, 20.6], [48, 21.6], [47, 24], [43, 23.4]], 3, fino=1); f.acende(f.mpol([[44, 21.4], [47.4, 22], [46.6, 23.4], [44, 23]]), "#c8ff4a"); f.pt(45, 22, "#101010")
    for x, y in [(22, 27), (27, 21), (33, 18.6), (38, 19.4), (30, 26), (36, 25), (24, 33), (19.6, 36), (28, 32), (22, 41), (28, 39), (24, 47), (19, 45), (34, 30)]: f.pinta(f.melip(x, y, 2.3, 1.9, .3, 1), 3); f.pinta(f.melip(x, y, 1, .8), "#9a5e1e")
    for y in (26.6, 28.4): f.fio([[51, y], [47, y + .4]], .7, 3, fino=1)

# ---------- presentes (fora das 150: não têm preço, saem por resgate) ----------
@peca(T, "natal", "Gorro de Natal da Quebrada", ROXA, "#c81e26 #f1ece0 #2f7a3a #e6b23a", "Veludo,Pelo,Azevinho,Guizo")
def _(q):
    f = q.folha(T); v = lambda x, y: x * .55 + y * .35
    f.pol([[20, 32], [20, 24], [16, 16], [15, 9], [20, 4.5], [28, 5], [37, 10], [44, 18], [47, 28], [46, 31]], 1, dobra=v)                 # corpo do gorro, caindo para trás
    f.fio(curva([44, 25], [34, 13], [19, 8]), 1.1, 1, l=-.3, fino=1); f.fio(curva([38, 29], [30, 19], [18, 13]), 1.1, 1, l=-.26, fino=1); f.fio(curva([41, 16], [33, 8], [22, 6]), 1.2, 1, l=.24, fino=1)
    s = q.solto("cabeca", "pendulo", pivo=(41, 11)); s.pol([[43, 6], [35, 9], [30, 17], [27.5, 28], [33.5, 30], [37, 24], [42, 16]], 1, dobra=v); s.fio(curva([40, 9], [33, 15], [30.5, 27]), 1.1, 1, l=-.28, fino=1)  # ponta que balança
    s.elip(29.6, 33, 5.2, 5, 2); [s.elip(29.6 + np.cos(a) * 4.4, 33 + np.sin(a) * 4.2, 1.7, 1.6, 2, l=.05 * np.cos(a) - .1 * np.sin(a), fino=1) for a in np.arange(0, 6.2, .78)]
    for i in range(10): x = 18.6 + i * 3.2; y = 34.4 - i * .5 + (i % 2) * .5; f.elip(x, y, 2.9, 3.5, 2, l=.02)                               # barra de pelo, em tufos
    f.fio([[18, 33.4], [46.4, 29]], 4.2, 2, l=.08, fino=1); f.escurece(f.mfio([[17, 37.4], [49, 32.6]], 1.6) & (f.Y > 30), .72)
    for a, b, c in [((37, 31), (30, 24), (28, 30)), ((37, 31), (43, 23.6), (46, 28.6))]: f.pol(curva(a, b, c) + curva(c, (33 if c[0] < 37 else 42, 33.4), a), 3, fino=1, l=.06); f.fio([a, c], .8, 3, l=-.3, fino=1)  # azevinho
    for x, y in [(36, 30), (38.6, 30.6), (37, 33)]: f.elip(x, y, 1.7, 1.7, 4, liso=1, fino=1, l=.1); f.pt(x - .6, y - .8, "#fff6d0")
