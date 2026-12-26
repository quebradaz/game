// CSS MORTO: tira dos <style> do index.html as regras que só valem para classes e ids que não existem mais.
// Uso (de outro script): const { tira, sobra } = require("./css-morto.js");
//   tira(html, nomes)  devolve { html, regras, bytes } sem os seletores que pedem um dos nomes. Regra que fica sem seletor sai inteira,
//                      @media vazio também, e @keyframes que só elas usavam idem.
//   sobra(html, js)    lista os nomes citados no CSS que não aparecem em nenhum texto do jogo (js = arquivos de noir/ somados).
//                      Nome montado aos pedaços ("nr" + n) aparece aqui sem estar morto: conferir antes de tirar.
// Precisa de css-tree (npm i em uma pasta fora do repositório e NODE_PATH apontando para ela).
"use strict";
const csstree = require("css-tree");
const ESTILO = /(<style[^>]*>)([\s\S]*?)(<\/style>)/g;

/** o seletor precisa do nome? (o que está dentro de :is e :not não conta: ali o nome é só uma das saídas) */
const pede = (sel, nomes) => { let r = false; sel.children.forEach((n) => { if ((n.type === "ClassSelector" || n.type === "IdSelector") && nomes.has(n.name)) r = true; }); return r; };
const anims = (ast) => { const L = new Set(); csstree.walk(ast, { visit: "Declaration", enter(d) { if (/^(-webkit-)?animation(-name)?$/.test(d.property)) for (const w of csstree.generate(d.value).match(/[\w-]+/g) || []) L.add(w); } }); return L; };

function tira(html, nomes) {
  nomes = new Set(nomes); let regras = 0; const antes = html.length, usadasAntes = new Set(), usadas = new Set();
  html = html.replace(ESTILO, (m, a, css, z) => {
    const ast = csstree.parse(css); anims(ast).forEach((w) => usadasAntes.add(w));
    csstree.walk(ast, { visit: "Rule", enter(r, item, lista) {
      if (!r.prelude || r.prelude.type !== "SelectorList" || this.atrule && /keyframes$/.test(this.atrule.name)) return;
      r.prelude.children.forEach((s, it, L) => { if (pede(s, nomes)) L.remove(it); });
      if (r.prelude.children.isEmpty) { lista.remove(item); regras++; }
    } });
    anims(ast).forEach((w) => usadas.add(w)); return a + refaz(css, ast) + z;
  });
  html = html.replace(ESTILO, (m, a, css, z) => {
    const ast = csstree.parse(css);
    csstree.walk(ast, { visit: "Atrule", enter(r, item, lista) {
      if (/keyframes$/.test(r.name)) { const n = csstree.generate(r.prelude); if (usadasAntes.has(n) && !usadas.has(n)) { lista.remove(item); regras++; } }
      else if (r.block && r.block.children.isEmpty) lista.remove(item);
    } });
    return a + refaz(css, ast) + z;
  });
  return { html, regras, bytes: antes - html.length };
}
/** corta do texto original o que saiu da árvore, para o resto ficar letra por letra como estava */
function refaz(css, ast) {
  const orig = csstree.parse(css, { positions: true }), corta = [], ch = (n) => csstree.generate(n);
  (function anda(A, B) { // A = original, B = o que ficou, na mesma ordem
    const L = A.toArray(), M = B.toArray(); let j = 0;
    for (const n of L) {
      const igual = M[j]; if (n.type === "Comment" || n.type === "WhiteSpace") { if (igual && igual.type === n.type) j++; continue; }
      if (igual && ch(igual) === ch(n)) { j++; continue; }
      if (igual && n.type === "Atrule" && igual.type === "Atrule" && n.block && igual.block && ch(n.prelude) === ch(igual.prelude) && !/keyframes$/.test(n.name)) { anda(n.block.children, igual.block.children); j++; continue; }
      if (igual && n.type === "Rule" && igual.type === "Rule" && ch(n.block) === ch(igual.block)) { const F = new Set(igual.prelude.children.toArray().map(ch)), S = n.prelude.children.toArray(); if (F.size && S.some((s) => F.has(ch(s)))) { corta.push([n.prelude.loc.start.offset, n.prelude.loc.end.offset, S.filter((s) => F.has(ch(s))).map((s) => css.slice(s.loc.start.offset, s.loc.end.offset)).join(",")]); j++; continue; } }
      corta.push([n.loc.start.offset, n.loc.end.offset, ""]);
    }
    if (j !== M.length) throw new Error("css-morto: perdi o lugar em " + (M[j] ? ch(M[j]).slice(0, 80) : "?"));
  })(orig.children, ast.children);
  for (const [i, f, t] of corta.sort((x, y) => y[0] - x[0])) css = css.slice(0, i) + t + css.slice(f);
  return css.replace(/\n[ \t]*(?=\n)/g, "");
}
function sobra(html, js) {
  const css = []; const cod = html.replace(ESTILO, (m, a, c) => { css.push(c); return ""; }) + js, W = new Set(cod.match(/[A-Za-z_][\w-]*/g)), N = new Map();
  for (const c of css) csstree.walk(csstree.parse(c), (n) => { if ((n.type === "ClassSelector" || n.type === "IdSelector") && !W.has(n.name)) N.set(n.name, (N.get(n.name) || 0) + 1); });
  return N;
}
module.exports = { tira, sobra };
