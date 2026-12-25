// QA v30.03: 20 skins em todas as armas. Uso: node tools/qa/skins-armas.js <saida> [--celular] [--so=dados,armario,jogo]
// Confere que toda arma aceita as 20, que nenhuma fica igual a outra, kit por classe, compra, USAR EM TODAS e a arma na mão nos dois desenhos.
// Escreve <saida>/ids.txt (skins e kits do jogo) para tests/integration/skins-armas/run.sh. O servidor é falso.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), OUT = args.find((a) => !a.startsWith('--')) || 'out', CEL = args.includes('--celular'), so = (args.find((a) => a.startsWith('--so=')) || '').slice(5).split(',').filter(Boolean);
const ROOT = path.join(__dirname, '../..'), faz = (k) => !so.length || so.includes(k), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok     ' : 'FALHOU ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: CEL ? { width: 844, height: 390 } : { width: 1366, height: 768 }, deviceScaleFactor: CEL ? 2 : 1, hasTouch: CEL, isMobile: CEL });
  await ctx.addInitScript(() => { if (!localStorage.getItem('qz_save')) localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 50000 })); });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'localhost') return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); });
  const abre = async (q) => { const p = await ctx.newPage(); p.setDefaultTimeout(90000); p.on('pageerror', (e) => { bad++; console.log('ERRO', e.message, (e.stack || '').split('\n')[1]); }); p.on('console', (m) => { if (/^(arte|pintura)/.test(m.text())) { bad++; console.log('AVISO', m.text()); } }); await p.goto('http://localhost/' + (q || ''), { waitUntil: 'load' }); await p.waitForFunction((n) => window.ARM && ARM.ok && ARM.pele && (n || window.PONTE && PONTE.pronto), !!q); await p.waitForTimeout(1500); return p; };
  let p = await abre(); const foto = (n) => p.screenshot({ path: path.join(OUT, (CEL ? 'celular-' : 'pc-') + n + '.png') }), esp = (ms) => p.waitForTimeout(ms);
  if (faz('dados')) {
    const d = await p.evaluate(() => {
      const L = ARM.pele.lista, A = ARM.pele.armas(), px = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data, falta = [], iguais = [], forma = [], K = ARM.meta.kits;
      const dif = (a, b) => { let n = 0, t = 0; for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 40) { t++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; } return n / t; };
      let t = performance.now(), n = 0;
      for (const a of A) { const pd = px(PONTE.G.ARMA[a].q[0]), v = L.map((s) => { const c = PINTURA.vista(a, s.id); n++; return c && px(c); }); L.forEach((s, i) => { if (!ARM.skins(a).some((x) => x.id === s.id && x.preco === [300, 600, 1200][x.r])) falta.push(a + '.' + s.id); for (let k = 3; k < pd.length; k += 4) if (pd[k] > 40 !== v[i][k] > 40) { forma.push(a + '.' + s.id); break; } if (dif(pd, v[i]) < .3) iguais.push(a + '.' + s.id + '=padrao'); for (let j = 0; j < i; j++) if (dif(v[i], v[j]) < .3) iguais.push(a + '.' + s.id + '=' + L[j].id); }); }
      t = performance.now() - t;
      const ids = []; for (const a of A) for (const s of L) ids.push(ARM.item(a, s.id) + ' ' + ARM.skins(a).find((x) => x.id === s.id).preco); for (const k in K) if (K[k].pele) ids.push(ARM.kitId(k) + ' ' + ARM.kitPreco(k).armas.map((a) => ARM.item(a, ARM.kitSkin(k))).sort().join(','));
      return { L: L.length, A: A.length, fora: Object.keys(PONTE.G.ARMA).filter((a) => !A.includes(a) && !WEAP[a].estudio), falta, iguais, forma, ids, kits: Object.keys(K).filter((k) => K[k].pele).length, ms: Math.round(t), n };
    });
    fs.writeFileSync(path.join(OUT, 'ids.txt'), d.ids.join('\n') + '\n');
    ok(d.L === 20 && d.A === 40 && !d.fora.length, `20 skins em ${d.A} armas, nenhuma arma de fora ${d.fora}`); ok(!d.falta.length, 'todas com preço da raridade ' + d.falta.slice(0, 5));
    ok(!d.forma.length, 'a skin não muda o contorno da arma ' + d.forma.slice(0, 5)); ok(!d.iguais.length, 'nenhuma igual ao padrão nem a outra skin ' + d.iguais.slice(0, 8)); ok(d.kits === 120, d.kits + ' kits'); console.log('pintar', d.n, 'miniaturas:', d.ms, 'ms (com a comparação)');
  }
  if (faz('armario')) {
    await p.evaluate(() => { const e = document.getElementById('qmEntry'); if (e) e.click(); try { TUT.on = 0; } catch (e) {} UI.show('title'); ARM.ui.cls = 'fuzis'; ARM.ui.arma = 'rifle'; ARM.abrir('title'); }); await esp(1500);
    const sel = (a, s, k) => p.evaluate(([a, s, k]) => { ARM.ui.cls = Object.keys(ARM.meta.classes).find((c) => ARM.meta.classes[c].armas.includes(a)); ARM.ui.arma = a; ARM.ui.skin = s; ARM.ui.kits = k || 0; ARM.repinta(); const o = document.querySelector('.arS.on'); if (o) o.scrollIntoView({ block: 'center' }); }, [a, s, k]);
    for (const [a, s] of [['rifle', 'labareda'], ['m4', 'letreiro'], ['dragunov', 'onca-pintada'], ['deus', 'galaxia'], ['deagle', 'calcadao']]) { await sel(a, s); await esp(500); await foto('armario-' + a + '-' + s); }
    await sel('rifle', 'labareda');
    const c = await p.evaluate(() => { const v = SAVE.d.coins; document.querySelector('.arGo').click(); return [v - SAVE.d.coins, ARM.eq('rifle'), document.querySelector('.arTodas').classList.contains('hidden')]; });
    ok(c[0] === 1200 && c[1] === 'labareda' && c[2], 'compra avulsa cobra 1200, equipa e não oferece "todas" com uma só ' + c);
    const k = await p.evaluate(() => { const t = performance.now(); ARM.ui.kits = 1; ARM.repinta(); const ms = performance.now() - t, v = SAVE.d.coins; const K = [...document.querySelectorAll('.arK')].find((x) => /LABAREDA/.test(x.textContent)); K.scrollIntoView(); K.querySelector('.arKB').click(); return [v - SAVE.d.coins, ARM.meta.classes.fuzis.armas.every((a) => ARM.eq(a) === 'labareda'), Math.round(ms), document.querySelectorAll('.arK').length]; });
    ok(k[0] === 8640 && k[1], 'kit cobra só as 9 que faltam com 20% (8640) e equipa a classe ' + k); console.log('abrir KITS:', k[2], 'ms'); await esp(400); await foto('kits');
    const td = await p.evaluate(() => { for (const a of ARM.pele.armas()) SAVE.d.wsk.push(ARM.item(a, 'cristal')); ARM.ui.kits = 0; ARM.ui.skin = 'cristal'; ARM.repinta(); const b = document.querySelector('.arTodas'), n = b.textContent, v = !b.classList.contains('hidden'); const r = b.getBoundingClientRect(), dentro = r.bottom <= innerHeight && r.right <= innerWidth && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b; return { n, v, dentro }; }); await foto('usar-em-todas');
    const t2 = await p.evaluate(() => { document.querySelector('.arTodas').click(); return ARM.pele.armas().filter((a) => ARM.eq(a) !== 'cristal'); });
    ok(td.v && td.dentro && /TODAS AS ARMAS/.test(td.n) && !t2.length, 'USAR EM TODAS AS ARMAS à vista e equipa as 40 ' + JSON.stringify(td) + t2);
    await p.evaluate(() => { SAVE.d.weq = {}; ARM.aplicar(); ARM.fechar(); });
  }
  if (faz('jogo')) {
    await p.addScriptTag({ path: path.join(ROOT, 'noir/testes/teste.js') }); await p.evaluate(() => TT.ini(0)); await esp(1500); await p.evaluate(() => { for (let i = 0; i < 6; i++) CINE.pula && CINE.pula(); S.spawnT = 999; S.player.hp = 1e6; }); await esp(2000);
    await p.evaluate(() => { for (const a of ARM.pele.armas()) for (const s of ARM.pele.lista) SAVE.d.wsk.push(ARM.item(a, s.id)); });
    for (const [a, s] of [['rifle', 'onca-pintada'], ['m249', 'labareda'], ['deus', 'cobra-coral'], ['spas', 'calcadao'], ['awp', 'letreiro'], ['rojao', 'lava']]) {
      await p.evaluate(([a, s]) => { S.zs.length = 0; S.buyPhase.t = 99; SAVE.d.weq[a] = s; ARM.aplicar(); giveWeapon(a, 'blue', 0); S.player.cur = S.player.ws.findIndex((x) => x && x.id === a); }, [a, s]); await esp(1500); await foto('mao-' + a + '-' + s);
      ok(await p.evaluate(([a, s]) => PINTURA.skinDe(S.player, a) === s && PINTURA.minha(a) !== PONTE.G.ARMA[a], [a, s]), 'na mão: ' + a + ' ' + s);
    }
    await p.close(); p = await abre('?noir=0');
    const v = await p.evaluate(() => { const r = []; for (const a of ARM.pele.armas()) for (const s of ['labareda', 'calcadao', 'letreiro']) { SAVE.d.wsk.push(ARM.item(a, s)); SAVE.d.weq[a] = s; ARM.aplicar(); const G = GUNS[a], c = ARM.corta(a + '.padrao'); if (G.skin !== s || !G.img || G.img === c || G.w !== c.width || !G.hd || G.hd === ARM.corta(a + '.padrao@2')) r.push(a + '.' + s); } return r; });
    ok(!v.length, 'desenho antigo (?noir=0) também pinta as 40 ' + v);
  }
  console.log(bad ? bad + ' falhas' : 'tudo ok'); await b.close(); process.exit(bad ? 1 : 0);
})();
