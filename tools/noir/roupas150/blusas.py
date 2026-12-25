"""30 blusas. Tronco (48 x 50), braço (30 x 42), antebraço (26 x 38). Pedaço que pende da cintura é solto, na folha de 120 x 130."""
import numpy as np
from base import peca, curva, ruido

COMUM, ROXA, LEND = 0, 2, 4
B = "blusa"
def base(q, art="cima-jaqueta", partes=("peito", "braco", "ante"), z=None, nitido=1.): return [q.corte(art, p, z, nitido) for p in partes]
def linha(g, P, c, e=1., f=1.): g.pinta(g.mfio(P, e), c, f)
def ziper(f, c, x=30): linha(f, [[27, 12], [x, 20], [x + .6, 32], [x + .4, 45]], c, 1.1)
def punho(a, c, y=29.6): a.pinta(a.Y > y, c)
def barra(f, c, y=41): f.pinta(f.Y > y, c)
def gomos(g, ys, k=.55):
    for y in ys: d = g.Y - y + np.sin(g.X * .5) * .5; g.escurece(np.abs(d) < .55, k); g.pinta((d > .6) & (d < 1.7) & (g.Z == 1), 1, 1.28)
def saia(q, c, y1=108, larg=1., atras=1, fis="pano", x0=42, x1=69, dobra=1.):
    """aba que desce da cintura até y1: uma metade atrás das pernas e a da frente por cima"""
    s = q.solto("bacia", fis, apos="bacia", atras=0, pivo=(56, 80)); k = 5 * larg
    s.pol([[x0, 78], [x1, 78], [x1 + k * .7, y1 - 2], [56, y1], [x0 - k, y1 - 1]], c, dobra=lambda x, y: (x * .95 + (y - 80) * (x - 56) * -.012) * dobra); return s
def lapela(f, c, y=26): f.pol([[16, 11], [20, 8.6], [25, 12], [30, y], [25, y - 5], [18.6, 16.4]], c, l=.08, liso=1)
def rebite(g, x, y, c): g.pt(x, y, c, 1.35); g.pt(x, y + 1, c, .6)

# ---------- comuns ----------
@peca(B, "puffer", "Jaqueta puffer", COMUM, "#d8622a #26282e", "Nylon,Zíper e barra")
def _(q):
    f, b, a = base(q, nitido=.6); gomos(f, (15, 21, 27, 33, 39)); gomos(b, (8, 14, 20, 26, 32)); gomos(a, (6, 12, 18, 24)); f.fio([[15, 10.6], [21, 11.6], [27.4, 11]], 5.4, 1, l=.08, liso=1); ziper(f, 2); barra(f, 2, 42); punho(a, 2)
@peca(B, "colete-puffer", "Colete acolchoado", COMUM, "#2f5f4c #d9b04a", "Nylon,Detalhe")
def _(q):
    f, = base(q, "cima-jaqueta", ("peito",), nitido=.6); f.pinta(f.Y < 19.6, 2); gomos(f, (19.6, 26, 32, 38)); f.fio([[15, 10.6], [21, 11.6], [27.4, 11]], 5, 1, liso=1); ziper(f, 2); f.escurece(f.mpol([[17, 34], [23, 33], [23.6, 35], [17.4, 36]]), .5)
@peca(B, "cardiga", "Cardigã do vô", COMUM, "#7a4a30 #e2d2a8 #3a2418", "Lã,Losangos,Botão")
def _(q):
    f, b, a = base(q, "cima-moletom")
    for g in (f, b, a): g.pinta((np.floor(g.X) % 3 == 0), 1, .78)
    for y in (18, 25, 32): f.pinta(np.abs(f.X - 20) + np.abs(f.Y - y) * .8 < 2.8, 2); f.pinta(np.abs(f.X - 20) + np.abs(f.Y - y) * .8 < 1.1, 3)
    linha(f, [[20, 11], [25, 17], [30, 25], [30.6, 45]], 2, 2.6); [f.pt(30, y, 3) for y in (28, 33, 38, 43)]; barra(f, 3, 42.6); punho(a, 3, 30.6); b.pol([[10, 30], [18, 30], [18, 38], [10, 38]], 3, so=b.m)
@peca(B, "canguru", "Moletom sem manga", COMUM, "#8d9198 #e8483a #f0ece2", "Moletom,Bolso,Cordão")
def _(q):
    f, = base(q, "cima-moletom", ("peito",)); f.pinta(f.mpol([[18, 31], [29, 31], [32, 40], [15, 40]]), 2); f.pinta(np.abs(f.X - (15 + ruido(f.Y, 1, 2) * 1.5)) < .7, 3, .9); f.elip(17.6, 11.4, 6.4, 4.4, 1, g=.25, dobra=lambda x, y: y * 1.4); s = q.solto("peito", "pendulo", pivo=(63, 53)); s.fio([[63, 53], [63.6, 62]], 1.1, 3, fino=1); s.pt(63.6, 63, 2)
