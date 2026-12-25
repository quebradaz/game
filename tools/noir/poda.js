// PODA: tira do index.html o código que ninguém mais chama. É o que sobra quando um desenho antigo sai do jogo.
// Uso (de outro script): const { poda } = require('./poda.js'); const { html, tirados } = poda(html, { fora, aprova });
//   fora   = o que os arquivos de fora usam do index.html: usos(js) de cada noir/*.js. Nome citado ali fica.
//   quem   = função que recebe { nome: [quem usa] } a cada volta, para investigar por que algo ficou.
//   aprova = módulos ("const X = (() => {...})()") que podem sair quando ninguém usa. Sem estar na lista eles ficam e aparecem em `duvida`.
// Precisa de acorn e eslint-scope (npm i em uma pasta fora do repositório e NODE_PATH apontando para ela).
"use strict";
const acorn = require("acorn"), escopo = require("eslint-scope");
const SCRIPT = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g, FN = /^(FunctionExpression|ArrowFunctionExpression|ClassExpression)$/;

/** chamada imediata de função: (() => {...})() */
const iife = (n) => n && n.type === "CallExpression" && FN.test(n.callee.type) ? n.callee : null;
/** valor que pode sumir sem mudar nada: não chama ninguém nem escreve em lugar nenhum */
function puro(n) {
  if (!n) return true;
  switch (n.type) {
    case "Literal": case "Identifier": case "FunctionExpression": case "ArrowFunctionExpression": case "ThisExpression": return true;
    case "TemplateLiteral": return n.expressions.every(puro);
    case "ArrayExpression": return n.elements.every((e) => !e || puro(e));
    case "ObjectExpression": return n.properties.every((p) => p.type === "Property" && (!p.computed || puro(p.key)) && puro(p.value));
    case "UnaryExpression": return n.operator !== "delete" && puro(n.argument);
    case "BinaryExpression": case "LogicalExpression": return puro(n.left) && puro(n.right);
    case "ConditionalExpression": return puro(n.test) && puro(n.consequent) && puro(n.alternate);
    case "MemberExpression": return puro(n.object) && (!n.computed || puro(n.property));
    case "NewExpression": return n.callee.type === "Identifier" && /^(Map|Set|WeakMap|WeakSet|Uint8Array|Float32Array)$/.test(n.callee.name) && n.arguments.every(puro);
    case "CallExpression": return n.callee.type === "Identifier" && /^(mkCanvas|RNG|hex|rgb|mix|shade)$/.test(n.callee.name) && n.arguments.every(puro) || n.callee.type === "MemberExpression" && n.callee.object.type === "Identifier" && /^(Math|Object)$/.test(n.callee.object.name) && !/^(assign|define)/.test(n.callee.property.name) && n.arguments.every(puro);
  }
  return false;
}
/** objeto que o módulo entrega: { a, b, c } direto ou no return do fim */
function entrega(n) {
  if (n && n.type === "ObjectExpression") return n;
  const f = iife(n); if (!f) return null;
  if (f.body.type === "ObjectExpression") return f.body;
  const r = f.body.type === "BlockStatement" && f.body.body.filter((s) => s.type === "ReturnStatement");
  return r && r.length === 1 && r[0].argument && r[0].argument.type === "ObjectExpression" ? r[0].argument : null;
}
/** o que um arquivo de fora usa do jogo, só os nomes globais de verdade ("X" ou "X.y"), sem comentário, texto nem variável dele */
function usos(js) {
  const ast = acorn.parse(js, { ecmaVersion: 2022, ranges: true }), L = [], pai = new Map(); (function anda(n, p) { pai.set(n, p); for (const k in n) { if (k === "range") continue; const v = n[k]; if (Array.isArray(v)) v.forEach((x) => x && x.type && anda(x, n)); else if (v && v.type) anda(v, n); } })(ast, null);
  const poe = (n, nm) => { const p = pai.get(n); L.push(p.type === "MemberExpression" && p.object === n && !p.computed ? nm + "." + p.property.name : p.type === "UnaryExpression" ? nm + ".__teste" : nm); };
  for (const r of escopo.analyze(ast, { ecmaVersion: 2022, sourceType: "script" }).globalScope.through) { const n = r.identifier, p = pai.get(n); if (n.name === "window" && p.type === "MemberExpression" && p.object === n) { if (!p.computed) poe(p, p.property.name); } else poe(n, n.name); }
  return L.join("\n");
}
const nomeP = (p) => p.type === "Property" && !p.computed ? p.key.name || String(p.key.value) : null;

