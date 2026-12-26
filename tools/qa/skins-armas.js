// QA das skins que servem em todas as armas: 20 paradas (v30.08) e 46 animadas (v30.09). Uso: node tools/qa/skins-armas.js <saida> [--celular] [--so=dados,armario,vivas,jogo]
// Confere que toda arma aceita as 66, que nenhuma fica igual a outra, kit por classe, compra, USAR EM TODAS e a arma na mão nos dois desenhos.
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
      const L = ARM.pele.lista.filter((s) => s.id !== 'presente'), A = ARM.pele.armas(), px = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data, falta = [], iguais = [], forma = [], K = ARM.meta.kits; // o presente de Natal não se vende: tools/qa/natal.js
      const dif = (a, b) => { let n = 0, t = 0; for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 40) { t++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; } return n / t; };
      let t = performance.now(), n = 0;
      for (const a of A) { const pd = px(PONTE.G.ARMA[a].q[0]), v = L.map((s) => { const c = PINTURA.vista(a, s.id); n++; return c && px(c); }); L.forEach((s, i) => { if (!ARM.skins(a).some((x) => x.id === s.id && x.preco === (s.v ? 300 : [300, 600, 150][x.r]) && !!x.z === (x.r === 2))) falta.push(a + '.' + s.id); if (!s.v) for (let k = 3; k < pd.length; k += 4) if (pd[k] > 40 !== v[i][k] > 40) { forma.push(a + '.' + s.id); break; } if (dif(pd, v[i]) < .3) iguais.push(a + '.' + s.id + '=padrao'); for (let j = 0; j < i; j++) if (s.id !== L[j].id + '-viva' && L[j].id !== s.id + '-viva' && dif(v[i], v[j]) < .3) iguais.push(a + '.' + s.id + '=' + L[j].id); }); }
      t = performance.now() - t;
      const ids = []; for (const a of A) for (const s of L) { const x = ARM.skins(a).find((x) => x.id === s.id); ids.push(ARM.item(a, s.id) + ' ' + x.preco + (x.z ? ' z' : ' c')); } for (const k in K) if (K[k].pele) ids.push(ARM.kitId(k) + (ARM.kitPreco(k).z ? ' z ' : ' c ') + ARM.kitPreco(k).armas.map((a) => ARM.item(a, ARM.kitSkin(k))).sort().join(','));
      return { L: L.length, V: L.filter((s) => s.v && s.r === 2).length, A: A.length, fora: Object.keys(PONTE.G.ARMA).filter((a) => !A.includes(a) && !WEAP[a].estudio), falta, iguais, forma, ids, kits: Object.keys(K).filter((k) => K[k].pele).length, ms: Math.round(t), n };
    });
    fs.writeFileSync(path.join(OUT, 'ids.txt'), d.ids.join('\n') + '\n');
    ok(d.L === 66 && d.V === 46 && d.A === 40 && !d.fora.length, `66 skins (46 animadas, todas lendárias) em ${d.A} armas, nenhuma arma de fora ${d.fora}`); ok(!d.falta.length, 'todas com preço da raridade ' + d.falta.slice(0, 5));
    ok(!d.forma.length, 'a skin parada não muda o contorno da arma ' + d.forma.slice(0, 5)); ok(!d.iguais.length, 'nenhuma igual ao padrão nem a outra skin ' + d.iguais.slice(0, 8)); ok(d.kits === 396, d.kits + ' kits'); console.log('pintar', d.n, 'miniaturas:', d.ms, 'ms (com a comparação)');
  }
  if (faz('armario')) {
    await p.evaluate(() => { const e = document.getElementById('qmEntry'); if (e) e.click(); try { TUT.on = 0; } catch (e) {} UI.show('title'); ARM.ui.cls = 'fuzis'; ARM.ui.arma = 'rifle'; ARM.abrir('title'); }); await esp(1500);
    const sel = (a, s, k) => p.evaluate(([a, s, k]) => { ARM.ui.cls = Object.keys(ARM.meta.classes).find((c) => ARM.meta.classes[c].armas.includes(a)); ARM.ui.arma = a; ARM.ui.skin = s; ARM.ui.kits = k || 0; ARM.repinta(); const o = document.querySelector('.arS.on'); if (o) o.scrollIntoView({ block: 'center' }); }, [a, s, k]);
    for (const [a, s] of [['rifle', 'labareda'], ['m4', 'letreiro'], ['dragunov', 'onca-pintada'], ['deus', 'galaxia'], ['deagle', 'calcadao']]) { await sel(a, s); await esp(500); await foto('armario-' + a + '-' + s); }
    // comum: moedas do jogo, um toque
    await sel('rifle', 'calcadao');
    const c = await p.evaluate(() => { const v = SAVE.d.coins; document.querySelector('.arGo').click(); return [v - SAVE.d.coins, ARM.eq('rifle'), document.querySelector('.arTodas').classList.contains('hidden')]; });
    ok(c[0] === 300 && c[1] === 'calcadao' && c[2], 'compra avulsa cobra 300 moedas, equipa e não oferece "todas" com uma só ' + c);
    const kit = (n) => p.evaluate((n) => { const t = performance.now(); ARM.ui.kits = 1; ARM.repinta(); const ms = performance.now() - t, K = [...document.querySelectorAll('.arK')].find((x) => x.textContent.includes(n)); K.scrollIntoView(); return { ms: Math.round(ms), t: K.querySelector('.arKB').textContent }; }, n);
    const bate = (n) => p.evaluate((n) => { const b = [...document.querySelectorAll('.arK')].find((x) => x.textContent.includes(n)).querySelector('.arKB'); b.click(); return b.textContent; }, n);
    const k0 = await kit('CALÇADÃO'), v0 = await p.evaluate(() => SAVE.d.coins); await bate('CALÇADÃO');
    const k = await p.evaluate((v) => [v - SAVE.d.coins, ARM.meta.classes.fuzis.armas.every((a) => ARM.eq(a) === 'calcadao')], v0);
    ok(k[0] === 2160 && k[1], 'kit de moedas cobra só as 9 que faltam com 20% (2160) e equipa a classe ' + k); console.log('abrir KITS:', k0.ms, 'ms');
    // lendária: Z-Coin, dois toques, servidor. Sem conta não vende
    await sel('rifle', 'labareda');
    const go = () => p.evaluate(() => { const b = document.querySelector('.arGo'); b.click(); return b.textContent; });
    await go(); ok(await p.evaluate(() => !ARM.tem('rifle', 'labareda')), 'sem conta, lendária não sai de graça nem por moedas');
    await p.evaluate(() => { window.PED = []; ECO.srvOn = () => true; ECO.refresh = () => Promise.resolve(); ECO.zcoin = 700; const o = NET.rpc.bind(NET); NET.rpc = (f, a) => f === 'buy_arm_z' ? (PED.push(a), window.NEGA ? Promise.reject(new Error(NEGA)) : new Promise((r) => setTimeout(() => r({ items: [], price: a.p_max, zcoin: ECO.zcoin - a.p_max }), 150))) : o(f, a); ARM.repinta(); }); await esp(200); await foto('lendaria-zcoin');
    const t1 = await go(); const n1 = await p.evaluate(() => PED.length); await sel('rifle', 'lava'); await sel('rifle', 'labareda'); await go(); ok(/CONFIRMAR 150 Z-COIN/.test(t1) && !n1 && await p.evaluate(() => !PED.length), 'primeiro toque só pede para confirmar, e trocar de skin recomeça: ' + t1);
    await foto('confirmar'); await go(); await go(); await esp(500);
    const z = await p.evaluate(() => [JSON.stringify(PED), ECO.zcoin, ARM.eq('rifle'), document.querySelector('.arZc b').textContent, SAVE.d.coins]); ok(z[0] === '[{"p_id":"wsk_rifle_labareda","p_max":150}]' && z[1] === 550 && z[2] === 'labareda' && z[3] === '550', 'segundo toque compra uma vez só no servidor e equipa ' + z);
    const kz = await kit('LABAREDA'); await esp(200); await foto('kits'); await bate('LABAREDA'); await bate('LABAREDA'); await esp(500);
    const z2 = await p.evaluate(() => [JSON.stringify(PED[1]), ECO.zcoin, ARM.meta.classes.fuzis.armas.every((a) => ARM.eq(a) === 'labareda')]); ok(/1350.*450 Z-Coin/.test(kz.t) && z2[0] === '{"p_id":"wkit_labareda-fuzis","p_max":450}' && z2[1] === 100 && z2[2], 'kit lendário: 9 que faltam por 450 ' + kz.t + z2);
    await p.evaluate(() => { ECO.zcoin = 700; window.NEGA = 'PRECO_MUDOU'; ARM.ui.kits = 0; }); await sel('rifle', 'lava'); await go(); await go(); await esp(300); ok(await p.evaluate(() => !ARM.tem('rifle', 'lava') && ECO.zcoin === 700 && !document.querySelector('.arGo').disabled), 'servidor negou: nada muda e o botão volta');
    await p.evaluate(() => { ECO.zcoin = 40; ARM.repinta(); }); await go(); await esp(1000); ok(await p.evaluate(() => !document.getElementById('mshop').classList.contains('hidden') && PED.length === 3), 'faltou Z-Coin: abre a loja de Z-Coin sem pedir compra'); await foto('faltou-zcoin');
    await p.evaluate(() => { UI.show('title'); ARM.abrir('title'); });
    const td = await p.evaluate(() => { for (const a of ARM.pele.armas()) SAVE.d.wsk.push(ARM.item(a, 'cristal')); ARM.ui.kits = 0; ARM.ui.skin = 'cristal'; ARM.repinta(); const b = document.querySelector('.arTodas'), n = b.textContent, v = !b.classList.contains('hidden'); const r = b.getBoundingClientRect(), dentro = r.bottom <= innerHeight && r.right <= innerWidth && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b; return { n, v, dentro }; }); await foto('usar-em-todas');
    const t2 = await p.evaluate(() => { document.querySelector('.arTodas').click(); return ARM.pele.armas().filter((a) => ARM.eq(a) !== 'cristal'); });
    ok(td.v && td.dentro && /TODAS AS ARMAS/.test(td.n) && !t2.length, 'USAR EM TODAS AS ARMAS à vista e equipa as 40 ' + JSON.stringify(td) + t2);
    await p.evaluate(() => { SAVE.d.weq = {}; ARM.aplicar(); ARM.fechar(); });
  }
  if (faz('vivas')) {
    await p.evaluate(() => { const e = document.getElementById('qmEntry'); if (e) e.click(); try { TUT.on = 0; } catch (e) {} UI.show('title'); ECO.srvOn = () => true; ECO.zcoin = 700; ARM.ui.cls = 'fuzis'; ARM.ui.arma = 'rifle'; ARM.ui.kits = 0; ARM.ui.skin = 'padrao'; ARM.abrir('title'); }); await esp(800);
    const a = await p.evaluate(() => { document.querySelector('.arSegV').click(); const f = document.querySelector('.arSkins').getBoundingClientRect(); return { n: document.querySelectorAll('.arS').length, fora: [...document.querySelectorAll('.arSeg')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.right > f.right + 1 || b.scrollWidth > b.clientWidth + 1); }).map((b) => b.textContent) }; });
    ok(a.n === 46 && !a.fora.length, 'aba ANIMADAS mostra as 46 e as quatro abas cabem ' + JSON.stringify(a));
    await p.evaluate(() => { const o = [...document.querySelectorAll('.arS')].find((x) => /DRAGÃO DE ESTIMAÇÃO/i.test(x.textContent)); o.click(); }); await esp(400); await foto('animadas');
    const go = await p.evaluate(() => [ARM.ui.skin, document.querySelector('.arGo').textContent]); ok(go[0] === 'dragao' && /300/.test(go[1]), 'animada custa 300 Z-Coin ' + go);
    // v30.12: no palco a animada aparece pelo menos do tamanho da arma parada (a folga em volta não encolhe mais), sem sair da coluna. Pipa e planta em arma curta são altas: aí quem manda é a altura, que tem que estar cheia
    const tam = await p.evaluate(() => { const o = [], ve = (a, s) => { ARM.ui.cls = Object.keys(ARM.meta.classes).find((c) => ARM.meta.classes[c].armas.includes(a)); ARM.ui.arma = a; ARM.ui.skin = s; ARM.repinta(); const c = document.querySelector('.arGun'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let y0 = 1e9, y1 = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) { const y = (i >> 2) / c.width | 0; y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); } const e = c.getBoundingClientRect().width / c.width; return [e, PONTE.G.ARMA[a].w, (y1 - y0) * e]; }; const L = document.querySelector('.arShow').getBoundingClientRect(); for (const a of ['pistol', 'uzi', 'spas', 'rifle', 'awp', 'm249', 'deus']) for (const s of ['to-de-olho', 'dragao', 'planta-carnivora', 'pipa-voadora', 'labareda-viva']) { const v = ve(a, s), n = v[0] * v[1]; if (n < L.width * .3 && n < 150 && v[2] < L.height * .75) o.push(a + '.' + s + ':' + Math.round(n) + 'x' + Math.round(v[2])); } ve('rifle', 'dragao'); return [o, Math.round(L.width), Math.round(L.height)]; });
    ok(!tam[0].length, 'animada grande no palco ' + JSON.stringify(tam));
    // o palco se mexe: quadros diferentes ao longo da volta, e nada pisca mais de 3 vezes por segundo no desenho inteiro
    const mx = await p.evaluate(async () => { const o = [], A = PONTE.G.ARMA.m249; for (const s of ARM.pele.lista.filter((s) => s.v)) { const v = new Set(); for (let k = 0; k < 12; k++) { const c = ARM.pele.peca(A.q[0], A.q[0], s.id, k / 12, 0, 1), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7 + d[i + 3]) | 0; v.add(h); } if (v.size < 4) o.push(s.id + ':' + v.size); } return o; });
    ok(!mx.length, 'as 46 se mexem ' + mx);
    const kz = await p.evaluate(() => { document.querySelector('.arSeg[data-k="1"]').click(); const K = [...document.querySelectorAll('.arK')].find((x) => /AQUÁRIO/i.test(x.textContent)); K.scrollIntoView(); return K.textContent; }); await esp(500); await foto('kits-animadas'); ok(/3000/.test(kz) && /900/.test(kz), 'kit animado: 900 Z-Coin pela classe ' + kz);
    await p.evaluate(() => ARM.fechar());
  }
  if (faz('jogo')) {
    await p.addScriptTag({ path: path.join(ROOT, 'noir/testes/teste.js') }); await p.evaluate(() => TT.ini(0)); await esp(1500); await p.evaluate(() => { for (let i = 0; i < 6; i++) CINE.pula && CINE.pula(); S.spawnT = 999; S.player.hp = 1e6; }); await esp(2000);
    await p.evaluate(() => { for (const a of ARM.pele.armas()) for (const s of ARM.pele.lista) SAVE.d.wsk.push(ARM.item(a, s.id)); });
    for (const [a, s] of [['rifle', 'onca-pintada'], ['m249', 'labareda'], ['deus', 'cobra-coral'], ['spas', 'calcadao'], ['awp', 'letreiro'], ['rojao', 'lava']]) {
      await p.evaluate(([a, s]) => { S.zs.length = 0; S.buyPhase.t = 99; SAVE.d.weq[a] = s; ARM.aplicar(); giveWeapon(a, 'blue', 0); S.player.cur = S.player.ws.findIndex((x) => x && x.id === a); }, [a, s]); await esp(1500); await foto('mao-' + a + '-' + s);
      ok(await p.evaluate(([a, s]) => PINTURA.skinDe(S.player, a) === s && PINTURA.minha(a) !== PONTE.G.ARMA[a], [a, s]), 'na mão: ' + a + ' ' + s);
    }
    for (const [a, s] of [['rifle', 'to-de-olho'], ['m249', 'dragao'], ['spas', 'aquario'], ['deus', 'planta-carnivora'], ['deagle', 'portal']]) {
      await p.evaluate(([a, s]) => { S.zs.length = 0; S.buyPhase.t = 99; SAVE.d.weq[a] = s; ARM.aplicar(); giveWeapon(a, 'blue', 0); S.player.cur = S.player.ws.findIndex((x) => x && x.id === a); }, [a, s]); await esp(1500); await foto('viva-' + a + '-' + s);
      const n = await p.evaluate(async () => { const B = PONTE.G.B, o = B.sobeDado; let k = 0; B.sobeDado = (...x) => { k++; return o(...x); }; await new Promise((r) => setTimeout(r, 2500)); B.sobeDado = o; return [k, PONTE.erro]; }); ok(n[0] > 2 && !n[1], 'animada se mexe na mão: ' + a + ' ' + s + ' (' + n[0] + ' trocas em 2,5 s)');
    }
    // v30.12: na mão ela cresce, mas a bala sai do mesmo ponto da arma sem skin
    const mz = await p.evaluate(async () => { const r = []; for (const a of ['pistol', 'rifle', 'm249']) { const m = []; for (const s of ['padrao', 'dragao']) { SAVE.d.weq[a] = s; ARM.aplicar(); giveWeapon(a, 'blue', 0); S.player.cur = S.player.ws.findIndex((x) => x && x.id === a); await new Promise((r) => setTimeout(r, 700)); const g = gunPoints(S.player); m.push([Math.hypot(g.muz[0] - g.hand[0], g.muz[1] - g.hand[1]), Math.hypot(...(g.sobra || [0, 0]))]); } r.push([a, ...m.flat().map((v) => +v.toFixed(1))]); } return r; });
    ok(mz.every((m) => Math.abs(m[1] - m[3]) < .3 && m[2] < .1 && m[4] > 1), 'maior na mão, com a bala saindo do mesmo lugar ' + JSON.stringify(mz));
    // trocar de animada muitas vezes na mesma partida não enche o atlas (com um lugar por arma ele enchia na 34ª e a arma sumia da mão)
    const enche = await p.evaluate(async () => { let cheio = 0; const e = console.error; console.error = (...a) => { if (/atlas cheio/.test(a[0])) cheio++; e(...a); }; const A = ARM.pele.armas(), L = ARM.pele.lista.filter((s) => s.v), B = PONTE.G.B, y = () => B.reserva(1, 1)[1]; let y40 = 0; for (let i = 0; i < 80; i++) { S.zs.length = 0; S.buyPhase.t = 99; const a = A[i % A.length]; SAVE.d.weq[a] = L[i * 7 % L.length].id; ARM.aplicar(); giveWeapon(a, 'blue', 0); S.player.cur = S.player.ws.findIndex((x) => x && x.id === a); await new Promise((r) => setTimeout(r, 200)); if (i === 39) y40 = y(); } console.error = e; return [cheio, y40, y(), B.ctx.canvas.height]; });
    ok(!enche[0] && enche[2] < enche[3] - 700, '80 trocas de animada na mesma partida cabem no atlas ' + enche);
    await p.close(); p = await abre('?noir=0');
    const v = await p.evaluate(() => { const r = []; for (const a of ARM.pele.armas()) for (const s of ['labareda', 'calcadao', 'letreiro', 'dragao', 'aquario']) { SAVE.d.wsk.push(ARM.item(a, s)); SAVE.d.weq[a] = s; ARM.aplicar(); const G = GUNS[a], c = ARM.corta(a + '.padrao'); if (G.skin !== s || !G.img || G.img === c || G.w !== c.width || !G.hd || G.hd === ARM.corta(a + '.padrao@2')) r.push(a + '.' + s); } return r; });
    ok(!v.length, 'desenho antigo (?noir=0) também pinta as 40 ' + v);
  }
  console.log(bad ? bad + ' falhas' : 'tudo ok'); await b.close(); process.exit(bad ? 1 : 0);
})();
