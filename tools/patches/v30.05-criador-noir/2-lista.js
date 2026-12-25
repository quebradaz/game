/* Lista de peças: abas em grupos, busca, peças antigas fora. */
"use strict";
module.exports = ({ rep, corte, ler }) => {
  rep(corte("  const abas = () => [[\"salas\"", "  let abaFeita = \"\";"), ler("abas.js"));
  rep(corte("    const ab = $(\"mzAbas\"), L = $(\"mzLista\");", "    const topoL = abaFeita"), "    const L = $(\"mzLista\");\n    if (!soMarca || !$(\"mzAbas\").children.length) pintaAbas();\n");
  rep("const topoL = abaFeita === E.aba ? L.scrollTop : 0;\n    abaFeita = E.aba;", "const qual = E.aba + \"|\" + (E.busca || \"\"), topoL = abaFeita === qual ? L.scrollTop : 0;\n    abaFeita = qual;");
  rep('    if (E.aba === "salas") {\n      const a = grade("DO ZERO");', '    if (E.busca) {\n      const Q = busca(E.busca), g = grade(Q.length ? Q.length + (Q.length > 1 ? " PEÇAS" : " PEÇA") : "");\n      if (!Q.length) L.append(h("p", "mzNota", "Nenhuma peça com esse nome."));\n      for (const [t, n] of Q) g.append(cartao(t, n, () => figura(t)));\n    } else if (E.aba === "salas") {\n      const a = grade("DO ZERO");');
  rep(corte("else { const g = grade(); for (const D of Object.values(O)) if (D.cat === E.aba && !CRIA.velha(D))", "\n    L.scrollTop = topoL;"), "else { const g = grade(); for (const D of daAba(E.aba)) g.append(cartao(daPeca(D), D.nome, () => figura(daPeca(D)))); }");
  rep("ver: verSala, tudo: verTudo };", "ver: verSala, tudo: verTudo, aba: (id) => { E.aba = id; E.busca = \"\"; E.mao = null; pintaPaleta(); }, abas };");
  rep("#mzAbas{display:flex;flex-wrap:wrap;gap:4px;padding:8px}", "#mzAbas{display:flex;flex-direction:column;gap:6px;padding:8px}\n.mzGrupos,.mzSubs{display:flex;flex-wrap:wrap;gap:4px}.mzSubs{border-top:2px solid var(--line);padding-top:6px}.mzSubs:empty{display:none}\n#mzBusca{width:100%;min-width:0;padding:6px 8px;font-size:14px;background:#0c0a11;color:var(--ink,#f3ead8);border:2px solid var(--line)}\n.mzGrade{min-width:0}#mzScr .mzPeca{min-width:0}#mzScr .mzPeca.larga{grid-column:1/-1}.mzPeca canvas{flex:none}#mzScr .mzPeca.larga{height:auto}#mzScr .mzPeca.larga canvas{max-width:100%}");
  rep("  #mzAbas{padding:4px;gap:3px;flex-wrap:nowrap;overflow-x:auto;flex:none}\n  #mzScr #mzAbas button{flex:none}", "  #mzAbas{padding:4px;gap:3px;flex:none}\n  .mzGrupos,.mzSubs{flex-wrap:nowrap;overflow-x:auto;gap:3px;padding-top:0;border:0}\n  #mzScr #mzAbas button{flex:none}");
  // cômodos e mapas prontos: os da campanha nova, copiados com tudo solto
  rep(corte("      for (const nr of [1, 0]) for (const v of MAPA.VIS)", "\n    } else if (E.aba === \"jogo\")"), "      if (PONTE.pronto) for (const q of CRIA.comodos()) { const g = grade(q.nome); for (const s of q.salas) g.append(cartao({ sala: s }, s.nome, () => miniSala(s), \"larga\")); }");
  rep(corte("      if (window.NOIR && NOIR.MAPAS", "      c.append(h(\"h4\", \"\", \"COMEÇAR DE UM MAPA DO JOGO\"));"), "");
  rep("if (carrega(MAPA.daCampanha(v.id), 1)) diz(", "if (carrega(CRIA.copia(v.id, v.nome), 1)) diz(");
};
