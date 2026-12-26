// v30.22: no iPhone os controles paravam de responder com o jogo rodando, e só voltavam ao puxar a barra de notificações ou bloquear a tela.
// 1) na partida, todo toque na tela do jogo é só do jogo: o Safari não tenta mais adivinhar toque duplo, segurar, selecionar ou arrastar (são esses gestos dele que podem prender os toques);
//    como sem eles o navegador não manda o click, quem manda é o jogo, na hora em que o dedo sai do botão;
// 2) botão que some com o dedo em cima não deixa mais o toque preso;
// 3) quando a última ponta de dedo sai da tela, nada continua apertado;
// 4) a caixa-preta anota como estavam os toques quando a pessoa sai do jogo no meio da partida (aparece no fim de AJUSTES).
// Uso, na raiz: node tools/patches/v30.22-toque-firme.js index.html [versão-nova]   e depois: node tools/noir/monta.js
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.22";
let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
const NOTA = "No celular, os controles ficaram mais firmes: o iPhone não disputa mais os toques com o jogo.";
s = s.replace(/const QZ_VERSION='[^']*';/, () => "const QZ_VERSION='" + V + "';").replace(/const QZ_NOTE="[^"]*";/, () => 'const QZ_NOTE="' + NOTA + '";');

rep(`#gameWrap{position:fixed;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#000000}`, `img,canvas,a{-webkit-user-drag:none}
#gameWrap{position:fixed;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#000000}`);

rep(`if (USE_TE) {
  addEventListener("touchstart", (e) => {
    TC.ts++;`, `/** Partes da partida em que nada rola nem se escreve: ali o toque é só do jogo. */
const TC_JOGO = "#gameWrap,#hud,#touch,#nh,#qzPer,#etPlaca,#vanP,#qte,#fQte";
function toqueNosso(t) {
  if (S.mode !== "play" || S.shopOpen || window.CINE && CINE.on) return false;
  return !!t && (t === document.body || t === document.documentElement || !!(t.closest && t.closest(TC_JOGO)));
}
/** Nenhum dedo na tela: nada pode continuar apertado (o aviso de soltar se perde quando o botão some debaixo do dedo). */
function soltaDedos() {
  const I = S.input;
  if (!K.KeyE) I.act = false;
  if (!K.Space && !K.KeyW && !K.ArrowUp) I.jump = false;
  I.rev = false;
  for (const b of document.querySelectorAll(".tbtn.on")) b.classList.remove("on");
}
if (USE_TE) {
  addEventListener("touchstart", (e) => {
    TC.ts++;
    TC.em = Date.now();`);
rep(`        TOQ.set(id, { x: t.clientX, y: t.clientY, junto: e.touches.length > 1 });`, `        const nosso = e.cancelable && toqueNosso(t.target);
        TOQ.set(id, { x: t.clientX, y: t.clientY, junto: e.touches.length > 1, nosso });
        if (nosso) took = true;
        // o fim do toque só passa pela janela se o elemento ainda estiver na página
        for (const n of ["touchend", "touchcancel"]) t.target.addEventListener(n, foraDaPagina);`);
rep(`    TC.tm++;
    try {`, `    TC.tm++;
    TC.em = Date.now();
    try {`);
rep(`    if (e.cancelable && S.mode === "play" && tcHeld()) e.preventDefault();`, `    if (e.cancelable && (S.mode === "play" && tcHeld() || tList(e.changedTouches).some((t) => (TOQ.get("t" + t.identifier) || 0).nosso))) e.preventDefault();`);
rep(`    e.type === "touchcancel" ? TC.tx++ : TC.te++;
    try {
      for (const t of tList(e.changedTouches)) {`, `    e.type === "touchcancel" ? TC.tx++ : TC.te++;
    TC.em = Date.now();
    try {
      for (const t of tList(e.changedTouches)) {
        if (e.cancelable && (TOQ.get("t" + t.identifier) || 0).nosso) e.preventDefault();`);
rep(`      for (const id of TOQ.keys()) if (!vivos.has(id)) TOQ.delete(id);
    } catch (x) {
      TC.err = String(x);
    }
  };`, `      for (const id of TOQ.keys()) if (!vivos.has(id)) TOQ.delete(id);
      if (!vivos.size) soltaDedos();
    } catch (x) {
      TC.err = String(x);
    }
  };
  const foraDaPagina = (e) => {
    for (const n of ["touchend", "touchcancel"]) e.currentTarget.removeEventListener(n, foraDaPagina);
    if (!e.currentTarget.isConnected) end(e);
  };`);
rep(`/** Toque com outro dedo na tela: se`, `/** Toque que o jogo segurou para ele: o navegador não manda click, então ele sai daqui, uma vez só. */
function cliqueNosso(o, t) {
  const a = t.target, b = a && a.closest && a.closest("button");
  if (!a || !a.isConnected || b && b.disabled || Math.hypot(t.clientX - o.x, t.clientY - o.y) > 24) return;
  CLK.fez = b;
  CLK.fezT = performance.now();
  a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, clientX: t.clientX, clientY: t.clientY }));
}
/** Toque com outro dedo na tela: se`);
rep(`  TOQ.delete("t" + t.identifier);
  if (!o ||`, `  TOQ.delete("t" + t.identifier);
  if (o && o.nosso) return void (e.type === "touchend" && cliqueNosso(o, t));
  if (!o ||`);
fs.writeFileSync(alvo, s); console.log("ok v" + V);
