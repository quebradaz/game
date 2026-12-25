#!/usr/bin/env python3
"""Miniatura de cada ilustração da história, todas num arquivo só (noir/mini.json: nome -> webp em base64).
O filme mostra a miniatura, amaciada, enquanto a ilustração grande não chega: a primeira cena nunca fica preta.
Cena nova ou mudada em noir/cenas: rodar de novo, na raiz do repositório, e depois node tools/noir/monta.js.
Uso: python3 tools/noir/mini.py   (precisa de Pillow)"""
import base64, io, json, os, re
from PIL import Image

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
CENAS = os.path.join(R, "noir/cenas")
nomes = set(re.findall(r'(?:img|alt): ?"([\w/]+)"', open(os.path.join(R, "noir/roteiro.js"), encoding="utf-8").read()))
nomes |= {"cam/" + f[:-5] for f in os.listdir(os.path.join(CENAS, "cam")) if f.endswith("_f.webp")}
saida = {}
for n in sorted(nomes):
    p = os.path.join(CENAS, n + ".webp")
    if not os.path.exists(p):
        continue
    im = Image.open(p).convert("RGB").resize((112, 63), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, "WEBP", quality=55, method=6)
    saida[n] = base64.b64encode(b.getvalue()).decode()
with open(os.path.join(R, "noir/mini.json"), "w") as f:
    json.dump(saida, f, separators=(",", ":"))
print(len(saida), "cenas,", os.path.getsize(os.path.join(R, "noir/mini.json")) // 1024, "KB")
