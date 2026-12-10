// ==== COMPARTILHAR v29.20: o fim de partida vira imagem (recorde + carimbos) para Instagram, WhatsApp e afins ====
// A imagem é desenhada aqui no aparelho (canvas 1080x1350, 4:5 do feed): último quadro da partida no fundo, logo,
// onda ou vitória, quebrada e horário, mortos, na cabeça, tempo, arma favorita, carimbos e "novo recorde".
// Compartilha pelo menu do sistema (celular e PC que têm), senão baixa a imagem, copia ou abre o WhatsApp com o texto.
(function () {
  const $q = (id) => document.getElementById(id);
  const W = 1080, H = 1350;
  // carimbos da partida: conta os que o menu v29.16 mostra (QMENU.ST) e a maior sequência
  const T = { ref: null, c: {}, max: 0, frame: null, prev: 0, data: null };
  function reset() { T.ref = S.stats; T.c = {}; T.max = 0; }
  function cur() { if (T.ref !== S.stats) reset(); }
  try {
    const ST = window.QMENU && QMENU.ST;
    if (ST) {
      const sh = ST.show.bind(ST);
      ST.show = function (txt, ico, col, big, x) {
        try { cur(); T.c[txt] = (T.c[txt] || 0) + 1; } catch (e) {}
        return sh(txt, ico, col, big, x);
      };
      const kl = ST.kill.bind(ST);
      ST.kill = function () {
        const r = kl.apply(null, arguments);
        try { cur(); if (S.mode === "play") T.max = Math.max(T.max, ST.n | 0); } catch (e) {}
        return r;
      };
    }
  } catch (e) {}

  // guarda o último quadro e o recorde antigo antes do relatório abrir
  try {
    const ov = UI.over;
    UI.over = function (win) {
      if (S.mode === "play") {
        try {
          const src = $q("game"), c = document.createElement("canvas");
          c.width = src.width; c.height = src.height;
          c.getContext("2d").drawImage(src, 0, 0);
          T.frame = c;
        } catch (e) { T.frame = null; }
        try { cur(); const m = M(); T.prev = SAVE.d.best[m.id] || 0; } catch (e) { T.prev = 0; }
        try {
          const m = M(), st = S.stats, fav = Object.entries(st.wk || {}).sort((a, b) => b[1] - a[1])[0];
          T.data = { win: !!win, wave: S.round, map: m.name, per: periodCfg().label, kills: st.kills, head: st.head, t: st.t, fav: fav && WEAP[fav[0]] ? { id: fav[0], n: WEAP[fav[0]].name, k: fav[1] } : (() => { const ml = MELEE[(S.player && S.player.melee) || "soco"]; return ml ? { id: ml.icon, n: ml.name, k: st.melee | 0 } : null; })(),
            name: (NET.st && NET.st.name) || "", lvl: SAVE.d.level, rec: S.round > T.prev && S.round > 0, prev: T.prev, stamps: Object.assign({}, T.c), max: T.max, online: !!(window.ONL && ONL.on) };
        } catch (e) { T.data = null; }
      }
      const r = ov.apply(this, arguments);
      try { btn(); } catch (e) {}
      return r;
    };
  } catch (e) {}

  // ------------------------------------------------------------ desenho
  const fontOK = () => (document.fonts && document.fonts.load ? Promise.all(["40px Pixelzone", "40px Yoster"].map((f) => document.fonts.load(f).catch(() => null))) : Promise.resolve());
  const img = (src) => new Promise((ok) => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const mmss = (s) => { s = Math.max(0, Math.round(s || 0)); return (s / 60 | 0) + ":" + String(s % 60).padStart(2, "0"); };
  function txt(x, t, X, Y, o) {
    o = o || {};
    x.font = (o.s || 40) + "px " + (o.f || "Pixelzone");
    x.textAlign = o.a || "left";
    x.textBaseline = o.b || "alphabetic";
    if (o.sh !== 0) { x.fillStyle = "#000"; x.fillText(t, X + (o.sh || 4), Y + (o.sh || 4)); }
    x.fillStyle = o.c || "#e8e2cf";
    x.fillText(t, X, Y);
  }
  function fit(x, t, max, s, f) { x.font = s + "px " + (f || "Pixelzone"); while (s > 14 && x.measureText(t).width > max) { s -= 2; x.font = s + "px " + (f || "Pixelzone"); } return s; }
  // placa colada no muro: fundo escuro, borda preta, fita crepe no topo
  function plate(x, X, Y, w, h, rot, bg) {
    x.save();
    x.translate(X + w / 2, Y + h / 2);
    x.rotate(rot || 0);
    x.fillStyle = "rgba(0,0,0,.55)"; x.fillRect(-w / 2 + 10, -h / 2 + 10, w, h);
    x.fillStyle = "#000"; x.fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
    x.fillStyle = bg || "#1d1a24"; x.fillRect(-w / 2, -h / 2, w, h);
    x.fillStyle = "#4a4458"; x.fillRect(-w / 2, -h / 2, w, 3); x.fillRect(-w / 2, -h / 2, 3, h);
    x.fillStyle = "rgba(226,214,170,.85)"; x.save(); x.translate(0, -h / 2); x.rotate(0.05); x.fillRect(-46, -12, 92, 22); x.restore();
    x.restore();
  }
  function stamp(x, t, X, Y, col, rot, s) {
    x.save();
    x.translate(X, Y); x.rotate(rot);
    x.font = s + "px Pixelzone";
    const w = x.measureText(t).width + 40, h = s + 26;
    x.strokeStyle = col; x.lineWidth = 7; x.globalAlpha = 0.95;
    x.strokeRect(-w / 2, -h / 2, w, h);
    x.lineWidth = 3; x.strokeRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18);
    x.fillStyle = col; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(t, 0, 4);
    x.restore();
  }
  function draw(d) {
    return Promise.all([fontOK(), img(ART.logo)]).then(([, logo]) => {
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      const x = c.getContext("2d");
      x.imageSmoothingEnabled = false;
      // fundo: último quadro da partida, cortado para preencher, escurecido
      x.fillStyle = "#0b0910"; x.fillRect(0, 0, W, H);
      const F = T.frame;
      if (F && F.width) {
        const k = Math.max(W / F.width, H / F.height), fw = F.width * k, fh = F.height * k;
        x.drawImage(F, (W - fw) / 2, (H - fh) / 2, fw, fh);
      }
      let g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "rgba(8,6,12,.55)"); g.addColorStop(0.35, "rgba(8,6,12,.35)"); g.addColorStop(0.6, "rgba(8,6,12,.8)"); g.addColorStop(1, "rgba(8,6,12,.96)");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // linhas de TV velha
      x.fillStyle = "rgba(0,0,0,.18)"; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 2);
      // logo
      if (logo) { const lw = 600, lh = lw * logo.height / logo.width; x.drawImage(logo, (W - lw) / 2, 34, lw, lh); }
      // título
      const T1 = d.win ? "VITÓRIA" : "ONDA " + d.wave, col = d.win ? "#ffd84a" : "#ff5a4a";
      txt(x, d.win ? "SOBREVIVI ATÉ O FIM" : "CHEGUEI ATÉ A", W / 2, 470, { a: "center", s: 40, c: "#cfc8b8" });
      txt(x, T1, W / 2, 600, { a: "center", s: fit(x, T1, 900, 150), c: col, sh: 8 });
      const sub = (d.map + " · " + d.per).toUpperCase();
      txt(x, sub, W / 2, 668, { a: "center", s: fit(x, sub, 900, 44), c: "#8be04e" });
      if (d.rec) stamp(x, "NOVO RECORDE", W - 210, 395, "#e0283a", 0.16, 46);
      // placas de números
      const P = [["MORTOS", String(d.kills), "#e8e2cf"], ["NA CABEÇA", String(d.head), "#ffd84a"], ["TEMPO", mmss(d.t), "#8ab8ff"]];
      P.forEach(([k, v, cc], i) => {
        const pw = 300, px0 = 60 + i * (pw + 30), rot = [-0.02, 0.015, -0.01][i];
        plate(x, px0, 720, pw, 170, rot);
        txt(x, k, px0 + pw / 2, 778, { a: "center", s: 30, c: "#a59fb4", sh: 0 });
        txt(x, v, px0 + pw / 2, 860, { a: "center", s: fit(x, v, pw - 30, 80), c: cc, sh: 5 });
      });
      // arma favorita
      plate(x, 60, 930, 960, 130, 0.008);
      txt(x, "ARMA FAVORITA", 100, 985, { s: 28, c: "#a59fb4", sh: 0 });
      const fav = d.fav ? d.fav.n.toUpperCase() + "  ·  " + d.fav.k + " MORTOS" : "NA MÃO";
      txt(x, fav, 100, 1035, { s: fit(x, fav, 620, 42), c: "#fff" });
      if (d.fav) {
        try {
          const ic = iconFor(d.fav.id, true);
          if (ic) { const s = Math.min(8, 260 / ic.width, 96 / ic.height); x.drawImage(ic, 990 - ic.width * s, 1000 - ic.height * s / 2, ic.width * s, ic.height * s); }
        } catch (e) {}
      }
      // carimbos da partida
      const ORD = ["LENDA DA QUEBRADA", "NINGUÉM SEGURA", "IMPARÁVEL", "SEQUÊNCIA", "TRINCA", "DOBRADINHA", "NA MÃO"];
      const CC = { "LENDA DA QUEBRADA": "#e0283a", "NINGUÉM SEGURA": "#e0283a", "IMPARÁVEL": "#e0283a", "SEQUÊNCIA": "#ff9a3c", "TRINCA": "#8be04e", "DOBRADINHA": "#8be04e", "NA CABEÇA": "#ffd84a", "NA MÃO": "#ff9a3c" };
      const st = ORD.filter((k) => d.stamps[k]).slice(0, 4);
      if (d.max >= 2) st.unshift("MAIOR SEQUÊNCIA");
      let sx = 60, sy = 1130;
      st.slice(0, 4).forEach((k, i) => {
        const v = k === "MAIOR SEQUÊNCIA" ? "x" + d.max : d.stamps[k] > 1 ? d.stamps[k] + "x" : "", t = v ? k + " " + v : k, cc = k === "MAIOR SEQUÊNCIA" ? "#ff9a3c" : CC[k];
        x.font = "34px Pixelzone";
        const w = x.measureText(t).width + 44;
        if (sx + w > W - 50) { sx = 60; sy += 74; }
        x.save(); x.translate(sx + w / 2, sy); x.rotate([-0.03, 0.025, -0.015, 0.03][i]);
        x.fillStyle = "#000"; x.fillRect(-w / 2 + 6, -26, w, 58);
        x.fillStyle = cc; x.fillRect(-w / 2, -32, w, 58);
        x.fillStyle = "#0b0910"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 0, 0);
        x.restore();
        sx += w + 22;
      });
      if (!st.length) txt(x, d.online ? "CO-OP ONLINE NA QUEBRADA" : "SEM CARIMBO DESSA VEZ. BORA DE NOVO?", W / 2, 1140, { a: "center", s: 32, c: "#a59fb4", sh: 0 });
      // rodapé
      x.fillStyle = "#e0283a"; x.fillRect(0, H - 96, W, 96);
      x.fillStyle = "#000"; x.fillRect(0, H - 100, W, 4);
      const who = (d.name ? d.name.toUpperCase() : "EU") + " · NÍVEL " + d.lvl + (d.rec && d.prev ? " · RECORDE ANTERIOR: ONDA " + d.prev : "");
      txt(x, who, 50, H - 56, { s: fit(x, who, 980, 30), c: "#fff", sh: 3 });
      txt(x, "JOGA TAMBÉM: " + link().replace(/^https?:\/\//, "").replace(/\/$/, "").toUpperCase(), 50, H - 18, { s: 26, c: "#ffd0c4", sh: 0 });
      return c;
    });
  }
  const link = () => location.origin + location.pathname.replace(/index\.html$/, "");
  const say = (d) => (d.win ? "Venci a " + d.map + " no Quebrada Z" : "Cheguei na onda " + d.wave + " na " + d.map + " (" + d.per.toLowerCase() + ") no Quebrada Z") + (d.rec ? ", recorde novo!" : "!") + " Bora encarar? " + link();

  // ------------------------------------------------------------ botão no relatório + prévia
  function btn() {
    const row = $q("bAgain") && $q("bAgain").parentNode;
    if (!row) return;
    let b = $q("bShare");
    if (!b) {
      b = document.createElement("button");
      b.id = "bShare";
      b.className = "btn alt yo pz";
      b.type = "button";
      b.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" d="M8 0h3v3H8zM1 4h3v3H1zM8 8h3v3H8zM4 5h1v1H4zM5 4h1v1H5zM6 3h1v1H6zM7 2h1v1H7zM4 6h1v1H4zM5 7h1v1H5zM6 8h1v1H6zM7 9h1v1H7z"/></svg>COMPARTILHAR';
      b.onclick = () => open();
      row.insertBefore(b, $q("bMenu"));
    }
    b.classList.toggle("hidden", !T.data);
  }
  let blob = null, file = null;
  function open() {
    const d = T.data;
    if (!d || $q("shOv")) return;
    const ov = document.createElement("div");
    ov.id = "shOv";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", "Compartilhar a partida");
    ov.innerHTML = '<div class="shBox"><div class="shPrev"><i class="shWait">MONTANDO A IMAGEM…</i></div><div class="shSide"><h2>MANDA PRA GERAL</h2><p>' +
      'A imagem fica no formato do feed (4:5) e serve pro Instagram, WhatsApp e status.</p><div class="shBtns"></div><button class="btn alt yo pz shClose" type="button">VOLTAR</button></div></div>';
    document.body.append(ov);
    ov.addEventListener("click", (e) => { if (e.target === ov || e.target.closest(".shClose")) close(); });
    ov.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } });
    draw(d).then((c) => {
      const P = ov.querySelector(".shPrev");
      c.className = "shImg";
      c.setAttribute("role", "img");
      c.setAttribute("aria-label", say(d));
      P.innerHTML = "";
      P.append(c);
      c.toBlob((b) => {
        blob = b;
        const nm = "quebrada-z-" + (d.win ? "vitoria" : "onda-" + d.wave) + ".png";
        try { file = new File([b], nm, { type: "image/png" }); } catch (e) { file = null; }
        const B = ov.querySelector(".shBtns"), can = !!(file && navigator.canShare && navigator.canShare({ files: [file] })), mob = matchMedia("(pointer:coarse)").matches;
        const add = (t, f, main) => { const e = document.createElement("button"); e.type = "button"; e.className = "btn yo pz" + (main ? "" : " alt"); e.textContent = t; e.onclick = f; B.append(e); return e; };
        if (can) add("COMPARTILHAR", () => share(d), 1);
        if (!can || !mob) add("BAIXAR IMAGEM", () => save(nm, d));
        if (!mob && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) add("COPIAR IMAGEM", (e) => copy(e.target));
        if (!can) add("WHATSAPP", () => { save(nm, d); open2("https://wa.me/?text=" + encodeURIComponent(say(d))); });
        const f = B.querySelector("button");
        if (f) f.focus({ preventScroll: true });
      }, "image/png");
    });
  }
  function close() { const o = $q("shOv"); if (o) o.remove(); const b = $q("bShare"); if (b) b.focus({ preventScroll: true }); }
  function share(d) {
    navigator.share({ files: [file], text: say(d), title: "Quebrada Z" }).catch((e) => {
      if (e && e.name === "AbortError") return;
      // alguns apps recusam texto junto com a imagem: tenta só a imagem
      navigator.share({ files: [file] }).catch(() => {});
    });
  }
  function save(nm, d) {
    const u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = nm; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
    toast("IMAGEM BAIXADA");
  }
  function copy(b) {
    navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]).then(() => { toast("IMAGEM COPIADA: É SÓ COLAR NA CONVERSA"); if (b) b.textContent = "COPIADA ✓"; }, () => toast("NÃO DEU PRA COPIAR"));
  }
  function open2(u) { const w = window.open(u, "_blank", "noopener"); if (!w) location.href = u; }
  function toast(t) { try { UI.toast(t, "#8be04e"); } catch (e) {} }
  window.SHARE = { T, draw, open, close };
})();
