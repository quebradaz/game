// Prints do vestiário v29.23: tela inteira, gaveta de cada slot, tinta, corpo, conjuntos, emote e foto, no PC e no celular deitado.
// Serve o index.html em http://localhost/ (trava de domínio). Uso: node tools/qa/vestiario.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html', ROOT = path.dirname(path.resolve(HTML));
fs.mkdirSync(OUT, { recursive: true });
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
    await ctx.addInitScript(() => {
      const d = JSON.parse(localStorage.getItem('qz_save') || '{}');
      d.created = true; d.level = 12; d.coins = 4200; d.name = 'CRIA DO MORRO';
      d.inv = ['jaqueta_preta', 'jeans_escuro', 'sapato_preto', 'oculos_escuro', 'bone_vermelho', 'chapeu_pescador', 'capacete_moto', 'jaqueta_couro', 'camisa_havaiana', 'moletom_capuz', 'camisa_tatica', 'calca_cargo', 'bermuda_praia', 'calca_couro', 'tenis_branco', 'coturno', 'bota', 'oculos_aviador', 'mascara', 'cordao_ouro', 'fone', 'mochila_tatica', 'capa_chuva', 'pochete', 'cinto_utilidades', 's1_jaqueta_ouro', 's1_capacete_caveira', 'z_jaqueta_neon'];
      d.eq = { head: 'bone_vermelho', chest: 'jaqueta_couro', legs: 'calca_cargo', feet: 'coturno', acc1: 'oculos_aviador', acc2: 'cordao_ouro', acc3: 'mochila_tatica', acc4: null };
      localStorage.setItem('qz_save', JSON.stringify(d));
    });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(ROOT, decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForFunction(() => !document.getElementById('qzLoad'), null, { timeout: 20000 });
    await p.evaluate(() => { for (const id of ['login', 'nameScr']) { const e = document.getElementById(id); if (e) e.classList.add('hidden'); } UI.show('title'); });
    await p.waitForTimeout(500);
    const shot = (n) => p.screenshot({ path: `${OUT}/${vp}-${n}.png` });
    // abre pelo botão PERSONAGEM do menu
    await p.evaluate(() => document.getElementById('bChar').click());
    await p.waitForTimeout(1800);
    await shot('1-vestiario');
    const lay = await p.evaluate(() => {
      const r = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
      const out = [...document.querySelectorAll('#vstScr .vsSlot, #vstScr .vsTop > *, #vstScr .vsBot button')].filter((e) => e.offsetWidth && !(e.matches('.vsSlot') && e.parentElement.scrollHeight > e.parentElement.clientHeight)) /* coluna que rola: o lugar pode ficar para baixo */.map(r).filter((q) => q[0] < 0 || q[1] < 0 || q[2] > innerWidth + 1 || q[3] > innerHeight + 1);
      const ch = r(document.querySelector('#vstScr .vsChar'));
      return { out: out.length, char: ch, open: !document.getElementById('vstScr').classList.contains('hidden') };
    });
    console.log(vp, 'layout', JSON.stringify(lay));
    if (lay.out || !lay.open) bad++;
    // gaveta do tronco + tinta
    await p.click('#vstScr .vsCol.R .vsSlot >> nth=0');
    await p.waitForTimeout(900);
    await shot('2-tronco');
    await p.click('#vstScr .vsTint .vsCan >> nth=7');
    await p.waitForTimeout(700);
    await shot('3-tinta');
    // cabeça (zoom na cabeça)
    await p.click('#vstScr .vsRail button >> nth=0');
    await p.waitForTimeout(900);
    await shot('4-cabeca');
    // ver todos (provar o que não tem)
    await p.click('#vstScr .vsChips .vsChip >> text=VER TODOS');
    await p.waitForTimeout(500);
    await shot('5-ver-todos');
    // pés
    await p.click('#vstScr .vsRail button >> nth=7');
    await p.waitForTimeout(900);
    await shot('6-pes');
    // corpo
    await p.click('#vstScr .vsTab[data-t=corpo]');
    await p.waitForTimeout(900);
    await shot('7-corpo');
    await p.evaluate(() => PROVADOR.fecha()); // v30.14: a aba abre MEU PERSONAGEM por cima
    // conjuntos: guarda o atual no 1
    await p.click('#vstScr .vsTab[data-t=sets]');
    await p.waitForTimeout(600);
    await p.click('#vstScr .vsSet >> nth=0 >> text=GUARDAR');
    await p.waitForTimeout(500);
    await shot('8-conjuntos');
    // fecha a gaveta, gira e faz um emote
    await p.click('#vstScr .vsX');
    await p.waitForTimeout(600);
    await p.click('#vstScr [data-k=turn]');
    await p.click('#vstScr .vsPose >> text=PULO');
    await p.waitForTimeout(260);
    await shot('9-girou-pulo');
    // foto
    await p.click('#vstScr [data-k=cam]');
    await p.waitForTimeout(1200);
    await shot('10-foto');
    await p.click('#vstScr .vsPhX');
    // PRONTO: salva tinta e conjunto; volta pro menu
    await p.click('#vstScr .vsOk');
    await p.waitForTimeout(500);
    const sv = await p.evaluate(() => ({ tint: SAVE.d.tint, sets: (SAVE.d.sets || []).filter(Boolean).length, chest: SAVE.d.eq.chest, title: !document.getElementById('title').classList.contains('hidden') }));
    console.log(vp, 'salvo', JSON.stringify(sv));
    if (!sv.tint.jaqueta_couro || sv.sets < 1 || !sv.title) bad++;
    // foto do personagem no menu também abre
    await p.evaluate(() => document.getElementById('tAvatar').click());
    await p.waitForTimeout(600);
    const ok2 = await p.evaluate(() => !document.getElementById('vstScr').classList.contains('hidden'));
    console.log(vp, 'avatar abre', ok2);
    if (!ok2) bad++;
    await ctx.close();
  }
  await b.close();
  console.log(bad ? 'FALHOU ' + bad : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();
