  /** Uma luz ou um clima num cômodo de exemplo, com a mesma conta da partida. */
  function miniLuz(q) {
    const cl = typeof q === "string", w = cl ? 480 : 320, y = q.t === "vela" ? 262 : q.t === "chao" ? G0 - 6 : /^(canhao|laser|refletor)$/.test(q.t) ? 170 : 200;
    let s = Object.assign({}, SALA_FOTO, { w, itens: cl ? [{ k: "obj", t: "sofa", x: w * 0.3, y: G0 }, { k: "obj", t: "balcao", x: w * 0.7, y: G0 }] : [Object.assign({ x: w / 2, y }, q)], esc: 72 });
    if (cl) s = LZ.aplica(MAPA.limpaSala(s), q);
    return fotografa(s, { alto: 170, w: cl ? 470 : 250, x: w / 2, pe: 0.9 });
  }
  function miniSala(q) {
    const s = q === "dentro" ? MAPA.salaNova(0) : q === "rua" ? MAPA.salaNova(1) : typeof q === "string" ? MAPA.soltaSala(MAPA.limpaSala({ base: q, itens: MAPA.itensDe(q) })) : q;
    return fotografa(s, { alto: 260, w: 720, claro: 1, pe: 0.88 });
  }
