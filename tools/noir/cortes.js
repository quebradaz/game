// CORTES: troca ou esvazia funções do index.html pelo nome, sem depender de número de linha nem do texto exato.
// Uso (de outro script): const { troca, esvazia } = require('./cortes.js');
//   troca(html, { "Modulo.funcao": "function funcao() { ... }" })  põe o texto novo no lugar da função, do valor ou da propriedade. Erra se não achar ou se houver duas.
//   esvazia(html, ["desenha", "FXP.toca"], puras)                  apaga as chamadas dessas funções e o que ficar sem fazer nada em volta (if, for, try). A função em si sai depois, na poda.
//     puras = funções que podem sumir junto quando só serviam para decidir a chamada (ex.: fxReduced).
// Precisa de acorn, como o poda.js.
"use strict";
const acorn = require("acorn");
const SCRIPT = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
const partes = (html) => { const L = []; let m; SCRIPT.lastIndex = 0; while ((m = SCRIPT.exec(html))) L.push({ b: m.index + m[0].indexOf(">") + 1, ast: acorn.parse(m[1], { ecmaVersion: 2022 }) }); return L; };
const filhos = (n, f) => { for (const k in n) { if (k === "type") continue; const v = n[k]; if (Array.isArray(v)) v.forEach((x) => x && x.type && f(x)); else if (v && v.type) f(v); } };
const nomeDe = (n) => n.type === "FunctionDeclaration" ? n.id.name : n.type === "VariableDeclarator" && n.id.type === "Identifier" ? n.id.name : n.type === "Property" && !n.computed && n.value.type !== "Identifier" ? n.key.name || String(n.key.value)
  : n.type === "AssignmentExpression" && n.left.type === "MemberExpression" && !n.left.computed && n.left.object.name === "window" ? n.left.property.name : null;
const cola = (html, L) => { for (const [a, b, t] of L.sort((x, y) => y[0] - x[0])) html = html.slice(0, a) + t + html.slice(b); return html; };

function troca(html, T) {
  const falta = new Set(Object.keys(T)), L = [];
  for (const { b, ast } of partes(html)) (function anda(n, cam) {
    const nm = nomeDe(n), c = nm ? cam.concat(nm) : cam;
    if (nm) { const k = c.join("."); if (Object.prototype.hasOwnProperty.call(T, k)) {
      const no = n.type === "VariableDeclarator" ? n.init : n.type === "AssignmentExpression" ? n.right : n.type === "Property" && !n.method && n.kind === "init" ? n.value : n;
      if (!falta.has(k)) throw new Error("duas vezes: " + k); falta.delete(k); L.push([b + no.start, b + no.end, T[k]]); return; } }
    filhos(n, (x) => anda(x, c));
  })(ast, []);
  if (falta.size) throw new Error("não achei: " + [...falta].join(", "));
  return cola(html, L);
}

