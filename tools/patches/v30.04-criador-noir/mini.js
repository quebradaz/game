  const MINI = new Map(), VAZIO = mkCanvas(8, 8)[0], prova = (b) => b.esc || 1;
  /** Figura da peça, na hora: para a mão e para as listas. esc = pontos do jogo por ponto da figura. */
  function miniItem(t) {
    if (t.sala != null) return VAZIO;
    const o = MAPA.limpaItem(Object.assign({ x: 100 }, t), 400);
    if (o.k === "obj") { const f = MAPA.figObj(o); if (f.hd) { f.hd.esc = 1 / K3; return f.hd; } return f.arte ? f.c : CRIA.gasto(f); }
    const f = CRIA.mini(o);
    if (f) { f.esc = 1 / K3; return f; }
    const ch = o.k + "|" + (o.w || 0); // andar, escada, luz: só o contorno
    if (!MINI.has(ch)) { const w = o.w || 24, hh = o.k === "piso" ? 12 : o.k === "escada" || o.k === "plat" ? 40 : 24, [c, x] = mkCanvas(w, hh); x.fillStyle = "rgba(255,216,74,.35)"; x.fillRect(0, 0, w, hh); x.strokeStyle = "#ffd84a"; x.strokeRect(0.5, 0.5, w - 1, hh - 1); MINI.set(ch, c); }
    return MINI.get(ch);
  }
  const FOTOS = new Map();
  /** Fotografa um cômodo no motor, já com a arte dele baixada. v = { x: meio, alto: altura da vista, w: largura (pontos do jogo), pe: onde o chão fica (0 a 1), claro }. */
  function fotografa(s, v = {}) {
    const ch = JSON.stringify([s, v]);
    if (FOTOS.has(ch)) return FOTOS.get(ch);
    const p = (async () => {
      const j = MAPA.limpa({ qzmapa: 2, visual: "adega", periodo: v.periodo || "noite", ceu: v.ceu || "", salas: [s] });
      await CRIA.prepara(j);
      const m = semSorte(MAPA.compila(j, 1)), alto = v.alto || 300, mh = K3 * alto / 2, w = Math.min(v.w || 480, s.w), q = PONTE.vista(m, { x: m.rooms[0].x0 + (v.x == null ? w / 2 : v.x), mh, y: OLHO, sh: 1 + OLHO / mh - 2 * (v.pe || 0.86), w: Math.round(w * 128 / alto), h: 128, claro: v.claro, sala: 0, t: 2.4, dyn: dinamicos(m) }), [c, x] = mkCanvas(q.width, q.height);
      x.drawImage(q, 0, 0);
      return c;
    })();
    FOTOS.set(ch, p); p.catch(() => FOTOS.delete(ch));
    return p;
  }
  const SALA_FOTO = { nome: "X", w: 320, parede: { tipo: "reboco", cor: "#a08a6a" }, chao: { tipo: "concrete" }, forro: "liso" };
  /** Figura para a lista de peças. O que não é um desenho só (andar, escada, luz, saída) aparece num cômodo de exemplo. */
  async function figura(t) {
    const o = MAPA.limpaItem(Object.assign({ x: 160 }, t), 320);
    if (o.k === "obj" && !O[o.t].linha && !(O[o.t].vivo && !O[o.t].arte)) { await CRIA.prepara({ salas: [{ fora: 1, fd: {}, itens: [o] }] }); return miniItem(t); }
    if (o.k !== "obj") { const f = CRIA.mini(o); if (f) return f; }
    const s = Object.assign({}, SALA_FOTO, { itens: [o] }), v = { x: 160, claro: 1, alto: 150, w: 210, pe: 0.9 };
    if (o.k === "piso") { o.w = 170; o.y = G0 - 62; }
    if (o.k === "escada") { o.w = 90; o.y = G0 - 80; }
    if (o.k === "plat") { o.w = 90; o.y = G0 - 50; }
    if (o.k === "chave") { o.y = G0 - 44; v.alto = 70; v.w = 100; v.pe = 1.1; }
    if (o.k === "obj") { o.w = 150; o.y = G0 - 84; }
    if (o.k === "saida" || o.k === "teto") { s.fora = 1; s.w = 320; s.parede = { tipo: "muro", cor: "#8a8478" }; s.chao = { tipo: "cz_calcada" }; delete o.y; v.alto = 170; v.w = 200; }
    return fotografa(s, v);
  }
  function cartao(t, nome, desenho, cls) {
    const b = h("button", "mzPeca" + (cls ? " " + cls : "")), c = h("canvas"), LW = cls === "larga" ? 232 : 104, LH = cls === "larga" ? 84 : 72;
    b.type = "button"; b.title = nome;
    b.append(c, h("span", "", nome));
    c.width = LW * 2; c.height = LH * 2; c.style.width = LW + "px"; c.style.height = LH + "px";
    // só é desenhada quando aparece na lista: são centenas de figuras
    b.pinta = async () => {
      const f = await desenho(), g = c.getContext("2d"), cheia = cls === "larga" || f.width >= f.height * 1.2 && f.height === 128 && !f.esc, k = cheia ? Math.max(c.width / f.width, c.height / f.height) : Math.min((c.width - 8) / f.width, (c.height - 8) / f.height, 4), w = f.width * k, hh = f.height * k;
      g.clearRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = k < 1; g.imageSmoothingQuality = "high";
      g.drawImage(f, (c.width - w) / 2, cheia ? c.height - hh : (c.height - hh) / 2, w, hh);
    };
