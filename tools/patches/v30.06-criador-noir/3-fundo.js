/* Janela do fundo: a paisagem, as miniaturas e o céu vêm do motor novo. */
"use strict";
module.exports = ({ rep, corte, ler }) => {
  // distância dos três planos do motor: quanto cada um anda quando a câmera anda
  rep("const w = G.x1 - G.x0, D = I[i.t], k = i.k || 1, a = i.x + vw / 2 - (cam + vw / 2 - (G.x0 + G.x1) / 2) * passo(w, i.n);", "const D = I[i.t], k = i.k || 1, a = i.x + vw / 2 - (cam + vw / 2 - (G.x0 + G.x1) / 2) * ANDA[i.n];");
  rep("  /** Onde a peça i do fundo aparece na tela, em px do jogo: [x, y, w, h]. */", "  const ANDA = [1100 / 2520, 1100 / 1990, 1100 / 1710];\n  /** Desenha uma peça solta do fundo com o pé em (a, b). */\n  function desenhaPeca(x, i, per, a, b) { const D = I[i.t], P = paleta(per, \"a\"); if (i.vira) { x.translate(a * 2, 0); x.scale(-1, 1); } if (D.viva) D.viva(x, a, b, i.k || 1, 3.4, P, DEP[i.n], i.s, { x: a, y: b, k: i.k || 1, s: i.s }); else D.f(x, RNG(i.s * 13 + 3), Math.round(a), b, i.k || 1, P, DEP[i.n]); }\n  /** Onde a peça i do fundo aparece na tela, em px do jogo: [x, y, w, h]. */");
  rep("caixa, previa, semAstro, passo, larg, zera()", "caixa, previa, semAstro, passo: (w, n) => ANDA[n], larg, desenhaPeca, CORES_CEU: CS, zera()");
  rep("diz, folha, desfaz, refazer } = ED.api,", "diz, fotografa, desfaz, refazer } = ED.api,");
  rep("fila.push(() => { if (!cv.isConnected) return; const f = FUNDO.previa(fd, E.j.periodo); MINI.set(ch, f); pinta(f); });", "fila.push(async () => { if (!cv.isConnected) return; const f = await fotografa({ nome: \"X\", w: 640, fora: 1, itens: [], parede: { tipo: \"nada\" }, chao: { tipo: \"concrete\" }, fd: Object.assign({ longe: \"nada\", meio: \"nada\", perto: \"nada\", s: 1 }, fd.fd || fd) }, { x: 320, w: 460, alto: 250, pe: 0.98, claro: 1, ceu: fd.ceu == null ? E.j.ceu : fd.ceu, periodo: E.j.periodo }); MINI.set(ch, f); if (cv.isConnected) pinta(f); });");
  rep("const vai = () => { const q = fila.shift(); if (!q || !Q.on) { anda = 0; fila = []; return; } try { q(); }", "const vai = async () => { const q = fila.shift(); if (!q || !Q.on) { anda = 0; fila = []; return; } try { await q(); }");
  rep(corte("c.width = 200; c.height = 112; const s = FUNDO.folhaCeu({ ceu: k", "P.append(g);"), "c.width = 200; c.height = 112; mini(c, { ceu: k, longe: \"morros\" }); b.append(c, h(\"span\", \"\", n)); b.onclick = () => { muda(() => { if (k) E.j.ceu = k; else delete E.j.ceu; }); pinta(); }; g.append(b); }\n      ");
  rep("Q.frente = (Q.frente + 2) % 3; rotulo();", "Q.frente = Q.frente ? 0 : 1; rotulo();");
  rep('["SÓ O FUNDO", "RUA NA FRENTE", "RUA CLARINHA"][Q.frente]', '["SÓ O FUNDO", "RUA NA FRENTE"][Q.frente]');
  rep("    pinta(); quadro();\n  }\n  const sala_", "    Q.feito = \"\"; pinta(); quadro();\n  }\n  const sala_");
  rep(corte("  // ---------------------------------------------------------------- tela: passeia pelo fundo como a câmera do jogo\n", "  let mao = null;\n  const ponto"), ler("fundo-quadro.js"));
};
