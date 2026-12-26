// v30.27: sai do código o que o visual novo já tinha substituído e continuava escondido por baixo.
//   1) menu "muro da quebrada" (v29.16): placas, rebites, ícones e o movimento com o mouse. Quem desenha o menu é noir/menus.js;
//   2) telas CAMPANHAS e ESCOLHE A QUEBRADA: quem mostra os capítulos é noir/menus.js (capitulos). Fica só o painel do mapa (#mapZoom);
//   3) criação e guarda-roupa antigos da tela #creator: hoje são noir/provador.js e o VESTIÁRIO. Fica a aba HABILIDADES;
//   4) as regras de CSS dessas telas e as que não apontam para nada (lista em v30.27-menu-antigo/css.json).
// Uso: NODE_PATH=<pasta com acorn e eslint-scope> node tools/patches/v30.27-menu-antigo.js index.html [versão]; depois node tools/noir/monta.js
"use strict";
const fs = require("fs"), path = require("path"), { troca } = require("../noir/cortes.js"), { poda, usos } = require("../noir/poda.js");
const F = process.argv[2] || "index.html", V = process.argv[3] || "30.27", D = path.join(__dirname, "v30.27-menu-antigo"), RAIZ = path.join(__dirname, "../.."); let h = fs.readFileSync(F, "utf8");
const rep = (a, b) => { const n = h.split(a).length - 1; if (n !== 1) throw new Error(n + "x: " + a.slice(0, 90)); h = h.replace(a, () => b); };
/** troca o que vai do começo de a até antes de b */
const entre = (a, b, t) => { const i = h.indexOf(a), j = h.indexOf(b, i); if (i < 0 || j < 0 || h.indexOf(a, i + 1) >= 0) throw new Error("trecho: " + a.slice(0, 90)); h = h.slice(0, i) + t + h.slice(j); };

rep(/const QZ_VERSION='[^']+'/.exec(h)[0], `const QZ_VERSION='${V}'`);
rep(/QZ_NOTE='[^']*'/.exec(h)[0], "QZ_NOTE='O menu antigo, que ficava escondido por baixo do novo, saiu do jogo.'");

// ---------- telas de mapas ----------
rep(', art: "media/a/68ea14bdfca0.webp", blurb:', ', blurb:');
entre('<div id="campaign" class="screen shadeFull hidden">', '<div id="select" class="screen shadeFull hidden">', "");
entre('  <div class="selHead"><div class="h2 yo"><small id="selCamp">', '  <div id="mapZoom" class="hidden"', "");
rep('"title", "campaign", "select"', '"title", "select"');
rep('  buildCampaign();\n  UI.show("campaign");\n};\n$("bProfile")', '  UI.show("select");\n};\n$("bProfile")');
entre('$("bBack1").onclick = () => {', '$("mzBack").onclick', "");
rep('$("bBack1").addEventListener("click", () => COOP.closeMap(true));\n', "");
rep('"button, .btn, .card, .cpCard, [data-act]', '"button, .btn, [data-act]');
entre("const NEXT_CAMPAIGN = ", "let curCamp = 0;", "");
entre("function buildCampaign() {", "const mmss = ", "");
entre("function buildSelect() {", "function cardsScroll(", `/** antes de mostrar os capítulos (noir/menus.js): o mapa escolhido tem que estar aberto */
function buildSelect() {
  S.period = CONFIG.periods[TITLE.cur] ? TITLE.cur : "noite";
  const ord = campMaps(curCamp);
  if (!unlocked(S.mi) || ord.indexOf(S.mi) < 0) S.mi = ord[0];
}
`);

