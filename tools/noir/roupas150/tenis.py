"""30 tênis. Pé na folha de 36 x 24 (calcanhar em x 6, bico em x 28, chão em y 23, tornozelo em x 8 a 17). Cano alto continua na canela (32 x 46)."""
import numpy as np
from base import peca, curva, ruido

COMUM, ROXA, LEND = 0, 2, 4
S = "pe"
def linha(g, P, c, e=1., f=1.): g.pinta(g.mfio(P, e), c, f)
def cabedal(f, c, alto=11, bico=28, y=20.6, gordo=0, **o):
    """corpo do tênis: calcanhar, boca no tornozelo, peito do pé descendo até o bico"""
    o.setdefault("liso", 1); o.setdefault("l", .05)
    return f.pol([[6.4 - gordo, alto + 1], [8, alto], [16.6, alto], [18.4, 14], [22, 15.6 - gordo], [bico - 1.4, 16.8 - gordo], [bico, 19], [bico, y], [6 - gordo, y], [5.8 - gordo, 16]], c, **o)
def sola(f, c, x0=5.6, x1=28.6, y0=20, y1=23, **o): o.setdefault("liso", 1); o.setdefault("l", .1); return f.pol([[x0, y0], [x1, y0], [x1 + .4, y0 + (y1 - y0) * .5], [x1 - 1, y1], [x0 + .4, y1], [x0 - .2, y0 + 1]], c, **o)
def cadarco(f, c, L=((16.4, 13), (18.4, 14.6), (20.6, 16)), t=2.4):
    for x, y in L: f.pinta(f.mfio([[x - t * .7, y + 1.6], [x + .8, y - .4]], 1.1), c, 1.15)
def lingua(f, c, x=16, y=9): f.pol([[x - 2, y + 1], [x + 2, y], [x + 3, y + 5], [x, y + 5]], c, liso=1, l=.08)

def rbt(g, x, y): g.pt(x, y, "#e8ecf2"); g.pt(x, y + 1, "#4a4e58")

# ---------- comuns ----------
@peca(S, "pista", "Tênis de skate", COMUM, "#2c2e36 #e8e4d8 #c89a5a", "Camurça,Faixa,Sola")
def _(q):
    f = q.folha("pe"); lingua(f, 2); cabedal(f, 1, 12, 29, gordo=.6, liso=0); sola(f, 3, 5, 29.4, 20); linha(f, [[7, 18.6], [13, 14.6], [17, 18], [23, 18.6]], 2, 1.3); cadarco(f, 2); linha(f, [[5, 20.6], [29, 20.6]], 2, 1)
@peca(S, "slip", "Slip-on xadrez", COMUM, "#e8e4d8 #18181c #b8242c", "Claro,Escuro,Etiqueta")
def _(q):
    f = q.folha("pe"); f.pol([[6.4, 14], [8, 12.4], [12, 14.6], [17, 13.4], [24, 16], [28, 18.6], [28, 21], [6, 21]], 1, liso=1); f.pinta((np.floor(f.X / 2) + np.floor(f.Y / 2)) % 2 == 0, 2); f.pinta(f.mpol([[11, 13], [16, 13], [17, 16], [13, 17]]), 2, 1.3); sola(f, 1, 5.8, 28.4, 20.4); f.pinta(f.mcaixa(6, 21, 2, 1.4), 3)
@peca(S, "futsal", "Tênis de futsal", COMUM, "#1f5fc0 #f4f2ea #f0c020 #b87a3a", "Couro,Listra,Detalhe,Sola")
def _(q):
    f = q.folha("pe"); lingua(f, 3, 16.4, 9.6); cabedal(f, 1, 13, 28); sola(f, 4, 6, 28, 21, 23); [linha(f, [[11 + i * 2.6, 20.6], [13.4 + i * 2.6, 14.4]], 2, 1.2) for i in range(3)]; f.pinta(f.mpol([[24, 16], [29, 16], [29, 21], [23, 21]]), 3); cadarco(f, 2, ((17.4, 14), (19.6, 15.4)))
