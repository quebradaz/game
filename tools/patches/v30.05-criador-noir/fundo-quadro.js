  // ---------------------------------------------------------------- tela: passeia pelo fundo como a câmera do jogo, no motor do jogo
  let ult = 0, limpoCh = "", limpo = null;
  /** O mesmo mapa sem parede e sem peça na rua, para enxergar só a paisagem. */
  function semRua() {
    const s0 = E.j.salas.map((s) => fora(s) ? Object.assign({}, s, { itens: [], parede: { tipo: "nada" } }) : s), ch = JSON.stringify([s0.map((s) => [s.w, s.fd, s.fundo]), E.j.ceu, E.j.periodo]);
    if (ch !== limpoCh) { limpoCh = ch; limpo = MAPA.compila(MAPA.limpa(Object.assign({}, E.j, { salas: s0 })), 1); limpo.box = Object.assign({}, limpo.box, { x: -9e4 }); limpo.mesa = null; }
    return limpo;
  }
  function quadro(t) {
    if (!Q.on) return;
    Q.raf = requestAnimationFrame(quadro);
    if (!PONTE.pronto || t && t - ult < 45) return;
    const cv = Q.cv, b = cv.parentElement.getBoundingClientRect(), D = Math.min(2, window.devicePixelRatio || 1), W = Math.max(50, Math.round(b.width * D)), H = Math.max(50, Math.round(b.height * D));
    const G = grupo(), i = Q.aba === "pecas" && G.fd && G.fd.itens && G.fd.itens[Q.sel], ch = [W, H, Q.cam, Q.frente, Q.sel, Q.aba, CRIA.versao, i ? t / 330 | 0 : 0, limpoCh, JSON.stringify([E.j.salas[Q.sala], E.j.ceu, E.j.periodo])].join("|");
    if (ch === Q.feito) return;
    Q.feito = ch; ult = t || 0;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const vw = Q.vw = clamp(Math.round(W / H * VH), 200, FUNDO.REF), cam = Math.round(Q.cam - vw / 2), z = Math.min(W / vw, H / VH), x = cv.getContext("2d"), w = Math.round(vw * z), hh = Math.round(VH * z), mh = 90 / 62 * VH / 2;
    x.imageSmoothingEnabled = false; x.fillStyle = "#07060a"; x.fillRect(0, 0, W, H); Q.z = z; Q.ox = (W - vw * z) / 2; Q.oy = (H - VH * z) / 2;
    x.drawImage(PONTE.vista(Q.frente ? E.mm : semRua(), { x: Q.cam, mh, d: 1100, y: 190, sh: 1 + 190 / mh - 2 * G0 / VH, w, h: hh, claro: 1, t: 3.4 }), Q.ox, Q.oy);
    if (i) { const q = FUNDO.caixa(G, i, cam, vw); x.strokeStyle = (t / 330 | 0) % 2 ? "#ffd84a" : "#fff"; x.lineWidth = 2 * D; x.strokeRect(Q.ox + q[0] * z, Q.oy + q[1] * z, q[2] * z, q[3] * z); }
  }
