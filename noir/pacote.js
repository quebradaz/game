// PACOTE: a arte que o jogo pede para abrir vem junta em poucos arquivos grandes, em vez de uns 600 pequenos.
// Quem usa continua pedindo "noir/pecas/x.png" como sempre: imagem e fetch de um arquivo do pacote são atendidos por aqui.
// Pacote baixado fica guardado no aparelho (Cache Storage), então a segunda abertura não depende da internet. Um pedaço que falha ou para no meio é pedido de novo.
// Montado por tools/noir/pacote.js. Mudou arte em noir/: rodar de novo (tools/noir/monta.js já roda).
"use strict";
window.PACOTE = (() => {
  const DIR = "noir/pacote/", GUARDA = "qz-noir", TENTA = 7, PARADO = 20000, I = window.PACOTE_LISTA || { p: [], a: {} }, P = I.p.map((q) => ({ ...q, tem: 0, b: null, pr: null }));
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src"), busca = window.fetch.bind(window), TIPO = { png: "image/png", webp: "image/webp", json: "application/json" }, espera = (ms) => new Promise((r) => setTimeout(r, ms));
  let falhou = 0; const chave = (u) => typeof u === "string" && u.startsWith("noir/") ? u.split("?")[0] : "";
  /** baixa um pacote contando os bytes; sem byte novo por 20 s, desiste e tenta outra vez */
  async function baixa(q) {
    const ab = new AbortController(); let t; const vivo = () => { clearTimeout(t); t = setTimeout(() => ab.abort(), PARADO); }; vivo();
    try {
      const r = await busca(DIR + q.n, { signal: ab.signal }); if (!r.ok) throw Error("pacote " + r.status);
      if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); if (b.byteLength !== q.t) throw Error("pacote cortado"); return b; }
      const l = r.body.getReader(), u = new Uint8Array(q.t); let n = 0; for (;;) { const { done, value } = await l.read(); if (done) break; if (n + value.length > q.t) throw Error("pacote maior"); u.set(value, n); n += value.length; q.tem = n; vivo(); } if (n !== q.t) throw Error("pacote cortado"); return u.buffer;
    } finally { clearTimeout(t); }
  }
  async function traz(q) {
    let c = null; try { c = await Promise.race([caches.open(GUARDA), espera(1500).then(() => null)]); const m = c && await c.match(DIR + q.n); if (m) { const b = await m.arrayBuffer(); if (b.byteLength === q.t) { q.tem = q.t; return b; } } } catch (e) {}
    for (let i = 0; ; i++) try { const b = await baixa(q); q.tem = q.t; if (c) c.put(DIR + q.n, new Response(b.slice(0), { headers: { "Content-Type": "application/octet-stream" } })).catch(() => {}); return b; } catch (e) { q.tem = 0; if (i + 1 >= TENTA) { falhou = 1; throw e; } await espera(Math.min(8000, 400 << i)); }
  }
  const pega = (q) => q.pr || (q.pr = traz(q).then((b) => q.b = b));
  /** quem pede uma peça de outro pacote espera o primeiro terminar */
  const vez = async (q) => { if (q !== P[0] && !q.pr) await pega(P[0]).catch(() => {}); return pega(q); };
  const tem = (k) => Object.hasOwn(I.a, k), pedaco = async (k) => { const [n, o, t] = I.a[k]; const b = await vez(P[n]); return new Blob([new Uint8Array(b, o, t)], { type: TIPO[k.split(".").pop()] || "" }); };
  Object.defineProperty(HTMLImageElement.prototype, "src", { ...src, set(u) {
    this._de = u; const k = chave(u); if (!k || !tem(k)) return src.set.call(this, u); const v = this._pac = {};
    pedaco(k).then((b) => { if (this._pac !== v) return; const w = URL.createObjectURL(b), f = () => { URL.revokeObjectURL(w); this.removeEventListener("load", f); this.removeEventListener("error", f); }; this.addEventListener("load", f); this.addEventListener("error", f); src.set.call(this, w); }, () => { if (this._pac === v) src.set.call(this, u); });
  } });
  window.fetch = (u, o) => { const k = chave(u); return k && tem(k) ? pedaco(k).then((b) => new Response(b, { status: 200 }), () => busca(u, o)) : busca(u, o); };
  // o primeiro pacote é o do personagem e das armas. Os outros só começam quando ele chegou: baixando juntos, numa internet fraca, o personagem era o último a aparecer
  if (P.length) { const resto = () => { for (const q of P.slice(1)) pega(q).catch(() => {}); }; pega(P[0]).then(resto, resto); }
  try { caches.open(GUARDA).then((c) => c.keys().then((L) => L.forEach((r) => { if (!P.some((q) => r.url.endsWith("/" + q.n))) c.delete(r); }))).catch(() => {}); } catch (e) {}
  const total = P.reduce((s, q) => s + q.t, 0);
  return { tem, /** só o pacote do personagem, de 0 a 1 */ primeiro: () => P.length ? P[0].tem / P[0].t : 1, /** de 0 a 1 */ quanto: () => total ? P.reduce((s, q) => s + q.tem, 0) / total : 1, falhou: () => !!falhou };
})();
