/* Quebrada Z. Todos os direitos reservados.
   Guarda o jogo no aparelho e joga sem internet. A lista (self.QZ_OFF, em offline-lista.js) diz o resumo de cada arquivo:
   arquivo guardado com o mesmo resumo sai do aparelho na hora, sem perguntar à rede; mudou o resumo, baixa de novo.
   A página do jogo tenta a rede primeiro (para pegar versão nova) e, sem internet ou com ela lenta demais, abre a guardada.
   O resto do site (launcher, CRM, painel) vai sempre na rede e só usa o guardado em CACHE quando não há internet.
   O sw.js da raiz é este arquivo com CACHE, BASE e a lista na frente: não editar o sw.js, rodar node tools/noir/monta.js. */
const ARQ = "qz-noir-arq", PAC = "qz-noir", L = self.QZ_OFF, RAIZ = new URL(L.raiz, self.location).href, HOJE = new Map();
for (const g of ["base", "historia"]) for (const [p, h] of L[g]) HOJE.set(p, h);
const chave = (p, h) => RAIZ + p + (p.includes("?") ? "&" : "?") + "h=" + h;
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).catch(() => {}).then(() => self.skipWaiting())));
// só apaga o guardado das versões de antes (qz-v...); a arte do jogo (qz-noir...) continua
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((L) => Promise.all(L.filter((k) => /^qz-v/.test(k) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
/** áudio e vídeo pedem pedaços (Range); o Safari só toca se receber 206 */
async function pedaco(r, res) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(r.headers.get("range") || ""); if (!m) return res;
  const b = await res.blob(), n = b.size, a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1; if (a > z) return new Response("", { status: 416, headers: { "Content-Range": "bytes */" + n } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { "Content-Type": res.headers.get("Content-Type") || "", "Content-Range": `bytes ${a}-${z}/${n}`, "Content-Length": String(z - a + 1), "Accept-Ranges": "bytes" } });
}
async function pagina(r) {
  const c = await caches.open(ARQ), k = RAIZ + L.pagina, rede = fetch(r).then((q) => { if (q.ok) c.put(k, q.clone()).catch(() => {}); return q; }), velha = await c.match(k);
  if (!velha) return rede.catch(() => caches.match(RAIZ).then((m) => m || Response.error())); let t; try { return await Promise.race([rede.then((q) => q.ok || q.status === 404 ? q : velha), new Promise((f) => t = setTimeout(() => f(velha.clone()), 6000))]); } catch (e) { return velha; } finally { clearTimeout(t); rede.catch(() => {}); }
}
async function arquivo(r, p, h) {
  const c = await caches.open(ARQ), k = chave(p, h), m = await c.match(k); if (m) return pedaco(r, m);
  if (r.headers.has("range")) { fetch(RAIZ + p).then((q) => q.status === 200 && c.put(k, q)).catch(() => {}); return fetch(r); }
  const q = await fetch(r); if (q.status === 200) c.put(k, q.clone()).catch(() => {}); return q;
}
/** rede primeiro, guardando o que o launcher e as páginas do site precisam para abrir sem internet */
async function resto(r, p) {
  try { const q = await fetch(r); if (q.status === 200 && (r.mode === "navigate" || /^launcher\/|\.(png|webp|jpg|gif|mp3|ttf|woff2?|webmanifest)$/.test(p))) { const k = q.clone(); caches.open(CACHE).then((c) => c.put(r, k)).catch(() => {}); } return q; }
  catch (e) { return await (await caches.open(CACHE)).match(r, { ignoreSearch: true }) || Response.error(); }
}
self.addEventListener("fetch", (e) => {
  const r = e.request, u = r.url; if (r.method !== "GET" || !u.startsWith(RAIZ)) return;
  let p = decodeURIComponent(u.slice(RAIZ.length).split("#")[0]), h = HOJE.get(p); const limpo = p.split("?")[0];
  if (r.mode === "navigate") return e.respondWith(limpo === "" || limpo === L.pagina ? pagina(r) : resto(r, limpo));
  if (p === "noir/offline-lista.js?v=" + L.v) return e.respondWith(new Response("self.QZ_OFF=" + JSON.stringify({ ...L, pac: undefined }) + ";", { headers: { "Content-Type": "text/javascript" } }));
  if (!h) { p = limpo; h = HOJE.get(p); }
  if (h && !/\.(js|css|bin)$/.test(p)) return e.respondWith(arquivo(r, p, h));
  if (/^noir\/pacote\/.+\.bin$/.test(p)) return e.respondWith(caches.open(PAC).then((c) => c.match(RAIZ + p)).then((m) => m || fetch(r)));
  // imagem do pacote pedida pelo CSS ou por um <img> comum
  const q = L.pac.a[p]; if (!q) return e.respondWith(resto(r, p)); e.respondWith(caches.open(PAC).then((c) => c.match(RAIZ + "noir/pacote/" + L.pac.p[q[0]].n)).then((m) => m ? m.blob().then((b) => new Response(b.slice(q[1], q[1] + q[2]), { headers: { "Content-Type": /webp$/.test(p) ? "image/webp" : /json$/.test(p) ? "application/json" : "image/png" } })) : fetch(r)));
});
