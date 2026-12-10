// Prints do menu novo v29.16: tela de entrada, intro, menu principal (logado, com todos os botões) e carimbos da partida.
// Serve o index.html em http://localhost/ (trava de domínio). Uso: node tools/qa/menu-intro.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html', ROOT = path.dirname(path.resolve(HTML));
fs.mkdirSync(OUT, { recursive: true });
// pc = janela do Chrome do dono (1366x768 com abas e barra), pc-grande = monitor 1920x1080, celulares deitados
const VPS = { pc: { width: 1360, height: 610 }, 'pc-grande': { width: 1920, height: 960 }, celular: { width: 844, height: 390 }, 'celular-pequeno': { width: 667, height: 375 } };
const html = fs.readFileSync(HTML);
const only = process.env.VP ? process.env.VP.split(',') : null;
(async () => {
  const b = await chromium.launch();
  let bad = 0;
  for (const [vp, size] of Object.entries(VPS)) {
    if (only && !only.includes(vp)) continue;
    const mob = vp.startsWith('celular');
    const ctx = await b.newContext({ viewport: size, deviceScaleFactor: 2, hasTouch: mob, isMobile: mob });
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.xp = 900; d.coins = 4200; localStorage.setItem('qz_save', JSON.stringify(d)); localStorage.setItem('qz_entry_test', '1'); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(ROOT, u.pathname); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForFunction(() => !document.getElementById('qzLoad'), null, { timeout: 20000 });
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${OUT}/${vp}-1-entrada.png` });
    // entra: primeira vez toca a intro
    await p.click('#qmEntry');
    await p.waitForTimeout(400);
    const intro = await p.evaluate(() => { const v = document.querySelector('#qmIntro video'); return v ? { src: v.currentSrc.split('/').pop(), paused: v.paused, muted: v.muted, musica: SFX.musState.want } : null; });
    console.log(vp, 'intro', JSON.stringify(intro));
    if (!intro || intro.paused || intro.musica) bad++;
    await p.waitForTimeout(5600);
    await p.screenshot({ path: `${OUT}/${vp}-2-intro.png` });
    await p.click('#qmIntro .qeSkip');
    await p.waitForTimeout(1500);
    const mus = await p.evaluate(() => ({ want: SFX.musState.want, intro: !!document.getElementById('qmIntro'), entrada: !!document.getElementById('qmEntry') }));
    console.log(vp, 'depois da intro', JSON.stringify(mus));
    if (mus.want !== 'amb' || mus.intro || mus.entrada) bad++;
    // menu logado com economia, amigos online
    await p.evaluate(() => {
      NET.logged = 1;
      ECO.refresh = () => Promise.resolve(null);
      ECO.data = { pass: { levels: 40, xp: 5200, rewards: [], ends: new Date(Date.now() + 9 * 864e5).toISOString() }, wallet: { chips: 3, zcoin: 700 }, items: [], shop: [], missions: [], boxes: 0 };
      ECO.ready = 1; ECO.chips = 3; ECO.zcoin = 700;
      try { ECO.paint(); } catch (e) {}
      FRIENDS.on = { bravo: 'menu', charlie: 'sala' };
      for (const id of ['bFriends', 'bOnline']) document.getElementById(id).classList.remove('hidden');
      UI.show('title');
    });
    await p.waitForTimeout(2200);
    // vídeo do fundo toca mesmo com a qualidade automática caída pra baixa (celular depois de uma partida)
    await p.evaluate(() => { QUAL.mode = 'auto'; applyTier(2); TITLE.vidSync(); });
    await p.waitForTimeout(1500);
    const vid = await p.evaluate(() => { const v = document.getElementById('tVid'); return { src: (v.currentSrc || '').split('/').pop(), paused: v.paused, on: v.classList.contains('on') }; });
    console.log(vp, 'video fundo', JSON.stringify(vid));
    if (vid.paused || !vid.on) bad++;
    await p.screenshot({ path: `${OUT}/${vp}-3-menu.png` });
    // tudo dentro da tela e sem sobreposição entre os blocos
    const lay = await p.evaluate(() => {
      const r = (q) => { const e = typeof q === 'string' ? document.querySelector(q) : q; if (!e) return null; const b = e.getBoundingClientRect(); return b.width ? [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)] : null; };
      const o = { logo: r('#title .qmLogo'), menu: r('#title .tMenu'), chips: r('#title .tChips'), topR: r('#title .qmTopR'), me: r('#title .tMarcus'), now: r('#title .tNow'), vw: innerWidth, vh: innerHeight };
      const hit = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
      o.over = [];
      const k = ['logo', 'menu', 'chips', 'topR', 'me', 'now'];
      for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) if (hit(o[k[i]], o[k[j]])) o.over.push(k[i] + '/' + k[j]);
      o.out = k.filter((q) => o[q] && (o[q][0] < 0 || o[q][1] < 0 || o[q][2] > innerWidth || o[q][3] > innerHeight));
      o.btnH = Math.round(document.getElementById('bProfile').getBoundingClientRect().height);
      o.tags = [...document.querySelectorAll('#title .qmTag:not(.hidden)')].map((e) => e.textContent);
      return o;
    });
    console.log(vp, 'layout', JSON.stringify(lay));
    if (lay.over.length || lay.out.length) bad++;
    if (mob && lay.btnH < 30) bad++;
    // passa o mouse no JOGAR (PC) / toca no logo
    if (!mob) { await p.hover('#bPlay'); await p.mouse.move(size.width * 0.8, size.height * 0.3); await p.hover('#bMShop'); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/${vp}-4-menu-hover.png` }); }
    // botões continuam abrindo as telas certas
    await p.click('#bEco');
    await p.waitForTimeout(300);
    const eco = await p.evaluate(() => !document.getElementById('ecoScr').classList.contains('hidden'));
    console.log(vp, 'PASSE abre', eco);
    if (!eco) bad++;
    await p.evaluate(() => UI.show('title'));
    // partida: carimbos
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} buildCampaign(); UI.show('campaign'); });
    await p.waitForTimeout(400);
    await p.click('#cpList .cpCard');
    await p.waitForTimeout(700);
    await p.click('#bStart');
    await p.waitForTimeout(900);
    await p.click('#mzGo');
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 15000 });
    await p.evaluate(() => { hurtPlayer = () => {}; skipPause(); startRound(3); S.spawnT = 0; });
    await p.waitForTimeout(3500);
    const st = await p.evaluate(() => {
      const zs = S.zs.filter((z) => z.state !== 'dead').slice(0, 3);
      zs.forEach((z, i) => killZ(z, i === 0, i === 2 ? 'melee' : 'gun'));
      return { killed: zs.length, stamps: [...document.querySelectorAll('#qmStamp .qmSt')].map((e) => e.textContent.trim()) };
    });
    console.log(vp, 'carimbos', JSON.stringify(st));
    if (st.killed >= 2 && !st.stamps.length) bad++;
    await p.waitForTimeout(150);
    await p.screenshot({ path: `${OUT}/${vp}-5-partida-carimbos.png` });
    await ctx.close();
  }
  await b.close();
  console.log(bad ? 'FALHOU ' + bad : 'ok');
  process.exit(bad ? 1 : 0);
})();
