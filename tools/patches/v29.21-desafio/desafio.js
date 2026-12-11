// ==== DESAFIO DO DIA v29.21: mesma quebrada e mesma semente pra todo mundo, ranking só do dia ====
// O servidor sorteia o mapa e a semente pela data (challenge_today), abre a partida marcada como desafio
// (challenge_start) e só põe no ranking o que o submit_run aceitou. A semente fixa o horário, o clima, a loja
// e a arrumação do mapa; o desafio é sempre solo (sem bots) para o ranking ser justo.
(function () {
  const $q = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? "" : t).replace(/[<>&"]/g, "");
  const pad = (n) => (n < 10 ? "0" : "") + n;
  const mmss = (s) => { s = Math.max(0, s | 0); return (s / 60 | 0) + ":" + pad(s % 60); };
  const PAL = { k: "#0b0910", w: "#e8e2cf", y: "#ffd84a", r: "#e0283a", o: "#ff9a3c", g: "#8be04e", d: "#6a6478" };
  function px(rows, cls) {
    const h = rows.length, w = rows[0].length, P = {};
    rows.forEach((r, y) => { for (let x = 0; x < w;) { const c = r[x]; if (c === ".") { x++; continue; } let e = x; while (e < w && r[e] === c) e++; (P[c] || (P[c] = [])).push("M" + x + " " + y + "h" + (e - x) + "v1h-" + (e - x) + "z"); x = e; } });
    const all = Object.values(P).flat().join("");
    return '<svg class="' + (cls || "dsIco") + '" viewBox="0 0 ' + (w + 1) + " " + (h + 1) + '" aria-hidden="true"><path fill="#000" transform="translate(1 1)" d="' + all + '"/>' + Object.keys(P).map((c) => '<path fill="' + PAL[c] + '" d="' + P[c].join("") + '"/>').join("") + "</svg>";
  }
  const SKULL = ["..wwwwwww...", ".wwwwwwwww..", "wwwwwwwwwww.", "wkkwwwwkkww.", "wkkwwwwkkww.", "wwwwwkwwwww.", ".wwwwwwwww..", "..wkwkwkw...", "..wwwwwww...", "rr.......rr.", ".rrr...rrr..", "...rrrrr...."];

  const CH = {
    info: null, at: 0, skew: 0, busy: 0, el: null, ov: null, on: 0, last: 0, wantPrev: null, tm: 0,
    can() { try { return !DEV.on && NET.logged && !!NET.st.profile; } catch (e) { return false; } },
    mi() { const I = this.info; return I ? MAPS.findIndex((m) => m.id === I.map) : -1; },
    per() { try { return drawPeriod(this.info.seed); } catch (e) { return "noite"; } },
    left() { const I = this.info; return I && I.ends_at ? Date.parse(I.ends_at) - (Date.now() + this.skew) : 0; },
    clock(ms) { const s = Math.max(0, Math.ceil(ms / 1e3)); return pad(s / 3600 | 0) + ":" + pad((s / 60 | 0) % 60) + ":" + pad(s % 60); },
    sync(force) {
      if (!this.can()) { this.info = null; this.paint(); return Promise.resolve(null); }
      if (!force && this.info && Date.now() - this.at < 90e3 && this.left() > 0) return Promise.resolve(this.info);
      if (this.busy) return this.busy;
      this.busy = NET.rpc("challenge_today", { p_limit: 20 }).then((r) => {
        this.busy = 0; this.info = r; this.at = Date.now();
        if (r && r.now) this.skew = Date.parse(r.now) - Date.now();
        this.paint();
        if (this.ov) this.panel();
        return r;
      }, () => { this.busy = 0; this.paint(); return null; });
      return this.busy;
    },

    // ------------------------------------------------------------ placa do menu (embaixo da diária)
    ensure() {
      const T = $q("title");
      if (!T) return null;
      if (!this.el) {
        const b = document.createElement("button");
        b.id = "dsPlaca"; b.type = "button";
        b.onclick = () => this.open();
        T.append(b);
        this.el = b;
        addEventListener("resize", () => this.place());
      }
      return this.el;
    },
    place() {
      const b = this.el;
      if (!b) return;
      const k = Math.max(0.74, Math.min(2.2, Math.min(innerWidth / 1280, innerHeight / 640) * 1.12));
      b.style.setProperty("--dk", k.toFixed(3));
      const D = $q("dyPlaca"), N = document.querySelector("#title .tNow");
      const A = D && !D.classList.contains("hidden") && D.offsetParent ? D : N && N.offsetParent ? N : null;
      if (!A) { b.style.right = "12px"; b.style.top = "50%"; return; }
      const r = A.getBoundingClientRect();
      b.style.right = Math.max(8, innerWidth - r.right) + "px";
      if (r.top > innerHeight / 2) { b.style.top = ""; b.style.bottom = Math.round(innerHeight - r.top + 10 * k) + "px"; }
      else { b.style.bottom = ""; b.style.top = Math.round(r.bottom + 12 * k) + "px"; }
    },
    paint() {
      const b = this.ensure();
      if (!b) return;
      const I = this.info, mi = this.mi();
      b.classList.toggle("hidden", !this.can() || !I || mi < 0);
      if (I && mi >= 0) {
        const me = I.me && I.me.wave ? "SEU MELHOR: ONDA " + I.me.wave : (I.players | 0) + " JÁ JOGARAM";
        const h = px(SKULL) + '<span class="dsT"><small>DESAFIO DO DIA</small><b>' + esc(MAPS[mi].name) + "</b><em>" + esc(me) + "</em></span>";
        if (b.dataset.h !== h) { b.innerHTML = h; b.dataset.h = h; }
        b.setAttribute("aria-label", "Desafio do dia: " + MAPS[mi].name);
      }
      this.place();
      // a diária se mexe (pegar / volta amanhã): acompanha
      setTimeout(() => this.place(), 60);
    },

    // ------------------------------------------------------------ painel
    open() {
      if (this.ov) return;
      const ov = document.createElement("div");
      ov.id = "dsOv";
      ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "dsH");
      ov.innerHTML = '<div class="dsBox"><div class="dsHead"><h2 id="dsH">DESAFIO DO DIA</h2><button class="dsX" type="button" aria-label="Fechar">✕</button></div><div id="dsBody"></div></div>';
      ov.addEventListener("click", (e) => { if (e.target === ov || e.target.closest(".dsX")) this.close(); });
      ov.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); this.close(); } });
      document.body.append(ov);
      this.ov = ov;
      ov.firstChild.style.setProperty("--k", Math.max(0.62, Math.min(1.2, innerHeight / 640, innerWidth / 1000)).toFixed(3));
      this.panel(1);
      this.sync(1);
      setTimeout(() => { const f = ov.querySelector(".dsGo") || ov.querySelector(".dsX"); if (f) f.focus({ preventScroll: true }); }, 30);
    },
    close() {
      if (!this.ov) return;
      this.ov.remove(); this.ov = null;
      clearTimeout(this.tm);
      if (this.el && !this.el.classList.contains("hidden")) this.el.focus({ preventScroll: true });
    },
    panel(first) {
      const B = $q("dsBody");
      if (!B) return;
      const I = this.info, mi = this.mi();
      if (!this.can()) { B.innerHTML = '<p class="dsMsg">Entre na sua conta para jogar o desafio do dia e entrar no ranking.</p><div class="dsFoot"><button class="btn yo dsGo" type="button">ENTRAR COM GOOGLE</button></div>'; B.querySelector(".dsGo").onclick = () => NET.login(); return; }
      if (!I || mi < 0) { B.innerHTML = '<p class="dsMsg">' + (I && mi < 0 ? "O desafio de hoje é numa quebrada que esta versão ainda não tem. Atualiza o jogo." : "CARREGANDO…") + "</p>"; return; }
      const m = MAPS[mi], per = this.per(), P = CONFIG.periods[per] || {};
      const rows = (I.top || []).map((r) => '<tr class="' + (r.me ? "me" : "") + '"><td>' + r.pos + "º</td><td>" + esc(r.name) + "</td><td>" + r.wave + "</td><td>" + r.kills + "</td><td>" + mmss(r.seconds) + "</td></tr>").join("");
      const me = I.me && I.me.wave ? "Seu melhor hoje: <b>onda " + I.me.wave + "</b>, " + I.me.kills + " mortos · " + I.me.tries + (I.me.tries === 1 ? " tentativa" : " tentativas") : I.me && I.me.tries ? I.me.tries + " tentativa(s), nenhuma no ranking ainda" : "Você ainda não jogou hoje.";
      const y = I.yesterday ? '<p class="dsY">Ontem quem levou foi <b>' + esc(I.yesterday.name) + "</b> com onda " + I.yesterday.wave + ".</p>" : "";
      B.innerHTML = '<div class="dsGrid"><div class="dsMap"><div class="dsArt" id="dsArt"></div><div class="dsInfo"><b class="dsName">' + esc(m.name) + '</b><span class="dsPer p' + per + '">' + esc(P.label || per) + "</span><small>" + esc(P.mod || "") + '</small><p class="dsRule">Mesma quebrada, mesmo horário, mesmo clima e mesma loja pra todo mundo. Solo, sem bots. Vale a melhor partida do dia.</p>' +
        '<p class="dsMe">' + me + '</p><div class="dsEnd"><small>ACABA EM</small><b id="dsClk">' + this.clock(this.left()) + '</b></div><button class="btn yo dsGo" type="button">JOGAR O DESAFIO</button></div></div>' +
        '<div class="dsRank"><div class="dsRH">RANKING DE HOJE <small>' + (I.players | 0) + " jogadores</small></div>" + (rows ? '<table><thead><tr><th>#</th><th>NOME</th><th>ONDA</th><th>MORTOS</th><th>TEMPO</th></tr></thead><tbody>' + rows + "</tbody></table>" : '<p class="dsMsg">Ninguém jogou ainda. Seja o primeiro do dia.</p>') + y + "</div></div>";
      B.querySelector(".dsGo").onclick = () => this.play();
      try {
        const A = $q("dsArt");
        if (first || !this.art || this.artMap !== I.map) { this.art = scenePreview(mi, 640, 360).toDataURL("image/jpeg", 0.8); this.artMap = I.map; }
        A.style.backgroundImage = "url(" + this.art + ")";
      } catch (e) {}
      const tick = () => { const e = $q("dsClk"); if (!e || !this.ov) return; e.textContent = this.clock(this.left()); this.tm = setTimeout(tick, 1000); };
      clearTimeout(this.tm); tick();
    },

    // ------------------------------------------------------------ jogar
    play() {
      const I = this.info, mi = this.mi();
      if (!I || mi < 0) return;
      try { if (ONL.inLobby()) { UI.toast("SAIA DA SALA ONLINE PRA JOGAR O DESAFIO", "#ff5a5a"); return; } } catch (e) {}
      this.close();
      this.on = 1;
      this.last = 1;
      try { if (this.wantPrev == null) this.wantPrev = COOP.want(); COOP.setWant(0); } catch (e) {}
      S.mi = mi;
      try { const ci = CAMPAIGNS.findIndex((c, i) => campMaps(i).includes(mi)); if (ci >= 0) curCamp = ci; } catch (e) {}
      try { TITLE.stop && TITLE.stop(); } catch (e) {}
      try { SFX.init(); SFX.resume(); } catch (e) {}
      roulette();
    },
    restoreBots() { try { if (this.wantPrev != null) { COOP.setWant(this.wantPrev); this.wantPrev = null; } } catch (e) {} }
  };

  // a semente do dia entra no lugar da sorteada (horário, clima, loja, arrumação do mapa)
  try { const sd = ONL.seed; ONL.seed = function () { return CH.on && CH.info ? CH.info.seed : sd.apply(this, arguments); }; } catch (e) {}
  // a partida do desafio é aberta pelo servidor (challenge_start) no lugar do start_run
  try {
    const sr = NET.startRun;
    NET.startRun = function (map) {
      if (!CH.on || !CH.info || map !== CH.info.map || DEV.on || !NET.logged || !NET.st.profile) return sr.apply(this, arguments);
      NET.st.run = null;
      NET.st.t0 = performance.now();
      NET.rpc("challenge_start", {}).then((r) => { NET.st.run = r.run; }, () => { try { UI.toast("DESAFIO FORA DO AR: ESTA PARTIDA NÃO ENTRA NO RANKING", "#ff5a5a"); } catch (e) {} sr.call(NET, map); });
    };
  } catch (e) {}
  // fim da partida: avisa a posição no ranking do dia e devolve os bots
  try {
    const ov = UI.over;
    UI.over = function (win) {
      const was = CH.on && S.mode === "play";
      const r = ov.apply(this, arguments);
      if (was) {
        CH.on = 0;
        CH.restoreBots();
        const um = $q("unlockMsg"), add = (t) => um && (um.textContent = (um.textContent ? um.textContent + " · " : "") + t);
        setTimeout(() => CH.sync(1).then((I) => {
          const me = I && (I.top || []).find((x) => x.me);
          if (me) add("DESAFIO DO DIA: você está em " + me.pos + "º de " + (I.players | 0));
          else if (I) add("DESAFIO DO DIA: partida enviada");
        }), 2500);
        const b = $q("bAgain");
        if (b) b.textContent = "DESAFIO DE NOVO";
      }
      return r;
    };
  } catch (e) {}
  // DE NOVO depois de um desafio joga o desafio de novo; MENU volta ao normal
  try {
    const A = $q("bAgain"), ag = A.onclick;
    A.onclick = function () {
      if (CH.last && !(ONL.inLobby && ONL.inLobby())) { $q("hud").classList.add("hidden"); CH.on = 1; try { if (CH.wantPrev == null) CH.wantPrev = COOP.want(); COOP.setWant(0); } catch (e) {} return roulette(); }
      return ag.apply(this, arguments);
    };
    const Mn = $q("bMenu"), mn = Mn.onclick;
    Mn.onclick = function () { CH.last = 0; CH.on = 0; CH.restoreBots(); A.textContent = "DE NOVO"; return mn.apply(this, arguments); };
  } catch (e) {}
  // saiu no meio (pausa > menu): desliga o desafio
  try { const tm = toMenu; toMenu = function () { if (CH.on && S.mode === "play") { CH.on = 0; CH.last = 0; CH.restoreBots(); } return tm.apply(this, arguments); }; } catch (e) {}
  try {
    const rf = TITLE.refresh;
    TITLE.refresh = function () { const r = rf.apply(this, arguments); try { CH.sync(); } catch (e) {} return r; };
  } catch (e) {}
  document.addEventListener("visibilitychange", () => { if (!document.hidden) CH.sync(); });
  window.DESAFIO = CH;
  CH.paint();
  setTimeout(() => CH.sync(), 1800);
})();
