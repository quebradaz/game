/* v30.15: controles que não congelam e jogo mais leve no celular. Uso, na raiz e em cima da v30.13 ou da v30.14: node tools/patches/v30.15-celular.js index.html [versão]
   A parte do desenho está em noir/ (motor.js, leve.js, hud.js, ponte.js, caixa.js, toque.js); aqui ficam o toque e o laço. */
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.15"; let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
s = s.replace(/const QZ_VERSION='[^']*';/, () => "const QZ_VERSION='" + V + "';").replace(/const QZ_NOTE='[^']*';/, () => "const QZ_NOTE='No celular os controles não congelam mais e o jogo ficou mais leve';");

// 1) dedo que já estava na tela volta a mandar no direcional. Antes, depois de cena, loja, pausa ou giro da tela, o direcional ficava morto até tirar o dedo e pôr de novo
rep(`function tcMove(id, x, y) {
  [x, y] = rotPt(x, y);
  const P_ = S.input.ptr;`, `const TC_NO = new Set(); // dedos que começaram num botão: não viram direcional
/** Dedo solto do direcional, mas ainda na tela: assume de novo de onde ele está. Não calibra, porque ele já pode ter saído do lugar em que tocou. */
function tcAdopt(id, x, y, target) {
  if (S.mode !== "play" || S.shopOpen || TC_NO.has(id) || window.CINE && CINE.on) return;
  if (target && target.closest && !target.closest(".stZone") && target.closest(TC_SKIP + ",.screen") && target.getClientRects().length) return; // ainda em cima de um botão ou de uma tela aberta
  if (!tcDown(id, x, y, null)) TC_NO.add(id);
}
function tcMove(id, x, y, target) {
  if (sticks.L.id !== id && sticks.R.id !== id && !(S.input.ptr && S.input.ptr.id === id)) return target ? tcAdopt(id, x, y, target) : void 0;
  [x, y] = rotPt(x, y);
  const P_ = S.input.ptr;`);
rep(`      for (const t of tList(e.changedTouches)) if (tcDown("t" + t.identifier, t.clientX, t.clientY, t.target)) took = true;`, `      for (const t of tList(e.changedTouches)) {
        const id = "t" + t.identifier;
        TC_NO.delete(id);
        TOQ.set(id, { x: t.clientX, y: t.clientY, junto: e.touches.length > 1 });
        if (tcDown(id, t.clientX, t.clientY, t.target)) took = true;
        else if (S.mode === "play" && !S.shopOpen) TC_NO.add(id);
      }`);
rep(`      for (const t of tList(e.changedTouches)) tcMove("t" + t.identifier, t.clientX, t.clientY);`, `      for (const t of tList(e.changedTouches)) tcMove("t" + t.identifier, t.clientX, t.clientY, t.target);`);

// outro dedo na metade esquerda (errou um botão, encostou a mão) tirava o direcional do polegar, que ficava morto. Só troca de dono quem toca em cima do próprio direcional
rep(`  if (s.id !== null && s.id !== id) stickClear(side);
  s.id = id;`, `  if (s.id !== null && s.id !== id) {
    if (d > R * 1.4) return false;
    stickClear(side);
  }
  s.id = id;`);

