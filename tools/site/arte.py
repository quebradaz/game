#!/usr/bin/env python3
"""Prepara as imagens da página do jogo (site/img) a partir da arte do próprio jogo.

Uso: python3 tools/site/arte.py <pasta das tiras de zumbis.js> <pasta das fotos do jogo>
As fotos são capturas 1600x900 da partida, com os nomes de FOTOS.
"""
import json
import sys
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parents[2]
CENAS, PECAS, SAI = RAIZ / "noir/cenas", RAIZ / "noir/pecas/etapas", RAIZ / "site/img"
TIRAS, FOTOS_DIR = Path(sys.argv[1]), Path(sys.argv[2])

# cenas grandes da história (com mapa de profundidade) e ilustrações dos capítulos.
# Nada daqui pode mostrar o fim da história nem quem é o Dono do Escuro.
HISTORIA = ["z3_adega_festa", "z4b_porta", "z5_moto", "p03_caderno", "p07_marcos_vira", "o1_helicoptero"]
CAPITULOS = ["p04_adega", "l3_jurema", "q1_torcida", "j1_paredao", "c2_base", "o4_calcadao", "a1_carnaval"]
GENTE = ["marcos", "duda", "juninho", "luana", "nenem", "tiao"]
FOTOS = {"campanha": "quadra-0-hud", "infinito": "lapa-0", "van": "van-1", "hordas": "laje-1", "online": "adega-0"}
CHEFES = {"ademir": "ademirmq", "moacir": "moacir", "toninho": "toninho", "observador": "observador", "capitao": "capitao",
          "afogado": "afogado", "momo": "momo", "maquinista": "maquinista", "dono": "dono"}
# recorte de foto para quem não tem figura solta: arquivo, centro x, centro y, lado (em 1600x900)
RECORTE = {"agente": ("agente-4", 1090, 470, 620), "guara": ("mecha-2", 1010, 440, 860)}

for p in ("historia", "capitulos", "gente", "modos", "bestiario"):
    (SAI / p).mkdir(parents=True, exist_ok=True)


def grava(im, nome, q=80, **k):
    im.save(SAI / nome, quality=q, method=6, **k)


for n in HISTORIA:
    im = Image.open(CENAS / f"{n}.webp").convert("RGB")
    grava(im.resize((1440, 810), Image.LANCZOS), f"historia/{n}.webp", 78)
    grava(Image.open(CENAS / f"{n}_z.webp").convert("L").resize((480, 270), Image.BILINEAR), f"historia/{n}_z.webp", 80)
for n in CAPITULOS:
    grava(Image.open(CENAS / f"{n}.webp").convert("RGB").resize((960, 540), Image.LANCZOS), f"capitulos/{n}.webp", 76)
for n in GENTE:
    grava(Image.open(CENAS / f"ret_{n}.webp").convert("RGB"), f"gente/{n}.webp", 82)
ralph = Image.open(PECAS / "ralph-para.png").convert("RGBA")
grava(ralph.resize((ralph.width * 4, ralph.height * 4), Image.NEAREST), "gente/ralph.webp", lossless=True)
for n, f in FOTOS.items():
    grava(Image.open(FOTOS_DIR / f"{f}.jpg").convert("RGB").resize((1200, 675), Image.LANCZOS), f"modos/{n}.webp", 78)
grava(Image.open(CENAS / "p01_morro.webp").convert("RGB").resize((1280, 720), Image.LANCZOS), "topo.webp", 72)
Image.open(RAIZ / "launcher/img/logo.png").save(SAI / "logo.webp", quality=88, alpha_quality=90, method=6)

# tamanho de cada tira, para o CSS do palco: [largura, altura, quadros]
medidas = {}
for f in sorted(TIRAS.glob("*.png")):
    im = Image.open(f).convert("RGBA")
    if f.stem in ("ze2", "ze3", "torcedor", "grita2", "brutao"):  # mesmos bichos com outra roupa, e o que não entra nas ondas
        continue
    grava(im, f"bestiario/{f.stem}.webp", lossless=True)
    medidas[f.stem] = [im.width // 10, im.height, 10]
for n, f in CHEFES.items():
    qs = [Image.open(PECAS / f"fg-{f}-{k}.png").convert("RGBA") for k in range(2, 8)]
    lado, alt = max(q.width for q in qs), max(q.height for q in qs)
    tira = Image.new("RGBA", (lado * 6, alt))
    for i, q in enumerate(qs):
        tira.paste(q, (i * lado + (lado - q.width) // 2, alt - q.height))
    if n == "dono":  # só o vulto: a página não mostra o rosto dele
        preto = Image.new("RGBA", tira.size, (3, 3, 6, 255))
        preto.putalpha(tira.getchannel("A").point(lambda a: 255 if a > 90 else 0))
        tira = preto
    tira = tira.resize((tira.width * 3, tira.height * 3), Image.NEAREST)
    grava(tira, f"bestiario/{n}.webp", lossless=True)
    medidas[n] = [lado * 3, alt * 3, 6]
for n, (f, cx, cy, l) in RECORTE.items():
    im = Image.open(FOTOS_DIR / f"{f}.jpg").convert("RGB").crop((cx - l // 2, cy - l // 2, cx + l // 2, cy + l // 2))
    grava(im.resize((720, 720), Image.LANCZOS), f"bestiario/{n}.webp", 80)
grava(Image.open(CENAS / "ret_pedagio.webp").convert("RGB"), "bestiario/sheila.webp", 82)
for n, f in (("rua", "rua"),):  # a rua vazia, palco do bestiário (tools/site/rua.js)
    grava(Image.open(FOTOS_DIR.parent / f"{f}.jpg").convert("RGB"), "bestiario/palco.webp", 80)
grava(Image.open(CENAS / "p02_beco.webp").convert("RGB").resize((1280, 720), Image.LANCZOS), "trailer.webp", 78)

# faixa do README: a horda andando, em webp animado
(SAI / "repo").mkdir(exist_ok=True)
ANDAM = ["cao", "corredor", "ze", "grita", "bruta", "gari", "hazmat", "vovo", "bombeiro", "choque"]
quadros = []
for k in range(10):
    q = Image.new("RGB", (1760, 352), (13, 11, 19))
    for y in range(352):  # clarão de poste no chão
        q.paste((13 + y * 38 // 352, 11 + y * 21 // 352, 19 + y * 5 // 352), (0, y, 1760, y + 1))
    x = 20
    for i, n in enumerate(ANDAM):
        l, a, m = medidas[n]
        tira = Image.open(TIRAS / f"{n}.png").convert("RGBA")
        f = tira.crop((((k + i * 3) % m) * l, 0, ((k + i * 3) % m + 1) * l, a))
        q.paste(f, (x, 336 - a), f)
        x += l - 4
    quadros.append(q.resize((1320, 264), Image.NEAREST))
quadros[0].save(SAI / "repo/horda.webp", save_all=True, append_images=quadros[1:], duration=110, loop=0, quality=70, method=6)
print(json.dumps(medidas))
