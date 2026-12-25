(() => {
  // A história do capítulo no online: as mesmas ilustrações e falas do filme (noir/roteiro.js), em páginas.
  // Sozinho quem passa é o filme (noir/cinema.js). Na abertura o anfitrião vira a página para todos; no fim cada um vira a sua.
  const POR = 3; // falas por página
  let vivo = null, pend = null, on = 0, fecha0 = null;
  const roteiro = (id) => window.ROTEIRO && ROTEIRO[id] || null;
  const texto = (f) => (f[0] ? `<b>${f[0]}</b> ` : "") + f[1];
  function paginas(L) {
    const P = [];
    for (const q of L || []) {
      const F = (q.falas || []).filter((f) => f[1] && f[1] !== "...");
      if (q.img) for (let i = 0; i < F.length; i += POR) P.push({ img: q.img, t: F.slice(i, i + POR).map(texto).join("<br>") });
    }
    return P;
  }
  /** online: o anfitrião mandou ir para a página i (-1 = fechar) */
  function rede(i) {
    if (i == null) { pend = null; return; }
    if (vivo) vivo(i); else pend = i;
  }
  function mostra(id, L, seguir, rd) {
    const el = $("hiHq"), cap = HIST.CAP[id];
    if (!el || !cap || !L.length) return seguir();
    let i = 0, tmo = 0;
    on = 1;
    const fecha = fecha0 = () => {
      if (fecha0 !== fecha) return;
      fecha0 = null; vivo = null; on = 0; clearTimeout(tmo);
      if (rd === "anf") try { ONL.hiSend(["q", -1]); } catch (e) {}
      el.classList.add("hidden"); el.innerHTML = ""; seguir();
    };
    const pinta = () => {
      const q = L[i], fim = i >= L.length - 1;
      el.innerHTML = `<div class="hqBox"><div class="hqTop"><small>CAPÍTULO ${cap.n}</small><b>${cap.t}</b></div>
        <div class="hqQ" style="background-image:url(noir/cenas/${q.img}.webp)"><div class="hqTx">${q.t}</div></div>
        <div class="hqFoot"><span>${i + 1}/${L.length}</span>${rd === "conv" ? `<span class="hqEsp">O ANFITRIÃO PASSA A HISTÓRIA</span>` : `<button class="btn alt yo hqSkip">PULAR</button><button class="btn yo hqGo">${fim ? "SEGUIR" : "CONTINUAR"}</button>`}</div></div>`;
      if (rd === "conv") return;
      el.querySelector(".hqSkip").onclick = (e) => { e.stopPropagation(); fecha(); };
      el.querySelector(".hqGo").onclick = (e) => {
        e.stopPropagation();
        try { SFX.swap(); } catch (er) {}
        if (++i >= L.length) return fecha();
        if (rd === "anf") try { ONL.hiSend(["q", i]); } catch (er) {}
        pinta();
      };
    };
    if (rd === "conv") {
      vivo = (k) => { if (k < 0 || k >= L.length) fecha(); else { i = k; pinta(); } };
      tmo = setTimeout(fecha, 60000); // se o aviso do anfitrião se perder, não prende o convidado
    }
    el.classList.remove("hidden");
    pinta();
    if (rd === "conv" && pend != null) { const k = pend; pend = null; vivo(k); }
    setTimeout(() => { try { el.querySelector(".hqGo").focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  const lista = (id, p) => paginas((roteiro(id) || {})[p]);
  return {
    abre: (m, seguir, rd) => mostra(m.id, lista(m.id, "abre"), seguir, rd),
    /** o fim do capítulo: cada jogador passa no seu tempo */
    fim: (id, seguir) => mostra(id, lista(id, "fim"), seguir),
    tem: (id) => !!(roteiro(id) || {}).abre, rede,
    fecha: () => { if (fecha0) fecha0(); }, get on() { return !!on; }
  };
})()
