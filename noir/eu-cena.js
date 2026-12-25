// EU-CENA: nas ilustrações da história em que o Marcos pintado aparece, quem aparece é o personagem que a pessoa criou.
// A ilustração não dá para redesenhar para cada jogador. Então a cena usa um fundo sem ninguém (quando existe um pintado) ou a própria ilustração desfocada,
// o personagem da pessoa entra na frente, vivo, e quem conversa com ele aparece do outro lado. Cena em que o protagonista não aparece fica como foi pintada.
// Cena nova no roteiro com o rosto do Marcos: pôr em MARCOS_. Só com o Marcos de costas: em SO_DUDA (para o Marcos fica a pintura). As de infância servem para os dois.
"use strict";
window.EUCENA = (() => {
  const ESC = "cam/f5_choro_f", SALA = "cam/p10_marcos_fala_f", MESA = "cam/p06_foto_f", OFI = "cam/p05b_solda_f", RUA = "cam/p08b_duda_f";
  // cena -> fundo sem ninguém; 0 = a própria ilustração, desfocada
  const MARCOS_ = { p05b: OFI, p06: MESA, p07: "cam/p07_marcos_vira_f", p10: SALA, f2: ESC, f4: "cam/f4_rosto_f", f5: ESC, f6: ESC, g1: ESC, g2: SALA, g3: SALA, g4: SALA, g5: SALA, g6: SALA, g7: SALA, a6: ESC, a8: 0, c3: 0, c5: 0, j2: MESA, j4: MESA, j5: 0, l1: RUA, l3: 0, o3b: MESA, t1: 0, t2: 0, t5: 0, v1: 0, z3: 0, z4a: 0, z4b: 0 };
  const SO_DUDA = { p04: OFI, p08b: RUA, a2: 0, a9: MESA, b1: 0, c4: 0, q3: 0, v2: 0, z5b: RUA }, SEM_EU = /^p08b$/;
  const FOLHA = { MARCOS: "r_marcos_festa", DUDA: "r_duda_festa", JUNINHO: "r_juninho", LUANA: "r_luana", "DONA NENÉM": "r_nenem", "SEU TIÃO": "r_tiao", "CAPITÃO": "r_capitao", RAFAEL: "r_rafael", "DONO DO ESCURO": "r_dono", "SEU JORGE": "r_jorge", "DEDÉ": "r_dede", "SEU ADEMIR": "r_ademir", "DRA. HELENA": "r_helena", "DONA LÚCIA": "r_lucia", "DR. OTÁVIO": "r_otavio" }, EXP = { medo: 2, susto: 2, raiva: 2, pesar: 3, sorriso: 3, olhos: 3 };
  const st = document.createElement("style"); st.textContent = `#cine .eu,#cine .ou{position:absolute;opacity:0;transition:opacity .5s;pointer-events:none;bottom:12.5vh}#cine .eu.on,#cine .ou.on{opacity:1}
#cine .eu{left:50%;translate:-104% 0;height:min(72vh,66vw);aspect-ratio:96/92;image-rendering:pixelated;filter:drop-shadow(0 0 26px #000c) brightness(.84) sepia(.22) saturate(1.15);-webkit-mask-image:linear-gradient(#000 74%,#0000);mask-image:linear-gradient(#000 74%,#0000)}#cine .eu.so{translate:-50% 0}
#cine .ou{left:50%;translate:6% 0;height:min(66vh,60vw);aspect-ratio:1;-webkit-mask-image:radial-gradient(ellipse 50% 56% at 50% 52%,#000 62%,#0000);mask-image:radial-gradient(ellipse 50% 56% at 50% 52%,#000 62%,#0000)}#cine .eu,#cine .ou{transition:opacity .5s,translate .7s cubic-bezier(.3,0,.2,1)}@media(prefers-reduced-motion:reduce){#cine .eu,#cine .ou{transition:none}}`; document.head.append(st);
  const CORTE = [24, 4, 72, 69]; // busto: da ponta do cabelo ao peito
  let eu = null, ou = null, par = "", tq = 0, ult = "", busca = null; const cod = (q) => (q.img || "").split("_")[0];
  const tem = () => { try { return ATELIE.usa && ATELIE.lig(); } catch (e) { return false; } };
  /** como mostrar a cena para esta pessoa: null = do jeito que foi pintada; senão { img, borra, figura } */
  function troca(q) {
    if (!q || !q.img || !tem()) return null; const k = cod(q), d = PAPEL.duda(), v = Object.hasOwn(MARCOS_, k) ? MARCOS_[k] : d && Object.hasOwn(SO_DUDA, k) ? SO_DUDA[k] : null; if (v === null) return null; return { img: v || q.img, borra: !v, figura: !(d && SEM_EU.test(k)), porta: d && k === "p08b" };
  }
  /** a imagem da cena, já desfocada quando não há fundo limpo: reduz e amplia aos poucos, para não aparecer quadradinho */
  function fundo(im, tr) { if (!tr.borra || !im) return im; let c = im; for (const w of [240, 60, 120, 480]) { const n = document.createElement("canvas"); n.width = w; n.height = Math.round(w * 9 / 16); const x = n.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, w, n.height); c = n; } return c; }
  function monta() { if (eu) return; const E = document.getElementById("cine"), b = E.querySelector(".b"); eu = document.createElement("canvas"); eu.className = "eu"; eu.width = 96 * 6; eu.height = 92 * 6; ou = document.createElement("canvas"); ou.className = "ou"; ou.width = ou.height = 448; b.before(eu, ou); }
  function rosto(quem, ex) {
    const n = FOLHA[quem], k = quem + (EXP[ex] || 0); if (!n || k === ult) return !!n; ult = k; busca(n).then((i) => { if (!i || ult !== k) return; const L = i.width / 2, m = L * .012, e = EXP[ex] || 0, x = ou.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(i, e % 2 * L + m, (e >> 1) * L + m, L - m * 2, L - m * 2, 0, 0, 448, 448); }); return true;
  }
  /** a cada quadro do filme. tr = resposta de troca() desta cena; f = fala de agora, já com os nomes que a pessoa lê */
  function passo(tr, t, f, dt, img, escuro) {
    if (!tr) { if (eu) esconde(); return; } monta(); busca = img; const q = f && f[0]; if (tr.porta) par = "MARCOS"; else if (q && q !== PAPEL.eu() && FOLHA[q]) par = q; const p = par && rosto(par, q === par ? f[2] : "");
    eu.classList.toggle("on", !!tr.figura && !escuro); eu.classList.toggle("so", !p); ou.classList.toggle("on", !!p && !escuro); ou.style.translate = tr.figura ? "" : "-50% 0"; ou.style.filter = q === par ? "" : "brightness(.62)";
    if (tr.figura && (tq -= dt) <= 0) { tq = .12; ATELIE.previa(eu, ATELIE.AP, t, CORTE, 0, "para"); }
  }
  /** cena nova: quem estava do outro lado sai, a não ser que o lugar seja o mesmo */
  function nova(a, b) { if (!a || !b || a.img !== b.img) { par = ""; ult = ""; } tq = 0; }
  /** a mesma cena em página de quadrinho (história no online): el é o quadro, q = { img } */
  function pagina(el, q) {
    const tr = troca(q); if (!tr) return; el.style.backgroundImage = "none"; const f = document.createElement("div"); f.style.cssText = "position:absolute;inset:0;overflow:hidden"; const b = document.createElement("div"); b.style.cssText = "position:absolute;inset:-6%;background:url(noir/cenas/" + tr.img + ".webp) center/cover" + (tr.borra ? ";filter:blur(9px)" : ""); f.append(b);
    if (tr.figura) { const c = document.createElement("canvas"); c.width = 384; c.height = 368; c.style.cssText = "position:absolute;left:50%;bottom:0;translate:-50% 0;height:92%;image-rendering:pixelated"; ATELIE.previa(c, ATELIE.AP, .3, CORTE, 0, "para"); f.append(c); } if (tr.porta) { const c = document.createElement("div"); c.style.cssText = "position:absolute;left:50%;bottom:0;translate:-50% 0;height:92%;aspect-ratio:1;background:url(noir/cenas/" + FOLHA.MARCOS + ".webp) 1% 1%/206% 206%;-webkit-mask-image:radial-gradient(ellipse 50% 56% at 50% 52%,#000 62%,#0000);mask-image:radial-gradient(ellipse 50% 56% at 50% 52%,#000 62%,#0000)"; f.append(c); } el.prepend(f);
  }
  function esconde() { if (!eu) return; eu.classList.remove("on"); ou.classList.remove("on"); }
  return { troca, pagina, fundo, passo, nova, esconde };
})();
