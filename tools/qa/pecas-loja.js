// QA da v30.15: as 102 peças que eram grátis à venda na LOJA por moedas e vestidas no VESTIÁRIO.
// node tools/qa/pecas-loja.js <saida> [--celular] [--pequeno]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), SAI = process.argv[2], PEQ = process.argv.includes('--pequeno'), CEL = PEQ || process.argv.includes('--celular'), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
const LOOK0 = { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, EQ0 = { head: 'bone_vermelho', chest: 'camiseta_preta', legs: 'jeans_escuro', feet: 'sapato_preto', acc1: null, acc2: null, acc3: null, acc4: null };
let ruim = 0; const compras = []; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + m); if (!c) ruim++; };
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
    return u.pathname.includes('/profiles') ? J([{ id: 'u1', name: 'TESTE', show_photo: false }]) : u.pathname.includes('/rpc/buy_look') ? (compras.push(JSON.parse(r.request().postData()).p_item), J({ items: [compras.at(-1)], coins: 9000 - 1000 * compras.length })) : u.pathname.includes('/rpc/') ? J(null) : u.pathname.includes('/auth/') ? J({}) : J([]);
  });
  const p = await ctx.newPage(), esp = (ms) => p.waitForTimeout(ms), foto = (n) => p.screenshot({ path: path.join(SAI, (PEQ ? 'pequeno-' : CEL ? 'celular-' : 'pc-') + n + '.png') }), erros = [];
  p.setDefaultTimeout(60000); p.on('pageerror', (e) => { if (!/reading 'items'/.test(e.message)) erros.push(e.message); }); /* o 'items' é da resposta vazia do servidor falso e já existe na main */
  await p.goto('http://localhost/', { waitUntil: 'load' }); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro) && MANEQUIM.lig()); await esp(2500);
  await p.evaluate(() => { const e = document.getElementById('qmEntry'); if (e) e.click(); try { acctHome(); } catch (e) {} UI.show('title'); }); await esp(1000); await foto('menu');
  // ---------- cada peça aparece no corpo ----------
  const ids = await p.evaluate(() => Object.keys(LOOK.ITEMS).filter((k) => /^at_/.test(k)));
  ok(ids.length === 102, '102 peças na conta: ' + ids.length);
  const some = await p.evaluate((ids) => { const I = LOOK.ITEMS, L = 120, base = { chest: 'camiseta_preta', legs: 'jeans_escuro', feet: 'sapato_preto' }, ruins = [];
    for (const k of ids) { const e = { ...base }; if (I[k].spot === 'sock') e.legs = 'bermuda'; const a = ATELIE.quadro(MANEQUIM.visual(SAVE.d.look, e, null, 1)).data; LOOK.equipInto(e, k); const b = ATELIE.quadro(MANEQUIM.visual(SAVE.d.look, e, null, 1)).data; let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 3] !== b[i + 3]) n++; if (n < 4) ruins.push(k + ' ' + n); } return ruins; }, ids);
  ok(!some.length, 'todas mudam o desenho do corpo ' + some);
  ok(await p.evaluate((ids) => ids.every((k) => { const q = LOOK.ITEMS[k]; return q.price > 0 && !q.unlock && (q.rar | 0) < 4; }), ids), 'todas em moedas normais, nenhuma presa a passe, nível ou Z-Coin');
  if (!CEL) { const url = await p.evaluate((ids) => { const c = document.createElement('canvas'), N = 13, W = 130, H = 150; c.width = N * W; c.height = Math.ceil(ids.length / N) * H; const x = c.getContext('2d'); x.fillStyle = '#24211f'; x.fillRect(0, 0, c.width, c.height); x.font = '10px sans-serif'; x.textAlign = 'center'; ids.forEach((k, i) => { const m = document.createElement('canvas'); LOOK.thumb(m, [k], {}); const X = i % N * W, Y = (i / N | 0) * H; x.drawImage(m, X + 5, Y + 2, 120, 120); x.fillStyle = '#eee'; x.fillText(LOOK.ITEMS[k].name.slice(0, 24), X + W / 2, Y + 134); x.fillText(LOOK.ITEMS[k].price + ' moedas', X + W / 2, Y + 146); }); return c.toDataURL('image/png'); }, ids); fs.writeFileSync(path.join(SAI, 'todas-102.png'), Buffer.from(url.split(',')[1], 'base64')); }

  const dup = await p.evaluate((ids) => { const I = LOOK.ITEMS; return ids.filter((k) => Object.keys(I).some((q) => q !== k && I[q].name === I[k].name)).map((k) => I[k].name); }, ids); ok(!dup.length, 'nenhum nome repetido na loja ' + dup);

  // ---------- loja: compra e prévia de perto ----------
  await p.evaluate(() => { SAVE.d.coins = 9000; document.getElementById('bChar').click(); document.querySelector('#vstScr [data-t="loja"]').click(); }); await esp(900);
  const acha = (sub, nome) => p.evaluate(([sub, nome]) => { [...document.querySelectorAll('#mshop button')].find((q) => q.textContent.trim() === sub).click(); const c = [...document.querySelectorAll('#msGrid .lkShopItem')].find((q) => q.querySelector('.n').textContent === nome); if (!c) return 0; c.scrollIntoView({ block: 'center' }); if (!c.classList.contains('try')) c.click(); return 1; }, [sub, nome]);
  for (const [sub, nome, n, faixa] of [['ACESSÓRIOS', 'Luva de couro', 'luva', [95, 120]], ['ACESSÓRIOS', 'Headset', 'fone', [25, 50]], ['ACESSÓRIOS', 'Cotoveleira de skate', 'cotovelo', [75, 100]], ['ACESSÓRIOS', 'Joelheira de skate', 'joelho', [130, 150]], ['ACESSÓRIOS', 'Meia listrada', 'meia', [140, 160]], ['PEITO', 'Fantasia de dinossauro', 'fantasia', [85, 100]], ['CABEÇA', 'Elmo viking', 'elmo', [25, 45]]]) {
    const tem = await acha(sub, nome); await esp(1300); await foto('loja-' + n); const z = await p.evaluate(() => document.getElementById('msPrev')._z.map(Math.round)); ok(tem && z[1] >= faixa[0] && z[1] <= faixa[1], nome + ': à venda e a prévia chega perto ' + z);
  }
  const compra = async (sub, nome) => { await acha(sub, nome); await p.evaluate((nome) => [...document.querySelectorAll('#msGrid .lkShopItem')].find((q) => q.querySelector('.n').textContent === nome).querySelector('button').click(), nome); await esp(900); };
  await compra('ACESSÓRIOS', 'Luva de couro'); const c1 = await p.evaluate(() => ({ eq: Object.values(SAVE.d.eq), inv: SAVE.d.inv.includes('at_luva_couro'), ap: ATELIE.AP.luva, coins: SAVE.d.coins }));
  ok(c1.inv && c1.eq.includes('at_luva_couro') && c1.coins < 9000 && (!compras.length || compras[0] === 'at_luva_couro'), 'comprar a luva desconta moedas, entra na conta e veste ' + JSON.stringify([compras, c1.coins, c1.ap]));

  // ---------- vestiário: nove acessórios juntos e fantasia ----------
  await p.evaluate((ids) => { ECO.items = [...new Set((ECO.items || []).concat(ids))]; SAVE.d.inv.push(...ids.filter((k) => !SAVE.d.inv.includes(k))); SAVE.d.eq.legs = 'at_calca_short'; document.querySelectorAll('.screen').forEach((q) => q.classList.add('hidden')); UI.show('title'); document.getElementById('bChar').click(); }, ids); await esp(1500); await foto('vestiario');
  const lugar = await p.evaluate(() => [...document.querySelectorAll('#vstScr .vsSlot .lb')].map((q) => q.textContent)); ok(lugar.length === 13, 'treze lugares no vestiário ' + lugar);
  const cabe = await p.evaluate(() => [...document.querySelectorAll('#vstScr .vsCol')].map((c) => { const r = []; for (const b of c.children) { b.parentElement.scrollTop = b.offsetTop - (b.parentElement.clientHeight - b.offsetHeight) / 2; const q = b.getBoundingClientRect(), e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); if (!e || !b.contains(e) || q.height < 40) r.push(b.title + ' ' + Math.round(q.height)); } c.scrollTop = 0; return r; }).flat()); ok(!cabe.length, 'todos dá para tocar ' + cabe);
  const usa = async (nm, k) => { await p.evaluate(([nm, k]) => { [...document.querySelectorAll('#vstScr .vsSlot')].find((b) => b.querySelector('.lb').textContent === nm).click(); [...document.querySelectorAll('#vstScr .vsItem')].find((q) => q.querySelector('.nm').textContent === LOOK.ITEMS[k].name).click(); }, [nm, k]); await esp(150); };
  for (const [nm, k] of [['ROSTO', 'at_oculos_grau'], ['OUVIDO', 'at_ouvido_headset'], ['MÃOS', 'at_luva_obra'], ['COTOVELOS', 'at_cotovelo_skate'], ['JOELHOS', 'at_joelho_skate'], ['MEIAS', 'at_meia_listrada']]) { await usa(nm, k); await esp(700); await foto('vestiario-' + nm.toLowerCase().replace('ã', 'a')); }
  const trilho = await p.evaluate(() => { const t = document.querySelector('#vstScr .vsRail'); return [...t.children].filter((b) => { b.parentElement.scrollTop = b.offsetTop - (b.parentElement.clientHeight - b.offsetHeight) / 2; const q = b.getBoundingClientRect(), e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return !e || !b.contains(e) || q.height < 36; }).map((b) => { const q = b.getBoundingClientRect(), e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return b.title + ' ' + Math.round(q.height) + ' ' + (e && e.className); }); }); ok(!trilho.length, 'os treze do trilho dá para tocar ' + trilho);
  await p.evaluate(() => { for (const [i, k] of [['back', 'mochila_escolar'], ['neck', 'cordao_ouro'], ['waist', 'pochete']]) { SAVE.d.inv.push(k); ECO.items.push(k); LOOK.wear(VST.ui.eq, k); } });
  const nove = await p.evaluate(() => { const q = ROUPEIRO.converte(VST.ui.look, VST.ui.eq, {}); return [Object.keys(VST.ui.eq).filter((s) => /^acc/.test(s) && VST.ui.eq[s]).length, q.oculos, q.ouvido, q.luva, q.cotovelo, q.joelho, q.meia, q.ac.length]; }); ok(nove.join() === '9,o-grau,f-headset,obra,skate,skate,listrada,3', 'nove acessórios ao mesmo tempo ' + nove);
  await usa('TRONCO', 'at_fantasia_dino'); await esp(700); await foto('vestiario-fantasia');
  const f1 = await p.evaluate(() => { const q = ROUPEIRO.converte(VST.ui.look, VST.ui.eq, {}); return [q.fantasia, q.cabFan, q.oculos, q.ouvido]; }); ok(f1.join() === 'dino,1,,', 'fantasia inteira, com a cabeça dela ' + f1);
  await usa('CABEÇA', 'at_chapeu_noel'); await esp(500); await foto('vestiario-fantasia-chapeu'); ok(await p.evaluate(() => { const q = ROUPEIRO.converte(VST.ui.look, VST.ui.eq, {}); return q.fantasia === 'dino' && q.cabFan === 0 && q.chapeu === 'h-noel'; }), 'chapéu por cima da fantasia mostra o rosto da pessoa');
  await usa('MÃOS', 'at_luva_tatica'); ok(await p.evaluate(() => ROUPEIRO.converte(VST.ui.look, VST.ui.eq, {}).fantasia === '' && VST.ui.eq.chest === 'jaqueta_preta'), 'escolher luva tira a fantasia, que esconderia ela');
  const san = await p.evaluate(() => { const d = JSON.parse(JSON.stringify(SAVE.d)); d.eq = { ...VST.ui.eq }; LOOK.sanitize(d); return Object.keys(d.eq).every((s) => (d.eq[s] || null) === (VST.ui.eq[s] || null)); }); ok(san, 'o save guarda os nove acessórios');
  ok(!erros.length, 'sem erro de página ' + erros.join(' | ')); console.log(ruim ? ruim + ' FALHAS' : 'tudo ok'); await b.close(); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
