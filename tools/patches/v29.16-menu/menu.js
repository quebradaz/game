// ==== MENU v29.16: tela de entrada + intro, menu principal "o muro da quebrada", logo animado, carimbos da partida ====
(function () {
  const $q = (id) => document.getElementById(id);
  const red = () => { try { return fxReduced(); } catch (e) { return matchMedia("(prefers-reduced-motion:reduce)").matches; } };
  const touch = matchMedia("(pointer:coarse)").matches;

  // ---------------------------------------------------------------- ícones pixel (desenhados aqui, 12x12, com sombra preta)
  const PAL = { k: "#0b0910", w: "#e8e2cf", y: "#ffd84a", g: "#8be04e", r: "#e0283a", o: "#ff9a3c", b: "#8ab8ff", d: "#6a6478", s: "#b9b4a8", c: "#c97a3a" };
  function px(rows, cls) {
    const h = rows.length, w = rows[0].length, P = {};
    rows.forEach((r, y) => {
      for (let x = 0; x < w;) {
        const c = r[x];
        if (c === ".") { x++; continue; }
        let e = x;
        while (e < w && r[e] === c) e++;
        (P[c] || (P[c] = [])).push("M" + x + " " + y + "h" + (e - x) + "v1h-" + (e - x) + "z");
        x = e;
      }
    });
    const all = Object.values(P).flat().join("");
    return '<svg class="' + (cls || "qmIco") + '" viewBox="0 0 ' + (w + 1) + " " + (h + 1) + '" aria-hidden="true"><path fill="#000" transform="translate(1 1)" d="' + all + '"/>' +
      Object.keys(P).map((c) => '<path fill="' + PAL[c] + '" d="' + P[c].join("") + '"/>').join("") + "</svg>";
  }
  const ICO = {
    online: ["g..........g", ".g..g..g..g.", "g..g....g..g", "g.g..yy..g.g", "g.g.yyyy.g.g", ".g...yy...g.", "..g..ww..g..", ".....ww.....", "....w..w....", "....wwww....", "...w....w...", "..ww....ww.."],
    amigos: ["............", "...yy...ww..", "..yyyy.wwww.", "..yyyy.wwww.", "...yy...ww..", "............", ".yyyyyywwwww", "yyyyyyywwwww", "yyyyyyywwwww", "yyyyyyywwwww", "............", "............"],
    passe: ["............", "............", "yyyyyyyyyyyy", "yyyyy.yyyyyy", ".yyyy.yykyy.", "..yyy.ykkky.", "..yyy.yykyy.", ".yyyy.yyyyyy", "yyyyy.yyyyyy", "yyyyyyyyyyyy", "............", "............"],
    loja: ["....wwww....", "...w....w...", "...w....w...", ".oooooooooo.", ".oyyyyyyyyo.", ".oooooooooo.", ".oooooooooo.", ".ooooyyoooo.", ".oooyooyooo.", ".ooooyyoooo.", ".oooooooooo.", "............"],
    personagem: ["...rrrrr....", "..rrrrrrr...", "..rrrrrrrrrr", "...ccccc....", "...ckcck....", "...ccccc....", "....ccc.....", "..ddddddd...", ".ddddddddd..", ".ddddddddd..", ".ddddddddd..", "............"],
    perfil: ["............", ".wwwwwwwwww.", ".wccwwwwwww.", ".wccw.dddd..", ".wccwwwwwww.", ".wddw.ddd...", ".wddwwwwwww.", ".wwwwwwwwww.", "............", "............", "............", "............"],
    ranking: ["..yyyyyyyy..", "yyyyyyyyyyyy", "y.yyyyyyyy.y", "y.yyykyyyy.y", ".yyyyyyyyyy.", "...yyyyyy...", "....yyyy....", ".....yy.....", ".....yy.....", "....yyyy....", "...wwwwww...", "...wwwwww..."],
    ajustes: [".....ww.....", "..w.wwww.w..", "..wwwwwwww..", "...ww..ww...", ".www....www.", ".www....www.", "...ww..ww...", "..wwwwwwww..", "..w.wwww.w..", ".....ww.....", "............", "............"],
    ajuda: ["...yyyyy....", "..yy...yy...", ".......yy...", "......yy....", ".....yy.....", ".....yy.....", "............", ".....yy.....", ".....yy.....", "............"],
    feedback: [".gggggggggg.", "gggggggggggg", "ggkggkggkggg", "gggggggggggg", ".gggggggggg.", "...ggg......", "..gg........", ".g.........."],
    head: ["...wwwwww...", "..wwwwwwww..", ".wwwwwwwwww.", ".wkkwwwwkkw.", ".wkkwwwwkkw.", ".wwwwkkwwww.", "..wwwwwwww..", "...wkwkwkw..", "...wwwwwww..", "r..........r", "rr........rr"],
    fist: ["..cccccc....", ".cckckckc...", ".cccccccc...", ".cckckckcc..", ".cccccccccc.", ".cccccccccc.", "..ccccccccc.", "...ccccccc..", "...ccccccc..", "............"],
    fire: [".....r......", "....rr......", "....rro.....", "...rroo..r..", "..rrooo.rr..", "..rrooyyorr.", ".rrooyyyoor.", ".rroyyyyyor.", ".rroyyyyyor.", "..rroyyyorr.", "...rrrrrrr.."]
  };

  // ---------------------------------------------------------------- escala (--mu) contra 1280x640
  function mu() {
    let ui = 1;
    try { ui = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ui")) || 1; } catch (e) {}
    const m = Math.max(0.6, Math.min(2.4, Math.min(innerWidth / 1280, innerHeight / 640))) * ui;
    document.documentElement.style.setProperty("--mu", m.toFixed(3));
  }
  mu();
  addEventListener("resize", mu);

  // ---------------------------------------------------------------- logo: separa o Z vermelho do resto (mesma regra do intro/arte.py)
  function splitLogo(src, done) {
    const im = new Image();
    im.onload = () => {
      try {
        const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement("canvas");
        c.width = w; c.height = h;
        const x = c.getContext("2d");
        x.drawImage(im, 0, 0);
        const D = x.getImageData(0, 0, w, h), d = D.data, n = w * h, red = new Uint8Array(n), near = new Uint8Array(n);
        for (let i = 0; i < n; i++) {
          const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
          red[i] = a > 0 && r > 110 && g < 90 && b < 90 && r > g * 1.8 ? 1 : 0;
        }
        for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
          if (!red[y * w + xx]) continue;
          for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
            const X = xx + dx, Y = y + dy;
            if (X >= 0 && Y >= 0 && X < w && Y < h) near[Y * w + X] = 1;
          }
        }
        const Z = x.createImageData(w, h), B = x.createImageData(w, h);
        for (let i = 0; i < n; i++) {
          const take = near[i] && (red[i] || d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] < 200);
          const T = take ? Z.data : B.data;
          T[i * 4] = d[i * 4]; T[i * 4 + 1] = d[i * 4 + 1]; T[i * 4 + 2] = d[i * 4 + 2]; T[i * 4 + 3] = d[i * 4 + 3];
        }
        x.putImageData(B, 0, 0);
        const base = c.toDataURL();
        x.clearRect(0, 0, w, h);
        x.putImageData(Z, 0, 0);
        done(base, c.toDataURL());
      } catch (e) { done(null); }
    };
    im.onerror = () => done(null);
    im.src = src;
  }

  // ---------------------------------------------------------------- respingo de tinta onde tocou
  function splash(x, y, n, cols) {
    if (red()) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i"), a = Math.random() * Math.PI * 2, d = 16 + Math.random() * 34;
      s.className = "qmSpl";
      s.style.left = x + "px"; s.style.top = y + "px";
      s.style.setProperty("--dx", Math.cos(a) * d + "px");
      s.style.setProperty("--dy", Math.sin(a) * d + 10 + "px");
      s.style.setProperty("--c", cols[i % cols.length]);
      const z = 3 + (Math.random() * 4 | 0);
      s.style.width = s.style.height = z + "px";
      document.body.append(s);
      setTimeout(() => s.remove(), 520);
    }
  }

  // ---------------------------------------------------------------- menu principal
  function setupTitle() {
    const T = $q("title");
    if (!T || T.dataset.qm) return;
    T.dataset.qm = 1;
    document.body.classList.add("qm");
    // logo animado
    const L = $q("tLogo"), wrap = document.createElement("div");
    wrap.className = "qmLogo";
    wrap.setAttribute("role", "img");
    wrap.setAttribute("aria-label", "Quebrada Z");
    L.parentNode.insertBefore(wrap, L);
    wrap.append(L);
    splitLogo(L.src || ART.logo, (base, z) => {
      if (!base) return;
      L.src = base;
      const zi = new Image();
      zi.className = "qmZ";
      zi.alt = "";
      zi.src = z;
      wrap.append(zi);
      // escorridos (coordenadas do logo 640x401): vermelhos saem do Z, verdes das letras
      const D = [[247, 372, 9, "#b80f17", "#e0222b", 3.6, 0], [272, 380, 6, "#b80f17", "#e0222b", 4.2, 1.3], [393, 360, 11, "#b80f17", "#e0222b", 3.9, 2.2], [410, 341, 7, "#b80f17", "#e0222b", 4.6, .6],
        [96, 300, 6, "#3f9a22", "#8be04e", 5.2, 1.8], [205, 288, 8, "#3f9a22", "#8be04e", 4.8, 3.1], [478, 292, 7, "#3f9a22", "#8be04e", 5.6, .9], [566, 276, 6, "#3f9a22", "#8be04e", 5, 2.6]];
      for (const [x, y, h, c, c2, d, w] of D) {
        const e = document.createElement("i");
        e.className = "qmDrip";
        e.style.cssText = "left:" + (x / 6.4) + "%;top:" + (y / 4.01) + "%;--h:" + h + "%;--c:" + c + ";--c2:" + c2 + ";--d:" + d + "s;--w:" + w + "s";
        wrap.append(e);
      }
      for (const [x, y, w] of [[51, 5, 0], [26, 36, 2.7]]) {
        const g = document.createElement("i");
        g.className = "qmGlint";
        g.style.cssText = "--x:" + x + "%;--y:" + y + "%;--w:" + w + "s";
        wrap.append(g);
      }
    });
    wrap.onclick = (e) => {
      wrap.classList.remove("hit");
      void wrap.offsetWidth;
      wrap.classList.add("hit");
      setTimeout(() => wrap.classList.remove("hit"), 500);
      splash(e.clientX, e.clientY, 14, ["#e0222b", "#8be04e", "#b80f17"]);
      try { SFX.hiss(); } catch (er) {}
      try { vibe(18); } catch (er) {}
    };
    // JOGAR: rebites, seta e escorridos que descem no passar do mouse
    const P = $q("bPlay");
    P.insertAdjacentHTML("beforeend", '<i class="qmArr" aria-hidden="true"></i><i class="qmRiv l"></i><i class="qmRiv r"></i>' +
      [[14, 10], [31, 16], [57, 8], [78, 13]].map(([l, h]) => '<i class="qmPDrip" style="left:' + l + "%;--h:" + h + 'px"></i>').join(""));
    // placas: ordem (o que mais se usa primeiro), ícones e quebra de linha
    const R = T.querySelector(".tRow"), map = { bOnline: "online", bFriends: "amigos", bEco: "passe", bMShop: "loja", bChar: "personagem", bProfile: "perfil", bRank: "ranking", bSet: "ajustes" };
    const ord = ["bOnline", "bFriends", "bEco", "bMShop", "bZc", "|", "bChar", "bProfile", "bRank", "bSet"];
    for (const id of ord) {
      if (id === "|") { const br = document.createElement("i"); br.className = "qmBr"; R.append(br); continue; }
      const b = $q(id);
      if (!b) continue;
      if (map[id] && !b.querySelector(".qmIco")) b.insertAdjacentHTML("afterbegin", px(ICO[map[id]]));
      R.append(b);
    }
    for (const b of R.querySelectorAll(".btn")) if (!b.querySelector(".qmTag")) b.insertAdjacentHTML("beforeend", '<i class="qmTag hidden"></i>');
    // topo direito numa fileira: ajuda, feedback, sino
    const TR = document.createElement("div");
    TR.className = "qmTopR";
    T.append(TR);
    for (const id of ["bHelp", "bFeed", "ntBell"]) { const b = $q(id); if (b) TR.append(b); }
    $q("bHelp").insertAdjacentHTML("afterbegin", px(ICO.ajuda));
    $q("bFeed").insertAdjacentHTML("afterbegin", px(ICO.feedback));
    // toque: respingo + vibração (o som de clique já vem do clique global da v29.14)
    T.addEventListener("pointerdown", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      try { if (touch && navigator.vibrate) navigator.vibrate(8); } catch (er) {}
      if (b.id === "bPlay") splash(e.clientX, e.clientY, 12, ["#ff4a3a", "#ffd84a", "#8e1611"]);
      else if (b.closest(".tRow")) splash(e.clientX, e.clientY, 6, ["#8be04e", "#ffd84a", "#e8e2cf"]);
    });
    // profundidade: logo, menu e fundo andam um pouco com o mouse
    let raf = 0, mx = 0, my = 0;
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || red() || T.classList.contains("hidden")) return;
      mx = (e.clientX / innerWidth - 0.5) * 18;
      my = (e.clientY / innerHeight - 0.5) * 10;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        T.style.setProperty("--qx", mx.toFixed(1) + "px");
        T.style.setProperty("--qy", my.toFixed(1) + "px");
        document.body.style.setProperty("--qx", mx.toFixed(1) + "px");
        document.body.style.setProperty("--qy", my.toFixed(1) + "px");
      });
    }, { passive: true });
    setInterval(tags, 1500);
    tags();
  }
  // etiquetas vivas nas placas
  function tag(id, txt, col) {
    const b = $q(id), t = b && b.querySelector(".qmTag");
    if (!t) return;
    t.classList.toggle("hidden", !txt);
    if (txt && t.textContent !== txt) t.textContent = txt;
    if (col) t.style.setProperty("--tg", col);
  }
  function tags() {
    const T = $q("title");
    if (!T || T.classList.contains("hidden")) return;
    document.body.classList.toggle("qmRed", !!(SAVE && SAVE.d && SAVE.d.redFx));
    try {
      const P = ECO.data && ECO.data.pass;
      const lv = P && ECO.passLv ? ECO.passLv(P).lv : 0;
      tag("bEco", lv ? "NV " + lv : "", "#ffd84a");
    } catch (e) {}
    try {
      const n = typeof FRIENDS !== "undefined" && FRIENDS.on ? Object.keys(FRIENDS.on).length : 0;
      tag("bOnline", n ? n + " ON" : "", "#8be04e");
    } catch (e) {}
  }

  // ---------------------------------------------------------------- tela de entrada + intro
  const KEY = "qz_intro";
  const seen = () => { try { return localStorage.getItem(KEY) === QZ_VERSION; } catch (e) { return true; } };
  function introSrc() {
    const v = document.createElement("video");
    if (v.canPlayType('video/mp4; codecs="avc1.4D401F, mp4a.40.2"')) return "media/intro/intro.mp4";
    if (v.canPlayType('video/webm; codecs="vp9, opus"')) return "media/intro/intro.webm";
    return null;
  }
  function playIntro(done) {
    const src = introSrc();
    if (!src) return done();
    try { localStorage.setItem(KEY, QZ_VERSION); } catch (e) {}
    const box = document.createElement("div"), v = document.createElement("video"), sk = document.createElement("button");
    box.id = "qmIntro";
    v.src = src;
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.preload = "auto";
    sk.className = "qeSkip";
    sk.textContent = "PULAR ▸";
    box.append(v, sk);
    document.body.append(box);
    // a música do menu espera a intro acabar
    let want = null, orig = null;
    try { want = SFX.musState.want; orig = SFX.mus; SFX.mus(null); SFX.mus = (k) => { want = k; }; } catch (e) {}
    let fin = 0;
    const end = () => {
      if (fin) return;
      fin = 1;
      clearTimeout(tm);
      removeEventListener("keydown", key);
      try { if (orig) { SFX.mus = orig; SFX.mus(want || "amb"); } } catch (e) {}
      box.classList.add("out");
      try { v.pause(); } catch (e) {}
      setTimeout(() => box.remove(), 520);
      done();
    };
    const key = (e) => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") end(); };
    addEventListener("keydown", key);
    sk.onclick = (e) => { e.stopPropagation(); end(); };
    v.onended = end;
    v.onerror = end;
    const tm = setTimeout(end, 14000);
    const p = v.play();
    if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(end); });
  }
  function entry() {
    const E = document.createElement("div");
    E.id = "qmEntry";
    E.setAttribute("role", "button");
    E.setAttribute("tabindex", "0");
    E.setAttribute("aria-label", "Entrar no jogo");
    try { E.style.backgroundImage = "url(" + ART.noite + ")"; } catch (e) {}
    E.innerHTML = '<img class="qeLogo" alt="Quebrada Z"><div class="qeGo">' + (touch ? "TOQUE PRA ENTRAR" : "CLIQUE PRA ENTRAR") + '</div><div class="qeLine">O RIO CAIU. A QUEBRADA NÃO.</div>' +
      '<div class="qeFoot">' + (seen() ? '<button class="qeBtn" id="qeIntro">▶ VER A INTRO</button>' : "") + '</div><div class="qeVer">v' + QZ_VERSION + "</div>";
    E.querySelector(".qeLogo").src = ART.logo;
    document.body.append(E);
    let gone = 0;
    const go = (force) => {
      if (gone) return;
      gone = 1;
      removeEventListener("keydown", key);
      try { SFX.musUnlock(); } catch (e) {}
      try { window.QMENU_KICK && window.QMENU_KICK(); } catch (e) {}
      const cn = navigator.connection, intro = force || (!seen() && !red() && !(cn && cn.saveData));
      const close = () => { E.classList.add("out"); setTimeout(() => E.remove(), 650); };
      if (intro) playIntro(close);
      else close();
    };
    const key = (e) => { if ((e.key === "Enter" || e.key === " ") && !$q("qzLoad")) { e.preventDefault(); go(); } };
    addEventListener("keydown", key);
    E.addEventListener("click", (e) => {
      if ($q("qzLoad")) return;
      go(!!e.target.closest("#qeIntro"));
    });
  }

  // ---------------------------------------------------------------- carimbos da partida
  const ST = {
    n: 0, t: 0, hs: 0, el: null, bar: null, raf: 0,
    ensure() {
      if (this.el) return;
      this.el = document.createElement("div");
      this.el.id = "qmStamp";
      this.el.setAttribute("aria-hidden", "true");
      this.bar = document.createElement("div");
      this.bar.id = "qmCombo";
      this.bar.innerHTML = "<i></i>";
      this.el.append(this.bar);
      document.body.append(this.el);
    },
    show(txt, ico, col, big, x) {
      this.ensure();
      const s = document.createElement("div");
      s.className = "qmSt" + (big ? " big" : "");
      s.style.setProperty("--c", col);
      s.style.setProperty("--r", (Math.random() * 4 - 2).toFixed(1) + "deg");
      s.innerHTML = px(ICO[ico], "") + txt + (x ? " <b>" + x + "</b>" : "");
      this.el.insertBefore(s, this.bar);
      const all = this.el.querySelectorAll(".qmSt");
      if (all.length > 3) all[0].remove();
      setTimeout(() => s.remove(), 1500);
    },
    loop() {
      const k = Math.max(0, 1 - (performance.now() - this.t) / 1600);
      this.bar.style.setProperty("--k", k.toFixed(3));
      this.bar.classList.toggle("on", k > 0 && this.n > 1);
      this.raf = k > 0 ? requestAnimationFrame(() => this.loop()) : 0;
    },
    kill(z, head, src) {
      if (!S.player || S.attract || S.byBot || S.mode !== "play") return;
      const now = performance.now();
      this.n = now - this.t < 1600 ? this.n + 1 : 1;
      this.t = now;
      if (head && src === "gun" && now - this.hs > 900) { this.hs = now; this.show("NA CABEÇA", "head", "#ffd84a"); }
      else if (src === "melee") this.show("NA MÃO", "fist", "#ff9a3c");
      const C = { 2: "DOBRADINHA", 3: "TRINCA", 5: "SEQUÊNCIA", 8: "IMPARÁVEL", 12: "LENDA DA QUEBRADA", 20: "NINGUÉM SEGURA" };
      if (C[this.n]) {
        this.show(C[this.n], "fire", this.n >= 8 ? "#e0283a" : this.n >= 5 ? "#ff9a3c" : "#8be04e", this.n >= 5, "x" + this.n);
        try { vibe(this.n >= 5 ? 28 : 14); } catch (e) {}
      }
      this.ensure();
      if (!this.raf) this.loop();
    }
  };
  try {
    const kz = killZ;
    killZ = function (z, head, src) {
      const was = z && z.state;
      const r = kz.apply(this, arguments);
      try { if (was !== "dead") ST.kill(z, head, src); } catch (e) {}
      return r;
    };
  } catch (e) {}
  // ---------------------------------------------------------------- vídeo do fundo do menu no celular
  // Antes ele só tocava com o nível de qualidade < 2; no modo automático o celular cai pra 2 durante a partida e o vídeo
  // nunca mais voltava. Agora só "gráfico BAIXO" escolhido no Ajustes, economia de dados ou o "reduzir movimento" do jogo
  // desligam. No iPhone (modo economia de energia) o play sem toque pode ser recusado: tenta de novo no próximo toque.
  try {
    TITLE.vidOk = function () {
      const cn = navigator.connection;
      return QUAL.mode !== "baixa" && !(cn && cn.saveData) && !this.vidBad && !(SAVE.d && SAVE.d.redFx);
    };
    const v0 = $q("tVid");
    if (v0) { v0.muted = true; v0.defaultMuted = true; v0.playsInline = true; v0.setAttribute("webkit-playsinline", ""); }
    const kick = () => {
      try {
        const v = $q("tVid");
        if (!TITLE.on || !v) return;
        TITLE.vidSync();
        if (v.getAttribute("src") && v.paused) { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      } catch (e) {}
    };
    ["pointerdown", "touchend"].forEach((ev) => addEventListener(ev, kick, { passive: true }));
    window.QMENU_KICK = kick;
  } catch (e) {}
  window.QMENU = { ICO, px, ST };

  setupTitle();
  // QA e gravações automáticas (navegador controlado) não passam pela tela de entrada
  let auto = false;
  try { auto = navigator.webdriver && localStorage.getItem("qz_entry_test") !== "1"; } catch (e) {}
  if (!auto) entry();
})();
