// QA v30.17: a primeira vez no jogo. Conta nova passa pela criação completa (Marcos ou Duda) e o personagem criado protagoniza a história.
// Usa um servidor local de verdade para poder estrangular a internet, e conta falsa (nada sai do computador).
// Uso: node tools/qa/protagonista.js <pasta-saida> [--celular] [--quem=duda|marcos] [--mbps=8]
//   --mbps mede também quanto demora até o personagem aparecer numa internet lenta.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const V = process.argv.slice(2), OUT = V.find((a) => !a.startsWith('--')) || 'out', CEL = V.includes('--celular'), op = (k) => (V.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1];
const QUEM = op('quem') || 'marcos', DUDA = QUEM === 'duda', MBPS = +op('mbps') || 0, ROOT = path.join(__dirname, '../..'), PRE = path.join(OUT, (CEL ? 'cel-' : 'pc-') + QUEM + '-');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };
(async () => {
  const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; fs.readFile(path.join(ROOT, u), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(u)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' }); r.end(b); }); });
  await new Promise((f) => srv.listen(0, '127.0.0.1', f));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route((u) => u.hostname !== 'localhost', (r) => { const u = new URL(r.request().url()), J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) }); return u.pathname.includes('/profiles') ? J([{ id: 'u1', name: 'TESTE', show_photo: false }]) : u.pathname.includes('/rpc/') ? J(null) : u.pathname.includes('/auth/') ? J({}) : J([]); });
  const p = await ctx.newPage(), erros = []; p.setDefaultTimeout(60000); p.on('pageerror', (e) => { if (!/reading 'items'/.test(e.message)) erros.push(e.message); });
  const foto = (n) => p.screenshot({ path: PRE + n + '.jpg', type: 'jpeg', quality: 80 }), esp = (ms) => p.waitForTimeout(ms);
  if (MBPS) { const c = await ctx.newCDPSession(p); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 80, downloadThroughput: MBPS * 125000, uploadThroughput: 250000 }); }

  // ---------- conta nova: criação completa ----------
  const t0 = Date.now(); await p.goto('http://localhost:' + srv.address().port + '/', { waitUntil: 'commit' });
  // sem resposta do servidor aparece JOGAR OFFLINE; com resposta a criação abre sozinha
  const criando = () => p.waitForFunction(() => { if (window.PROVADOR && PROVADOR.criando && document.querySelectorAll('#qzPr .gr .it').length === 2) return 1; const e = document.getElementById('bOffline'); if (e && e.onclick && e.offsetWidth > 0) e.click(); return 0; }, null, { polling: 200 });
  await criando();
  if (MBPS) console.log('personagem na tela em ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s a ' + MBPS + ' Mbps');
  await esp(500); await foto('1-quem');
  const cor = () => p.evaluate(() => { const c = document.querySelector('#qzPr canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n; });
  ok(await cor() > 500, 'o personagem aparece já na primeira tela da criação');
  await p.evaluate((d) => document.querySelectorAll('#qzPr .gr .it')[d ? 1 : 0].click(), DUDA);
  const abas = await p.evaluate(() => [...document.querySelectorAll('#qzPr .abas button')].map((e) => e.textContent));
  ok(abas.join('|') === (DUDA ? 'Quem é você|Rosto|Corpo e tatuagem|Cabelo|Roupa' : 'Quem é você|Rosto|Corpo e tatuagem|Cabelo|Barba|Roupa'), 'passos da criação: ' + abas.join(', '));
  for (let i = 1; i < abas.length; i++) {
    await p.evaluate(() => document.querySelector('#qzPr .vai').click()); await esp(500);
    await p.evaluate(() => { const L = [...document.querySelectorAll('#qzPr .gr .it')]; (L.find((e, i) => i && !e.classList.contains('on')) || L[1]).click(); }); await esp(400); await foto((i + 1) + '-' + abas[i].split(' ')[0].toLowerCase());
    const fora = await p.evaluate(() => { const r = document.querySelector('#qzPr .vai').getBoundingClientRect(); return r.right > innerWidth || r.bottom > innerHeight || r.top < 0; }); if (fora) ok(false, 'botão de continuar fora da tela em ' + abas[i]);
  }
  const fez = await p.evaluate(() => JSON.stringify(ATELIE.AP)); await p.evaluate(() => document.querySelector('#qzPr .vai').click()); await esp(1200);
  const s = await p.evaluate(() => ({ ap: JSON.stringify(ATELIE.AP), criou: SAVE.d.created, corpo: SAVE.d.look.body, eu: PAPEL.eu(), menu: !document.getElementById('title').classList.contains('hidden'), criando: !!PROVADOR.criando }));
  ok(s.criou && s.menu && !s.criando, 'terminou a criação e caiu no menu');
  const A = JSON.parse(fez), B = JSON.parse(s.ap); ok(['rosto', 'corpo', 'cabelo', 'barba', 'pele'].every((k) => A[k] === B[k]), 'rosto, corpo, cabelo e barba ficaram como foram escolhidos');
  ok(s.eu === (DUDA ? 'DUDA' : 'MARCOS') && !!s.corpo === DUDA, 'a história sabe que quem joga é ' + s.eu);
  await p.reload(); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro) && window.CINE && window.PROVADOR);
  const d = await p.evaluate(() => JSON.stringify(ATELIE.AP)); ok(['rosto', 'corpo', 'cabelo', 'barba'].every((k) => JSON.parse(d)[k] === B[k]), 'fechou e abriu: o personagem é o mesmo');

  // ---------- história: cenas e jogo com ele ----------
  await p.addScriptTag({ path: path.join(ROOT, 'noir/testes/teste.js') });
  await p.evaluate(async () => { await TT.ini(0); CINE.filme(ROTEIRO.adega.abre, () => { window.__fim = 1; }); });
  const falas = [], cenas = {}, t1 = Date.now();
  while (!(await p.evaluate(() => window.__fim)) && Date.now() - t1 < 100000) {
    const e = await p.evaluate(() => { const v = CINE.estado.V, c = document.querySelector('#cine .eu'); return { im: v.q && v.q.img, tx: document.getElementById('cine').innerText, eu: !!c && c.classList.contains('on') }; }); falas.push(e.tx);
    if (e.im && !cenas[e.im]) { if (/^(p05b|p06)/.test(e.im)) await p.waitForFunction(() => { const c = document.querySelector('#cine .eu'); return c && c.classList.contains('on'); }, null, { timeout: 6000 }).catch(() => {}); await esp(1100); cenas[e.im] = await p.evaluate(() => { const c = document.querySelector('#cine .eu'); return !!c && c.classList.contains('on'); }); if (/p05b|p06|p08b/.test(e.im)) await foto('cena-' + e.im); }
    await p.evaluate(() => { CINE.toque(); CINE.toque(); }); await esp(90);
  }
  ok(cenas.p05b_solda && cenas.p06_foto, 'nas cenas aparece o personagem criado ' + JSON.stringify(cenas));
  ok(falas.some((t) => t.includes(DUDA ? 'Quem guarda o estoque sou eu. Duda' : 'Quem guarda o estoque sou eu. Marcos') || t.startsWith(DUDA ? 'DUDA' : 'MARCOS') || t.includes('\n' + (DUDA ? 'DUDA' : 'MARCOS'))), 'quem fala é ' + s.eu);
  await esp(5000); const nome = await p.evaluate(() => { const G = PONTE.on; return { on: !!G, eu: PAPEL.eu(), cena: CINE.filmeOn, erro: PONTE.erro, t: TT.err }; }); await foto('campanha');
  ok(nome.on && !nome.erro && !nome.cena && !nome.t.length, 'a partida da campanha roda com ele ' + JSON.stringify(nome));
  ok(!erros.length, 'sem erro de página ' + erros.slice(0, 3).join(' | '));
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('ERRO', e); process.exit(1); });
