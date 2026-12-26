"""Junta as 150 peças novas aos atlas do ateliê e escreve noir/roupas-novas.js. Pode rodar quantas vezes quiser: refaz só o que é daqui.

    cd tools/noir/roupas150 && python3 monta.py          (depois, na raiz: node tools/noir/monta.js)

- noir/pecas/atelie: os 30 chapéus. noir/pecas/corpo: camiseta, blusa, calça, tênis e, em "soltos", os pedaços que balançam.
- As peças novas ficam embaixo da arte que já existia, sem mexer em nenhum ponto dela.
- noir/roupas-novas.js: nome, raridade e nome das cores de cada peça.
"""
import json, os, sys
import numpy as np
from PIL import Image
import base
from base import AT, CO, RAIZ, PECAS, MOLDE, LUZ, hexa
for m in ("chapeus", "camisetas", "blusas", "calcas", "tenis"): __import__(m)

L = 1024
FECHA = {"nv-caixa", "nv-abobora", "nv-escafandro"}   # cobre a cabeça inteira
CAPUZ = {"nv-onca"}                                   # cobre o cabelo todo
ORIGEM = {"cabeca": (56, 52.3), "peito": (56, 82.5), "bacia": (56, 82.5), "coxa": (56, 97), "canela": (56, 127), "pe": (55, 154.6), "braco": (55, 57)}
PRESENTES = {"nv-natal"}                               # peças de resgate, fora da conta das 150
FIS = {"pano", "bolsa", "pendulo", "mola", "helice", "pluma"}

def abre(pasta):
    """atlas como era antes das peças novas"""
    j = json.load(open(pasta + "/atlas.json")); h = j.get("altura0")
    im, zo = (np.array(Image.open(f"{pasta}/{n}.png")) for n in ("atlas", "zonas"))
    if h: im, zo = im[:h], zo[:h]
    j["altura0"] = im.shape[0]; j["itens"] = {k: v for k, v in j["itens"].items() if not k.startswith("nv-")}; j.pop("soltos", None)
    return j, im, zo

class Prateleira:
    """encaixa as folhas em fileiras, da mais alta para a mais baixa"""
    def __init__(s, y): s.y, s.l = y, []
    def poe(s, f, m=None): s.l.append(f); return len(s.l) - 1
    def fecha(s):
        r = [None] * len(s.l); x, y, a = 0, s.y, 0
        for i in sorted(range(len(s.l)), key=lambda i: -s.l[i][0].shape[0]):
            h, w = s.l[i][0].shape[:2]
            if x + w > L: x, y, a = 0, y + a, 0
            r[i] = (x, y); x += w; a = max(a, h)
        s.h = y + a; return r

def junta(im, zo, p):
    pos = p.fecha(); I = np.zeros((p.h, L, 4), np.uint8); Z = np.zeros((p.h, L), np.uint8); I[:im.shape[0]] = im; Z[:zo.shape[0]] = zo
    for (a, z), (x, y) in zip(p.l, pos): h, w = z.shape; I[y:y + h, x:x + w] = a; Z[y:y + h, x:x + w] = z
    return I, Z, pos

def medias(q, folhas):
    """tom médio de cada cor da peça, somando todas as partes"""
    r = []
    for i, c in enumerate(q["cores"]):
        v = [f.P[(f.Z == i + 1) & (f.A > 0)] for f in folhas]; v = np.concatenate(v) if v else np.zeros((0, 3))
        r.append([int(round(k)) for k in (v.mean(0) if len(v) else hexa(c))])
    return r

