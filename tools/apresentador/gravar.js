// Grava o jogo em pé (1080x1920, 30 quadros por segundo) para os vídeos, com o Macete no lugar do jogador e o relógio parado entre os quadros.
// Uso: NODE_PATH=... node tools/apresentador/gravar.js <tomada> <segundos> [quadro]   ->  roteiros/cenas/pe/<tomada>/0000.jpg ...
// Com [quadro], desenha só ele e o anterior: serve para acertar a câmera. De 1 a 2,5 s por quadro; no máximo quatro ao mesmo tempo.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), TO = require("./tomadas.js");
const ROOT = path.join(__dirname, "../.."), [, , n, seg, teste] = process.argv, C = TO[n], DIR = path.join(__dirname, "roteiros/cenas/pe", n);
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".woff2": "font/woff2", ".ttf": "font/ttf" };
/** relógio do jogo: anda sozinho até __prende(); depois só com __passa(ms) */
function relogio() {
  try { localStorage.setItem("qz_save", JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, best: {} })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {}
  const pn = performance.now.bind(performance), dn = Date.now.bind(Date), rAF = requestAnimationFrame.bind(window), si = setInterval.bind(window), st = setTimeout.bind(window), RQ = new Map(), TQ = new Map(), D0 = dn() - pn();
  let preso = 0, tv = 0, id = 1; const now = () => preso ? tv : pn(); performance.now = now; Date.now = () => D0 + now();
  window.requestAnimationFrame = (f) => { RQ.set(++id, f); return id; }; window.cancelAnimationFrame = (i) => RQ.delete(i);
  window.setTimeout = (f, ms = 0, ...a) => { TQ.set(++id, { f, a, t: now() + (+ms || 0) }); return id; }; window.setInterval = (f, ms = 0, ...a) => { TQ.set(++id, { f, a, t: now() + (+ms || 0), p: Math.max(4, +ms || 4) }); return id; }; window.clearTimeout = window.clearInterval = (i) => TQ.delete(i);
  const tempos = () => { const t = now(); for (const [k, q] of [...TQ].sort((a, b) => a[1].t - b[1].t)) { if (!TQ.has(k) || q.t > t) continue; if (q.p) q.t = t + q.p; else TQ.delete(k); try { if (typeof q.f === "function") q.f(...q.a); } catch (e) { console.error("tempo", e.stack); } } };
  const quadros = () => { const L = [...RQ.values()]; RQ.clear(); const t = now(); for (const f of L) try { f(t); } catch (e) { console.error("quadro", e.stack); } };
  si(() => { if (!preso) tempos(); }, 4); const laco = () => { if (!preso) quadros(); rAF(laco); }; rAF(laco);
  window.__esp = (ms) => new Promise((r) => st(r, ms)); window.__tempo = now; window.__prende = () => { tv = now(); preso = 1; }; window.__passa = (ms) => { tv += ms; tempos(); quadros(); };
}
/** mantém a pessoa viva e, com __robo, mira e atira no zumbi mais perto */
function robo() {
  window.__roda = () => {
    const p = S.player; if (!p) return; p.hp = p.maxHp; if (!window.__robo || CINE.on) return; const w = p.ws[p.cur], I = S.input; if (w) { w.res = 200; w.mag = w.mag || 30; }
    const z = S.zs.filter((q) => q.state !== "dead" && q.state !== "out" && !(q.emerge > 0) && Math.abs(q.x - p.x) < 330).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    if (!z) { I.fire = I.shoot = false; return; } const e = innerWidth / VW; I.rx = (z.x - S.cam.x) * e; I.ry = (z.y - 46 - S.cam.y) * e; p.face = Math.sign(z.x - p.x) || 1; p.aim = 0; I.fire = I.shoot = __tempo() / 1000 % 1.1 < .62;
  };
}
(async () => {
  if (!C) throw new Error("tomada? " + Object.keys(TO).join(", ")); fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true }); const t0 = Date.now();
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--mute-audio"] }), ctx = await b.newContext({ viewport: { width: 720, height: 1280 } });
  await ctx.addInitScript(relogio);
  await ctx.route("**/*", (r) => { const u = new URL(r.request().url()), f = path.join(ROOT, u.pathname === "/" ? "index.html" : decodeURIComponent(u.pathname)); if (u.hostname !== "localhost" || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: "" }); r.fulfill({ body: fs.readFileSync(f), contentType: TIPO[path.extname(f)] || "application/octet-stream" }); });
  const p = await ctx.newPage(); p.setDefaultTimeout(240000); p.on("pageerror", (e) => console.log("ERRO", e.message));
  await p.goto("http://localhost/", { waitUntil: "load" }); await p.waitForFunction(() => window.PONTE && PONTE.pronto && window.HIST && window.CINE && window.ARM && ARM.ok && ARM.meta && window.NATAL && window.MANEQUIM && MANEQUIM.lig());
  await p.addScriptTag({ path: ROOT + "/noir/testes/teste.js" }); await p.evaluate(robo);
  await p.evaluate((mh) => { // nada é salvo; a câmera e o tamanho do quadro passam a ser os da tomada
    SAVE.save = SAVE.push = () => {}; try { HIST.escolhe("camp"); } catch (e) {} try { NATAL.fecha(); } catch (e) {} QUAL.mode = "alta"; SAVE.d.wsk = ["wsk_todas_presente"]; SAVE.d.weq = {}; ROUPEIRO.usa();
    window.__mh = mh; PONTE.longe = () => __mh; window.__cam = { dx: 0, dy: 0 }; const des = MOTOR.desenha; window.__des = (o) => { o.cam = Object.assign({}, o.cam, { x: o.cam.x + __cam.dx, y: o.cam.y + __cam.dy }); o.tam = [1080, 1920]; return des(o); }; MOTOR.desenha = () => {};
  }, C.mh);
  await p.evaluate(`(async()=>{TT.per='noite';await TT.ini(${C.mapa || 0});S.inter=0;S.wait=0;S.buyPhase.active=false;})()`); await p.waitForTimeout(1500);
  for (let i = 0; i < 12 && await p.evaluate(() => CINE.on); i++) { await p.evaluate(() => CINE.pula()); await p.waitForTimeout(300); }
  await p.evaluate(`__prende();MOMENTO.comeca=()=>{};S.endT=0;S.buyPhase.active=false;${C.go}`);
  await p.evaluate(async ([k, c]) => { window.__cada = new Function("i", c || ""); for (let i = 0; i < k; i++) { __cada(i - k); __roda(); __passa(1000 / 30); if (i % 6 === 0) await __esp(0); } }, [C.pre, C.cada]);
  const N = teste ? +teste + 1 : Math.round(seg * 30);
  for (let i = 0; i < N; i++) {
    for (const [t, op, k] of C.tecla || []) if (t === i) await p.keyboard[op](k);
    const u = await p.evaluate(([i, ver]) => { MOTOR.desenha = ver ? __des : () => {}; __cada(i); __roda(); __passa(1000 / 30); return ver ? MOTOR.gl.canvas.toDataURL("image/jpeg", .94) : null; }, [i, !teste || i >= +teste - 1]);
    if (u) fs.writeFileSync(`${DIR}/${String(i).padStart(4, "0")}.jpg`, Buffer.from(u.split(",")[1], "base64"));
  }
  console.log(n, N, "quadros,", Math.round((Date.now() - t0) / 1000) + " s"); await b.close();
})().catch((e) => { console.log("FALHA", e.message.slice(0, 600)); process.exit(1); });
