// QA da v30.14: MEU PERSONAGEM só com o corpo, roupa no VESTIÁRIO e na LOJA, e a prévia da loja por área.
// node tools/qa/roupa-vestiario.js <saida> [--celular] [--pequeno]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), SAI = process.argv[2], PEQ = process.argv.includes('--pequeno'), CEL = PEQ || process.argv.includes('--celular'), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
const LOOK0 = { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, EQ0 = { head: 'bone_vermelho', chest: 'camiseta_preta', legs: 'jeans_escuro', feet: 'sapato_preto', acc1: null, acc2: null, acc3: null, acc4: null };
// quem jogava antes: corpo montado em MEU PERSONAGEM e roupa grátis que não é da conta
const ANTIGO = { rosto: 'moca', pele: '#5a3420', olho: '#2a6a3a', corpo: 'forte', cabelo: 'c-black', corCabelo: '#c0242c', barba: '', camiseta: 'nv-labareda', chapeu: 'nv-bobo', luva: 'couro' };
let ruim = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + m); if (!c) ruim++; };
(async () => {
  fs.mkdirSync(SAI, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: PEQ ? { width: 667, height: 375 } : CEL ? { width: 844, height: 390 } : { width: 1280, height: 720 }, hasTouch: CEL, isMobile: CEL });
  await ctx.addInitScript(([look, eq]) => { try {
    localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); navigator.serviceWorker.register = () => Promise.reject();
    if (localStorage.getItem('qz_save')) return;
    localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 9000, look, inv: ['bone_vermelho'], eq }));
  } catch (e) {} }, [LOOK0, EQ0]);
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.hostname === 'localhost') { let q = decodeURIComponent(u.pathname); if (q === '/') q = '/index.html'; const f = path.join(ROOT, q); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); }
    return u.pathname.includes('/profiles') ? J([{ id: 'u1', name: 'TESTE', show_photo: false }]) : u.pathname.includes('/rpc/') ? J(null) : u.pathname.includes('/auth/') ? J({}) : J([]);
  });
  const p = await ctx.newPage(), esp = (ms) => p.waitForTimeout(ms), foto = (n) => p.screenshot({ path: path.join(SAI, (PEQ ? 'pequeno-' : CEL ? 'celular-' : 'pc-') + n + '.png') }), erros = [];
  p.setDefaultTimeout(60000); p.on('pageerror', (e) => { if (!/reading 'items'/.test(e.message)) erros.push(e.message); }); /* o 'items' é da resposta vazia do servidor falso e já existe na main */
  await p.goto('http://localhost/', { waitUntil: 'load' }); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro) && MANEQUIM.lig()); await esp(2500);
  await p.evaluate(() => { const e = document.getElementById('qmEntry'); if (e) e.click(); try { acctHome(); } catch (e) {} UI.show('title'); }); await esp(1000); await foto('menu');

  // o servidor falso zera a conta: as peças entram aqui, e o aparelho fica como era antes da v30.14 (marca sem o "2")
  await p.evaluate((ant) => { const d = SAVE.d, I = LOOK.ITEMS, m = ['chest', 'legs', 'feet', 'head'].flatMap((s) => Object.keys(I).filter((k) => I[k].slot === s && I[k].price > 0).slice(0, 4)); ECO.items = m; d.inv.push(...m); d.coins = 9000; ATELIE.AP = ATELIE.limpa(ant); ATELIE.usa = true; localStorage.setItem('noirRoupaConta', JSON.stringify([d.look, d.eq, d.tint])); ROUPEIRO.confere(); }, ANTIGO);
  const a0 = await p.evaluate(() => ({ ap: ATELIE.AP, usa: ATELIE.usa, conta: ROUPEIRO.converte(SAVE.d.look, SAVE.d.eq, SAVE.d.tint) })), CORPO = ['rosto', 'pele', 'olho', 'corpo', 'cabelo', 'corCabelo', 'barba'];
  ok(CORPO.every((k) => a0.ap[k] === ANTIGO[k]), 'quem já jogava mantém o corpo montado ' + JSON.stringify(CORPO.map((k) => a0.ap[k])));
  ok(['camiseta', 'chapeu', 'calca', 'pe', 'luva'].every((k) => (a0.ap[k] || '') === (a0.conta[k] || '')), 'e a roupa passa a ser a da conta ' + JSON.stringify([a0.ap.camiseta, a0.ap.chapeu, a0.ap.luva]));

  await p.evaluate(() => { SAVE.d.eq.chest = SAVE.d.inv.find((k) => LOOK.ITEMS[k].slot === 'chest' && k !== SAVE.d.eq.chest); }); await esp(2000);
  const a1 = await p.evaluate(() => ATELIE.AP); ok(CORPO.every((k) => a1[k] === ANTIGO[k]) && JSON.stringify(a1) !== JSON.stringify(a0.ap), 'trocar de roupa não muda o corpo');

  await p.evaluate(() => PROVADOR.abre()); await esp(1200);
  const abas = await p.evaluate(() => [...document.querySelectorAll('#qzPr .abas button')].map((q) => q.textContent)); ok(abas.join() === 'Rosto,Corpo e tatuagem,Cabelo,Barba', 'MEU PERSONAGEM só tem ' + abas.join(', ')); await foto('personagem-rosto');
  for (const k of ['corpo', 'cabelo', 'barba']) { await p.evaluate((k) => PROVADOR.aba(k), k); await esp(700); await foto('personagem-' + k); }
  const r1 = await p.evaluate(() => { const c = () => JSON.parse(JSON.stringify(ATELIE.AP)), a = c(), roupa = (q) => JSON.stringify([q.camiseta, q.blusa, q.calca, q.pe, q.chapeu]); PROVADOR.aba('corpo'); const it = [...document.querySelectorAll('#qzPr .gr .it')].find((q) => !q.classList.contains('sel')); it.click(); const m = c(), s = [...document.querySelectorAll('#qzPr button')].find((q) => q.textContent === 'Sortear'); s.click(); return { mudou: m.corpo !== a.corpo, roupa: roupa(a) === roupa(m) && roupa(a) === roupa(c()) }; });
  ok(r1.mudou && r1.roupa, 'mudar o corpo e sortear não mexem na roupa'); await p.evaluate(() => [...document.querySelectorAll('#qzPr button')].find((q) => q.textContent === 'Ver com a roupa').click()); await esp(500); await foto('personagem-com-roupa');
  await p.evaluate(() => { PROVADOR.aba('corpo'); document.querySelector('#qzPr .pin').click(); }); await esp(900); await foto('personagem-desenho'); ok(await p.evaluate(() => !!document.querySelector('#qzPr .qzOf')), 'desenhar na pele abre'); await p.keyboard.press('Escape'); await esp(200);

  const corpo = await p.evaluate(() => { PROVADOR.fecha(); $('bChar').click(); return ATELIE.AP.corpo; }); await esp(2200); await foto('vestiario');
  await p.evaluate(() => [...document.querySelectorAll('#vstScr .vsSlot')].find((q) => q.querySelector('.lb').textContent === 'TRONCO').click()); await esp(900); await foto('vestiario-tronco');
  ok(await p.evaluate(() => { const l = [...document.querySelectorAll('#vstScr .vsItem')]; return l.length > 0 && !l.some((q) => q.classList.contains('lock')); }), 'o vestiário lista só o que a pessoa tem');
  await p.evaluate(() => [...document.querySelectorAll('#vstScr .vsItem')].find((q) => !q.classList.contains('on')).click()); await p.evaluate(() => document.querySelector('#vstScr [data-t="corpo"]').click()); await esp(700);
  ok(await p.evaluate(() => PROVADOR.on && VST.ui.on && document.elementFromPoint(innerWidth - 60, innerHeight / 2).closest('#qzPr') !== null), 'ROSTO E CORPO abre MEU PERSONAGEM por cima do vestiário'); await p.keyboard.press('Escape'); await esp(300);
  ok(await p.evaluate(() => !PROVADOR.on && !!VST.ui.on), 'fechar volta para o vestiário');
  await p.evaluate(() => document.querySelector('#vstScr [data-t="loja"]').click()); await esp(900);
  ok(await p.evaluate((c) => !$('mshop').classList.contains('hidden') && !VST.ui.on && ATELIE.AP.corpo === c, corpo), 'LOJA abre pelo vestiário, com a roupa guardada e o mesmo corpo');

  // cada peça chega perto do lugar dela
  const alvo = async (n) => { await esp(1600); await foto('loja-' + n); return p.evaluate(() => ({ z: $('msPrev')._z.map(Math.round), w: $('msPrev').clientWidth, h: $('msPrev').clientHeight, roda: document.documentElement.scrollWidth > innerWidth })); }, sub = (t) => p.evaluate((t) => [...document.querySelectorAll('.msSub button')].find((q) => q.textContent === t).click(), t);
  const v = {}; for (const [t, n] of [['CABEÇA', 'cabeca'], ['PEITO', 'peito'], ['PERNAS', 'pernas'], ['PÉS', 'pes'], ['KITS', 'kits']]) { await sub(t); if (n !== 'kits') await p.evaluate(() => { const l = document.querySelectorAll('#msGrid .lkShopItem'); (l[3] || l[0]).click(); }); v[n] = await alvo(n); }
  ok(v.cabeca.z[1] < 50 && v.peito.z[1] > 60 && v.peito.z[1] < 90 && v.pernas.z[1] > 110 && v.pes.z[1] > 145 && v.kits.z[3] >= 150, 'a prévia vai para a área da aba ' + JSON.stringify(v));
  await sub('ACESSÓRIOS'); const ac = await p.evaluate(() => { const r = {}; for (const c of document.querySelectorAll('#msGrid .lkShopItem')) { const k = Object.keys(LOOK.ITEMS).find((q) => LOOK.ITEMS[q].name === c.querySelector('.n').textContent), s = LOOK.RSLOT(LOOK.ITEMS[k]); r[s] = r[s] || (c.id = 'qa-' + s); } return r; });
  for (const s in ac) { await p.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); if (!e.classList.contains('try')) e.click(); }, ac[s]); const q = await alvo('acessorio-' + s); console.log('     ', s, JSON.stringify(q.z)); }
  ok(ac.face && ac.back, 'acessórios de rosto e de costas à venda ' + Object.keys(ac));
  await p.evaluate(() => [...document.querySelectorAll('.tryOff')].find((q) => q.textContent === 'CORPO INTEIRO').click()); const li = await alvo('corpo-inteiro'); ok(li.z[3] >= 150, 'CORPO INTEIRO afasta');
  ok(li.w >= (PEQ ? 120 : CEL ? 160 : 260) && li.h >= (CEL ? 150 : 250) && !li.roda, 'provador grande: ' + li.w + 'x' + li.h);
  ok(!erros.length, 'sem erro de página ' + erros.join(' | ')); await b.close(); console.log(ruim ? ruim + ' falha(s)' : 'tudo ok'); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