@peca(S, "velcro", "Tênis de velcro", COMUM, "#e8e6de #3a7ac8 #d84a3a", "Couro,Fita 1,Fita 2")
def _(q):
    f = q.folha("pe"); cabedal(f, 1, 11.6, 28); sola(f, 1, 5.6, 28.6, 20.4, l=.2); f.pol([[9, 14.6], [17.6, 11.8], [18.6, 14.2], [10, 17.4]], 2, liso=1, l=.08); f.pol([[13, 18], [21.6, 14.6], [23, 17], [14.6, 20.4]], 3, liso=1, l=.08); f.pinta(f.mcaixa(6, 13, 2.4, 6), 2)
@peca(S, "retro", "Corredor retrô", COMUM, "#c8b88a #7a3a2a #e8a030 #efe8d4", "Nylon,Camurça,Raio,Entressola")
def _(q):
    f = q.folha("pe"); lingua(f, 3, 16, 9.6); cabedal(f, 1, 12.4, 28.4); f.pinta(f.mpol([[22, 14], [30, 15], [30, 21], [20, 21]]) | f.mpol([[5, 11], [9, 11], [11, 21], [5, 21]]), 2); linha(f, [[9, 20], [14, 15], [17, 19], [20, 16]], 3, 1.4); sola(f, 4, 4.6, 28.8, 19.8, 22); sola(f, 2, 4.8, 29, 21.8, 23, l=-.1); cadarco(f, 4)
@peca(S, "camurca", "Camurça de roda", COMUM, "#2f5a4a #f0ead8 #c8a040", "Camurça,Faixa,Cadarço")
def _(q):
    f = q.folha("pe"); lingua(f, 1, 16, 9); cabedal(f, 1, 12, 28.6, liso=0, dobra=lambda x, y: x * .6); f.pinta(f.mpol([[23, 15.6], [29, 16.4], [29, 20.6], [22, 20.6]]), 2); linha(f, [[23, 18], [29, 18.6]], 1, .9, .7); sola(f, 2, 5.6, 29, 20.2); [linha(f, [[x, 13 + i * 1.5], [x + 4, 14.6 + i * 1.5]], 3, 1.5) for i, x in enumerate((13, 15, 17))]; linha(f, [[7, 19], [12, 14], [15, 19]], 2, 1.6)
@peca(S, "cano-jeans", "Cano alto jeans", COMUM, "#4a6a94 #f0ece0 #c23a32", "Jeans,Borracha,Estrela")
def _(q):
    f = q.folha("pe"); f.pol([[7, 5], [17, 5], [18, 11], [22, 15], [28, 17.4], [28, 21], [6, 21], [6.6, 12]], 1, dobra=lambda x, y: x * 1.3 + y * .7); f.elip(26.4, 19, 3.2, 2.8, 2, liso=1, l=.14); sola(f, 2, 5.6, 28.6, 20.4, l=.12); linha(f, [[5.6, 21], [28.6, 21]], 3, .9); cadarco(f, 2, ((16.4, 6.6), (16.6, 9), (17.4, 11.4), (19.4, 13.6), (21.4, 15.4)), 2); f.elip(11, 10.6, 2.7, 2.7, 2, liso=1); f.pinta(np.abs(f.X - 11) + np.abs(f.Y - 10.6) < 1.7, 3)
@peca(S, "maratona", "Tênis de maratona", COMUM, "#e8462a #ffd23a #f6f4ee", "Malha,Espuma,Faixa")
def _(q):
    f = q.folha("pe"); f.pol([[5, 11], [9, 12], [16.6, 11.6], [20, 14.4], [27.6, 17], [28.6, 19], [6, 20]], 1, liso=1); f.escurece((np.floor(f.X) + np.floor(f.Y)) % 2 == 0, .86); f.pol([[3.6, 18.4], [28, 18.4], [31, 18], [28, 22], [24, 23], [6, 23], [4, 21.4]], 2, liso=1, l=.1); linha(f, [[4, 21], [28, 21.4]], 3, 1); linha(f, [[9, 18], [18, 14.6], [22, 18]], 3, 1.4); cadarco(f, 3, ((16.6, 13), (18.6, 14.4)))
