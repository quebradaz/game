/* Pinta as tiras do mapa do rádio (noir/mapas/<fase>.webp): cada fase inteira, vista de lado, desenhada pelo motor do jogo.
   Uso, na raiz: node tools/noir/mapas.js [0,3]   (sem lista = as 7 fases). Mudou o cenário de uma fase: rodar de novo e depois tools/noir/monta.js.
   A tira tem 1 ponto de imagem por ponto do jogo e vai de y = TOPO até y = BASE. Os mesmos números estão em noir/radio.js. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, "../.."), TOPO = 40, BASE = 350, QUAIS = (process.argv[2] || "0,1,2,3,4,5,6").split(",").map(Number);
const TIPO = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".mp3": "audio/mpeg", ".ttf": "font/ttf", ".woff2": "font/woff2" };
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), cx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await cx.addInitScript(() => { localStorage.setItem("qz_auth", JSON.stringify({ at: "t", rt: "r", exp: Date.now() + 864e5 })); localStorage.setItem("qz_save", JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: "TESTE", coins: 0, look: { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, eq: {} })); navigator.serviceWorker.register = () => Promise.reject(0); });
  await cx.route("**/*", (r) => {
    const u = new URL(r.request().url()), f = path.join(RAIZ, u.pathname === "/" ? "index.html" : decodeURIComponent(u.pathname));
    if (u.hostname === "localhost") return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: TIPO[path.extname(f)] || "application/octet-stream" }) : r.fulfill({ status: 404, body: "" });
    return r.fulfill({ status: 200, contentType: "application/json", body: u.pathname.includes("/profiles") ? '[{"id":"u1","name":"TESTE"}]' : "null" });
  });
  const p = await cx.newPage(); await p.goto("http://localhost/"); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro), null, { timeout: 90000 }); await p.addScriptTag({ path: RAIZ + "/noir/testes/teste.js" });
  fs.mkdirSync(RAIZ + "/noir/mapas", { recursive: true });
  for (const i of QUAIS) {
    await p.evaluate((n) => { SAVE.save = SAVE.push = () => {}; for (const q of MAPS) SAVE.d.won[q.id] = 1; HIST.escolhe("inf"); return TT.ini(n); }, i);
    for (let k = 0; k < 6; k++) { await p.evaluate(() => { CINE.pula && CINE.pula(); }); await p.waitForTimeout(250); }
    await p.waitForFunction(() => S.mode === "play"); await p.waitForTimeout(1200);
    const [id, url] = await p.evaluate(([TOPO, BASE]) => {
      const longe = { x: -9e4, y: G0 }, m = Object.assign({}, M(), { perks: [], buys: [], stallSpots: [], box: longe, mesa: longe }); // o que muda de lugar é o rádio que marca
      const K = 90 / 62, OLHO = 190, H = BASE - TOPO, PASSO = 160, mh = K * H / 2, sh = 1 + OLHO / mh - 2 * (G0 - TOPO) / H, novo = (w) => { const c = document.createElement("canvas"); c.width = w; c.height = H; return c; };
      const c = novo(m.w), x = c.getContext("2d"), t = novo(PASSO * 2), g = t.getContext("2d"), E = PONTE.F.estado, antes = E.dentro; S.mode = "pause";
      m.rooms.forEach((r, n) => {
        const a = n ? r.x0 - 6 : 0, z = n < m.rooms.length - 1 ? r.x1 + 6 : m.w; E.dentro = n ? 1 : 0; x.save(); x.beginPath(); x.rect(a, 0, z - a, H); x.clip();
        // pedaços de 320 pontos, cada um entrando por cima do anterior aos poucos: o fundo distante não mostra emenda
        for (let u = a - PASSO; u < z; u += PASSO) {
          g.globalCompositeOperation = "copy"; g.drawImage(PONTE.vista(m, { x: u + PASSO, mh, d: 3000, y: OLHO, sh, w: PASSO * 6, h: H * 3, sala: (r.x0 + r.x1) / 2, t: 3 }), 0, 0, PASSO * 2, H);
          if (u >= a) { g.globalCompositeOperation = "destination-in"; const q = g.createLinearGradient(0, 0, PASSO * 2, 0); q.addColorStop(0, "#0000"); q.addColorStop(.5, "#000"); g.fillStyle = q; g.fillRect(0, 0, PASSO * 2, H); }
          x.drawImage(t, u, 0);
        }
        x.restore();
      });
      E.dentro = antes; const D = x.getImageData(0, 0, m.w, H), q = D.data; for (let j = 0; j < q.length; j++) if (j % 4 < 3) q[j] = 255 * Math.pow(q[j] / 255, .72); x.putImageData(D, 0, 0); // mais claro que a noite do jogo: é para ler
      return [m.id, c.toDataURL("image/webp", .74)];
    }, [TOPO, BASE]);
    fs.writeFileSync(RAIZ + "/noir/mapas/" + id + ".webp", Buffer.from(url.split(",")[1], "base64")); console.log(id, (fs.statSync(RAIZ + "/noir/mapas/" + id + ".webp").size / 1024 | 0) + " KB");
  }
  await b.close();
})();
