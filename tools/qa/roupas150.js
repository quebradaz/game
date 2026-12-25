// QA das 150 roupas novas e da física dos acessórios (v30.04). Uso: node tools/qa/roupas150.js <saida> [--celular] [--so=pecas,corpos,fisica,telas,jogo]
// O servidor é falso (login e respostas vazias): nada sai para o Supabase de verdade.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), OUT = args.find((a) => !a.startsWith('--')) || 'out', CEL = args.includes('--celular'), so = (args.find((a) => a.startsWith('--so=')) || '').slice(5).split(',').filter(Boolean);
const ROOT = path.join(__dirname, '../..'), faz = (k) => !so.length || so.includes(k), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css', '.woff2': 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok     ' : 'FALHOU ') + m); if (!c) bad++; };
const VESTE = { head: 'nv_chapeu_bobo', chest: 'nv_blusa_manto_rei', legs: 'nv_calca_correntes', feet: 'nv_pe_asas', acc1: 'cordao_ouro', acc2: null, acc3: null, acc4: null };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: CEL ? { width: 844, height: 390 } : { width: 1280, height: 720 }, hasTouch: CEL, isMobile: CEL });
  await ctx.addInitScript((eq) => { try { localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); if (!localStorage.getItem('qz_save')) localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 900, look: { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, inv: [...Object.values(eq).filter(Boolean), 'mochila_escolar', 'capa_chuva'], eq })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} }, VESTE);
  // sem placa de vídeo o motor faz 2 quadros por segundo e a capa não chega a voar: com window.__mudo a partida anda sem desenhar e só o quadro da foto é pintado
  await ctx.addInitScript(() => { const q = WebGL2RenderingContext.prototype; for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'clear', 'blitFramebuffer']) { const f = q[k]; q[k] = function (...a) { if (!window.__mudo) return f.apply(this, a); }; } });
  const erros = new Set(), falta = new Set();
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.hostname === 'localhost') { let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!fs.existsSync(f)) { falta.add(p); return r.fulfill({ status: 404, body: '' }); } return r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }); }
    return u.pathname.includes('/profiles') ? J([{ id: 'u1', name: 'TESTE', show_photo: false }]) : u.pathname.includes('/rpc/') ? J(null) : u.pathname.includes('/auth/') ? J({}) : J([]);
  });
  const p = await ctx.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => erros.add(e.message)); p.on('console', (m) => { if (m.type() === 'warning' && /boneco|atelie|guarda-roupa/.test(m.text())) erros.add(m.text().slice(0, 200)); });
  const esp = (ms) => p.waitForTimeout(ms), foto = (n) => p.screenshot({ path: path.join(OUT, n + (CEL ? '-cel' : '') + '.jpg'), type: 'jpeg', quality: 85 }), folha = (n, url) => fs.writeFileSync(path.join(OUT, n + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
  await p.goto('http://localhost/', { waitUntil: 'load' }); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro) && MANEQUIM.lig()); await esp(1000);
  // o servidor falso não conhece o que foi comprado: as peças entram aqui
  await p.evaluate((eq) => { ECO.items = [...Object.values(eq).filter(Boolean), 'mochila_escolar', 'capa_chuva']; LOOK.owns('x'); for (const k of ECO.items) if (SAVE.d.inv.indexOf(k) < 0) SAVE.d.inv.push(k); Object.assign(SAVE.d.eq, eq); ROUPEIRO.confere(); }, VESTE);
  if (faz('pecas')) {
    const r = await p.evaluate(() => {
      const base = { chest: 'camiseta_preta', legs: 'jeans_escuro', feet: 'sapato_preto' }, L0 = { ...SAVE.d.look, body: 0 }, q0 = ATELIE.quadro(MANEQUIM.visual(L0, base, {}), 'para', 0).data, sem = [], marcas = new Map(), iguais = [], url = {}, n = {};
      for (const s of ['chapeu', 'camiseta', 'blusa', 'calca', 'pe']) {
        const l = ROUPA150.filter((q) => q[8] === s), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1500; c.height = 930; x.fillStyle = '#3a3d48'; x.fillRect(0, 0, 1500, 930); x.imageSmoothingEnabled = false; x.textAlign = 'center'; x.font = '13px sans-serif';
        l.forEach((q, i) => {
          const eq = { ...base }; eq[q[1]] = q[0]; const im = ATELIE.quadro(MANEQUIM.visual(L0, eq, {}), 'para', 0); let dif = 0, h = 0; for (let k = 0; k < im.data.length; k += 4) if (im.data[k + 3] !== q0[k + 3] || im.data[k] !== q0[k]) { dif++; h = (h * 31 + k + im.data[k] * 7 + im.data[k + 3]) | 0; }
          if (dif < 40) sem.push(q[0]); if (marcas.has(h)) iguais.push(q[0]); marcas.set(h, 1); n[s + q[6]] = (n[s + q[6]] || 0) + 1;
          const t = document.createElement('canvas'); t.width = 120; t.height = 178; t.getContext('2d').putImageData(im, 0, 0); const X = i % 10 * 150, Y = (i / 10 | 0) * 310; x.drawImage(t, X - 10, Y + 5, 180, 267); x.fillStyle = q[6] === 4 ? '#f0c25a' : q[6] ? '#c89aff' : '#d8d8d8'; x.fillText(q[3].slice(0, 26), X + 75, Y + 292);
        }); url[s] = c.toDataURL('image/jpeg', .88);
      } return { sem, iguais, n, url };
    });
    ok(!r.sem.length, 'as 150 peças aparecem no corpo ' + r.sem); ok(!r.iguais.length, 'nenhuma peça igual a outra ' + r.iguais); ok(Object.keys(r.n).length === 15 && Object.values(r.n).every((v) => v === 10), '10 comuns, 10 roxas e 10 lendárias de cada tipo'); for (const s in r.url) folha('pecas-' + s, r.url[s]);
  }
  if (faz('corpos')) {
    const r = await p.evaluate(() => { const C = Object.keys(ATELIE.CORPO), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = C.length * 150; c.height = 4 * 225; x.fillStyle = '#3a3d48'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false;
      [['nv-varzea', 'nv-sobretudo', 'nv-skinny', 'nv-quadra'], ['nv-bobo', 'nv-pneu', 'nv-boca-sino', 'nv-rodinha'], ['', 'nv-manto-rei', 'nv-kilt', 'nv-couraca'], ['nv-onca', 'sem', 'nv-esqueleto', 'nv-fogo']].forEach(([h, bl, ca, pe], j) => C.forEach((k, i) => { const im = ATELIE.quadro(ATELIE.limpa({ ...ATELIE.NOVO(), corpo: k, rosto: /mulher/.test(k) ? 'moca' : 'medio', chapeu: h, blusa: bl, camiseta: 'nv-labareda', calca: ca, pe }), 'anda', .3), t = document.createElement('canvas'); t.width = 120; t.height = 178; t.getContext('2d').putImageData(im, 0, 0); x.drawImage(t, i * 150, j * 225, 150, 222); })); return { n: C.length, url: c.toDataURL('image/jpeg', .88) }; });
    ok(r.n >= 8, 'vestem os ' + r.n + ' corpos'); folha('corpos', r.url);
  }
  if (faz('fisica')) {
    const r = await p.evaluate(() => {
      const t0 = S.t, res = {}, mede = (fis, w, fps, passos) => { const q = { fis, em: 'peito', w, h: 60, ox: w / 2, oy: 3, u: 0, v: 18, id: 'qa', atras: 1, p: { c: [0, 0, w * 2, 120], o: [0, 0] } }, pes = { x: 0, y: 0, face: 1 }, sai = []; for (const [seg, v, face, salto] of passos) { pes.face = face; if (salto) pes.x += salto; let u = 0, m = 0; for (let i = 0; i < seg * fps; i++) { S.t += 1 / fps; pes.x += v / fps; const st = BALANCO.pessoa(pes); u = null; BALANCO.solto({ esc3: 1, peca: (c, o, e, x, y, a) => { u = a; } }, st, q, [0, 0], Math.PI / 2); m = Math.max(m, Math.abs(u)); } sai.push([+u.toFixed(3), +m.toFixed(3)]); } return sai; };
      for (const fps of [60, 20]) { res['pano' + fps] = mede('pano', 30, fps, [[2, 0, 1], [2, 150, 1], [2, -150, -1], [3, 0, -1], [.5, 0, -1, 900]]); for (const f of ['bolsa', 'pendulo', 'mola', 'pluma']) res[f + fps] = mede(f, 20, fps, [[1, 0, 1], [2, 150, 1], [2, -150, -1], [4, 0, -1]]); } S.t = t0; return res;
    });
    for (const k in r) { const l = r[k]; ok(l.flat().every(Number.isFinite) && l.flat().every((v) => Math.abs(v) < 1.5), k + ' não dispara ' + JSON.stringify(l)); }
    for (const f of [60, 20]) { const q = r['pano' + f]; ok(q[1][0] < -.25 && q[2][0] < -.25, 'capa voa para trás andando para os dois lados, a ' + f + ' quadros'); ok(Math.abs(q[3][0]) < .12, 'capa assenta parada'); ok(q[4][1] < .25, 'porta ou teletransporte não puxa a capa'); }
  }
  if (faz('telas')) {
    await p.evaluate(() => { const e = document.getElementById('qmEntry'); if (e) e.click(); try { acctHome(); } catch (e) {} UI.show('title'); }); await esp(1200);
    await p.evaluate(() => { PROVADOR.abre(); PROVADOR.aba('chapeu'); }); await esp(1500); const q = await p.evaluate(() => ({ lj: document.querySelectorAll('#qzPr .it.lj').length, tot: document.querySelectorAll('#qzPr .gr .it').length })); ok(q.lj === 29, 'MEU PERSONAGEM: 29 chapéus novos na loja e o comprado liberado ' + JSON.stringify(q));
    ok(await p.evaluate(() => { const a = ATELIE.AP.chapeu; document.querySelector('#qzPr .it.lj').click(); return ATELIE.AP.chapeu === a && /LOJA/.test(document.querySelector('#qzPr .avi').textContent); }), 'tocar em peça que não é sua avisa onde comprar e não veste'); await p.evaluate(() => { document.querySelector('#qzPr .it.lj').scrollIntoView({ block: 'start' }); }); await esp(400); await foto('provador');
    await p.evaluate(() => { PROVADOR.fecha(); $('bChar').click(); }); await esp(2500); await foto('vestiario');
    await p.evaluate(() => { const c = document.createElement('div'); c.id = 'qaMini'; c.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#15161c;display:grid;grid-template-columns:repeat(10,1fr);gap:4px;padding:8px'; document.body.append(c); ROUPA150.filter((q) => q[6] === 4).forEach((q) => { const k = document.createElement('canvas'); k.style.cssText = 'width:100%;height:100%;min-height:0;object-fit:contain'; c.append(k); MANEQUIM.mini(k, [q[0]], {}); }); }); await esp(800); await foto('miniaturas'); await p.evaluate(() => qaMini.remove());
  }
  if (faz('jogo')) {
    await p.evaluate(() => { window.__tt = 1; }); await p.addScriptTag({ path: path.join(ROOT, 'noir/testes/teste.js') }); await p.evaluate(() => { HIST.modo = () => 'inf'; HIST.camp = () => false; return TT.ini(0); }); /* sobrevivência: na campanha quem aparece é o Marcos, com a roupa dele */ await esp(1500); await p.evaluate(() => { for (let i = 0; i < 6; i++) CINE.pula && CINE.pula(); }); await esp(2500); await foto('jogo-parado');
    // recorte em volta da pessoa, três vezes maior
    const perto = async (n) => { const c = await p.evaluate(() => { const e = innerWidth / VW, x = (S.player.x - S.cam.x) * e; return { x, y: innerHeight * .5 }; }), w = CEL ? 200 : 320, h = CEL ? 180 : 300; const f = await p.screenshot({ type: 'jpeg', quality: 90, clip: { x: Math.max(0, Math.min((CEL ? 844 : 1280) - w, c.x - w / 2)), y: c.y, width: w, height: Math.min(h, (CEL ? 390 : 720) - c.y) } }); fs.writeFileSync(path.join(OUT, n + (CEL ? '-cel' : '') + '.jpg'), f); };
    const veste = async (eq, n) => { await p.evaluate((eq) => { for (const k in eq) if (eq[k] && SAVE.d.inv.indexOf(eq[k]) < 0) SAVE.d.inv.push(eq[k]); Object.assign(SAVE.d.eq, eq); ROUPEIRO.confere(); }, eq); await esp(1000); await p.mouse.move(n % 2 ? 100 : (CEL ? 744 : 1180), CEL ? 260 : 520); await p.evaluate(() => { window.__mudo = 1; }); await p.keyboard.down(n % 2 ? 'a' : 'd'); await esp(1500); await p.evaluate(() => { window.__mudo = 0; }); await foto('jogo-correndo-' + n); await perto('jogo-perto-' + n); await p.keyboard.up(n % 2 ? 'a' : 'd'); };
    await veste({}, 0); await veste({ chest: 'nv_blusa_sobretudo', head: 'nv_chapeu_mosqueteiro', acc1: 'mochila_escolar', legs: 'nv_calca_fita_led', feet: 'nv_pe_fogo' }, 1); await veste({ chest: 'camiseta_preta', head: 'nv_chapeu_mineiro', acc1: 'capa_chuva', legs: 'nv_calca_kilt', feet: 'nv_pe_luz_pista' }, 2);
    ok(await p.evaluate(() => PONTE.on && !S.player.dead), 'partida andando com as roupas novas');
    const ms = await p.evaluate(() => { const st = BALANCO.pessoa(S.player), B = { esc3: 1, peca() {} }, q = { fis: 'pano', em: 'peito', w: 32, h: 74, ox: 16, oy: 3, u: 0, v: 18, id: 'qa', atras: 1, p: { c: [0, 0, 64, 148], o: [0, 0] } }, a = performance.now(); for (let i = 0; i < 2000; i++) { st.t = S.t; st.dt = .016; const o = st.L.get('qa'); if (o) o.t = -1; BALANCO.solto(B, st, q, [0, 0], 1.57); } return (performance.now() - a) / 2000; }); ok(ms < .1, 'conta de uma capa: ' + ms.toFixed(4) + ' ms por quadro');
  }
  const E = [...erros].filter((e) => !/reading 'items'/.test(e)); ok(!E.length, 'sem erro de página ' + E.join(' | ')); ok(![...falta].some((f) => /^\/noir\//.test(f)), 'nenhum arquivo do noir faltando ' + [...falta]);
  console.log(bad ? bad + ' falhas' : 'tudo ok'); await b.close(); process.exit(bad ? 1 : 0);
})();
