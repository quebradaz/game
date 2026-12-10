// QA da música por período (v29.14): dia -> trilha-dia, tarde -> trilha-tarde, noite -> trilha; troca suave no meio da partida.
// Serve o index.html em http://localhost/ (trava de domínio). Uso: node tools/qa/musica-periodo.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(HTML), ROOT = path.dirname(path.resolve(HTML));
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  let bad = 0;
  const ok = (cond, msg) => { console.log((cond ? 'ok  ' : 'FALHOU ') + msg); if (!cond) bad++; };
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(() => {
    try {
      const d = JSON.parse(localStorage.getItem('qz_save') || '{}');
      Object.assign(d, { created: 1, matches: 5, level: 10, tut: 1, won: { adega: 1, lava: 1, quadra: 1, laje: 1, cristo: 1, copa: 1 } });
      localStorage.setItem('qz_save', JSON.stringify(d));
    } catch (e) {}
    try { navigator.serviceWorker && (navigator.serviceWorker.register = () => Promise.reject()); } catch (e) {}
    // anota o ganho real de cada <audio> de música (para medir o cruzamento)
    window.__mg = {};
    const AC = window.AudioContext || window.webkitAudioContext, mes = AC.prototype.createMediaElementSource, cg = AC.prototype.createGain;
    let tag = null;
    AC.prototype.createMediaElementSource = function (el) { tag = (el.src.match(/audio\/([\w-]+)\.mp3/) || [])[1]; return mes.call(this, el); };
    AC.prototype.createGain = function () { const g = cg.call(this); if (tag) { window.__mg[tag] = g; tag = null; } return g; };
  });
  const got = [];
  await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (/\.mp3$/.test(u.pathname)) got.push(u.pathname); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(ROOT, decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  await p.mouse.click(5, 5);
  await p.evaluate(() => { try { SAVE.unlink && SAVE.unlink(); } catch (e) {} try { acctHome(); } catch (e) {} try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} });
  await p.waitForTimeout(1500);
  const st = () => p.evaluate(() => ({ want: SFX.musState, per: S.period, mode: S.mode }));
  const tocando = (m) => Object.entries(m.want).filter(([k, v]) => v && !v.paused && v.lvl > 0).map(([k]) => k);
  let m = await st();
  ok(tocando(m).join() === 'amb', 'menu toca só a ambiência: ' + tocando(m));
  const esperado = { dia: 'trilha_dia', tarde: 'trilha_tarde', noite: 'trilha' };
  for (const per of ['dia', 'tarde', 'noite']) {
    await p.evaluate((per) => { S.period = per; startGame(); }, per);
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 15000 });
    await p.evaluate(() => { try { skipPause && skipPause(); } catch (e) {} });
    await p.waitForTimeout(4000);
    m = await st();
    console.log(per, JSON.stringify(m.want));
    ok(tocando(m).join() === esperado[per], per + ': toca ' + esperado[per] + ' (tocando: ' + tocando(m) + ')');
    await p.screenshot({ path: `${OUT}/partida-${per}.png` });
    if (per === 'noite') break;
    await p.evaluate(() => { try { endGame ? endGame(false) : null; } catch (e) {} S.mode = 'title'; });
    await p.waitForTimeout(2500);
  }
  // troca no meio da partida (painel de teste): noite -> dia, cruzando
  await p.evaluate(() => { S.period = 'dia'; });
  const curva = [];
  for (let i = 0; i < 14; i++) { await p.waitForTimeout(500); curva.push(await p.evaluate(() => [+__mg.trilha.gain.value.toFixed(3), +__mg['trilha-dia'].gain.value.toFixed(3)])); }
  console.log('cruzamento, ganho real a cada 0,5 s [noite, dia]:', JSON.stringify(curva));
  ok(curva[1][0] > 0.05 && curva[1][1] > 0.02 && curva[1][1] < 0.3, 'as duas tocam juntas no começo da troca (cruzamento)');
  ok(curva[curva.length - 1][1] > 0.3, 'dia chega no volume cheio');
  m = await st();
  ok(tocando(m).join() === 'trilha_dia', 'troca noite -> dia no meio da partida');
  ok(m.want.trilha.paused, 'trilha da noite pausou depois do cruzamento');
  console.log('mp3 pedidos:', [...new Set(got)].join(' '));
  await b.close();
  console.log(bad ? 'FALHAS: ' + bad : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();