@peca(S, "guerreiro", "Remendado de guerra", COMUM, "#6a6a62 #b8b4a8 #8a5a34", "Lona,Fita,Barro")
def _(q):
    f = q.folha("pe"); lingua(f, 1, 15, 9); cabedal(f, 1, 12, 27.6, liso=0); sola(f, 3, 5.8, 27.4, 20.4, l=-.05); [f.fio([[20.4 + i * 2.4, 14.8 + i * .5], [19.6 + i * 2.4, 21.6]], 2, 2, liso=1, l=(i % 2) * .16) for i in range(3)]; f.pol([[9, 14], [13.6, 13.6], [14, 17.6], [9.4, 18]], 3, l=.06); f.pinta((f.Y > 18) & (ruido(f.X, f.Y, 2) > .7), 3); linha(f, [[17, 12], [20, 9], [22, 11]], 2, 1); f.fio([[17, 12], [21, 9.6], [22.4, 12.4]], 1, 2, fino=1)
@peca(S, "trilha", "Bota de trilha leve", COMUM, "#7a6a3a #2a2a28 #e8a02a", "Nobuck,Borracha,Cordão")
def _(q):
    f = q.folha("pe"); cabedal(f, 1, 7, 28.4, liso=0); f.fio([[7, 7], [17, 7]], 2.4, 2, liso=1); f.pinta(f.mpol([[23.6, 14], [30, 15], [30, 21], [22, 21]]) | f.mpol([[4, 13], [9, 14], [10, 21], [4, 21]]), 2); sola(f, 2, 5, 28.8, 19.8, 22); [f.caixa(x, 21.6, 2.4, 1.6, 2, liso=1) for x in range(5, 28, 4)]; cadarco(f, 3, ((16.6, 8.6), (16.8, 11), (18, 13.2), (20.4, 15)))

# ---------- roxas ----------
@peca(S, "bolha", "Bolha de ar", ROXA, "#f0f0ec #2a3a8a #ff5a8a #8ae0f0", "Couro,Lateral,Detalhe,Bolha")
def _(q):
    f = q.folha("pe"); lingua(f, 3, 16, 8.6); cabedal(f, 1, 11, 28.6, 19.4); f.pinta(f.mpol([[9, 15], [21, 15.6], [27, 19.6], [8, 19.6]]), 2); linha(f, [[9, 17], [24, 18.4]], 3, 1); f.pol([[4.6, 18.8], [29, 18.8], [29.6, 21], [28, 23], [5.4, 23], [4, 21]], 1, liso=1); f.caixa(6, 19.6, 9.6, 2.6, 4, q=1, liso=1, l=.2); [f.pinta(f.mcaixa(x, 19.6, 1, 2.6), 3) for x in (8, 11, 14)]; f.pt(7, 20, "#ffffff"); f.pt(10, 20, "#ffffff"); cadarco(f, 3)
@peca(S, "tratorado", "Chunky tratorado", ROXA, "#d8d4e0 #8a6ad0 #2a2834 #f0c83a", "Malha,Recorte,Sola,Detalhe")
def _(q):
    f = q.folha("pe"); lingua(f, 4, 16, 7); cabedal(f, 1, 10, 28, 18, gordo=.8); f.pinta(f.mpol([[5, 10], [10, 11], [15, 17], [5, 18]]) | f.mpol([[22, 13], [30, 14], [30, 18], [20, 18]]), 2); f.pol([[3.6, 17], [12, 18.4], [18, 17], [29.6, 17], [31, 20], [29, 23.6], [4, 23.6], [2.6, 20]], 3, liso=1, l=.1); [linha(f, [[x, 18.6], [x + 2, 22.4]], 4 if x == 7 else 2, 1.2) for x in (7, 12, 17, 22, 26)]; cadarco(f, 4, ((16.4, 11.4), (18.6, 13), (20.8, 14.6)))