function passo(html, o) {
  const partes = []; let m; SCRIPT.lastIndex = 0;
  while ((m = SCRIPT.exec(html))) partes.push({ ini: m.index + m[0].indexOf(">") + 1, src: m[1] });
  const fora = (html.replace(SCRIPT, " ").match(/\bon[a-z]+="[^"]*"/g) || []).join("\n") + "\n" + o.fora, palavras = new Set(fora.match(/(?<![\w$.])[A-Za-z_$][\w$]*|(?<=window\.)[A-Za-z_$][\w$]*/g)), foraDe = (M) => { const s = new Set(); let solto = false; if (!palavras.has(M)) return { s, solto }; const re = new RegExp("(?<![\\w$.])(?:window\\.)?" + M.replace(/\$/g, "\\$") + "(?![\\w$])(\\s*\\??\\.\\s*([A-Za-z_$][\\w$]*))?", "g"); let q; while ((q = re.exec(fora))) if (q[2]) s.add(q[2]); else solto = true; return { s, solto }; };
  const un = [], topo = new Map(), refs = [], porVar = new Map();
  const nova = (u) => { u.viva = false; un.push(u); return u; };
  for (const P of partes) {
    P.lin = html.slice(0, P.ini).split("\n").length; P.ast = acorn.parse(P.src, { ecmaVersion: 2022, ranges: true, locations: true }); P.sm = escopo.analyze(P.ast, { ecmaVersion: 2022, sourceType: "script" });
    const pai = P.pai = new Map(); (function anda(n, p) { pai.set(n, p); for (const k in n) { if (k === "loc" || k === "range") continue; const v = n[k]; if (Array.isArray(v)) v.forEach((x) => x && x.type && anda(x, n)); else if (v && v.type) anda(v, n); } })(P.ast, null);
    P.un = new Map(); const g = P.sm.globalScope;
    for (const sc of P.sm.scopes) for (const v of sc.variables) {
      if (sc.type === "class") continue; // o nome da classe visto de dentro dela é o mesmo de fora
      if (v.defs.length !== 1) { if (sc === g && v.defs.length) topo.set(v.name, null); continue; }
      const d = v.defs[0]; let u = null;
      if (d.type === "FunctionName" && d.node.type === "FunctionDeclaration") u = nova({ nome: v.name, no: d.node, corta: d.node, P });
      else if (d.type === "ClassName" && d.node.type === "ClassDeclaration") u = nova({ nome: v.name, no: d.node, corta: d.node, P });
      else if (d.type === "Variable" && d.node.id.type === "Identifier" && d.parent.type === "VariableDeclaration" && !/^For(In|Of)?Statement$/.test(pai.get(d.parent).type)) {
        const mod = iife(d.node.init) || d.node.init && !puro(d.node.init); if (!mod || o.aprova.has(v.name)) u = nova({ nome: v.name, no: d.node, corta: d.node, decl: d.parent, P }); else if (sc === g) P.dz = (P.dz || new Set()).add(v.name);
      }
      const topoV = sc === g; if (topoV) topo.set(v.name, u);
      if (u) { P.un.set(u.no, u); u.topo = topoV; } porVar.set(v, u);
      // propriedades do módulo
      if (d.type === "Variable") { const ob = entrega(d.node.init); if (ob && ob.properties.every(nomeP) && (topoV || true)) { const md = { nome: v.name, v, topo: topoV, props: new Map(), solto: false, ob, no: d.node, P }; for (const p of ob.properties) { const q = nova({ nome: v.name + "." + nomeP(p), no: p, corta: p, prop: 1, P }); md.props.set(nomeP(p), q); P.un.set(p, q); } porVar.set("m" + v.name + (topoV ? "" : "@" + partes.indexOf(P) + ":" + d.node.start), md); v._md = md; if (topoV) topo.set("m:" + v.name, md); else (P.mods = P.mods || []).push(md); } }
    }
  }
  const raiz = new Set(); const marca = (u) => { if (u && !u.viva) { u.viva = true; muda = true; } }; let muda = false;
  const cadeia = (P, n) => { const c = []; for (let x = n; x; x = P.pai.get(x)) { const u = P.un.get(x); if (u) c.push(u); } return c; };
  /** uso(P, no) de uma variável com módulo: diz a propriedade lida, "teste" (só pergunta se existe) ou "solto" */
  const lido = (P, id) => {
    let n = id, p = P.pai.get(n); if (p.type === "MemberExpression" && p.property === n && !p.computed) { n = p; p = P.pai.get(n); }
    if (p.type === "MemberExpression" && p.object === n) { if (!p.computed) return p.property.name; if (p.property.type === "Literal") return String(p.property.value); return "*"; }
    if (p.type === "ChainExpression") return "*";
    if (p.type === "UnaryExpression" && /^(typeof|!)$/.test(p.operator)) return "?";
    if ((p.type === "LogicalExpression" && p.operator === "&&" && p.left === n) || (/^(IfStatement|ConditionalExpression)$/.test(p.type) && p.test === n)) return "?";
    if (p.type === "AssignmentExpression" && p.right === n && p.left.type === "MemberExpression" && p.left.object.name === "window" && !p.computed && p.left.property.name === id.name) return "?";
    if (p.type === "ExpressionStatement") return "?";
    return "*";
  };
  for (const P of partes) {
    for (const sc of P.sm.scopes) for (const r of sc.references) {
      const id = r.identifier; if (r.init && r.writeExpr) continue; const v = r.resolved && r.resolved.scope !== P.sm.globalScope ? r.resolved : null;
      const e = { P, id, cad: cadeia(P, id) }; if (v) { e.u = porVar.get(v); e.md = v._md; } else { e.g = id.name; e.u = topo.get(id.name); e.md = topo.get("m:" + id.name); } if (e.u || e.md) { if (e.md) e.como = lido(P, id); refs.push(e); }
      if (id.name === "window") { const p = P.pai.get(id); if (p.type === "MemberExpression" && p.object === id) { if (p.computed && p.property.type !== "Literal") o.aviso && o.aviso("window[...] linha " + (P.lin + id.loc.start.line - 1)); const nm = p.computed ? p.property.value : p.property.name; const u = topo.get(nm), md = topo.get("m:" + nm); if (u || md) { const f = { P, id: p.property, cad: e.cad, u, md }; const pp = P.pai.get(p); f.escreve = pp.type === "AssignmentExpression" && pp.left === p && pp.right.type === "Identifier" && pp.right.name === nm; if (md) f.como = lido(P, p.property); if (!f.escreve) refs.push(f); else f.exp = 1; } } }
    }
    // this.x dentro do módulo conta como uso de x
    const porNo = new Map(); for (const q of [...(P.mods || []), ...[...topo].filter(([k]) => k.startsWith("m:")).map(([, q]) => q)]) if (q) porNo.set(q.no, q);
    for (const [n, p] of P.pai) if (n.type === "MemberExpression" && n.object.type === "ThisExpression" && !n.computed) for (let x = p; x; x = P.pai.get(x)) { const md = porNo.get(x); if (md && md.props.has(n.property.name)) refs.push({ P, id: n, cad: cadeia(P, n), md, como: n.property.name, u: null }); }
  }
  // tirar a linha "window.X = X" junto com X: ela não conta como uso, mas sai também
  const janela = []; for (const P of partes) for (const [n] of P.pai) if (n.type === "ExpressionStatement" && n.expression.type === "AssignmentExpression" && n.expression.left.type === "MemberExpression" && n.expression.left.object.name === "window" && n.expression.right.type === "Identifier" && n.expression.left.property.name === n.expression.right.name && P.pai.get(n) === P.ast) { janela.push({ P, n, nome: n.expression.right.name }); }
  const pulaJanela = new Set(janela.map((j) => j.n.expression.right));
  // raízes: citado por fora
  for (const [k, u] of topo) { if (k.startsWith("m:")) { const md = u, f = foraDe(md.nome); if (f.solto) md.solto = true; f.s.forEach((x) => marca(md.props.get(x))); } else if (u && (palavras.has(k) || o.fica.has(k))) marca(u); }
  const vale = new Set(), pend = refs.filter((r) => !pulaJanela.has(r.id));
  do { muda = false; for (const r of pend) { if (vale.has(r)) continue; if (!r.cad.every((u) => u.viva)) continue; vale.add(r); if (r.u) marca(r.u); if (r.md) { if (r.como === "*") r.md.solto = true; else if (r.como !== "?") marca(r.md.props.get(r.como)); } }
    for (const md of new Set([...porVar.values()].filter((x) => x && x.props))) if (md.solto || o.inteiro.has(md.nome)) for (const q of md.props.values()) marca(q); } while (muda);
  // cortes
  const mortas = un.filter((u) => !u.viva), cortes = [], tirados = [], dentroDe = (u) => cadeia(u.P, u.P.pai.get(u.no)).some((q) => !q.viva);
  const porDecl = new Map(), porObj = new Map();
  for (const u of mortas) { if (dentroDe(u)) continue; tirados.push({ nome: u.nome, tam: u.no.end - u.no.start, linha: u.P.lin + u.no.loc.start.line - 1 }); if (u.prop) { const ob = u.P.pai.get(u.no); (porObj.get(ob) || porObj.set(ob, { P: u.P, l: new Set() }).get(ob)).l.add(u.no); } else if (u.decl) (porDecl.get(u.decl) || porDecl.set(u.decl, { P: u.P, l: new Set() }).get(u.decl)).l.add(u.no); else cortes.push([u.P, u.no.start, u.no.end, 1]); }
  const lista = (P, itens, l) => { // tira itens de uma lista separada por vírgula
    for (let i = 0; i < itens.length; i++) { if (!l.has(itens[i])) continue; const ult = !itens.slice(i + 1).some((x) => !l.has(x)); if (!ult) cortes.push([P, itens[i].start, itens[i + 1].start]); else { let a = i; while (a > 0 && l.has(itens[a - 1])) a--; cortes.push([P, a > 0 ? itens[a - 1].end : itens[a].start, itens[itens.length - 1].end]); break; } }
  };
  for (const [d, q] of porDecl) if (q.l.size === d.declarations.length) cortes.push([q.P, d.start, d.end, 1]); else lista(q.P, d.declarations, q.l);
  for (const [ob, q] of porObj) lista(q.P, ob.properties, q.l);
  for (const j of janela) { const u = topo.get(j.nome); if (u && !u.viva) cortes.push([j.P, j.n.start, j.n.end, 1]); }
  let out = html; const abs = cortes.map(([P, a, b, linha]) => { a += P.ini; b += P.ini; if (linha) { // comentário colado em cima e a linha vazia vão junto
    let ini = html.lastIndexOf("\n", a - 1) + 1; if (!html.slice(ini, a).trim()) { for (;;) { const p = html.lastIndexOf("\n", ini - 2) + 1, t = html.slice(p, ini - 1).trim(); if (/^\/\//.test(t)) { ini = p; continue; } if (/\*\/$/.test(t)) { const k = html.lastIndexOf("/*", ini); if (k > 0 && !html.slice(html.lastIndexOf("\n", k) + 1, k).trim() && html.slice(k, ini).indexOf("*/") === html.slice(k, ini).lastIndexOf("*/")) { ini = html.lastIndexOf("\n", k) + 1; continue; } } break; } const fim = html.indexOf("\n", b); if (fim > 0 && !html.slice(b, fim).replace(";", "").trim()) { a = ini; b = fim + 1; } } }
    return [a, b]; }).sort((x, y) => y[0] - x[0]);
  let lim = Infinity; for (const [a, b] of abs) { if (b > lim) { if (a >= lim) continue; out = out.slice(0, a) + out.slice(lim); lim = a; continue; } out = out.slice(0, a) + out.slice(b); lim = a; }
  if (o.quem) { const q = {}; for (const r of pend) if (vale.has(r)) { const de = (r.cad.map((u) => u.nome).reverse().join(">") || "(solto)") + ":" + (r.P.lin + r.id.loc.start.line - 1); for (const k of [r.u && (r.u.topo || r.u.prop ? "" : "~") + r.u.nome, r.md && r.como && r.como !== "?" && r.md.nome + "." + r.como]) if (k) (q[k] = q[k] || []).push(de); } o.quem(q); }
  const duvida = []; for (const P of partes) for (const n of P.dz || []) if (!palavras.has(n) && !pend.some((r) => vale.has(r) && (r.g === n || r.id.name === n) && r.como !== "?")) duvida.push(n);
  return { html: out, tirados, duvida };
}
/** repete até não sobrar nada solto */
function poda(html, o) {
  o = Object.assign({ fora: "", aprova: [], fica: [], inteiro: [] }, o); for (const k of ["aprova", "fica", "inteiro"]) o[k] = new Set(o[k]);
  const tudo = []; for (;;) { const r = passo(html, o); if (process.env.VER) console.error("volta", r.tirados.length, r.html.length, Date.now() % 1e7); if (r.tirados.length) tudo.push(...r.tirados); if (r.html === html) return { html, tirados: tudo, duvida: r.duvida }; html = r.html; }
}
module.exports = { poda, usos, SCRIPT };
