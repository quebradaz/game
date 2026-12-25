// v30.09: 46 skins lendárias ANIMADAS (skins vivas), cada uma nas 40 armas, com kit por classe. Só por Z-Coin.
// - São desenho calculado, sem arquivo de imagem: v30.09-skins-vivas/vivas.js entra dentro do módulo ARM.pele (v30.03-skins-armas/pele.js).
// - Na mão quem anima é noir/pinturas.js (anima): só a arma empunhada, 12 quadros por segundo no computador e 8 no celular.
// - ARMÁRIO: aba ANIMADAS; a arma grande do meio se mexe, a lista fica parada. A aba KITS só desenha o que está à vista.
// - Preços no servidor: supabase/migrations/v30_06_skins_animadas.sql (já aplicado junto com a v30_03).
// Uso, na raiz: node tools/patches/v30.09-skins-vivas.js index.html [versão-nova]   (roda depois do v30.03-skins-armas.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2] || 'index.html', V = process.argv[3] || '30.09', D = path.join(__dirname, 'v30.09-skins-vivas');
let s = fs.readFileSync(F, 'utf8');
if (!s.includes('ARM.pele')) throw new Error('falta o v30.03-skins-armas');
if (s.includes('SKINS VIVAS')) throw new Error('v30.09-skins-vivas já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 90)); s = s.replace(a, () => b); };

// ---------- módulo da pele ----------
rep(`  const M = {};
  for (const [id, n, r, s, m] of P) M[id] = { id, n, r, s, m };`, fs.readFileSync(path.join(D, 'vivas.js'), 'utf8') + `
  const M = {};
  for (const [id, n, r, s, m] of P) M[id] = { id, n, r, s, m, v: !!V[id] };`);
rep(`  function noir(molde, skin) { const g = medida(molde), sk = M[skin]; return (c) => cobre(c, sk, g, 1); }`,
`  function noir(molde, skin) { const g = medida(molde), sk = M[skin]; return (c) => cobre(c, sk, g, 1); }
  const FO = [12, 14, 16, 18], VOLTA = 3000; // folga em volta da arma viva (esquerda, cima, direita, baixo) e duração do laço em ms
  /** quantos quadros tem o laço: 12 por segundo no computador, 8 no celular */
  const quadros = () => typeof DEVP !== "undefined" && DEVP.kind !== "pc" ? 24 : 36;
  /** quadro que aparece agora. ARM.pele.fixo (0 a 1) congela a animação, para teste e filmagem */
  const quadro = () => Math.floor((ARM.pele.fixo != null ? ARM.pele.fixo : performance.now() / VOLTA % 1) * quadros() + 1e-6);
  /** pinta uma peça da arma viva no tempo q (0 a 1). solta: pente e ferrolho levam só a pele. folga: devolve com FO em volta, para caber o que sai da arma */
  function peca(c, molde, skin, q, solta, folga) {
    AGORA = q == null ? PARADO : q;
    try {
      const g = medida(molde), [a, b] = folga ? FO : [0, 0], [o, x] = tela(c.width + (folga ? FO[0] + FO[2] : 0), c.height + (folga ? FO[1] + FO[3] : 0)); x.drawImage(cobre(c, M[skin], g, 1), a, b);
      if (!solta) V[skin](g, (X, Y, cor) => { x.fillStyle = cor; x.fillRect(a + X, b + Y, 1, 1); }, AGORA, lugares(g));
      return o;
    } finally { AGORA = PARADO; }
  }`);
rep(`else c = noir(molde, skin)(molde); MINI.set(k, c);`, `else c = M[skin].v ? peca(molde, molde, skin) : noir(molde, skin)(molde); MINI.set(k, c);`);
rep(`    tem: (s) => !!M[s], noir, mini, lista: P.map((p) => ({ id: p[0], n: p[1], r: p[2] })),`,
`    /** as animadas (vivas): preço de cada uma e teto do kit */
    ZV: { um: 300, kit: 900 },
    /** preço em Z-Coin da skin, ou null se ela sai por moedas */
    preco: (s) => !M[s] ? null : M[s].v ? ARM.pele.ZV : M[s].r === ARM.pele.Z.r ? ARM.pele.Z : null,
    tem: (s) => !!M[s], viva: (s) => !!(M[s] && M[s].v), noir, mini, peca, quadro, quadros, FO, VOLTA, fixo: null, lista: P.map((p) => ({ id: p[0], n: p[1], r: p[2], v: V[p[0]] ? 1 : 0 })),`);

// ---------- catálogo ----------
rep(`preco: p.r === ARM.pele.Z.r ? ARM.pele.Z.um : P.r[p.r] || 600, z: p.r === ARM.pele.Z.r ? 1 : 0, geral: 1 });`, `preco: (ARM.pele.preco(p.id) || { um: P.r[p.r] || 600 }).um, z: ARM.pele.preco(p.id) ? 1 : 0, geral: 1, v: p.v });`);
rep(`    if (K.pele && K.r === ARM.pele.Z.r) { const Z = ARM.pele.Z; return`, `    const Z = K.pele && ARM.pele.preco(K.pele);
    if (Z) { return`);

// ---------- ARMÁRIO: aba ANIMADAS ----------
rep(`<button class="arSeg on" data-k="0">SKINS</button><button class="arSeg" data-k="1">KITS</button>`, `<button class="arSeg on" data-k="0">SKINS</button><button class="arSeg arSegV" data-k="3">ANIMADAS</button><button class="arSeg" data-k="1">KITS</button>`);
rep(`if (ui.cls === "granadas" && ui.kits === 2) ui.kits = 0;`, `if (ui.cls === "granadas" && ui.kits > 1) ui.kits = 0;`);
rep(`#armScr.gran .arSeg[data-k="2"]{display:none!important}`, `#armScr.gran .arSeg[data-k="2"],#armScr.gran .arSeg[data-k="3"]{display:none!important}
.arSeg{min-width:0}.arSegV{flex:1.35;color:#ffd76a}`);
rep(`ui.kits === 2 && ARM.accUI) ARM.accUI(R.querySelector(".arSL"), ui.arma); else if (ui.kits) kits();`, `ui.kits === 2 && ARM.accUI) ARM.accUI(R.querySelector(".arSL"), ui.arma); else if (ui.kits === 1) kits();`);
rep(`    for (const s of ARM.skins(ui.arma)) {
      const tem`, `    for (const s of ARM.skins(ui.arma)) {
      if (!!s.v !== (ui.kits === 3)) continue;
      const tem`);
rep(`s.geral ? " \\xB7 TODAS"`, `s.v ? " \\xB7 ANIMADA" : s.geral ? " \\xB7 TODAS"`);
rep(`    ui.skin = ARM.eq(ui.arma);
    try { UI.show("armScr"); }`, `    ui.skin = ARM.eq(ui.arma);
    if (ARM.pele && ARM.pele.viva(ui.skin)) ui.kits = 3; else if (ui.kits === 3) ui.kits = 0;
    try { UI.show("armScr"); }`);
rep(`" skins \\xB7 " + M.classes[M.kits[k].classe].n + (M.kits[k].pele ? " \\xB7 " + RAR[M.kits[k].r][0] : "")`, `" skins \\xB7 " + M.classes[M.kits[k].classe].n + (M.kits[k].pele ? " \\xB7 " + RAR[M.kits[k].r][0] : "") + (ARM.pele && ARM.pele.viva(M.kits[k].pele) ? " \\xB7 ANIMADA" : "")`);
rep(`      for (const a of kp.armas) { const c = h("canvas"); desenha(c, arte(a, ARM.kitSkin(k), 0), 70, 22); g.append(c); }`,
`      for (const a of kp.armas) { const c = h("canvas"); c.width = c.height = 1; c.style.width = "48px"; c.style.height = "22px"; g.append(c); }
      quandoVer(b, () => [...g.children].forEach((c, i) => desenha(c, arte(kp.armas[i], ARM.kitSkin(k), 0), 70, 22)), () => [...g.children].forEach((c) => { c.width = c.height = 1; }));`);
rep(`  function kits() {
    const SL = R.querySelector(".arSL"), M = ARM.meta;`, `  /** são mais de 60 kits por classe: cada um só é desenhado quando chega perto da tela e solta os desenhos quando sai */
  let olheiro = null;
  const VER = new WeakMap(), quandoVer = (e, entra, sai) => { VER.set(e, [entra, sai]); olheiro.observe(e); };
  function kits() {
    const SL = R.querySelector(".arSL"), M = ARM.meta;
    if (olheiro) olheiro.disconnect();
    olheiro = new IntersectionObserver((l) => l.forEach((e) => { const f = VER.get(e.target); if (f && !!e.isIntersecting !== !!f.on) { f.on = e.isIntersecting; f[f.on ? 0 : 1](); } }), { root: SL, rootMargin: "200px" });`);
rep(`  function arte(a, s, g) { try { if (window.PINTURA && window.PONTE && PONTE.pronto && WEAP[a]) { const im = PINTURA.vista(a, s);`, `  function arte(a, s, g, mexe) { try { if (window.PINTURA && window.PONTE && PONTE.pronto && WEAP[a]) { const im = mexe && PINTURA.tocando(a, s) || PINTURA.vista(a, s);`);
rep(`    const im = arte(a, s, 1), box = sh`, `    const im = arte(a, s, 1, 1), box = sh`);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='46 skins de arma animadas no ARMÁRIO: dragão, aquário, buraco negro, planta carnívora e muito mais'");
fs.writeFileSync(F, s);
console.log('ok', m[1], '->', V, '(agora: node tools/noir/monta.js)');
