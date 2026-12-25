// QA da câmera e da HUD no celular (v30.18): quem joga nunca fica debaixo dos botões, nem na ponta do mapa, nem na porta, nem no andar de cima, nem nas etapas.
// Uso: node tools/qa/camera.js <saida> [--mapa=0..6] [--etapa=posto|metro|trem|tunel|van] [--tela=808x365] [--raiz=outra pasta do jogo, para comparar]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), OUT = A.find((a) => !a.startsWith('--')) || 'out', arg = (n, d) => (A.find((a) => a.startsWith('--' + n + '=')) || '=' + d).split('=')[1];
const ROOT = arg('raiz', path.join(__dirname, '../..')), [W, H] = arg('tela', '808x365').split('x').map(Number), ET = arg('etapa', ''), MAPA = +arg('mapa', 0), nome = ET || 'mapa' + MAPA;
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css', '.woff2': 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true }); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok ' : 'FALHOU ') + nome + ' ' + m); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' });
  await ctx.addInitScript(() => { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 30, tut: 1, tutDone: 1, best: {}, won: { adega: 1, lava: 1, quadra: 1, laje: 1, cristo: 1, copa: 1, lapa: 1 } })); window.__d = 0; const P = WebGL2RenderingContext.prototype; for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const f = P[k]; P[k] = function (...a) { __d++; return f.apply(this, a); }; } });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'localhost') return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }); const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(), erros = [], E = (f, a) => p.evaluate(f, a); p.setDefaultTimeout(60000); p.on('pageerror', (e) => erros.push(e.message));
  await p.goto('http://localhost/'); await p.waitForFunction(() => window.PONTE && PONTE.pronto); await p.addScriptTag({ path: ROOT + '/noir/testes/teste.js' });
  await E((i) => { SAVE.save = SAVE.push = () => {}; NET.startRun = () => {}; HIST.escolhe('inf'); S.mi = i; S.input.touch = true; startGame(); }, ET ? 4 : MAPA);
  const pula = async (n) => { for (let i = 0; i < n; i++) { await p.waitForTimeout(250); await E(() => { if (CINE.on) CINE.pula(); }); } }; await pula(5);
  if (ET) { await E((n) => ETAPA.so(n, () => {}), ET); await pula(8); }
  await E(() => { [...document.querySelectorAll('div')].filter((e) => /^TELA CHEIA NO/.test(e.textContent.trim())).forEach((e) => e.remove()); S.buyPhase.duration = 9999; const P_ = S.player; P_.cash = 9000; const n = Object.keys(NADES); P_.nades[n[0]] = 2; P_.nades[n[1]] = 1; P_.syr = 1; });
  // lugares: pontas do mapa, meio de cada cômodo, os dois lados de cada divisa e o piso mais alto de cada cômodo
  const L = await E((et) => { const m = M(), y = S.player.y, a = et ? [['aqui', S.player.x, y]] : [['inicio', m.inner[0] + 14, y], ['fim', m.inner[1] - 14, y]]; if (et) return a; m.rooms.forEach((r, i) => { a.push(['sala' + i, (r.x0 + r.x1) / 2, y]); if (i) a.push(['divisa' + i + 'e', r.x0 - 40, y], ['divisa' + i + 'd', r.x0 + 40, y]); }); const alto = (m.plats || []).filter((q) => q.y < y - 60).sort((c, d) => c.y - d.y)[0]; if (alto) a.push(['alto', (alto.x1 + alto.x2) / 2, alto.y]); return a; }, ET);
  let pior = { des: 0 }, som = 0;
  for (const [n, x, y] of L) {
    if (!ET) await E(([x, y]) => { for (const d of M().doors) S.opened[d.id] = 1; Object.assign(S.player, { x, y, vx: 0, vy: 0, hp: S.player.maxHp }); S.zs = []; }, [x, y]);
    await p.waitForTimeout(800); const q = await E(async () => { let n = 0; const f = PONTE.quadro; __d = 0; PONTE.quadro = (...a) => { f(...a); n++; }; await new Promise((r) => setTimeout(r, 200)); PONTE.quadro = f;
      const P_ = S.player, a = PONTE.naTela(P_.x, P_.y), c = PONTE.naTela(P_.x, P_.y - 62), R = (i) => { const e = document.querySelector(i), r = e && e.getBoundingClientRect(); return r && r.width > 2 && getComputedStyle(e).visibility !== 'hidden' ? [r.left, r.top, r.right, r.bottom] : null; }, eu = [a[0] - 14, c[1], a[0] + 14, a[1] - 2];
      const em = ['#stickL', '#stickR', '#nhArma', '#ruFoto', '#ruCol', '#nhObj.on', '#etObj.on', '#nhVida', '#nhOnda b', '#nhLeg', '#wt.on', ...[...document.querySelectorAll('#touch .tbtn')].map((e) => '#' + e.id)].filter((i) => { const r = R(i); return r && r[0] < eu[2] && eu[0] < r[2] && r[1] < eu[3] && eu[1] < r[3]; });
      return { x: +(a[0] / innerWidth).toFixed(2), pe: Math.round(a[1]), cab: Math.round(c[1]), vista: Math.round(PONTE.G.cam.mh * 2 * innerWidth / innerHeight / (90 / 62)), des: Math.round(__d / Math.max(1, n)), em }; });
    som += q.des; if (q.des > pior.des) pior = { n, des: q.des }; await p.screenshot({ path: path.join(OUT, nome + '-' + n + '.jpg'), type: 'jpeg', quality: 80 });
    ok(!q.em.length && q.x > .2 && q.x < .8 && q.cab > 0, n + ' livre da HUD ' + JSON.stringify(q));
  }
  console.log('desenhos por quadro: média', Math.round(som / L.length), 'pior', JSON.stringify(pior)); ok(!erros.filter((e) => !/reading 'items'/.test(e)).length, 'sem erro de página ' + erros.slice(0, 2)); await b.close(); console.log(bad ? bad + ' falha(s)' : 'tudo certo'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