@peca(S, "quadra", "Cano alto de quadra", ROXA, "#c01e2a #f4f2ea #17171c #e8b830", "Couro,Painel,Ferragem,Detalhe")
def _(q):
    f = q.folha("pe"); lingua(f, 2, 15.6, 2.6); f.pol([[6.6, 4], [15.4, 5], [17, 10], [21, 14], [27, 16], [28.6, 19], [28, 20.6], [5.6, 20.6], [6.6, 12]], 1, liso=1); f.pinta(f.mpol([[8, 10], [14, 8], [20, 15], [18, 20], [9, 20]]) | f.mpol([[23, 14], [30, 15], [30, 20.6], [22.6, 20.6]]), 2); f.fio([[7, 7.4], [16.4, 9]], 2.2, 3, liso=1); f.pt(12, 8, 4, 1.4); f.elip(10.6, 5.4, 1.6, 1.2, 4, liso=1); sola(f, 2, 5.4, 28.8, 20, l=.16); linha(f, [[5.4, 22.6], [28, 22.6]], 1, 1); cadarco(f, 3, ((17, 11.4), (19, 13.4), (21, 15)))
@peca(S, "plataforma", "Plataforma da pista", ROXA, "#f060a8 #fff2f8 #4ad0c8 #f8d840", "Cetim,Sola,Listra 1,Listra 2")
def _(q):
    f = q.folha("pe"); f.pol([[6.4, 8], [16.6, 7.4], [19, 11], [24, 12.6], [27.4, 14.4], [27.4, 16], [6, 16]], 1, liso=1, l=.08); cadarco(f, 2, ((16.4, 9), (18.6, 10.6), (20.8, 12))); f.pol([[5, 15], [28, 15], [28.6, 18], [27, 23.6], [5.6, 23.6], [4.6, 18]], 2, liso=1, l=.12)
    for y, c in ((17, 3), (19, 4), (21, 1)): f.pinta(f.mfio([[5, y], [28, y]], 1.3), c)
    f.pinta(f.melip(10.6, 11.6, 2, 2), 4)
@peca(S, "society", "Chuteira society", ROXA, "#c8f02a #16181e #f03a7a", "Malha,Grafismo,Trava")
def _(q):
    f = q.folha("pe"); f.pol([[6.6, 6], [15.6, 6], [17.6, 11], [22, 14.6], [28, 17.4], [28.6, 20], [27, 21], [6, 21], [6.4, 13]], 1, liso=1, l=.06); f.pinta((f.Y < 9.4), 2); m = np.sin(f.X * .9 + f.Y * .6) + np.sin(f.X * .3 - f.Y * .8); f.pinta((m > .8) & (f.Y > 10), 2); linha(f, [[10, 19.6], [16, 13], [19, 19]], 3, 1.6); linha(f, [[6, 20.6], [28, 20.6]], 2, 1); [f.pol([[x, 21], [x + 2.4, 21], [x + 1.8, 23.4], [x + .4, 23.4]], 3, liso=1) for x in (7, 11, 19, 23, 26)]
@peca(S, "meia-tenis", "Meia com sola", ROXA, "#1c1c22 #f0f0ea #e84a2a", "Tricô,Sola,Risca")
def _(q):
    f = q.folha("pe"); k = q.folha("canela"); k.pol([[9, 30], [19, 30], [18.4, 42], [9, 42]], 1, dobra=lambda x, y: x * 3); k.pinta(k.mcaixa(5, 31.4, 20, 1.2) | k.mcaixa(5, 34, 20, 1.2), 3); f.pol([[6.6, 6], [16.6, 6], [18, 12], [23, 15.6], [28, 18], [28.4, 20.4], [6, 20.4], [6.4, 13]], 1, dobra=lambda x, y: y * 1.6 + x * .3); f.pol([[5, 19.4], [28.6, 19.4], [30, 20.6], [28, 23], [4.6, 23], [3.8, 21]], 2, liso=1, l=.12); linha(f, [[6, 21.6], [27, 21.6]], 3, 1); f.pinta(f.mcaixa(5, 11, 2.6, 5), 3)
