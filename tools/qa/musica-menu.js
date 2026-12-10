// QA da música do menu (v29.17): menu.mp3 em laço fora da partida, muda pra trilha na partida, não toca junto com a intro.
// Uso: node tools/qa/musica-menu.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(HTML), ROOT = path.dirname(path.resolve(HTML));
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  let bad = 0;
  const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} try { localStorage.setItem('qz_entry_test', '1'); } catch (e) {} });
  const got = [];
  await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (/\.mp3$/.test(u.pathname)) got.push(u.pathname); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(ROOT, decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); });
  await p.goto('http://localhost/');
  await p.waitForFunction(() => document.getElementById('qmEntry') && !document.getElementById('qzLoad'), null, { timeout: 30000 });
  await p.waitForTimeout(500);
  await p.click('#qmEntry');
  const amostras = [];
  for (let i = 0; i < 40; i++) {
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ intro: !!document.getElementById('qmIntro'), vid: (() => { const v = document.querySelector('#qmIntro video'); return v ? !v.paused : false; })(), amb: SFX.musState.amb, want: SFX.musState.want }));
    amostras.push(r);
    if (i === 6) await p.screenshot({ path: `${OUT}/menu-1.png` });
    if (!r.intro && r.amb && !r.amb.paused && r.amb.lvl > 0 && i > 3) break;
  }
  const junto = amostras.filter((a) => a.intro && a.vid && a.amb && !a.amb.paused && a.amb.lvl > 0).length;
  console.log('intro vista:', amostras.some((a) => a.intro), 'amostras:', amostras.length);
  ok(junto === 0, 'intro e música do menu não tocam juntas');
  // se a intro ainda estiver, pula
  await p.evaluate(() => { const s = document.querySelector('#qmIntro .qeSkip'); s && s.click(); });
  await p.waitForTimeout(2500);
  const m = await p.evaluate(() => ({ st: SFX.musState, src: [...document.querySelectorAll('audio')].map((a) => a.src) }));
  const el = await p.evaluate(() => { const T = SFX.musState; return T; });
  console.log(JSON.stringify(m.st));
  ok(m.st.want === 'amb' && m.st.amb && !m.st.amb.paused && m.st.amb.lvl > 0, 'menu toca a música');
  ok(got.includes('/audio/menu.mp3') && !got.includes('/audio/ambiente.mp3'), 'baixa menu.mp3 (e não a ambiente antiga): ' + [...new Set(got)].join(' '));
  await p.screenshot({ path: `${OUT}/menu-2.png` });
  await p.evaluate(() => { S.period = 'noite'; FXV.st.force = 'clear'; startGame(); });
  await p.waitForFunction(() => S.mode === 'play', null, { timeout: 15000 });
  await p.waitForTimeout(3000);
  const j = await p.evaluate(() => SFX.musState);
  ok(j.want === 'trilha' && j.amb.lvl === 0, 'na partida a música do menu sai e entra a trilha');
  await b.close();
  console.log(bad ? 'FALHAS: ' + bad : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();
