// QA v30.18: rádio com missões e mapa da fase no lugar do celular antigo (noir/radio.js).
// Abre e fecha por tecla, dedo e controle; confere as 7 fases (imagem, lugares, botões na tela), arrastar, zoom, marcar, seta e chegada. A marca no online é testada em tools/qa/multi.js.
// Uso: node tools/qa/radio.js <pasta-saida> [--celular] [--tam=568x320] [--fases=0,1]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const V = process.argv.slice(2), OUT = V.find((a) => !a.startsWith('--')) || 'out', op = (k) => (V.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1];
const CEL = V.includes('--celular'), [W, H] = (op('tam') || (CEL ? '844x390' : '1280x720')).split('x').map(Number), FASES = (op('fases') || '0,1,2,3,4,5,6').split(',').map(Number), ROOT = path.join(__dirname, '../..'), PRE = path.join(OUT, (CEL ? 'cel-' : 'pc-') + W + '-');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: CEL, isMobile: CEL, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', look: { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, eq: {} })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.hostname === 'localhost') { const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); }
    return u.pathname.includes('/profiles') ? J([{ id: 'u1', name: 'TESTE', show_photo: false }]) : u.pathname.includes('/rpc/') ? J(null) : u.pathname.includes('/auth/') ? J({}) : J([]);
  });
  const p = await ctx.newPage(), erros = []; p.setDefaultTimeout(60000); p.on('pageerror', (e) => { if (!/reading 'items'/.test(e.message)) erros.push(e.message); }); p.on('console', (m) => { if (/mapa do rádio|marca online/.test(m.text())) erros.push(m.text()); });
  const foto = (n) => p.screenshot({ path: PRE + n + '.jpg', type: 'jpeg', quality: 80 }), esp = (ms) => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), toca = (s) => CEL ? p.tap(s) : p.click(s);
  await p.goto('http://localhost/'); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro)); await p.addScriptTag({ path: path.join(ROOT, 'noir/testes/teste.js') });
  const ini = async (i, modo) => { await ev(async ([i, m]) => { SAVE.save = SAVE.push = () => {}; for (const q of MAPS) SAVE.d.won[q.id] = 1; HIST.escolhe(m); await TT.ini(i); if (window.__v) clearInterval(__v); window.__v = setInterval(() => { if (S.player) S.player.hp = S.player.maxHp; }, 40); }, [i, modo]); for (let k = 0; k < 5; k++) { await ev(() => { if (CINE.pula) CINE.pula(); }); await esp(200); } await p.waitForFunction(() => S.mode === 'play' && !CINE.on); };
  const cabe = () => ev(() => [...document.querySelectorAll('#phone button')].filter((e) => e.getClientRects().length && !e.closest('#rdTipos,.rdP')).map((e) => [e.textContent, e.getBoundingClientRect()]).filter(([, r]) => r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.height < 30).map((q) => q[0]));

  await ini(FASES[0], 'camp'); await esp(500); await foto('0-partida');
  ok(await ev(() => !document.getElementById('nokia') && !document.getElementById('phoneLcd')), 'o aparelho antigo não existe mais na página');
  // ---------- abre e fecha ----------
  if (CEL) { await toca('#tqMapa'); await esp(300); ok(await ev(() => RADINHO.aberto() && S.mode === 'pause'), 'botão RÁDIO do celular abre'); await toca('#rdX'); }
  else { await p.keyboard.press('m'); await esp(200); ok(await ev(() => RADINHO.aberto()), 'tecla M abre'); await p.keyboard.press('m'); ok(await ev(() => !RADINHO.aberto() && S.mode === 'play'), 'tecla M fecha'); await p.keyboard.press('m'); await p.keyboard.press('Escape'); }
  await esp(200); ok(await ev(() => !RADINHO.aberto() && S.mode === 'play' && document.getElementById('pause').classList.contains('hidden')), 'fecha e volta para a partida, sem cair na pausa');
  // ---------- missões ----------
  const hud = await ev(() => document.getElementById('nhObj').textContent); await ev(() => UI.phoneOpen('mis')); await esp(500); await foto('1-missoes');
  const mis = await ev(() => ({ t: document.getElementById('rdAgora').textContent, d: document.querySelectorAll('.rdD').length, n: document.querySelector('#rdWt .n').textContent, ro: !!document.querySelector('#rdWt .t img:not(.sem), #rdWt .t canvas') }));
  ok(mis.t === hud && hud.length > 5, 'a missão do rádio é a mesma do papel do canto'); ok(mis.d === 2, 'os dois desafios aparecem'); ok(mis.ro && mis.n, 'quem pediu aparece no walkie-talkie: ' + mis.n);
  ok(!(await cabe()).length, 'MISSÕES: todos os botões cabem na tela');
  await ev(() => [...document.querySelectorAll('.rdBts button')].find((e) => e.textContent === 'VER NO MAPA').click()); await esp(700); ok(await ev(() => { const v = RADINHO.vista(); return v.aba === 'mapa' && v.sel && v.sel.k === 'alvo'; }), 'VER NO MAPA abre o mapa em cima da missão');
  // ---------- arrastar, zoom, tocar, marcar ----------
  const cx = await ev(() => { const r = document.querySelector('#rdQ canvas').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, l: r.left, t: r.top }; }), vi = () => ev(() => RADINHO.vista());
  await ev(() => document.querySelector('[data-z="1"]').click()); await esp(200); let v0 = await vi();
  if (CEL) { const c = await ctx.newCDPSession(p), tt = (type, q) => c.send('Input.dispatchTouchEvent', { type, touchPoints: q.map(([x, y], id) => ({ x, y, id })) }); await tt('touchStart', [[cx.x, cx.y]]); for (let i = 1; i < 8; i++) await tt('touchMove', [[cx.x - i * 15, cx.y]]); await tt('touchEnd', []); await esp(150); let v1 = await vi(); ok(v1.ox > v0.ox + 40, 'arrastar com o dedo anda no mapa'); await tt('touchStart', [[cx.x - 30, cx.y], [cx.x + 30, cx.y]]); for (let i = 1; i < 8; i++) await tt('touchMove', [[cx.x - 30 - i * 8, cx.y], [cx.x + 30 + i * 8, cx.y]]); await tt('touchEnd', []); await esp(150); const v2 = await vi(); ok(v2.z > v1.z * 1.3, 'pinça com dois dedos aumenta (' + v1.z.toFixed(2) + ' para ' + v2.z.toFixed(2) + ')'); }
  else { await p.mouse.move(cx.x, cx.y); await p.mouse.down(); await p.mouse.move(cx.x - 200, cx.y, { steps: 6 }); await p.mouse.up(); await esp(150); const v1 = await vi(); ok(v1.ox > v0.ox + 40, 'arrastar com o mouse anda no mapa'); await p.mouse.wheel(0, 400); await esp(200); ok((await vi()).z < v1.z, 'a roda do mouse diminui'); await p.keyboard.down('ArrowRight'); await esp(400); await p.keyboard.up('ArrowRight'); }
  for (let i = 0; i < 14; i++) await ev(() => document.querySelector('[data-z="-1"]').click()); await esp(400); await foto('2-mapa-inteiro'); const larg = await ev(() => { const v = RADINHO.vista(); return v.W / v.z >= M().w * .98; }); ok(larg, 'diminuindo tudo, a fase inteira cabe na tela');
  await toca('#rdTipos [data-t="loja"], #rdTipos [data-t="perk"]'); await esp(700); const s1 = await vi(); ok(s1.sel && Math.abs((s1.pinos.find((q) => q.id === s1.sel.id) || {}).x) >= 0, 'tocar no tipo escolhe o mais perto: ' + (s1.sel || {}).n);
  await toca('#rdMarca'); await esp(200); await foto('3-marcado'); ok(await ev(() => { const g = RADINHO.minha; UI.phoneClose(); const a = GUIA.alvo(); return !!g && !!a && (a.minha || a.porta); }), 'o lugar marcado vira o alvo da seta'); await esp(700); await foto('4-seta');
  await ev(() => { const g = RADINHO.minha; S.player.x = g.x; S.player.y = S.player.gy = g.y; }); await esp(500); ok(await ev(() => !RADINHO.minha), 'chegou: a marca some sozinha');
  // toque em um lugar vazio marca o ponto
  await ev(() => UI.phoneOpen('mapa')); await esp(400); await ev(() => { const v = RADINHO.vista(); let x = 40; while (v.pinos.some((q) => Math.abs(q.x - x) < 40)) x += 10; RADINHO.toca(x, v.H / 2); }); ok(await ev(() => RADINHO.vista().sel.k === 'ponto'), 'tocar em lugar vazio escolhe o ponto'); await toca('#rdMarca'); await toca('#rdMarca'); ok(await ev(() => !RADINHO.minha), 'tocar de novo tira a marca');
  // ---------- conversas e ficha ----------
  await toca('#rdAbas [data-a="conv"]'); await esp(400); await foto('5-conversas'); ok(await ev(() => document.querySelectorAll('.rdC').length > 0), 'as falas do rádio ficam guardadas em CONVERSAS'); ok(await ev(() => [...document.querySelectorAll('.rdC button')].some((e) => e.textContent === 'OUVIR')), 'fala com voz gravada pode ser ouvida de novo');
  await toca('#rdAbas [data-a="ficha"]'); await esp(300); await foto('6-ficha'); ok(await ev(() => document.querySelectorAll('.rdB').length === Object.keys(PERKS).length), 'FICHA mostra as bebidas'); await toca('#rdX');
  ok(await ev(() => document.querySelectorAll('#phone canvas').length === 0), 'fechado, o rádio não segura imagem na memória');
  // ---------- controle ----------
  if (!CEL) { await ev(() => { const B = Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })), g = { id: 'Wireless Controller (Vendor: 054c)', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: B }; window.__g = g; navigator.getGamepads = () => [g, null, null, null]; window.dispatchEvent(Object.assign(new Event('gamepadconnected'), { gamepad: g })); }); const ap = async (i) => { await ev((i) => { __g.buttons[i].pressed = true; __g.buttons[i].value = 1; }, i); await esp(180); await ev((i) => { __g.buttons[i].pressed = false; __g.buttons[i].value = 0; }, i); await esp(180); };
    await ap(0); await ap(17); ok(await ev(() => RADINHO.aberto()), 'touchpad do controle abre o rádio'); await ev(() => document.querySelector('#rdAbas [data-a="mis"]').click()); await ap(5); const a1 = await ev(() => RADINHO.vista().aba); await ap(5); const a2 = await ev(() => RADINHO.vista().aba); ok(a1 !== a2, 'R1 troca de aba (' + a1 + ' para ' + a2 + ')'); await ap(1); ok(await ev(() => !RADINHO.aberto() && S.mode === 'play'), 'bolinha fecha e volta para a partida'); await ev(() => { navigator.getGamepads = () => []; }); }
  // ---------- as fases ----------
  for (const i of FASES) {
    await ini(i, 'inf'); await ev(() => UI.phoneOpen('mapa')); await p.waitForFunction(() => RADINHO.vista().img, null, { timeout: 5000 }).catch(() => {});
    const f = await ev(() => { const m = M(), L = RADINHO.lista(), v = RADINHO.vista(); return { n: m.name, img: v.img, perk: L.filter((o) => o.k === 'perk').length, tem: m.perks.length, porta: L.filter((o) => o.k === 'porta').length, portas: m.doors.length, box: L.some((o) => o.k === 'box'), mesa: L.some((o) => o.k === 'mesa'), fora: L.filter((o) => !(o.x >= 0 && o.x <= m.w && o.y > -400 && o.y <= G0 + 5)).map((o) => o.id) }; });
    ok(f.img && f.perk === f.tem && f.porta === f.portas && f.box && f.mesa && !f.fora.length, f.n + ': cenário, ' + f.perk + ' bebidas, ' + f.porta + ' portas, geladeira e mesa no mapa' + (f.fora.length ? ' FORA: ' + f.fora : '')); await esp(300); await foto('fase' + i);
    if (i === FASES[0]) { await ev(() => { UI.phoneClose(); UI.phoneOpen('mis'); }); await esp(400); await foto('7-infinito'); ok(await ev(() => /INFINITO/.test(document.querySelector('.rdF.m').textContent)), 'no infinito o rádio mostra a onda, sem missão da história'); ok(!(await cabe()).length, 'botões cabem na tela'); }
    await ev(() => UI.phoneClose());
  }
  ok(!erros.length, 'nenhum erro de página' + (erros.length ? ': ' + erros.slice(0, 3).join(' | ') : '')); await b.close(); console.log(bad ? bad + ' FALHA(S)' : 'TUDO CERTO'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('FALHOU ' + e.message); process.exit(1); });
