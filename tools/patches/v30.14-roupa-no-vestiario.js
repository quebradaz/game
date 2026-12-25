// v30.14: cada coisa no seu lugar.
// - MEU PERSONAGEM (noir/provador.js) = rosto, corpo, cabelo, barba e cores. VESTIÁRIO = roupas e acessórios que a pessoa tem. LOJA = onde se compra.
//   A aba CORPO do vestiário e a APARÊNCIA da tela de habilidades abrem MEU PERSONAGEM; o vestiário ganhou o atalho LOJA.
// - LOJA: provador e miniaturas maiores, e a prévia chega perto da parte do corpo onde a peça fica (MANEQUIM.perto). Vale também em LENDÁRIOS.
// Uso, na raiz: node tools/patches/v30.14-roupa-no-vestiario.js index.html [versão-nova]
const fs = require('fs');
const F = process.argv[2] || 'index.html', V = process.argv[3] || '30.14';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('MANEQUIM.perto(')) throw new Error('v30.14-roupa-no-vestiario já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 90)); s = s.replace(a, () => b); };
const corta = (a, b, novo) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('trecho não encontrado: ' + a.slice(0, 90)); s = s.slice(0, i) + novo + s.slice(j); };

// ---------- nomes ----------
rep('id="lbPers">PERSONAGEM<', 'id="lbPers">VESTIÁRIO<');
rep('id="bPfChar">PERSONAGEM<', 'id="bPfChar">VESTIÁRIO<');
rep('<button data-t="look">APARÊNCIA</button><button data-t="inv">INVENTÁRIO</button>', '<button data-t="look">PERSONAGEM ›</button><button data-t="inv">VESTIÁRIO ›</button>');
rep('"Pode mudar tudo depois em PERSONAGEM. Roupas e acess\\xF3rios s\\xE3o s\\xF3 visual."', '"Depois: rosto, corpo e cabelo mudam em PERSONAGEM; roupas e acess\\xF3rios, no VESTI\\xC1RIO e na LOJA."');
rep('melhorias ficam em PERSONAGEM \\u203A HABILIDADES', 'melhorias ficam em VESTI\\xC1RIO \\u203A HABILIDADES');

// ---------- vestiário ----------
rep('<button class="vsTab" data-t="corpo">CORPO</button><button class="vsTab" data-t="sets">CONJUNTOS</button>', '<button class="vsTab" data-t="sets">CONJUNTOS</button><button class="vsTab sk" data-t="corpo">ROSTO E CORPO ›</button><button class="vsTab sk" data-t="loja">LOJA ›</button>');
rep('#vstScr .vsTabs .vsTab.sk{display:none}', '#vstScr .vsTabs{flex:1 1 auto;min-width:0;overflow-x:auto;scrollbar-width:none}#vstScr .vsTabs .vsTab{flex:none}#vstScr .vsTabs .vsTab[data-t=skill],#vstScr .vsStyle{display:none}');
rep(`  function tab(t) {
    sfx("swap");
`, `  function tab(t) {
    sfx("swap");
    // rosto, corpo e cabelo são de MEU PERSONAGEM, que abre por cima e volta para cá
    if (t === "corpo") { if (window.PROVADOR) PROVADOR.abre(() => { if (!ui.on) return; measure(); layout(); paintSlots(); if (R.classList.contains("edit")) drawer(); }); return; }
    if (t === "loja") { commit(); ui.on = 0; document.body.classList.remove("vstOn"); R.classList.add("hidden"); msTab = "skin"; showMShop(); return; }
`);
rep('    if (ui.tab === "corpo") { H.querySelector("b").textContent = "CORPO"; H.querySelector("span").textContent = LOOK.bodyName(ui.look.body) + " \\xB7 fixo da conta"; return bodyTab(B); }\n', '');
rep('SLR[ui.slot] || (ui.tab === "corpo" ? SLR.hat : ui.tab === "sets"', 'SLR[ui.slot] || (ui.tab === "sets"');
corta('  function bodyTab(B) {', '  function setsTab(B) {', '');
rep(`    LOOK.sanitize(d);
    SAVE.save();
    try { for (const k in AVA) delete AVA[k]; } catch (e) {}
  }

  // ---------- medidas e câmera`, `    LOOK.sanitize(d);
    SAVE.save();
    if (window.ROUPEIRO) ROUPEIRO.confere();
    try { for (const k in AVA) delete AVA[k]; } catch (e) {}
  }

  // ---------- medidas e câmera`);
