// Confere a página de apresentação (site/): abertura, bestiário inteiro, trilho, trailer e largura, em 4 telas.
// Uso: node tools/qa/site.js <pasta das fotos> [--so=celular]
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const RAIZ = path.resolve(__dirname, "../.."), SAIDA = process.argv[2] || "/tmp/site";
fs.mkdirSync(SAIDA, { recursive: true });
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".mp4": "video/mp4" };
const TELAS = [["pc", 1440, 810], ["celular", 390, 844, 1], ["celular-deitado", 844, 390, 1], ["ultrawide", 2560, 1080]];
let falhas = 0;
const diz = (ok, t) => { if (!ok) falhas++; console.log((ok ? "ok    " : "FALHA ") + t); };

async function abre(b, [nome, width, height, toque], extra) {
  const c = await b.newContext({ viewport: { width, height }, isMobile: !!toque, hasTouch: !!toque, deviceScaleFactor: 1, ...extra }), erros = [];
  let bytes = 0;
  await c.route("**/*", (r) => {
    const u = new URL(r.request().url()); let f = path.join(RAIZ, decodeURIComponent(u.pathname)); if (f.endsWith("/")) f += "index.html";
    if (u.hostname !== "localhost" || !fs.existsSync(f)) { erros.push("não achou " + u.href); return r.fulfill({ status: 404, body: "" }); }
    const d = fs.readFileSync(f), contentType = TIPO[path.extname(f)] || "application/octet-stream", m = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range || "");
    if (path.extname(f) !== ".mp4") bytes += d.length;
    if (!m) return r.fulfill({ body: d, contentType });
    const a = +m[1], z = m[2] ? +m[2] : d.length - 1;
    r.fulfill({ status: 206, headers: { "content-type": contentType, "accept-ranges": "bytes", "content-range": `bytes ${a}-${z}/${d.length}` }, body: d.subarray(a, z + 1) });
  });
  const p = await c.newPage(); p.on("pageerror", (e) => erros.push(e.message)); p.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
  return { c, p, erros, foto: (n) => p.screenshot({ path: path.join(SAIDA, `${nome}-${n}.jpg`), type: "jpeg", quality: 82 }), peso: () => bytes / 1e6 };
}
const ate = (p, s) => p.evaluate((q) => document.querySelector(q).scrollIntoView({ behavior: "instant" }), s);

async function tela(b, T) {
  const n = T[0], { c, p, erros, foto, peso } = await abre(b, T);
  await p.goto("http://localhost/site/"); await p.waitForTimeout(2200);
  diz(await p.evaluate(() => document.documentElement.classList.contains("abrindo") && document.querySelector("#abre-video").currentTime > 0.3), n + ": a abertura toca sozinha"); await foto("1-abertura");
  await p.click("#abre-som"); diz(!(await p.evaluate(() => document.querySelector("#abre-video").muted)), n + ": o botão liga o som");
  await p.click("#abre-pula"); await p.waitForTimeout(1300); diz(await p.evaluate(() => getComputedStyle(document.querySelector("#abertura")).display === "none"), n + ": dá para pular"); await foto("2-topo");
  diz(peso() < 3, `${n}: abre leve (${peso().toFixed(1)} MB fora os vídeos)`);
  for (const [k, i] of [["a", 1], ["b", 3], ["c", 4]]) { await p.evaluate((i) => document.querySelectorAll(".passos article")[i].scrollIntoView({ behavior: "instant" }), i); await p.waitForTimeout(700); await foto("3-historia-" + k); }
  diz(await p.evaluate(() => document.querySelector("#cena").classList.contains("on")), n + ": a história usa a cena com volume");
  await ate(p, ".conta"); await p.waitForTimeout(3600); await foto("4-contar");
  await ate(p, "#trailer"); await p.waitForTimeout(300); await foto("5-trailer"); await p.click("#trailer-toca"); await p.waitForTimeout(1500);
  diz(await p.evaluate(() => { const v = document.querySelector("#trailer-video"); const ok = v.currentTime > 0.2 && !v.muted; v.pause(); return ok; }), n + ": o trailer toca com som");
  await ate(p, "#gente"); await p.waitForTimeout(500); await foto("6-gente");
  await ate(p, "#bestiario"); await p.waitForTimeout(700);
  for (const aba of ["z", "c"]) {
    await p.click(`[data-aba=${aba}]`);
    const r = await p.evaluate(async () => { const L = [...document.querySelectorAll("#fila button")], ruim = []; for (const x of L) { x.click(); const f = document.querySelector(".palco .foto"), u = f.hidden ? getComputedStyle(document.querySelector(".bicho .corpo")).backgroundImage.slice(5, -2) : f.querySelector("img").src; const i = new Image(); i.src = u; try { await i.decode(); } catch (e) { ruim.push(u); } if (!document.querySelector("#ficha .dica").textContent) ruim.push("sem dica"); } return [L.length, ruim]; });
    diz(r[1].length === 0, `${n}: ${r[0]} fichas de ${aba === "z" ? "infectados" : "chefes"} ${r[1].join(" ")}`);
    if (aba === "z") { await p.evaluate(() => document.querySelectorAll("#fila button")[4].click()); await p.waitForTimeout(700); await foto("7-bestiario"); }
  }
  await p.waitForTimeout(600); await foto("7-dono");
  await ate(p, "#rio"); await p.waitForTimeout(600); await p.focus("#trilho"); for (let i = 0; i < 3; i++) { await p.keyboard.press("ArrowRight"); await p.waitForTimeout(650); }
  const acesas = await p.evaluate(() => document.querySelectorAll("#fio button.on").length); diz(acesas === 4, `${n}: o fio acende conforme anda (${acesas} de 4)`); await foto("8-rio");
  await ate(p, "#modos"); await p.waitForTimeout(500); await foto("9-modos");
  diz(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ": nada passa da largura");
  await p.evaluate(() => { const x = document.querySelectorAll('a.botao'); if ([...x].some((a) => new URL(a.href).pathname !== "/")) throw new Error("botão JOGAR não leva ao jogo"); });
  await p.reload(); await p.waitForTimeout(300); diz(!(await p.evaluate(() => document.documentElement.classList.contains("abrindo"))), n + ": a abertura não repete na mesma visita");
  diz(erros.length === 0, n + ": sem erro de página " + erros.join(" | ")); await c.close();
}
(async () => {
  const b = await chromium.launch();
  const so = (process.argv.find((a) => a.startsWith("--so=")) || "").slice(5);
  await Promise.all(TELAS.filter((T) => !so || T[0] === so).map((T) => tela(b, T).catch((e) => diz(false, T[0] + ": " + e.message.slice(0, 200)))));
  const { c, p } = await abre(b, TELAS[0], { reducedMotion: "reduce" }); await p.goto("http://localhost/site/"); await p.waitForTimeout(500);
  diz(await p.evaluate(() => !document.documentElement.classList.contains("abrindo") && !document.querySelector("#topo-video").src), "menos movimento: sem abertura e sem vídeo de fundo"); await c.close();
  await b.close(); console.log(falhas ? falhas + " falhas" : "tudo certo"); process.exit(falhas ? 1 : 0);
})();
