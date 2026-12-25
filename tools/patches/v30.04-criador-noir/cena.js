  // ---------------------------------------------------------------- desenho do mapa: o motor do jogo, com o mapa parado
  const K3 = 90 / 62, OLHO = 190, TOPO = -70; // K3 = unidades do motor por ponto do jogo; OLHO = altura da câmera; TOPO = até onde a tela mostra acima do mapa
  /** Câmera do motor para a vista de agora. O plano do personagem (z = 0) cai exatamente em px e py. */
  const lente = () => { const mh = K3 * H / (2 * E.cam.z); return { x: E.cam.x + W / E.cam.z / 2, mh, d: 1100 * Math.max(1, mh / 160), y: OLHO, sh: 1 + OLHO / mh - 2 * py(G0) / H, w: W, h: H }; };
  /** Onde um ponto do mapa, à distância z, aparece na tela (em pontos do mapa), e a conta de volta. */
  const ida = (x, y, z) => { const c = lente(), f = c.d / (c.d - z); return [c.x + (x - c.x) * f, G0 - (OLHO + ((G0 - y) * K3 - OLHO) * f) / K3]; };
  const vem = (x, y, z) => { const c = lente(), f = (c.d - z) / c.d; return [c.x + (x - c.x) * f, G0 - (OLHO + ((G0 - y) * K3 - OLHO) * f) / K3]; };
  /** Do dedo para o cômodo: a peça o, puxada até aparecer em (x, y), fica em que lugar do mapa? Abaixo da linha dos pés ela vem para a frente pelo chão. */
  function chega(o, x, y) {
    if (MAPA.andaFundo(o) && y - G0 > MAPA.SO_FRENTE) { const pf = Math.min(MAPA.PF_MAX, CRIA.pfDe(y - G0, lente().d)); return [vem(x, y, CRIA.zDe(pf))[0], G0 + pf]; }
    const q = o.pf ? Object.assign({}, o, { pf: 0 }) : o; return vem(x, y, CRIA.prof(q));
  }
  /** Retângulo de um item como ele aparece na tela, em pontos do mapa. */
  function caixa(i, n) {
    const b = CRIA.caixa(E.mm, i, n), a = ida(b.x, b.y, b.z), c = ida(b.x + b.w, b.y + b.h, b.z);
    return [a[0], a[1], c[0] - a[0], c[1] - a[1]];
  }
  const dinamicos = (m) => m.dynp.map((d) => Object.assign({ broken: Array(d.n || 0).fill(0), hp: 1 }, d));
  /** Desenha o mapa inteiro. LUZ (ou VER NO JOGO) usa a luz de cada cômodo, igual à partida; sem ela tudo aparece claro, para montar. */
  function cena(m) {
    const c = lente(), dyn = dinamicos(m), t = performance.now() / 1000, y0 = Math.max(0, py(TOPO)), y1 = Math.min(H, py(VH));
    const poe = (a, b, v) => { a = Math.max(0, Math.floor(a)); b = Math.min(W, Math.ceil(b)); if (b <= a) return; const f = PONTE.vista(m, Object.assign({ dyn, t }, c, v)); cx.save(); cx.beginPath(); cx.rect(a, y0, b - a, y1 - y0); cx.clip(); cx.imageSmoothingEnabled = false; cx.drawImage(f, 0, 0, W, H); cx.restore(); };
    if (!E.luz && !E.jogo) return poe(px(-80), px(m.w + 80), { claro: 1 });
    m.rooms.forEach((r, i) => poe(i ? px(r.x0 - 6) : px(-80), i < m.rooms.length - 1 ? px(r.x1 + 6) : px(m.w + 80), { sala: i }));
  }
  /** Tem coisa que se mexe na tela? Aí ela é desenhada de novo sozinha. */
  const viva = (m) => { const a = E.cam.x, b = a + W / E.cam.z; return m.rooms.some((r, i) => r.x1 > a && r.x0 < b && E.j.salas[i].itens.some((o) => o.anim || o.k === "obj" && O[o.t].vivo || (E.luz || E.jogo) && o.k === "luz" && (LZ.TIPOS[o.t].anda || /^(vela|lampiao|fogo|tv)$/.test(o.t)))); };
  /** Na tela do criador só aparece o que o autor pôs: a geladeira e a mesa que o jogo sorteia a cada partida ficam fora. */
  function semSorte(m) { if (!m.boxFixo && m.box) m.box = Object.assign({}, m.box, { x: -9e4 }); if (!m.mesaFixo && m.mesa) m.mesa = Object.assign({}, m.mesa, { x: -9e4 }); return m; }