function esvazia(html, nomes, puras = []) {
  const G = new Set(nomes.filter((n) => !n.includes("."))), D = {}, PU = new Set(puras); const G3 = new Set(nomes.filter((n) => n.split(".").length === 3)); /* lista guardada num objeto: "S.puffs.push" */ for (const n of nomes) if (n.split(".").length === 2) { const [m, f] = n.split("."); (D[m] = D[m] || new Set()).add(f); }
  const conta = {};
  for (;;) {
    const L = [];
    for (const { b, ast } of partes(html)) {
      const pai = new Map(), alvo = [];
      (function anda(n, p, mods) {
        pai.set(n, p); const nm = nomeDe(n); if (nm && D[nm]) mods = mods.concat(nm);
        if (n.type === "CallExpression") { const c = n.callee; let q = null; if (c.type === "Identifier") { if (G.has(c.name)) q = c.name; else for (const m of mods) if (D[m].has(c.name)) q = m + "." + c.name; } else if (c.type === "MemberExpression" && !c.computed && c.object.type === "Identifier" && D[c.object.name] && D[c.object.name].has(c.property.name)) q = c.object.name + "." + c.property.name; else if (c.type === "MemberExpression" && !c.computed && c.object.type === "MemberExpression" && !c.object.computed && c.object.object.type === "Identifier" && G3.has([c.object.object.name, c.object.property.name, c.property.name].join("."))) q = c.object.object.name + "." + c.object.property.name + "." + c.property.name; if (q) { alvo.push(n); conta[q] = (conta[q] || 0) + 1; } }
        filhos(n, (x) => anda(x, n, mods));
      })(ast, null, []);
      const fora = new Set(), feito = [], sai = (n, t) => feito.push([n, t]);
      const puro = (n) => { if (!n) return true; switch (n.type) {
        case "Literal": case "Identifier": case "ThisExpression": case "ArrowFunctionExpression": case "FunctionExpression": return true;
        case "TemplateLiteral": return n.expressions.every(puro); case "ArrayExpression": return n.elements.every(puro);
        case "UnaryExpression": return n.operator !== "delete" && puro(n.argument);
        case "BinaryExpression": case "LogicalExpression": return puro(n.left) && puro(n.right);
        case "ConditionalExpression": return puro(n.test) && puro(n.consequent) && puro(n.alternate);
        case "MemberExpression": return puro(n.object) && (!n.computed || puro(n.property)); case "ChainExpression": return puro(n.expression);
        case "VariableDeclaration": return n.declarations.every((d) => puro(d.init));
        case "UpdateExpression": case "AssignmentExpression": return /^For/.test(pai.get(n).type);
        case "CallExpression": { const c = n.callee, nm = c.type === "Identifier" ? c.name : c.object.type === "Identifier" ? c.object.name + "." + c.property.name : ""; return (PU.has(nm) || /^Math\./.test(nm) || c.type === "MemberExpression" && /^(some|filter|includes|concat|slice|has|get)$/.test(c.property.name) && puro(c.object)) && n.arguments.every(puro); } }
        return false; };
      const vazio = (n) => { // o comando n deixou de existir
        if (fora.has(n)) return; fora.add(n); const p = pai.get(n);
        if (p.type === "BlockStatement") { if (p.body.every((x) => fora.has(x))) { const q = pai.get(p); if (/^(IfStatement|For|While|Try|Block|Program)/.test(q.type) && !(q.type === "TryStatement" && q.finalizer)) { if (corpo(q, p)) return; } } sai(n, ""); return; }
        if (p.type === "Program" || p.type === "SwitchCase") { sai(n, ""); return; }
        if (!corpo(p, n)) sai(n, "{}");
      };
      /** o corpo de um if/for/try ficou vazio: devolve true se o comando inteiro foi resolvido */
      const corpo = (q, c) => {
        if (q.type === "BlockStatement") { vazio(c); return true; }
        if (q.type === "TryStatement") { if (c !== q.block) return false; vazio(q); return true; }
        if (q.type === "IfStatement") { if (c === q.alternate) { sai({ start: q.consequent.end, end: c.end }, ""); return true; } if (q.alternate || !puro(q.test)) return false; vazio(q); return true; }
        if (q.type === "ForOfStatement" || q.type === "ForInStatement") { if (!puro(q.right)) return false; vazio(q); return true; }
        if (q.type === "ForStatement") { if (!puro(q.init) || !puro(q.test) || !puro(q.update)) return false; vazio(q); return true; }
        return false;
      };
      for (const n of alvo) {
        let e = n, p = pai.get(n); if (p.type === "ChainExpression") { e = p; p = pai.get(p); }
        if (p.type === "ExpressionStatement") vazio(p);
        else if (p.type === "LogicalExpression" && p.right === e && pai.get(p).type === "ExpressionStatement" && puro(p.left)) vazio(pai.get(p));
        else if (p.type === "ArrowFunctionExpression" && p.body === e) sai(e, "{}");
        else sai(e, "null");
      }
      // só o corte de fora vale quando um está dentro do outro
      const R = feito.map(([n, t]) => [b + n.start, b + n.end, t]).sort((x, y) => x[0] - y[0] || y[1] - x[1]); let fim = -1; for (const r of R) if (r[0] >= fim) { if (r[2] === "") { while (html[r[0] - 1] === " ") r[0]--; if (html[r[0] - 1] === "\n" && html[r[1]] === "\n") r[0]--; } L.push(r); fim = r[1]; }
    }
    if (process.env.VER) console.error(L.length, L.slice(0, 3).map(([a, b, t]) => JSON.stringify(html.slice(a, b).slice(0, 90)) + " -> " + JSON.stringify(t)).join(" | "));
    if (!L.length) return { html, conta }; html = cola(html, L);
  }
}
/** Tira do CSS os seletores que pedem uma classe ou id que não existe mais, a regra que ficar sem seletor e a animação que ninguém chama. */
function limpaCss(html, nomes) {
  const some = new RegExp("[.#](?:" + nomes.join("|") + ")(?![\\w-])"), sep = (t) => { const L = [""]; let p = 0; for (const c of t) { if (c === "(") p++; if (c === ")") p--; if (c === "," && !p) L.push(""); else L[L.length - 1] += c; } return L; };
  html = html.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (_, a, css, b) => a + css.replace(/\/\*[\s\S]*?\*\/|([^{}/]+)\{([^{}]*)\}/g, (t, sel) => {
    if (!sel || !some.test(sel)) return t; const fica = sep(sel).filter((q) => !some.test(q)); return fica.length ? fica.join(",") + t.slice(sel.length) : ""; }) + b);
  return html.replace(/\n?@keyframes ([\w-]+)\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, (t, n) => html.split(new RegExp("(?<![\\w-])" + n + "(?![\\w-])")).length > 2 ? t : "");
}
/** Peças do criador que já têm arte do jogo novo: apaga a função que as desenhava. Vale para peca("aba", "id", "Nome", função, { ... }) e parentes; pode(id, opções em texto) diz quais. */
function semDesenho(html, pode) {
  const L = [], ids = [];
  for (const { b, ast } of partes(html)) (function anda(n) {
    if (n.type === "CallExpression" && n.arguments.length >= 3) {
      const A = n.arguments, txt = (x) => x && x.type === "Literal" && typeof x.value === "string", k = txt(A[0]) && txt(A[1]) && !txt(A[2]) ? 0 : txt(A[0]) && txt(A[1]) && txt(A[2]) ? 1 : -1;
      const fn = k < 0 ? null : A.slice(k + 2).find((x) => x.type === "ArrowFunctionExpression" || x.type === "FunctionExpression") || (k === 1 && /^(Identifier|CallExpression)$/.test((A[3] || {}).type) ? A[3] : null);
      if (fn && pode(A[k].value, A.filter((x) => x !== fn && x.start > fn.start).map((x) => html.slice(b + x.start, b + x.end)).join())) { L.push([b + fn.start, b + fn.end, "null"]); ids.push(A[k].value); return; }
    }
    filhos(n, anda);
  })(ast);
  return { html: cola(html, L), ids };
}
module.exports = { troca, esvazia, limpaCss, semDesenho };
