// QA: o HUD da partida some ao voltar para o menu, por qualquer saída, e volta na partida seguinte.
// Uso: node tools/qa/hud-menu.js <saida> [--celular]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const a = process.argv.slice(2), OUT = a.find((x) => !x.startsWith('--')) || 'out', CEL = a.includes('--celular'), ROOT = path.join(__dirname, '../..'), nome = CEL ? 'celular' : 'pc';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css', '.woff2': 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok ' : 'FALHOU ') + nome + ' ' + m); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 900, look: { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, eq: {} })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url());
    if (u.hostname === 'localhost') { const p = decodeURIComponent(u.pathname), f = path.join(ROOT, p === '/' ? 'index.html' : p); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); }
    const J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.pathname.includes('/profiles')) return J([{ id: 'u1', name: 'TESTE', show_photo: false }]); if (u.pathname.includes('/rpc/')) return J(null); if (u.pathname.includes('/auth/')) return J({}); return J([]); });
  const p = await ctx.newPage(); p.setDefaultTimeout(20000);
  await p.goto('http://localhost/'); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro), null, { timeout: 60000 }); await p.addScriptTag({ path: ROOT + '/noir/testes/teste.js' });
  // o que é da partida e está à vista: o HUD, os botões do toque, o rádio e os avisos
  const vis = () => p.evaluate(() => [...document.querySelectorAll('#nh,#nh *,#hud,#hud *,#touch *,#ruFoto,#hiRadio,#hiRadio *')].filter((e) => { const r = e.getBoundingClientRect(); return e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && r.width > 1 && r.height > 1; }).map((e) => e.id || e.className || e.tagName).slice(0, 6));
  const joga = async (inf) => { await p.evaluate((inf) => { SAVE.d.won[MAPS[0].id] = 1; HIST.escolhe(inf ? 'inf' : 'camp'); return TT.ini(0); }, inf); for (let i = 0; i < 6; i++) await p.evaluate(() => { CINE.pula && CINE.pula(); }); await p.waitForFunction(() => S.mode === 'play' && document.body.classList.contains('noir') && document.getElementById('nhGrana').textContent); await p.waitForTimeout(500); };
  const SAI = {
    'pausa e SAIR': async () => { await p.evaluate(() => $('pauseBtn').onclick()); await p.waitForTimeout(300); await p.evaluate(() => $('bQuit').click()); },
    'caiu na campanha e MENU': async () => { await p.evaluate(() => UI.over(false)); await p.waitForFunction(() => document.getElementById('ckMorte').classList.contains('on')); await p.evaluate(() => document.querySelectorAll('#ckMorte button')[1].click()); },
    'fim de partida no infinito e MENU': async () => { await p.evaluate(() => { UI.over(false); }); await p.waitForFunction(() => S.mode === 'over' && !$('over').classList.contains('hidden')); await p.waitForTimeout(300); await p.evaluate(() => $('bMenu').click()); },
    'direto da partida': async () => { await p.evaluate(() => toMenu()); }
  };
  let n = 0; for (const k in SAI) {
    await joga(k.includes('infinito')); ok((await vis()).length > 3, 'HUD aparece na partida ' + ++n);
    await SAI[k](); const ja = await vis(); await p.waitForTimeout(900); const v = await vis();
    ok(await p.evaluate(() => S.mode === 'menu' && !$('title').classList.contains('hidden')), k + ': está no menu'); ok(!ja.length && !v.length, k + ': nada da partida por cima do menu ' + [...ja, ...v].join(' '));
    if (n === 1) await p.screenshot({ path: `${OUT}/${nome}-menu.png` });
  }
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})();
