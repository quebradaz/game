/* Faz noir/lista.json: a arte e os dados de noir/ que o jogo pede até o menu e até a primeira partida ficar de pé.
   O app de PC (launcher/launcher.js) baixa essa lista antes de liberar o JOGAR. Cenas e vozes ficam de fora: baixam quando aparecem.
   Uso, na raiz do repositório: node tools/noir/lista.js */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const raiz = path.join(__dirname, "../.."), TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav" };
(async () => {
  const nav = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const pg = await nav.newPage({ viewport: { width: 640, height: 360 } }), usados = new Set();
  await pg.route("**/*", (r) => {
    const u = new URL(r.request().url()); if (u.hostname !== "localhost") return r.abort();
    const nome = decodeURIComponent(u.pathname).slice(1) || "index.html", f = path.join(raiz, nome);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: "" });
    if (/^noir\/(?!cenas\/|testes\/|docs\/)/.test(nome) && !/\.(js|css)$/.test(nome)) usados.add(nome);
    return r.fulfill({ body: fs.readFileSync(f), contentType: TIPO[path.extname(f)] || "application/octet-stream" });
  });
  await pg.goto("http://localhost/", { waitUntil: "load", timeout: 90000 });
  // para quando passar 15 s sem arquivo novo
  for (let n = -1, q = 0; q < 5;) { await pg.waitForTimeout(3000); if (usados.size === n) q++; else { n = usados.size; q = 0; } }
  await nav.close();
  const l = [...usados].sort(), mb = l.reduce((s, f) => s + fs.statSync(path.join(raiz, f)).size, 0) / 1e6;
  if (l.length < 50) throw new Error("poucos arquivos: " + l.length);
  fs.writeFileSync(path.join(raiz, "noir/lista.json"), JSON.stringify(l) + "\n");
  console.log(l.length + " arquivos, " + mb.toFixed(1) + " MB");
})().catch((e) => { console.error(e); process.exit(1); });
