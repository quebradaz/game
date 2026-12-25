"""folha de conferência: python3 ver.py <módulo> saida.png"""
import sys, importlib, numpy as np
from PIL import Image, ImageDraw
import base
from base import MOLDE, PECAS
SO_OX = {"cabeca": (56, 52)}
def cola(o, im, x, y): o.alpha_composite(Image.fromarray(im), (int(x), int(y)))
def monta(q):
    """manequim parado com a peça, na folha de 120 x 178 do ateliê (aproximado: ossos na vertical)"""
    L = q["lugar"]; o = Image.new("RGBA", (120, 178)); j = MOLDE.j["itens"]; r = q["q"]
    nu = lambda p: (lambda c: MOLDE.im[c[1]:c[1] + c[3], c[0]:c[0] + c[2]].astype(np.uint8))(j["corpo-normal"]["p"][p])
    pos = {"bacia": (56, 81.4), "peito": (56, 81.4), "coxa": (56, 97), "canela": (56, 127), "pe": (55, 154.6), "braco": (55, 57), "ante": (55, 80), "mao": (55.6, 100)}
    def parte(p):
        cx = MOLDE.cx[p]; x, y = pos[p][0] - cx[2], pos[p][1] - cx[3]; cola(o, nu(p), x, y)
        if p in r.p: cola(o, r.p[p].rgba(), x, y)
    for s in r.soltos:
        if s["atras"]: cola(o, s["f"].rgba(), 0, 0)
    for p in ["coxa", "canela", "pe", "bacia", "peito"]:
        parte(p)
    a = np.array(Image.open(base.AT + "/atlas.png")); c = json_at["itens"]["base-medio"]["c"][0]; cab = a[c[1]:c[1] + c[3], c[0]:c[0] + c[2]]
    cola(o, cab, 56 - 12, 52 - 28)
    if "chapeu" in r.p: cola(o, r.p["chapeu"].rgba(), 56 - 34, 52 - 50)
    for s in r.soltos:
        if not s["atras"]: cola(o, s["f"].rgba(), 0, 0)
    for p in ["braco", "ante", "mao"]: parte(p)
    return o
import json
json_at = json.load(open(base.AT + "/atlas.json"))
JAN = {"chapeu": (12, 0, 100, 74), "camiseta": (22, 44, 90, 112), "blusa": (14, 40, 100, 136), "calca": (24, 74, 92, 178), "pe": (36, 140, 88, 166)}
if __name__ == "__main__":
    for m in sys.argv[2:]: importlib.import_module(m)
    E, COL = (6, 6) if "tenis" in sys.argv else (3, 6) if "chapeus" in sys.argv else (3, 8), 0
    e, n = E; L = [q for q in PECAS]; J = JAN[L[0]["lugar"]]; w, h = (J[2] - J[0]) * e, (J[3] - J[1]) * e
    o = Image.new("RGBA", (n * (w + 6), ((len(L) + n - 1) // n) * (h + 18)), (72, 74, 86, 255)); d = ImageDraw.Draw(o)
    for i, q in enumerate(L):
        x, y = i % n * (w + 6), i // n * (h + 18); o.alpha_composite(monta(q).crop(J).resize((w, h), 0), (x, y)); d.text((x + 3, y + h + 2), q["id"][3:] + " " + str(q["rar"]), fill="white")
    o.convert("RGB").save(sys.argv[1]); print(len(L), o.size)