j1, i1, z1 = abre(AT); j2, i2, z2 = abre(CO); p1, p2 = Prateleira(i1.shape[0]), Prateleira(i2.shape[0]); por, lista, soltos = [], {}, {}
corpo = MOLDE.corpo("peito"); corpo[:13] = 0
for q in PECAS:
    lu, id_, pe = q["lugar"], q["id"], q["q"]; fs = list(pe.p.values()) + [s["f"] for s in pe.soltos]; z = medias(q, fs); marca = ""
    folha = lambda f: (f.rgba(), (f.Z * 25).astype(np.uint8))
    if lu == "chapeu": por.append((1, id_, "c", p1.poe(folha(pe.p["chapeu"])))); j1["itens"][id_] = {"c": [], "z": z}; marca = "f" if id_ in FECHA else "c" if id_ in CAPUZ else ""
    else:
        ch = lu + ":" + id_; art = "nv-" + lu + "-" + id_[3:]; j2["itens"][art] = {"z": z, "p": {}}
        for p, f in pe.p.items(): por.append((2, art, p, p2.poe(folha(f))))
        if lu == "blusa": marca = ("a" if (corpo & ~pe.p["peito"].m).sum() > 40 else "") + ("m" if "braco" not in pe.p else "")
    for s in pe.soltos:
        f = s["f"]; assert s["fis"] in FIS, s["fis"]; ys, xs = np.nonzero(f.A)
        if not len(ys): continue
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; a, b = folha(f); ox, oy = ORIGEM[s["em"]]; fx, fy = s["pivo"] or ((x0 + x1) / 2, y0)
        d = dict(em=s["em"], fis=s["fis"], ox=round(float(fx - x0), 1), oy=round(float(fy - y0), 1), u=round(float(fx - ox) / 1.5, 2), v=round(float(oy - fy) / 1.5, 2))
        if s["apos"]: d["apos"] = s["apos"]
        if s["atras"]: d["atras"] = 1
        d["c"] = p2.poe((a[y0:y1, x0:x1], b[y0:y1, x0:x1])); soltos.setdefault(lu + ":" + id_, []).append(d)
    lista.setdefault(lu, {})[id_] = [q["nome"], q["rar"], q["nomes"], marca]
for n in lista: assert [sum(v[1] == r for k, v in lista[n].items() if k not in PRESENTES) for r in (0, 2, 4)] == [10, 10, 10], n
I1, Z1, P1 = junta(i1, z1, p1); I2, Z2, P2 = junta(i2, z2, p2)
for n, id_, k, i in por:
    if n == 1: j1["itens"][id_]["c"] = [[*map(int, P1[i]), 70, 74]]
    else: j2["itens"][id_]["p"][k] = [*map(int, P2[i]), *MOLDE.cx[k]]
for l in soltos.values():
    for d in l: x, y = P2[d["c"]]; h, w = p2.l[d["c"]][1].shape; d["c"] = [int(x), int(y), int(w), int(h)]
j2["soltos"] = soltos
for pasta, j, I, Z in ((AT, j1, I1, Z1), (CO, j2, I2, Z2)):
    json.dump(j, open(pasta + "/atlas.json", "w"), separators=(",", ":"), ensure_ascii=False); Image.fromarray(I).save(pasta + "/atlas.png"); Image.fromarray(Z).save(pasta + "/zonas.png"); print(pasta[len(RAIZ) + 1:], I.shape)
with open(os.path.join(RAIZ, "noir/roupas-novas.js"), "w") as f:
    f.write("// 150 PEÇAS DE ROUPA (v30.04): gerado por tools/noir/roupas150/monta.py, não editar na mão.\n// lugar -> peça -> [nome, raridade (0 comum, 2 roxa, 4 lendária), nome de cada cor, marca]. Marca: a = aberta na frente, m = sem manga, f = cobre a cabeça toda, c = cobre o cabelo todo.\n\"use strict\";\nwindow.ROUPAS_NOVAS = {\n")
    f.write(",\n".join("  " + n + ": {\n" + ",\n".join("    " + json.dumps(k) + ": " + json.dumps(v, ensure_ascii=False) for k, v in d.items()) + "\n  }" for n, d in lista.items()) + "\n};\n")
print({n: len(d) for n, d in lista.items()}, "soltos", sum(map(len, soltos.values())), "abertas", [k for k, v in lista["blusa"].items() if v[3]])
