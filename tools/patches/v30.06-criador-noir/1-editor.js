/* Tela do criador: o mapa é desenhado pelo motor do jogo, a peça é pega onde ela aparece (com a profundidade dela) e as figuras da lista são as novas. */
"use strict";
module.exports = ({ rep, corte, ler }) => {
  const troca = (ini, fim, b) => rep(corte(ini, fim), b);
  // desenho
  troca("  const PAD = 60;\n  // as folhas guardadas", "  /** Retângulo (em coordenadas do mapa) de um item. */\n  function caixa(i, n) {", "");
  troca("  // ---------------------------------------------------------------- desenho do mapa\n  const COM", "  /** Retângulo (em coordenadas do mapa) de um item. */\n  function caixa(i, n) {", ler("cena.js"));
  troca("  /** Retângulo (em coordenadas do mapa) de um item. */\n  function caixa(i, n) {", "  const px = (x) => (x - E.cam.x) * E.cam.z, topo", "");
  troca("  let pulsoT = 0;\n  /** Luzes com efeito", "  function moldura(b, cor, traco) {", ler("quadro.js"));
  // marcas
  rep("const b = caixa(i, n), X = px(b[0] + b[2] / 2);\n        if (o.k === \"luz\") { if (o.so || LZ.TIPOS[o.t].so) { cx.strokeStyle = o.cor; cx.lineWidth = 2 * DPR; cx.beginPath(); cx.arc(X, py(o.y), 6 * DPR",
    "const b = caixa(i, n), X = px(b[0] + b[2] / 2);\n        if (o.k === \"luz\") { if (o.so || LZ.TIPOS[o.t].so) { cx.strokeStyle = o.cor; cx.lineWidth = 2 * DPR; cx.beginPath(); cx.arc(X, py(b[1] + b[3] * 0.66), 6 * DPR");
  troca('        for (const p of m.perks) if (p.room === i && !s.itens[p.item].t)', "      }\n    });\n    etiqueta(\"COMEÇO\"", `        s.itens.forEach((o, n) => { const t = o.k === "perk" && !o.t ? ["SORTEADO", "#8fd8ff"] : o.k === "arma" && !o.t && i !== E.j.inicio ? ["SORTEADA", "#8fd8ff"] : o.k === "loja" ? ["LOJA", "#8be04e"] : null; if (t) { const b = caixa(i, n); etiqueta(t[0], px(b[0] + b[2] / 2), py(b[1] - 4), "rgba(12,10,17,.8)", t[1]); } });\n`);
  rep('const y = y0 + MAPA.pe(o), de = o.y + MAPA.pe(o);\n        const X = px(r.x0 + o.x), mb', 'const z3 = CRIA.prof(o), [x3, y] = ida(r.x0 + o.x, y0 + MAPA.pe(o), z3), de = ida(0, o.y + MAPA.pe(o), z3)[1];\n        const X = px(x3), mb');
  rep("X = b[0] + b[2] / 2, y = o.y + (o.pf || 0);\n      cx.strokeStyle", "X = b[0] + b[2] / 2, y = b[1] + b[3];\n      cx.strokeStyle");
  rep("const f = miniItem(E.mao), k = z;", "const f = miniItem(E.mao), k = z * prova(f);");
  rep("cx.globalAlpha = 0.75;\n      cx.imageSmoothingEnabled = false;", "cx.globalAlpha = 0.75;\n      cx.imageSmoothingEnabled = k < 1;");
  // pegar, puxar e arrastar com a profundidade da peça
  rep("if (D && D.linha) return [{ id: \"e\", x: X - o.w / 2, y: o.y }, { id: \"d\", x: X + o.w / 2, y: o.y + o.dy }, { id: \"bar\", x: X, y: o.y + MAPA.altura(o, 0.5), cor: \"#8fd8ff\" }];",
    "const em = (L) => L.map((q) => { const p = ida(q.x, q.y, CRIA.prof(o)); return Object.assign(q, { x: p[0], y: p[1] }); });\n    if (D && D.linha) return em([{ id: \"e\", x: X - o.w / 2, y: o.y }, { id: \"d\", x: X + o.w / 2, y: o.y + o.dy }, { id: \"bar\", x: X, y: o.y + MAPA.altura(o, 0.5), cor: \"#8fd8ff\" }]);");
  rep('return [{ id: "mira", x: X + Math.sin(a) * o.r / 2, y: o.y + Math.cos(a) * o.r / 2, cor: "#8fd8ff" }]; }', 'return em([{ id: "mira", x: X + Math.sin(a) * o.r / 2, y: o.y + Math.cos(a) * o.r / 2, cor: "#8fd8ff" }]); }');
  rep("const pf = MAPA.andaFundo(o) ? MAPA.fundoEm(p.y, E.livre) : 0;\n      s.itens.push(pronta || encaixa(o, s, pf ? MAPA.noFundo(p.x, pf, ...persp(), 1) - r.x0 : X, D && D.parede ? p.y - 4 : p.y, 26));", "const q = chega(o, p.x, D && D.parede ? p.y - 4 : p.y);\n      s.itens.push(pronta || encaixa(o, s, q[0] - r.x0, q[1], 26));");
  rep("if (o.k !== \"obj\" || Math.min(b[2], b[3]) < 14) return true;", "if (o.k !== \"obj\" || O[o.t].soChao || Math.min(b[2], b[3]) < 14) return true;");
  rep("const x = Math.round(o.vira ? b[0] + b[2] - p.x : p.x - b[0]), y = Math.round(p.y - b[1]),", "const x = Math.round((o.vira ? b[0] + b[2] - p.x : p.x - b[0]) * w / b[2]), y = Math.round((p.y - b[1]) * H1 / b[3]),");
  rep("const t = clamp((p.x - b[0]) / b[2], 0, 1), yy = o.y + MAPA.altura(o, t);", "const t = clamp((p.x - b[0]) / b[2], 0, 1), yy = ida(0, o.y + MAPA.altura(o, t), CRIA.prof(o))[1];");
  rep('E.arr = { k: "pux", s: E.sel.s, i: E.sel.i, id: ph[1].id, item0: JSON.stringify(item()), antes: JSON.stringify(E.j), px: p.px, py: p.py, dx: p.x - ph[1].x, dy: p.y - ph[1].y, hx: ph[1].x - E.mm.rooms[E.sel.s].x0, hy: ph[1].y };',
    'const z3 = CRIA.prof(item()), h3 = vem(ph[1].x, ph[1].y, z3);\n      E.arr = { k: "pux", s: E.sel.s, i: E.sel.i, id: ph[1].id, item0: JSON.stringify(item()), antes: JSON.stringify(E.j), px: p.px, py: p.py, dx: p.x - ph[1].x, dy: p.y - ph[1].y, z: z3, hx: h3[0] - E.mm.rooms[E.sel.s].x0, hy: h3[1] };');
  rep("puxa(a, p.x - a.dx - E.mm.rooms[a.s].x0, p.y - a.dy);", "const q3 = vem(p.x - a.dx, p.y - a.dy, a.z);\n      puxa(a, q3[0] - E.mm.rooms[a.s].x0, q3[1]);");
  rep('E.arr = { k: "pre", s: a.s, i: a.i, dx: p.x - naTela(E.mm.rooms[a.s].x0 + o.x, o), dy: p.y - base - (o.pf || 0),', 'const a3 = o.pf > MAPA.SO_FRENTE ? [ida(E.mm.rooms[a.s].x0 + o.x, G0, CRIA.zDe(o.pf))[0], ida(0, G0, CRIA.zDe(o.pf))[1]] : ida(E.mm.rooms[a.s].x0 + o.x, base, CRIA.prof(o));\n      E.arr = { k: "pre", s: a.s, i: a.i, dx: p.x - a3[0], dy: p.y - a3[1],');
  rep("y1 = p.y - a.dy, pf = MAPA.andaFundo(o) ? MAPA.fundoEm(y1, E.livre) : 0, x1 = pf ? MAPA.noFundo(p.x - a.dx, pf, ...persp(), 1) : p.x - a.dx, i =", "[x1, y1] = chega(o, p.x - a.dx, p.y - a.dy), i =");
  rep("a.voa = a.fora.concat(a.gem.P.map((p) => p[1]));\n    const j = Object.assign({}, E.j, { salas: E.j.salas.map((s, i) => i === a.s ? semItens(s, a.voa) : s) });\n    a.sem = j.salas[a.s];\n    a.mm = MAPA.compila(j, 1);\n", "");
  // lista de peças
  troca("  const MINI = new Map();\n  /** Figura pequena da peça", "    if (E.mao && JSON.stringify(E.mao) === JSON.stringify(t)) b.classList.add(\"on\");\n    let ini", ler("mini.js"));
  troca("  let fila = [], filaR = 0;\n  function andaFila()", "  const abas = () =>", ler("fila.js"));
  rep("abaFeita = E.aba; fila = []; L.innerHTML = \"\";", "abaFeita = E.aba; L.innerHTML = \"\";");
  rep("    L.scrollTop = topoL;\n    andaFila();\n", "    L.scrollTop = topoL;\n    olha(L);\n");
  troca("  const MLUZ = {};\n", "  // ---------------------------------------------------------------- painel da direita", ler("miniluz.js") + "\n");
  rep('for (const [t, n] of JOGO) g.append(cartao(t, n, () => miniItem(t)));', 'for (const [t, n] of JOGO) g.append(cartao(t, n, () => figura(t)));');
  rep('for (const [q, n] of K) g.append(cartao(q, n, () => miniItem(q))); }', 'for (const [q, n] of K) g.append(cartao(q, n, () => figura(q))); }');
  rep('g.append(cartao({ k: "frente", t: k }, n, () => miniItem({ k: "frente", t: k })));', 'g.append(cartao({ k: "frente", t: k }, n, () => figura({ k: "frente", t: k })));');
  rep('for (const D of Object.values(O)) if (D.cat === E.aba) g.append(cartao(D.id === "led" ? { k: "obj", t: D.id, fio: "fio" } : { k: "obj", t: D.id }, D.nome, () => miniItem({ k: "obj", t: D.id })));', 'for (const D of Object.values(O)) if (D.cat === E.aba && !CRIA.velha(D)) g.append(cartao(D.id === "led" ? { k: "obj", t: D.id, fio: "fio" } : { k: "obj", t: D.id }, D.nome, () => figura({ k: "obj", t: D.id })));');
  rep('if (!D.zona && (D.brilho || D.luz)) p.append(cartao(D.id === "led" ? { k: "obj", t: D.id, fio: "fio" } : { k: "obj", t: D.id }, D.nome, () => miniItem({ k: "obj", t: D.id })));', 'if (!D.zona && !CRIA.velha(D) && (D.brilho || D.luz)) p.append(cartao(D.id === "led" ? { k: "obj", t: D.id, fio: "fio" } : { k: "obj", t: D.id }, D.nome, () => figura({ k: "obj", t: D.id })));');
  rep('const f = o.k === "obj" ? MAPA.figObj(o).c : miniItem({ k: o.k, t: o.t }), [c, x] = mkCanvas(34, 26), k = Math.min(1, 32 / f.width, 24 / f.height)', 'const f = o.k === "obj" ? miniItem(o) : miniItem({ k: o.k, t: o.t }), [c, x] = mkCanvas(68, 52), k = Math.min(2, 64 / f.width, 48 / f.height)');
  rep("x.translate(17, 13); if (o.vira) x.scale(-1, 1);", "x.translate(34, 26); c.style.width = \"34px\"; c.style.height = \"26px\"; if (o.vira) x.scale(-1, 1);");
  // abrir, ver no jogo
  rep("try { E.mm = MAPA.compila(E.j, 1); }", "try { E.mm = semSorte(MAPA.compila(E.j, 1)); }");
  rep("refaz(); pinta(); verSala(E.sala, 1);\n    E.pend", "refaz(); pinta(); verSala(E.sala, 1);\n    CRIA.prepara(E.j).then(() => { sujo = 1; });\n    E.pend");
  troca('    diz("Montando a visão do jogo...");', "  }\n\n  // ---------------------------------------------------------------- abrir e fechar", '    E.jogo = 1; E.mao = null; E.sel = null;\n    diz("Assim fica na partida, com a luz de cada cômodo. Toque de novo em VER NO JOGO para voltar a editar.");\n    pinta(1);\n');
  troca("    // a arte dos móveis termina de carregar depois", "  }\n  function fecha() {", "");
  rep("  function monta() {\n    raiz = h(\"div\"); raiz.id = \"mzScr\";", "  let chegou = 0;\n  function monta() {\n    CRIA.aviso.add(() => { if (E.on && !chegou) { chegou = 1; setTimeout(() => { chegou = 0; sujo = 1; }, 120); } }); // a arte de uma peça terminou de baixar\n    raiz = h(\"div\"); raiz.id = \"mzScr\";");
  rep(", folha: (i) => folhaSala(E.mm, i, chaveSala(E.j.salas[i], i, E.mm)) }, guarda,", ", fotografa, refotografa: () => { sujo = 1; } }, guarda,");
  rep("tela: (x, y) => { const b = cv.getBoundingClientRect(); return [b.left", "ida, vem, caixa, luz: ligaLuz, tela: (x, y) => { const b = cv.getBoundingClientRect(); return [b.left");
};