@peca(B, "jaleco", "Jaleco do postinho", COMUM, "#e6ebe8 #3a8a9a #c23a3a", "Jaleco,Caneta,Crachá")
def _(q):
    f, b, a = base(q, "cima-social"); s = saia(q, 1, 104, .7); linha(s, [[66, 80], [68, 103]], 1, 1, .6); s.caixa(46, 84, 9, 9, 1, l=.06, so=s.m); s.escurece(s.mcaixa(46, 84, 9, 1.4), .7)
    lapela(f, 1); f.caixa(23, 25, 5, 6, 1, l=.1); f.escurece(f.mcaixa(23, 25, 5, 1.2), .7); f.pt(24, 24, 2); f.pt(24, 23, 2); f.pt(26, 24, 3); f.caixa(16, 24, 4, 5.4, 3, liso=1); f.pt(17, 26, "#ffffff"); f.pt(18, 26, "#ffffff")
@peca(B, "avental", "Churrasqueiro da laje", COMUM, "#a8322a #f0e6cc #3a2a22", "Avental,Estampa,Tira")
def _(q):
    f = q.folha("peito"); m = q.corte("cima-camiseta", "peito"); q.p["peito"] = m; m.apaga(~(m.mpol([[21, 15], [36, 13], [36, 46], [17, 46], [16, 31]]) | m.mfio([[17, 9], [23, 15]], 1.8) | m.mfio([[9, 32], [17, 32]], 1.8))); m.pinta(m.mfio([[17, 9], [23, 15]], 1.8) | m.mfio([[9, 32], [17, 32]], 1.8), 3)
    m.pinta(m.melip(27, 24, 4.6, 3.6), 2); m.pinta(m.mfio([[24, 24], [30, 24]], .8), 1); m.pinta(m.mfio([[27, 27], [27, 33]], 1.4), 2); s = saia(q, 1, 106, .5, x0=50, x1=69); s.caixa(54, 85, 11, 8, 2, so=s.m); s.escurece(s.mcaixa(54, 85, 11, 1.2), .6)
@peca(B, "jardineira", "Peitilho de jardineira", COMUM, "#3f5f8c #d8a640 #28405f", "Jeans,Fivela,Costura")
def _(q):
    m = q.corte("cima-camiseta", "peito"); m.apaga(~(m.mpol([[21, 21], [36, 20], [36, 46], [8, 46], [8, 37], [16, 34]]) | m.mfio([[17, 9], [22, 16], [24, 24]], 3.4) | m.mfio([[15, 9], [11, 22], [10, 38]], 3)))
    linha(m, [[21, 22], [32, 21.4]], 3); linha(m, [[17, 35], [21, 23]], 3); m.caixa(22, 20, 4, 4, 2, liso=1, l=.12); m.caixa(24, 28, 7, 7, 1, l=.1, so=m.m); linha(m, [[24, 28.5], [31, 28.5]], 2); linha(m, [[27, 29], [27, 35]], 2, .8); barra(m, 3, 43)
@peca(B, "capa-chuva", "Capa de chuva amarela", COMUM, "#e8c020 #5a4a1a #eef4f0", "Capa,Botão,Faixa")
def _(q):
    f, b, a = base(q, "cima-cortavento", nitido=.7); f.elip(16.6, 11.6, 7, 4.6, 1, g=.3, dobra=lambda x, y: y); ziper(f, 2); [f.pt(28, y, 2, 1.2) for y in (17, 24, 31, 38)]; s = saia(q, 1, 102, 1.1); linha(s, [[40, 97], [56, 98.4], [71, 97]], 3, 1.6); linha(b, [[7, 29], [21, 29]], 3, 2); punho(a, 2, 31)
@peca(B, "salva-vidas", "Colete salva-vidas", COMUM, "#ee6a1e #22252c #f2f2e8", "Colete,Fita,Refletivo")
def _(q):
    f, = base(q, "cima-colete", ("peito",), nitido=.5); f.elip(17, 12, 6, 4, 1, liso=1); f.pol([[21, 12], [29, 13], [32, 22], [32.6, 40], [23, 40], [22, 24]], 1, l=.06, liso=1); f.pol([[9, 15], [19, 13], [20, 40], [11, 40]], 1, liso=1, so=f.m)
    for y in (22, 34): linha(f, [[9, y], [33, y]], 2, 2.6); f.caixa(26, y - 1.8, 4, 3.6, "#c8ccd0", liso=1)
    linha(f, [[12, 28], [18, 28]], 3, 2.4); linha(f, [[24, 28], [31, 28]], 3, 2.4)