rep(`    addEventListener("keydown", (e) => {
      if (!ui.on) return;
      if (e.key === "Escape") { e.preventDefault(); if (!R.querySelector(".vsPhoto")`, `    addEventListener("keydown", (e) => {
      if (!ui.on || window.PROVADOR && PROVADOR.on) return;
      if (e.key === "Escape") { e.preventDefault(); if (!R.querySelector(".vsPhoto")`);
rep(`    if (!st.vest) return;
    if (VST.ui.on)`, `    if (!st.vest) return;
    if (window.PROVADOR && PROVADOR.on) PROVADOR.fecha();
    if (VST.ui.on)`);

// ---------- tela de habilidades: as outras duas abas são atalhos ----------
rep(`document.querySelectorAll("#lkTabs button").forEach((b) => b.onclick = () => { ui.tab = b.dataset.t; SFX.swap && SFX.swap(); refresh(); });`,
`document.querySelectorAll("#lkTabs button").forEach((b) => b.onclick = () => {
      SFX.swap && SFX.swap();
      if (b.dataset.t === "look" && window.PROVADOR) return PROVADOR.abre(() => {});
      if (b.dataset.t === "inv" && window.VST) { commit(); stop(); return VST.open(ui.from); }
      ui.tab = b.dataset.t;
      refresh();
    });`);
rep(`    if (wasCreate && typeof acctBodyLock === "function") acctBodyLock(d.look.body);
    sanitize(d);
    SAVE.save();
`, `    if (wasCreate && typeof acctBodyLock === "function") acctBodyLock(d.look.body);
    sanitize(d);
    SAVE.save();
    if (window.ROUPEIRO) ROUPEIRO.confere();
`);

// ---------- loja: provador grande, por área ----------
rep('b.onclick = () => { sub = id; SFX.swap && SFX.swap(); showMShop(); };', 'b.onclick = () => { sub = id; tryKeys = []; SFX.swap && SFX.swap(); showMShop(); };');
rep('let tryKeys = [], tryRaf = 0, tryFace = 1, tryName = "";', `let tryKeys = [], tryRaf = 0, tryFace = 1, tryName = "", tryLonge = 0;
  const AREA = { head: "hat", chest: "chest", legs: "legs", feet: "feet" };
  /** parte do corpo que a prévia mostra: a da peça provada; sem peça, a da aba aberta */
  function tryArea() {
    if (tryLonge) return "tudo";
    if (tryKeys.length) return tryKeys.length === 1 && ITEMS[tryKeys[0]] ? RSLOT(ITEMS[tryKeys[0]]) : "tudo";
    return msTab === "skin" && AREA[sub] || "tudo";
  }`);
rep('document.querySelectorAll("#msGrid .msItem.try")', 'document.querySelectorAll("#mshop .try")');
rep(`      off.onclick = () => tryOn(tryKeys, null);
      box.append(off);
    }`, `      off.onclick = () => tryOn(tryKeys, null);
      box.append(off);
    }
    const lg = h("button", "tryOff", tryLonge ? "VER DE PERTO" : "CORPO INTEIRO");
    lg.onclick = () => { tryLonge = tryLonge ? 0 : 1; SFX.swap && SFX.swap(); tryInfo(); };
    if (tryLonge || tryArea() !== "tudo") box.append(lg);`);
