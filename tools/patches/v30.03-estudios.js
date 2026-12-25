// v30.03: os dois estúdios (só admin) no jogo novo.
// ESTÚDIO DE ROUPA: tela nova em noir/estudio-roupa.js, na grade do personagem noir; noir/pecas-estudio.js põe a peça no jogo (e converte as antigas).
// ESTÚDIO DE ARMAS: trabalha em cima do desenho das armas noir; a skin aparece na partida ponto por ponto (noir/pinturas.js).
// Uso: node tools/patches/v30.03-estudios.js index.html [versão]   (em cima da v30.02; no fim roda tools/noir/monta.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2] || 'index.html', V = process.argv[3] || '30.03', DIR = path.join(__dirname, 'v30.03-estudios'), ANT = path.join(__dirname, 'v29.74-arma-animada');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('AEST v30.03')) throw new Error('já aplicado');
const le = (d, f) => fs.readFileSync(path.join(d, f), 'utf8').trim();
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };

// ---------- armas: núcleo, tela e css ----------
const extras = JSON.stringify(JSON.parse(le(path.join(__dirname, 'v29.68-estudio-armas'), 'extras.json'))).replace(/</g, '\\u003c'), tela = (d) => le(d, 'tela.js').replace('/*EXTRAS*/[]', () => extras);
rep(le(ANT, 'nucleo.js'), le(DIR, 'nucleo.js'));
rep(tela(ANT), tela(DIR));
rep(le(ANT, 'estudio.css'), le(DIR, 'estudio.css'));

// ---------- roupa: o catálogo continua no bloco do estúdio antigo; a tela agora é a de noir/estudio-roupa.js ----------
rep('    if (fromNet && n) { try { LOOK.checkUnlocks(); LOOK.apply(); } catch (e) {} }', '    if (window.PECAEST) PECAEST.todas(); // no personagem novo\n    if (fromNet && n) { try { LOOK.checkUnlocks(); LOOK.apply(); } catch (e) {} }');
rep('  function open() {\n    if (!R) build();\n    st.on = 1;', '  const novo = () => !!(window.ESTROUPA && ATELIE.lig() && ATELIE.cx()); // sem o motor noir (?noir=0) vale a tela antiga\n  const loja = () => { st.tab = "shop"; open(1); };\n  function open(so) {\n    if (so !== 1 && novo()) return ESTROUPA.abre();\n    if (!R) build();\n    st.on = 1;');
rep('b.dataset.t === "armas" ? window.ARM && ARM.estudio && ARM.estudio() : tab(b.dataset.t));', 'b.dataset.t === "armas" ? window.ARM && ARM.estudio && ARM.estudio() : b.dataset.t === "draw" && novo() ? (close(), ESTROUPA.abre()) : tab(b.dataset.t));');
rep('  function load(o) {', '  function load(o) {\n    if (o.px && o.px.v === 2) return say("Pe\\xE7a do personagem novo: abra o jogo sem ?noir=0 para mexer nela.", 1);');
rep('      b.append(miniCanvas(o.px.rows, palOf(o.c)));', '      b.append(o.px.rows ? miniCanvas(o.px.rows, palOf(o.c)) : PECAEST.mini(o));');
rep('    if (it && it.px) { const P = palOf(', '    if (it && it.px && it.px.rows) { const P = palOf(');
rep('      if (it.px || D.map) out.push([k,', '      if (it.px ? it.px.rows : D.map) out.push([k,');
rep('  window.STUDIO = { open, close,', '  window.STUDIO = { open, loja, close,');

// ---------- TESTAR NO JOGO dos dois estúdios: numa fase de verdade (opt.fase), no modo infinito, sem valer nada na conta ----------
rep('    MAPA.VIDA.ondas(j.ondas);\n    const mi = instala(j);', '    if (opt.fase) HIST.escolhe("inf");\n    MAPA.VIDA.ondas(opt.fase ? null : j.ondas);\n    const mi = opt.fase ? MAPS.findIndex((q) => q.id === opt.fase) : instala(j);');
rep('    S.period = j.periodo;\n    S.matchSeed = (Math.random() * 2147483646 | 0) + 1;', '    S.period = opt.fase ? "noite" : j.periodo;\n    S.matchSeed = (Math.random() * 2147483646 | 0) + 1;');
rep('    if (opt.sala != null && opt.sala !== j.inicio) {', '    if (!opt.fase && opt.sala != null && opt.sala !== j.inicio) {');
rep('    const v = ST.modo === "teste" ? ST.volta : null;\n    sai();', '    const v = ST.modo === "teste" ? ST.volta : null;\n    if (ST.modo === "teste" && ST.opt && ST.opt.fase) HIST.escolhe(null);\n    sai();');
rep('      if (modoRun === "inf" && !infOk(m)) modoRun = "camp";\n      if (window', '      if (modoRun === "inf" && !infOk(m) && !MAPA_ON) modoRun = "camp";\n      if (window');

// ---------- online: o parceiro veste peça do estúdio que este aparelho ainda não conhecia; quando o catálogo chega, confere de novo o que ele mandou ----------
rep('    (st.lk = st.lk || {})[who] = lkLimpa(d);', '    (st.lkR = st.lkR || {})[who] = d;\n    (st.lk = st.lk || {})[who] = lkLimpa(d);');
rep('  function lkManda(ja) {', `  function lkDeNovo() {
    for (const k in st.lkR || {}) st.lk[k] = lkLimpa(st.lkR[k]);
    if (st.L) lkVeste(st.L.members);
    lkVeste(st.members);
    for (const m of st.members || []) { const b = m.slot !== st.me && pup(m.slot); if (b) { b.noVisual = m.no || ATELIE.limpa(ROUPEIRO.converte(m.look, m.eq, m.tint)); b.auT = ROUPEIRO.raro(m.eq); } }
    paint();
  }
  function lkManda(ja) {`);

rep('    st.lk = {}; st.lkJ = ""; st.vest = 0;', '    st.lk = {}; st.lkR = {}; st.lkJ = ""; st.vest = 0;');
rep('    vestiario, trocou, puppets,', '    vestiario, trocou, lkDeNovo, puppets,');

// ---------- arquivos novos ----------
const tag = (n) => { const m = s.match(new RegExp('<script src="noir/' + n + '\\.js\\?v=([^"]*)"></script>')); if (!m) throw new Error('sem a tag de ' + n); return m; };
let m = tag('atelie'); rep(m[0], '<script src="noir/pecas-estudio.js?v=' + m[1] + '"></script>' + m[0]);
m = tag('acessorios'); rep(m[0], m[0] + '<script src="noir/estudio-roupa.js?v=' + m[1] + '"></script>');

m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='O jogo agora recebe roupas, acessórios e skins de arma novas no visual novo'");
fs.writeFileSync(F, s);
console.log('ok', m[1], '->', V);
if (path.resolve(F) === path.join(__dirname, '../../index.html')) require('../noir/monta.js');
