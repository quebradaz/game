// QA: quem continua do checkpoint volta em pé, também com a partida guardada antes do conserto.
// Uso: node tools/qa/checkpoint-agachado.js <saida>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', ROOT = path.join(__dirname, '../..');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css', '.woff2': 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok ' : 'FALHOU ') + m); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); if (!localStorage.getItem('qz_save')) localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 0, eu: 1 })); } catch (e) {} });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url());
    if (u.hostname === 'localhost') { const p = decodeURIComponent(u.pathname), f = path.join(ROOT, p === '/' ? 'index.html' : p); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); }
    const J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.pathname.includes('/profiles')) return J([{ id: 'u1', name: 'TESTE', show_photo: false }]); if (u.pathname.includes('/rpc/')) return J(null); if (u.pathname.includes('/auth/')) return J({}); return J([]); });
  const p = await ctx.newPage(); p.setDefaultTimeout(90000);
  const abre = async () => { await p.goto('http://localhost/'); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro)); await p.addScriptTag({ path: ROOT + '/noir/testes/teste.js' }); };
  const pula = async () => { for (let i = 0; i < 8; i++) { await p.evaluate(() => { window.CINE && CINE.pula && CINE.on && CINE.pula(); }); await p.waitForTimeout(150); } };
  const continua = async () => { await abre(); await p.evaluate(() => document.getElementById('bContinua').onclick()); await p.waitForFunction(() => S.mode === 'play' && S.player); await pula(); await p.waitForTimeout(2500); return p.evaluate(() => ({ t: S.t, pega: S.player.pegaT || 0, preso: (S.player.pegaT || 0) > S.t })); };
  await abre();
  await p.evaluate(() => { HIST.escolhe('camp'); return TT.ini(0); }); await pula();
  // a pessoa pegou uma arma do chão aos 600 s e depois entrou em outro cômodo, que guarda a partida
  const g = await p.evaluate(async () => {
    const q = S.player; S.t = 600; q.pegaT = S.t + .42; S.t += 5; S.round = 3; q.hp = q.maxHp;
    const rs = M().rooms, r = rs[1]; for (let i = 0; i < 60; i++) { if (window.CINE && CINE.on) CINE.pula(); S.zs.length = 0; q.x = (r.x0 + r.x1) / 2; q.hp = q.maxHp; CHECK.passo(); if (CHECK.c && CHECK.c.sala === 1) break; await new Promise((f) => setTimeout(f, 100)); }
    return JSON.parse(localStorage.getItem('qzCheck') || 'null'); });
  ok(!!g && g.sala === 1, 'a partida foi guardada no cômodo 2'); ok(g && g.eu.pegaT === undefined, 'a partida guardada não leva o tempo do gesto: ' + (g && g.eu.pegaT));
  let r = await continua(); console.log(JSON.stringify(r)); ok(!r.preso, 'CONTINUAR: em pé'); await p.screenshot({ path: OUT + '/continua.png' });
  await p.goto('about:blank').catch(() => {}); await abre();
  await p.evaluate((g) => { g.eu.pegaT = 600.42; localStorage.setItem('qzCheck', JSON.stringify(g)); }, g);
  r = await continua(); console.log(JSON.stringify(r)); ok(!r.preso, 'partida guardada antes do conserto: em pé'); await p.screenshot({ path: OUT + '/guardada-antes.png' });
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