@peca(B, "bomber", "Jaqueta bomber", COMUM, "#4d5a36 #e07a28 #2b301f", "Nylon,Forro,Punho")
def _(q):
    f, b, a = base(q, "cima-jaqueta"); f.pol([[23, 11], [27.6, 12], [32, 22], [32.4, 43], [28.6, 43], [28.6, 24]], 2, liso=1); f.fio([[15, 10.4], [21, 11.8], [26.4, 11.6]], 3.4, 3, dobra=lambda x, y: x * 3); f.pinta((f.Y > 40.4) & (f.Z == 1), 3); f.escurece((f.Y > 40.4) & (np.floor(f.X) % 2 == 0), .75); punho(a, 3, 29); b.pol([[10, 13], [18, 12], [18, 19], [10, 20]], 1, l=.1); linha(b, [[10, 14], [18, 13]], 2, 1.2); linha(b, [[17, 13], [17, 18]], "#c8ccd0", 1)

# ---------- roxas ----------
@peca(B, "sobretudo", "Sobretudo noir", ROXA, "#3a332c #14110f #a88a50", "Lã,Gola,Botão")
def _(q):
    f, b, a = base(q, "cima-couro"); s = saia(q, 1, 122, .9); s.escurece(s.mfio([[53, 90], [51, 122]], 1.4), .45); lapela(f, 2, 27); f.fio([[14, 9.6], [18, 8.6], [21, 11]], 4, 2, liso=1); [rebite(f, x, y, 3) for y in (29, 35) for x in (25, 30)]; linha(f, [[9, 41], [33, 41]], 2, 2.6); f.caixa(27, 39.4, 4, 3.4, 3, liso=1); linha(b, [[9, 8], [19, 7]], 2, 1.6); punho(a, 2, 28)
@peca(B, "parka", "Parka de pelo", ROXA, "#5f6a4a #c8a878 #2c3024", "Lona,Pelo,Bolso")
def _(q):
    f, b, a = base(q, "cima-cortavento"); s = saia(q, 1, 96, .6); s.caixa(45, 82, 9, 9, 1, l=.08, so=s.m); linha(s, [[45, 84.6], [54, 84.6]], 3, 1.2)
    P = [[9, 13], [13, 9.6], [18, 8.6], [23, 10.4], [28, 14]]; f.fio(P, 6.4, 2); [f.pt(x + np.sin(i * 2.3), y - 3.6 + (i % 3) * 3, 2, 1.3 if i % 2 else .7) for i, (x, y) in enumerate(np.array(P).repeat(3, 0) + np.tile([[-1.4, 0], [0, 0], [1.6, 0]], (5, 1)))]
    ziper(f, 3); f.caixa(20, 20, 7, 7, 1, l=.1); linha(f, [[20, 22], [27, 22]], 3); f.pinta(np.abs(f.Y - 38) < .8, 3); punho(a, 3, 30)
@peca(B, "blazer", "Blazer de risca", ROXA, "#28304a #8d9ac0 #f0ead8 #a02a34", "Lã,Risca,Camisa,Lenço")
def _(q):
    f, b, a = base(q, "cima-social")
    for g in (f, b, a): g.pinta(np.floor(g.X) % 4 == 1, 2, .85)
    f.pol([[24, 11], [29, 12], [33, 24], [31.6, 30], [28, 24]], 3, liso=1); linha(f, [[30, 14], [31.6, 27]], 4, 1.8); f.pol([[16, 10], [21, 8.6], [25, 13], [30, 29], [24, 22], [25, 19], [18, 15]], 1, l=.12, liso=1); f.pol([[20, 23.4], [24, 21], [24.4, 25], [20, 25]], 4, l=.1); [f.pt(29.6, y, 2, 1.4) for y in (33, 38)]; punho(a, 3, 32.6); [a.pt(16, y, 2, 1.3) for y in (27, 29, 31)]
@peca(B, "quimono", "Quimono de treino", ROXA, "#ece6d8 #1a1a20 #b52a2a", "Pano,Faixa preta,Bordado")
def _(q):
    f, b, a = base(q, "cima-moletom"); m = (np.floor(f.X + f.Y) % 3 == 0); f.escurece(m & (f.Y < 36), .92); f.fio([[16, 10], [22, 14], [30, 27], [28, 37]], 3.6, 1, l=.1, liso=1); linha(f, [[16, 12], [21, 16], [28, 27], [26, 37]], 1, .9, .55); f.fio([[9, 37], [33, 37]], 3.6, 2, liso=1, so=f.m)
    s = q.solto("bacia", "pano", apos="bacia", pivo=(62, 78)); s.pol([[60, 77], [64, 77], [66, 93], [62, 94]], 2); s.pol([[62, 77], [66, 77], [71, 90], [67, 92]], 2, l=.1); s.pinta(s.Y > 88, 3); s.elip(63, 77.6, 3, 2.6, 2, liso=1, l=.14); s2 = saia(q, 1, 92, .4); q.soltos.reverse(); b.pinta(b.mcaixa(10, 11, 8, 7), 3); b.pinta(b.mcaixa(12, 13, 4, 3), 1); a.apaga(a.Y > 27)
