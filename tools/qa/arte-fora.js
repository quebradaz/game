// Conferência da v29.22 (arte, fontes e sons fora do index.html): carrega o jogo servindo os arquivos da pasta,
// confere que nenhum arquivo de media/a falhou, que todos os sprites e as fontes carregaram, que os sons
// decodificam e que a partida roda. Também mede o tamanho do index.
// Uso: node tools/qa/arte-fora.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
fs.mkdirSync(OUT, { recursive: true });
const VPS = { pc: { width: 1366, height: 768 }, celular: { width: 844, height: 390 } };
const html = fs.readFileSync(HTML);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
(async () => {
  ok(html.length < 2.5e6, 'index.html com ' + (html.length / 1e6).toFixed(2) + ' MB (antes ~5,9 MB)');
  const emb = (html.toString().match(/base64,[A-Za-z0-9+/=]{3000,}/g) || []).length;
  ok(emb === 0, 'nenhuma imagem/fonte grande embutida (' + emb + ')');
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [vp, size] of Object.entries(VPS)) {
    const ctx = await b.newContext({ viewport: size, deviceScaleFactor: 1, hasTouch: vp !== 'pc', isMobile: vp !== 'pc' });
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.tut = 1; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    const got = { ok: 0, fail: [], mp3: 0, bytes: 0 };
    await ctx.route('http://localhost/**', (r) => {
      const u = new URL(r.request().url());
      if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' });
      const f = path.join(path.dirname(HTML), decodeURIComponent(u.pathname));
      if (u.pathname.startsWith('/media/a/')) { if (fs.existsSync(f)) { got.ok++; got.bytes += fs.statSync(f).size; if (f.endsWith('.mp3')) got.mp3++; } else got.fail.push(u.pathname); }
      return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 });
    });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    const t0 = Date.now();
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForFunction(() => typeof assetsReady !== 'undefined' && assetsReady === 1, null, { timeout: 20000 });
    ok(true, vp + ' carregou os sprites em ' + (Date.now() - t0) + ' ms');
    await p.waitForTimeout(1500);
    const st = await p.evaluate(async () => {
      await document.fonts.ready;
      // só as folhas com arquivo próprio (as outras são montadas depois, na hora, a partir destas)
      const miss = Object.keys(SHEETS).filter((k) => /^(media\/|data:)/.test(SHEETS[k].src || '') && !(IMG[k] && (IMG[k].naturalWidth || IMG[k].width)));
      await Promise.all([...document.fonts].map((f) => f.load().catch(() => null)));
      return { miss, art: ['dia', 'tarde', 'noite', 'logo'].filter((k) => ARTIMG[k] && ARTIMG[k].naturalWidth).length, guns: Object.keys(GUNSPR).filter((k) => GUNSPR[k].im && GUNSPR[k].im.naturalWidth).length, ng: Object.keys(GUNSPR).length,
        fonts: [...document.fonts].map((f) => f.family.replace(/["']/g, '') + ':' + f.status) };
    });
    ok(!st.miss.length, vp + ' todos os sprites carregados' + (st.miss.length ? ' (faltam ' + st.miss.join(',') + ')' : ''));
    ok(st.art === 4 && st.guns === st.ng, vp + ' arte dos períodos e armas carregadas');
    ok(st.fonts.length >= 4 && st.fonts.every((f) => f.endsWith('loaded')), vp + ' fontes: ' + st.fonts.join(' '));
    await p.screenshot({ path: `${OUT}/${vp}-1-menu.png` });
    await p.mouse.click(5, size.height - 5);
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; COOP.setWant(0); } catch (e) {} $('hud').classList.add('hidden'); roulette(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await p.waitForTimeout(4000);
    await p.screenshot({ path: `${OUT}/${vp}-2-partida.png` });
    ok(got.fail.length === 0, vp + ' nenhum arquivo de media/a faltando' + (got.fail.length ? ': ' + got.fail.slice(0, 5).join(' ') : ''));
    ok(got.mp3 > 0, vp + ' sons buscados como arquivo: ' + got.mp3 + ' mp3');
    console.log('    ', vp, got.ok, 'arquivos de media/a,', (got.bytes / 1e6).toFixed(2), 'MB');
    await ctx.close();
  }
  await b.close();
  console.log(bad ? 'FALHAS: ' + bad : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();
