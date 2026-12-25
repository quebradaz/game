// PEÇAS DO ESTÚDIO: roupa e acessório que o admin desenha no jogo (noir/estudio-roupa.js) e publica pela loja viram peça do personagem novo.
// Um item de LOOK.ITEMS com `px` é do estúdio. O desenho novo (px.v = 2) já está na grade do ateliê:
//   { v: 2, lugar, pal: ["#rrggbb"], zona: "1213", p: { parte: { d } }, aberta, cabelo }
//   zona: um dígito por cor. 1 = muda com a tinta spray, 2 = cor fixa, 3 e 4 = o mesmo, acesa.
//   d: uma cor por ponto (0 = vazio, n = cor n), no mesmo resumo de ATELIE.fecha.
//   parte: cab (cabeça, 70 x 74); peito, braco, ante, bacia, coxa, canela, pe (tamanho de AC.cx); f0, f1, f2 = pedaços do que se leva por cima
//   da roupa, numa folha de 120 x 130 com { em: osso, atras, fis: balanço, fx, fy: ponto preso, em pontos da folha }.
// O desenho antigo (28 x 28, 56 x 56...) é convertido na hora: aumenta para a grade nova e entra no mesmo lugar do corpo.
"use strict";
window.PECAEST = (() => {
  const CAB = [70, 74], FOLHA = [120, 130], PIVO = { cabeca: [56, 52], peito: [56, 69], coxaP: [56, 88] }, FIS = ["", "pano", "bolsa", "pendulo", "mola", "helice", "pluma"];
  /** lugar -> { ponto do servidor, partes, nome } */
  const LUGAR = {
    chapeu: { slot: "hat", nome: "Chapéu", partes: ["cab"] }, oculos: { slot: "face", nome: "Óculos", partes: ["cab"] }, mascara: { slot: "face", nome: "Máscara", partes: ["cab"] }, ouvido: { slot: "face", nome: "Fone e brinco", partes: ["cab"] },
    camiseta: { slot: "chest", nome: "Camiseta", partes: ["peito", "braco", "ante"] }, blusa: { slot: "chest", nome: "Blusa e jaqueta", partes: ["peito", "braco", "ante"] }, calca: { slot: "legs", nome: "Calça e short", partes: ["bacia", "coxa", "canela"] }, pe: { slot: "feet", nome: "Calçado", partes: ["pe", "canela"] },
    costas: { slot: "back", nome: "Costas", partes: ["f0", "f1", "f2"] }, frente: { slot: "front", nome: "Frente e pescoço", partes: ["f0", "f1", "f2"] }
  };
  // tamanho de cada parte: [largura, altura, x e y do osso]. São as medidas de noir/pecas/corpo/atlas.json
  const TAM = { cab: [70, 74, 0, 0], peito: [48, 50, 23, 41], bacia: [42, 34, 21, 8], braco: [30, 42, 15, 11], ante: [26, 38, 13, 9], coxa: [36, 52, 18, 12], canela: [32, 46, 16, 9], pe: [36, 24, 12, 6], f0: [120, 130, 0, 0], f1: [120, 130, 0, 0], f2: [120, 130, 0, 0] };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), okc = (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c), idA = (id) => String(id).replace(/_/g, "-");
  const novo = (px) => !!px && px.v === 2 && !!LUGAR[px.lugar] && Array.isArray(px.pal) && !!px.p;
  const I = () => typeof LOOK !== "undefined" ? LOOK.ITEMS : {};
  /** lugar no ateliê e nome da peça lá, ou null quando ela vai por cima da roupa */
  function lugar(it) {
    const px = it.px; let l = null; if (novo(px)) l = px.lugar; else if (it.slot === "head") l = "chapeu"; else if (it.slot === "chest") l = /jacket|hoodie/.test(px.style) ? "blusa" : "camiseta"; else if (it.slot === "legs") l = "calca"; else if (it.slot === "feet") l = "pe"; else if (it.spot === "face") l = "oculos";
    return !l || l === "costas" || l === "frente" ? null : [l, idA(it.id)];
  }
  /** texto guardado -> uma cor por ponto; torto ou curto fica vazio no que falta */
  function abre(d, n) { const o = new Uint8Array(n); try { const b = atob(d); let i = 0; for (let j = 0; j + 1 < b.length && i < n; j += 2) { const k = Math.min(n - i, b.charCodeAt(j)); o.fill(b.charCodeAt(j + 1), i, i + k); i += k; } } catch (e) {} return o; }
  /** { parte: { w, h, ox, oy, d, z, luz } } e a cor média de cada zona */
  function le(px) {
    const pal = px.pal.slice(0, 62).map((c) => okc(c) ? hex(c) : [128, 128, 128]), zs = String(px.zona || ""), so = [0, 0, 0, 0], sf = [0, 0, 0, 0], p = {};
    for (const k of LUGAR[px.lugar].partes) {
      const q = px.p[k], t = TAM[k]; if (!q || typeof q.d !== "string" || q.d.length > 24000) continue; const [w, h, ox, oy] = t, m = abre(q.d, w * h), d = new Uint8ClampedArray(w * h * 4), z = new Uint8ClampedArray(w * h * 4); let luz = null, n = 0;
      for (let i = 0; i < m.length; i++) { const c = pal[m[i] - 1]; if (!c) continue; n++; const v = +zs[m[i] - 1] || 1, a = v > 2, zz = v === 2 || v === 4 ? 2 : 1, s = zz === 1 ? so : sf, j = i * 4; d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = a && k !== "cab" ? 250 : 255; if (a && k === "cab") (luz || (luz = new Uint8Array(w * h)))[i] = 1; z[j] = zz * 25; for (let e = 0; e < 3; e++) s[e] += c[e]; s[3]++; }
      if (n) p[k] = { w, h, ox, oy, d, z, luz, n, ped: q };
    }
    return { p, z: [so, sf].map((s) => s[3] ? s.slice(0, 3).map((v) => v / s[3]) : [128, 128, 128]), aberta: px.aberta, cabelo: px.cabelo };
  }
  // ---------- desenho antigo -> grade nova ----------
  const sombra = (c, k) => "#" + hex(c).map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k).toString(16).padStart(2, "0")).join("");
  function papel(c, d) { return { h: c[0], H: c[1], l: c[2], d, D: sombra(d, -.35), w: sombra(d, .45), k: "#141016", v: d, V: sombra(d, .55), r: "#2a6ab0", R: "#16285e" }; }
  const LETRA = "hHldDwkvVrR", K = 90 / 62;
  function resumo(o) { let s = ""; for (let i = 0; i < o.length;) { let n = 1; while (i + n < o.length && o[i + n] === o[i] && n < 255) n++; s += String.fromCharCode(n, o[i]); i += n; } return btoa(s); }
  /** px antigo -> px novo. Calça e calçado antigos só tinham estampa: viram a peça lisa na cor deles */
  function moderna(it) {
    const px = it.px, l = lugar(it), lg = l ? l[0] : it.spot === "back" ? "costas" : "frente", c = (it.c || []).slice(0, 3), P = papel([c[0], c[1] || c[0], c[2] || c[0]].map((q) => okc(q) ? q : "#808080"), okc(it.d) ? it.d : "#c0a040"), rows = Array.isArray(px.rows) ? px.rows : [], H = rows.length, W = H ? rows[0].length : 0;
    const pal = [...LETRA].map((k) => P[k]), zona = [...LETRA].map((k) => /[hHl]/.test(k) ? "1" : "2"), r = { v: 2, lugar: lg, pal, zona: zona.join(""), p: {} };
    const poe = (k, ax, ay, bx, by, o = {}) => { const [w, h] = TAM[k], m = o.m || new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = Math.floor((x + .5 - ax) / K + bx), Y = Math.floor((y + .5 - ay) / K + by), q = rows[Y] && rows[Y][X]; if (q && q !== "." && (!o.so || m[y * w + x])) m[y * w + x] = LETRA.indexOf(q) + 1; } r.p[k] = Object.assign({ d: resumo(m) }, o.ped); };
    if (lg === "chapeu" || lg === "oculos") { poe("cab", 34, 50, 12.5, 25.5); if (px.keepHair) r.cabelo = 1; }
    else if (lg === "costas" || lg === "frente") poe("f0", 56, 88, 30.5, 45.5, { ped: { em: "peito", atras: lg === "costas" ? 1 : 0, fis: "" } });
    else { // peça lisa do ateliê, tingida com a cor do item; na camiseta a estampa entra no peito
      const base = { camiseta: px.style === "tank" ? "regata" : px.style === "shirt" ? "social" : "lisa", blusa: px.style === "hoodie" ? "moletom" : "jaqueta", calca: px.style === "shorts" ? "bermuda" : "lisa", pe: px.style === "boot" ? "bota" : "tenis" }[lg], A = ATELIE.arteDe(lg, base), lum = (a, i) => a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11;
      let s = 0, n = 0; for (const k in A) for (let i = 0; i < A[k].d.length; i += 4) if (A[k].d[i + 3]) { s += lum(A[k].d, i); n++; } const med = Math.max(8, s / Math.max(1, n));
      for (const k in A) { if (!LUGAR[lg].partes.includes(k)) continue; const q = A[k], m = new Uint8Array(q.w * q.h); for (let i = 0; i < m.length; i++) if (q.d[i * 4 + 3]) { const v = lum(q.d, i * 4) / med; m[i] = v < .8 ? 2 : v > 1.25 ? 3 : 1; } if (k === "peito" && lg !== "calca" && W) poe("peito", 25, 22, 12, 12, { m, so: 1 }); else r.p[k] = { d: resumo(m) }; }
      if (px.style === "jacket") r.aberta = 1;
    }
    return r;
  }
  const PRONTA = new WeakMap(); /** desenho novo do item, convertido se preciso */
  const desenho = (it) => { if (novo(it.px)) return it.px; let r = PRONTA.get(it.px); if (!r) PRONTA.set(it.px, r = moderna(it)); return r; };
  // ---------- por cima da roupa ----------
  const PED = new WeakMap();
  function pedacos(it) {
    if (lugar(it)) return []; const px = desenho(it); let L = PED.get(px); if (L) return L; L = []; const R = le(px);
    for (const k in R.p) { const q = R.p[k], s = q.ped, em = PIVO[s.em] ? s.em : "peito"; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let i = 0; i < q.w * q.h; i++) if (q.d[i * 4 + 3]) { const x = i % q.w, y = i / q.w | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, c = document.createElement("canvas"), im = new ImageData(w, h); c.width = w; c.height = h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let e = 0; e < 4; e++) { const v = q.d[((y + y0) * q.w + x + x0) * 4 + e]; im.data[(y * w + x) * 4 + e] = e === 3 && v ? 255 : v; }
      c.getContext("2d").putImageData(im, 0, 0); const o = { c, d: im.data, w, h, ox: PIVO[em][0] - x0, oy: PIVO[em][1] - y0, em, atras: !!s.atras }; if (s.fis && FIS.includes(s.fis)) o.fis = s.fis; if (o.fis && window.BALANCO) { // balança (noir/balanco.js): gira em volta do ponto preso; sem ponto marcado, o meio do topo
        const tem = Number.isFinite(s.fx) && Number.isFinite(s.fy), fx = tem ? s.fx : x0 + w / 2, fy = tem ? s.fy : y0;
        Object.assign(o, { ox: fx - x0, oy: fy - y0, u: (fx - 56) / 1.5, v: ({ cabeca: 52.3, coxaP: 97, peito: 82.5 }[em] - fy) / 1.5 }); }
      L.push(o); }
    PED.set(px, L); return L;
  }
  /** miniatura da peça: a primeira parte desenhada, sem as sobras */
  function mini(it) {
    const R = le(desenho(it)), q = Object.values(R.p)[0], c = document.createElement("canvas"); c.width = c.height = 1; if (!q) return c; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let i = 0; i < q.w * q.h; i++) if (q.d[i * 4 + 3]) { const x = i % q.w, y = i / q.w | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; c.getContext("2d").putImageData(new ImageData(q.d, q.w, q.h), -x0, -y0); return c;
  }
  // ---------- entrada no ateliê ----------
  const POSTA = new Map(); // id do ateliê -> px já posto
  const doEst = () => Object.values(I()).filter((it) => it.px && /^st_/.test(it.id));
  /** só os nomes, antes de a arte chegar: o visual guardado não perde a peça */
  function nomes(N) { for (const it of doEst()) { const l = lugar(it); if (l && N[l[0]]) Object.defineProperty(N[l[0]], l[1], { value: it.name, enumerable: false, configurable: true, writable: true }); } }
  /** põe (ou troca) a peça de um item. Devolve true se mudou alguma coisa */
  function poe(it) {
    if (!it || !it.px || !window.ATELIE) return false; const l = lugar(it); if (!l) { const n = POSTA.get(it.id) !== it.px; POSTA.set(it.id, it.px); if (n && window.ROUPEIRO) ROUPEIRO.esquece(it.id); return n; }
    const px0 = it.px, id = l[1]; if (POSTA.get(id) === px0) return false; if (!ATELIE.cx()) { ATELIE.registra(l[0], id, it.name); return false; }
    try { if (!ATELIE.registra(l[0], id, it.name, le(desenho(it)))) return false; } catch (e) { console.warn("peça do estúdio", it.id, e); return false; } POSTA.set(id, px0); return true;
  }
  function todas() { let n = 0; for (const it of doEst()) if (poe(it)) n++; if (n) { if (window.MANEQUIM) MANEQUIM.esvazia(); if (window.ROUPEIRO) ROUPEIRO.refaz(); try { ONL.lkDeNovo(); } catch (e) {} /* o parceiro já veste a peça que acabou de chegar */ } return n; }
  let quando = 0; /** o parceiro veste uma peça que este aparelho não conhece: busca o catálogo, no máximo a cada 10 s */
  function falta() { const t = Date.now(); if (t - quando < 1e4 || !window.STUDIO || !STUDIO.fetchCatalog) return; quando = t; setTimeout(() => { try { STUDIO.fetchCatalog(); } catch (e) {} }, 0); }
  addEventListener("load", () => { if (window.ATELIE) ATELIE.pronto.then(todas); });
  return { LUGAR, TAM, CAB, FOLHA, PIVO, FIS, lugar, novo, le, abre, resumo, moderna, desenho, mini, pedacos, nomes, poe, todas, falta, idA };
})();
