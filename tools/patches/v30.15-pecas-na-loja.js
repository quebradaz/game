// v30.15: as 102 peças que só existiam de graça em MEU PERSONAGEM (fantasias, luvas, cotoveleiras, joelheiras, meias, fones,
// alguns chapéus, óculos, máscaras e roupas) viram peças da LOJA, por moedas normais, e se vestem no VESTIÁRIO.
// Uso, na raiz: node tools/patches/v30.15-pecas-na-loja.js index.html [versão-nova]
//               node tools/patches/v30.15-pecas-na-loja.js sql   (escreve supabase/migrations/v30_15_pecas_na_loja.sql)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..');
const F = process.argv[2] || 'index.html', V = process.argv[3] || '30.15';
const COR = JSON.parse(fs.readFileSync(path.join(R, 'noir/pecas/corpo/atlas.json'))).itens, CAB = JSON.parse(fs.readFileSync(path.join(R, 'noir/pecas/atelie/atlas.json'))).itens;
const VERDE = ['#5b6640', '#333c22'];

// [lugar no ateliê, vaga da conta, ponto do acessório, peças: [id no ateliê, nome, preço, raridade (0 comum, 2 raro), cores quando não vêm do desenho]]
const LISTA = [
  ['camiseta', 'chest', 0, [['gola', 'Camisa polo', 160, 0], ['vertical', 'Camiseta de listra em pé', 160, 0, ['#1b3a70', '#d6a81c']], ['camuflada', 'Camiseta camuflada', 200, 0, VERDE]]],
  ['blusa', 'chest', 0, [['agasalho', 'Jaqueta de agasalho', 260, 0], ['colete', 'Colete de couro', 260, 0], ['obra', 'Colete refletivo', 200, 0], ['farda', 'Farda camuflada', 800, 2, VERDE]]],
  ['calca', 'legs', 0, [['listra', 'Calça de agasalho', 200, 0], ['tatica', 'Calça tática', 240, 0], ['camuflada', 'Calça camuflada', 240, 0, VERDE], ['short', 'Short', 160, 0]]],
  ['pe', 'feet', 0, [['cano', 'Tênis de cano alto', 240, 0]]],
  ['chapeu', 'head', 0, [['h-trucker', 'Boné trucker', 160, 0], ['h-touca-pompom', 'Touca com pompom', 180, 0], ['h-coco', 'Chapéu coco', 180, 0], ['h-turegue', 'Turbante tuaregue', 200, 0], ['h-turbante', 'Turbante', 200, 0], ['h-coquinho', 'Capacete aberto', 200, 0], ['h-cozinheiro', 'Chapéu de cozinheiro', 180, 0], ['h-capuz', 'Capuz', 160, 0],
    ['h-exercito', 'Capacete do Exército', 600, 2, VERDE], ['h-swat', 'Capacete da SWAT', 600, 2], ['h-bombeiro', 'Capacete de bombeiro', 600, 2], ['h-pm', 'Quepe da polícia', 500, 2], ['h-fbi', 'Boné do FBI', 500, 2], ['h-quepe', 'Quepe da Marinha', 500, 2], ['h-cavaleiro', 'Elmo de cavaleiro', 900, 2], ['h-samurai', 'Kabuto de samurai', 900, 2], ['h-viking', 'Elmo viking', 900, 2], ['h-gladiador', 'Elmo de gladiador', 900, 2], ['h-astronauta', 'Capacete de astronauta', 900, 2], ['h-pirata', 'Chapéu de pirata', 600, 2], ['h-noel', 'Gorro do Papai Noel', 500, 2], ['h-bruxo', 'Chapéu de bruxo', 600, 2]]],
  ['oculos', 'acc', 'face', [['o-grau', 'Óculos de grau', 140, 0], ['o-fino', 'Óculos de aro fino', 140, 0], ['o-gatinho', 'Óculos gatinho', 160, 0], ['o-esportivo', 'Óculos esportivo', 180, 0], ['o-esqui', 'Óculos de esqui', 200, 0], ['o-motocross', 'Óculos de motocross', 200, 0], ['o-natacao', 'Óculos de natação', 140, 0], ['o-militar', 'Óculos tático', 220, 0], ['o-3d', 'Óculos 3D', 160, 0], ['o-quadrado', 'Óculos quadradão', 160, 0], ['o-quebrado', 'Óculos remendado', 120, 0], ['o-monoculo', 'Monóculo', 220, 0], ['o-visao', 'Visão noturna', 700, 2]]],
  ['mascara', 'acc', 'face', [['m-cirurgica', 'Máscara cirúrgica', 120, 0], ['m-balaclava', 'Balaclava', 200, 0], ['m-respirador', 'Respirador', 220, 0], ['m-palhaco', 'Máscara de palhaço', 600, 2], ['m-oni', 'Máscara de oni', 700, 2]]],
  ['ouvido', 'acc', 'ear', [['f-bluetooth', 'Fone bluetooth', 160, 0], ['f-fio', 'Fone com fio', 120, 0], ['f-grande', 'Fone grande', 220, 0], ['f-headset', 'Headset', 260, 0], ['f-militar', 'Fone militar', 260, 0], ['f-radio', 'Ponto eletrônico', 180, 0], ['f-abafador', 'Abafador', 180, 0], ['f-brinco', 'Brinco de argola', 140, 0], ['f-alargador', 'Alargador', 140, 0]]],
  ['luva', 'acc', 'hand', [['couro', 'Luva de couro', 180, 0], ['meio', 'Luva sem dedo', 160, 0], ['tatica', 'Luva tática', 220, 0], ['latex', 'Luva de látex', 120, 0], ['obra', 'Luva de obra', 140, 0]]],
  ['cotovelo', 'acc', 'elbow', [['esporte', 'Cotoveleira esportiva', 140, 0], ['skate', 'Cotoveleira de skate', 160, 0], ['tatica', 'Cotoveleira tática', 200, 0], ['volei', 'Cotoveleira de vôlei', 140, 0]]],
  ['joelho', 'acc', 'knee', [['esporte', 'Joelheira esportiva', 140, 0], ['skate', 'Joelheira de skate', 160, 0], ['tatica', 'Joelheira tática', 200, 0], ['volei', 'Joelheira de vôlei', 140, 0]]],
  ['meia', 'acc', 'sock', [['curta', 'Meia curta', 80, 0, ['#e0dccf']], ['media', 'Meia média', 80, 0, ['#e0dccf']], ['longa', 'Meia longa', 100, 0, ['#e0dccf']], ['listrada', 'Meia listrada', 120, 0, ['#e0dccf', '#a8242c']]]],
  ['fantasia', 'chest', 0, [['pm', 'Uniforme da PM', 1200, 2], ['bombeiro', 'Uniforme de bombeiro', 1200, 2], ['fbi', 'Uniforme do FBI', 1200, 2], ['exercito', 'Uniforme do Exército', 1200, 2, VERDE], ['swat', 'Uniforme da SWAT', 1400, 2], ['resgate', 'Uniforme de resgate', 1200, 2], ['cavaleiro', 'Armadura de cavaleiro', 1800, 2], ['samurai', 'Armadura de samurai', 1800, 2], ['tatico', 'Armadura tática', 1800, 2], ['sucata', 'Armadura de sucata', 1600, 2], ['gladiador', 'Fantasia de gladiador', 1600, 2], ['astronauta', 'Traje de astronauta', 1800, 2], ['dino', 'Fantasia de dinossauro', 1500, 2], ['galinha', 'Fantasia de galinha', 1500, 2], ['tubarao', 'Fantasia de tubarão', 1500, 2], ['gorila', 'Fantasia de gorila', 1500, 2], ['esqueleto', 'Fantasia de esqueleto', 1400, 2], ['palhaco', 'Fantasia de palhaço', 1400, 2], ['batebola', 'Fantasia de bate-bola', 1500, 2], ['heroi', 'Fantasia de herói', 1500, 2], ['noel', 'Fantasia de Papai Noel', 1400, 2], ['pirata', 'Fantasia de pirata', 1400, 2], ['mumia', 'Fantasia de múmia', 1400, 2], ['ninja', 'Fantasia de ninja', 1500, 2]]]
];
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const ARTE = { camiseta: { gola: 'cima-polo' }, blusa: { agasalho: 'cima-agasalho', colete: 'cima-colete', obra: 'cima-obra' }, calca: { listra: 'baixo-listra', tatica: 'baixo-tatica', short: 'baixo-short' }, pe: { cano: 'pe-cano' } };
const desenho = (l, p) => l === 'fantasia' ? COR['fa-' + p] : l === 'luva' ? COR['luva-' + p] : l === 'cotovelo' || l === 'joelho' ? COR['prot-' + p] : ARTE[l] ? COR[ARTE[l][p]] : CAB[p];
// uniforme oficial, camuflado e fantasia não aceitam tinta spray
const FIXA = /^(h-(swat|pm|fbi|bombeiro|exercito)|farda|camuflada)$/;
const PECAS = LISTA.flatMap(([l, vaga, ponto, ps]) => ps.map(([p, nome, preco, rar, cor]) => {
  const d = desenho(l, p), c = cor || (d && d.z.map(hex)); if (!c || !c.length) throw new Error('sem cor: ' + l + ' ' + p);
  return ['at_' + l + '_' + p.replace(/^[hofm]-/, '').replace(/-/g, '_'), vaga, nome, c[0], c[1] || c[0], rar, preco, l, p, ponto, l === 'fantasia' || FIXA.test(p) ? 1 : 0];
}));
if (PECAS.length !== 102 || new Set(PECAS.map((q) => q[0])).size !== 102) throw new Error('eram 102 peças, vieram ' + PECAS.length);

