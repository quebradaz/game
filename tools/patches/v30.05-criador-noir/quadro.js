  let pulsoT = 0;
  function quadro() {
    raf = 0;
    if (!E.on || !E.mm) return;
    mede();
    beirada();
    if (E.vivas && performance.now() - pulsoT > 90) { pulsoT = performance.now(); sujo = 1; }
    if (sujo) { sujo = 0; try { desenha(); } catch (e) { console.warn("mapa: tela", e); } }
    raf = requestAnimationFrame(quadro);
  }
  function desenha() {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.fillStyle = "#07060a"; cx.fillRect(0, 0, W, H);
    if (!PONTE.pronto) { // a arte do jogo ainda está baixando
      etiqueta(PONTE.erro > 3 ? "O DESENHO NOVO NÃO ABRIU NESTE APARELHO" : "CARREGANDO A ARTE...", W / 2, H / 2, "#15121c", "#f3ead8");
      if (PONTE.erro <= 3) setTimeout(() => { sujo = 1; }, 300);
      return;
    }
    cena(E.mm);
    E.vivas = viva(E.mm);
    if (!E.jogo) marcas();
  }
