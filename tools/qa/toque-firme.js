// QA dos toques na partida (v30.22): na Quadra, muitos toques com vários dedos atravessando trocas de rodada; depois de cada leva, os controles têm que responder.
// Confere também que o navegador não fica com nenhum toque da partida, que cada botão vale uma vez só e que botão que some com o dedo em cima não prende nada.
// O defeito do iPhone (o sistema para de mandar toques) não se reproduz aqui: o teste garante o nosso lado.
// Uso: node tools/qa/toque-firme.js <saida> [raiz] [levas]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', ROOT = path.resolve(process.argv[3] || path.join(__dirname, '../..')), LEVAS = +(process.argv[4] || 24);
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css', '.woff2': 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true }); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok ' : 'FALHOU ') + m); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 896, height: 414 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' });
  await ctx.addInitScript(() => {
    localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 30, tut: 1, tutDone: 1, best: {}, won: { adega: 1, lava: 1, quadra: 1 } }));
    window.__solto = {}; // toque que sobrou para o navegador (seria dos gestos do Safari)
    const olha = (e) => { try { if (S.mode === 'play' && !S.shopOpen && !CINE.on && !e.defaultPrevented) { const t = e.target; if (t.closest && t.closest('#a2hs')) return; if (!e.cancelable) { window.__semvez = (window.__semvez || 0) + 1; return; } __solto[t.id || t.className || t.tagName] = (__solto[t.id || t.className || t.tagName] || 0) + 1; } } catch (x) {} };
    window.addEventListener('touchstart', () => 0, { capture: true, passive: true }); document.addEventListener('DOMContentLoaded', () => document.documentElement.addEventListener('touchstart', olha, { capture: true, passive: true }));
  });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'localhost') return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }); const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(), erros = []; p.setDefaultTimeout(90000); p.on('pageerror', (e) => erros.push(e.message));
  await p.goto('http://localhost/'); await p.waitForFunction(() => window.PONTE && PONTE.pronto);
  const E = (f, a) => p.evaluate(f, a), dorme = (t) => p.waitForTimeout(t);
  await E(() => { SAVE.save = SAVE.push = () => {}; NET.startRun = () => {}; HIST.escolhe('inf'); S.mi = 2; startGame(); });
  for (let i = 0; i < 8; i++) { await dorme(300); await E(() => { if (CINE.on) CINE.pula(); }); }
  await E(() => { setInterval(() => { if (S.player) { S.player.hp = S.player.maxHp || 100; S.player.dead = false; } }, 100); });
  const c = await ctx.newCDPSession(p), pt = {}, manda = (type, l) => c.send('Input.dispatchTouchEvent', { type, touchPoints: l });
  const down = (id, x, y) => (pt[id] = { x, y, id }, manda('touchStart', Object.values(pt))), mv = (id, x, y) => (pt[id] = { x, y, id }, manda('touchMove', Object.values(pt))), up = (id) => { if (!pt[id]) return; const q = pt[id]; delete pt[id]; return manda('touchEnd', [q]); };
  const meio = (id) => E((i) => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; }, id);
  // quem recebe toque na tela da partida
  console.log('recebem toque:', await E(() => { const q = {}; for (let x = 4; x < innerWidth; x += 9) for (let y = 4; y < innerHeight; y += 9) { const e = document.elementFromPoint(x, y); if (!e) continue; let r = e; while (r.parentElement && r.parentElement !== document.body) r = r.parentElement; q[(r.id || r.tagName) + ' > ' + (e.id || e.className || e.tagName)] = 1; } return Object.keys(q).join(' | '); }));
  const acorda = async (onde) => { // o que o dono faz e não funciona: andar, pular, pausar
    const q = await E(() => ({ m: S.mode, loja: !!S.shopOpen, cine: CINE.on, onda: S.round })); if (q.m !== 'play' || q.loja || q.cine) { await E(() => { if (CINE.on) CINE.pula(); if (S.shopOpen) UI.shopClose ? UI.shopClose() : $('shopX') && $('shopX').click(); if (S.mode === 'pause') $('bResume').onclick(); if (!$('phone').classList.contains('hidden')) UI.phoneClose(); }); await dorme(300); }
    const [x, y, w] = await meio('stickL'); await down(1, x, y); await mv(1, x + w * .4, y); await dorme(90); const anda = await E(() => S.input.move); await up(1); await dorme(50);
    const r = await E(() => ({ m: S.input.move, act: S.input.act, jump: S.input.jump, fire: S.input.fire, on: document.querySelectorAll('.tbtn.on').length, L: sticks.L.id, R: sticks.R.id, ptr: S.input.ptr, n: TOQ.size, modo: S.mode, loja: !!S.shopOpen, corpo: document.body.className, em: (() => { const r = sticks.L.el.getBoundingClientRect(), a = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return a && (a.id || a.className); })() }));
    const bom = anda > .5 && !r.m && !r.act && !r.jump && !r.fire && !r.on && r.L === null && r.R === null && !r.ptr && !r.n; if (!bom) { ok(false, onde + ' (onda ' + q.onda + ') anda=' + anda + ' ' + JSON.stringify(r)); await p.screenshot({ path: OUT + '/preso-' + bad + '.png' }); } return bom;
  };
  let s = 7; const R = (n) => (s = s * 16807 % 2147483647) % n, BT = ['bJump', 'bKick', 'bDodge', 'bReload', 'bSwap', 'bMelee', 'bNade', 'nhArma', 'nhGran', 'tqPula', 'zoneL', 'zoneR']; let boas = 0;
  await E(() => { __solto = {}; });
  for (let l = 0; l < LEVAS; l++) {
    const pos = await E((B) => B.map((i) => { const e = document.getElementById(i), r = e && e.getBoundingClientRect(); return r && r.width ? [r.left, r.top, r.width, r.height] : null; }).filter(Boolean), BT);
    for (let k = 0; k < 14; k++) { const id = 1 + R(4); if (pt[id]) { if (R(3)) await up(id); else await mv(id, pt[id].x + R(60) - 30, pt[id].y + R(60) - 30); } else { const q = R(6) ? pos[R(pos.length)] : [20, 20, 850, 370]; await down(id, q[0] + R(q[2] | 0), q[1] + R(q[3] | 0)); } }
    if (l % 2) await E(() => { for (const z of S.zs) if (z.state !== 'dead') { z.hp = 0; z.state = 'dead'; z.deadT = 0; } S.spawned = S.toSpawn; S.bossSpawned = 1; if (S.buyPhase.active) skipPause(); }); // troca de rodada com os dedos na tela
    await dorme(120); for (const id of [1, 2, 3, 4]) await up(id); await dorme(60); if (await acorda('leva ' + l)) boas++;
  }
  ok(boas === LEVAS, 'controles respondem depois de ' + boas + ' de ' + LEVAS + ' levas de toques, até a onda ' + await E(() => S.round));
  const solto = await E(() => __solto); ok(!Object.keys(solto).length, 'nenhum toque da partida sobra para o navegador ' + JSON.stringify(solto) + ' (o Chromium não deixou segurar ' + await E(() => window.__semvez | 0) + ')');
  // botão que some com o dedo em cima
  await E(() => { const b = document.createElement('button'); b.id = 'some'; b.className = 'tbtn'; b.style.cssText = 'position:fixed;left:400px;top:150px;width:60px;height:60px;pointer-events:auto;z-index:99'; b.addEventListener('pointerdown', () => { S.input.act = true; S.input.jump = true; }); document.getElementById('touch').append(b); });
  await down(2, 430, 180); await dorme(40); await E(() => document.getElementById('some').remove()); await up(2); await dorme(80);
  ok(await E(() => !S.input.act && !S.input.jump && !TOQ.size), 'botão que some com o dedo em cima não deixa nada apertado');
  // cada botão vale uma vez
  const uma = async (id, dedo) => { await E((i) => { window.__c = 0; window.__f = () => { __c++; }; document.getElementById(i).addEventListener('click', __f); }, id); const [x, y] = await meio(id); if (dedo) { const [a, d] = await meio('stickL'); await down(1, a, d); } await down(3, x, y); await dorme(40); await up(3); await up(1); await dorme(500); return E((i) => { document.getElementById(i).removeEventListener('click', __f); return __c; }, id); };
  for (const d of [0, 1]) { ok(await uma('tqPausa', d) === 1 && await E(() => S.mode) === 'pause', 'PAUSA vale uma vez' + (d ? ', com o polegar no direcional' : '')); await E(() => $('bResume').onclick()); await dorme(200); }
  ok(await uma('tqMapa') === 1 && await E(() => !$('phone').classList.contains('hidden')), 'RÁDIO abre com um toque'); await E(() => UI.phoneClose()); await dorme(200);
  // menu de pausa segue com o click do navegador
  await E(() => $('pauseBtn').onclick()); await dorme(300); { const [x, y] = await meio('bResume'); await p.touchscreen.tap(x, y); await dorme(300); ok(await E(() => S.mode) === 'play', 'CONTINUAR do menu de pausa funciona no toque'); }
  // caixa-preta
  await E(() => window.dispatchEvent(new Event('blur'))); await dorme(50); const q = await E(() => (document.getElementById('cxQueda') || {}).textContent || ''); ok(/Toques na última saída/.test(q), 'AJUSTES diz como estavam os toques: ' + q);
  ok(!erros.length, 'sem erro de página ' + [...new Set(erros)].slice(0, 3)); await p.screenshot({ path: OUT + '/toque-firme.png' }); await b.close(); console.log(bad ? bad + ' falha(s)' : 'TUDO CERTO'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
