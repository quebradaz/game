/* ==== VESTIARIO v29.23 ====
   Tela de customização: o personagem inteiro no meio, grande, com o fundo da favela sob o Cristo desfocando atrás (foco nele).
   Slots em volta do corpo; ao tocar num slot a câmera chega perto da parte do corpo e a gaveta de itens abre do lado.
   Extras: tinta spray por peça (LOOK.SPRAY, libera pelo nível), conjuntos salvos (SAVE.d.sets), poses e emotes do rig,
   girar (botão ou arrastar), dado (visual aleatório com o que tem) e foto pra compartilhar.
   Nada aqui decide posse: o que não é seu só dá pra provar; ao salvar volta pro que estava. */
(function () {
  "use strict";
  if (typeof LOOK === "undefined" || !LOOK.SPRAY) return;
  const $ = (id) => document.getElementById(id);
  const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const sfx = (n) => { try { SFX[n] && SFX[n](); } catch (e) {} };
  const red = () => { try { return typeof fxReduced === "function" && fxReduced(); } catch (e) { return false; } };
  const ITEMS = LOOK.ITEMS, RS = LOOK.RSLOT;
  const F = 128, FEET = 124; // quadro do rig e linha do pé no drawPreview com escala 1

  // ---------- slots em volta do corpo (chave = ponto do rig) ----------
  // z = zoom da câmera; y = altura do foco em fração do corpo (0 = topo da cabeça, 1 = pé)
  const SL = [
    { r: "hat", nm: "CABE\xC7A", y: 0.12, z: 1.6, side: "L", req: 0 },
    { r: "face", nm: "ROSTO", y: 0.14, z: 1.7, side: "L", req: 0 },
    { r: "front", nm: "PESCO\xC7O", y: 0.27, z: 1.4, side: "L", req: 0 },
    { r: "back", nm: "COSTAS", y: 0.38, z: 1.15, side: "L", req: 0 },
    { r: "chest", nm: "TRONCO", y: 0.38, z: 1.15, side: "R", req: 1 },
    { r: "belt", nm: "CINTURA", y: 0.55, z: 1.3, side: "R", req: 0 },
    { r: "legs", nm: "PERNAS", y: 0.68, z: 1.1, side: "R", req: 1 },
    { r: "feet", nm: "P\xC9S", y: 0.9, z: 1.5, side: "R", req: 1 }
  ];
  const SLR = {};
  SL.forEach((s) => SLR[s.r] = s);
  const POSES = [["Idle", "PARADO"], ["Walk", "ANDAR"], ["Run", "CORRER"]];
  // emotes: sequência [anim, ms por quadro, quadros, pulo em px do quadro]
  const EMOTES = [
    ["PULO", [["JumpUp", 140, 1, 6], ["Apex", 220, 1, 14], ["Fall", 160, 1, 6], ["Land", 90, 2, 0]]],
    ["CHUTE", [["Kick", 0, 0, 0]]],
    ["GOLPE", [["Melee", 0, 0, 0]]],
    ["ROL\xCA", [["Dodge", 0, 0, 0]]],
    ["LEVOU", [["Hurt", 140, 0, 0], ["Hurt", 140, 0, 0]]]
  ];
  const RAR_UP = ["COMUM", "INCOMUM", "RARO", "EXCLUSIVO", "LEND\xC1RIO"];
  const anim = (a) => typeof RIG_ANIMS !== "undefined" && RIG_ANIMS[a] ? RIG_ANIMS[a] : { n: 6, ms: 150 };

  // ---------- estado ----------
  const ui = { on: 0, from: "title", look: null, eq: null, tint: null, eq0: null, tab: "roupa", slot: null, face: 1, pose: "Idle", emo: null, t0: 0, fl: { r: -1, all: 0 }, top: 58, raf: 0, turning: 0 };
  const D = () => LOOK.sanitize(SAVE.d);
  const level = () => Math.max(1, SAVE.d.level | 0);
  const inv = () => D().inv.filter((k) => ITEMS[k]);
  const owns = (k) => LOOK.owns(k);
  const slotOfEq = (r) => { for (const s of LOOK.SLOTS) { const k = ui.eq[s]; if (k && ITEMS[k] && RS(ITEMS[k]) === r) return s; } return null; };
  const curKey = (r) => { const s = slotOfEq(r); return s ? ui.eq[s] : null; };
  const tintable = (k) => !!k && LOOK.tintOk(k, LOOK.SPRAY[0][0]);

  // ---------- DOM ----------
  let R = null, cv = null, ref = null, fx = null;
  const ICON = {
    turn: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M1 3h1V2h4v1h1v1H6v1H5V4H2v1H1zm0 2h1v1h1v1H2V6H1zm6 0V6H6v1H5V6h1V5z"/></svg>',
    dice: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M1 1h6v6H1zm1 1v4h4V2zm.5 .5h1v1h-1zm2 2h1v1h-1z"/></svg>',
    cam: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M2 2h1V1h2v1h2v5H1V2zm0 1v3h5V3zm2 0h1v1h1v1H5v1H4V5H3V4h1z"/></svg>'
  };
  function build() {
    if (R) return;
    R = h("div", "hidden");
    R.id = "vstScr";
    R.className = "screen hidden";
    R.innerHTML =
      '<div class="vsBg"><i class="vsBgS"></i><i class="vsBgB"></i></div><div class="vsShade"></div><div class="vsGlow"></div><canvas class="vsFx"></canvas>' +
      '<div class="vsStage"><div class="vsRig"><div class="vsTurn"><canvas class="vsRef" width="128" height="128"></canvas><i class="vsShadow"></i><canvas class="vsChar" width="128" height="128"></canvas></div></div><div class="vsHint">arraste pra girar · toque num slot pra trocar</div></div>' +
      '<div class="vsTop"><b class="vsTitle">VESTI\xC1RIO</b><div class="vsTabs"><button class="vsTab" data-t="roupa">ROUPA</button><button class="vsTab" data-t="corpo">CORPO</button><button class="vsTab" data-t="sets">CONJUNTOS</button><button class="vsTab sk" data-t="skill">HABILIDADES ›</button></div><div class="vsStyle"><small>COLE\xC7\xC3O</small><b class="vsColl">0</b><small class="vsCollT">/0</small></div></div>' +
      '<div class="vsCol L"></div><div class="vsCol R"></div><div class="vsRail"></div>' +
      '<div class="vsDrawer"><div class="vsDH"><b></b><span></span><button class="vsX" aria-label="Fechar gaveta">✕</button></div><div class="vsDB"></div><div class="vsTint hidden"></div></div>' +
      '<div class="vsBot"><div class="vsPoses"></div><i class="vsSep"></i>' +
      '<button class="vsTool" data-k="turn">' + ICON.turn + '<span>GIRAR</span></button><button class="vsTool" data-k="dice">' + ICON.dice + '<span>DADO</span></button><button class="vsTool" data-k="cam">' + ICON.cam + '<span>FOTO</span></button>' +
      '<div class="vsEnd"><button class="btn alt yo vsCancel">CANCELAR</button><button class="btn yo vsOk">PRONTO</button></div></div>' +
      '<div class="vsPhoto hidden"><img alt="Foto do seu personagem"><div class="row"><button class="btn yo vsShare">COMPARTILHAR</button><button class="btn alt yo vsDl">BAIXAR</button><button class="btn alt yo vsPhX">FECHAR</button></div></div>';
    document.body.append(R);
    cv = R.querySelector(".vsChar");
    ref = R.querySelector(".vsRef");
    fx = R.querySelector(".vsFx");
    R.querySelectorAll(".vsTab").forEach((b) => b.onclick = () => tab(b.dataset.t));
    R.querySelector(".vsX").onclick = () => { sfx("swap"); closeDrawer(); };
    R.querySelector(".vsOk").onclick = () => { sfx("buy"); close(true); };
    R.querySelector(".vsCancel").onclick = () => { sfx("swap"); if (R.classList.contains("edit")) closeDrawer(); else close(false); };
    R.querySelector('[data-k="turn"]').onclick = () => turn();
    R.querySelector('[data-k="dice"]').onclick = dice;
    R.querySelector('[data-k="cam"]').onclick = photo;
    R.querySelector(".vsPhX").onclick = () => R.querySelector(".vsPhoto").classList.add("hidden");
    const P = R.querySelector(".vsPoses");
    POSES.forEach(([a, nm]) => { const b = h("button", "vsPose", nm); b.dataset.p = a; b.onclick = () => { ui.pose = a; ui.emo = null; ui.t0 = performance.now(); sfx("swap"); poses(); }; P.append(b); });
    EMOTES.forEach(([nm, seq]) => { const b = h("button", "vsPose emo", nm); b.onclick = () => emote(seq); P.append(b); });
    // girar arrastando no palco
    const st = R.querySelector(".vsStage");
    let px0 = null, moved = 0;
    st.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; px0 = e.clientX; moved = 0; });
    st.addEventListener("pointermove", (e) => {
      if (px0 == null) return;
      const dx = e.clientX - px0;
      if (Math.abs(dx) > 36) { px0 = e.clientX; moved = 1; const want = dx > 0 ? 1 : -1; if (want !== ui.face) turn(); }
    });
    addEventListener("pointerup", () => { px0 = null; });
    st.addEventListener("click", (e) => { if (!e.target.closest("button") && !moved && !R.classList.contains("edit")) turn(); });
    // fundo acompanha o mouse um pouco (profundidade)
    addEventListener("pointermove", (e) => {
      if (!ui.on || e.pointerType !== "mouse" || red()) return;
      R.style.setProperty("--px", ((0.5 - e.clientX / innerWidth) * 16).toFixed(1) + "px");
      R.style.setProperty("--py", ((0.5 - e.clientY / innerHeight) * 9).toFixed(1) + "px");
    }, { passive: true });
    addEventListener("resize", () => { if (ui.on) { layout(); paintSlots(); } });
    addEventListener("keydown", (e) => {
      if (!ui.on) return;
      if (e.key === "Escape") { e.preventDefault(); if (!R.querySelector(".vsPhoto").classList.contains("hidden")) R.querySelector(".vsPhoto").classList.add("hidden"); else if (R.classList.contains("edit")) closeDrawer(); else close(false); }
      if (e.target && e.target.tagName === "INPUT") return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { if ((e.key === "ArrowRight" ? 1 : -1) !== ui.face) turn(); }
    });
  }

  // ---------- abrir / fechar ----------
  function open(from) {
    build();
    const d = D();
    ui.from = from || "title";
    ui.look = Object.assign({}, d.look);
    ui.eq = Object.assign({}, d.eq);
    ui.eq0 = Object.assign({}, d.eq);
    ui.tint = Object.assign({}, d.tint || {});
    ui.tab = "roupa"; ui.slot = null; ui.pose = "Idle"; ui.emo = null; ui.face = 1; ui.fl = { r: -1, all: 0 };
    try { UI.show("vst"); } catch (e) {}
    R.classList.remove("hidden", "edit", "focus");
    R.classList.add("enter");
    setTimeout(() => R && R.classList.remove("enter"), 900);
    ui.on = 1;
    document.body.classList.add("vstOn");
    measure();
    layout();
    paintSlots();
    poses();
    tabs();
    coll();
    // o fundo começa nítido e desfoca: a câmera "acha" o personagem
    requestAnimationFrame(() => requestAnimationFrame(() => R.classList.add("focus")));
    ui.t0 = performance.now();
    if (!ui.raf) ui.raf = requestAnimationFrame(tick);
    fxStart();
  }
  function close(save) {
    if (save) commit();
    ui.on = 0;
    document.body.classList.remove("vstOn");
    R.classList.add("hidden");
    R.classList.remove("edit", "focus");
    if (ui.raf) cancelAnimationFrame(ui.raf);
    ui.raf = 0;
    if (ui.from === "profile" && typeof showProfile === "function") showProfile(); else UI.show("title");
  }
  function commit() {
    const d = SAVE.d;
    LOOK.sanitize(d);
    // o que não é seu (só provou) volta pro que estava
    for (const s of LOOK.SLOTS) { const k = ui.eq[s]; if (k && !owns(k)) ui.eq[s] = ui.eq0[s] && owns(ui.eq0[s]) ? ui.eq0[s] : null; }
    ui.look.body = d.look && d.look.body === 1 ? 1 : 0;
    d.look = Object.assign({}, ui.look);
    d.eq = Object.assign({}, ui.eq);
    const t = {};
    for (const k in ui.tint) if (owns(k) && LOOK.tintOk(k, ui.tint[k])) t[k] = ui.tint[k];
    d.tint = t;
    d.created = true;
    LOOK.sanitize(d);
    SAVE.save();
    try { for (const k in AVA) delete AVA[k]; } catch (e) {}
    LOOK.apply();
  }

  // ---------- medidas e câmera ----------
  let body = { top: 60, h: 64 }, S = 4;
  function measure() {
    // altura do corpo sem chapéu (o chapéu não muda o tamanho da câmera)
    const c = document.createElement("canvas");
    c.width = c.height = F;
    const eq = Object.assign({}, ui.eq);
    for (const s of LOOK.SLOTS) if (eq[s] && ITEMS[eq[s]] && RS(ITEMS[eq[s]]) === "hat") eq[s] = null;
    try { LOOK.drawPreview(c, { look: ui.look, eq, tint: {}, anim: "Idle", frame: 0, scale: 1, floor: false }); } catch (e) { return; }
    const a = c.getContext("2d").getImageData(0, 0, F, F).data;
    let y0 = F;
    for (let i = 3; i < a.length; i += 4) if (a[i] > 20) { y0 = (i >> 2) / F | 0; break; }
    if (y0 < F) body = { top: y0, h: FEET - y0 };
  }
  function layout() {
    const st = R.querySelector(".vsStage").getBoundingClientRect(), mob = innerHeight <= 500;
    // escala inteira: o corpo ocupa ~84% da altura do palco
    S = Math.max(2, Math.floor((st.height * (mob ? 0.86 : 0.82)) / (body.h + 6)));
    const rig = R.querySelector(".vsRig"), W = F * S;
    rig.style.width = rig.style.height = W + "px";
    const ax = st.width / 2, ay = st.height * (mob ? 0.95 : 0.93);
    rig.style.left = Math.round(ax - W / 2) + "px";
    rig.style.top = Math.round(ay - FEET * S) + "px";
    ui.anchor = { ax, ay, W, sw: st.width, sh: st.height, sl: st.left };
    camera();
  }
  function camera() {
    const rig = R.querySelector(".vsRig"), A = ui.anchor;
    if (!A) return;
    let gx = 50;
    if (!R.classList.contains("edit")) { rig.style.transform = "translate(0px,0px) scale(1)"; R.style.setProperty("--gx", "50%"); return; }
    // área livre entre o trilho e a gaveta
    const dw = R.querySelector(".vsDrawer").getBoundingClientRect(), rail = R.querySelector(".vsRail").getBoundingClientRect();
    const x0 = Math.max(rail.right, 0) + 8, x1 = (dw.left || innerWidth) - 8, cx = (x0 + x1) / 2 - A.sl;
    const s = SLR[ui.slot] || (ui.tab === "corpo" ? SLR.hat : ui.tab === "sets" ? { y: 0.5, z: 1 } : SLR.chest);
    // zoom limitado pra caber: na gaveta de conjuntos o corpo todo aparece
    let z = s.z;
    const room = Math.min((x1 - x0) / (body.h * S * 0.55), A.sh / (body.h * S * 0.5));
    z = Math.max(1, Math.min(z, room));
    if (ui.tab === "sets") z = Math.min(1, (A.sh * 0.94) / ((body.h + 8) * S));
    const fy = (body.top + s.y * body.h) * S, fx = F / 2 * S;
    const ty = ui.tab === "sets" ? A.sh * 0.5 : A.sh * (s.y > 0.8 ? 0.62 : s.y < 0.2 ? 0.42 : 0.5);
    const left = parseFloat(rig.style.left), top = parseFloat(rig.style.top);
    const tx = cx - left - z * fx, tyy = ty - top - z * fy;
    rig.style.transform = `translate(${tx.toFixed(1)}px,${tyy.toFixed(1)}px) scale(${z.toFixed(3)})`;
    gx = (cx + A.sl) / innerWidth * 100;
    R.style.setProperty("--gx", gx.toFixed(1) + "%");
  }

  // ---------- desenho do personagem ----------
  function frameNow(now) {
    if (ui.emo) {
      const E = ui.emo;
      let t = now - E.t0;
      for (const st of E.seq) {
        const A = anim(st[0]), n = st[2] || A.n, ms = st[1] || A.ms || 100, dur = n * ms;
        if (t < dur) return { a: st[0], f: Math.min(A.n - 1, Math.floor(t / ms)), jy: st[3] ? Math.sin(Math.min(1, t / dur) * Math.PI) * st[3] : 0 };
        t -= dur;
      }
      ui.emo = null;
      ui.t0 = now;
      poses();
    }
    const A = anim(ui.pose);
    return { a: ui.pose, f: Math.floor((now - ui.t0) / (A.ms || 120)) % A.n, jy: 0 };
  }
  function tick(now) {
    if (!ui.on) { ui.raf = 0; return; }
    const fr = frameNow(now);
    try {
      LOOK.drawPreview(cv, { look: ui.look, eq: ui.eq, tint: ui.tint, anim: fr.a, frame: fr.f, scale: 1, face: ui.face, floor: false });
      // o pulo sobe o desenho dentro do quadro (sombra e reflexo ficam no chão)
      if (fr.jy) { const x = cv.getContext("2d"), im = x.getImageData(0, 0, F, F); x.clearRect(0, 0, F, F); x.putImageData(im, 0, -Math.round(fr.jy)); }
      const r = ref.getContext("2d");
      r.clearRect(0, 0, F, F);
      if (!fr.jy) r.drawImage(cv, 0, 0);
    } catch (e) {}
    fxDraw(now);
    ui.raf = requestAnimationFrame(tick);
  }
  function emote(seq) {
    sfx("swap");
    ui.emo = { seq, t0: performance.now() };
    poses();
  }
  function poses() {
    R.querySelectorAll(".vsPose").forEach((b) => b.classList.toggle("on", !ui.emo && b.dataset.p === ui.pose));
  }
  // girar: o corpo "fecha" no meio do giro e volta virado pro outro lado
  function turn() {
    if (ui.turning) return;
    ui.turning = 1;
    sfx("swap");
    const el = R.querySelector(".vsTurn");
    if (red() || !el.animate) { ui.face = -ui.face; ui.turning = 0; return; }
    const a = el.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(.06) translateY(-1%)" }], { duration: 150, easing: "ease-in" });
    a.onfinish = () => {
      ui.face = -ui.face;
      const b = el.animate([{ transform: "scaleX(.06) translateY(-1%)" }, { transform: "scaleX(1.04)" }, { transform: "scaleX(1)" }], { duration: 230, easing: "ease-out" });
      b.onfinish = () => { ui.turning = 0; };
    };
  }

  // ---------- slots ----------
  function thumbOf(c, k) { try { LOOK.thumb(c, k ? [k] : [], { look: ui.look, full: !k }); } catch (e) {} }
  function paintSlots() {
    const L = R.querySelector(".vsCol.L"), Rr = R.querySelector(".vsCol.R"), rail = R.querySelector(".vsRail");
    L.innerHTML = ""; Rr.innerHTML = ""; rail.innerHTML = "";
    SL.forEach((s) => {
      const k = curKey(s.r), it = k && ITEMS[k], b = h("button", "vsSlot" + (it ? " q" + (it.rar | 0) : " empty"));
      const th = h("span", "th"), c = h("canvas");
      if (it) thumbOf(c, k);
      th.append(c);
      if (it && ui.tint[k]) { const dt = h("i", "dot"); dt.style.setProperty("--tc", ui.tint[k]); th.append(dt); }
      const tx = h("span", "tx");
      tx.append(h("span", "lb", s.nm));
      tx.append(h("span", "nm", it ? it.name : s.req ? "—" : "Vazio"));
      if (it) tx.append(h("span", "rr", LOOK.RAR[it.rar | 0] + (it.studio ? " \xB7 est\xFAdio" : "")));
      b.append(th, tx);
      b.onclick = () => { sfx("swap"); openSlot(s.r); };
      b.title = s.nm + (it ? ": " + it.name : "");
      (s.side === "L" ? L : Rr).append(b);
      const m = h("button", it ? "q" + (it.rar | 0) : "");
      const mc = h("canvas");
      if (it) thumbOf(mc, k);
      m.append(mc, h("i", null, s.nm));
      m.title = s.nm;
      m.setAttribute("aria-label", s.nm);
      m.classList.toggle("on", ui.tab === "roupa" && ui.slot === s.r);
      m.onclick = () => { sfx("swap"); openSlot(s.r); };
      rail.append(m);
    });
  }
  function coll() {
    const all = Object.keys(ITEMS).length, have = inv().length;
    R.querySelector(".vsColl").textContent = have;
    R.querySelector(".vsCollT").textContent = "/" + all;
  }
  function tabs() {
    R.querySelectorAll(".vsTab").forEach((b) => b.classList.toggle("on", b.dataset.t === ui.tab && (ui.tab !== "roupa" || true)));
  }
  function tab(t) {
    sfx("swap");
    if (t === "skill") { commit(); ui.on = 0; document.body.classList.remove("vstOn"); R.classList.add("hidden"); LOOK.open("edit", ui.from, "skill"); return; }
    ui.tab = t;
    tabs();
    if (t === "roupa") { closeDrawer(); return; }
    ui.slot = null;
    openDrawer();
  }

  // ---------- gaveta ----------
  function openSlot(r) {
    ui.tab = "roupa";
    ui.slot = r;
    ui.fl.r = -1;
    tabs();
    openDrawer();
  }
  function openDrawer() {
    R.classList.add("edit");
    drawer();
    paintSlots();
    requestAnimationFrame(camera);
    setTimeout(camera, 480);
  }
  function closeDrawer() {
    ui.slot = null;
    if (ui.tab !== "roupa") { ui.tab = "roupa"; tabs(); }
    R.classList.remove("edit");
    paintSlots();
    camera();
  }
  function drawer() {
    const H = R.querySelector(".vsDH"), B = R.querySelector(".vsDB"), T = R.querySelector(".vsTint");
    B.innerHTML = "";
    B.scrollTop = 0;
    T.classList.add("hidden");
    if (ui.tab === "corpo") { H.querySelector("b").textContent = "CORPO"; H.querySelector("span").textContent = LOOK.bodyName(ui.look.body) + " \xB7 fixo da conta"; return bodyTab(B); }
    if (ui.tab === "sets") { H.querySelector("b").textContent = "CONJUNTOS"; H.querySelector("span").textContent = "guarde at\xE9 4 visuais e troque num toque"; return setsTab(B); }
    const s = SLR[ui.slot];
    H.querySelector("b").textContent = s.nm;
    slotTab(B, s);
    tintRow(T, s);
  }
  function itemsFor(r, all) {
    const mine = inv().filter((k) => RS(ITEMS[k]) === r);
    if (!all) return mine;
    const rest = Object.keys(ITEMS).filter((k) => RS(ITEMS[k]) === r && mine.indexOf(k) < 0 && (ITEMS[k].price > 0 || ITEMS[k].unlock));
    return mine.concat(rest);
  }
  function how(it) {
    const u = it.unlock;
    if (!u) return it.price ? it.price + " moedas" : "loja";
    if (u.level) return "n\xEDvel " + u.level;
    if (u.map) return "onda " + u.wave;
    return u.src === "passe" ? "passe" : u.src === "loja" ? "z-coin" : u.src === "estudio" ? "est\xFAdio" : "caixa";
  }
  function slotTab(B, s) {
    const H = R.querySelector(".vsDH span"), r = s.r, cur = curKey(r);
    const mine = itemsFor(r, 0), list0 = itemsFor(r, ui.fl.all);
    H.textContent = mine.length + (mine.length === 1 ? " item seu" : " itens seus");
    // raridade
    const chips = h("div", "vsChips");
    const mk = (rr, label) => {
      const n = list0.filter((k) => rr < 0 || (ITEMS[k].rar | 0) === rr).length;
      if (rr >= 0 && !n) return;
      const b = h("button", "vsChip" + (rr >= 0 ? " q" + rr : "") + (ui.fl.r === rr ? " on" : ""));
      if (rr >= 0) b.append(h("i"));
      b.append(document.createTextNode(label + " "), h("small", null, n));
      b.onclick = () => { ui.fl.r = ui.fl.r === rr && rr >= 0 ? -1 : rr; sfx("swap"); drawer(); };
      chips.append(b);
    };
    mk(-1, "TODAS");
    for (let q = 0; q < 5; q++) mk(q, RAR_UP[q]);
    const allB = h("button", "vsChip" + (ui.fl.all ? " on" : ""), ui.fl.all ? "S\xD3 OS MEUS" : "VER TODOS");
    allB.onclick = () => { ui.fl.all = ui.fl.all ? 0 : 1; ui.fl.r = -1; sfx("swap"); drawer(); };
    chips.append(allB);
    B.append(chips);
    const g = h("div", "vsGrid");
    if (!s.req) {
      const n = h("button", "vsItem none" + (cur ? "" : " on")), c = h("canvas");
      c.width = c.height = 8;
      n.append(c, h("span", "nm", "Nada"));
      n.onclick = () => { unequip(r); };
      g.append(n);
    }
    const list = list0.filter((k) => ui.fl.r < 0 || (ITEMS[k].rar | 0) === ui.fl.r);
    list.sort((a, b) => (owns(b) ? 1 : 0) - (owns(a) ? 1 : 0) || (ITEMS[b].rar | 0) - (ITEMS[a].rar | 0));
    list.forEach((k) => {
      const it = ITEMS[k], mine2 = owns(k), b = h("button", "vsItem q" + (it.rar | 0) + (cur === k ? " on" : "") + (mine2 ? "" : " lock")), c = h("canvas");
      thumbOf(c, k);
      b.append(c, h("span", "nm", it.name));
      if (!mine2) b.append(h("i", "how", how(it)));
      else if (it.studio) b.append(h("i", "st", "EST\xDADIO"));
      if (ui.tint[k] && mine2) { const dt = h("i", "dot"); dt.style.setProperty("--tc", ui.tint[k]); b.append(dt); }
      b.title = it.name + " \xB7 " + LOOK.RAR[it.rar | 0] + (mine2 ? "" : " \xB7 " + how(it));
      b.onclick = () => { if (cur === k && !s.req) unequip(r); else equip(k); };
      g.append(b);
    });
    if (!list.length) g.append(h("p", "vsMore", ui.fl.all ? "Nada nesse filtro." : "Voc\xEA ainda n\xE3o tem pe\xE7a aqui."));
    if (!ui.fl.all) {
      const more = itemsFor(r, 1).length - mine.length;
      if (more > 0) {
        const p = h("p", "vsMore", "+" + more + " pra conseguir na loja, no passe e no n\xEDvel.");
        const bb = h("button", null, "ver");
        bb.onclick = () => { ui.fl.all = 1; sfx("swap"); drawer(); };
        p.append(bb);
        g.append(p);
      }
    }
    B.append(g);
  }
  function equip(k) {
    sfx("swap");
    const it = ITEMS[k];
    for (const s of LOOK.SLOTS) if (ui.eq[s] === k) ui.eq[s] = null;
    LOOK.equipInto(ui.eq, k);
    if (!owns(k)) try { UI.toast && UI.toast("PROVANDO: " + it.name.toUpperCase() + " (" + how(it) + ")", "#ffd84a"); } catch (e) {}
    pop();
    drawer();
    paintSlots();
  }
  function unequip(r) {
    sfx("swap");
    const s = slotOfEq(r);
    if (s) ui.eq[s] = null;
    drawer();
    paintSlots();
  }
  // brilho rápido no corpo quando troca a peça
  function pop() {
    const el = R.querySelector(".vsChar");
    if (red() || !el.animate) return;
    el.animate([{ filter: "brightness(1.8) drop-shadow(0 0 6px #ffd84a)" }, { filter: "none" }], { duration: 320, easing: "ease-out" });
  }
  // tinta spray da peça que está no slot
  function tintRow(T, s) {
    T.innerHTML = "";
    const k = curKey(s.r);
    if (!k) return;
    const it = ITEMS[k];
    T.classList.remove("hidden");
    const hd = h("div", "hd");
    hd.append(h("b", null, "TINTA SPRAY"));
    if (!tintable(k)) { hd.append(h("span", null, (it.rar | 0) >= 4 ? "lend\xE1rio n\xE3o tinge: a cor \xE9 dele" : "essa pe\xE7a n\xE3o tinge")); T.append(hd); return; }
    if (!owns(k)) { hd.append(h("span", null, "s\xF3 d\xE1 pra tingir o que \xE9 seu")); T.append(hd); return; }
    const cur = ui.tint[k], z = LOOK.SPRAY.find((q) => q[0] === cur);
    hd.append(h("span", null, z ? z[1] : "cor original"));
    T.append(hd);
    const sw = h("div", "vsSw");
    const o = h("button", "vsCan orig" + (cur ? "" : " on"));
    o.append(h("i"));
    o.title = "Cor original";
    o.onclick = () => { delete ui.tint[k]; spray(); };
    sw.append(o);
    const lv = level();
    LOOK.SPRAY.forEach(([hx, nm, need]) => {
      const lk = lv < need, b = h("button", "vsCan" + (cur === hx ? " on" : "") + (lk ? " lock" : ""));
      const i = h("i");
      i.style.setProperty("--tc", hx);
      b.append(i);
      b.title = nm + (lk ? " \xB7 libera no n\xEDvel " + need : "");
      if (lk) b.dataset.lv = "NV " + need;
      b.onclick = () => {
        if (lk) { sfx("deny"); try { UI.toast("TINTA " + nm.toUpperCase() + ": LIBERA NO N\xCDVEL " + need, "#ffd84a"); } catch (e) {} return; }
        ui.tint[k] = hx;
        spray();
      };
      sw.append(b);
    });
    T.append(sw);
    function spray() {
      sfx("hiss");
      pop();
      sprayFx();
      tintRow(T, s);
      paintSlots();
      R.querySelectorAll(".vsDB .vsItem.on .dot").forEach((d) => d.remove());
      const on = R.querySelector(".vsDB .vsItem.on");
      if (on && ui.tint[k]) { const dt = h("i", "dot"); dt.style.setProperty("--tc", ui.tint[k]); on.append(dt); }
    }
  }
  function bodyTab(B) {
    const L = ui.look;
    const dots = (label, list, cur, val, pick, col, name) => {
      const row = h("div", "vsRow");
      row.append(h("b", null, label), h("span", null, name(list[cur], cur)));
      const box = h("div", "vsDots");
      list.forEach((v, i) => {
        const b = h("button", val(i) === cur ? "on" : "");
        b.style.background = col(v);
        b.title = name(v, i);
        b.setAttribute("aria-label", name(v, i));
        b.onclick = () => { sfx("swap"); pick(i); measureRefresh(); };
        box.append(b);
      });
      row.append(box);
      B.append(row);
    };
    // pele do mais claro pro mais escuro
    const lum = (hx) => { const n = parseInt(hx.slice(1), 16); return (n >> 16 & 255) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11; };
    const ord = LOOK.SKIN_TONES.map((v, i) => i).sort((a, b) => lum(LOOK.SKIN_TONES[b][0]) - lum(LOOK.SKIN_TONES[a][0]));
    const sk = h("div", "vsRow");
    sk.append(h("b", null, "PELE"));
    const skb = h("div", "vsDots");
    ord.forEach((i) => { const b = h("button", L.skin === i ? "on" : ""); b.style.background = LOOK.SKIN_TONES[i][0]; b.setAttribute("aria-label", "Pele " + (i + 1)); b.onclick = () => { sfx("swap"); L.skin = i; measureRefresh(); }; skb.append(b); });
    sk.append(skb);
    B.append(sk);
    dots("OLHOS", LOOK.EYES, L.eyes, (i) => i, (i) => { L.eyes = i; }, (v) => v[0], (v) => v ? v[1] : "");
    const hr = h("div", "vsRow");
    hr.append(h("b", null, "CABELO"), h("span", null, LOOK.HAIR_NAMES[L.hairStyle] || ""));
    const hb = h("div", "vsNames");
    LOOK.HAIR_NAMES.forEach((nm, i) => { const b = h("button", L.hairStyle === i ? "on" : "", nm); b.onclick = () => { sfx("swap"); L.hairStyle = i; measureRefresh(); }; hb.append(b); });
    hr.append(hb);
    B.append(hr);
    dots("COR DO CABELO", LOOK.HAIR_COLS, L.hairColor, (i) => i, (i) => { L.hairColor = i; }, (v) => v[0], (v) => v ? v[1] : "");
    const hat = curKey("hat");
    if (hat && ITEMS[hat].hideHair && !ITEMS[hat].keepHair) B.append(h("p", "vsNote", "Com " + ITEMS[hat].name.toLowerCase() + " o cabelo fica por baixo. Tire em CABE\xC7A pra ver o corte inteiro."));
  }
  function measureRefresh() { pop(); drawer(); paintSlots(); }
  function setsTab(B) {
    const d = D(), box = h("div", "vsSets"), same = (z) => z && LOOK.SLOTS.every((s) => (z.eq[s] || null) === (ui.eq[s] || null));
    for (let i = 0; i < 4; i++) {
      const z = d.sets[i], c = h("div", "vsSet" + (same(z) ? " cur" : "")), cvs = h("canvas");
      cvs.width = 88; cvs.height = 80;
      c.append(cvs);
      if (z) try { LOOK.drawPreview(cvs, { look: ui.look, eq: z.eq, tint: z.tint, anim: "Idle", frame: 0, scale: 1 }); } catch (e) {}
      else c.append(h("i", "emp", "VAZIO"));
      const nm = h("input");
      nm.maxLength = 16;
      nm.value = z ? z.n || "Conjunto " + (i + 1) : "Conjunto " + (i + 1);
      nm.setAttribute("aria-label", "Nome do conjunto " + (i + 1));
      nm.onchange = () => { const q = D().sets[i]; if (q) { q.n = nm.value.trim().slice(0, 16) || "Conjunto " + (i + 1); SAVE.save(); } };
      c.append(nm);
      const bb = h("div", "bb"), wear = h("button", "go", "VESTIR"), keep = h("button", null, z ? "TROCAR" : "GUARDAR");
      wear.disabled = !z;
      wear.onclick = () => {
        const q = D().sets[i];
        if (!q) return;
        let miss = 0;
        // veste só o que ainda é seu; tinta só onde vale
        for (const s of LOOK.SLOTS) { const k = q.eq[s]; if (k && !owns(k)) miss++; }
        for (const s of LOOK.SLOTS) if (s === "head" || s.indexOf("acc") === 0) ui.eq[s] = null;
        for (const s of LOOK.SLOTS) { const k = q.eq[s]; if (k && ITEMS[k] && owns(k)) LOOK.equipInto(ui.eq, k); }
        for (const k in q.tint) if (owns(k) && LOOK.tintOk(k, q.tint[k])) ui.tint[k] = q.tint[k];
        sfx("swap");
        pop();
        if (miss) try { UI.toast(miss + (miss > 1 ? " PE\xC7AS DESSE CONJUNTO VOC\xCA N\xC3O TEM MAIS" : " PE\xC7A DESSE CONJUNTO VOC\xCA N\xC3O TEM MAIS"), "#ff9a3c"); } catch (e) {}
        drawer();
        paintSlots();
      };
      keep.onclick = () => {
        const dd = SAVE.d, eq = {}, t = {};
        for (const s of LOOK.SLOTS) eq[s] = ui.eq[s] && owns(ui.eq[s]) ? ui.eq[s] : null;
        for (const s of LOOK.SLOTS) { const k = eq[s]; if (k && ui.tint[k]) t[k] = ui.tint[k]; }
        while (dd.sets.length < 4) dd.sets.push(null);
        dd.sets[i] = { n: nm.value.trim().slice(0, 16) || "Conjunto " + (i + 1), eq, tint: t };
        SAVE.save();
        sfx("buy");
        try { UI.toast("CONJUNTO GUARDADO", "#8be04e"); } catch (e) {}
        drawer();
      };
      bb.append(wear, keep);
      c.append(bb);
      box.append(c);
    }
    B.append(box);
    B.append(h("p", "vsNote", "GUARDAR salva o que voc\xEA est\xE1 vestindo agora, com a tinta de cada pe\xE7a. Os conjuntos ficam na sua conta."));
  }

  // ---------- dado: visual aleatório só com o que é seu ----------
  function dice() {
    sfx("swap");
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    for (const s of LOOK.SLOTS) if (s === "head" || s.indexOf("acc") === 0) ui.eq[s] = null;
    SL.forEach((s) => {
      const list = inv().filter((k) => RS(ITEMS[k]) === s.r);
      if (!list.length) return;
      if (!s.req && Math.random() < 0.4) return;
      LOOK.equipInto(ui.eq, pick(list));
    });
    const el = R.querySelector(".vsTurn");
    if (!red() && el.animate) el.animate([{ transform: "translateY(0)" }, { transform: "translateY(-4%) rotate(-2deg)" }, { transform: "translateY(0)" }], { duration: 300, easing: "ease-out" });
    pop();
    if (R.classList.contains("edit")) drawer();
    paintSlots();
  }

  // ---------- fumaça/cinza no ar e jato de spray ----------
  let parts = [], fctx = null, lastFx = 0;
  function fxStart() {
    if (!fx) return;
    fx.width = Math.round(innerWidth / 2);
    fx.height = Math.round(innerHeight / 2);
    fctx = fx.getContext("2d");
    parts = [];
    if (red()) return;
    const n = innerWidth < 900 ? 22 : 40;
    for (let i = 0; i < n; i++) parts.push(ash(true));
  }
  function ash(any) {
    const big = Math.random() < 0.18;
    return { x: Math.random() * fx.width, y: any ? Math.random() * fx.height : -6, vx: 4 + Math.random() * 8, vy: 6 + Math.random() * 10, r: big ? 2 + Math.random() * 3 : 0.6 + Math.random() * 1.1, a: big ? 0.08 + Math.random() * 0.08 : 0.25 + Math.random() * 0.35, ember: Math.random() < 0.25, ph: Math.random() * 6 };
  }
  function sprayFx() {
    if (red() || !fx) return;
    const rig = R.querySelector(".vsChar").getBoundingClientRect(), cx = (rig.left + rig.width / 2) / 2, cy = (rig.top + rig.height * 0.6) / 2;
    const k = curKey(ui.slot), col = k && ui.tint[k] || "#e8e4d8";
    for (let i = 0; i < 26; i++) parts.push({ x: cx + (Math.random() - 0.5) * 30, y: cy + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, r: 0.8 + Math.random() * 1.6, a: 0.9, sp: 1, col, life: 0.5 + Math.random() * 0.4 });
  }
  function fxDraw(now) {
    if (!fctx) return;
    const dt = Math.min(0.05, (now - (lastFx || now)) / 1000);
    lastFx = now;
    const x = fctx;
    x.clearRect(0, 0, fx.width, fx.height);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.sp) {
        p.life -= dt;
        p.vx *= 0.92; p.vy *= 0.92;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        x.globalAlpha = Math.min(1, p.life * 2);
        x.fillStyle = p.col;
        x.fillRect(p.x, p.y, p.r, p.r);
        continue;
      }
      p.ph += dt;
      p.x += Math.sin(p.ph * 1.3) * 0.15;
      if (p.y > fx.height + 6 || p.x > fx.width + 6) { parts[i] = ash(false); parts[i].x = Math.random() * fx.width * 0.8 - 20; continue; }
      x.globalAlpha = p.a * (p.ember ? 0.6 + 0.4 * Math.sin(p.ph * 5) : 1);
      x.fillStyle = p.ember ? "#ffb060" : "#c8c0b8";
      if (p.r > 1.8) { x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); } else x.fillRect(p.x, p.y, p.r, p.r);
    }
    x.globalAlpha = 1;
  }

  // ---------- foto ----------
  let photoBlob = null;
  function photo() {
    sfx("swap");
    const W = 1280, H2 = 720, c = document.createElement("canvas");
    c.width = W; c.height = H2;
    const x = c.getContext("2d");
    const bg = new Image();
    bg.onload = () => {
      const s = Math.max(W / bg.width, H2 / bg.height) * 1.08, bw = bg.width * s, bh = bg.height * s;
      x.imageSmoothingEnabled = true;
      x.drawImage(bg, (W - bw) / 2, (H2 - bh) * 0.42, bw, bh);
      let g = x.createRadialGradient(W / 2, H2 * 0.55, 60, W / 2, H2 * 0.55, W * 0.62);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(4,3,8,.78)");
      x.fillStyle = g; x.fillRect(0, 0, W, H2);
      g = x.createRadialGradient(W / 2, H2 * 0.45, 10, W / 2, H2 * 0.45, 300);
      g.addColorStop(0, "rgba(255,206,120,.22)"); g.addColorStop(1, "rgba(255,160,70,0)");
      x.fillStyle = g; x.fillRect(0, 0, W, H2);
      // personagem grande + reflexo no chão molhado
      const k = Math.max(3, Math.floor((H2 * 0.78) / (body.h + 6))), t = document.createElement("canvas");
      t.width = t.height = F;
      const fr = frameNow(performance.now());
      LOOK.drawPreview(t, { look: ui.look, eq: ui.eq, tint: ui.tint, anim: fr.a, frame: fr.f, scale: 1, face: ui.face, floor: false });
      x.imageSmoothingEnabled = false;
      const ox = W / 2 - F / 2 * k, oy = H2 * 0.93 - FEET * k;
      x.fillStyle = "rgba(0,0,0,.6)";
      x.beginPath(); x.ellipse(W / 2, H2 * 0.93, 20 * k, 2.4 * k, 0, 0, 7); x.fill();
      x.save(); x.globalAlpha = 0.18; x.translate(0, 2 * (oy + FEET * k)); x.scale(1, -1); x.drawImage(t, ox, oy, F * k, F * k); x.restore();
      g = x.createLinearGradient(0, H2 * 0.93, 0, H2);
      g.addColorStop(0, "rgba(6,5,10,0)"); g.addColorStop(1, "rgba(6,5,10,.85)");
      x.fillStyle = g; x.fillRect(0, H2 * 0.93, W, H2 * 0.07);
      x.drawImage(t, ox, oy, F * k, F * k);
      // assinatura no muro
      const nm = ($("tName") && $("tName").textContent || "VOC\xCA").toUpperCase();
      x.save(); x.translate(44, 64); x.rotate(-0.025);
      x.font = "40px Yoster, monospace"; x.fillStyle = "#e8862a"; x.fillRect(-12, -40, x.measureText(nm).width + 24, 52);
      x.fillStyle = "#1a0d00"; x.fillText(nm, 0, 0);
      x.restore();
      x.font = "22px Pixelzone, monospace"; x.fillStyle = "rgba(243,234,216,.85)";
      x.fillText("N\xCDVEL " + level() + " \xB7 " + inv().length + " PE\xC7AS", 44, 108);
      x.font = "44px Yoster, monospace"; x.textAlign = "right";
      x.fillStyle = "#1b0302"; x.fillText("QUEBRADA Z", W - 40, H2 - 36);
      x.fillStyle = "#ffd84a"; x.fillText("QUEBRADA Z", W - 44, H2 - 40);
      c.toBlob((b) => {
        photoBlob = b;
        const P = R.querySelector(".vsPhoto"), img = P.querySelector("img");
        if (img.src) try { URL.revokeObjectURL(img.src); } catch (e) {}
        img.src = URL.createObjectURL(b);
        const file = new File([b], "quebrada-z-visual.png", { type: "image/png" });
        const sh = P.querySelector(".vsShare");
        sh.classList.toggle("hidden", !(navigator.canShare && navigator.canShare({ files: [file] })));
        sh.onclick = () => navigator.share({ files: [file], title: "Quebrada Z", text: "Meu visual no Quebrada Z" }).catch(() => {});
        P.querySelector(".vsDl").onclick = () => { const a = document.createElement("a"); a.href = img.src; a.download = "quebrada-z-visual.png"; document.body.append(a); a.click(); a.remove(); try { UI.toast("IMAGEM BAIXADA"); } catch (e) {} };
        P.classList.remove("hidden");
        try { SFX.hiss && SFX.hiss(); } catch (e) {}
      }, "image/png");
    };
    bg.src = innerWidth < 1000 ? "media/vestiario/fundo-leve.webp" : "media/vestiario/fundo.webp";
  }

  window.VST = { open, close, ui };
  // a foto do personagem no menu e no perfil também abre o vestiário
  const hook = () => {
    for (const id of ["tAvatar", "pfAvatar"]) {
      const c = $(id);
      if (!c || c.dataset.vst) continue;
      c.dataset.vst = 1;
      c.style.cursor = "pointer";
      c.title = "Abrir o vesti\xE1rio";
      c.addEventListener("click", (e) => { e.stopPropagation(); sfx("swap"); open(id === "pfAvatar" ? "profile" : "title"); });
    }
  };
  hook();
  addEventListener("load", hook);
})();