@peca(B, "piloto", "Jaqueta de corrida", ROXA, "#c01e24 #f4f0e6 #16171c #f0b820", "Corpo,Faixa,Gola,Patrocínio")
def _(q):
    f, b, a = base(q, "cima-couro", nitido=.8); f.pinta(f.mpol([[9, 21], [34, 16], [34, 23], [9, 28]]), 2); f.pinta((np.floor(f.X / 2) + np.floor(f.Y / 2)) % 2 == 0, 2) if 0 else None; f.pinta(f.Y > 34, 3); m = (f.Y > 34) & (f.Y < 38); f.pinta(m & ((np.floor(f.X / 2) + np.floor(f.Y / 2)) % 2 == 0), 2); f.fio([[15, 10], [21, 11.6], [26.6, 11.4]], 3.6, 3, liso=1); ziper(f, 3); f.caixa(22, 24.6, 7, 3.6, 4, liso=1); f.caixa(12, 14, 5, 3, 4, liso=1, so=f.m)
    b.pinta((b.X > 12) & (b.X < 18), 2); b.pinta((b.X > 14) & (b.X < 16), 3); b.caixa(10.6, 13, 8, 4, 4, liso=1); a.pinta((a.X > 10.4) & (a.X < 16), 2); a.pinta((a.X > 12.4) & (a.X < 14), 3); punho(a, 3, 31)
@peca(B, "tricot", "Tricô de trança", ROXA, "#d8cbb0 #8a6a48", "Lã,Couro")
def _(q):
    f, b, a = base(q, "cima-moletom", nitido=.6); f.fio([[15, 10.6], [21, 12], [27, 11]], 5.6, 1, dobra=lambda x, y: x * 3, l=.06)
    for g, xs in ((f, (15, 21, 27)), (b, (11, 17)), (a, (10, 15))):
        for x in xs: d = np.abs(g.X - x - 1.5 * np.sin(g.Y * .8)); e = np.abs(g.X - x + 1.5 * np.sin(g.Y * .8)); g.pinta(d < .9, 1, 1.35); g.pinta((e < .9) & (d >= .9), 1, 1.12); g.pinta((d >= .9) & (e >= .9) & (np.abs(g.X - x) < 2.8), 1, .6)
    barra(f, 1, 41.6); f.escurece((f.Y > 41.6) & (np.floor(f.X) % 2 == 0), .66); a.pinta((a.Y > 29.6), 1, .9); a.escurece((a.Y > 29.6) & (np.floor(a.X) % 2 == 0), .66); a.elip(9, 5, 4, 5, 2, so=a.m); b.elip(9.4, 35, 4, 5, 2, so=b.m)
@peca(B, "aviador", "Jaqueta de aviador", ROXA, "#5a3420 #e0cda4 #2c1810", "Couro,Lã de carneiro,Correia")
def _(q):
    f, b, a = base(q, "cima-couro"); 
    def la(g, m, s): g.forma(m & g.m if s else m, 2, vol=.5); g.escurece(m & (ruido(g.X, g.Y, 4) > .7), .8)
    la(f, f.mpol([[12, 13], [15, 7.6], [21, 7.6], [28, 13], [31.6, 22], [27, 23], [22, 17], [14, 16]]), 0); linha(f, [[29, 23], [31, 45]], 2, 2.2); la(f, f.Y > 40.6, 1); la(a, a.Y > 27.6, 1); linha(f, [[21, 25], [28, 34]], 3, 1.4); linha(b, [[8, 9], [20, 8]], 3, 1.4); f.pt(24, 29, "#d8c890", 1.2); f.pt(26, 32, "#d8c890", 1.2); b.pol([[10, 14], [18, 13], [17, 20], [14, 22], [11, 20]], 2, liso=1); b.pt(14, 16, 3); b.pt(13, 17, 3); b.pt(15, 17, 3)
@peca(B, "retalhos", "Jaqueta de retalhos", ROXA, "#3a5a80 #a83a34 #d8a83a #4a7a4a #d8ccb0", "Jeans,Retalho 1,Retalho 2,Retalho 3,Linha")
def _(q):
    f, b, a = base(q)
    for g, s in ((f, 1), (b, 7), (a, 12)):
        i, j = np.floor((g.X + np.floor(g.Y / 7) * 3) / 7), np.floor(g.Y / 7); k = np.floor(ruido(i, j, s) * 4); u, v = np.floor(g.X + j * 3) % 7, np.floor(g.Y) % 7
        for c in range(4): g.pinta(k == c, c + 1)
        g.pinta((k == 1) & ((u == 3) | (v == 3)), 5, .8); g.pinta((k == 3) & (u % 2 == 0) & (v % 2 == 0), 5, .9); g.escurece((u == 0) | (v == 0), .55); g.pinta(((u == 1) & (v % 2 == 0)) | ((v == 1) & (u % 2 == 0)), 5)
    ziper(f, 3); f.fio([[15, 10.6], [21, 12], [27, 11.4]], 3, 1, liso=1)
