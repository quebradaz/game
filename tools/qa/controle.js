// Prints e conferência do controle (v29.22) no PC e no celular deitado. O controle é imitado trocando
// navigator.getGamepads por um controle falso no padrão "standard" (mesma ordem do DualSense).
// Uso: node tools/qa/controle.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
fs.mkdirSync(OUT, { recursive: true });
const VPS = { pc: { width: 1366, height: 768 }, celular: { width: 844, height: 390 } };
const html = fs.readFileSync(HTML);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
const T = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  for (const [vp, size] of Object.entries(VPS)) {
    const ctx = await b.newContext({ viewport: size, deviceScaleFactor: 1, hasTouch: vp !== 'pc', isMobile: vp !== 'pc' });
    await ctx.addInitScript(() => {
      try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {}
      const pad = { id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', index: 0, connected: true, mapping: 'standard', timestamp: 0,
        buttons: Array.from({ length: 18 }, () => ({ pressed: false, touched: false, value: 0 })), axes: [0, 0, 0, 0] };
      window.__pad = pad; window.__padOn = false;
      navigator.getGamepads = () => [window.__padOn ? pad : null, null, null, null];
      window.__btn = (n, v) => { pad.buttons[n] = { pressed: !!v, touched: !!v, value: v ? 1 : 0 }; };
    });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), u.pathname); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    const tap = async (n, hold = 90) => { await p.evaluate((n) => __btn(n, 1), n); await T(hold); await p.evaluate((n) => __btn(n, 0), n); await T(160); };
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await T(2500);
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} UI.show('title'); TITLE.refresh && TITLE.refresh(); });
    await T(400);
    ok(await p.evaluate(() => !GPAD.on && !document.querySelector('.gpF')), vp + ' sem controle: nada de foco nem legenda');

    // 1) liga o controle e aperta um botão: foco aparece no JOGAR
    await p.evaluate(() => { window.__padOn = true; dispatchEvent(new Event('gamepadconnected')); });
    await tap(13);
    await T(300);
    const f1 = await p.evaluate(() => ({ on: GPAD.on, id: GPAD.focus && (GPAD.focus.id || GPAD.focus.className), leg: !$('gpLeg').classList.contains('hidden') }));
    ok(f1.on && f1.leg, vp + ' controle ligado e legenda ✕/◯ na tela');
    ok(!!f1.id, vp + ' foco do controle no menu: ' + f1.id);
    await tap(14); await T(200);
    await p.screenshot({ path: `${OUT}/${vp}-1-menu-foco.png` });
    // anda pelo menu com o direcional e vê o foco mudar
    const seen = new Set();
    for (const d of [15, 15, 13, 14, 12, 12]) { await tap(d); seen.add(await p.evaluate(() => GPAD.focus && (GPAD.focus.id || GPAD.focus.textContent.trim().slice(0, 20)))); }
    ok(seen.size >= 3, vp + ' direcional anda entre botões do menu: ' + [...seen].join(' | '));
    await p.screenshot({ path: `${OUT}/${vp}-2-menu-andou.png` });

    // 2) abre AJUSTES pelo ✕ e volta pelo ◯
    const sb = await p.evaluate(() => { const e = [...document.querySelectorAll('#title button, #title [id]')].find((x) => /AJUSTE/i.test(x.textContent) && x.offsetWidth); if (!e) return null; GPAD.focus && GPAD.focus.classList.remove('gpF'); GPAD.focus = e; e.classList.add('gpF'); return e.id || e.textContent; });
    if (sb) {
      await tap(0); await T(500);
      const op = await p.evaluate(() => !$('settings').classList.contains('hidden'));
      ok(op, vp + ' ✕ abriu AJUSTES (' + sb + ')');
      await p.screenshot({ path: `${OUT}/${vp}-3-ajustes.png` });
      await tap(1); await T(500);
      ok(await p.evaluate(() => $('settings').classList.contains('hidden') && !$('title').classList.contains('hidden')), vp + ' ◯ voltou para o menu');
    } else ok(false, vp + ' achar o botão AJUSTES no menu');

    // 3) partida solo com o controle
    await p.evaluate(() => { try { COOP.setWant(0); } catch (e) {} $('hud').classList.add('hidden'); roulette(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await T(1800);
    await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); });
    await tap(9); await T(100); // OPTIONS na fase de compra começa a onda (ou pausa)
    await p.evaluate(() => { if (S.mode === 'pause') $('bResume').click(); });
    await T(300);
    const x0 = await p.evaluate(() => S.player.x);
    await p.evaluate(() => { __pad.axes[0] = 1; __pad.axes[2] = -0.7; __pad.axes[3] = -0.7; __btn(7, 1); });
    await T(900);
    const st = await p.evaluate(() => ({ x: S.player.x, aim: S.player.aim, fire: S.input.fire, touch: S.input.touch, tUI: getComputedStyle($('touch')).display, play: S.mode, hint: !$('gpHint').classList.contains('hidden') }));
    await p.screenshot({ path: `${OUT}/${vp}-4-partida.png` });
    await p.evaluate(() => { __pad.axes[0] = 0; __pad.axes[2] = 0; __pad.axes[3] = 0; __btn(7, 0); });
    ok(st.play === 'play' && st.x > x0 + 20, vp + ' analógico esquerdo anda: ' + Math.round(x0) + ' -> ' + Math.round(st.x));
    ok(Math.abs(Math.cos(st.aim) + 0.707) < 0.35 && Math.sin(st.aim) < -0.3, vp + ' analógico direito mira pra cima-esquerda: ' + st.aim.toFixed(2));
    ok(st.fire, vp + ' R2 atira');
    ok(st.tUI === 'none', vp + ' botões de toque somem com o controle');
    ok(st.hint, vp + ' legenda dos botões no começo da partida');
    await T(200);
    ok(await p.evaluate(() => !S.input.fire), vp + ' soltou o R2, parou de atirar');
    await tap(0, 60);
    // 4) OPTIONS pausa e mostra a ajuda do controle
    await tap(9); await T(400);
    const pz = await p.evaluate(() => ({ mode: S.mode, help: $('gpPauseHelp') && getComputedStyle($('gpPauseHelp')).display !== 'none', foc: GPAD.focus && GPAD.focus.id }));
    ok(pz.mode === 'pause' && pz.help, vp + ' OPTIONS pausa e mostra os botões do controle');
    await p.screenshot({ path: `${OUT}/${vp}-5-pausa.png` });
    await tap(9); await T(400);
    ok(await p.evaluate(() => S.mode === 'play'), vp + ' OPTIONS de novo volta pra partida');

    // 5) mouse de verdade devolve o jogo ao modo normal
    await p.mouse.move(100, 100); await p.mouse.move(300, 200); await T(200);
    ok(await p.evaluate(() => !GPAD.on && !document.body.classList.contains('gpOn')), vp + ' mexeu o mouse: sai do modo controle');

    // 6) tela de teste
    await p.evaluate(() => GPAD.openTest());
    await p.evaluate(() => __btn(0, 1)); await T(200);
    await p.screenshot({ path: `${OUT}/${vp}-6-teste.png` });
    ok(await p.evaluate(() => /DualSense/.test($('gtPads').textContent) && !!document.querySelector('.gtBtns span.on')), vp + ' tela de teste mostra o controle e o botão apertado');
    await p.evaluate(() => { __btn(0, 0); GPAD.closeTest(); });
    await ctx.close();
  }

  // 7) teclado (sem controle): setas andam pelo menu, como no navegador que manda o controle como teclas
  {
    const ctx = await b.newContext({ viewport: VPS.pc });
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), u.pathname); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log('teclado ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await T(2500);
    await p.evaluate(() => { UI.show('title'); });
    await T(300);
    const seen = new Set();
    for (const k of ['ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowDown']) { await p.keyboard.press(k); await T(120); seen.add(await p.evaluate(() => GPAD.focus && (GPAD.focus.id || GPAD.focus.textContent.trim().slice(0, 20)))); }
    ok(seen.size >= 2 && !seen.has(null), 'teclado: setas andam pelo menu: ' + [...seen].join(' | '));
    await p.screenshot({ path: `${OUT}/pc-7-teclado.png` });
    await p.goto('http://localhost/?controle', { waitUntil: 'load' });
    await T(3000);
    ok(await p.evaluate(() => document.getElementById('gpTest') && getComputedStyle($('gpTest')).display !== 'none'), '?controle abre a tela de teste');
    await p.screenshot({ path: `${OUT}/pc-8-teste-sem-controle.png` });
    await ctx.close();
  }
  await b.close();
  console.log(bad ? 'FALHAS: ' + bad : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();
