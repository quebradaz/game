  let olho = null, filaOn = 0, fila = [];
  /** Desenha as figuras que estão à vista na lista, uma por vez, sem travar a tela. */
  async function andaFila() {
    if (filaOn) return;
    filaOn = 1;
    while (fila.length) {
      const b = fila.shift();
      if (b.isConnected) try { await b.pinta(); } catch (e) { console.warn("mapa: miniatura", e); }
      await new Promise((r) => requestAnimationFrame(r));
    }
    filaOn = 0;
  }
  /** Fica de olho nos cartões da lista L e desenha cada um quando ele aparece. */
  function olha(L) {
    if (olho) olho.disconnect();
    fila = [];
    olho = new IntersectionObserver((q) => { for (const e of q) if (e.isIntersecting) { olho.unobserve(e.target); fila.push(e.target); } if (PONTE.pronto) andaFila(); }, { root: L, rootMargin: "120px" });
    for (const b of L.querySelectorAll(".mzPeca")) if (b.pinta) olho.observe(b);
    if (!PONTE.pronto) { const t = setInterval(() => { if (PONTE.pronto || PONTE.erro > 3) { clearInterval(t); if (PONTE.pronto) andaFila(); } }, 200); }
  }
