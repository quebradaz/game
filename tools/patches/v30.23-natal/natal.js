/* ==== NATAL v30.23 ==== presentes de fim de ano e ROJÃO na loja da partida por tempo limitado.
   - PRESENTE: quem entra na conta enquanto o presente está aberto vê uma janela no menu e resgata o Gorro de Natal e a skin
     PAPEL DE PRESENTE, que serve em todas as armas. Quem manda é o servidor (gift_info e gift_claim, supabase/migrations/v30_23_natal.sql):
     até quando vai, o que vem dentro e se a pessoa já pegou. Fechar no X só guarda para a próxima vez que o jogo abrir.
   - ROJÃO 12 TIROS: na LOJA DA QUEBRADA > ESPECIAIS até CONFIG.natal.rojao.fim. Depois volta a sair só na geladeira.
   Mudar a data ou o preço do ROJÃO: só o CONFIG.natal. Mudar a data do presente: a tabela gift_events, no servidor. */
CONFIG.natal = { rojao: { preco: 6000, fim: "2027-01-02T00:00:00-03:00", ate: "ATÉ 1/1" } };
window.NATAL = (() => {
  "use strict";
  const GORRO = "nv_chapeu_natal", PAPEL = "wsk_todas_presente", ARMA = "rifle";
  let info = null, quem = "", quando = 0, busca = 0, dif = 0, ov = null, laco = 0, viu = 0;
  const agora = () => Date.now() + dif, conta = () => { try { return !DEV.on && NET.logged && NET.st.profile ? String(NET.st.profile.id || "eu") : ""; } catch (e) { return ""; } };
  const sfx = (n) => { try { SFX[n](); } catch (e) {} };
  /** tem presente esperando esta conta? */
  const aberto = () => !!(info && !info.claimed && conta() === quem && agora() < Date.parse(info.ends));
  /** pergunta ao servidor, no máximo a cada 10 minutos por conta */
  function sync(ja) {
    const c = conta(); if (c !== quem) { info = null; quem = c; quando = 0; viu = 0; }
    if (!c || busca || !ja && quando && Date.now() - quando < 6e5) return Promise.resolve(info);
    busca = 1; return NET.rpc("gift_info", {}).then((r) => { busca = 0; quando = Date.now(); if (c !== conta()) return null; info = r || null; if (r && r.now) dif = Date.parse(r.now) - Date.now(); return info; }, () => { busca = 0; quando = Date.now() - 54e4; return null; });
  }
  /** o menu está livre? Não abre em cima da entrada, da criação do personagem nem de outra janela */
  function livre() {
    const T = document.getElementById("title"); if (!T || T.classList.contains("hidden") || S.mode === "play" || !SAVE.d.created || document.getElementById("qmEntry") || !window.MANEQUIM || !MANEQUIM.lig() || !ARM.ok) return false;
    if (innerHeight > innerWidth && matchMedia("(pointer:coarse)").matches) return false;
    const r = T.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!e && T.contains(e);
  }
  const dia = () => new Date(Date.parse(info.ends) - 1000).toLocaleDateString("pt-BR", { day: "numeric", month: "long", timeZone: "America/Sao_Paulo" });
  function abre() {
    if (ov || !info) return; viu = 1; ov = document.createElement("div"); ov.id = "natOv"; ov.className = "nm"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "natH");
    let neve = ""; for (let i = 0; i < 26; i++) neve += '<i style="left:' + (i * 61.8 % 100).toFixed(1) + "%;--t:" + (7 + i * 37 % 60 / 10) + "s;--d:-" + (i * 53 % 130 / 10) + "s;--s:" + (2 + i % 3) + 'px"></i>';
    ov.innerHTML = '<div class="natNeve" aria-hidden="true">' + neve + '</div><div class="natBox"><div class="natFita" aria-hidden="true"><canvas width="29" height="13"></canvas></div><button class="natX" type="button" aria-label="Fechar">✕</button><div class="natT"><small></small><h2 id="natH"></h2></div>' +
      '<div class="natG"><div class="natC"><div class="natP"><canvas></canvas></div><b>GORRO DE NATAL</b><p>Para o seu personagem</p><button class="btn alt natV" type="button">VESTIR O GORRO</button></div>' +
      '<div class="natC"><div class="natP"><canvas></canvas></div><b>PAPEL DE PRESENTE</b><p>Skin para todas as armas</p><button class="btn alt natA" type="button">USAR EM TODAS AS ARMAS</button></div></div><button class="btn yo natGo" type="button"></button></div>';
    document.body.append(ov); const q = (s) => ov.querySelector(s);
    q(".natX").onclick = () => { sfx("swap"); fecha(); }; ov.onkeydown = (e) => { if (e.key === "Escape") { e.stopPropagation(); fecha(); } };
    q(".natGo").onclick = () => info.claimed ? (sfx("swap"), fecha()) : resgata(q(".natGo"));
    q(".natV").onclick = () => { veste(); pinta(); }; q(".natA").onclick = () => { embrulha(); pinta(); };
    fitao(q(".natFita canvas")); arma(q(".natC:last-child canvas")); const cv = q(".natC canvas"), eq = LOOK.equipInto(Object.assign({}, SAVE.d.eq), GORRO); // o próprio jogador, já de gorro
    const roda = () => { if (!ov) return; MANEQUIM.perto(cv, SAVE.d.look, eq, SAVE.d.tint, "hat", 1); laco = setTimeout(roda, 80); }; roda(); pinta(); sfx("power"); setTimeout(() => { if (ov) q(".natGo").focus({ preventScroll: true }); }, 40);
  }
  function fecha() { clearTimeout(laco); if (ov) ov.remove(); ov = null; try { ARM.repinta(); } catch (e) {} }
  function pinta() {
    if (!ov) return; const q = (s) => ov.querySelector(s), c = info.claimed; ov.classList.toggle("ganhou", !!c);
    q(".natT small").textContent = c ? "Feliz Natal, quebrada" : "Presente de Natal · até " + dia(); q("h2").textContent = c ? "SÃO SEUS" : "CHEGOU PRESENTE PRA VOCÊ"; q(".natGo").textContent = c ? "FECHAR" : "RESGATAR"; if (!c) return;
    const g = Object.values(SAVE.d.eq).includes(GORRO), l = ARM.pele.armas(), a = l.every((k) => ARM.eq(k) === "presente"), V = q(".natV"), A = q(".natA"); V.textContent = g ? "VESTIDO" : "VESTIR O GORRO"; V.disabled = g; A.textContent = a ? "EM TODAS AS ARMAS" : "USAR EM TODAS AS ARMAS"; A.disabled = a;
  }
  /** laço de fita por cima da caixa */
  function fitao(c) {
    const x = c.getContext("2d"), K = { o: "#6b3f08", L: "#fff4c0", G: "#f0ba38", d: "#a86c12", n: "#fbdc77", v: "#2f8f45", r: "#ff5a4a" };
    [".oooo.................oooo.", "oLLLGoo.............ooGLLLo", "oLGGGGGoo..vvv.vvv..ooGGGGLo", "oLGddGGGGoovvvrvvvooGGGddGLo", "oGGdddGGGGGovvrrvoGGGGdddGGo", "oGGGdddddGGnonrnonGGdddddGGo", ".oGGGGGGGGooonnnoooGGGGGGGo.", "..oooooooo.oGdndGo.oooooooo.", "........ooGGdo.odGGoo.......", "......ooGGGdo...odGGGoo.....", ".....oGGGddo.....oddGGGo....", ".....oodoo.........oodoo....", ".......o.............o......"].forEach((l, y) => { for (let i = 0; i < l.length; i++) if (K[l[i]]) { x.fillStyle = K[l[i]]; x.fillRect(i, y, 1, 1); } });
  }
  function arma(c) {
    let im = null; try { im = PINTURA.tocando(ARMA, "presente") || PINTURA.vista(ARMA, "presente"); } catch (e) { console.warn("arte", e); } if (!im) return;
    c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, 0, 0); if (ARM.espelha) ARM.espelha(c, im);
    const b = c.parentElement.getBoundingClientRect(), F = ARM.pele.FO, p = window.devicePixelRatio || 1, s = Math.max(1, Math.floor(Math.min(b.width * .94 / (im.width - F[0] - F[2] + 6), b.height * .94 / (im.height - F[1] - F[3] + 14)) * p) / p); c.style.width = im.width * s + "px"; c.style.height = im.height * s + "px";
  }
  function resgata(b) {
    if (b.disabled) return; b.disabled = true; b.textContent = "ABRINDO…";
    NET.rpc("gift_claim", { p_id: info.id }).then((r) => {
      const d = SAVE.d, I = r && r.items || [GORRO, PAPEL]; info.claimed = true; ECO.items = Array.from(new Set((ECO.items || []).concat(I)));
      if (!Array.isArray(d.wsk)) d.wsk = []; for (const k of I) { if (/^wsk_/.test(k)) { if (!d.wsk.includes(k)) d.wsk.push(k); } else if (LOOK.ITEMS[k] && !d.inv.includes(k)) d.inv.push(k); }
      SAVE.save(); ARM.aplicar(); sfx("buy"); b.disabled = false; pinta(); try { NOTIF.push({ id: "gift:" + info.id, k: "drop", t: "Presente de Natal resgatado", b: "Gorro no VESTIÁRIO e PAPEL DE PRESENTE no ARMÁRIO.", ic: "drop", r: 3 }, 1); } catch (e) {} try { ECO.refresh(); } catch (e) {}
    }, (e) => {
      b.disabled = false; sfx("deny"); const m = e && e.message || ""; if (/ENCERRADO/.test(m)) { info = null; fecha(); return UI.toast("O PRESENTE DE NATAL ACABOU", "#ff5a5a"); }
      pinta(); UI.toast("NÃO DEU PRA RESGATAR AGORA. TENTE DE NOVO", "#ff5a5a");
    });
  }
  function veste() { const d = SAVE.d; LOOK.wear(d.eq, GORRO); LOOK.sanitize(d); SAVE.save(); try { AVA_CLEAR(); } catch (e) {} TITLE.refresh(); sfx("swap"); }
  function embrulha() { const d = SAVE.d; if (!d.weq || typeof d.weq !== "object") d.weq = {}; for (const a of ARM.pele.armas()) d.weq[a] = "presente"; SAVE.save(); ARM.aplicar(); sfx("swap"); }

  { const rf = TITLE.refresh; TITLE.refresh = function () { const r = rf.apply(this, arguments); sync(); return r; }; }
  setInterval(() => { if (S.mode === "play") return; if (!ov && !viu && aberto() && livre()) abre(); else if (!info) sync(); }, 900);

  // ---------- ROJÃO 12 TIROS na LOJA DA QUEBRADA ----------
  const R = CONFIG.natal.rojao, naLoja = () => agora() < Date.parse(R.fim);
  { const si = shopItems; shopItems = function (cat) { const l = si.apply(this, arguments); return cat === "special" && naLoja() ? [Object.assign({ t: "gun", id: "rojao" }, WEAP.rojao, { icon: "rojao", price: R.preco })].concat(l) : l; }; }
  { const sr = UI.shopRender; UI.shopRender = function () { const r = sr.apply(this, arguments); if (UI.shopTab === "special") { const i = shopItems("special").findIndex((x) => x.id === "rojao"), c = i >= 0 && document.querySelectorAll("#shGrid .shCard")[i]; if (c) { const t = document.createElement("div"); t.className = "tag natTag"; t.textContent = R.ate; c.querySelectorAll(".tag").forEach((e) => e.remove()); c.append(t); } } return r; }; }
  return { sync, aberto, abre, fecha, naLoja, GORRO, get info() { return info; } };
})();
