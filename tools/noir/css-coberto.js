// CSS COBERTO: acha as regras antigas do index.html que o visual novo (noir/menus.css) já cobre por inteiro no menu.
// Abre o jogo no menu em vários tamanhos de tela, tira uma regra por vez e compara o estilo final de cada elemento do #title.
// A regra que não muda nada em nenhum tamanho sai. Escreve [["texto da regra", ""], ...] para o patch aplicar.
// Uso: node tools/noir/css-coberto.js index.html saida.json      (precisa de css-tree em NODE_PATH)
"use strict";
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), csstree = require("css-tree");
const ROOT = path.join(__dirname, "../.."), F = process.argv[2], S = process.argv[3], html = fs.readFileSync(F, "utf8");
const DO_MENU = /#title|\.tChips|\.tMenu|\.bigPlay|\.tRow|\.tMarcus|\.tmTx|#bHelp|#bFeed/, NAO = /:hover|:active|:focus|\.fdBadge|\.qmTag|\.nm\b/;
const TELAS = [[1280, 720], [1920, 1080], [2560, 1080], [844, 390], [667, 375], [568, 320], [1024, 768], [390, 844]];
const T = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };

// cada regra candidata ganha uma marca no texto servido: --qzN:1 como primeira declaração
const L = []; let marcado = html.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (m, a, css, z, pos) => {
  const poe = []; csstree.walk(csstree.parse(css, { positions: true }), { visit: "Rule", enter(r) {
    if (this.atrule && /keyframes$/.test(this.atrule.name) || r.prelude.type !== "SelectorList") return;
    const s = r.prelude.children.toArray().map((x) => csstree.generate(x)); if (!s.every((x) => DO_MENU.test(x) && !NAO.test(x))) return;
    const i = pos + a.length + r.loc.start.offset, f = pos + a.length + r.loc.end.offset; L.push({ i, f, s: s.join(",") }); poe.push([css.indexOf("{", r.prelude.loc.end.offset) + 1, `--qzm${L.length - 1}:1;`]);
  } });
  for (const [i, t] of poe.reverse()) css = css.slice(0, i) + t + css.slice(i); return a + css + z;
});

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), P = [];
  for (const [width, height] of TELAS) {
    const ctx = await b.newContext({ viewport: { width, height }, hasTouch: height < 500, isMobile: height < 500, serviceWorkers: "block" });
    await ctx.addInitScript(() => { try { localStorage.setItem("qz_auth", JSON.stringify({ at: "tok", rt: "r", exp: Date.now() + 864e5 })); localStorage.setItem("qz_save", JSON.stringify({ created: 1, matches: 5, level: 10, coins: 500, eu: 1 })); } catch (e) {} });
    await ctx.route("**/*", (r) => { const u = new URL(r.request().url());
      if (u.hostname === "localhost") { const p = decodeURIComponent(u.pathname), f = path.join(ROOT, p); if (p === "/") return r.fulfill({ body: marcado, contentType: T[".html"] }); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || "application/octet-stream" }) : r.fulfill({ status: 404, body: "" }); }
      const J = (x) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(x) });
      if (u.pathname.includes("/profiles")) return J([{ id: "u1", name: "TESTE", show_photo: false }]); if (u.pathname.includes("/rpc/")) return J(null); if (u.pathname.includes("/auth/")) return J({}); return J([]); });
    const p = await ctx.newPage(); p.setDefaultTimeout(120000); await p.goto("http://localhost/"); await p.waitForFunction(() => window.PONTE && PONTE.pronto && document.querySelector("#title.nm .nmMarca"));
    await p.evaluate(() => { try { TUT.on = 0; } catch (e) {} UI.show("title"); document.getAnimations().forEach((a) => a.cancel());
      const st = document.createElement("style"); st.textContent = "#title,#title *,#title *::before,#title *::after{transition:none!important;animation-play-state:paused!important}"; document.head.append(st);
      window.__R = {}; const anda = (L) => { for (const r of [...L]) { if (r.selectorText && r.style) for (const n of r.style) { const m = /^--qzm(\d+)$/.exec(n); if (m) (__R[m[1]] = r); } if (r.cssRules) anda(r.cssRules); } }; for (const s of document.styleSheets) try { anda(s.cssRules); } catch (e) {}
      for (const k in __R) __R[k].style.removeProperty("--qzm" + k);
      const E = window.__E = [document.querySelector("#title"), ...document.querySelectorAll("#title *")];
      window.__foto = () => { let o = ""; for (const e of E) for (const q of [null, "::before", "::after"]) { const c = getComputedStyle(e, q); if (q && c.content === "none") continue; for (const n of c) if (!n.startsWith("--")) o += c.getPropertyValue(n) + ";"; o += "\n"; } return o; };
      window.__base = __foto(); window.__tira = (k) => { const r = __R[k]; if (!r) return false; r.__t = r.style.cssText; r.style.cssText = ""; return __foto() !== __base; }; window.__volta = (k) => { const r = __R[k]; if (r) r.style.cssText = r.__t; }; });
    P.push(p);
  }
  if (await P[0].evaluate(() => __foto() !== __base)) console.log("aviso: a tela muda sozinha, tudo vai ficar");
  const sai = []; for (let k = 0; k < L.length; k++) { const m = await Promise.all(P.map((p) => p.evaluate((k) => __tira(k), k))); if (m.some(Boolean)) { await Promise.all(P.map((p) => p.evaluate((k) => __volta(k), k))); console.log("fica ", L[k].s); } else sai.push(L[k]); }
  await b.close();
  const pares = sai.reverse().reduce((o, { i, f }) => { let a = i; while (o.h.split(o.h.slice(a, f)).length !== 2) a = Math.max(0, a - 20); o.l.push([o.h.slice(a, f), o.h.slice(a, i)]); o.h = o.h.slice(0, i) + o.h.slice(f); return o; }, { h: html, l: [] }).l;
  fs.writeFileSync(S, JSON.stringify(pares, null, 1)); console.log("saem " + sai.length + " de " + L.length);
})();
