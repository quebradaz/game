// Prints e conferência do compartilhar fim de partida (v29.20) no PC e no celular deitado.
// Joga uma partida curta de verdade (carimbos e último quadro reais), força o fim e abre a prévia.
// Uso: node tools/qa/compartilhar.js <pasta-saida> [index.html]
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
    const mob = vp !== 'pc';
    const ctx = await b.newContext({ viewport: size, deviceScaleFactor: 2, hasTouch: mob, isMobile: mob, acceptDownloads: true });
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.best = { adega: 4 }; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    // celular: finge que o sistema sabe compartilhar arquivo (como Android/iPhone)
    if (mob) await ctx.addInitScript(() => { navigator.canShare = () => true; navigator.share = (d) => { window.__shared = { n: d.files && d.files.length, type: d.files && d.files[0].type, size: d.files && d.files[0].size, text: d.text }; return Promise.resolve(); }; });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), u.pathname); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} NET.st.name = 'Norduk'; S.mi = MAPS.findIndex((m) => m.id === 'adega'); S.period = 'noite'; try { FXV.st.force = 'clear'; } catch (e) {} startGame(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 15000 });
    await p.evaluate(() => { hurtPlayer = () => {}; skipPause(); startRound(6); S.spawnT = 0; });
    await p.waitForTimeout(4000);
    await p.evaluate(() => {
      const zs = S.zs.filter((z) => z.state !== 'dead').slice(0, 6);
      zs.forEach((z, i) => killZ(z, i % 2 === 0, i === 5 ? 'melee' : 'gun'));
      S.round = 7; S.stats.t = 412; S.stats.kills = Math.max(S.stats.kills, 93); S.stats.head = Math.max(S.stats.head, 31);
      const g = Object.keys(WEAP).filter((k) => WEAP[k].name)[3]; S.stats.wk = { [g]: 58 };
    });
    await p.waitForTimeout(300);
    await p.evaluate(() => UI.over(false));
    await p.waitForTimeout(1200);
    // fecha ITENS RECEBIDOS se abriu por cima
    await p.evaluate(() => { try { LOOT.done && LOOT.done(); } catch (e) {} const g = document.getElementById('ltGo'); if (g) g.click(); });
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${OUT}/${vp}-1-relatorio-botao.png` });
    const bt = await p.evaluate(() => { const b = $('bShare'); if (!b) return null; const r = b.getBoundingClientRect(); return { vis: !b.classList.contains('hidden') && r.width > 0, fit: r.bottom <= innerHeight + 1 && r.right <= innerWidth, data: SHARE.T.data }; });
    ok(bt && bt.vis, vp + ' botão COMPARTILHAR no relatório');
    ok(bt && bt.data && bt.data.rec && bt.data.wave === 7 && bt.data.prev === 4, vp + ' recorde novo (onda 7 > 4) ' + JSON.stringify(bt && bt.data && { rec: bt.data.rec, wave: bt.data.wave, prev: bt.data.prev }));
    ok(bt && bt.data && Object.keys(bt.data.stamps).length > 0, vp + ' carimbos contados: ' + JSON.stringify(bt && bt.data && bt.data.stamps) + ' maior seq x' + (bt && bt.data && bt.data.max));
    await p.evaluate(() => { $('bShare').scrollIntoView({ block: 'center' }); $('bShare').click(); });
    await p.waitForFunction(() => document.querySelector('#shOv .shBtns button'), null, { timeout: 10000 });
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${OUT}/${vp}-2-previa.png` });
    const pv = await p.evaluate(() => { const c = document.querySelector('#shOv .shImg'), B = document.querySelector('#shOv .shBox').getBoundingClientRect(); return { w: c.width, h: c.height, btns: [...document.querySelectorAll('#shOv .shBtns button')].map((e) => e.textContent), fit: B.top >= 0 && B.bottom <= innerHeight + 1 && B.left >= 0 && B.right <= innerWidth + 1, png: c.toDataURL('image/png') }; });
    ok(pv.w === 1080 && pv.h === 1350, vp + ' imagem 1080x1350');
    ok(pv.fit, vp + ' prévia cabe na tela');
    fs.writeFileSync(`${OUT}/${vp}-imagem-gerada.png`, Buffer.from(pv.png.split(',')[1], 'base64'));
    if (mob) {
      ok(pv.btns[0] === 'COMPARTILHAR', vp + ' celular: botão do sistema primeiro (' + pv.btns.join(', ') + ')');
      await p.click('#shOv .shBtns button');
      await p.waitForTimeout(400);
      const sh = await p.evaluate(() => window.__shared);
      ok(sh && sh.n === 1 && sh.type === 'image/png' && sh.size > 50000 && /onda 7/.test(sh.text) && /recorde/.test(sh.text), vp + ' mandou a imagem + texto pro menu do sistema: ' + JSON.stringify(sh && { n: sh.n, size: sh.size, text: sh.text }));
    } else {
      ok(pv.btns.includes('BAIXAR IMAGEM'), vp + ' PC: ' + pv.btns.join(', '));
      const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.evaluate(() => [...document.querySelectorAll('#shOv .shBtns button')].find((e) => e.textContent === 'BAIXAR IMAGEM').click())]);
      ok(dl && /quebrada-z-onda-7\.png/.test(dl.suggestedFilename()), vp + ' baixou ' + (dl && dl.suggestedFilename()));
    }
    await p.keyboard.press('Escape');
    await p.waitForTimeout(200);
    ok(await p.evaluate(() => !$('shOv')), vp + ' Esc fecha a prévia');
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' FALHA(S)' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();