// ---------- #creator: só HABILIDADES ----------
rep('<h3 class="yo" id="lkTitle">PERSONAGEM</h3>', '<h3 class="yo">HABILIDADES</h3>');
rep('<button data-t="skill">HABILIDADES</button></div>', '<button data-t="skill" class="on">HABILIDADES</button></div>');
rep('<div class="panel wide lkPanel">', '<div class="panel wide lkPanel skMode">');
entre('      <div class="lkLeft">', '      <div class="lkRight" id="lkRight">', "");
rep('<button class="btn alt yo hidden" id="lkCancel">CANCELAR</button><button class="btn yo" id="lkOk">', '<button class="btn yo" id="lkOk">');
rep('LOOK.open("edit", "title", "skill")', 'LOOK.open("title")');
rep('LOOK.open("edit", ui.from, "skill")', "LOOK.open(ui.from)");
rep(' if (window.VST) VST.open("title"); else open("edit", "title"); };', ' VST.open("title"); };');
rep(' if (window.VST) VST.open("profile"); else open("edit", "profile"); };', ' VST.open("profile"); };');
h = troca(h, {
  "LOOK.refresh": 'function refresh() { const R = $$("lkRight"); R.innerHTML = ""; renderSkillTree(R, refresh); }',
  "LOOK.open": 'function open(from) { ui.from = from || "title"; UI.show("creator"); refresh(); } // a tela HABILIDADES; from = para onde o PRONTO volta',
  "LOOK.close": 'function close() { SAVE.save(); if (ui.from === "profile") showProfile(); else UI.show("title"); }',
  "LOOK.ui": '{ from: "title", look: null, eq: null }',
});
entre('    $$("lkOk").onclick = () => { SFX.buy', '    const bt = $$("bChar");', `    $$("lkOk").onclick = () => { SFX.buy && SFX.buy(); close(); };
    document.querySelectorAll("#lkTabs button").forEach((b) => b.onclick = () => {
      SFX.swap && SFX.swap();
      if (b.dataset.t === "look") return PROVADOR.abre(() => {});
      if (b.dataset.t === "inv") return VST.open(ui.from);
    });
`);

// ---------- menu "muro da quebrada" ----------
entre('    document.body.classList.add("qm");', "    // placas: ordem", "");
rep("// placas: ordem (o que mais se usa primeiro), ícones e quebra de linha", "// ordem dos botões e lugar da etiqueta viva; o desenho é de noir/menus.css");
rep('const R = T.querySelector(".tRow"), map = { bOnline: "online", bFriends: "amigos", bEco: "passe", bMShop: "loja", bChar: "personagem", bProfile: "perfil", bRank: "ranking", bSet: "ajustes" };', 'const R = T.querySelector(".tRow");');
rep('"bZc", "|", "bChar"', '"bZc", "bChar"');
rep('      if (id === "|") { const br = document.createElement("i"); br.className = "qmBr"; R.append(br); continue; }\n', "");
rep('      if (map[id] && !b.querySelector(".qmIco")) b.insertAdjacentHTML("afterbegin", px(ICO[map[id]]));\n', "");
rep('    $q("bHelp").insertAdjacentHTML("afterbegin", px(ICO.ajuda));\n    $q("bFeed").insertAdjacentHTML("afterbegin", px(ICO.feedback));\n', "");
rep("    // toque: respingo + vibração", "    // toque: vibração");
rep('      if (b.id === "bPlay") splash(e.clientX, e.clientY, 12, ["#ff4a3a", "#ffd84a", "#8e1611"]);\n      else if (b.closest(".tRow")) splash(e.clientX, e.clientY, 6, ["#8be04e", "#ffd84a", "#e8e2cf"]);\n', "");
entre("    // profundidade: logo, menu e fundo andam um pouco com o mouse", "    setInterval(tags, 1500);", "");
entre("  // ---------------------------------------------------------------- respingo de tinta onde tocou", "  // ---------------------------------------------------------------- menu principal", "");
for (const n of ["online", "amigos", "passe", "loja", "personagem", "perfil", "ranking", "ajustes", "ajuda", "feedback"]) rep(new RegExp("\\n    " + n + ': \\["[.a-z]{12}",[^\\n]*\\],').exec(h)[0], "");

// ---------- estúdio de roupa antigo ----------
// Quem desenha roupa é noir/estudio-roupa.js. Do antigo ficam o catálogo, a LOJA DO DIA dos jogadores e o painel que comanda ela (só admin).
entre("  // ---------- estado do editor ----------", "  function checkAdmin() {", `  // ---------- painel da LOJA DO DIA ----------
  const st = { on: 0, admin: null };
  let R = null, msg = null;
  function build() {
    R = h("div", "stuScr hidden");
    R.id = "stuScr";
    R.innerHTML = '<div class="stuTop"><b>EST\xDADIO</b><div class="stuTabs"><button data-t="roupa">ROUPA</button><button class="on">LOJA DO DIA</button><button data-t="armas">ARMAS</button></div><span id="stuMsg"></span>' +
      '<button id="stuX" class="stuX" aria-label="Fechar">\xD7</button></div><div class="stuBody stuShop" id="stuShop"></div>';
    document.body.append(R);
    msg = $("stuMsg");
    $("stuX").onclick = close;
    R.querySelector("[data-t=roupa]").onclick = () => { close(); ESTROUPA.abre(); };
    R.querySelector("[data-t=armas]").onclick = () => ARM.estudio();
    document.addEventListener("keydown", (e) => { if (st.on && e.key === "Escape" && !/INPUT|SELECT/.test(e.target.tagName)) { e.preventDefault(); e.stopPropagation(); close(); } }, true);
  }
  function say(t, bad) { if (msg) { msg.textContent = t || ""; msg.className = bad ? "bad" : ""; } }
`);
entre("  const novo = () => !!(window.ESTROUPA && ATELIE.lig()", "  function btn() {", `  const open = () => ESTROUPA.abre();
  function loja() {
    if (!R) build();
    st.on = 1;
    R.classList.remove("hidden");
    document.body.classList.add("stuOn");
    say("");
    checkAdmin().then(() => SHOP.open());
  }
  function close() {
    st.on = 0;
    if (R) R.classList.add("hidden");
    document.body.classList.remove("stuOn");
    try { if (/[?&]estudio\\b/.test(location.search)) history.replaceState(null, "", location.pathname); } catch (e) {}
  }
`);
rep("window.STUDIO = { open, loja, close, register, fetchCatalog, st, SL, palOf, toItem, tab, SHOP, flat, genPalettes, ramp };", "window.STUDIO = { open, loja, close, register, fetchCatalog, st, toItem };");