@peca(S, "boxe", "Bota de boxe", ROXA, "#e8e4da #b01e2c #d8a830", "Couro,Vivo,Cadarço")
def _(q):
    f = q.folha("pe"); k = q.folha("canela"); k.pol([[8.4, 22], [19.6, 22], [19, 42], [9, 42]], 1, liso=1); k.pinta(k.Y < 24.6, 2); f.pol([[6.6, 6], [16.6, 6], [18, 11], [22, 14.6], [27.6, 17], [28, 20.6], [6, 20.6], [6.4, 12]], 1, liso=1); [k.pinta(k.mfio([[15, y], [19.6, y + 1.4]], 1), 3) for y in range(26, 42, 3)]; linha(f, [[7, 19], [12, 12], [12, 5]], 2, 1.6); linha(k, [[12, 42], [11.6, 24]], 2, 1.6); cadarco(f, 3, ((16.4, 8), (17, 10.6), (18.6, 13), (21, 14.8))); sola(f, 2, 5.8, 28, 20.6, 22.6)
@peca(S, "ziper", "Bota de zíper", ROXA, "#24202c #b8bcc6 #7a4ad8", "Couro,Zíper,Forro")
def _(q):
    f = q.folha("pe"); f.pol([[5, 3], [18, 3.6], [19, 6], [17.6, 11], [22, 14.6], [28, 16.4], [28.6, 20], [6, 20.4], [6.4, 11]], 1, l=.06, dobra=lambda x, y: y * .9); f.pol([[5, 3], [18, 3.6], [19, 6], [13, 7.4], [6, 6.4]], 3, liso=1, l=.1); m = f.mfio([[12, 7], [12.6, 14], [10, 20]], 1.8); f.pinta(m, 2); f.escurece(m & (np.floor(f.Y) % 2 == 0), .5); f.fio([[13, 7], [14.4, 10]], 1.2, 2, liso=1); sola(f, 1, 5.4, 28.8, 20, 23.4, l=.18); linha(f, [[5, 20.6], [28, 20.6]], 3, 1)
@peca(S, "tabi", "Tabi do dedão", ROXA, "#1a1c2a #c8a868 #b8283a", "Pano,Corda,Fecho")
def _(q):
    f = q.folha("pe"); k = q.folha("canela"); k.pol([[8, 26], [20, 26], [19, 42], [9, 42]], 1, dobra=lambda x, y: y * .8); [k.fio([[8, y], [20, y + 2]], 1.4, 2, liso=1) for y in (28, 33, 38)]; f.pol([[6.6, 6], [16.6, 6], [18, 12], [22, 15.6], [24.4, 17], [24.4, 21], [6, 21], [6.4, 13]], 1); f.pol([[23.4, 16.4], [27, 16], [28.6, 18.6], [28, 21], [23.6, 21]], 1, l=.16, liso=1); f.apaga(f.mcaixa(23, 16, 1, 2.4)); [f.pinta(f.mcaixa(8, y, 2.4, 1.4), 3) for y in (8, 11, 14)]; f.fio([[5.8, 21.8], [28, 21.8]], 2, 2, liso=1); f.escurece((f.Y > 20.8) & (np.floor(f.X) % 3 == 0), .6)
@peca(S, "tamanco", "Tamanco de borracha", ROXA, "#3ab86a #f8f4e8 #f0c02a #e84a6a", "Borracha,Forro,Enfeite 1,Enfeite 2")
def _(q):
    f = q.folha("pe"); f.pol([[13, 16], [16.6, 12.6], [22, 13], [28, 16], [29.4, 19.4], [28, 22.6], [6, 22.6], [5.4, 19.6], [12, 19.6]], 1, liso=1, l=.1); f.fio([[7, 18.6], [9, 14.6], [16, 14]], 1.8, 1, liso=1, l=.14); [f.pinta(f.mcaixa(x, y, 1.2, 1.2), 1, .4) for x, y in ((17, 15), (20, 15), (23, 16), (18.6, 17.6), (25.6, 18))]; f.elip(21.4, 17.6, 1.8, 1.8, 3, liso=1); f.elip(16, 14, 1.6, 1.6, 4, liso=1); linha(f, [[6, 20.4], [28, 20.4]], 2, .9)

