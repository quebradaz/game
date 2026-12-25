/* Painéis: réguas do motor novo (distância, claridade, fundura, pé-direito, água no chão), casa que abre e chefes do jogo novo. */
"use strict";
module.exports = ({ rep, corte }) => {
  // ---------- peça ----------
  rep('      if (D.linha) B.append(campo("Comprimento", regua(o.w, D.wm[0],', `      if (!o.pf) {
        B.append(campo("Distância", regua(CRIA.prof(o), -420, 300, 2, (v) => { const q = item(), y0 = q.y; q.zz = v || 1; if (v <= 100 && y0 > G0) q.y = G0; })), h("p", "mzNota", "Quanto maior, mais perto da câmera. O personagem anda no 0; a parede do fundo fica em " + CRIA.fundoZ + "."));
        if (o.zz) B.append(botao("DISTÂNCIA AUTOMÁTICA", () => muda(() => { const q = item(); delete q.zz; if (q.y > G0) q.y = G0; })));
      }
      B.append(campo("Claridade (%)", regua(o.tm || 100, 5, 220, 5, vivo("tm"))));
      if (D.fundo) B.append(campo("Fundura", regua(o.pr || D.fundo, 1, 400, 1, vivo("pr"))));
      if (CRIA.temCasa(o)) B.append(liga("A porta abre: dá para entrar", !o.fecha, (v) => set("fecha")(v ? 0 : 1)), h("p", "mzNota", "Lá dentro tem coisa para pegar e, em algumas, um morador que virou zumbi. Vale jogando sozinho; no online a porta fica fechada, como na campanha."));
      if (D.linha) B.append(campo("Comprimento", regua(o.w, D.wm[0],`);
  rep(corte('    if (o.k === "arma") B.append(campo("Na parede"', '    if (o.k === "plat") {'), '    if (o.k === "arma") B.append(h("p", "mzNota", "A arma fica guardada numa embalagem no chão. O tipo da embalagem é do cômodo: clique no fundo do cômodo para trocar."));\n');
  rep("if (D.fundo && i.pr) o.pr =", "if (i.fecha) o.fecha = 1; if (D.fundo && i.pr) o.pr =");
  rep("Arma de parede", "Arma", 2); rep('nm = "a arma de parede"', 'nm = "a arma"');

  // ---------- cômodo ----------
  rep('        if (s.parede.rodape) B.append(campo("Azulejo 1", corI(s.parede.r1, sub("parede", "r1"))), campo("Azulejo 2", corI(s.parede.r2, sub("parede", "r2"))));', '        if (s.parede.rodape) B.append(campo("Cor do azulejo", corI(s.parede.r2, sub("parede", "r2"))));');
  rep('(v) => { if (v !== "z") set(() => { delete s.parede.z; s.parede.tipo = v; }); })));', '(v) => { if (v !== "z") set(() => { delete s.parede.z; delete s.parede.tt; s.parede.tipo = v; }); })));');
  rep('      if (!s.chao.z) B.append(campo("Segunda cor", corI(s.chao.cor2, sub("chao", "cor2"))));', `      if (!s.chao.z && !s.chao.tt) B.append(campo("Segunda cor", corI(s.chao.cor2, sub("chao", "cor2"))));
      const corre = (fn) => (v) => { const q = sala(); fn(q, v); E.j.salas[i] = MAPA.limpaSala(q); };
      B.append(campo("Água no chão (%)", regua(s.chao.agua == null ? s.fora ? 95 : 35 : s.chao.agua, 0, 100, 5, corre((q, v) => { q.chao.agua = v; }))));
      if (!s.fora) B.append(campo("Altura do teto", regua(s.alt || Math.round(PONTE.F.pincel.ALT0 / CRIA.K), 90, 240, 2, corre((q, v) => { q.alt = v; }))), campo("Teto", escolha([["", "Com vigas de madeira"], ["liso", "Liso"]], s.forro || "", (v) => set(() => { s.forro = v; }))));
      B.append(campo("Arma guardada em", escolha([["", "Do jeito do jogo"], ["maleta", "Maleta"], ["caixote", "Caixote"], ["papelao", "Caixa de papelão"], ["engradado", "Engradado"], ["isopor", "Isopor"], ["ferramentas", "Caixa de ferramentas"], ["bolsa", "Bolsa"]], s.emb || "", (v) => set(() => { s.emb = v; }))));`);

  // ---------- mapa ----------
  rep('campo("Luz de", escolha(VS, j.visual, set("visual"))), ', "");
  rep(corte('    for (const k of [0, 1]) B.append(campo(k ? "Ponta direita"', '    B.append(botao("SORTEAR DETALHES DE NOVO"'), "");
  rep(", VS = MAPA.VIS.map((v) => [v.id, v.nome]);\n    B.append(campo(\"Nome\", texto(j.nome, 28", ";\n    B.append(campo(\"Nome\", texto(j.nome, 28");

  // ---------- chefes do jogo novo: quem manda é noir/viloes.js ----------
  rep('const QUEM = [["alterna", "Capitão e Observador"], ["capitao", "Só o Capitão"], ["observador", "Só o Observador"], ["nenhum", "Sem chefe no meio"]];',
    'const QUEM = [["alterna", "Todos: um diferente de cada vez"], ["adega", "Seu Ademir"], ["lava", "Moacir Desmanche"], ["quadra", "Toninho Recibo"], ["observador", "O Observador"], ["capitao", "Capitão Brito"], ["copa", "O Afogado"], ["lapa", "Rei Momo"], ["agente1", "Agente 000"], ["mecha", "Guará-01"], ["nenhum", "Sem chefe no meio"]];');
  rep('", com o Capitão em fúria. Vencer ele fecha o mapa."', '", com chefe. Vencer ele fecha o mapa."');
};
