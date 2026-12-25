// CAMARIM: acertos das duas telas de vestir (MEU PERSONAGEM e VESTIÁRIO) no celular deitado, e a memória das miniaturas.
// No iPhone cada desenho em canvas conta num limite do navegador; passou dele, os próximos saem em branco. Por isso a miniatura
// que sai da tela é esvaziada na hora, sem esperar o navegador recolher.
"use strict";
(() => {
  const st = document.createElement("style"); st.textContent = `
/* miniatura sobre um fundo que deixa ver roupa escura */
#vstScr#vstScr .vsItem canvas,#vstScr#vstScr .vsSet canvas{background:radial-gradient(ellipse at 50% 55%,#5b4f3c,#2b2722 62%,#1a181a)!important}
#vstScr#vstScr :is(.vsRail button,.vsSlot .th){background:radial-gradient(ellipse at 50% 55%,#5b4f3c,#2b2722 62%,#1a181a)!important}
#vstScr#vstScr .vsItem.none canvas{background:repeating-linear-gradient(45deg,#1d1b1a 0 6px,#26221e 6px 12px)!important}
#vstScr#vstScr .vsSet .emp{color:#cbbfa5!important}
#vstScr#vstScr .vsItem.lock canvas{filter:grayscale(.55) brightness(.8)}
#vstScr#vstScr .vsStage{clip-path:inset(-100vh -100vw 0 -100vw)}
@media (max-height:520px){
#vstScr#vstScr .vsDH{padding:0 4px 0 10px;min-height:36px;border-bottom-width:1px}#vstScr#vstScr .vsX{min-height:36px;min-width:44px;padding:0}
#vstScr#vstScr .vsChips{margin-bottom:4px}#vstScr#vstScr .vsChip{min-height:32px;padding:2px 6px}
#vstScr#vstScr .vsTint{display:flex;align-items:center;gap:8px;padding:2px 8px}#vstScr#vstScr .vsTint.hidden{display:none}#vstScr#vstScr .vsTint .hd{flex:0 0 auto;margin:0}#vstScr#vstScr .vsTint .hd span{display:none}#vstScr#vstScr .vsSw{min-width:0}
}
@media (max-height:520px) and (min-width:541px){
#qzPr.on{grid-template-columns:minmax(210px,30vw) minmax(0,1fr)}
#qzPr .tp{padding-top:4px;padding-bottom:2px}#qzPr h2{font-size:18px}#qzPr .tp button{min-height:40px}
#qzPr .pe_{flex-wrap:nowrap;padding:2px 4px 6px;gap:4px;font-size:12px}#qzPr .pe_ button{padding:2px 7px;min-height:40px;letter-spacing:0;line-height:1.1}
#qzPr .lado{padding-left:12px;padding-bottom:6px}#qzPr .abas{margin-bottom:6px;padding-bottom:0}
#qzPr .gr{grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px}#qzPr .gr .it{padding:2px 2px 5px;font-size:12px;background:radial-gradient(ellipse at 50% 42%,#4a4136,#24232a 70%)}#qzPr .gr .it.sel{background:radial-gradient(ellipse at 50% 42%,#7a5b2a,#3a2e1a 70%)}#qzPr .gr .it canvas{zoom:.76;margin-bottom:2px}
#qzPr .cs{display:flex;flex-wrap:nowrap;align-items:center;gap:12px;max-height:none;padding:6px 0 0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;touch-action:pan-x}#qzPr .cs::-webkit-scrollbar{display:none}
#qzPr .cs>*{flex:none;margin:0}#qzPr .cs>.cl{flex-wrap:nowrap}#qzPr .cs>.cl em{width:auto;padding-right:4px;font-size:13px}#qzPr .cs>.nota{max-width:min(52vw,420px)}#qzPr .cs .cl button.or{white-space:nowrap}
}
@media (min-height:521px){#qzPr .gr .it{background:radial-gradient(ellipse at 50% 42%,#433b32,#201f26 70%)}#qzPr .gr .it.sel{background:radial-gradient(ellipse at 50% 42%,#7a5b2a,#3a2e1a 70%)}}`;
  document.head.append(st);
  const tela = document.getElementById("qzPr"); if (!tela) return;
  const solta = (n) => { for (const c of n.nodeName === "CANVAS" ? [n] : n.querySelectorAll ? n.querySelectorAll("canvas") : []) if (!c.isConnected) c.width = c.height = 0; };
  new MutationObserver((L) => { for (const m of L) m.removedNodes.forEach(solta); }).observe(tela, { childList: true, subtree: true });
})();