@peca(B, "balistico", "Colete de placa", ROXA, "#4a4d3a #1c1d1a #b8b090", "Lona,Carregador,Etiqueta")
def _(q):
    f, = base(q, "cima-colete", ("peito",), nitido=.7); f.pol([[17, 13], [30, 14], [33.4, 20], [33.6, 40], [16, 40]], 1, l=.05)
    for y in (19, 22, 25): f.escurece(f.mfio([[17, y], [33, y]], .8), .6)
    f.caixa(20, 17.6, 8, 3.4, 3, liso=1); f.escurece(f.mfio([[21, 19.4], [27, 19.4]], .9), .4)
    for x in (18, 23.4, 28.8): f.caixa(x, 28, 4.6, 9.6, 2, liso=1, l=.06); f.caixa(x, 28, 4.6, 3.6, 1, l=.14, liso=1); f.pt(x + 2, 31, 3)
    f.fio([[9, 34], [17, 34]], 5, 1, so=f.m); f.fio([[13, 9.6], [19, 8.6], [22, 14]], 3.4, 1, liso=1); f.caixa(11, 18, 4, 8, 2, liso=1, so=f.m); s = q.solto("peito", "mola", pivo=(46, 60), atras=1); s.fio([[46, 60], [44, 36]], 1.1, 2, fino=1)
@peca(B, "poncho", "Poncho do sertão", ROXA, "#8a3a2a #e0b85a #2a6a6a #ece0c4", "Fundo,Listra 1,Listra 2,Franja")
def _(q):
    s = q.solto("peito", "pano", pivo=(56, 52)); s.pol([[48, 49], [63, 49], [72, 60], [75, 84], [64, 87], [56, 91], [48, 87], [37, 84], [40, 60]], 1, dobra=lambda x, y: (x - 56) * .8)
    for y, c, e in ((62, 2, 2.4), (66, 3, 3), (70, 2, 1.4), (79, 3, 1.6)): yy = s.Y - np.maximum(0, 9 - np.abs(s.X - 56)) * .35; s.pinta(np.abs(yy - y) < e / 2, c)
    yy = s.Y - np.maximum(0, 9 - np.abs(s.X - 56)) * .35; s.pinta((np.abs(yy - 74.6) < 2.2) & (np.abs((s.X % 6) - 3) < 2.4 - np.abs(yy - 74.6)), 4); s.pinta((yy > 81) & (np.floor(s.X) % 2 == 0), 4); s.apaga((yy > 82.6) & (np.floor(s.X) % 2 == 1)); s.fio([[49, 50], [56, 54], [63, 50]], 2, 2, liso=1)
    f = q.folha("peito"); f.caixa(16, 12, 2, 2, 1)