rep(`    const n = animFrames("Idle"), f = Math.floor((performance.now() - tryT0) / animMs("Idle")) % n;
    drawPreview(cv, { eq: tryEq(), anim: "Idle", frame: f, scale: 2, face: tryFace });
`, `    const d = D(), eq = tryEq();
    MANEQUIM.perto(cv, d.look, eq, d.tint, tryArea(), tryFace);
`);
rep('  const tryT0 = performance.now();\n', '');
rep('sanitize, equipInto, drawPreview, open, wire, shopGrid,', 'sanitize, equipInto, drawPreview, open, wire, shopGrid, tryOn, tryInfo,');
rep('$("mshop").classList.toggle("zcOn", msTab === "zc" || msTab === "lend");', '$("mshop").classList.toggle("zcOn", msTab === "zc" || msTab === "lend");\n  $("mshop").classList.toggle("lgOn", msTab === "lend");');
rep(`Toque no preço e depois em CONFIRMAR.";
    UI.show("mshop");`, `Toque no preço e depois em CONFIRMAR.";
    UI.show("mshop");
    LOOK.tryInfo();`);
rep('LOOK.thumb(c, [c.dataset.lg], { full: !!c.dataset.full }));', `LOOK.thumb(c, [c.dataset.lg], { full: !!c.dataset.full }));
    if (root.id === "msZcBox") root.querySelectorAll(".lgCard").forEach((c) => c.addEventListener("click", (e) => { if (!e.target.closest("button")) LOOK.tryOn([c.querySelector("canvas").dataset.lg], c); }));`);
rep('#mshop.zcOn .msStage,#mshop.zcOn .msGrid{display:none!important}', '#mshop.zcOn:not(.lgOn) .msStage,#mshop.zcOn .msGrid{display:none!important}');

const css = `/* ==== LOJA v30.14: provador grande e por área, miniaturas maiores ==== */
#mshop .panel{height:calc(var(--tela) - 12px)}
.msStage{flex:0 0 clamp(270px,27%,340px)}
#msPrev{width:100%;height:auto;flex:1 1 0;min-height:0}
.msTry{flex:0 0 auto;min-height:74px;width:100%;flex-direction:row;flex-wrap:wrap;justify-content:center;align-content:flex-start;gap:3px 8px}
.msTry :is(b,p){width:100%}
.msTry .tryOff{min-height:30px}
#mshop .msTry i{width:100%}
#mshop .msGrid{grid-template-columns:repeat(auto-fill,minmax(164px,1fr))}
#mshop .lkShopItem canvas,#mshop .lkKit canvas{width:124px;height:124px}
#mshop .lgCard{cursor:pointer}#mshop .lgCard.try{border-color:var(--sangue,#b1422c)}
@media (max-height:500px){
  .msStage{flex-basis:clamp(168px,26%,230px)}
  .msStage .stH{display:none}
  .msTry{min-height:0}
  #mshop .msTry i{display:none}
  #mshop .flBar{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#mshop .flBar>*{flex:none}
  #mshop .msGrid{grid-template-columns:repeat(auto-fill,minmax(112px,1fr))}
  #mshop .lkShopItem canvas,#mshop .lkKit canvas{width:88px;height:88px}
}
@media (max-width:700px){.msStage{flex-basis:clamp(130px,27%,190px)}}
`;
rep('@media (max-width:700px){.msStage{flex-basis:116px}#msPrev{width:108px;height:108px}.msStage .stH{font-size:11px}.msTry b{font-size:11px}}\n@media (max-width:560px){.msStage{display:none}}\n', css + '@media (max-width:560px){.msStage{display:none}}\n');

// ---------- versão ----------
const antes = s.match(/const QZ_VERSION='([^']+)'/);
if (!antes) throw new Error('QZ_VERSION não encontrada');
rep("const QZ_VERSION='" + antes[1] + "'", "const QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE="(?:[^"\\]|\\.)*"/, () => 'const QZ_NOTE=' + JSON.stringify('Roupas e acessórios agora ficam no VESTIÁRIO e na LOJA; PERSONAGEM é só rosto, corpo e cabelo. E a loja mostra cada peça de perto.'));
fs.writeFileSync(F, s);
console.log('v' + V + ' ok');
