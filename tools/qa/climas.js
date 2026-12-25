// QA do clima (v30.07). Uso: node tools/qa/climas.js <saida> [--pc] [--so=regras,garoa,rain,storm,nevoa,vento,cinza,sand,casa] [--mapa=0] [--per=noite|tarde|dia]
// regras) a agenda sai igual da mesma semente, chuva e tempestade são minoria e areia só na praia; cada clima) foto e quantidade desenhada;
// casa) dentro de casa não cai nada. Um clima não depende do outro: dá para dividir em duas ou três rodadas ao mesmo tempo.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), OUT = args.find((a) => !a.startsWith('--')) || 'out', op = (n, d) => (args.find((a) => a.startsWith('--' + n + '=')) || '').split('=')[1] || d, PC = args.includes('--pc'), so = op('so', 'regras,garoa,rain,storm,nevoa,vento,cinza,casa').split(','), MAPA = +op('mapa', 0), PER = op('per', 'noite');
const ROOT = path.join(__dirname, '../..'), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
fs.mkdirSync(OUT, { recursive: true }); let ruins = 0; const ok = (c, m) => { console.log((c ? 'ok     ' : 'FALHOU ') + m); if (!c) ruins++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'] });
  const ctx = await b.newContext({ ...(PC ? { viewport: { width: 1280, height: 720 } } : { viewport: { width: 896, height: 414 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' }) });
  await ctx.addInitScript(() => {
    localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); if (!localStorage.getItem('qz_save')) localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 900, look: { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, eq: {} })); if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject(Error('teste'));
  });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url());
    if (u.hostname === 'localhost') { let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' }); return r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }); }
    const J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) }); if (u.pathname.includes('/profiles')) return J([{ id: 'u1', name: 'TESTE', show_photo: false }]); return J(u.pathname.includes('/rpc/') ? null : u.pathname.includes('/auth/') ? {} : []); });
  const p = await ctx.newPage(); p.setDefaultTimeout(60000); const erros = new Set(); p.on('pageerror', (e) => !/reading 'items'/.test(e.message) && erros.add(e.message)); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && erros.add(m.text().slice(0, 300)));
  const abre = async () => { await p.goto('http://localhost/'); await p.waitForFunction(() => window.PONTE && PONTE.pronto); await p.waitForTimeout(1000); }, foto = (n) => p.screenshot({ path: path.join(OUT, n + '.png') });
  const joga = async (modo) => { await p.evaluate(([i, modo]) => { SAVE.save = SAVE.push = () => {}; NET.startRun = () => {}; HIST.escolhe(modo); S.mi = i; startGame(); }, [MAPA, modo]); for (let i = 0; i < 8; i++) { await p.waitForTimeout(350); await p.evaluate(() => { if (CINE.on) CINE.pula(); }); } };
  await abre(); await joga('inf'); const nome = (PC ? 'pc' : 'celular') + '-m' + MAPA + '-' + PER + '-';
  await p.evaluate((q) => { S.period = q; S.imortal = 1; const s = (window.__pq = { n: 0 }); const o = MOTOR.desenha; MOTOR.desenha = function (q) { s.n = (q.part || []).length; s.ar = q.ar; return o.apply(this, arguments); }; }, PER);
  // leva o jogador para um cômodo de rua (ou de dentro de casa) com lugar para andar
  const vai = (fora) => p.evaluate((fora) => { const L = M().rooms.filter((r) => !!(r.T && r.T.out) === fora && r.x1 - r.x0 > 300); if (!L.length) return null; const r = L[0]; S.player.x = (r.x0 + r.x1) / 2; S.t0 = 0; return r.t || 1; }, fora);
  if (so.includes('regras')) {
    const r = await p.evaluate(() => { const f = FXV.st.sorteia, c = (b, n) => { const q = {}; let t = 0; for (let s = 1; s <= 400; s++) for (const w of f(s * 7919, b, n).slice(1, 21)) { q[w] = (q[w] || 0) + 1; t++; } for (const k in q) q[k] = Math.round(q[k] / t * 100); return q; }; return [JSON.stringify(f(77, 0, .1)) === JSON.stringify(f(77, 0, .1)), c(0, .1), c(1, .1), f(77, 0, .1).slice(1, 16).join(' ')]; });
    ok(r[0], 'mesma semente, mesma agenda: ' + r[3]); ok((r[1].rain || 0) + (r[1].storm || 0) < 20 && !r[1].sand && r[1].clear > 25, 'na cidade, % das ondas: ' + JSON.stringify(r[1])); ok(r[2].sand > 8 && !r[2].cinza, 'na praia, % das ondas: ' + JSON.stringify(r[2]));
  }
  await vai(true); await p.waitForTimeout(1500);
  for (const w of so.filter((w) => !/regras|casa/.test(w))) {
    const r = await p.evaluate(async (w) => { FXV.set(w); let raios = 0, ant = 0; for (let i = 0; i < 50; i++) { await new Promise(requestAnimationFrame); const f = FXV.st.flash; if (f > ant + .3) raios++; ant = f; } if (w === 'storm') { FXV.st.bolt = 0; } return { a: CLIMA.agora(), g: CLIMA.C.gotas.length, s: CLIMA.C.soltos.length, n: __pq.n, raios, erro: PONTE.erro, d: __pq.ar.d, wet: FXV.wet() }; }, w);
    const q = await p.evaluate((w) => { const t = CLIMA.T[w]; return [!!t.chuva, !!t.solto]; }, w);
    ok(!r.erro && r.a[0] === w && r.a[1] > .5 && (!q[0] || r.g > 0) && (!q[1] || r.s > 0) && !(!q[0] && r.g) && r.wet === q[0] && (w === 'storm' || !r.raios), `${w}: ${r.g} gotas, ${r.s} soltos, ${r.n} partículas no quadro` + (r.raios ? ', relâmpago' : '')); if (!PC) ok(r.g <= 170 && r.s <= 170, w + ' leve no celular');
    await foto(nome + w);
  }
  if (so.includes('casa') && await vai(false)) { await p.waitForTimeout(1500); const n = await p.evaluate(async () => {
    // toda partícula do clima é conferida contra os cômodos cobertos
    const o = CLIMA.cai, q = { n: 0, dentro: 0 }; CLIMA.cai = function (dt, cam, meia, PQ) { const i = PQ.length; o.apply(this, arguments); const K = 90 / 62; for (const e of PQ.slice(i)) { q.n++; const r = M().rooms.find((r) => e.x / K >= r.x0 && e.x / K < r.x1); if (r && !r.T.out) q.dentro++; } };
    for (const w of ['storm', 'cinza', 'vento']) { FXV.set(w); for (const r of M().rooms) { S.player.x = r.x0 + 30; for (let i = 0; i < 8; i++) await new Promise(requestAnimationFrame); } } CLIMA.cai = o; return q; });
    ok(n.n > 0 && !n.dentro, 'nada cai dentro de casa: ' + JSON.stringify(n)); await vai(false); await p.waitForTimeout(700); await foto(nome + 'casa'); }
  ok(!erros.size, 'sem erro de página' + (erros.size ? ': ' + [...erros].slice(0, 5).join(' | ') : '')); await b.close(); console.log(ruins ? ruins + ' falhas' : 'tudo certo'); process.exit(ruins ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
