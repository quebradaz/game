// Prints e conferência do desafio do dia (v29.21) no PC, celular e celular pequeno.
// O servidor é imitado aqui (mesmas respostas de v29_21_desafio.sql e v29_19_diaria.sql); nada sai da máquina.
// Uso: node tools/qa/desafio.js <pasta-saida> [index.html]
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
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.coopBots = 2; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), u.pathname); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    await p.evaluate(() => {
      Object.defineProperty(NET, 'logged', { get: () => true, configurable: true });
      NET.st.profile = { id: 'x', name: 'Norduk' }; NET.st.name = 'Norduk';
      ECO.refresh = () => Promise.resolve(null);
      const end = new Date(Date.now() + 9 * 36e5 + 1234e3).toISOString();
      const names = ['MC Zumbi', 'Tati Quebra', 'Cria da Lapa', 'Dona Neném', 'Bala Perdida', 'Juninho Lava', 'Kaká do Morro', 'Rafa 017'];
      const S0 = window.__srv = { calls: [], top: names.map((n, i) => ({ pos: i + 1, name: n, wave: 14 - i, kills: 220 - i * 17, seconds: 900 - i * 40, me: false })), me: null, run: 0 };
      const ch = () => ({ day: '2026-12-10', map: 'quadra', seed: 424242, ends_at: end, now: new Date().toISOString(), players: S0.top.length, me: S0.me, top: S0.top, yesterday: { map: 'lava', name: 'Tati Quebra', wave: 16, kills: 260 } });
      NET.rpc = (fn, a) => {
        S0.calls.push(fn);
        if (fn === 'daily_info') return Promise.resolve({ active: true, today: 'x', claimed: true, streak: 2, best: 2, total: 2, broke: false, lost: 0, day: 2, next: 3, next_at: end, now: new Date().toISOString(), rewards: [] });
        if (fn === 'challenge_today') return Promise.resolve(ch());
        if (fn === 'challenge_start') { S0.run = 777; return Promise.resolve({ run: 777, map: 'quadra', seed: 424242, day: '2026-12-10' }); }
        if (fn === 'submit_run') {
          S0.sub = a;
          S0.me = { wave: a.p_wave, kills: a.p_kills, seconds: a.p_seconds, tries: 1 };
          S0.top.splice(3, 0, { pos: 4, name: 'Norduk', wave: a.p_wave, kills: a.p_kills, seconds: 300, me: true });
          S0.top.forEach((r, i) => r.pos = i + 1);
          return Promise.resolve({ ok: true, pass_xp: 0, coins: 0, char_xp: 0 });
        }
        return Promise.resolve(null);
      };
      // o endRun real só envia com sessão de verdade: aqui manda direto pro servidor imitado
      NET.endRun = (o) => { const id = NET.st.run; NET.st.run = null; return id ? NET.rpc('submit_run', { p_run: id, p_wave: o.wave, p_kills: o.kills, p_seconds: 300 }) : Promise.resolve(null); };
      try { TUT.on = 0; TUT.start = () => {}; } catch (e) {}
      UI.show('title'); TITLE.refresh(); DAILY.sync(1); DESAFIO.sync(1);
    });
    await p.waitForTimeout(800);
    await p.screenshot({ path: `${OUT}/${vp}-1-menu-placa.png` });
    const pl = await p.evaluate(() => { const e = $('dsPlaca'), r = e.getBoundingClientRect(), d = $('dyPlaca').getBoundingClientRect(); return { txt: e.textContent, vis: !e.classList.contains('hidden'), in: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, below: r.top >= d.bottom - 1, over: [...document.querySelectorAll('#title .tRow .btn, #bPlay')].some((b) => { const q = b.getBoundingClientRect(); return !(q.right <= r.left || q.left >= r.right || q.bottom <= r.top || q.top >= r.bottom); }) }; });
    ok(pl.vis && /QUADRA/.test(pl.txt), vp + ' placa do desafio: ' + pl.txt);
    ok(pl.in && pl.below && !pl.over, vp + ' placa embaixo da diária, cabe na tela, sem cobrir botão');
    await p.click('#dsPlaca');
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${OUT}/${vp}-2-painel.png` });
    const pn = await p.evaluate(() => { const B = document.querySelector('#dsOv .dsBox').getBoundingClientRect(), g = document.querySelector('.dsGo').getBoundingClientRect(); return { rows: document.querySelectorAll('#dsOv tbody tr').length, per: document.querySelector('.dsPer').textContent, want: drawPeriod(424242), fit: B.top >= 0 && B.bottom <= innerHeight + 1, go: g.bottom <= innerHeight && g.top >= 0 }; });
    ok(pn.rows === 8, vp + ' ranking com 8 linhas');
    ok(pn.per === CONFIG_LABEL(pn.want), vp + ' horário do dia sai da semente: ' + pn.per);
    ok(pn.fit && pn.go, vp + ' painel e JOGAR cabem na tela');
    await p.click('#dsOv .dsGo');
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await p.waitForTimeout(1500);
    const pm = await p.evaluate(() => ({ seed: S.matchSeed, per: S.period, want: drawPeriod(424242), map: MAPS[S.mi].id, run: NET.st.run, bots: (S.bots || []).length, calls: __srv.calls.filter((c) => /start/.test(c)) }));
    ok(pm.seed === 424242 && pm.per === pm.want && pm.map === 'quadra', vp + ' partida com a semente, o horário e o mapa do dia ' + JSON.stringify(pm));
    ok(pm.run === 777 && pm.calls.join() === 'challenge_start', vp + ' partida aberta pelo challenge_start (não start_run)');
    ok(pm.bots === 0, vp + ' desafio solo, sem bots');
    await p.screenshot({ path: `${OUT}/${vp}-3-partida.png` });
    await p.evaluate(() => { S.round = 6; S.stats.kills = 120; UI.over(false); });
    await p.waitForTimeout(1500);
    await p.evaluate(() => { const g = document.getElementById('ltGo'); if (g) g.click(); });
    await p.waitForTimeout(2600);
    await p.screenshot({ path: `${OUT}/${vp}-4-fim.png` });
    const fm = await p.evaluate(() => ({ msg: $('unlockMsg').textContent, again: $('bAgain').textContent, sub: __srv.sub && __srv.sub.p_run, want: COOP.want() }));
    ok(/DESAFIO DO DIA: você está em 4º de 9/.test(fm.msg), vp + ' fim avisa a posição: ' + fm.msg.split('·').pop());
    ok(fm.sub === 777 && fm.again === 'DESAFIO DE NOVO' && fm.want === 2, vp + ' resultado da partida 777, DE NOVO vira DESAFIO DE NOVO, bots do jogador voltam (2)');
    await p.evaluate(() => $('bMenu').click());
    await p.waitForTimeout(600);
    ok(await p.evaluate(() => $('bAgain').textContent === 'DE NOVO' && !DESAFIO.on), vp + ' MENU volta o DE NOVO normal');
    if (vp === 'pc') {
      await p.evaluate(() => { UI.show('title'); DESAFIO.sync(1).then(() => DESAFIO.open()); });
      await p.waitForTimeout(800);
      await p.screenshot({ path: `${OUT}/${vp}-5-painel-com-voce.png` });
    }
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' FALHA(S)' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();
function CONFIG_LABEL(k) { return { dia: 'DIA', tarde: 'TARDE', noite: 'NOITE' }[k]; }
