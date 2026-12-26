// CAIXA-PRETA: o jogo anota no próprio aparelho onde está. Se fechar ou parar sozinho, na volta dá para saber em que tela, mapa e onda foi.
// Sai do jogo direito (ou guarda o app) = a anotação some. Fica só no aparelho, não vai para o servidor. Aparece no fim de AJUSTES.
"use strict";
window.CAIXA = (() => {
  const VIVA = "qz_viva", L = "qz_quedas", t0 = Date.now(); let erro = "", prende = 0, pulso = Date.now();
  const le = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }, poe = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const online = () => { try { return !!ONL.live(); } catch (e) { return false; } };
  function onde() {
    try {
      if (window.CINE && CINE.filmeOn) return "numa cena da história"; if (S.mode === "menu") return "no menu";
      const q = window.ETAPA && ETAPA.on ? "etapa " + ETAPA.id : M().name || M().id; return q + ", onda " + (S.round | 0) + (S.mode === "pause" ? ", na pausa" : "") + (online() ? ", online" : "");
    } catch (e) { return "abrindo o jogo"; }
  }
  const foto = (o) => Object.assign({ em: Date.now(), min: Math.round((Date.now() - t0) / 6e4), onde: onde(), n: window.LEVE ? LEVE.nivel : null, voltas: typeof MOTOR !== "undefined" && MOTOR ? MOTOR.voltas : 0, erro, v: typeof QZ_VERSION !== "undefined" ? QZ_VERSION : "" }, o);
  const anota = (q) => { const l = le(L) || []; l.unshift(q); poe(L, l.slice(0, 8)); mostra(); };
  const vivo = () => { if (!document.hidden) poe(VIVA, foto()); };
  const ant = le(VIVA); poe(VIVA, null);
  // engasgos: quadros de mais de meio segundo na partida. É o que diz, no aparelho de quem joga, se ele está travando
  const EN = "qz_engasgo"; let en = null;
  /** chamado a cada quadro da partida com o tempo desde o anterior, em segundos */
  const quadro = (d) => { if (d < .5 || d > 20 || document.hidden) return; if (!en) en = { n: 0, max: 0 }; en.n++; if (d > en.max) { en.max = +d.toFixed(1); en.onde = onde(); } Object.assign(en, { em: Date.now(), nivel: window.LEVE ? LEVE.nivel : null, v: typeof QZ_VERSION !== "undefined" ? QZ_VERSION : "", erro }); poe(EN, en); mostra(); };
  // controles: como estavam os toques quando a pessoa saiu do jogo no meio da partida. Se eles pararam de chegar, aqui dá para ver se foi o aparelho ou o jogo
  const TQ = "qz_toque"; let tqEm = 0;
  const toques = () => {
    try {
      if (typeof TC === "undefined" || !TC.ts || S.mode !== "play" || Date.now() - tqEm < 5000) return; tqEm = Date.now();
      const r = sticks.L.el.getBoundingClientRect(), a = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      poe(TQ, { em: tqEm, s: Math.round((tqEm - TC.em) / 1000), ts: TC.ts, te: TC.te, tx: TC.tx, na: TOQ.size, dir: (sticks.L.id !== null ? "E" : "") + (sticks.R.id !== null || S.input.ptr ? "D" : ""), cima: a ? a.id || a.className || a.tagName : "nada", onde: onde(), err: TC.err }); mostra();
    } catch (e) {}
  };
  addEventListener("blur", toques); document.addEventListener("visibilitychange", () => { if (document.hidden) toques(); }, true);
  /** erro pego no meio do jogo: a partida segue, mas fica anotado */
  const falha = (e) => { erro = String(e && e.message || e).slice(0, 160); };
  addEventListener("error", (e) => { erro = String(e.message || "").slice(0, 160); });
  document.addEventListener("visibilitychange", () => { pulso = Date.now(); if (document.hidden) poe(VIVA, null); else vivo(); });
  addEventListener("pagehide", () => poe(VIVA, null));
  setInterval(() => { const a = Date.now(), d = a - pulso; pulso = a; if (!document.hidden && d > 8000 && !prende) { prende = 1; anota(foto({ que: "parou por " + Math.round(d / 1000) + " s" })); setTimeout(() => { prende = 0; }, 60000); } vivo(); }, 2000);
  function mostra() {
    const l = le(L) || [], g = le(EN), k = le(TQ), c = document.querySelector("#settings .credits"); if (!c || !l.length && !g && !k) return; let e = document.getElementById("cxQueda"); if (!e) { e = document.createElement("p"); e.id = "cxQueda"; e.className = "segNote"; c.before(e); }
    const q = l[0]; e.textContent = (g ? "Travadinhas na última partida em que houve: " + g.n + ", a maior de " + String(g.max).replace(".", ",") + " s, " + g.onde + " (v" + g.v + ", nível " + g.nivel + (g.erro ? ", " + g.erro : "") + "). " : "") + (!q ? "" : "Última vez que o jogo " + q.que + ": " + new Date(q.em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) + ", " + q.onde + ", " + q.min + " min aberto (v" + q.v + ", nível " + q.n + (q.voltas ? ", imagem voltou " + q.voltas + "x" : "") + (q.erro ? ", " + q.erro : "") + ")") + (!k ? "" : " Toques na última saída da partida: o último foi " + k.s + " s antes, " + k.ts + " começos, " + k.te + " fins, " + k.tx + " cortados, " + k.na + " na tela" + (k.dir ? ", preso " + k.dir : "") + ", em cima do direcional: " + String(k.cima).slice(0, 30) + ", " + k.onde + (k.err ? ", " + k.err : "") + ".");
  }
  if (ant) anota(Object.assign(ant, { que: "fechou sozinho" })); else mostra();
  return { quadro, falha, anota: (que) => anota(foto({ que })), get lista() { return le(L) || []; }, onde };
})();
