// OFFLINE: baixa o jogo para o aparelho, para jogar sem internet. A base (mapas, personagens, roupas, armas, sons) desce sozinha enquanto o
// jogador está no menu; a história completa (cenas e vozes) é grande e só desce quando ele pede. Para no meio e continua de onde parou.
// Quem entrega o que foi guardado é o offline-sw.js. A lista vem de tools/noir/offline.js.
"use strict";
window.OFFLINE = (() => {
  const ARQ = "qz-noir-arq", LS = "qz_off", JUNTOS = typeof DEVP !== "undefined" && DEVP.kind !== "pc" ? 2 : 4, O = window.QZ_OFF, tem = "caches" in window && "serviceWorker" in navigator && !!O; let est = null, faz = "", feito = 0, total = 0, falta = null, el = null, erro = 0;
  const le = () => { try { return JSON.parse(localStorage.getItem(LS) || "{}"); } catch (e) { return {}; } }, poe = (o) => { try { localStorage.setItem(LS, JSON.stringify(Object.assign(le(), o))); } catch (e) {} };
  const url = (p, h) => new URL(p + (p.includes("?") ? "&" : "?") + "h=" + h, document.baseURI).href, mb = (n) => Math.max(1, Math.round(n / 1e6)) + " MB", soma = (L) => L.reduce((s, q) => s + q[2], 0), espera = (ms) => new Promise((f) => setTimeout(f, ms));
  const pronto = (g) => le()[g] === O.v, livre = () => !document.hidden && typeof S !== "undefined" && S.mode !== "play" && navigator.onLine !== false;
  async function guardados() { if (est) return est; const c = await caches.open(ARQ), k = await c.keys(); est = { c, k: new Set(k.map((r) => r.url)) }; return est; }
  const resumo = async (b) => [...new Uint8Array(await crypto.subtle.digest("SHA-1", await b.arrayBuffer()))].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 7);
  async function um(p, h) { const r = await fetch(p, { cache: "no-cache" }); if (!r.ok) { if (r.status === 404) return; throw Error(r.status); } const b = await r.blob(); if (await resumo(b) !== h) throw Object.assign(Error("mudou " + p), { mudou: 1 }); /* saiu versão nova no meio: não guarda arquivo dela com o nome desta */ await est.c.put(url(p, h), new Response(b, { headers: { "Content-Type": r.headers.get("Content-Type") || "application/octet-stream" } })); est.k.add(url(p, h)); }
  async function grupo(g) {
    if (faz || !tem) return; faz = g; erro = 0;
    try {
      await guardados(); falta = O[g].filter((q) => !est.k.has(url(q[0], q[1]))); total = soma(O[g]); feito = total - soma(falta); mostra(); let seg = 0, novos = 0;
      const vez = async () => { for (;;) { while (!livre()) await espera(1000); const q = falta.shift(); if (!q) return; try { await um(q[0], q[1]); feito += q[2]; seg = 0; mostra(); } catch (e) { if (/Quota/i.test(e && e.name) || e.mudou && ++novos > 5) throw e; if (++seg > 40) throw e; falta.push(q); await espera(Math.min(15000, 500 * seg)); } } };
      await Promise.all(Array.from({ length: JUNTOS }, vez));
      // a página guardada só troca depois que tudo dela chegou: até lá, sem internet abre a versão anterior, que está inteira
      if (g === "base") { const r = await fetch(O.pagina, { cache: "no-cache" }), t = r.ok ? await r.text() : ""; if (!t.includes("offline-lista.js?v=" + O.v)) throw Error("página de outra versão"); await est.c.put(new URL(O.pagina, document.baseURI).href, new Response(t, { headers: { "Content-Type": "text/html; charset=utf-8" } })); const k = new URL("noir/lista-guardada?v=" + O.v, document.baseURI).href; if (!await est.c.match(k)) await est.c.put(k, new Response(JSON.stringify(O), { headers: { "Content-Type": "application/json" } })); }
      poe({ [g]: O.v }); if (g === "base") limpa();
    } catch (e) { erro = /Quota/i.test(e && e.name) ? 2 : 1; falta = []; console.warn("offline", e); } finally { faz = ""; mostra(); }
    if (g === "base" && pronto("base") && le().quer) grupo("historia");
  }
  /** joga fora o que é de versão antiga */
  function limpa() { const vale = new Set([...O.base, ...O.historia].map((q) => url(q[0], q[1]))); vale.add(new URL(O.pagina, document.baseURI).href); vale.add(new URL("noir/lista-guardada?v=" + O.v, document.baseURI).href); est.c.keys().then((L) => L.forEach((r) => { if (!vale.has(r.url)) { est.c.delete(r); est.k.delete(r.url); } })).catch(() => {}); }
  // ---------- aviso no menu ----------
  function mostra() {
    if (!el) { const st = document.createElement("style"); st.textContent = `#offAv{position:absolute;left:max(14px,env(safe-area-inset-left));bottom:max(30px,calc(env(safe-area-inset-bottom) + 18px));z-index:6;display:flex;gap:10px;align-items:center;max-width:min(560px,74vw);font:400 13px/1.35 Jost,"Century Gothic",sans-serif;color:#cfc4aa;text-align:left}#offAv button{font:600 13px/1 Jost,sans-serif;min-height:40px;padding:0 16px;background:#0b0c10d9;border:1px solid #c98a2e;color:#f0dcae;white-space:nowrap;cursor:pointer}#offAv i{flex:none;width:86px;height:3px;background:#ffffff22}#offAv i b{display:block;height:100%;background:#c98a2e}#offAv.nada{display:none}`; document.head.append(st); el = document.createElement("div"); el.id = "offAv"; const t = document.getElementById("title"); if (!t) return; t.append(el); }
    const h = pronto("historia"), b = pronto("base"); el.className = ""; el.innerHTML = "<span></span>"; const s = el.firstChild;
    if (faz) { s.textContent = (faz === "base" ? "Guardando o jogo no aparelho " : "Baixando a história completa ") + Math.floor(feito / Math.max(1, total) * 100) + "%"; const i = document.createElement("i"); i.innerHTML = "<b></b>"; i.firstChild.style.width = feito / Math.max(1, total) * 100 + "%"; el.append(i); return; }
    if (erro) { s.textContent = erro === 2 ? "Falta espaço no aparelho para guardar o jogo." : "O download parou. Ele continua de onde estava."; if (erro === 1) bt("CONTINUAR", () => grupo(b ? "historia" : "base")); return; }
    if (b && !h && !le().depois) { s.textContent = "O jogo já abre sem internet. Para ter também as cenas e as vozes da história, baixe mais " + mb(soma(O.historia)) + ", de preferência no Wi-Fi."; bt("BAIXAR", () => { poe({ quer: 1 }); grupo("historia"); }); bt("DEPOIS", () => { poe({ depois: O.v }); mostra(); }); return; }
    el.className = "nada";
  }
  function bt(t, f) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = f; el.append(b); }
  function comeca() { if (!tem || !O) return; try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {} if (!pronto("base")) grupo("base"); else if (le().quer && !pronto("historia")) grupo("historia"); else mostra(); }
  // só depois que o jogo abriu: primeiro o que a pessoa está esperando
  if (tem) { const t = setInterval(() => { if (!window.PONTE || !PONTE.pronto && PONTE.erro < 4 || !livre() || typeof SAVE !== "undefined" && SAVE.d && !SAVE.d.created) return; /* quem ainda está criando o personagem precisa da internet para isso */ clearInterval(t); setTimeout(comeca, 1500); }, 1000); }
  return { grupo, pronto, baixaTudo() { poe({ quer: 1, depois: 0 }); return grupo(pronto("base") ? "historia" : "base"); }, get faz() { return faz; }, get erro() { return erro; } };
})();
