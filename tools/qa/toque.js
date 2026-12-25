// QA dos botões da tela no visual noir (noir/toque.js): toque de verdade em porta, perk, arma, granada, pausa, mapa e adiantar, e nada em cima de nada.
// Uso: node tools/qa/toque.js <saida> [LxA] [index.html ou teste/index.html]   (ex.: 844x390, 667x375, 568x320, 390x844 = celular em pé)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [OUT = 'out', TAM = '844x390', HT = 'index.html'] = process.argv.slice(2), [W, H] = TAM.split('x').map(Number), ROOT = path.join(__dirname, '../..');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css', '.woff2': 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const passos = async (p, foto, { W, H }) => {
  const S_ = (f, a) => p.evaluate(f, a), tapEl = async (id) => { const r = await S_((i) => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; }, id); await p.touchscreen.tap(r[0], r[1]); return r; };
  const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok ' : 'FALHOU ') + W + 'x' + H + ' ' + m); };
  await S_(() => { S.player.cash = 9000; S.player.hp = 90; const n = Object.keys(NADES); S.player.nades[n[0]] = 2; S.player.nades[n[1]] = 1; S.player.syr = 1; S.buyPhase.duration = 999; });
  await p.waitForTimeout(700); await foto('1');
  // sobreposição entre tudo que se toca
  const L = await S_(() => { const v = [...document.querySelectorAll('#touch .tbtn,#tqPula,.stick,#nhArma .sl button,#nhVida,#nhObj,#nhOnda,#nhRumo,#nhGrana,#perRolo,#nhGran,#ruFoto')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && getComputedStyle(e).visibility !== 'hidden'; }).map((e) => { const r = e.getBoundingClientRect(); return [e.id || e.className || 'arma', r.left, r.top, r.right, r.bottom, e.classList.contains('tbtn') || e.classList.contains('stick')]; }), o = []; for (let i = 0; i < v.length; i++) { const a = v[i]; if (a[1] < 0 || a[2] < 0 || a[3] > innerWidth || a[4] > innerHeight) o.push('fora:' + a[0]); for (let j = i + 1; j < v.length; j++) { const b = v[j]; const hit = a[5] && b[5] ? Math.hypot((a[1] + a[3] - b[1] - b[3]) / 2, (a[2] + a[4] - b[2] - b[4]) / 2) < (a[3] - a[1] + b[3] - b[1]) / 2 : a[1] < b[3] && b[1] < a[3] && a[2] < b[4] && b[2] < a[4]; if (hit) o.push(a[0] + ' x ' + b[0]); } } return o; });
  ok(!L.length, 'nada em cima de nada ' + L.join('; '));
  // parceiro caído: o LEVANTAR não pode ficar embaixo do papel da missão
  ok(await S_(async () => { const b = document.getElementById('bRev'), h = b.classList.contains('hidden'); b.classList.remove('hidden'); for (let i = 0; i < 20; i++) { await new Promise((r) => setTimeout(r, 50)); if (document.body.classList.contains('ruRev')) break; b.classList.remove('hidden'); } const r = b.getBoundingClientRect(), v = getComputedStyle(document.getElementById('ruCol')).display === 'none' && r.width > 30; if (h) b.classList.add('hidden'); return v; }), 'LEVANTAR livre do papel');
  // porta
  const D = await S_(async () => { S.round = 3; S.player.cash = 9000; const m = M(), sala = m.rooms; for (const d of m.doors) for (const k of [-26, 26]) { S.player.x = d.x + k; S.player.y = d.y; S.cam.x = S.player.x - VW / 2; const n = nearInteract(); if (n && n.k === 'door') return { id: n.d.id }; } return { ds: m.doors.map((d) => [d.id, d.x, d.y, !!S.opened[d.id], PONTE.semPorta && PONTE.semPorta(d)]) }; }); if (!D.id) console.log(JSON.stringify(D));
  await p.waitForTimeout(900); const n1 = await S_(() => [S.near && S.near.k, document.getElementById('tqAcao').classList.contains('hidden'), document.getElementById('tqAcao').textContent]); await foto('2-porta'); ok(n1[0] === 'door' && !n1[1], 'botão AÇÃO aparece na porta ' + n1);
  if (n1[0] === 'door') { const alvo = await S_(() => { const r = document.getElementById('nhDica').getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2).id; }); await tapEl(W < H || W % 2 ? 'tqAcao' : 'nhDica'); await p.waitForTimeout(500); ok(await S_((d) => !!S.opened[d], D.id), 'toque abre a porta (aviso recebe: ' + alvo + ')'); ok(await S_(() => S.input.act === false && sticks.L.id === null && sticks.R.id === null), 'soltou, e o joystick não pegou o toque'); await p.waitForTimeout(700); await foto('3-aberta'); }
  await tapEl('tqPausa'); await p.waitForTimeout(400); ok(await S_(() => S.mode) === 'pause', 'pausa'); await S_(() => $('bResume').onclick()); await p.waitForTimeout(300);
  await tapEl('tqMapa'); await p.waitForTimeout(400); ok(await S_(() => !$('phone').classList.contains('hidden')), 'mapa'); await foto('4-mapa'); await S_(() => UI.phoneClose()); await p.waitForTimeout(300);
  // perk e arma da parede
  for (const k of ['perks', 'buys']) { const r = await S_(async (k) => { S.player.cash = 9000; for (const o of M()[k]) { S.player.x = o.x + (k === 'perks' ? 14 : 0); S.player.y = o.y; S.cam.x = S.player.x - VW / 2; const n = nearInteract(); if (n && n.k === (k === 'perks' ? 'perk' : 'buy')) { await new Promise((r) => setTimeout(r, 700)); return S.near && S.near.k; } } return null; }, k); if (r) { await foto('6-' + k); const g = await S_(() => S.player.cash); await tapEl(k === 'perks' ? 'nhDica' : 'tqAcao'); await p.waitForTimeout(500); ok(await S_(() => S.player.cash) < g, 'comprou ' + r + ' no toque'); } else ok(0, 'sem ' + k); }
  const c0 = await S_(async () => { while (S.player.swapT > 0) await new Promise((r) => setTimeout(r, 100)); return S.player.cur; }); await p.touchscreen.tap(...await S_(() => { const r = document.querySelectorAll('#nhArma .sl button')[2].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })); await p.waitForTimeout(400); ok(await S_(() => S.player.cur) === 2, 'tocar na arma troca, de ' + c0);
  const g0 = await S_(() => S.player.nadeSel); await tapEl('nhGran'); await p.waitForTimeout(300); ok(await S_(() => S.player.nadeSel) !== g0, 'troca de granada');
  if (!await S_(() => document.getElementById('tqPula').classList.contains('hidden'))) { await tapEl('tqPula'); await p.waitForTimeout(500); ok(await S_(() => !S.buyPhase.active), 'adiantar'); }
  await S_(() => { S.mode = 'pause'; HUDE.open('pause'); }); await p.waitForTimeout(700); await foto('5-editor');
};
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); if (!localStorage.getItem('qz_save')) localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 900, look: { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, eq: {} })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url());
    if (u.hostname === 'localhost') { let p = decodeURIComponent(u.pathname); if (p === '/') p = '/' + HT; const f = path.join(ROOT, p); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); return r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }); }
    const J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.pathname.includes('/profiles')) return J([{ id: 'u1', name: 'TESTE', show_photo: false }]); if (u.pathname.includes('/rpc/')) return J(null); if (u.pathname.includes('/auth/')) return J({}); return J([]); });
  const p = await ctx.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => console.log('ERRO', e.message));
  await p.goto('http://localhost/'); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro)); await p.waitForTimeout(1500);
  await p.addScriptTag({ path: ROOT + '/noir/testes/teste.js' }); await p.evaluate(() => { window.__tt = 1; return TT.ini(0); }); await p.waitForTimeout(1500); await p.evaluate(() => { for (let i = 0; i < 6; i++) CINE.pula && CINE.pula(); });
  await p.waitForTimeout(2000);
  const foto = (n) => p.screenshot({ path: OUT + '/' + n + '.png' });
  await passos(p, foto, { W, H }); await b.close(); process.exit(bad ? 1 : 0);
})();
