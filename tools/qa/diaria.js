// Prints e conferência da recompensa diária (v29.19) no PC, celular deitado e celular pequeno.
// O servidor é imitado aqui com as mesmas regras de v29_19_diaria.sql; nada sai da máquina.
// Uso: node tools/qa/diaria.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
fs.mkdirSync(OUT, { recursive: true });
const VPS = { pc: { width: 1366, height: 768 }, celular: { width: 844, height: 390 }, 'celular-pequeno': { width: 667, height: 375 } };
const html = fs.readFileSync(HTML);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch();
  for (const [vp, size] of Object.entries(VPS)) {
    const ctx = await b.newContext({ viewport: size, deviceScaleFactor: 2, hasTouch: vp !== 'pc', isMobile: vp !== 'pc' });
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), u.pathname); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    await p.evaluate(() => {
      Object.defineProperty(NET, 'logged', { get: () => true, configurable: true });
      NET.st.profile = { id: 'x', name: 'Teste' }; NET.st.name = 'Teste';
      ECO.refresh = () => Promise.resolve(null);
      const R = [[1, 'coins', 150], [2, 'coins', 250], [3, 'chip', 1], [4, 'coins', 400], [5, 'chip', 2], [6, 'coins', 700], [7, 'zcoin', 10]].map(([day, kind, amount]) => ({ day, kind, amount, item: null }));
      const S = window.__srv = { streak: 3, last: -1, best: 5, total: 9, claims: 0 };
      const info = () => {
        const got = S.last === 0, cur = S.last >= -1 ? S.streak : 0, mid = new Date(); mid.setHours(24, 0, 0, 0);
        return { active: true, today: 'hoje', claimed: got, streak: cur, best: S.best, total: S.total, broke: S.last < -1, lost: S.last < -1 ? S.streak : 0, day: got ? (cur - 1) % 7 + 1 : null, next: cur % 7 + 1, next_at: new Date(Date.now() + 6 * 36e5 + 754e3).toISOString(), now: new Date().toISOString(), rewards: R };
      };
      NET.rpc = (fn) => {
        if (fn === 'daily_info') return Promise.resolve(info());
        if (fn === 'daily_claim') {
          if (S.last === 0) return Promise.reject(new Error('JA_PEGOU_HOJE'));
          S.streak = S.last === -1 ? S.streak + 1 : 1; S.last = 0; S.total++; S.claims++; S.best = Math.max(S.best, S.streak);
          const pos = (S.streak - 1) % 7 + 1, r = R[pos - 1];
          return Promise.resolve({ kind: r.kind, amount: r.amount, item: null, day: pos, streak: S.streak, best: S.best, wallet: {} });
        }
        return Promise.reject(new Error('rpc ' + fn));
      };
      try { TUT.on = 0; TUT.start = () => {}; } catch (e) {}
      UI.show('title'); TITLE.refresh();
      DAILY.sync(1);
    });
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${OUT}/${vp}-1-menu-pegar.png` });
    const pl = await p.evaluate(() => { const e = $('dyPlaca'), r = e.getBoundingClientRect(), n = document.querySelector('#title .tNow').getBoundingClientRect(); return { cls: e.className, txt: e.textContent, in: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, below: r.top >= n.bottom - 1, over: [...document.querySelectorAll('#title .tRow .btn, #bPlay, .qmLogo')].some((b) => { const q = b.getBoundingClientRect(); return !(q.right <= r.left || q.left >= r.right || q.bottom <= r.top || q.top >= r.bottom); }) }; });
    ok(pl.cls === 'dycan' && /PEGAR DIA 4/.test(pl.txt), vp + ' placa chama pra pegar o dia 4: ' + pl.txt);
    ok(pl.in && pl.below && !pl.over, vp + ' placa cabe na tela, embaixo do AGORA NA QUEBRADA, sem cobrir botão/logo');
    await p.click('#dyPlaca');
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${OUT}/${vp}-2-painel-pegar.png` });
    const pn = await p.evaluate(() => ({ got: document.querySelectorAll('.dyCard.got').length, now: document.querySelector('.dyCard.now .dyD').textContent, fit: (() => { const r = document.querySelector('#dyOv .dyBox').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })(), go: document.querySelector('.dyGo').getBoundingClientRect().bottom <= innerHeight }));
    ok(pn.got === 3 && pn.now === 'DIA 4', vp + ' painel: 3 dias pegos, hoje é o dia 4');
    ok(pn.fit && pn.go, vp + ' painel e botão PEGAR cabem na tela');
    await p.click('.dyGo');
    await p.waitForTimeout(2600);
    await p.screenshot({ path: `${OUT}/${vp}-3-premio.png` });
    ok(await p.evaluate(() => !$('chestFx').classList.contains('hidden') && /DIA 4/.test($('cfName').textContent)), vp + ' baú abre com o prêmio do dia 4');
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `${OUT}/${vp}-4-painel-volta-amanha.png` });
    const af = await p.evaluate(() => ({ ov: !!$('dyOv'), clk: ($('dyClk2') || {}).textContent, got: document.querySelectorAll('.dyCard.got').length, claims: __srv.claims }));
    ok(af.ov && /^\d\d:\d\d:\d\d$/.test(af.clk || '') && af.got === 4 && af.claims === 1, vp + ' volta ao painel com o relógio ' + af.clk + ' e 4 dias pegos');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${vp}-5-menu-volta-amanha.png` });
    const t = await p.evaluate(() => $('dyPlaca').textContent);
    ok(/VOLTA AMANHÃ/.test(t) && /\d\d:\d\d:\d\d/.test(t), vp + ' placa volta amanhã com relógio: ' + t);
    // pulou um dia: aviso de sequência perdida
    await p.evaluate(() => { __srv.last = -3; DAILY.sync(1).then(() => DAILY.open()); });
    await p.waitForTimeout(500);
    if (vp === 'pc') await p.screenshot({ path: `${OUT}/${vp}-6-sequencia-perdida.png` });
    ok(await p.evaluate(() => /perdeu uma sequência de 4 dias/.test($('dyOv').textContent)), vp + ' avisa a sequência perdida');
    await p.evaluate(() => DAILY.close());
    // sem conta
    await p.evaluate(() => { Object.defineProperty(NET, 'logged', { get: () => false, configurable: true }); DAILY.sync(1); DAILY.open(); });
    await p.waitForTimeout(400);
    if (vp !== 'celular-pequeno') await p.screenshot({ path: `${OUT}/${vp}-7-sem-conta.png` });
    ok(await p.evaluate(() => /ENTRAR COM GOOGLE/.test($('dyOv').textContent) && document.querySelectorAll('.dyCard').length === 7), vp + ' sem conta: mostra os 7 prêmios e o botão de entrar');
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' FALHA(S)' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();