# ---------- lendárias ----------
@peca(S, "mola", "Tênis de mola", LEND, "#e8e8ee #d02a3a #a8acb8", "Couro,Detalhe,Mola")
def _(q):
    f = q.folha("pe"); lingua(f, 2, 16, 5); f.pol([[6, 7.4], [16.6, 7], [19, 10], [24, 12], [28.6, 14.6], [28.6, 17], [5.6, 17]], 1, liso=1); f.pinta(f.mpol([[5, 6], [9.6, 8], [12, 17], [5, 17]]), 2); linha(f, [[12, 15.6], [19, 11.6], [25, 15.6]], 2, 1.3); f.caixa(5, 15.6, 24, 2, 2, liso=1); f.caixa(5, 21.6, 24, 1.8, 2, liso=1)
    for x in (7, 13, 21, 26): [f.fio([[x - 1.6, 18 + i * 1.4], [x + 1.6, 18.6 + i * 1.4]], 1.1, 3, liso=1, l=.15, fino=1) for i in range(3)]
    cadarco(f, 2, ((17, 8.6), (19.4, 10.2)))
@peca(S, "luz-pista", "Tênis de LED", LEND, "#17181f #2f3240", "Malha,Recorte")
def _(q):
    f = q.folha("pe"); lingua(f, 2, 16, 8); cabedal(f, 1, 11, 28.6, 19.4); f.pinta(f.mpol([[9, 13], [15, 13], [20, 19.4], [9, 19.4]]), 2); f.caixa(5, 19, 24.6, 4, 2, q=1.4, liso=1); f.acende(f.mfio([[5.4, 20.4], [29, 20.4]], 1), "#2ae8ff"); f.acende(f.mfio([[6, 22.4], [28, 22.4]], 1.1), "#ff3ad0"); f.acende(f.mfio([[8, 18], [13, 14.4], [17, 17.6], [24, 18]], 1), "#ff3ad0"); f.acende(f.mfio([[17, 10], [17.6, 12]], 1.2), "#2ae8ff"); f.acende(f.mcaixa(6, 13, 1.2, 4), "#2ae8ff")
@peca(S, "rodinha", "Patins de rua", LEND, "#f0ece0 #e8402e #f0b828 #2a2c34", "Bota,Faixa,Roda,Chassi")
def _(q):
    f = q.folha("pe"); k = q.folha("canela"); k.pol([[8, 28], [20, 28], [19, 42], [9, 42]], 1, liso=1); k.pinta((k.Y > 29) & (k.Y < 31), 2); k.pinta((k.Y > 32) & (k.Y < 34), 3); f.pol([[6.4, 3], [16.8, 3], [18, 8], [22, 11], [27.6, 13], [28.4, 16.6], [6, 16.6]], 1, liso=1); linha(f, [[7, 15], [13, 9], [17, 14.6], [25, 15]], 2, 1.8); cadarco(f, 2, ((16.4, 5), (17.4, 7.4), (19.6, 9.6), (22, 11.4))); f.caixa(5.6, 16, 23, 2.4, 4, liso=1); f.elip(27.6, 18, 1.8, 1.8, 2, liso=1)
    for x in (8.6, 14, 21, 26): f.elip(x, 20.8, 2.7, 2.6, 3, liso=1, l=.1); f.elip(x, 20.8, 1, 1, 4, liso=1)