# ---------- lendárias ----------
@peca(B, "pele", "Casaco de pele do chefão", LEND, "#e8dcc8 #8a6a50 #d8a832", "Pelo,Mecha,Corrente")
def _(q):
    f, b, a = base(q, nitido=.4)
    def pelo(g, s):
        n = ruido(g.X // 2, g.Y // 3, s); g.pinta(n > .7, 1, 1.4); g.pinta(n < .24, 2, 1.1); g.escurece(ruido(g.X, g.Y, s + 1) > .86, .75); d = g.borda() & (ruido(g.X, g.Y, s + 2) > .55); g.apaga(d)
    s = saia(q, 1, 112, 1.2); pelo(s, 9); P = [[10, 16], [13, 10], [18, 7], [23, 9], [28, 15], [31, 26], [31.4, 45]]; f.fio(P, [9, 5], 1, l=.06); [pelo(g, i) for i, g in enumerate((f, b, a))]; a.elip(13, 30, 8, 5, 1, l=.05); pelo(a, 6)
    k = q.solto("peito", "pendulo", pivo=(60, 54)); k.fio(curva([54, 53], [58, 66], [66, 56]), 1.6, 3, liso=1); [k.escurece(k.mcaixa(x, 50, 1, 20), .6) for x in range(54, 68, 2)]; k.elip(60, 63, 2.6, 2.6, 3, liso=1, l=.12); k.acende(k.mcaixa(59, 61, 1, 1), "#fff6c8")
@peca(B, "fraque", "Fraque da meia-noite", LEND, "#15131c #7a1a2e #d8b050 #f0ead8", "Veludo,Colete,Ouro,Babado")
def _(q):
    f, b, a = base(q, "cima-social"); c = q.solto("bacia", "pano", atras=1, pivo=(47, 78)); c.pol([[42, 77], [56, 77], [52, 100], [44, 122], [40, 120], [38, 98]], 1, dobra=lambda x, y: x * 1.1); c.pinta(c.mpol([[50, 82], [54, 82], [51, 100], [44, 120], [43, 119]]), 2); linha(c, [[41, 80], [38, 98], [41, 120]], 3)
    f.pol([[24, 15], [31, 15], [33.6, 28], [33, 40], [27, 43], [26, 28]], 2, l=.06); [f.pt(31, y, 3, 1.3) for y in (26, 30, 34, 38)]; lapela(f, 1, 27); linha(f, [[20, 9], [25, 12], [30, 27], [28, 40]], 3); 
    for i, (x, y) in enumerate(((27, 12), (28.6, 15), (29.4, 18.4))): f.elip(x, y, 3.6, 2.2, 4, liso=1, l=.1)
    f.acende(f.mcaixa(28, 13, 1.4, 1.4), "#ff3a50"); a.elip(13, 30.6, 6, 2.6, 4, l=.1); linha(a, [[8, 26.4], [18, 26.4]], 3, 1.4); [linha(b, [[8, 7 + i * 1.8], [20, 6 + i * 1.8]], 3, .9) for i in range(2)]
@peca(B, "tachas", "Jaqueta punk de tachas", LEND, "#17161a #d0d4da #c82a3a", "Couro,Metal,Forro")
def _(q):
    f, b, a = base(q, "cima-couro"); f.pol([[23, 11], [27.6, 12], [31, 20], [30, 26], [26.6, 19]], 3, liso=1); lapela(f, 1, 25); linha(f, [[29, 24], [25, 34], [25.6, 45]], 2)
    [rebite(f, x, y, 2) for x, y in ((18, 13), (21, 15), (24, 18), (27, 22), (12, 38), (16, 38), (20, 38), (29, 38), (12, 34), (16, 34), (13, 22), (16, 25), (13, 28))]; f.pinta(f.mfio([[13, 20], [19, 28]], 1.2) | f.mfio([[19, 20], [13, 28]], 1.2), 3)
    for i in range(4): b.pol([[7.5 + i * 3.4, 9 - i % 2], [9 + i * 3.4, 1.4], [10.6 + i * 3.4, 9 - i % 2]], 2, liso=1, l=.1)
    [rebite(b, x, y, 2) for y in (13, 18, 23, 28) for x in (11, 15, 18)]; [linha(a, [[7, y], [19, y]], 2, 1.4) for y in (22, 26, 30)]; k = q.solto("bacia", "pendulo", pivo=(62, 78)); k.fio(curva([54, 80], [60, 96], [68, 80]), 1.4, 2, liso=1); [k.escurece(k.mcaixa(x, 70, 1, 30), .5) for x in range(54, 70, 2)]
@peca(B, "fanfarra", "Casaca da fanfarra", LEND, "#b81e2a #f0c040 #f4f0e4 #18183a", "Casaca,Galão,Correia,Gola")
def _(q):
    f, b, a = base(q, "cima-social"); [linha(f, curva([22, y], [27, y + 1.6], [33, y - .6]), 2, 1.6) for y in (17, 21.6, 26.2, 30.8, 35.4)]; [rebite(f, x, y, 2) for y in (17, 21, 26, 30, 35) for x in (22, 31)]; linha(f, [[14, 12], [31, 38]], 3, 2.6); linha(f, [[9, 40], [33, 40]], 3, 3); f.caixa(27, 38, 4.6, 4, 2, liso=1, l=.12); f.fio([[16, 10], [21, 11.6], [27, 11]], 3.4, 4, liso=1); linha(f, [[16, 11.8], [21, 13.4], [27, 12.6]], 2, .9)
    s = q.solto("braco", "mola", pivo=(55, 54)); s.elip(55, 53, 8, 3.4, 2, liso=1, l=.06); [s.fio([[48 + i * 2, 54], [47.4 + i * 2.15, 61.6]], 1.2, 2, l=-.1 + (i % 2) * .22, fino=1) for i in range(8)]; a.pinta(a.Y > 24, 4); linha(a, [[8, 25], [13, 21], [18, 25]], 2, 1.4); linha(a, [[8, 32], [18, 32]], 2, 1.4)
@peca(B, "led", "Jaqueta de LED", LEND, "#15171f #2a2f3e #9aa2b0", "Nylon,Painel,Metal")
def _(q):
    f, b, a = base(q, "cima-cortavento", nitido=.7); R, C = "#ff3ab0", "#2ae8ff"; f.pol([[13, 15], [21, 14], [23, 26], [20, 36], [12, 36]], 2, liso=1, so=f.m); f.fio([[14, 10], [20, 9.6], [26.6, 11.4]], 4.6, 2, liso=1); f.acende(f.mfio([[14, 11.6], [20, 11.6], [26, 13], [30, 21], [30.6, 45]], 1.1), C)
    for i, y in enumerate((18, 22, 26, 30, 34)): f.acende(f.mfio([[13.6, y], [13.6 + [4, 7, 5, 6, 3][i], y]], 1.2), R if i % 2 else C)
    f.acende(f.mfio([[10, 42.6], [33, 42.6]], 1.1), R); b.acende(b.mfio([[9, 10], [14, 14], [19, 10]], 1.2), C); b.acende(b.mfio([[9, 15], [14, 19], [19, 15]], 1.2), R); b.acende(b.mfio([[14, 21], [14, 37]], 1.1), C); a.acende(a.mfio([[13, 4], [13, 25]], 1.1), C); a.acende(a.mfio([[7, 28.6], [19, 28.6]], 1.2), R); punho(a, 2, 30)
@peca(B, "pneu", "Armadura de pneu", LEND, "#24252a #8a5a34 #d8482a", "Borracha,Ferrugem,Tinta")
def _(q):
    f, b, a = base(q, "cima-couro", nitido=.7)
    def pneu(g, P, e): g.fio(P, e, 1, liso=1, l=.12); t = g.mfio(P, e); g.escurece(t & ((np.floor(g.X + g.Y * .5) % 3) == 0), .55)
    for y in (17, 24, 31, 38): pneu(f, [[8, y], [20, y + 1.4], [35, y - .4]], 5.6)
    f.pol([[20, 18], [31, 18], [32, 30], [26, 34], [20, 30]], 2, l=.05); [rebite(f, x, y, "#c8c0b0") for x, y in ((21, 20), (30, 20), (22, 29), (30, 29))]; f.pinta(f.mfio([[22, 22], [30, 29]], 1.6) | f.mfio([[30, 22], [22, 29]], 1.6), 3)
    b.elip(14, 11, 10.6, 9, 1, liso=1, l=.1); b.escurece(b.melip(14, 11, 10.6, 9, 0, 3) & (np.floor(np.arctan2(b.Y - 11, b.X - 14) * 5) % 2 == 0), .5); b.elip(14, 11, 5.4, 4.6, 2, liso=1); b.elip(14, 11, 2, 1.8, "#c8c0b0", liso=1); [b.pol([[9 + i * 4, 4], [10.6 + i * 4, .2], [12 + i * 4, 4]], "#b8bcc2", liso=1) for i in range(3)]; [pneu(a, [[6, y], [20, y]], 4.4) for y in (8, 15, 22)]
@peca(B, "placas", "Armadura de placa de rua", LEND, "#d8b020 #1f6a3c #c8282a #e8e8e0 #6a6e76", "Placa 1,Placa 2,Placa 3,Letra,Metal")
def _(q):
    f, b, a = base(q, "cima-couro", z={1: 5}, nitido=.8)
    f.pol([[19, 13], [33, 14], [34, 27], [20, 28]], 2, liso=1); linha(f, [[21, 16.6], [32, 17.4]], 4, 1.4); linha(f, [[21, 20], [29, 20.6]], 4, 1.4); linha(f, [[22, 24.6], [31, 24.8]], 4, 1.2); f.pol([[27, 26], [34.6, 33.6], [27, 41], [19.4, 33.6]], 1, liso=1); f.pinta(f.mfio([[27, 30], [27, 34.6]], 2) | f.mcaixa(26, 36, 2, 2), "#17171a"); f.pol([[8, 17], [18, 15], [18, 30], [9, 32]], 3, liso=1, so=None); linha(f, [[9, 23.6], [17.6, 22.6]], 4, 2.6)
    t = np.arange(8) * np.pi / 4 + np.pi / 8; b.pol([[14 + 9.6 * np.cos(k), 12 + 9.4 * np.sin(k)] for k in t], 3, liso=1, l=.06); m = b.mpol([[14 + 9.6 * np.cos(k), 12 + 9.4 * np.sin(k)] for k in t]); b.pinta(b.borda(m), 4); linha(b, [[8.6, 12], [19.4, 12]], 4, 3); a.pol([[7, 6], [19, 6], [18, 27], [8, 27]], 1, liso=1); [a.pinta(a.mpol([[7, y + 4], [19, y], [19, y + 3], [7, y + 7]]), "#17171a") for y in (6, 13, 20)]
@peca(B, "onca", "Casaco de onça", LEND, "#d8963a #2a1810 #f0d8a0 #c02a4a", "Pelo,Pinta,Barriga,Forro")
def _(q):
    f, b, a = base(q, "cima-jaqueta", nitido=.6)
    def pintas(g, s):
        n = np.floor(g.Y / 5); u, v = (g.X + (n % 2) * 3) % 6 - 3, g.Y % 5 - 2.5; r = np.hypot(u, v); k = ruido(np.floor((g.X + (n % 2) * 3) / 6), n, s); an = np.arctan2(v, u); g.pinta((r < 2.4) & (r > 1.1) & (np.sin(an * 1.5 + k * 6) > -.6), 2); g.pinta(r <= 1.1, 1, .72)
    s = saia(q, 1, 104, .9); [pintas(g, i) for i, g in enumerate((f, b, a, s))]; f.pol([[24, 12], [28, 12.6], [32.6, 24], [32.6, 44], [29.6, 44], [29.6, 26]], 4, liso=1); f.fio([[11, 14], [15, 9.6], [21, 9.6], [27, 15], [30, 27]], [6, 3.4], 3); f.escurece(f.mfio([[11, 14], [15, 9.6], [21, 9.6], [27, 15], [30, 27]], 6) & (f.Z == 3) & (ruido(f.X, f.Y, 3) > .75), .75); a.fio([[7, 30], [19, 30]], 5, 3, so=a.m)
@peca(B, "mato", "Manto da mata", LEND, "#2f5a2c #6a9a3a #b8742a #3a2a1c", "Folha escura,Folha clara,Folha seca,Cipó")
def _(q):
    f, b, a = base(q, "cima-moletom", z={1: 4, 2: 4}); r = np.random.RandomState(11)
    def folhas(g, n, X, Y, k=1, dentro=0):
        for y in sorted(r.uniform(*Y, n)):
            x, t, s, c = r.uniform(*X), np.pi / 2 + r.uniform(-.7, .7), r.uniform(6, 9) * k, r.choice([1, 1, 2, 2, 3], p=[.3, .2, .2, .15, .15]); d = np.array([np.cos(t), np.sin(t)]); n_ = np.array([-d[1], d[0]]); p = np.array([x, y - s * .5]); g.pol([p, p + d * s * .4 + n_ * s * .3, p + d * s, p + d * s * .4 - n_ * s * .3], int(c), liso=1); g.escurece(g.mfio([p, p + d * s * .8], .7), .7)
    folhas(f, 40, (10, 33), (11, 44)); folhas(b, 20, (8, 20), (6, 36)); folhas(a, 14, (8, 18), (4, 28)); s = q.solto("bacia", "pano", apos="bacia", pivo=(56, 80)); folhas(s, 26, (42, 70), (80, 97), 1.25)
    for g, L in ((f, [(24, 22), (29, 33)]), (b, [(14, 12)])): [g.acende(g.mcaixa(x, y, 1.4, 1.4), "#b8ff5a") for x, y in L]
@peca(B, "manto-rei", "Manto do Rei do Morro", LEND, "#7a1226 #f0eadc #d8a82a #17131a", "Veludo,Arminho,Ouro,Pinta")
def _(q):
    f, b, a = base(q, "cima-social"); s = q.solto("peito", "pano", atras=1, pivo=(48, 54)); s.pol([[41, 51], [58, 51], [62, 80], [62, 122], [48, 125], [30, 122], [34, 84]], 1, dobra=lambda x, y: x * .75 - y * .05); m = (s.Y > 117) | s.mfio([[41, 52], [34, 84], [30, 122]], 4); s.pinta(m, 2); s.pinta(m & (ruido(s.X // 2, s.Y // 2, 3) > .8), 4); linha(s, [[33, 115.6], [62, 117]], 3, 1.4)
    linha(f, [[27, 14], [31, 26], [31, 45]], 3, 2.2); [f.pt(28, y, 3, 1.3) for y in (24, 29, 34, 39)]; f.fio([[8, 17], [13, 11], [19, 9.6], [25, 12.6], [30, 19]], 7.4, 2); m = f.mfio([[8, 17], [13, 11], [19, 9.6], [25, 12.6], [30, 19]], 7.4); [f.pinta(m & f.mcaixa(x, y, 1, 2), 4) for x, y in ((10, 14), (14, 11), (18, 8), (22, 11), (26, 15), (17, 12), (29, 19))]
    f.elip(29.4, 22.4, 2.8, 2.8, 3, liso=1, l=.1); f.acende(f.mcaixa(28.6, 21.6, 1.8, 1.8), "#4affa0"); b.elip(14, 9, 9.4, 5, 2); [b.pt(x, y, 4) for x, y in ((9, 8), (13, 10), (17, 7), (19, 11))]; a.pinta(a.Y > 26, 2); [a.pt(x, y, 4) for x, y in ((10, 28), (14, 30), (16, 27), (11, 32))]; linha(a, [[7, 26], [19, 26]], 3, 1.4)