// 2) o iPhone não manda "click" do segundo dedo: com o polegar no direcional, PAUSA, MAPA e ADIANTAR não respondiam
rep(`const pTouch = (e) =>`, `const TOQ = new Map(), CLK = { b: null, t: 0, fez: null, fezT: 0 };
/** Toque com outro dedo na tela: se o navegador não mandar o click do botão em 80 ms, manda daqui; e se o dele chegar depois, não vale duas vezes. */
function toqueJunto(e, t) {
  const o = TOQ.get("t" + t.identifier);
  TOQ.delete("t" + t.identifier);
  if (!o || e.type !== "touchend" || S.mode !== "play" || !(o.junto || e.touches.length) || Math.hypot(t.clientX - o.x, t.clientY - o.y) > 24) return;
  const b = t.target && t.target.closest && t.target.closest("button"), t0 = performance.now();
  if (!b || b.disabled) return;
  setTimeout(() => {
    if (CLK.b === b && CLK.t >= t0 || !b.isConnected) return;
    CLK.fez = b;
    CLK.fezT = performance.now();
    b.click();
  }, 80);
}
addEventListener("click", (e) => {
  if (!e.isTrusted) return;
  const b = e.target && e.target.closest && e.target.closest("button");
  if (b && CLK.fez === b && performance.now() - CLK.fezT < 600) {
    CLK.fez = null;
    e.stopImmediatePropagation();
    e.preventDefault();
    return;
  }
  CLK.b = b;
  CLK.t = performance.now();
}, true);
// pinça e zoom por engano com os dois polegares: a tela aumentava e os controles saíam do lugar
for (const n of ["gesturestart", "gesturechange"]) addEventListener(n, (e) => { if (S.mode === "play") e.preventDefault(); }, { passive: false });
const pTouch = (e) =>`);
rep(`      for (const t of tList(e.changedTouches)) tcUp("t" + t.identifier);
      tcSync(tAlive(e));`, `      for (const t of tList(e.changedTouches)) {
        tcUp("t" + t.identifier);
        TC_NO.delete("t" + t.identifier);
        toqueJunto(e, t);
      }
      const vivos = tAlive(e);
      tcSync(vivos);
      for (const id of TOQ.keys()) if (!vivos.has(id)) TOQ.delete(id);`);

// 3) a correção de "tela girada" se enganava com botão que anda junto com a câmera (o aviso de comprar): o direcional passava a responder de lado
rep(`    if (zn) calibrate(x, y, zn);
    else if (b) calibrate(x, y, b);`, `    if (zn) calibrate(x, y, zn);
    else if (b && b.classList.contains("tbtn")) calibrate(x, y, b);`);
rep(`    CAL.rot = false;
    return;
  }`, `    CAL.rot = false;
    CAL.erra = 0;
    return;
  }
  // uma vez só pode ser botão que se mexeu; coordenada girada erra sempre, e por muito
  if (Math.hypot(x - CAL.exp[0], y - CAL.exp[1]) < Math.max(r.width, r.height) || (CAL.erra = (CAL.erra | 0) + 1) < 2) return;`);

// 4) popup e ícone antigos de compra: no desenho de hoje eles ficam escondidos, mas mediam a página inteira duas vezes por quadro
rep(`    requestAnimationFrame(tick);
    if (b.classList.contains("hidden") || !S.player || S.mode !== "play") {`, `    requestAnimationFrame(tick);
    if (b.classList.contains("hidden") || !S.player || S.mode !== "play" || window.PONTE && PONTE.on) {`);
rep(`    requestAnimationFrame(tick);
    const it = S.near;
    let ai = null;`, `    requestAnimationFrame(tick);
    if (window.PONTE && PONTE.on) return;
    const it = S.near;
    let ai = null;`);

// 5) erro e travadinha ficam anotados na caixa-preta (fim de AJUSTES)
rep(`if (S.errN < 6) console.error("update error", e); }`, `if (window.CAIXA) CAIXA.falha(e); if (S.errN < 6) console.error("update error", e); }`);
rep(`    if (S.errN < 6) console.error("frame error", e);`, `    if (window.CAIXA) CAIXA.falha(e);
    if (S.errN < 6) console.error("frame error", e);`);
rep(`  if (S.mode === "play") fpsWatch(rdt);`, `  if (S.mode === "play") {
    fpsWatch(rdt);
    if (window.CAIXA) CAIXA.quadro(rdt);
  }`);
fs.writeFileSync(alvo, s);
console.log("ok ->", V, "(agora: node tools/noir/monta.js)");
