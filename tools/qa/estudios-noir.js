// QA dos dois estúdios no jogo novo (v30.03): roupa/acessório e armas. Uso: node tools/qa/estudios-noir.js <saida> [--celular] [--so=roupa,armas,jogo]
// Servidor falso: admin ligado, studio_save e arm_studio_save devolvem o que receberam. Nada sai para o Supabase.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), OUT = args.find((a) => !a.startsWith('--')) || 'out', CEL = args.includes('--celular'), so = (args.find((a) => a.startsWith('--so=')) || '').slice(5).split(',').filter(Boolean);
const ROOT = path.join(__dirname, '../..'), faz = (k) => !so.length || so.includes(k), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css', '.woff2': 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok     ' : 'FALHOU ') + m); if (!c) bad++; };
// uma peça do estúdio antigo e uma skin de arma antiga, para conferir que continuam valendo
const VELHA = { id: 'st_velha', slot: 'hat', name: 'BONÉ VELHO', rar: 1, origin: 'moedas', price: 100, status: 'publicado', c: ['#c0262a', '#6a1418', '#e85a4a', '#f2c230'], px: { w: 28, h: 28, rows: Array.from({ length: 28 }, (_, y) => y > 4 && y < 12 ? '......' + 'hHlhd'.repeat(3) + '.......' : '.'.repeat(28)) } };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: CEL ? { width: 844, height: 390 } : { width: 1440, height: 810 }, hasTouch: CEL, isMobile: CEL, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); if (!localStorage.getItem('qz_save')) localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 900, look: { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, eq: {} })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  const envios = [], LOJA = [['st_velha', 'head'], ['st_teste_chapeu', 'head'], ['st_teste_blusa', 'chest'], ['st_teste_calca', 'legs'], ['st_teste_pe', 'feet'], ['st_mochila_teste', 'acc']].map(([id, slot], i) => ({ id, slot, price: 300, sale: true, day: i < 5, pin: null }));
  const erros = new Set(), rpc = [], cat = [VELHA], skins = [];
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === 'localhost') { let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); return r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }); }
    const J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) }), fn = (u.pathname.match(/\/rpc\/(\w+)/) || [])[1];
    if (u.pathname.includes('/profiles')) return J([{ id: 'u1', name: 'TESTE', show_photo: false }]);
    if (fn) {
      let c = {}; try { c = JSON.parse(r.request().postData() || '{}'); } catch (e) {} rpc.push([fn, c]);
      if (fn === 'studio_is_admin') return J(true); if (fn === 'studio_list' || fn === 'studio_catalog') return J(cat); if (fn === 'arm_studio_list' || fn === 'arm_catalog') return J(skins); if (/^arm_weapon_(list|catalog)$/.test(fn)) return J([]);
      if (fn === 'shop_today') return J({ active: true, per_type: 10, day: '2026-12-25', items: [] });
      if (/^shop_admin_/.test(fn)) return J({ cfg: { active: true, per_type: 10 }, today: '2026-12-25', items: LOJA });
      if (fn === 'studio_save' || fn === 'arm_studio_save') envios.push([fn, c.p]);
      if (fn === 'studio_save') { const o = JSON.parse(JSON.stringify(c.p)); const i = cat.findIndex((q) => q.id === o.id); if (i >= 0) cat[i] = o; else cat.push(o); return J(o); }
      if (fn === 'arm_studio_save') { const q = c.p, o = { id: 'wsk_' + q.arma + '_e-' + q.slug, arma: q.arma, skin: 'e-' + q.slug, n: q.n, r: q.r, preco: q.preco, status: q.status, receita: q.receita }; skins.push(o); return J(o); }
      return J(null);
    }
    if (u.pathname.includes('/auth/')) return J({}); return J([]);
  });
  const p = await ctx.newPage(); p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => erros.add(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', (m) => { if (/error|warning/.test(m.type()) && !/GL Driver|Failed to load|WebGL|AudioContext|willReadFrequently/.test(m.text())) erros.add(m.type() + ': ' + m.text().slice(0, 240)); });
  const suf = CEL ? '-cel' : '', foto = (n) => p.screenshot({ path: path.join(OUT, n + suf + '.png') }), esp = (ms) => p.waitForTimeout(ms), E = (f, a) => p.evaluate(f, a);
  await p.goto('http://localhost/', { waitUntil: 'load' }); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro)); await p.waitForFunction(() => ATELIE.cx() && ARM.ok); await esp(3500);
  await E(() => { SAVE.push = () => {}; const e = document.getElementById('qmEntry'); if (e) e.click(); UI.show('title'); }); await esp(1200);
  ok(await E(() => !!ATELIE.N.chapeu['st-velha'] && !Object.keys(ATELIE.N.chapeu).includes('st-velha')), 'peça do estúdio antigo entrou no personagem novo e não aparece na lista grátis');

  if (faz('roupa')) {
    await E(() => STUDIO.open()); await p.waitForFunction(() => ESTROUPA.st.on); await esp(1200); await foto('01-roupa-abre');
    ok(await E(() => ESTROUPA.st.lista.length === 1), 'a lista da conta abre a peça antiga');
    const cv = await p.$('#esRou .aeCv'), bx = await cv.boundingBox(); await p.mouse.move(bx.x + bx.width * .3, bx.y + bx.height * .4); await p.mouse.down(); await p.mouse.move(bx.x + bx.width * .6, bx.y + bx.height * .4, { steps: 6 }); await p.mouse.up();
    ok(await E(() => ESTROUPA.st.undo.length === 1), 'o lápis risca'); await p.keyboard.press('Control+z'); ok(await E(() => ESTROUPA.st.undo.length === 0 && ESTROUPA.st.redo.length === 1), 'desfazer volta');
    // cada lugar: abre a base, sombreia, publica e confere no personagem
    for (const [l, id] of [['chapeu', 'h-bone'], ['oculos', 'o-escuro'], ['mascara', 'm-pano'], ['ouvido', 'f-grande'], ['camiseta', 'lisa'], ['blusa', 'moletom'], ['calca', 'lisa'], ['pe', 'tenis']]) {
      const r = await E(async ([l, id]) => { const P = ESTROUPA.deAtelie(l, id); P.nome = 'Teste ' + l; ESTROUPA.carrega(P); ESTROUPA.volume(0); ESTROUPA.padrao('x'); await new Promise((r) => setTimeout(r, 400)); const o = await ESTROUPA.envia('publicado'); await new Promise((r) => setTimeout(r, 400)); const it = o && LOOK.ITEMS[o.id], ap = it && ESTROUPA.vestido(o.id), vem = it && ATELIE.quadro(ap, 'para', 0).data, sem = ATELIE.quadro({ ...ap, [l]: l === 'pe' ? 'descalco' : /camiseta|blusa|calca/.test(l) ? 'sem' : '' }, 'para', 0).data; let n = 0; if (vem) for (let i = 0; i < vem.length; i += 4) if (vem[i] !== sem[i] || vem[i + 1] !== sem[i + 1]) n++; return { ok: !!o, n, t: o && JSON.stringify(o.px).length, lp: ATELIE.limpa(ap)[l], m: document.querySelector('#esRou .aeMsg').textContent }; }, [l, id]);
      ok(r.ok && r.n > 20 && /^st-/.test(r.lp), 'peça de ' + l + ' publicada e vestida: ' + JSON.stringify(r));
    }
    await E(() => { ESTROUPA.carrega(ESTROUPA.deAtelie('blusa', 'moletom')); }); await esp(900); await foto('02-roupa-blusa');
    await E(() => { ESTROUPA.escreve('RJ'); }); await esp(500); ok(await E(() => !!ESTROUPA.st.solto), 'escrever na peça deixa o texto solto para arrastar'); await p.keyboard.press('Enter');
    const ac = await E(async () => { const id = Object.keys(LOOK.ITEMS).find((k) => /mochila/i.test(LOOK.ITEMS[k].name)) || Object.keys(LOOK.ITEMS).find((k) => LOOK.ITEMS[k].spot === 'back' && ADERECOS.tem(LOOK.ITEMS[k].kind)); const P = ESTROUPA.deAdereco(id); P.nome = 'Mochila teste'; P.ped.f0.fis = 'bolsa'; P.ped.f0.fx = 50; P.ped.f0.fy = 40; ESTROUPA.carrega(P); await new Promise((r) => setTimeout(r, 500)); const o = await ESTROUPA.envia('publicado'); const L = ROUPEIRO.pedacos({ ac: [o.id] }); return { id: o.id, n: L.length, fis: L[0] && L[0].fis, fx: L[0] && L[0].fx, atras: L[0] && L[0].atras }; });
    ok(ac.n > 0 && ac.fis === 'bolsa' && ac.fx > -60, 'acessório das costas com balanço: ' + JSON.stringify(ac)); await esp(900); await foto('03-roupa-costas');
    await E(() => ESTROUPA.janNovo()); await esp(500); await foto('04-roupa-novo'); await E(() => ESTROUPA.janBase('chapeu')); await esp(700); await foto('05-roupa-base'); await p.keyboard.press('Escape');
    if (CEL) { for (const [a, n] of [['meus', '06-roupa-abrir'], ['sai', '07-roupa-publicar']]) { await p.click('#esRou .aeAbas [data-a=' + a + ']'); await esp(700); await foto(n); } }
    const volta = await E(() => { const P = ESTROUPA.st.P, a = JSON.stringify(ESTROUPA.arte()); ESTROUPA.carrega(ESTROUPA.desempacota(JSON.parse(JSON.stringify(ESTROUPA.empacota(P))))); return a === JSON.stringify(ESTROUPA.arte()); }); ok(volta, 'arquivo baixado abre igual');
    await E(() => { document.querySelector('#esRou .esLoja').click(); }); await esp(900); ok(await E(() => !document.getElementById('stuShop').classList.contains('hidden')), 'LOJA DO DIA abre'); await foto('08-loja-do-dia'); await E(() => STUDIO.close());
  }
  if (faz('armas')) {
    await E(() => ARM.estudio('rifle')); await p.waitForFunction(() => AEST.st.on); await esp(1500); await foto('10-armas');
    const a = await E(() => { const o = PONTE.G.ARMA.rifle, q = AEST.arteDoJogo('rifle'); return { w: q.w, h: q.h, W: o.w, H: o.h, noir: q.noir, n: q.pal.length }; }); ok(a.noir && a.w === a.W && a.h === a.H, 'o estúdio abre o desenho noir ' + JSON.stringify(a));
    // skin exata: pinta tudo de uma cor e desenha para fora da arma
    const s = await E(async () => { const A = AEST.arteDoJogo('rifle'), P = AEST.deArte(A, { nome: 'QA EXATA', modo: 'skin' }); P.skin = { alvo: 'rifle', n: 'QA EXATA', r: 2, preco: 1200, slug: 'qa-exata', id: null, status: 'rascunho' }; const px = P.cam[0].q[0]; for (let i = 0; i < px.length; i++) if (px[i]) px[i] = 0x1000000 | (i % 3 ? 0x20c060 : 0x104020); for (let x = P.pega[0]; x < P.pega[0] + 9; x++) px[(P.pega[1] - 11) * P.w + x] = 0x1ff00ff; AEST.carrega(P); const ar = AEST.arte(); await AEST.envia('publicado'); await new Promise((r) => setTimeout(r, 1500)); const v = PINTURA.pintada('rifle', 'e-qa-exata'), c = v.q[0], d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, f = ARM.NOVA.figuras(ar).um, e = f.getContext('2d').getImageData(0, 0, f.width, f.height).data; let n = 0, m = 0, rosa = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { n++; if (d[i] === 255 && d[i + 2] === 255) rosa++; } for (let i = 0; i < e.length; i += 4) if (e[i + 3]) m++; return { n, m, rosa, mov: !!v.movel, w: v.w, h: v.h, msg: document.querySelector('#arEst .aeMsg').textContent }; });
    ok(s.n === s.m && s.rosa === 9 && s.mov, 'skin sai ponto por ponto como foi desenhada ' + JSON.stringify(s)); await esp(700); await foto('11-armas-skin');
    const an = await E(async () => { const P = AEST.deArte(AEST.arteDoJogo('rifle'), { nome: 'QA ANIMADA', modo: 'skin' }); P.skin = { alvo: 'rifle', n: 'QA ANIMADA', r: 2, preco: 1200, slug: 'qa-anim', id: null, status: 'rascunho' }; AEST.carrega(P); AEST.pronta('cores'); await new Promise((r) => setTimeout(r, 300)); await AEST.envia('publicado'); await new Promise((r) => setTimeout(r, 1500)); const s = new Set(); for (let f = 0; f < 8; f++) s.add(PINTURA.pintada('rifle', 'e-qa-anim', f).q[0].toDataURL()); return { quadros: s.size, vista: !!PINTURA.vista('rifle', 'e-qa-anim').__an }; }); ok(an.quadros === 8 && an.vista, 'skin animada tem um desenho por quadro ' + JSON.stringify(an)); await foto('12-armas-animada');
    ok(await E(() => { const q = AEST.arteBranca('facao'), G = PONTE.G.BRANCA.facao; return q.w === G.w; }), 'facão abre no desenho noir'); await E(() => { AEST.carrega(AEST.deArte(AEST.arteBranca('facao'), { modo: 'arma', nome: 'FACAO', arma: Object.assign({ nome: 'FACAO', id: '', srv: 0, loja: 1, geladeira: 0, status: 'rascunho' }, ARM.NOVA.fichaDe('facao')) })); }); await esp(900); await foto('13-armas-branca');
    let ruim = await E(() => { const r = []; for (const id in PONTE.G.ARMA) { try { const a = AEST.arteDoJogo(id); if (!a || !a.noir) r.push(id); } catch (e) { r.push(id + ' ' + e.message); } } return r; }); ok(!ruim.length, 'todas as armas do jogo abrem no estúdio ' + ruim); await E(() => AEST.fecha());
  }
  if (faz('jogo')) {
    await E(() => STUDIO.open()); await p.waitForFunction(() => ESTROUPA.st.on); await E(() => { const P = ESTROUPA.deAtelie('camiseta', 'lisa'); P.nome = 'QA JOGO'; ESTROUPA.carrega(P); ESTROUPA.st.cor = 0x1ff40c0; ESTROUPA.padrao('h'); ESTROUPA.testa(); }); await p.waitForFunction(() => S.mode === 'play', null, { timeout: 90000 }); await esp(4000); await foto('20-teste-roupa');
    const cor = await E(async () => { const c = PONTE.cv || [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0]; return { mapa: M().id, noir: PONTE.nativa(), camp: HIST.camp(), on: MAPA_ON }; }); ok(cor.mapa === 'adega' && cor.noir && !cor.camp && cor.on, 'a partida de teste é na Adega, no desenho novo ' + JSON.stringify(cor));
    ok(await E(() => ATELIE.AP.camiseta === 'st-teste' && ATELIE.vale()), 'TESTAR NO JOGO abre a partida vestindo a peça');
    await p.evaluate(() => { const B = [...document.querySelectorAll('button')].find((b) => /EDITOR/.test(b.textContent) && b.offsetParent); B.click(); }); await p.waitForFunction(() => ESTROUPA.st.on); await esp(800);
    ok(await E(() => ATELIE.AP.camiseta !== 'st-teste' && !LOOK.ITEMS.st_teste && S.mode !== 'play'), 'EDITOR volta para o estúdio e devolve a roupa do jogador'); await foto('21-volta');
    await E(() => { ESTROUPA.fecha(); ARM.estudio('rifle'); }); await p.waitForFunction(() => AEST.st.on && !ESTROUPA.st.on); await E(() => { const P = AEST.deArte(AEST.arteDoJogo('rifle'), { nome: 'QA TESTE', modo: 'skin' }); P.skin = { alvo: 'rifle', n: 'QA TESTE', r: 2, preco: 1200, slug: 'qa-t', id: null, status: 'rascunho' }; const px = P.cam[0].q[0]; for (let i = 0; i < px.length; i++) if (px[i]) px[i] = 0x100ff80; AEST.carrega(P); [...document.querySelectorAll('#arEst button')].find((b) => /TESTAR NO JOGO/.test(b.textContent)).click(); }); await p.waitForFunction(() => S.mode === 'play'); await esp(3500); ok(await E(() => { const c = PINTURA.pintada('rifle', 'e-aeteste').q[0], d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] === 0 && d[i + 1] === 255 && d[i + 2] === 128) n++; return M().id === 'adega' && SAVE.d.weq.rifle === 'e-aeteste' && JSON.stringify(S.player).includes('"rifle"') && n > 100; }), 'TESTAR NO JOGO do estúdio de armas entrega a arma pintada'); await foto('22-teste-arma');
  }
  if (envios.length) fs.writeFileSync(path.join(OUT, 'envios.json'), JSON.stringify(envios));
  console.log('rpc', [...new Set(rpc.map((r) => r[0]))].join(' ')); console.log('erros:', [...erros]); if (erros.size) bad++; console.log(bad ? bad + ' falhas' : 'tudo ok'); await b.close(); process.exit(bad ? 1 : 0);
})();