// ---------- o que ficou sem ninguém chamar ----------
// (o que só os testes de tools/qa chamam fica, como na v30.11)
const le = (d, a = "", b = "") => fs.readdirSync(path.join(RAIZ, d)).filter((f) => /\.js$/.test(f) && !/lista/.test(f)).map((f) => usos(a + fs.readFileSync(path.join(RAIZ, d, f), "utf8").replace(/^#!.*/, "") + b));
const fora = le("noir").concat(le("tools/qa", "(async () => {", "\n})()")).join("\n");
const p = poda(h, { fora, aprova: [] }); h = p.html;
if (process.env.TIRADOS) fs.writeFileSync(process.env.TIRADOS, JSON.stringify([p.tirados, p.duvida], null, 1));

// ---------- CSS ----------
// classes e ids das telas que saíram, e as que já não existiam em lugar nenhum. Nome montado aos pedaços (nr2, r4, p3, q4, dyoff, ptarde, st-fora...) não entra.
const MORTOS = ("qm qmBr qmRiv qmArr qmPDrip qmSpl campaign cpCard cpList cpShade cpTx cpK cpN cpP cpBar cpGo cpQ cpSoon cpTil cards card maps cardsWrap cArr selFoot chars " +
  "lkLeft lkPrev lkPose lkSlots lkSlotsR lkSlot lkRow lkLab lkVal lkSw lkChips lkChip lkNote lkGrid lkItem lkShopB lkBodyB lkBodyC lkWarn lkFixed flCount " +
  "ghostL ghostR titleWrap credit rIn pbDir phWrap phTop phNav phKeys pips dbgTag hudtxt skNode skT skHead invBar ecLv zcHd lbHub vsRow vsDots vsNames hqN ceEsc ceSub ceSkip " +
  "stuL stuR stuSlots stuList stuSlot stuItem stpublicado stfora strascunho stuC stuTools stuTool stuSep stuPal stuSw stuCols stuCol stuHint stuPvW stuPv stuAnims stuRow stuForm stuId stuBtns stuSheet " +
  "stuCanvasW stuPad stuEd stuZl stuGhost stuSpd stuLayers stuLayer stuEye stuLName stuLMv stuOp stuTime stuFrames stuFrame stuTip stuGen stuWheel stuWRow stuWPrev stuPalGrid stuPalCard stuPals stuHelp st-publicado st-fora").split(" ");
{ const r = require("../noir/css-morto.js").tira(h, MORTOS); h = r.html; console.log("css: " + r.regras + " regras, " + r.bytes + " letras"); }
const css = path.join(D, "css.json"); // regras do menu antigo que o visual novo já cobre inteiras: saíram as que não mudam nada na tela (ver tools/noir/css-coberto.js)
if (fs.existsSync(css)) for (const [a, b] of JSON.parse(fs.readFileSync(css, "utf8"))) rep(a, b);

// não pode sobrar nada apontando para o que saiu
const semCss = h.replace(/<style[\s\S]*?<\/style>/g, "");
for (const n of ["buildCampaign", "NEXT_CAMPAIGN", "mapCards", "cardsScroll", "qmSpl", "qmArr", "lkPrev", "lkPose", "renderInvTab", "renderLookTab", "cpCard", "media/estudio", "stuDraw"]) if (semCss.includes(n)) throw new Error("ainda cita " + n);
fs.writeFileSync(F, h); console.log("ok v" + V + ", " + h.length + " letras");
