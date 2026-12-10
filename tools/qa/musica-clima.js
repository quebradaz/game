// QA do som v29.14: música por período (dia/tarde/noite, troca suave), som de clima (chuva em qualquer mapa, areia na praia) e clique de botão.
// Serve o index.html em http://localhost/ (trava de domínio). Uso: node tools/qa/musica-clima.js <pasta-saida> [index.html]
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
    window.__clk = 0;
    const st0 = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer && this.buffer.numberOfChannels === 1 && Math.abs(this.buffer.duration - 0.26) < 0.03) window.__clk++; return st0.apply(this, a); };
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
  // clique de botão no menu
  const c0 = await p.evaluate(() => __clk);
  const alvo = await p.evaluate(() => { const b = [...document.querySelectorAll('#title button, .screen:not(.hidden) button')].find((x) => x.offsetParent && !x.disabled); return b ? '#' + (b.id || '') : null; });
  await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && !x.disabled && /campanha|jogar/i.test(x.textContent)) || [...document.querySelectorAll('button')].find((x) => x.offsetParent && !x.disabled); b.click(); });
  await p.waitForTimeout(300);
  const c1 = await p.evaluate(() => __clk);
  ok(c1 > c0, 'botão do menu faz o clique (' + (c1 - c0) + ')');
  await p.evaluate(() => { try { UI.show('title'); } catch (e) {} });
  await p.waitForTimeout(500);
  const st = () => p.evaluate(() => ({ want: SFX.musState, per: S.period, mode: S.mode }));
  const tocando = (m) => Object.entries(m.want).filter(([k, v]) => v && !v.paused && v.lvl > 0 && k !== 'chuva' && k !== 'areia').map(([k]) => k);
  const clima = (m) => ['chuva', 'areia'].filter((k) => m.want[k] && !m.want[k].paused && m.want[k].lvl > 0).join() || 'nenhum';
  let m = await st();
  ok(tocando(m).join() === 'amb', 'menu toca só a ambiência: ' + tocando(m));
  const esperado = { dia: 'trilha_dia', tarde: 'trilha_tarde', noite: 'trilha' };
  for (const per of ['dia', 'tarde', 'noite']) {
    await p.evaluate((per) => { S.period = per; FXV.st.force = 'clear'; startGame(); }, per);
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 15000 });
    await p.evaluate(() => { try { skipPause && skipPause(); } catch (e) {} });
    await p.waitForTimeout(4000);
    m = await st();
    console.log(per, JSON.stringify(m.want));
    ok(tocando(m).join() === esperado[per], per + ': toca ' + esperado[per] + ' (tocando: ' + tocando(m) + ')');
    ok(clima(m) === 'nenhum', per + ' com tempo limpo: sem som de clima');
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
  // clima: sai da partida e entra de novo com chuva, tempestade e (na praia) areia
  const copa = await p.evaluate(() => MAPS.findIndex((m) => m.id === 'copa'));
  const casos = [['rain', 0, 'chuva'], ['storm', 0, 'chuva'], ['sand', copa, 'areia'], ['storm', copa, 'chuva']];
  const ganho = {};
  for (const [wx, mi, som] of casos) {
    await p.evaluate(() => { try { endGame(false); } catch (e) {} S.mode = 'title'; });
    await p.waitForTimeout(2000);
    await p.evaluate(([wx, mi]) => { FXV.st.force = wx; S.mi = mi; S.period = 'tarde'; startGame(); }, [wx, mi]);
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 15000 });
    await p.evaluate(() => { try { skipPause && skipPause(); } catch (e) {} });
    await p.waitForTimeout(4000);
    m = await st();
    const info = await p.evaluate(() => ({ wx: FXV.st.wx, mapa: MAPS[S.mi].id, dentro: indoorAt(MAPS[S.mi], S.player.x) }));
    ganho[wx + '@' + info.mapa] = await p.evaluate((som) => +__mg['clima-' + som].gain.value.toFixed(3), som);
    console.log(wx, JSON.stringify(info), 'ganho', ganho[wx + '@' + info.mapa]);
    ok(info.wx === wx && clima(m) === som && tocando(m).join() === 'trilha_tarde', `${wx} em ${info.mapa}: som ${som} junto com a música (clima: ${clima(m)})`);
    await p.screenshot({ path: `${OUT}/clima-${wx}-${info.mapa}.png` });
  }
  // na partida, botão não faz clique
  const c2 = await p.evaluate(() => __clk);
  await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && !x.disabled); b && b.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => S.mode) !== 'play' || (await p.evaluate(() => __clk)) === c2, 'na partida, sem clique de menu');
  await p.evaluate(() => { if (S.mode !== 'play') { try { $('bResume').onclick(); } catch (e) {} } });
  // dentro de sala o som de fora abafa
  const ab = await p.evaluate(async () => { const m = MAPS[S.mi], r = m.rooms.find((r) => !r.T.out && indoorAt(m, (r.x0 + r.x1) / 2)); if (!r) return null; const fora = __mg['clima-chuva'].gain.value; S.player.x = (r.x0 + r.x1) / 2; await new Promise((ok) => setTimeout(ok, 3500)); return [+fora.toFixed(3), +__mg['clima-chuva'].gain.value.toFixed(3)]; });
  console.log('abafado [fora, dentro]:', JSON.stringify(ab));
  ok(!ab || ab[1] < ab[0] * 0.6, 'dentro de sala a chuva fica abafada');
  await p.evaluate(() => { try { endGame(false); } catch (e) {} S.mode = 'title'; });
  await p.waitForTimeout(2500);
  m = await st();
  ok(clima(m) === 'nenhum', 'fora da partida não toca som de clima');
  // clima vivo: agenda por rodada, tempestade 3 rodadas, troca aos poucos
  const ag = await p.evaluate(async () => {
    const res = { seeds: 0, tempestadeErrada: 0, areiaErrada: 0, trocasDiretas: 0, climas: {} };
    for (let sd = 1; sd <= 60; sd++) {
      S.matchSeed = sd * 7919;
      for (const mi of [0, MAPS.findIndex((m) => m.id === 'copa')]) {
        FXV.st.force = null; FXV.reset(RNG(sd), MAPS[mi]);
        const pl = FXV.st.plan.slice(1, 60);
        res.seeds++;
        let i = 0;
        while (i < pl.length) { let j = i; while (j < pl.length && pl[j] === pl[i]) j++; const len = j - i; res.climas[pl[i]] = (res.climas[pl[i]] || 0) + 1; if (i > 0 && j < pl.length) { if (pl[i] === 'storm' && len !== 3) res.tempestadeErrada++; if (pl[i] === 'sand' && len !== 3) res.areiaErrada++; } if (j < pl.length && pl[i] !== 'clear' && pl[j] !== 'clear') res.trocasDiretas++; i = j; }
      }
    }
    return res;
  });
  console.log('agenda:', JSON.stringify(ag));
  ok(ag.tempestadeErrada === 0 && ag.areiaErrada === 0, 'tempestade e tempestade de areia duram 3 rodadas');
  ok(ag.trocasDiretas === 0, 'entre um clima e outro sempre tem tempo bom');
  // partida sem clima forçado: acha uma semente que começa limpa e chove na rodada seguinte da agenda
  const viva = await p.evaluate(async () => {
    try { endGame(false); } catch (e) {}
    S.mode = 'title';
    FXV.st.force = null;
    S.mi = 0; S.period = 'noite';
    startGame();
    await new Promise((r) => setTimeout(r, 1500));
    try { skipPause && skipPause(); } catch (e) {}
    const pl = FXV.st.plan, n = pl.findIndex((w, i) => i > 1 && w !== 'clear' && pl[i - 1] === 'clear');
    const fim = pl.findIndex((w, i) => i > n && w === 'clear');
    const curva = [];
    window.__god = 1;
    startRound(n - 1);
    for (let t = 0; t < 30 && FXV.st.wx !== 'clear'; t++) await new Promise((r) => setTimeout(r, 1000));
    const antes = [FXV.st.wx, +FXV.st.k.toFixed(2)];
    startRound(n);
    for (let t = 0; t < 14; t++) { await new Promise((r) => setTimeout(r, 1000)); curva.push([FXV.st.wx, +FXV.st.k.toFixed(2), AMB.rain.length]); }
    const meio = [FXV.st.wx, +FXV.st.k.toFixed(2)];
    startRound(fim);
    const sai = [];
    for (let t = 0; t < 13; t++) { await new Promise((r) => setTimeout(r, 1000)); sai.push([FXV.st.wx, +FXV.st.k.toFixed(2), AMB.rain.length]); }
    return { n, w: pl[n], fim, antes, curva, meio, sai };
  });
  console.log('antes', JSON.stringify(viva.antes));
  console.log('entra', viva.w, 'na rodada', viva.n, JSON.stringify(viva.curva));
  console.log('sai na rodada', viva.fim, JSON.stringify(viva.sai));
  ok(viva.curva[0][1] > 0 && viva.curva[0][1] < 0.3 && viva.curva[5][1] > 0.4 && viva.curva[5][1] < 0.8 && viva.meio[1] > 0.95, 'clima entra aos poucos (~10 s)');
  ok(viva.sai[2][0] === viva.w && viva.sai[2][1] > 0.5 && viva.sai[12][0] === 'clear', 'clima sai aos poucos e o tempo abre');
  console.log('mp3 pedidos:', [...new Set(got)].join(' '));
  await b.close();
  console.log(bad ? 'FALHAS: ' + bad : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();