@peca(S, "asas", "Tênis alado", LEND, "#f4f0e2 #d8a82a #8ac8f0", "Couro,Ouro,Pena")
def _(q):
    f = q.folha("pe"); lingua(f, 2, 16, 7); cabedal(f, 1, 9, 28.6, 20); f.pinta(f.mpol([[23, 14], [30, 15], [30, 20], [22, 20]]), 2); linha(f, [[7, 10], [16, 10]], 2, 1.8); sola(f, 2, 5.4, 28.8, 20); linha(f, [[6, 21], [28, 21]], 1, 1); cadarco(f, 2); f.acende(f.melip(19, 18, 1.2, 1.2), "#fff2a0")
    s = q.solto("pe", "mola", pivo=(54, 160)); [s.pol([[54, 161 - i * .4], [47 - i * 2.4, 155 - i * 3.4], [43 - i * 1.4, 149 - i * 3.6], [51 - i * .4, 153 - i * 2.4]], 1 if i % 2 == 0 else 3, liso=1, l=.12) for i in (2, 1, 0)]
@peca(S, "carbono", "Placa de carbono", LEND, "#15161a #ff6a1a #3a3d46", "Trama,Placa,Trama clara")
def _(q):
    f = q.folha("pe"); f.pol([[4, 9], [9, 11.4], [16.6, 10.6], [20, 14], [28, 16.6], [30, 18], [28, 19.4], [5, 19.4]], 1, liso=1); f.pinta(((np.floor(f.X) + np.floor(f.Y)) % 4 < 2), 3); f.pol([[3, 18], [18, 20], [29, 17.6], [32, 16.6], [30, 20.4], [22, 23], [4, 23]], 1, liso=1, l=.14); f.acende(f.mfio([[3.4, 19.4], [12, 21.4], [22, 20.4], [31, 17.4]], 1.1), "#ff7a2a"); f.pol([[9, 17], [15, 13], [17, 13], [13, 18]], 2, liso=1, l=.12); cadarco(f, 2, ((16.8, 12), (19, 13.6)))
@peca(S, "gel", "Gel radioativo", LEND, "#23262a #3a4a2a #d8e8c0", "Borracha,Recorte,Cadarço")
def _(q):
    f = q.folha("pe"); lingua(f, 2, 16, 8); cabedal(f, 1, 11, 28.4, 18); f.pinta(f.mpol([[9, 13], [20, 15], [26, 18], [8, 18]]), 2); f.pol([[4, 17.4], [29, 17.4], [30.4, 20], [28, 23.4], [5, 23.4], [3.4, 20]], 2, liso=1); m = f.mpol([[5, 18.4], [28.6, 18.4], [29, 20], [27, 22.4], [6, 22.4], [4.6, 20]]); f.acende(m, "#6aff3a"); f.acende(m & (ruido(f.X, f.Y, 3) > .8), "#d8ffa0"); f.acende(m & (f.Y > 21), "#2ab81a"); cadarco(f, 3); f.acende(f.mfio([[23, 23], [23, 24]], 1.4), "#6aff3a"); f.acende(f.mcaixa(10, 15, 2, 2), "#6aff3a")
@peca(S, "autolaco", "Tênis do futuro", LEND, "#c8ccd6 #7a808e #e8ecf2", "Casco,Junta,Placa")
def _(q):
    f = q.folha("pe"); f.pol([[6, 2.4], [17, 3], [18.6, 9], [23, 13], [28, 15.4], [29.4, 19], [28.6, 22.6], [5, 22.6], [5.6, 12]], 1, liso=1); f.pol([[8, 9], [15, 8], [21, 14.6], [19, 19], [8, 19]], 3, liso=1, l=.12); [linha(f, P, 2, 1, .7) for P in ([[6, 7], [17, 7]], [[21, 13], [20, 20]], [[5, 20], [29, 20]])]; f.acende(f.mfio([[5, 21.6], [28.4, 21.6]], 1.1), "#3ac8ff"); f.acende(f.mfio([[14, 4], [18, 11], [22, 14]], 1), "#ff4a3a"); f.acende(f.mcaixa(10, 12, 4, 1.2) | f.mcaixa(10, 14.6, 6, 1.2), "#3ac8ff"); f.fio([[14, 9.6], [18.4, 7.6]], 1.8, 2, liso=1)
