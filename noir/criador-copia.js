// CRIADOR DE MAPAS: copia os cômodos da campanha para o formato do criador, com tudo solto. A cena de cada cômodo é código (noir/fases.js); aqui
// ela roda sem desenhar e cada coisa que seria desenhada vira uma peça que dá para mover, esticar, pintar e apagar.
"use strict";
(() => {
  const C = window.CRIA, K = C.K, O = MAPA.O, G = 322, u = (v) => Math.round(v / K), cl = (v, a, b) => v < a ? a : v > b ? b : v, F = () => PONTE.F;
  const ETAPAS = [["posto", "POSTO"], ["metro", "METRÔ"], ["trem", "TREM"]], NOME = { t_orla: "wave", t_ladrilho: "tile", t_cimento: "concrete", t_asfalto: "asphalt", t_terra: "dirt", t_areia: "cp_sand", t_paralelo: "lp_cobble", t_calcada: "cz_calcada" };
  const hx = (c) => "#" + c.slice(0, 3).map((v) => Math.round(cl(v, 0, 1) * 255).toString(16).padStart(2, "0")).join("");
  /** Cor da textura separada em tinta e claridade (o motor aceita passar de 100%). */
  const tinta = (c) => { if (!c) return {}; const m = Math.max(.05, c[0], c[1], c[2]); return { cor: hx([c[0] / m, c[1] / m, c[2] / m]), tm: Math.round(m * 100) }; };
  const claro = (c) => c ? cl(Math.round((c[0] + c[1] + c[2]) / 3 * 100), 5, 160) : 100;
  let PECA = null, TEX = null;
  /** Peça do criador que usa a arte de nome n. */
  function pecaDe(n) { const P = F().pincel; if (!PECA) { PECA = new Map(); for (const D of Object.values(O)) if (D.arte && !PECA.has("noir/" + D.arte.f)) PECA.set("noir/" + D.arte.f, D); } return PECA.get(P.PASTA[n]) || null; }

  function sala(f, i, regra) {
    const P = F().pincel, s = f.salas[i], S = { itens: [], fd: null }, W = s.w, ZF = P.ZF, alt = s.fora ? P.ALT0 : P.teto(s) || P.ALT0, falta = new Set(), chaos = [], casco = { parede: null, chao: null, rodape: 0, r2: "" };
    if (!TEX || !TEX.has(P.tex.t_cimento)) TEX = new Map(Object.keys(P.tex).map((n) => [P.tex[n], n]));
    const itens = regra.itens.map((o) => Object.assign({}, o)), poe = (o) => { S.itens.push(o); }, noX = (x) => cl(u(x), 0, regra.w);
    const obj = (n, x, z, o = {}) => {
      const D = pecaDe(n), q = P.tex[n]; if (!D) { falta.add(n); return; } if (x + q.w < -30 || x + q.w > 0 && x > W + 30) return; const c = u(x + q.w / 2); if (c < 0 || c > regra.w) return;
      const e = { k: "obj", t: D.id, x: c, y: G - u(o.y || 0) }; if (D.parede) e.y -= Math.round(D.arte.h / K); e.zz = Math.round(z) || 1; if (o.vira) e.vira = 1; const tm = claro(o.cor); if (tm !== 100) e.tm = tm; if (!D.parede && !D.tras && !D.atras) e.fis = 0; if (D.luz && o.apaga) e.lf = 0; poe(e);
    };
    const pedaco = (tipo, n, x0, x1, y0, y1, z, cor, mais) => { const a = Math.max(0, x0), b = Math.min(W, x1), id = "ob-" + tipo + "-" + (n === "t_cimento" && tipo !== "piso" ? "liso" : n.replace(/^[pt]_/, "")); if (!O[id]) { falta.add(id); return; } if (b - a < 1) return; const m = (a + b) / 2; poe(Object.assign({ k: "obj", t: id, x: u(m), y: G - u(y0), w: Math.max(1, u(b - a)), h: Math.max(1, u(y1 - y0)), zz: Math.round(z) || 1 }, tinta(cor), mais)); };
    const fio = (c) => c && c[2] > .5;
    const FAZ = {
      p: ([n, x, z = -52, o = {}], X) => obj(n, X + x, z, o), caixa: ([n, x, z, , o = {}], X) => obj(n, X + x, z, o), fachada: ([n, x], X) => { obj(n, X + x, ZF); if (n === "c_rua2") obj("porta-aco", X + x + 174, ZF - 1); }, // a porta de ferro da Adega é desenhada fora do pincel
     
      parede: ([n, x0, x1, y0, y1, z, cor], X) => pedaco("parede", n, X + x0, X + x1, y0, y1, z, cor), bloco: ([n, x0, x1, y0, y1, z0, z1, cor], X) => pedaco("bloco", n, X + x0, X + x1, y0, y1, z1, cor, { pr: Math.max(1, u(z1 - z0)) }),
      chao: ([n, x0, x1, z0, z1, y, mo, cor], X) => chaos.push([n, X + x0, X + x1, z0, z1, y, cor, mo]), calcada: () => chaos.push(["t_calcada", 0, W, -300, 420, 0, null]),
      casca: ([n, cor, o = {}]) => { casco.parede = [n, cor]; casco.barra = o.barra; casco.chao = [o.piso || "t_ladrilho", 0, 0, 0, 0, 0, o.cp, o.pi]; },
      mezanino: ([x0, x1, e0, , , n, ], X) => { const pi = itens.find((o) => o.k === "piso" && Math.abs(o.x - u(X + (x0 + x1) / 2)) < 4), m = n === "p_madeira" ? "madeira" : n === "p_cimento" ? "metal" : "laje"; if (pi) { pi.t = m; pi.pilar = 1; const e = itens[itens.indexOf(pi) + 1]; if (e && e.k === "escada") { e.t = m; e.grade = m === "madeira" ? "madeira" : "ferro"; } } if (!s.fora) lampada(X + x0 + 34, 208, .75); void e0; },
      faixa: ([n]) => { const [k, v] = n.split("_"); S.fd = S.fd || { longe: "nada", meio: "nada", perto: "nada", s: 1 + i }; S.fd[k] = v; }, fundo: () => { S.fd = { longe: "morros", meio: "morro", perto: "casas", s: 1 + i }; },
      mar: () => poe({ k: "obj", t: "ob-mar", x: u(W / 2), y: G, w: u(W) }), arcos: () => poe({ k: "obj", t: "ob-arcos", x: u(W / 2), y: G, w: u(W) }), escadona: ([x, w], X) => poe({ k: "obj", t: "ob-escadaria", x: u(X + x + w / 2), y: G, w: u(w) }),
      lamp: ([x, y, , g = 1, c], X) => lampada(X + x, y, g, fio(c)), pendente: ([x, y, , , g, frio], X) => lampada(X + x, y, g, frio), poste: ([x, on = 1, z = -34], X) => obj("poste-luz-noir", X + x, z, { apaga: !on }),
      lata: ([x, z = -34], X) => poe({ k: "obj", t: "v-tambor-fogo", x: noX(X + x + 15), y: G, zz: Math.round(z) }), beco: ([x, o = {}], X) => { const w = o.w || P.VAO, m = u(X + x + w / 2), q = itens.find((e) => e.k === "saida" && Math.abs(e.x - m) < 20), t = TIPO[o.tipo] || ["varal", "sucata"][Math.round(m / 40) % 2]; if (q) q.t = t; else if (o.tipo === "escada") poe({ k: "obj", t: "escadaria", x: m, y: G }); }, brilha: () => {}, rolo: () => {}, saida: () => {},
      luz: ([x, y, z, r, c, g, q = {}], X) => { x += X; if (x < 0 || x > W) return; if (r >= 480 && (q.limpo || c === P.FRIO || c === P.LUA)) return; const m = Math.max(...c), cor = hx(c.map((v) => Math.pow(v / m, .66))), e = { k: "luz", t: q.dir ? "refletor" : "brilho", x: noX(x), y: cl(G - u(y), 60, G), r: cl(u(r / (q.dir ? 2.19 : 1.75)), 20, 600), cor, f: cl(Math.round(g * m / (q.dir ? 4.4 : 3.4) * 100), 10, 150) };
        if (q.dir) { e.so = 1; e.ang = Math.round(Math.atan2(q.dir[0], -q.dir[1]) * 180 / Math.PI); e.ab = cl(Math.round(Math.acos(cl(q.cone, 0, .99)) / 1.15 * 360 / Math.PI), 8, 140); e.fe = q.limpo ? 0 : 50; } poe(e); }
    };
    const lampada = (x, y, g, frio) => { if (x < 0 || x > W) return; poe({ k: "luz", t: frio ? "fluoro" : "lampada", x: noX(x), y: cl(G - u(y), 60, G), cor: frio ? "#d8f0ff" : "#ffd58a", r: 100, f: cl(Math.round(g * 100), 10, 150) }); };
    const L = [], luzes = []; L._cx = W / 2; P.anota({ L, S: luzes, W, X: 0, ALT: alt, rua: s.fora, t: 2.2 }, (n, a, X) => FAZ[n](a, X), () => s.cena());
    // o que a cena desenhou direto, sem pincel: arte inteira vira peça; fogo vira fogo; risco fino e roupa ficam de fora
    for (const q of L) { const n = TEX.get(q.tex); if (!n || q.cheio) continue; if (/^fogo\d/.test(n)) { const x = u(q.o[0] + q.u[0] / 2); if (x >= 0 && x <= regra.w && !S.itens.some((o) => o.t === "v-fogo" && Math.abs(o.x - x) < 8)) poe({ k: "obj", t: "v-fogo", x, y: G - u(q.o[1]), w: 14 }); } else if (Math.abs(q.u[0]) > 20 && !q.u[2] && pecaDe(n)) obj(n, q.u[0] < 0 ? q.o[0] + q.u[0] : q.o[0], q.o[2], { y: q.o[1], vira: q.u[0] < 0 || q.uv && q.uv[0] > q.uv[2], cor: q.cor }); }
    // o maior pedaço de piso é o chão do cômodo; os outros são faixas soltas
    chaos.sort((a, b) => (Math.min(W, b[2]) - Math.max(0, b[1])) * (b[4] - b[3]) - (Math.min(W, a[2]) - Math.max(0, a[1])) * (a[4] - a[3])); const ch = casco.chao || chaos.shift() || ["t_cimento"];
    for (const [n, x0, x1, z0, z1, y, cor] of chaos) if (z0 > -290 && z1 < 330 && y > -2) pedaco("piso", n, x0, x1, y, y + z1 - z0, z1, cor);
    const pa = casco.parede, c = pa && tinta(pa[1]), b = casco.barra, tb = b && tinta(b[2]);
    if (pa && b && b[0] !== "p_azulejo") pedaco("parede", b[0], 0, W, 0, b[1], ZF + 1, b[2]);
    return { nome: s.nome, w: regra.w, fora: s.fora ? 1 : 0, emb: s.emb, alt: s.fora ? 0 : u(alt), fd: S.fd, parede: pa ? { tipo: pa[0].slice(2) === "muro" ? "cimento" : pa[0].slice(2), cor: hx(pa[1]), tt: 1, rodape: b && b[0] === "p_azulejo" ? u(b[1]) : 0, r2: tb && b[0] === "p_azulejo" ? hx(b[2]) : "#6d9cc7" } : { tipo: "nada" }, chao: Object.assign({ tipo: NOME[ch[0]] || "concrete" }, ch[6] ? { cor: hx(ch[6]), tt: 1 } : {}, ch[7] ? { agua: ch[7][3] < .1 ? 0 : cl(Math.round((.95 - ch[7][0]) / .62 * 100), 0, 100) } : {}), itens: S.itens.concat(itens.map((o) => o.k === "plat" ? Object.assign(o, { inv: 1 }) : o)), falta: [...falta], c };
  }
  const saidas = { beco: "aberta", buraco: "rombo", porta: "door", aco: "aco", ferro: "ferro" }, TIPO = { varal: "varal", sucata: "sucata", mato: "mato", escada: "escadaria", quadra: "varal" };
  /** O mapa id da campanha, em JSON do criador. */
  function mapa(id, visual) {
    const j = F().mapa(id, visual || id), f = F().DEF[id]; j.salas = j.salas.map((r, i) => { const s = f.salas[i], L = s.itens.filter((o) => o.k === "saida"); let n = 0; for (const o of r.itens) if (o.k === "saida") { const q = L[n++]; o.t = saidas[q.look] || "hole"; } return sala(f, i, r); }); return j;
  }
  const GUARDA = new Map(), le = (id, v) => { if (!GUARDA.has(id)) GUARDA.set(id, mapa(id, v)); return JSON.parse(JSON.stringify(GUARDA.get(id))); };
  Object.assign(C, {
    /** Mapa inteiro da campanha para editar. */
    copia(id, nome) {
      const j = le(id), n = {}, MAX = { perk: 9, geladeira: 1, mesa: 1 }; // a campanha sorteia entre lugares sobrando; aqui fica só o que vale
      for (const s of j.salas) s.itens = s.itens.filter((o) => { if (!MAX[o.k]) return true; n[o.k] = (n[o.k] || 0) + 1; return n[o.k] <= MAX[o.k]; });
      const m = MAPA.limpa(Object.assign(j, { id: MAPA.novoId(), nome: ("MEU " + nome).slice(0, 28) })); MAPA.completa(m);
      // arma no mesmo lugar de outra coisa anda até achar um vão livre; sem vão, sai
      const ruim = () => MAPA.confere(m).filter((e) => e.nivel === "aviso" && e.item >= 0 && /em cima/.test(e.msg) && m.salas[e.sala].itens[e.item].k === "arma");
      for (let e, k = 0; k < 12 && (e = ruim()[0]); k++) { const S = m.salas[e.sala], o = S.itens[e.item], n0 = ruim().length; let ok = 0; for (let x = 80; x < S.w - 80 && !ok; x += 30) { o.x = x; ok = ruim().length < n0; } if (!ok) S.itens.splice(e.item, 1); }
      return m;
    },
    /** Cômodos da campanha e das etapas, um por um: [{ nome do mapa, salas: [JSON] }]. */
    comodos: () => MAPA.VIS.map((v) => ({ nome: v.nome, salas: le(v.id).salas })), etapas: ETAPAS, bruto: mapa
  });
})();