if (F === 'sql') {
  const sql = `-- v30.15: preço em moedas das 102 peças que eram grátis em MEU PERSONAGEM. Gerado por node tools/patches/v30.15-pecas-na-loja.js sql
-- APLICAR SÓ NA HORA DE PUBLICAR a v30.15: antes disso a loja do dia sortearia peças que o jogo no ar não conhece.
-- Quem está em skin_vip recebe tudo sozinho (gatilho skin_vip_sync). Pode rodar de novo sem estragar nada.
begin;
insert into public.shop_item_slot (item_id, slot) values
${PECAS.map((q) => `('${q[0]}','${q[1]}')`).join(',\n')}
on conflict (item_id) do update set slot = excluded.slot;
insert into public.coin_prices (item_id, price, active) values
${PECAS.map((q) => `('${q[0]}',${q[6]},true)`).join(',\n')}
on conflict (item_id) do update set price = excluded.price, active = true;
commit;
`;
  fs.writeFileSync(path.join(R, 'supabase/migrations/v30_15_pecas_na_loja.sql'), sql); console.log('sql ok, ' + PECAS.length + ' peças'); process.exit(0);
}

let s = fs.readFileSync(F, 'utf8');
if (s.includes('PECAS102')) throw new Error('v30.15-pecas-na-loja já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 90)); s = s.replace(a, () => b); };

// ---------- as peças ----------
rep('const LOOK = (function () {\n', `// v30.15: as 102 peças que eram grátis em MEU PERSONAGEM. Gerado por tools/patches/v30.15-pecas-na-loja.js
// [id, slot, nome, cor base, detalhe, raridade, preço em moedas, lugar no ateliê, peça do ateliê, ponto do acessório, 1 = não aceita tinta]
const PECAS102 = ${JSON.stringify(PECAS)};
const LOOK = (function () {
`);
rep('  // v29: quem tinha um item repetido fica com o gêmeo e com a peça nova (ver sanitize)\n', `  PECAS102.forEach((q) => {
    const b = q[3], x = { d: q[4], nv: [q[7], q[8]] };
    if (q[9]) x.spot = q[9];
    if (q[10]) x.noTint = 1;
    if (q[1] === "head") x.hideHair = 1;
    ITEMS[q[0]] = I(q[1], "atelie", q[2], q[6], q[5], [b, shade(b, -0.4), shade(b, 0.28)], x);
  });
  // v29: quem tinha um item repetido fica com o gêmeo e com a peça nova (ver sanitize)
`);
// nove pontos de acessório no corpo, uma vaga para cada um
rep('const SLOTS = ["head", "chest", "legs", "feet", "acc1", "acc2", "acc3", "acc4"];', 'const SLOTS = ["head", "chest", "legs", "feet", "acc1", "acc2", "acc3", "acc4", "acc5", "acc6", "acc7", "acc8", "acc9"];');
rep('acc3: "ACESS. 3", acc4: "ACESS. 4" };', 'acc3: "ACESS. 3", acc4: "ACESS. 4", acc5: "ACESS. 5", acc6: "ACESS. 6", acc7: "ACESS. 7", acc8: "ACESS. 8", acc9: "ACESS. 9" };');
rep('for (const z of ["acc1", "acc2", "acc3", "acc4"]) if (!eq[z])', 'for (const z of SLOTS) if (z.indexOf("acc") === 0 && !eq[z])');
rep('back: "back", waist: "belt" };\n', 'back: "back", waist: "belt", ear: "ear", hand: "hand", elbow: "elbow", knee: "knee", sock: "sock" };\n');
rep('  const isOn = (eq, k) => SLOTS.some((s) => eq[s] === k);\n', `  const isOn = (eq, k) => SLOTS.some((s) => eq[s] === k);
  // fantasia cobre o corpo todo. Escolher uma tira o que está na cabeça, para aparecer a cabeça dela; escolher depois uma peça
  // que ela esconderia (calça, tênis, luva, joelheira) tira a fantasia. Chapéu, óculos e fone podem ir por cima: aí aparece o rosto da pessoa.
  const isFan = (k) => !!(k && ITEMS[k] && ITEMS[k].nv && ITEMS[k].nv[0] === "fantasia");
  function wear(eq, k) {
    if (!ITEMS[k]) return eq;
    const r = RSLOT(ITEMS[k]);
    if (isFan(k)) { for (const s of SLOTS) if (eq[s] && ITEMS[eq[s]] && /^(hat|face|ear)$/.test(RSLOT(ITEMS[eq[s]]))) eq[s] = null; }
    else if (isFan(eq.chest) && /^(legs|feet|hand|elbow|knee|sock)$/.test(r)) eq.chest = "jaqueta_preta";
    return equipInto(eq, k);
  }
`);
rep('() => equipInto(d.eq, k));\n            d.coins', '() => wear(d.eq, k));\n            d.coins');
rep('          equipInto(d.eq, k);\n        }\n        tryKeys = [];', '          wear(d.eq, k);\n        }\n        tryKeys = [];');
rep('sanitize, equipInto, drawPreview,', 'sanitize, equipInto, wear, isFan, drawPreview,');

// ---------- loja: a prévia chega perto do lugar novo ----------
rep('? RSLOT(ITEMS[tryKeys[0]]) : "tudo";', '&& !isFan(tryKeys[0]) ? RSLOT(ITEMS[tryKeys[0]]) : "tudo";');
rep('tryKeys.forEach((k) => { if (ITEMS[k]) equipInto(e, k); }); return e; }', 'tryKeys.forEach((k) => { if (ITEMS[k]) wear(e, k); }); if (tryKeys.length === 1 && ITEMS[tryKeys[0]] && ITEMS[tryKeys[0]].spot === "sock") e.legs = "bermuda"; /* calça comprida esconde a meia */ return e; }');

// ---------- vestiário: os lugares novos ----------
rep('z: 1.7, side: "L", req: 0 },\n', `z: 1.7, side: "L", req: 0 },
    { r: "ear", nm: "OUVIDO", y: 0.13, z: 1.7, side: "L", req: 0 },
`);
rep('    { r: "chest", nm: "TRONCO",', `    { r: "hand", nm: "M\\xC3OS", y: 0.55, z: 1.3, side: "L", req: 0 },
    { r: "chest", nm: "TRONCO",`);
rep('{ r: "belt", nm: "CINTURA", y: 0.55, z: 1.3, side: "R", req: 0 },\n', `{ r: "elbow", nm: "COTOVELOS", y: 0.45, z: 1.3, side: "R", req: 0 },
    { r: "belt", nm: "CINTURA", y: 0.55, z: 1.3, side: "R", req: 0 },
`);
rep('    { r: "feet", nm: "P\\xC9S", y: 0.9,', `    { r: "knee", nm: "JOELHOS", y: 0.75, z: 1.4, side: "R", req: 0 },
    { r: "sock", nm: "MEIAS", y: 0.85, z: 1.5, side: "R", req: 0 },
    { r: "feet", nm: "P\\xC9S", y: 0.9,`);
rep('    LOOK.equipInto(ui.eq, k);\n    if (!owns(k))', '    LOOK.wear(ui.eq, k);\n    if (!owns(k))');
rep('    B.append(g);\n  }\n  function equip(k) {', `    B.append(g);
    if (r === "sock") B.append(h("p", "vsNote", "A meia aparece com bermuda ou short."));
    else if (LOOK.isFan(ui.eq.chest)) B.append(h("p", "vsNote", r === "chest" ? "A fantasia cobre o corpo todo. Com chap\\xE9u, \\xF3culos ou fone, aparece o seu rosto." : /^(legs|feet|hand|elbow|knee)$/.test(r) ? "Voc\\xEA est\\xE1 de fantasia: escolher uma pe\\xE7a aqui tira ela." : "Voc\\xEA est\\xE1 de fantasia."));
  }
  function equip(k) {`);
// com 13 lugares, a coluna e o trilho rolam quando a tela é baixa
rep('#vstScr .vsCol.L{left:max(14px,var(--sal),calc(50vw - 560px))}\n', '#vstScr#vstScr :is(.vsCol,.vsRail){overflow-y:auto;scrollbar-width:none;justify-content:flex-start}#vstScr :is(.vsCol,.vsRail)>:first-child{margin-top:auto}#vstScr :is(.vsCol,.vsRail)>:last-child{margin-bottom:auto}#vstScr .vsCol .vsSlot{min-height:44px}#vstScr#vstScr .vsRail button{flex-shrink:0;min-height:40px}\n#vstScr .vsCol.L{left:max(14px,var(--sal),calc(50vw - 560px))}\n');

// redesenhar a lista não volta a rolagem para o começo, e o lugar aberto fica à vista
rep('    L.innerHTML = ""; Rr.innerHTML = ""; rail.innerHTML = "";\n', '    const rola = [L, Rr, rail].map((q) => q.scrollTop);\n    L.innerHTML = ""; Rr.innerHTML = ""; rail.innerHTML = "";\n');
rep('      rail.append(m);\n    });\n', `      rail.append(m);
    });
    [L, Rr, rail].forEach((q, i) => { q.scrollTop = rola[i]; });
    const on = rail.querySelector(".on");
    if (on) rail.scrollTop = Math.max(0, on.offsetTop - (rail.clientHeight - on.offsetHeight) / 2);
`);

// ---------- versão ----------
const antes = s.match(/const QZ_VERSION='([^']+)'/);
if (!antes) throw new Error('QZ_VERSION não encontrada');
rep("const QZ_VERSION='" + antes[1] + "'", "const QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE="(?:[^"\\]|\\.)*"/, () => 'const QZ_NOTE=' + JSON.stringify('102 peças novas na LOJA por moedas: fantasias, uniformes, luvas, fones, joelheiras, meias, chapéus e máscaras.'));
fs.writeFileSync(F, s);
console.log('v' + V + ' ok');