@peca(S, "couraca", "Couraça de ferro", LEND, "#8a8e98 #d8a83a #3a2a20", "Aço,Ouro,Couro")
def _(q):
    f = q.folha("pe"); k = q.folha("canela"); k.pol([[8, 14], [20, 12], [21, 18], [19.4, 42], [9, 42]], 1, liso=1); k.pol([[12, 8], [20, 9], [21, 16], [12, 17]], 2, liso=1, l=.08); linha(k, [[15, 17], [15, 42]], 2, 1.3); [rbt(k, x, y) for x, y in ((10, 20), (18, 20), (10, 38), (18, 38))]
    f.pol([[6.6, 6], [16.6, 6], [18, 11], [18, 21], [6, 21]], 1, liso=1); [f.pol([[16 + i * 3.6, 10.6 + i * 1.9], [20.4 + i * 3.4, 13 + i * 1.5], [20.8 + i * 3.2, 21], [15 + i * 3.6, 21]], 1, liso=1, l=.1 - .04 * (i % 2)) for i in range(3)]; f.pol([[26, 17], [31.4, 20.6], [26, 21]], 2, liso=1, l=.1); f.fio([[7, 12], [17, 13]], 1.8, 2, liso=1); f.pol([[6.4, 15], [2, 16], [6.4, 18]], 2, liso=1); sola(f, 3, 5.8, 28, 21, 23, l=0)
@peca(S, "fogo", "Pisante de fogo", LEND, "#1c1618 #b8281a", "Couro,Labareda")
def _(q):
    f = q.folha("pe"); lingua(f, 2, 16, 8); cabedal(f, 1, 11, 28.4, 20.4); sola(f, 1, 5.4, 28.6, 20.6, l=.02); h = lambda k, s: k * np.abs(np.sin(f.X * .62 + s)); f.pinta(f.Y > 19 - h(6, .3), 2); f.acende(f.m & (f.Y > 21 - h(5, .5)), "#ff6a14"); f.acende(f.m & (f.Y > 22.4 - h(3.4, .8)), "#ffd84a"); cadarco(f, 2)
    s = q.solto("pe", "mola", pivo=(50, 168)); s.pol([[51, 163], [46, 162], [40, 157], [43, 163], [37, 163], [43, 167], [38, 169.6], [51, 171]], "#ff6a14"); m = s.m.copy(); s.acende(m, "#ff6a14"); s.acende(s.mpol([[51, 165], [45, 163.6], [46, 167], [42, 168.6], [51, 170]]), "#ffd84a")
@peca(S, "cristal", "Salto de cristal", LEND, "#8a5ae0 #5ac8f0 #e8f4ff", "Cristal,Gelo,Brilho")
def _(q):
    f = q.folha("pe"); f.pol([[7, 5], [10, 3], [12, 7], [16.6, 5], [18, 11], [22, 14], [26, 14.4], [29.6, 19], [28, 23], [5.4, 23], [4, 18], [6.6, 12]], 1, liso=1)
    for P, c, l in (([[7, 5], [10, 3], [11, 13], [6.6, 14]], 2, .1), ([[11, 13], [18, 11], [20, 20], [12, 21]], 2, .2), ([[22, 14], [26, 14.4], [25, 20], [20, 20]], 3, 0), ([[4, 18], [9, 15], [11, 23], [5.4, 23]], 3, -.05), ([[26, 15], [29.6, 19], [28, 23], [24, 21]], 2, 0)): f.pol(P, c, liso=1, l=l, so=f.m)
    f.pol([[18, 9], [21, 6], [22, 13]], 2, liso=1, l=.12); f.acende(f.mfio([[9, 6], [9.4, 11]], 1) | f.mfio([[14, 13.6], [16, 18]], 1.1) | f.mfio([[23, 15.6], [23, 18]], 1), "#e8fbff"); f.acende(f.mcaixa(20, 8, 1, 2) | f.mcaixa(27, 18, 1, 1.4) | f.mcaixa(7, 18, 1, 2), "#b0f0ff")
