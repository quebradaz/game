// v29.23: VESTIÁRIO — tela nova de customização do personagem (fundo da favela sob o Cristo com foco no personagem,
// slots em volta do corpo, gaveta de itens, tinta spray por peça, conjuntos salvos, poses/emotes, girar, foto).
// O código da tela fica em tools/patches/v29.23-vestiario/{vestiario.css,vestiario.js}; a arte em media/vestiario/.
// Este script cola os dois no index.html e faz 6 trocas pequenas no LOOK (tinta no rig e botões que abrem a tela nova).
// Uso: node tools/patches/v29.23-vestiario.js index.html [versão-nova]   (padrão 29.23)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.23';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== VESTIARIO v29.23')) throw new Error('v29.23-vestiario já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('trecho achado ' + n + 'x: ' + a.slice(0, 80)); s = s.replace(a, () => b); };

// 1) LOOK: latas de spray (cor, nome, nível que libera) + paleta de tinta. Lendário não tinge (é a identidade da peça).
rep('  const SLOT_NAME = { head:', `  // v29.23: tinta spray. Liberação aos poucos pelo nível do jogador (8 de cara, o resto até o nível 26).
  const SPRAY = [["#16141c", "Preto fosco", 0], ["#e8e4d8", "Branco gelo", 0], ["#c0262a", "Vermelho sangue", 0], ["#e86a1a", "Laranja cone", 0], ["#f2c230", "Amarelo ouro", 0], ["#2a7a3a", "Verde favela", 0], ["#2a4a9a", "Azul royal", 0], ["#6a6a74", "Cinza concreto", 0],
    ["#8be04e", "Verde lim\\xE3o", 5], ["#3ab0e0", "Azul piscina", 8], ["#6a2a9a", "Roxo baile", 11], ["#ff4a9a", "Rosa choque", 14], ["#6a3a1e", "Marrom terra", 17], ["#5a0e1a", "Vinho", 20], ["#1e4a4a", "Petr\\xF3leo", 23], ["#d8c8a0", "Areia", 26]];
  const tintOk = (k, hx) => { const it = ITEMS[k]; return !!it && (it.rar | 0) < 4 && !it.noTint && k !== "chinelo" && SPRAY.some((z) => z[0] === hx); };
  const tintPal = (hx) => { const sh = shade(hx, -0.4); return { base: hx, shade: sh, light: shade(hx, 0.28), crease: shade(sh, -0.3) }; };
  const SLOT_NAME = { head:`);
// 2) eqItems aceita o mapa de tinta (só o do próprio jogador; os outros jogadores continuam sem tinta)
rep(`  function eqItems(eq, look) {
    const E = { chest: null, legs: null, feet: null, belt: "cinto", face: null, hat: null, back: null, front: null };
    SLOTS.forEach((s) => { const k = eq[s], it = k && ITEMS[k]; if (it) E[RSLOT(it)] = k; });`, `  function eqItems(eq, look, tint) {
    const E = { chest: null, legs: null, feet: null, belt: "cinto", face: null, hat: null, back: null, front: null };
    SLOTS.forEach((s) => { const k = eq[s], it = k && ITEMS[k]; if (it) E[RSLOT(it)] = tint && tint[k] && tintOk(k, tint[k]) ? { id: k, pal: tintPal(tint[k]) } : k; });`);
rep('    if (hasRig()) { try { buildLook(rigLook(d.look), eqItems(d.eq, d.look)); }', '    if (hasRig()) { try { buildLook(rigLook(d.look), eqItems(d.eq, d.look, d.tint)); }');
rep('      try { rigDrawFrame(x, cx, by, rigLook(look), eqItems(eq, look), anim, fr, s2, { face: opt.face || 1 }); return; }',
  '      try { rigDrawFrame(x, cx, by, rigLook(look), eqItems(eq, look, opt.tint !== void 0 ? opt.tint : opt.eq ? null : d.tint), anim, fr, s2, { face: opt.face || 1 }); return; }');
// 3) sanitize: tinta só em cor da paleta; conjuntos salvos = até 4 {n, eq, tint}
rep(`    if (!Array.isArray(d.skins)) d.skins = ["padrao"];
    return d;`, `    if (!Array.isArray(d.skins)) d.skins = ["padrao"];
    if (!d.tint || typeof d.tint !== "object" || Array.isArray(d.tint)) d.tint = {};
    for (const k in d.tint) if (!tintOk(k, d.tint[k])) delete d.tint[k];
    if (!Array.isArray(d.sets)) d.sets = [];
    d.sets = d.sets.slice(0, 4).map((z) => z && typeof z === "object" && z.eq && typeof z.eq === "object" ? { n: String(z.n || "").slice(0, 16), eq: z.eq, tint: z.tint && typeof z.tint === "object" ? z.tint : {} } : null);
    return d;`);
// 4) export
rep('  return { BODIES, bodyName, ITEMS, KITS, OUTFITS, SLOTS, SKIN_TONES,', '  return { SPRAY, tintOk, tintPal, SLOT_NAME, RAR, owns, isOn, BODIES, bodyName, ITEMS, KITS, OUTFITS, SLOTS, SKIN_TONES,');
// 5) PERSONAGEM (menu e perfil) abre o vestiário
rep('if (bt) bt.onclick = () => { SFX.swap && SFX.swap(); open("edit", "title"); };', 'if (bt) bt.onclick = () => { SFX.swap && SFX.swap(); if (window.VST) VST.open("title"); else open("edit", "title"); };');
rep('if (bp) bp.onclick = () => { SFX.swap && SFX.swap(); open("edit", "profile"); };', 'if (bp) bp.onclick = () => { SFX.swap && SFX.swap(); if (window.VST) VST.open("profile"); else open("edit", "profile"); };');

const D = path.join(__dirname, 'v29.23-vestiario');
const css = fs.readFileSync(path.join(D, 'vestiario.css'), 'utf8'), js = fs.readFileSync(path.join(D, 'vestiario.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
if (i0 < 0) throw new Error('</head>');
s = s.slice(0, i0) + '<style id="vstCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Vestiário novo: personagem em foco, tinta spray nas roupas, conjuntos salvos, poses e foto'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
