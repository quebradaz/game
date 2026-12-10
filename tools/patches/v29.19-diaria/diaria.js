// ==== DIÁRIA v29.19: recompensa diária com sequência (placa no menu + painel dos 7 dias) ====
// Quem decide é o servidor (daily_info / daily_claim em supabase/migrations/v29_19_diaria.sql):
// que dia é em Brasília, se a sequência segue, qual o prêmio e se já pegou. Aqui só mostra e pede.
(function () {
  const $q = (id) => document.getElementById(id);
  const PAL = { k: "#0b0910", w: "#e8e2cf", y: "#ffd84a", r: "#e0283a", o: "#ff9a3c", g: "#8be04e", d: "#6a6478" };
  // ícone pixel (mesma regra do menu v29.16: cada letra é uma cor, "." é vazio, sombra preta deslocada)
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
    return '<svg class="' + (cls || "dyIco") + '" viewBox="0 0 ' + (w + 1) + " " + (h + 1) + '" aria-hidden="true"><path fill="#000" transform="translate(1 1)" d="' + all + '"/>' +
      Object.keys(P).map((c) => '<path fill="' + PAL[c] + '" d="' + P[c].join("") + '"/>').join("") + "</svg>";
  }
  const FIRE = [".....r......", "....rr......", "....rro.....", "...rroo..r..", "..rrooo.rr..", "..rrooyyorr.", ".rrooyyyoor.", ".rroyyyyyor.", ".rroyyyyyor.", "..rroyyyorr.", "...rrrrrrr.."];
  const CAL = ["..w.....w...", ".wwwwwwwwww.", ".rrrrrrrrrr.", ".rrrrrrrrrr.", ".wwwwwwwwww.", ".wkwkwkwkww.", ".wwwwwwwwww.", ".wkwkwyyyww.", ".wwwwwyyyww.", ".wkwkwyyyww.", ".wwwwwwwwww."];
  const CHECK = ["..........g", ".........gg", "g.......gg.", "gg.....gg..", ".gg...gg...", "..gg.gg....", "...ggg.....", "....g......"];

  const esc = (t) => String(t == null ? "" : t).replace(/[<>&"]/g, "");
  const pad = (n) => (n < 10 ? "0" : "") + n;
  const icon = (k) => (k === "zcoin" ? ICON_ZC : k === "chip" ? ICON_CHIP : ICON_GOLD);
  const prize = (r) => { try { return ECO.prize(r.kind, r.amount, r.item); } catch (e) { return r.amount + " " + r.kind; } };
  const short = (r) => (r.kind === "coins" ? r.amount : r.kind === "chip" ? r.amount + (r.amount === 1 ? " CHIP" : " CHIPS") : r.kind === "zcoin" ? r.amount + " Z" : "ROUPA");
  // prêmios só para mostrar antes de entrar na conta (os que valem vêm do servidor)
  const DEMO = [[1, "coins", 150], [2, "coins", 250], [3, "chip", 1], [4, "coins", 400], [5, "chip", 2], [6, "coins", 700], [7, "zcoin", 80]].map(([day, kind, amount]) => ({ day, kind, amount }));

  const DY = {
    info: null, at: 0, skew: 0, busy: 0, el: null, ov: null, tm: 0,
    can() { try { return !DEV.on && NET.logged && !!NET.st.profile; } catch (e) { return false; } },
    // pergunta ao servidor (no máximo a cada 60 s, ou na virada do dia)
    sync(force) {
      if (!this.can()) { this.info = null; this.paint(); return Promise.resolve(null); }
      if (!force && this.info && Date.now() - this.at < 60e3 && this.left() > 0) return Promise.resolve(this.info);
      if (this.busy) return this.busy;
      this.busy = NET.rpc("daily_info", {}).then((r) => {
        this.busy = 0;
        this.set(r);
        return r;
      }, () => { this.busy = 0; this.paint(); return null; });
      return this.busy;
    },
    set(r) {
      this.info = r;
      this.at = Date.now();
      if (r && r.now) this.skew = Date.parse(r.now) - Date.now();
      this.paint();
      if (this.ov) this.panel();
    },
    // milissegundos até a meia-noite de Brasília (relógio do servidor)
    left() {
      const I = this.info;
      return I && I.next_at ? Date.parse(I.next_at) - (Date.now() + this.skew) : 0;
    },
    clock(ms) {
      const s = Math.max(0, Math.ceil(ms / 1e3));
      return pad(s / 3600 | 0) + ":" + pad((s / 60 | 0) % 60) + ":" + pad(s % 60);
    },
    state() {
      const I = this.info;
      if (!this.can()) return "off";
      if (!I) return "wait";
      if (!I.active) return "hide";
      return I.claimed ? "done" : "can";
    },

    // ------------------------------------------------------------ placa do menu
    ensure() {
      const T = $q("title");
      if (!T) return null;
      if (!this.el) {
        const b = document.createElement("button");
        b.id = "dyPlaca";
        b.type = "button";
        b.onclick = () => this.open();
        T.append(b);
        this.el = b;
        addEventListener("resize", () => this.place());
      }
      return this.el;
    },
    // fica logo embaixo do "AGORA NA QUEBRADA" (menu novo) ou logo acima dele (menu antigo, que fica no rodapé)
    place() {
      const b = this.el, N = document.querySelector("#title .tNow");
      if (!b) return;
      const k = Math.max(0.74, Math.min(2.2, Math.min(innerWidth / 1280, innerHeight / 640) * 1.12));
      b.style.setProperty("--dk", k.toFixed(3));
      if (!N || !N.offsetParent) { b.style.right = "12px"; b.style.top = "40%"; b.style.bottom = ""; return; }
      const r = N.getBoundingClientRect();
      b.style.right = Math.max(8, innerWidth - r.right) + "px";
      if (r.top > innerHeight / 2) { b.style.top = ""; b.style.bottom = Math.round(innerHeight - r.top + 8 * k) + "px"; }
      else { b.style.bottom = ""; b.style.top = Math.round(r.bottom + 9 * k) + "px"; }
    },
    paint() {
      const b = this.ensure();
      if (!b) return;
      const st = this.state(), I = this.info || {};
      b.className = "dy" + st;
      b.classList.toggle("hidden", st === "hide" || st === "wait");
      let h = "";
      if (st === "can") h = px(FIRE) + '<span class="dyT"><small>RECOMPENSA DIÁRIA</small><b>PEGAR DIA ' + (I.next || 1) + '</b></span><i class="dyN">' + (I.streak ? "x" + I.streak : "NOVO") + "</i>";
      else if (st === "done") h = px(CAL) + '<span class="dyT"><small>' + (I.streak > 1 ? "SEQUÊNCIA DE " + I.streak + " DIAS" : "VOLTA AMANHÃ") + '</small><b>' + (I.streak > 1 ? "VOLTA AMANHÃ" : "PRÊMIO DO DIA " + (I.next || 2)) + '</b><em id="dyClk">' + this.clock(this.left()) + "</em></span>";
      else if (st === "off") h = px(CAL) + '<span class="dyT"><small>RECOMPENSA DIÁRIA</small><b>ENTRE PRA GANHAR</b></span>';
      if (b.dataset.h !== h) { b.innerHTML = h; b.dataset.h = h; }
      b.setAttribute("aria-label", st === "can" ? "Recompensa diária: pegar o prêmio do dia " + (I.next || 1) : st === "done" ? "Recompensa diária: volta amanhã" : "Recompensa diária");
      this.place();
      this.tick();
    },
    // relógio da placa e do painel; na virada do dia pergunta de novo
    tick() {
      clearTimeout(this.tm);
      if (this.state() !== "done") return;
      const ms = this.left();
      if (ms <= 0) { this.info = null; this.sync(1); return; }
      const t = this.clock(ms);
      for (const id of ["dyClk", "dyClk2"]) { const e = $q(id); if (e && e.textContent !== t) e.textContent = t; }
      const T = $q("title");
      if (T && !T.classList.contains("hidden") || this.ov) this.tm = setTimeout(() => this.tick(), 1000);
    },

    // ------------------------------------------------------------ painel dos 7 dias
    open() {
      if (this.ov) return;
      const ov = document.createElement("div");
      ov.id = "dyOv";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", "true");
      ov.setAttribute("aria-labelledby", "dyH");
      ov.innerHTML = '<div class="dyBox"><div class="dyHead"><h2 id="dyH">RECOMPENSA DIÁRIA</h2><button class="dyX" type="button" aria-label="Fechar">✕</button></div><div id="dyBody"></div></div>';
      ov.addEventListener("click", (e) => { if (e.target === ov || e.target.closest(".dyX")) this.close(); });
      ov.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); this.close(); } });
      document.body.append(ov);
      this.ov = ov;
      // escala do painel: 1 em 1000x640, encolhe no celular pequeno
      ov.firstChild.style.setProperty("--k", Math.max(0.62, Math.min(1.25, innerHeight / 640, innerWidth / 1000)).toFixed(3));
      this.panel();
      this.sync(1);
      setTimeout(() => { const f = ov.querySelector(".dyGo") || ov.querySelector(".dyX"); if (f) f.focus({ preventScroll: true }); }, 30);
    },
    close() {
      if (!this.ov) return;
      this.ov.remove();
      this.ov = null;
      const b = this.el;
      if (b && !b.classList.contains("hidden")) b.focus({ preventScroll: true });
    },
    panel() {
      const B = $q("dyBody");
      if (!B) return;
      const st = this.state(), I = this.info || {}, R = I.rewards || DEMO;
      // posição de cada dia no ciclo: até onde já pegou nesta volta de 7
      const doneN = st === "done" ? (I.streak - 1) % 7 + 1 : st === "can" ? I.streak % 7 : 0, today = st === "can" ? I.next : st === "done" ? I.day : 0;
      let top = "";
      if (st === "off") top = '<p class="dyMsg">Entre na sua conta para ganhar um prêmio por dia. A sequência fica guardada no servidor.</p>';
      else top = '<div class="dyStreak">' + px(FIRE) + "<div><b>" + (I.streak || 0) + (I.streak === 1 ? " DIA" : " DIAS") + ' SEGUIDOS</b><small>melhor sequência: ' + (I.best || 0) + " · total: " + (I.total || 0) + " dias</small></div></div>" +
        (I.broke ? '<p class="dyMsg dyBroke">Você perdeu uma sequência de ' + I.lost + " dias. Começa de novo hoje: não deixa passar amanhã.</p>" : '<p class="dyMsg">Entre todo dia. Pulou um dia, a sequência volta pro dia 1. Depois do dia 7 o ciclo recomeça e a sequência continua.</p>');
      const cards = R.map((r) => {
        const c = r.day <= doneN && !(st === "can" && r.day === today) ? "got" : r.day === today ? "now" : "lock";
        return '<li class="dyCard ' + c + (r.day === 7 ? " big" : "") + '"><span class="dyD">DIA ' + r.day + '</span><span class="dyArt">' + (r.kind === "item" ? "" : '<img alt="" src="' + icon(r.kind) + '">') + '</span><b>' + esc(short(r)) + "</b>" +
          (c === "got" ? '<i class="dyOk" aria-label="pego">' + px(CHECK, "dyChk") + "</i>" : c === "now" && st === "can" ? '<i class="dyHoje">HOJE</i>' : "") + "</li>";
      }).join("");
      let foot;
      if (st === "can") foot = '<button class="btn yo dyGo" type="button">PEGAR ' + esc(prize(R[(I.next || 1) - 1] || R[0]).toUpperCase()) + "</button>";
      else if (st === "done") foot = '<div class="dyBack"><small>VOLTA AMANHÃ PRO DIA ' + (I.next || 1) + ": " + esc(prize(R[(I.next || 1) - 1] || R[0])) + '</small><b id="dyClk2">' + this.clock(this.left()) + "</b></div>";
      else if (st === "off") foot = '<button class="btn yo dyGo dyLogin" type="button">ENTRAR COM GOOGLE</button>';
      else foot = '<div class="dyBack"><small>CARREGANDO…</small></div>';
      B.innerHTML = top + '<ol class="dyTrack" aria-label="Prêmios dos 7 dias">' + cards + "</ol>" + '<div class="dyFoot">' + foot + "</div>";
      const go = B.querySelector(".dyGo");
      if (go) go.onclick = () => (go.classList.contains("dyLogin") ? NET.login() : this.claim(go));
      // rola a trilha até o dia de hoje (celular pequeno)
      const now = B.querySelector(".dyCard.now");
      if (now) now.scrollIntoView({ block: "nearest", inline: "center" });
      this.tick();
    },
    claim(btn) {
      if (btn) btn.disabled = true;
      return NET.rpc("daily_claim", {}).then((r) => {
        try { NOTIF.push({ id: "dy:" + (this.info && this.info.today), k: "drop", t: "Recompensa diária: dia " + r.day, b: prize(r) + " · sequência de " + r.streak + (r.streak === 1 ? " dia" : " dias"), ic: r.kind === "zcoin" ? "zc" : r.kind === "chip" ? "chip" : "coin" }, 1); } catch (e) {}
        this.close();
        const back = () => { this.sync(1).then(() => this.open()); };
        try {
          CHEST.after = back;
          CHEST.play({ kind: r.kind, amount: r.amount, item: r.item, skin: r.day === 7 ? 3 : 0 }, "DIA " + r.day + " · " + prize(r));
        } catch (e) { back(); }
        try { ECO.got(r.kind === "coins" ? { kind: "coins", amount: r.amount } : r); } catch (e) {}
      }, (e) => {
        if (btn) btn.disabled = false;
        let m = (e && e.message) || "";
        m = /JA_PEGOU/.test(m) ? "VOCÊ JÁ PEGOU HOJE. VOLTA AMANHÃ" : /DESLIGADA/.test(m) ? "RECOMPENSA DIÁRIA PAUSADA" : (typeof ecoErr === "function" ? ecoErr(e) : "SEM CONEXÃO");
        try { UI.toast(m, "#ff5a5a"); } catch (er) {}
        this.sync(1);
      });
    }
  };

  // pergunta toda vez que o menu se atualiza (entrar na conta, voltar de uma partida…)
  try {
    const rf = TITLE.refresh;
    TITLE.refresh = function () {
      const r = rf.apply(this, arguments);
      try { DY.sync(); } catch (e) {}
      return r;
    };
  } catch (e) {}
  // voltar para o app depois de horas (celular): confere a virada do dia
  document.addEventListener("visibilitychange", () => { if (!document.hidden) DY.sync(); });
  window.DAILY = DY;
  DY.paint();
  setTimeout(() => DY.sync(), 1500);
})();
