// CRIADOR DE MAPAS no visual noir. O mapa que o autor montou (peças, paredes, andares, luzes) vira uma cena do motor novo, a mesma na tela do
// criador e na partida. As artes vêm de noir/criador-pecas.js (feito por tools/noir/criador-pecas.js); os pincéis, de noir/fases.js.
// Medidas: o autor trabalha em pontos do jogo; o motor, em unidades (1 ponto = K unidades).
"use strict";
window.CRIA = (() => {
  const K = 90 / 62, ID = "criador", O = MAPA.O, G = 322, cl = (v, a, b) => v < a ? a : v > b ? b : v, folha = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, x]; };
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16)), lum = (r, g, b) => r * .3 + g * .59 + b * .11, F = () => window.PONTE && PONTE.pronto && PONTE.F && PONTE.F.pincel || null, liso = (v) => v * v * (3 - 2 * v);

  // ==================== peças: arte nova, cor, estado e tamanho ====================
  const { V, N } = CRIA_PECAS, ABAS = [["n-abrigo", "ABRIGO"], ["n-dentro", "FUNDOS DE CÔMODO"], ["n-grade", "GRADES E CERCAS"], ["n-metro", "METRÔ"]], JUNTA = { "n-rua": "rua", "n-predio": "predio", "n-verde": "verde", natureza: "verde", "n-marca": "graf" };
  for (const D of Object.values(O)) if (Array.isArray(D.luz) && !(D.luz[4] >= 0)) D.luz[4] = .7; // oito peças não diziam a força da luz: buraco preto na tela
  for (const id in V) { const D = O[id], a = V[id]; if (!D) continue; D.arte = a; const kx = a.w / K / a.o[0], ky = a.h / K / a.o[1]; if (D.topo) D.topo = Math.round(D.topo * ky); if (D.luz) { D.luz = D.luz.slice(); D.luz[0] = Math.round(D.luz[0] * kx); D.luz[1] = Math.round(D.luz[1] * ky); } }
  /** Peça antiga cujo desenho não combina com o jogo novo: some da lista de escolher, mas o mapa guardado que a usa continua abrindo com ela. */
  const velha = (D) => !D.arte && !D.pz && !D.linha && !D.marca && !D.vivo && D.cat !== "grafite" || /^(blindado-pm|blindado-leve|camburao-pm|tanque)$/.test(D.id);
  for (const D of Object.values(O)) if (JUNTA[D.cat]) D.cat = JUNTA[D.cat];
  MAPA.CATS.splice(MAPA.CATS.findIndex((q) => q[0] === "natureza"), 1); for (const q of MAPA.CATS) q[1] = { graf: "MARCAS E PIXOS", verde: "PLANTAS E MATO" }[q[0]] || q[1];
  const nada = () => {}, posAba = Math.max(1, MAPA.CATS.findIndex((q) => q[0] === "bar")); MAPA.CATS.splice(posAba, 0, ...ABAS);
  for (const a of N) { const w = Math.round(a.w / K), h = Math.round(a.h / K), o = { arte: a, nova: 1 };
    if (a.parede) o.parede = 1; if (a.tras) o.tras = 1; if (a.faixa) Object.assign(o, { w, wm: [16, 12000], atras: 1 }); if (a.cresce) Object.assign(o, { w, wm: [70, 260], h, hm: [70, 200], cor: a.cor });
    if (a.luz) o.luz = [a.luz[0], a.luz[1], a.luz[2], a.luz[3] || "#ffb868", a.luz[4] || .7]; if (a.reto > .85 && !a.parede && !a.tras && !a.faixa && h < 70) o.topo = h;
    MAPA.def(JUNTA[a.aba] || a.aba, a.id, a.nome, nada, o); }

  // pedaços de obra: textura que se repete, do tamanho e na distância que o autor quiser. É com eles que as fases do jogo são construídas
  const OBRA = { reboco: ["Reboco", "p_reboco", "#d8d0c0"], tijolo: ["Tijolo", "p_tijolo", "#c8b8b0"], madeira: ["Madeira", "p_madeira", "#b0a090"], azulejo: ["Azulejo", "p_azulejo", "#c0d0d8"], cimento: ["Cimento", "p_cimento", "#b0b0b4"], muro: ["Muro", "p_muro", "#b0b0a8"], listras: ["Papel de parede", "p_listras", "#b8a080"], liso: ["Liso", "t_cimento", "#a0a0a0"] },
    PISO_O = { cimento: ["Cimento", "t_cimento", "#c0c0c0"], ladrilho: ["Ladrilho", "t_ladrilho", "#d0d0d0"], asfalto: ["Asfalto", "t_asfalto", "#d0d0d0"], terra: ["Terra", "t_terra", "#e0e0e0"], areia: ["Areia", "t_areia", "#f0f0f0"], orla: ["Calçadão", "t_orla", "#f0f0f0"], paralelo: ["Paralelepípedo", "t_paralelo", "#e0e0e0"], calcada: ["Calçada", "t_calcada", "#ffffff"] };
  MAPA.CATS.splice(posAba + ABAS.length, 0, ["n-obra", "PAREDES, BLOCOS E PISOS"]);
  const obra = (id, nome, q, o) => MAPA.def("n-obra", id, nome, nada, Object.assign({ nova: 1, fixa: 1, atras: 1, pz: q[1], cor: q[2] }, o));
  for (const k in OBRA) obra("ob-parede-" + k, "Parede: " + OBRA[k][0].toLowerCase(), OBRA[k], { w: 90, wm: [1, 6000], h: 80, hm: [1, 400], forma: "parede" });
  for (const k in OBRA) obra("ob-bloco-" + k, "Bloco: " + OBRA[k][0].toLowerCase(), OBRA[k], { w: 40, wm: [1, 6000], h: 40, hm: [1, 400], forma: "bloco", fundo: 24 });
  for (const k in PISO_O) obra("ob-piso-" + k, "Faixa de piso: " + PISO_O[k][0].toLowerCase(), PISO_O[k], { w: 120, wm: [1, 6000], h: 8, hm: [1, 400], forma: "piso" });
  obra("ob-arcos", "Arcos da Lapa", ["", "p_reboco", "#e0d8c8"], { w: 460, wm: [120, 6000], h: 250, hm: [250, 250], forma: "cena", cena: (P) => P.arcos() });
  obra("ob-escadaria", "Escadaria de azulejo", ["", "p_azulejo", "#b06858"], { w: 180, wm: [90, 500], h: 210, hm: [210, 210], forma: "cena", cena: (P) => P.escadona(0, P.W) });
  obra("ob-mar", "Mar até o horizonte", ["", "t_agua", "#406878"], { w: 700, wm: [200, 6000], h: 40, hm: [40, 40], forma: "cena", cena: (P) => P.mar(-190) });
  const corObra = (o) => { const k = (o.tm || 100) / 100; return [...hex(o.cor || "#ffffff").map((v) => v / 255 * k), 0]; };
  /** Figura simples do pedaço, para pegar com o mouse e para a lista. */
  function figObra(it, D) {
    const w = Math.max(1, it.w || D.w), h = Math.max(1, it.h || D.h), ch = [it.t, w, h, it.cor || "", versao].join("|"); let f = FIG.get(ch); if (f) return f; const [c, x] = folha(w, h), im = /^p_/.test(D.pz) ? avulsa("noir/pecas/paredes/" + D.pz.slice(2) + ".png") : null; x.fillStyle = it.cor || D.cor; x.fillRect(0, 0, w, h);
    if (im) { x.globalCompositeOperation = "multiply"; for (let a = 0; a < w; a += im.width / K) for (let b = h; b > 0; b -= im.height / K) x.drawImage(im, a, b - im.height / K, im.width / K, im.height / K); x.globalCompositeOperation = "source-over"; } else { x.fillStyle = "rgba(0,0,0,.18)"; for (let a = 0; a < w * h / 40; a++) x.fillRect(rui(a, 1) * w | 0, rui(a, 2) * h | 0, 2, 1); }
    f = { c, w, h, ox: -Math.round(w / 2), oy: -h, reto: 1, meio: {} }; if (FIG.size > 700) FIG.clear(); FIG.set(ch, f); return f;
  }
  /** Desenha o pedaço no motor. */
  function poeObra(P, o, D, sobe) {
    const w = (o.w || D.w) * (o.ew || 1000) / 1000 * K, h = (o.h || D.h) * (o.eh || 1000) / 1000 * K, x0 = o.x * K - w / 2, x1 = x0 + w, y = (G - o.y) * K + sobe, c = corObra(o), n = P.tex[D.pz] ? D.pz : "t_cimento";
    if (D.forma === "cena") return P.trecho(x0, w, () => D.cena(P)); if (!P.ve(P.X + x0, w, P.ZF)) return;
    const z = o.pf > 3 ? zDe(o.pf) : o.zz || (D.forma === "parede" ? P.ZF + 2 : -40);
    if (D.forma === "parede") P.parede(n, x0, x1, y, y + h, z, c); else if (D.forma === "bloco") P.bloco(n, x0, x1, y, y + h, z - (o.pr || D.fundo) * K, z, c); else P.chao(n, x0, x1, z - h, z, Math.max(.4, y), n === "t_calcada" ? [.42, 1.7, .55, 1] : [.36, 5, .5, .5], c);
  }

  const IMG = new Map(), FIG = new Map(), TINTAS = new Map(); let versao = 0; const aviso = new Set();
  /** Arte de a. A do pacote do jogo quando ele já baixou; senão vem sozinha, pelo endereço. */
  function arte(a) {
    let q = IMG.get(a.f); if (q) return q.ok ? q.i : null; const P = F(), n = P && nomeDe(a.f); if (n && P.bmp[n]) { IMG.set(a.f, { ok: 1, i: P.bmp[n] }); return P.bmp[n]; }
    q = { i: new Image(), ok: 0, n: 0 }; IMG.set(a.f, q); q.p = new Promise((fim) => { q.i.onload = () => { q.ok = 1; versao++; fim(); for (const f of aviso) f(); }; q.i.onerror = () => { if (q.n++ < 4) setTimeout(() => { q.i.src = "noir/" + a.f + "?r=" + q.n; }, 400 << q.n); else fim(); }; }); q.i.src = "noir/" + a.f; return null;
  }
  let NOMES = null; const nomeDe = (f) => { if (!NOMES) { const P = F(); if (!P) return ""; NOMES = new Map(Object.keys(P.PASTA).map((n) => [P.PASTA[n].replace(/^noir\//, ""), n])); } return NOMES.get(f) || ""; };
  /** Baixa antes tudo que o mapa usa. Devolve uma promessa. */
  const prepara = (j) => { const L = new Set(); for (const s of j.salas) for (const o of s.itens) { const D = o.k === "obj" && O[o.t]; if (D && D.arte) L.add(D.arte); if (o.k === "frente" && FRENTE[o.t]) { const D2 = O[FRENTE[o.t]]; if (D2 && D2.arte) L.add(D2.arte); } } for (const a of L) arte(a); const U = new Set(); for (const s of j.salas) { if (!s.fora) { U.add("noir/pecas/paredes/" + tipoDe(s.parede) + ".png"); if (s.parede && s.parede.rodape) U.add("noir/pecas/paredes/azulejo.png"); } else { if ((s.parede || {}).tipo === "muro") U.add("noir/pecas/paredes/muro.png"); const f = fundoDe(s); for (const k of ["longe", "meio", "perto"]) if (f[k] && f[k] !== "nada") U.add("noir/pecas/fundos/" + k + "_" + f[k] + "-dia.png"); } } for (const u of U) avulsa(u);
    return Promise.all([...L].map((a) => { const q = IMG.get(a.f); return q.ok ? 0 : q.p; }).concat([...U].map((u) => AVU[u].ok ? 0 : AVU[u].p))); };

  const hsv = (r, g, b) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; return [d ? (M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6 * 60 : 0, M ? d / M : 0, M / 255]; };
  /** Pontos da arte que têm a cor principal (qual 0) ou a do detalhe (qual 1), achados pela própria pintura. */
  function mancha(d, de, qual) {
    const S = [], a = d.data; let D = de && hsv(...hex(de));
    if (!D) { const H = new Float64Array(24), cz = { n: 0 }; for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 99) { const v = hsv(a[i], a[i + 1], a[i + 2]); if (v[1] > .2 && v[2] > .14) H[v[0] / 15 | 0] += v[1]; else if (v[2] > .22) cz.n += .3; } const L = [...H].map((v, i) => [v + (H[(i + 1) % 24] + H[(i + 23) % 24]) * .6, i]).sort((p, q) => q[0] - p[0]), A = L[0], B = L.find((q) => { const e = Math.abs(q[1] - A[1]); return Math.min(e, 24 - e) > 3; }); D = qual ? B && B[0] > cz.n * .4 ? [B[1] * 15 + 7, 1, 1] : [0, 0, 1] : A[0] > cz.n * .5 ? [A[1] * 15 + 7, 1, 1] : [0, 0, 1]; }
    for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 9) continue; const v = hsv(a[i], a[i + 1], a[i + 2]), e = Math.abs((v[0] - D[0] + 540) % 360 - 180); if (D[1] > .2 ? e < 34 && v[1] > .16 : v[1] < .28 && v[2] > .22) S.push(i); }
    return S;
  }
  /** Pichação e peça preta: nenhum ponto tem cor, então todos trocam. */
  const tudo = (S, d) => { if (!S.length) for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3] > 99) S.push(i); return S; };
  /** A tinta principal da peça. Quando a arte nova tem outra cor que a do desenho antigo, vale a cor que mais aparece nela. */
  function principal(d, de) { const S = mancha(d, de, 0); if (S.length && !de) return S; let n = 0; for (let i = 3; i < d.data.length; i += 4) if (d.data[i] > 99) n++; return S.length > n * .06 ? S : tudo(mancha(d, "", 0), d); }
  /** Troca a tinta dos pontos S pela cor pedida, guardando luz e sujeira. */
  function pinta(d, S, para) { if (!S.length) return; const a = d.data, P0 = hex(para), pc = lum(...P0), P = P0.map((v) => (pc + (v - pc) * .62) * .9), pl = lum(...P); let m = 0; for (const i of S) m += lum(a[i], a[i + 1], a[i + 2]); m = m / S.length || 1; for (const i of S) { const k = lum(a[i], a[i + 1], a[i + 2]) / m * .85; for (let c = 0; c < 3; c++) a[i + c] = Math.min(255, Math.round((pl + (P[c] - pl) * .75) * k / 6) * 6); } }
  function tingida(a, im, D, it) {
    const cor = D.cor && it.cor && it.cor !== D.cor ? it.cor : "", c1 = it.c1 || "", c2 = it.c2 || D.cor2 && it.cor2 && it.cor2 !== D.cor2 && it.cor2 || ""; if (!cor && !c1 && !c2) return im; const ch = a.f + cor + c1 + c2; let c = TINTAS.get(ch); if (c) return c; let x; [c, x] = folha(a.w, a.h); x.drawImage(im, 0, 0, a.w, a.h);
    const d = x.getImageData(0, 0, a.w, a.h), S1 = cor || c1 ? principal(d, cor && D.cor) : [], S2 = c2 ? mancha(d, "", 1) : []; pinta(d, S1, cor || c1 || "#000000"); if (c2) pinta(d, S2, c2); x.putImageData(d, 0, 0); if (TINTAS.size > 160) TINTAS.clear(); TINTAS.set(ch, c); return c;
  }
  /** Divide n em pontas inteiras e miolo repetido até dar v. */
  const eixo = (n, v, k) => { if (v === n) return [[0, n, 0, n]]; const [a, b] = k || [Math.round(n * .3), Math.round(n * .7)], m = b - a, fim = n - b, o = []; if (v < n) return v <= a + fim ? [[0, n, 0, v]] : [[0, v - fim, 0, v - fim], [b, fim, v - fim, fim]]; o.push([0, a, 0, a]); let p = a; while (p < v - fim) { const l = Math.min(m, v - fim - p); o.push([a, l, p, l]); p += l; } o.push([b, fim, v - fim, fim]); return o; };
  const monta = (x, im, a, w, h) => { if (a.faixa || a.passo) { const p = a.passo || a.w; for (let q = 0; q < w; q += p) x.drawImage(im, 0, 0, Math.min(p, w - q), a.h, q, h - a.h, Math.min(p, w - q), a.h); return; } for (const [s, l, d, L] of eixo(a.w, w, a.cx || a.mx)) for (const [p, r, e, M] of eixo(a.h, h, a.cy || a.my)) if (l > 0 && r > 0) x.drawImage(im, s, p, l, r, d, e, L, M); };
  /** A figura nova da peça: c = no tamanho do jogo (para escolher, medir e contornar), hd = na escala do motor. Nada: a peça não tem arte nova. */
  function fig(it) {
    const D = O[it.t], a = D.arte; if (D.pz) return figObra(it, D); const outro = D.txt != null && it.txt != null && it.txt !== D.txt, TX = window.CRIA_TEXTO, novo = outro && !(a && a.id) && TX && TX.LUGAR[it.t]; if (!a || outro && !a.id && !novo) return null; const im = arte(a), mw = D.w ? (novo ? Math.max(it.w || D.w, TXT.cresce(it, D)) : it.w || D.w) - D.w : 0, mh = D.h ? (it.h || D.h) - D.h : 0, W = Math.max(6, Math.round(a.w + mw * K)), H = Math.max(6, Math.round(a.h + mh * K));
    const ch = [it.t, W, H, it.cor || "", it.cor2 || "", it.c1 || "", it.c2 || "", it.est || "", it.est ? it.s : 0, im ? 1 : 0, novo ? it.txt + (document.fonts.check('16px "Quebrada Letreiro"') ? 1 : 0) : ""].join("|"); let f = FIG.get(ch); if (f) return f;
    const w = Math.max(2, Math.round(W / K)), h = Math.max(2, Math.round(H / K)), [c, x] = folha(w, h), meio = {}, puro = im && !novo && W === a.w && H === a.h && (!it.est || it.est === "a"); for (const [i, k] of [[0, "cx"], [1, "cy"]]) { const m = a[k] || a["m" + k[1]], t = i ? H - a.h : W - a.w; meio[i] = m && m[1] + t - m[0] > 8 ? [Math.round(m[0] / K), Math.round((m[1] + t) / K)] : null; }
    let hd = null; if (im) { const T = tingida(a, im, D, it); if (puro) hd = T; else { let g; [hd, g] = folha(W, H); if (novo) { const q = TX.limpa(it.t, T, a.w, a.h, a.f + (T === im ? "" : (it.cor || "") + (it.c1 || "") + (it.c2 || "") + (it.cor2 || ""))); monta(g, q.c, a, W, H); TX.escreve(g, it.t, it.txt, q.cor, W - a.w); } else monta(g, T, a, W, H); if (it.est && it.est !== "a") try { CEN.gasta(g, it.est, it.s || 1, D.mat || (D.cat === "predio" ? "parede" : "metal"), !D.parede && !D.soChao); } catch (e) {} } x.drawImage(hd, 0, 0, hd.width, hd.height, 0, 0, w, h); } else { x.fillStyle = "rgba(120,120,132,.35)"; x.fillRect(0, 0, w, h); }
    f = { c, hd, arte: a, nome: puro && hd === im ? nomeDe(a.f) : "", ox: -Math.round(w / 2), oy: D.parede ? 0 : D.soChao ? a.oy : -h, w, h, reto: a.reto, meio }; if (FIG.size > 700) FIG.clear(); if (im) FIG.set(ch, f); return f;
  }
  /** MAPA.estica chama: a mesma figura, nos mesmos trechos, também em alta. */
  function estica(e, f, X, Y) { if (!f.hd) return; const kx = f.hd.width / f.w, ky = f.hd.height / f.h, r = Math.round, [c, x] = folha(r(e.w * K), r(e.h * K)); for (let j = 1; j < Y.length; j++) for (let i = 1; i < X.length; i++) { const a = r(X[i - 1][0] * kx), b = r(X[i][0] * kx), p = r(Y[j - 1][0] * ky), q = r(Y[j][0] * ky), A = r(X[i - 1][1] * K), B = r(X[i][1] * K), P = r(Y[j - 1][1] * K), Q = r(Y[j][1] * K); if (b > a && q > p && B > A && Q > P) x.drawImage(f.hd, a, p, b - a, q - p, A, P, B - A, Q - P); } e.hd = c; e.arte = f.arte; }
  /** Desenho antigo que ainda não tem arte: perde cor e ganha mancha, para não destoar. */
  const rui = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, suave = (x, y) => { const a = Math.floor(x), b = Math.floor(y), s = liso(x - a), t = liso(y - b); return (rui(a, b) * (1 - s) + rui(a + 1, b) * s) * (1 - t) + (rui(a, b + 1) * (1 - s) + rui(a + 1, b + 1) * s) * t; }, GASTO = new WeakMap();
  function gasto(f) { let c = GASTO.get(f.c); if (c) return c; let x; [c, x] = folha(f.w, f.h); x.drawImage(f.c, 0, 0); const d = x.getImageData(0, 0, f.w, f.h), a = d.data; for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { const X = (i >> 2) % f.w, Y = (i >> 2) / f.w | 0, m = lum(a[i], a[i + 1], a[i + 2]), s = suave(X / 9, Y / 7), k = (s > .7 ? .72 : s > .52 ? .86 : 1) * .9; for (let q = 0; q < 3; q++) a[i + q] = Math.round((m + (a[i + q] - m) * .62) * k * [1.03, 1, .95][q] / 9) * 9; } x.putImageData(d, 0, 0); GASTO.set(f.c, c); return c; }

  // ==================== texturas do motor feitas na hora ====================
  const TEX = new Map(); let nT = 0, uso = 0;
  /** Nome, para os pincéis, da textura deste canvas. As que ninguém usa há muito tempo saem da placa de vídeo. */
  function texDe(c, reto) { const P = F(); let q = TEX.get(c); if (!q) { q = { n: "cz" + ++nT }; P.tex[q.n] = MOTOR.textura(c); if (reto) P.RETO.add(q.n); TEX.set(c, q); if (TEX.size > 420) { const L = [...TEX].sort((a, b) => a[1].u - b[1].u).slice(0, 120); for (const [k, v] of L) if (v.u < uso - 240) { MOTOR.gl.deleteTexture(P.tex[v.n].t); delete P.tex[v.n]; P.RETO.delete(v.n); TEX.delete(k); } } } q.u = uso; return q.n; }
  const nomeTex = (f) => { const P = F(); if (f.nome && P.tex[f.nome]) return f.nome; return texDe(f.hd || gasto(f), f.arte && P.RETO.has(nomeDe(f.arte.f))); };
  const REP = new Map();
  /** Textura que se repete, feita uma vez por chave. */
  function repete(ch, faz) { const P = F(); let q = REP.get(ch); if (!q) { q = "cr" + ++nT; const c = faz(); if (!c) return ""; P.tex[q] = MOTOR.textura(c, { mip: 1, rep: 1 }); REP.set(ch, q); if (REP.size > 90) { const k = REP.keys().next().value; MOTOR.gl.deleteTexture(P.tex[REP.get(k)].t); delete P.tex[REP.get(k)]; REP.delete(k); } } return q; }
  /** Imagem de parede (e de fundo) guardada para recolorir. */
  const AVU = {}, avulsa = (u) => { let q = AVU[u]; if (!q) { q = AVU[u] = { i: new Image(), ok: 0 }; q.p = new Promise((fim) => { q.i.onload = () => { q.ok = 1; versao++; fim(); for (const f of aviso) f(); }; q.i.onerror = fim; }); q.i.src = u; } return q.ok ? q.i : null; };
  /** Parede na cor do autor: só a tinta muda; tijolo aparente, mancha e trinca ficam. */
  function paredeTex(tipo, cor) {
    const im = avulsa("noir/pecas/paredes/" + tipo + ".png"); if (!im) return "p_" + tipo;
    return repete("p" + tipo + cor, () => { const [t, g] = folha(im.width, im.height); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, t.width, t.height), a = d.data, C = hex(cor); let m = 0; for (let i = 0; i < a.length; i += 4) m += lum(a[i], a[i + 1], a[i + 2]); m /= a.length / 4; const cz = lum(...C), Lc = Math.max(30, cz);
      for (let i = 0; i < a.length; i += 4) { const M = Math.max(a[i], a[i + 1], a[i + 2]), s = M ? (M - Math.min(a[i], a[i + 1], a[i + 2])) / M : 0, k = tipo === "tijolo" || tipo === "madeira" ? .6 : cl((.34 - s) / .14, 0, 1), l = lum(a[i], a[i + 1], a[i + 2]) / m * (.35 + .65 * Math.min(1, Lc / 150)); for (let q = 0; q < 3; q++) a[i + q] = Math.round((a[i + q] * (1 - k) + Math.min(255, (cz + (C[q] - cz) * .62) * l * .9) * k) / 6) * 6; } g.putImageData(d, 0, 0); return t; });
  }
  /** Chão: os que o jogo novo já tem, na cor deles; qualquer outro tipo ou cor é desenhado de cima, em textura que se repete. */
  const CHAO = { concrete: "t_cimento", tile: "t_ladrilho", asphalt: "t_asfalto", rua: "t_asfalto", wave: "t_orla", lp_cobble: "t_paralelo", dirt: "t_terra", cp_sand: "t_areia", cz_calcada: "t_calcada" }, MOLHA = { fora: [.42, 3, .6, .9], dentro: [.72, 5, .5, .3] }, PASSO = { tile: [16, 112], porcelanato: [44, 88], checker: [36, 108], hidraulico: [22, 110], ceramica: [40, 80], wood: [90, 108], taco: [48, 96], metal: [64, 64], lp_cobble: [13, 108], cr_pedra: [128, 105], court: [360, 80], wave: [66, 105] };
  function chaoTex(ch) {
    if (ch.tt && CHAO[ch.tipo]) return CHAO[ch.tipo]; const D = MAPA.chaoDe(ch.tipo); if (CHAO[ch.tipo] && (ch.cor === D[2] && ch.cor2 === D[3])) return CHAO[ch.tipo];
    return repete("c" + ch.tipo + ch.cor + ch.cor2 + (ch.z || ""), () => { const [px, h] = PASSO[ch.tipo] || [128, 104], w = px * Math.max(1, Math.round(192 / px)), [c, x] = folha(w, h), d = x.createImageData(w, h), f = MAPA.texChao(Object.assign({}, ch, { z: void 0 })); for (let y = 0; y < h; y++) for (let a = 0; a < w; a++) { const p = f(a, y, 0), m = lum(...p), s = suave(a / 24, y / 13), k = (s > .66 ? .8 : s > .5 ? .9 : 1) * .82, i = (y * w + a) * 4; for (let q = 0; q < 3; q++) d.data[i + q] = cl(Math.round((m + (p[q] - m) * .66) * k * [1.03, 1, .95][q] * 34) / 34, 0, 1) * 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; });
  }

  // ==================== do mapa do autor para as salas do motor ====================
  const FRENTE = { bush: "arbusto", grassTall: "capim", hydrant: "hidrante", cone: "cone", crates: "engradados", chair: "cadeira", bike: "bicicleta", pole: "poste", speaker: "caixas-som", tires: "pneus", barrier: "cavalete-policia", plant: "vaso" };
  const VAO_DE = { rombo: "buraco", porta: "porta", door: "porta", tapume: "porta", portao: "ferro", ferro: "ferro", shutter: "aco", aco: "aco" }, CORRE = { aberta: "aberta", beco: "varal", varal: "varal", sucata: "sucata", escadaria: "escada", mato: "mato" };
  /** Que saída desenhar para o item o do cômodo s: [vão, tipo de beco]. Beco só existe no nível da rua; no resto vira porta, portão, porta de aço ou buraco. */
  function vaoDe(s, o) {
    const rua = s.fora && (o.y == null || Math.abs(o.y - G) < 3), t = o.t; if (t === "alley") return rua ? ["beco", "varal"] : ["buraco"]; if (rua && CORRE[t]) return ["beco", CORRE[t]];
    if (rua && t === "hole") { const c = s.itens.find((q) => q.k === "obj" && /^(beco|escadaria)$/.test(q.t) && Math.abs(q.x - o.x) < 40); return ["beco", c && c.t === "escadaria" ? "escada" : /^(nada|grade)$/.test((s.parede || {}).tipo) ? "mato" : ["varal", "sucata"][Math.round(o.x / 40) % 2]]; } return [VAO_DE[t] || "buraco"];
  }
  const saidasDe = (s) => s.itens.filter((o) => o.k === "saida" || o.k === "teto" && o.t === "alley");
  function vao(m, b) { const r = m.rooms[b.room], s = r && m.criador.salas[b.room]; if (!s) return "buraco"; let v = null, d = 9; for (const o of saidasDe(s)) { const q = Math.abs(o.x - (b.x - r.x0)) + (Math.abs((o.y == null ? G : o.y) - b.y) > 60 ? 5 : 0); if (q < d) { d = q; v = o; } } return v ? vaoDe(s, v)[0] : "buraco"; }
  const DEFS = new WeakMap();
  function def(m) {
    let d = DEFS.get(m); if (d && d.v === versao) return d; const j = m.criador, A = m.assentadas || j.salas;
    d = { v: versao, salas: j.salas.map((s, i) => { const e = conteudo(A[i]), alt = s.alt ? s.alt * K : 0; return { nome: s.nome, emb: s.emb || void 0, fora: !!s.fora, w: s.w * K, alt: s.fora ? 0 : Math.max(alt || 184, e.andar ? e.andar + 122 : 0, alt ? 0 : Math.min(330, e.topo + 14)), topo: e.topo, itens: [], cena: () => sala(m, i) }; }), portas: j.portas.map((p) => [p.tipo]) };
    DEFS.set(m, d); return d;
  }
  /** Até onde vai o que está dentro do cômodo, em unidades do motor: diz o pé-direito e quanto a câmera precisa abrir. */
  function conteudo(s) { let topo = 0, andar = 0; for (const o of s.itens) { if (o.k === "piso") andar = Math.max(andar, (G - o.y) * K); if (o.k !== "obj" || O[o.t].zona) continue; const D = O[o.t], f = D.linha ? null : MAPA.figObj(o), y = f ? MAPA.topoObj(o, f) : Math.min(o.y, o.y + o.dy); topo = Math.max(topo, (G - y) * K); } return { topo, andar }; }
  /** Altura de tela que o cômodo pede: o normal do jogo, abrindo um pouco para peça ou andar alto. */
  const mh = (m, i, base) => { const s = def(m).salas[i]; return s ? cl(Math.max(base, (s.fora ? s.topo : s.alt) / 1.72), base, 168) : base; };

  let PX = null; // pincel da vez
  /** O ar do cômodo: abertura da câmera, escuro e neblina que o autor escolheu. */
  function ar(m, i, base) { const s = m.criador.salas[i], a = Object.assign({}, base, { mh: mh(m, i, base.mh) }); if (!s) return a; if (s.esc != null) a.exp = base.exp * cl(1.35 - s.esc / 100 * .75, .55, 1.35); const n = s.nev || m.criador.neblina || 0; if (n) a.k = base.k * (1 + n * .8); return a; }
  const cor3 = (c) => hex(c).map((v) => Math.pow(v / 255, 1.5));
  function corta(x0, x1, vaos) { const L = []; let a = x0; for (const [p, q] of vaos.sort((u, v) => u[0] - v[0])) { if (p > a) L.push([a, Math.min(p, x1)]); a = Math.max(a, q); } if (a < x1) L.push([a, x1]); return L.filter(([p, q]) => q - p > 1); }

  function sala(m, i) {
    const P = PX = F(), j = m.criador, s = j.salas[i], q = (m.assentadas || j.salas)[i], r = m.rooms[i], W = P.W, ZF = P.ZF, d = def(m).salas[i], t = P.t; if (m._acT !== t) { m._acT = t; uso++; if (MAPA.VIDA.acende) MAPA.VIDA.acende(m); }
    const n0 = P.S.length, l0 = P.L.length, saidas = saidasDe(q).map((o) => [o, ...vaoDe(s, o)]), vaos = saidas.filter((v) => v[1] === "beco").map(([o, , t]) => [o.x * K - P.VAO / 2, o.x * K + P.VAO / 2, t]);
    const e0 = i ? 0 : -900;
    if (s.fora) rua(P, s, e0, W, vaos, r); else dentro(P, s, W);
    for (const [o, v] of saidas) if (v !== "beco" && !m.barricades.some((b) => b.room === i && Math.abs(b.x - r.x0 - o.x) < 3)) { const T = P.tex["vao_" + v]; if (T && P.ve(P.X + o.x * K - T.w / 2, T.w, ZF)) P.L.push(P.plano(T, P.X + o.x * K - T.w / 2, (G - (o.y == null ? G : o.y)) * K, ZF + 3, {})); }
    const mz = !m.tela && m.vida ? MAPA.VIDA.est() : null, off = mz && mz.off[i], mov = new Map((m.moveis || []).map((v, n) => [v.o, n]));
    const lugar = m.cria && m.cria[i];
    let z = 0; for (const o of MAPA.ordem(q.itens)) { z++;
      if (o.k === "obj") objeto(P, o, z, { s: q, m, i, off, sobe: lugar && lugar.get(o) ? MAPA.altura0(lugar.get(o)) * K : 0, e: mov.has(o) && mz ? mz.P[mov.get(o)] : null, r });
      else if (o.inv) continue;
      else if (o.k === "piso") piso(P, o, q, W);
      else if (o.k === "plat") plataforma(P, o, q);
      else if (o.k === "luz") lampada(P, o, s, off, d.alt);
      else if (o.k === "chave") chave(P, o, m, i);
      else if (o.k === "frente") frente(P, o); }
    for (const e of MAPA.escadas(q)) if (!e.o.inv) escada(P, e);
    luzes(P, m, r, i, d, s);
    if (s.tom || s.esc != null) { const c = s.tom ? cor3(s.tom).map((v) => .55 + v * .6) : [1, 1, 1], k = s.esc == null ? 1 : cl(1.5 - s.esc / 100 * 1.15, .3, 1.5); for (let a = l0; a < P.L.length; a++) { const o = P.L[a], b = o.cor || [1, 1, 1, 0]; if (b[3] < .1) o.cor = [b[0] * c[0] * k, b[1] * c[1] * k, b[2] * c[2] * k, b[3]]; } }
    void n0; void t;
  }
  // ---------- casco: rua e cômodo ----------
  const FILA = ["casa-pintada", "casa-reboco", "casa-varanda", "casa-laje", "comercio-fechado", "casa-bloco", "casa-puxadinho", "barbearia"];
  /** Fundo da rua: os três planos que o autor escolheu, com a mesma arte e a mesma distância do jogo. */
  const FUNDO_DE = { favela: ["morros", "morro", "casas"], praca: ["skyline", "centro", "arvores"], cidade: ["skyline", "centro", "sobrados"], quintal: ["nada", "morro", "bananal"], quadra: ["morros", "morro", "casas"], baile: ["favelona", "morro", "baile"], mata: ["agulhas", "mata", "arvores"], baia: ["pao", "orla", "palmeiras"], predios: ["skyline", "predios", "arvores"], lapa: ["skyline", "arcos", "sobrados"], arcos: ["skyline", "arcos", "arvores"] };
  const PLANO = [["longe", -1430, 2.6, -330, [.4, .5, .62, .01]], ["meio", -900, 2, -230, null], ["perto", -620, 1.5, -190, null]], EST_F = { b: [.8, .84, .8], c: [1.15, .78, .6], d: [.8, 1.1, .7] };
  const fundoDe = (s) => { if (s.fd) return s.fd; const q = FUNDO_DE[s.fundo] || FUNDO_DE.favela; return { longe: q[0], meio: q[1], perto: q[2] }; };
  /** Céu escolhido pelo autor, no traço do jogo novo: quatro faixas de cor e nuvem quebrada em pontos. Devolve o nome da textura ("" = o do jogo). */
  function ceu(m) {
    const c = m.criador.ceu, per = m.criador.periodo, P = F(); if (!c || !P || !FUNDO.CORES_CEU[c]) return ""; const k = "cz_" + c + per; if (P.tex["ceu_" + k]) return k;
    const g = (FUNDO.CORES_CEU[c][per] || FUNDO.CORES_CEU[c].noite).map((v) => { const q = hex(v), l = lum(...q); return q.map((a) => Math.round((l + (a - l) * .72) * .84)); }), cl2 = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), clara = per === "noite" ? [120, 124, 150] : [250, 236, 214], cheio = /nublado|queimada|contaminado/.test(c);
    P.ceu(k, { g, n: [cl2(g[3], clara, cheio ? .12 : .34), cl2(g[2], clara, .1), cl2(g[1], [20, 20, 30], .25)], s: c === "eclipse" ? [8, 6, 12] : cl2(g[3], [255, 246, 220], .75), x: { poente: 660, amanhecer: 240, eclipse: 560 }[c] || 420, y: { poente: 196, amanhecer: 200, eclipse: 110 }[c] || 70, r: c === "eclipse" ? 24 : cheio || per === "noite" && !/poente|amanhecer/.test(c) ? 0 : 17 }); return k;
  }
  /** Peças soltas do fundo (prédio, igreja, balão): cada uma no plano que o autor escolheu, do tamanho em que aparece na tela com a câmera no meio do cômodo. */
  const SOLTOF = new Map();
  function soltasDoFundo(P, s, W, f) {
    for (const i of f.itens || []) { const D = FUNDO.I[i.t]; if (!D) continue; const z = [-1420, -890, -610][i.n], e = (1100 - z) / 1100, k = i.k || 1, w = Math.ceil(D.w * k) + 20, h = Math.ceil(D.h * k) + 10, ch = [i.t, k, i.s, i.n, i.vira ? 1 : 0, F_per()].join("|"); let nm = SOLTOF.get(ch);
      if (!nm || !P.tex[nm]) { const [c, x] = folha(w, h); try { FUNDO.desenhaPeca(x, i, F_per(), w / 2, h - 4); } catch (er) { console.warn("fundo", i.t, er); } nm = "fs" + ++nT; P.tex[nm] = MOTOR.textura(gasto({ c, w, h })); SOLTOF.set(ch, nm); if (SOLTOF.size > 80) { const k0 = SOLTOF.keys().next().value; MOTOR.gl.deleteTexture(P.tex[SOLTOF.get(k0)].t); delete P.tex[SOLTOF.get(k0)]; SOLTOF.delete(k0); } }
      const X = P.X + W / 2 + i.x * K * e, Y = 190 + ((G - i.y - 4) * K - 190) * e, lw = w * K * e, lh = h * K * e; if (P.ve(X - lw / 2, lw, z)) P.L.push(P.plano(P.tex[nm], X - lw / 2, Y, z, { w: lw, h: lh, p: { cor: i.n === 0 ? [.5, .56, .66, .012] : [.62, .66, .72, .012] } })); }
  }
  const F_per = () => PONTE.F.estado.per || "noite";
  function fundos(P, s) {
    const f = fundoDe(s), nev = f.nevoa == null ? 30 : f.nevoa;
    PLANO.forEach(([k, z, e, y, cor], n) => { const v = f[k]; if (!v || v === "nada") return; const nm = "f_" + k + "_" + v; if (!P.tex[nm]) { const im = avulsa("noir/pecas/fundos/" + k + "_" + v + "-dia.png"); if (!im) return; P.tex[nm] = MOTOR.textura(im); } let c = (cor || (n === 1 ? P.LONGE : P.NOITE)).slice(); const kn = 1 + (nev - 30) / 100 * [.9, .6, .2][n]; c = [c[0] * kn, c[1] * kn, c[2] * kn, Math.max(0, c[3] + (nev - 30) / 100 * .02)]; if (f.cor) { const q = cor3(f.cor), g = (f.forca || 25) / 100; for (let a = 0; a < 3; a++) c[a] = c[a] * (1 - g) + c[a] * q[a] * 2.2 * g; } const E = EST_F[f.est]; if (E) for (let a = 0; a < 3; a++) c[a] *= E[a]; P.faixa(k + "_" + v, z, e, y + (f.dy ? f.dy[n] * K : 0), c); });
    soltasDoFundo(P, s, P.W, f);
    if (f.est === "c") P.luz(P.W / 2, 90, -500, 900, [1, .4, .12], 2.4 * P.tre(7, .2), { limpo: 1 });
  }
  /** Água no chão: a do autor (0 seco, 100 alagado) ou a do tipo de piso. */
  const molha = (s, base) => { const a = s.chao.agua; return a == null ? base : [.95 - .62 * a / 100, base[1], a > 10 ? Math.min(.5, base[2]) : base[2], Math.min(1, a / 100 * 1.15)]; };
  const corChao = (s, base) => { if (!s.chao.tt) return base; const q = hex(s.chao.cor); return [q[0] / 255, q[1] / 255, q[2] / 255, 0]; };
  function rua(P, s, a, W, vaos, r) {
    const ZF = P.ZF, X = P.X, p = s.parede || {}; fundos(P, s); const ch = s.chao, T = ch.tipo, tx = chaoTex(ch), arq = P.L;
    if (T === "cz_calcada") { P.calcada(a, W); P.chao("t_cimento", a, W, -300, ZF - 132, 0, [.36, 6.3, .5, 1], [.62, .62, .64, 0]); }
    else { P.chao(tx, a, W, -300, 420, 0, molha(s, /^(dirt|cp_sand|grama|cr_trilha)$/.test(T) ? [.72, 4, .85, .5] : MOLHA.fora), corChao(s, [.86, .86, .88, 0])); if (T === "rua") for (let q = Math.ceil((X + a) / 170) * 170; q < X + W - 78; q += 170) if (P.ve(q, 78, 60)) P.chao("t_cimento", q - X, q - X + 78, 58, 64, .4, [.3, 4, .7, .3], [1.5, 1.2, .5, .004]); if (T === "court") { P.chao("t_cimento", a, W, -30, -26, .4, [.3, 4, .7, .2], [1.5, 1.5, 1.5, .004]); P.chao("t_cimento", a, W, 150, 154, .4, [.3, 4, .7, .2], [1.5, 1.5, 1.5, .004]); } }
    const L = corta(a, W, vaos.map((v) => [v[0], v[1]])), cor = p.cor || "#b8b0a0";
    if (p.z) p.tipo = p.tipo || "casas";
    if (p.tipo === "muro") for (const [u, v] of L) { P.parede(paredeTex("muro", cor), u, v, 0, 128, ZF, [.92, .92, .92, 0]); P.bloco("p_cimento", u, v, 128, 133, ZF - 6, ZF + 3, [.6, .58, .56, 0]); }
    else if (p.tipo === "tijolo") for (const [u, v] of L) { P.parede("p_tijolo", u, v, 0, 148, ZF, [.86, .82, .8, 0]); P.bloco("p_cimento", u, v, 148, 153, ZF - 6, ZF + 3, [.6, .58, .56, 0]); }
    else if (p.tipo === "grade") { const q = P.tex.alambrado, w = q.w - 2; for (const [u, v] of L) for (let x = u; x < v; x += w) if (P.ve(X + x, w, ZF)) P.L.push({ tex: q, o: [X + x, 0, ZF], u: [Math.min(w, v - x), 0, 0], w: [0, q.h, 0], uv: [0, 0, Math.min(w, v - x) / q.w, 1], cor: [.9, .9, .94, 0], rug: .8 }); }
    else if (p.tipo === "casas") for (const [u, v] of L) { let x = u, k = Math.abs(Math.round((r.x0 + u) / 40)); while (x < v) { let n = FILA[k++ % FILA.length], w = P.larg(n) - 4; if (x + w > v + 20) { n = FILA.find((q) => x + P.larg(q) - 4 <= v + 8); if (!n) { P.parede("p_reboco", x, v, 0, 150, ZF, [.6, .56, .52, 0]); break; } w = P.larg(n) - 4; } P.fachada(n, x - 2); x += w; } }
    for (const [u, , t] of vaos) if (t !== "aberta") P.beco(u, { tipo: t, corrimao: t === "escada" ? 1 : 0 });
    if (!arq.length) return; const claro = m_luar(s); if (claro) { P.ceuFrio(); P.luz(P.W * .5, 420, -200, 760, P.LUA, 2 * claro, { limpo: 1 }); }
  }
  const tipoDe = (p) => p && /^(reboco|tijolo|azulejo|madeira|cimento|listras)$/.test(p.tipo) ? p.tipo : "reboco";
  const m_luar = (s) => s.esc == null ? 1 : cl(1.4 - s.esc / 90, 0, 1.4);
  function dentro(P, s, W) {
    const ZF = P.ZF, ALT = P.ALT, p = s.parede || {}, X = P.X, tex = P.tex, md = [.45, .4, .38, 0], tipo = tipoDe(p), cor = p.cor || "#a8824a", ch = chaoTex(s.chao);
    const tt = (c) => { const q = hex(c); return [q[0] / 255, q[1] / 255, q[2] / 255, 0]; }; // tt = a cor só tinge a textura do jogo, como na campanha
    if (p.tt) P.parede("p_" + tipo, 0, W, 0, ALT, ZF, tt(cor)); else P.parede(paredeTex(tipo, cor), 0, W, 0, ALT, ZF, [.92, .9, .88, 0]); if (p.rodape) { const h = Math.min(ALT - 30, p.rodape * K); if (p.tt) P.parede("p_azulejo", 0, W, 0, h, ZF + 1, tt(p.r2 || "#ffffff")); else P.parede(paredeTex("azulejo", p.r2 || "#6d9cc7"), 0, W, 0, h, ZF + 1, [.9, .9, .9, 0]); P.parede("p_madeira", 0, W, h, h + 4, ZF + 2, md); }
    P.chao(ch, 0, W, ZF, 330, 0, molha(s, /^(wood|taco|carpete)$/.test(s.chao.tipo) ? [.86, 5, .6, .15] : MOLHA.dentro), corChao(s, [.88, .86, .84, 0]));
    P.L.push({ tex: tex.t_cimento, o: [X, ALT, ZF], u: [W, 0, 0], w: [0, 0, 260], n: [0, -1, 0], uv: [0, 0, W / 256, 1], cheio: 1, cor: [.4, .33, .3, 0] }); P.parede("t_cimento", 0, W, ALT, ALT + 320, 60, [.13, .12, .13, 0]);
    if (s.forro !== "liso") for (let x = 90; x < W - 20; x += 210) P.bloco("p_madeira", x, x + 11, ALT - 12, ALT, ZF, 60, [.42, .36, .33, 0]); P.parede("p_madeira", 0, W, 0, 5, ZF + 3, [.35, .3, .28, 0]);
    const k = m_luar(s); if (k) P.luz(W / 2, ALT - 20, 40, Math.max(420, W * .5), [.55, .5, .55], .5 * k, { limpo: 1 });
  }

  // ---------- peças ----------
  const PLANA = /^(arbusto|capim|vaso|samambaia|mamona|bananeira.*|arvore.*|trepadeira|cadeira.*|bicicleta.*|moto.*|varal.*|grade.*|alambrado|tapete)$|folha|arvore|bananeira/;
  /** Distância da peça até a câmera: parede e prédio no fundo, móvel encostado, o que o autor puxou para a frente vem andando pelo piso. */
  function fundura(P, o, n, D) {
    if (o.zz) return o.zz; const ZF = P.ZF, k = (n % 60) * .05; if (o.pf > 3) return zDe(o.pf); if (o.pf || o.cam === 2) return 20; if (o.cam) return -34 + k; if (o.z <= -1000) return D.tras ? ZF - 1 : ZF + 1 + k * .2; if (D.tras || D.zona) return ZF + k * .3; if (D.parede) return ZF + 4 + k; if (D.atras) return ZF + 6 + k; return o.y < G - 4 && !D.linha ? -56 + k : -52 + k;
  }
  /** A peça da frente está tapando alguém? Compara no plano de quem anda, que fica mais longe da câmera do que ela. */
  function cobre(x, px, W, y, H, z) {
    if (x.m.tela || S.mode !== "play" || H < 34) return false; const cx = (S.camX + VW / 2) * K, k = (1100 - 12) / (1100 - z), a = cx + (px - cx) * k - 6, b = cx + (px + W - cx) * k + 6;
    const tapa = (p) => p && !p.dead && p.x * K > a && p.x * K < b && (G - p.y) * K < y + H - 9 && (G - p.y) * K + 86 > y; return tapa(S.player) || (S.bots || []).some(tapa) || S.zs.some((q) => q.state === "in" && tapa(q));
  }
  /** A mesma arte furada em xadrez: dá para ver quem está atrás sem a peça sumir (o motor não mistura transparência). */
  const VAZ = new Map();
  function vazada(q, f, nome) {
    let v = VAZ.get(nome); if (v) return v; const im = f.hd || f.c, [c, g] = folha(im.width, im.height), d = (g.drawImage(im, 0, 0), g.getImageData(0, 0, im.width, im.height)), a = d.data, w = im.width;
    for (let i = 3; i < a.length; i += 4) { const X = (i >> 2) % w, Y = (i >> 2) / w | 0, ponta = X < 1 || X > w - 2 || !a[i - 4] || !a[i + 4]; if (!ponta && (X >> 1) + (Y >> 1) & 1) a[i] = 0; } g.putImageData(d, 0, 0);
    v = MOTOR.textura(c); if (VAZ.size > 40) { const k = VAZ.keys().next().value; MOTOR.gl.deleteTexture(VAZ.get(k).t); VAZ.delete(k); } VAZ.set(nome, v); return v;
  }
  function objeto(P, o, n, x) {
    const D = O[o.t]; if (D.marca) return; if (/^(beco|escadaria)$/.test(o.t) && x.s.fora && x.s.itens.some((q) => (q.k === "saida" || q.k === "teto") && Math.abs(q.x - o.x) < 40)) return; if (x.e && !x.e.vivo) return; if (D.linha) return linha(P, o, x, D); if (D.pz) return poeObra(P, o, D, x.sobe); if (D.vivo && !D.arte) return vivo(P, o, n, x, D);
    const f = MAPA.figObj(o), W = f.hd ? f.hd.width : f.w * K, H = f.hd ? f.hd.height : f.h * K, ex = x.e ? x.e.x - x.r.x0 : o.x, ey = x.e && x.e.y != null ? x.e.y - (o.y + MAPA.pe(o)) : 0, px = ex * K - W / 2, topo = D.parede ? o.y : o.y + f.oy, y = (G - topo - ey) * K - H + x.sobe, z = fundura(P, o, n, D), X = P.X; if (!P.ve(X + px, W, z)) return;
    let c = o.tm ? [o.tm / 100, o.tm / 100, o.tm / 100, 0] : D.parede || D.tras ? [.95, .95, .97, 0] : null; const nome = nomeTex(f), q = P.tex[nome]; if (!q) return;
    if (D.soChao) { const h = Math.min(120, H * 1.6), z0 = o.zz || -46; P.L.push({ tex: q, o: [X + px, y < 3 ? .6 : y + .6, z0], u: [W, 0, 0], w: [0, 0, h], n: [0, 1, 0], uv: o.vira ? [1, 1, 0, 0] : [0, 1, 1, 0], cor: c || [.95, .95, .95, 0], rug: .85 }); return; }
    const apaga = x.off && D.luz; if (apaga) c = [.5, .5, .55, 0]; const vol = !D.parede && !D.tras && !D.atras && !D.zona && W < 300 && !PLANA.test(o.t.replace("nz-", "")) && f.hd;
    if (o.fio && D.parede) fios(P, o, f, x.s, z);
    if (o.pf > 3 && cobre(x, X + px, W, y, H, z)) { const v = vazada(q, f, nome); P.L.push(P.plano(v, X + px, y, z, { w: W, h: H, vira: o.vira, p: c ? { cor: c } : {} })); return; }
    if (o.t === "nz-poste-luz-noir" || D.tras && P.PORTA_DE[nome] && !o.vira && Math.abs(y) < 2 && (!o.zz || Math.abs(o.zz - P.ZF) < 1) && !o.tm) { if (D.tras) { P.fachada(nome, px); const p = P.PORTA_DE[nome]; for (const v of PONTE.F.VAOS.values()) if (v.casa === nome && Math.abs(v.x - X - px - p[0] - p[1] / 2) < 2) v.fecha = o.fecha || 0; return; } }
    if (Math.abs(W - q.w) > 1 || Math.abs(H - q.h) > 1) { P.L.push(P.plano(q, X + px, y, z, { w: W, h: H, vira: o.vira, p: c ? { cor: c } : {} })); return; }
    if (vol && y + H > 6) P.caixa(nome, px, z, cl(W * .3, 8, 26), { y, vira: o.vira ? 1 : 0, cor: c || void 0 }); else P.p(nome, px, z, { y, vira: o.vira ? 1 : 0, cor: c || void 0, off: apaga ? 1 : 0 });
    if (o.pf > 3 || y < 1 && !D.parede && !D.tras) return;
  }
  const palito = (P, x0, y0, x1, y1, z, g, cor) => P.L.push({ tex: P.tex.t_cimento, o: [P.X + x0, y0, z], u: [x1 - x0, y1 - y0, 0], w: [0, g, 0], uv: [0, .1, .02, .13], cheio: 1, cor });
  function fios(P, o, f, s, z) { const D = O[o.t], w = D.linha ? o.w : f.w, n = MAPA.fios(o, w), cor = { corrente: [.5, .5, .54, 0], corda: [.55, .42, .28, 0], cano: [.4, .42, .46, 0] }[o.fio] || [.1, .1, .11, 0], g = o.fio === "cano" ? 3 : 1.3; for (const t of n < 2 ? [.5] : D.linha ? [0, 1] : [.14, .86]) { const x = (o.x - w / 2 + w * t) * K, y = (G - (D.linha ? o.y + MAPA.altura(o, t) : o.y)) * K, teto = s.fora ? y + 90 : P.ALT; if (teto > y) P.L.push({ tex: P.tex.t_cimento, o: [P.X + x - g / 2, y - 2, z], u: [g, 0, 0], w: [0, teto - y + 2, 0], uv: [0, .1, .02, .3], cheio: 1, cor }); } }
  /** Fio, varal, bandeirinha, LED e cano: feitos pedaço por pedaço, na barriga que o autor deu. */
  function linha(P, o, x, D) {
    const w = o.w, n = cl(Math.round(w / 14), 2, 260), z = o.pf ? 20 : o.zz || (o.cam ? -30 : -58), C = (t) => [(o.x - w / 2 + w * t) * K, (G - o.y - MAPA.altura(o, t)) * K], t = P.t, luz = D.brilho && !x.off && o.est !== "b", V = MAPA.VIDA, tn = /cano/.test(o.t), led = /^led/.test(o.t), cor = o.cor || o.c1 ? cor3(o.cor || o.c1) : null, fc = o.anim && luz ? (u) => V.forca(o.anim, o.vel, t, u * w / 180) : () => 1;
    if (o.fio) fios(P, o, { w, h: 4 }, x.s, z); const g = tn ? 7 : led ? 4 : 1.4;
    for (let i = 0; i < n; i++) { const a = C(i / n), b = C((i + 1) / n); if (!P.ve(P.X + a[0], b[0] - a[0], z)) continue; const f = led && luz ? fc(i / n) : 0, q = o.anim === "cores" && luz ? cor3(V.corDaVez(o.cor, o.cor2, V.passo(o.vel, t))) : cor || [1, .8, .5]; palito(P, a[0], a[1], b[0] + .4, b[1], z, g, led ? [q[0] * (.3 + f), q[1] * (.3 + f), q[2] * (.3 + f), luz ? .9 * f : 0] : tn ? [...(cor || [.42, .42, .44]), 0] : [.1, .1, .11, 0]);
      if (/fios|fiacao/.test(o.t)) for (const k of [5, 11]) palito(P, a[0], a[1] - k - Math.sin(i / n * Math.PI) * k, b[0], b[1] - k - Math.sin((i + 1) / n * Math.PI) * k, z - 1, 1.2, [.09, .09, .1, 0]);
      if (/^luzinhas/.test(o.t) && i % 2 === 0) { const f2 = luz ? fc(i / n) : 0, c = i % 4 && o.cor2 ? cor3(o.cor2) : o.anim === "cores" ? q : cor || [1, .8, .45]; P.L.push(P.plano(P.tex.bulbo, P.X + a[0] - 2.5, a[1] - 7, z + .5, { p: { cor: luz ? [c[0], c[1], c[2], .95 * f2] : [.3, .3, .3, 0] } })); }
      if (/^varal$/.test(o.t) && i % 2 === 1) { const r = P.tex["roupa" + (i * 7 + (o.s || 0)) % 3], b2 = Math.sin(t * 1.1 + i) * .8, c = cor ? cor.map((v) => .5 + v * .6) : [.95, .95, 1]; P.L.push(P.plano(r, P.X + a[0] - r.w / 2 + b2, a[1] - r.h + 2, z + .5, { p: { cor: [...c, 0] } })); }
      if (/^bandeirinhas/.test(o.t)) { const c = [[.7, .2, .25], [.75, .6, .2], [.2, .45, .5], [.3, .5, .28]][i % 4]; palito(P, a[0] + 3, a[1] - 11 + Math.sin(t * 1.3 + i) * .8, a[0] + 12, a[1] - 11 + Math.sin(t * 1.3 + i) * .8, z + .4, 11, [...c, .01]); } }
  }
  /** Peça que se mexe (fogo, fumaça, goteira, holofote...): fogo é o do jogo novo; o resto é o desenho dela, refeito umas dez vezes por segundo. */
  const VIVOS = new WeakMap();
  function vivo(P, o, n, x, D) {
    const z = fundura(P, o, n, D), X = P.X; if (MAPA.FOGO(o.t)) { const px = o.x * K, y = (G - o.y) * K, k = (o.eh || 1000) / 1000, w = /tambor/.test(o.t) ? 0 : (o.w || 24) * K, m = Math.max(1, Math.round(w / 13)); if (/tambor/.test(o.t)) { P.p("latao-fogo", px - P.larg("latao-fogo") / 2, z, { y }); if (P.ve(X + px - 20, 40, z)) P.fogo(P.L, X + px, y + 45, z + 1, 1.2 * k); } else { if (/fogueira/.test(o.t)) P.p("m_entulho" in P.tex ? "tijolos" : "pneus", px - 30, z - 2, { y, cor: [.5, .45, .42, 0] }); for (let i = 0; i < m; i++) if (P.ve(X + px - w / 2, w + 30, z)) P.fogo(P.L, X + px + (i + .5 - m / 2) * 13, y, z + i % 3, (.8 + (i * 7 % 5) * .1) * k); } return; }
    let q = VIVOS.get(o); const f = MAPA.figObj(o), B = 40, w = Math.max(f.w, o.w || D.lg || 30) + B * 2, h = f.h + B * 2, px = o.x * K - w * K / 2, y = (G - MAPA.topoObj(o, f) - f.h - B) * K; if (!P.ve(X + px, w * K, z)) return; if (!q || q.c.width !== w || q.c.height !== h) { const [c, g] = folha(w, h); q = { c, g, t: -1 }; VIVOS.set(o, q); q.x = MOTOR.textura(c); }
    if (Math.abs(P.t - q.t) > .1) { q.t = P.t; q.g.clearRect(0, 0, w, h); try { MAPA.poeVivo(q.g, o, Math.round(w / 2 - f.w / 2), B, P.t + (o.s % 97) * .37, o.w || D.lg || 30); MOTOR.atualiza(q.x, q.c); } catch (e) {} }
    P.L.push(P.plano(q.x, X + px, y, z, { w: w * K, h: h * K, p: { cor: [.85, .85, .85, /laser|holofote|giroflex|luz|faisca|tv/.test(o.t) && !x.off ? .5 : 0] } }));
  }
  function frente(P, o) { const D = O[FRENTE[o.t]], y = (G - o.y) * K, z = 235, c = [.42, .42, .46, 0]; if (o.t === "wires") return; if (o.t === "rail") { for (let i = -3; i <= 3; i++) palito(P, o.x * K + i * 22, -84 + y, o.x * K + i * 22 + 4, -84 + y, z, 62, c); palito(P, o.x * K - 70, -24 + y, o.x * K + 72, -24 + y, z, 5, c); return; } if (!D) return; const f = MAPA.figNu({ t: D.id, w: D.w, h: D.h, s: 1 }), n = nomeTex(f), q = P.tex[n]; P.p(n, o.x * K - q.w / 2, z, { y: y - 78, cor: c }); }
  /** Interruptor, botão ou alavanca na parede. */
  function chave(P, o, m, i) { const q = (m.chaves || []).find((c) => c.sala === i && Math.abs(c.x - P.X / K - o.x) < 1), lig = q ? !q.apagada : 1, x = o.x * K, y = (G - o.y) * K, z = P.ZF + 5, t = "t_cimento"; P.bloco(t, x - 7, x + 7, y - 10, y + 10, z - 3, z, [.5, .5, .48, 0]); if (o.t === "alavanca") palito(P, x - 1.5, y, x + (lig ? 1.5 : 3), y + (lig ? 9 : -9), z + 2, 3, [.8, .25, .15, .02]); else P.parede(t, x - 3, x + 3, y - (o.t === "botao" ? 3 : 5), y + 4, z + 1, lig ? [.35, .9, .4, .5] : [.8, .2, .15, .4]); }

  // ---------- andares e escadas ----------
  const MAT = { laje: ["t_cimento", [.8, .78, .76]], madeira: ["p_madeira", [.95, .82, .7]], metal: ["p_cimento", [.52, .56, .62]], vidro: ["p_cimento", [.5, .66, .7]] };
  const matDe = (o) => { const M = MAT[o.t] || MAT.laje, c = o.cor && window.ANDAR && o.cor !== ANDAR.COR[o.t] ? cor3(o.cor).map((v) => .25 + v * 1.1) : M[1]; return [M[0], [...c, 0]]; };
  function corrimao(P, x0, x1, y0, y1, z, tipo) { if (!tipo) return; const f = tipo === "madeira", c = f ? [.62, .46, .33, 0] : [.5, .52, .56, 0], t = f ? "p_madeira" : "t_cimento", n = Math.max(1, Math.round(Math.abs(x1 - x0) / 34)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; P.bloco(t, x - 1.3, x + 1.3, y, y + 40, z - 2, z, c); } for (const h of [20, 40]) palito(P, x0, y0 + h, x1, y1 + h, z + .3, 3, c); }
  function piso(P, o, s) {
    const x0 = (o.x - o.w / 2) * K, x1 = (o.x + o.w / 2) * K, y = (G - o.y) * K, [n, c] = matDe(o), E = MAPA.escadas(s), X = P.X; if (!P.ve(X + x0, x1 - x0, 5)) return; P.bloco(n, x0, x1, y - 11, y, P.ZF, 5, c);
    if (o.t === "vidro") P.parede("t_cimento", x0, x1, y - 9, y - 2, 5.5, [.45, .7, .75, .06]); if (o.pilar) { const k = Math.max(1, Math.round((x1 - x0) / 170)); for (let i = 0; i <= k; i++) { const x = cl(x0 + (x1 - x0) * i / k - 4, x0 + 5, x1 - 14); P.bloco(n, x, x + 9, 0, y - 11, -16, -7, P.mix3(c, .85).concat(0)); } }
    if (o.grade) { const f = E.filter((e) => Math.abs(e.yt - o.y) < 4).map((e) => [Math.min(e.tx, e.tx - e.dir * 34) * K, Math.max(e.tx, e.tx - e.dir * 34) * K]); for (const [a, b] of corta(x0, x1, f)) corrimao(P, a + 3, b - 3, y, y, -84, o.grade); }
  }
  function escada(P, e) {
    const o = e.o, [n, c0] = matDe(o), x0 = e.fx * K, x1 = e.tx * K, y0 = (G - e.yb) * K, y1 = (G - e.yt) * K, N = e.deg, dx = x1 - x0, dy = y1 - y0, X = P.X, z0 = -60, z1 = -3, c = [c0[0] * 1.25, c0[1] * 1.2, c0[2] * 1.15, .006], fe = [.62, .62, .66, 0]; if (!P.ve(X + Math.min(x0, x1), Math.abs(dx), 0)) return;
    const viga = (z, h, g, k) => P.L.push({ tex: P.tex.t_cimento, o: [X + x0, y0 + h, z], u: [dx, dy, 0], w: [0, g, 0], n: [0, 0, 1], uv: [0, .1, 1, .14], cheio: 1, cor: k }); if (!o.cheia) viga(z0, -13, 12, P.mix3(fe, .6).concat(0));
    for (let i = 0; i < N; i++) { const a = x0 + dx * i / N, b = x0 + dx * (i + 1) / N, h = y0 + dy * (i + 1) / N; P.bloco(n, Math.min(a, b) - 1, Math.max(a, b) + 1, o.cheia ? y0 : h - 4, h, z0, z1, c); } if (!o.cheia) viga(z1 + 1, -13, 12, fe);
    if (o.grade) { corrimao(P, x0, x1, y0 + dy / N, y1, z0, o.grade); corrimao(P, x0, x1, y0 + dy / N, y1, z1 + 1, o.grade); }
  }
  function plataforma(P, o, s) {
    const x0 = (o.x - o.w / 2) * K, x1 = (o.x + o.w / 2) * K, y = (G - o.y) * K, pe = (G - (MAPA.peDaPlat(s, o) || G)) * K; if (!P.ve(P.X + x0, x1 - x0, 0)) return;
    if (o.t === "caixote") { const q = P.tex.engradados, n = "p_madeira"; void q; for (let a = pe; a < y - 1; a += 26) { const b = Math.min(y, a + 26), k = Math.max(1, Math.round((x1 - x0) / 35)); for (let i = 0; i < k; i++) { const u = x0 + (x1 - x0) * i / k, v = x0 + (x1 - x0) * (i + 1) / k; P.bloco(n, u + .6, v - .6, a, b - .5, -58, -8, [.78 - (i + a | 0) % 3 * .06, .64, .5, 0]); palito(P, u + 2, a + 2, v - 2, b - 5, -7.5, 3, [.5, .4, .3, 0]); } } return; }
    if (o.t === "andaime") { for (const x of [x0 + 3, x1 - 7]) for (const z of [-60, -10]) P.bloco("t_cimento", x, x + 4, pe, y - 5, z, z + 4, [.5, .54, .6, 0]); for (let a = pe; a < y - 40; a += 60) palito(P, x0 + 5, a, x1 - 5, Math.min(y - 6, a + 60), -6, 2.4, [.45, .48, .54, 0]); P.bloco("p_madeira", x0, x1, y - 6, y, -62, -4, [.8, .68, .55, 0]); return; }
    const M = o.t === "madeira"; P.bloco(M ? "p_madeira" : "t_cimento", x0, x1, y - (M ? 6 : 11), y, P.ZF, -4, M ? [.85, .7, .56, 0] : [.8, .78, .76, 0]); for (const x of [x0 + 8, x1 - 14]) P.bloco(M ? "p_madeira" : "t_cimento", x, x + 6, y - 34, y - 8, P.ZF, P.ZF + 26, [.45, .4, .38, 0]);
  }

  // ---------- luz ----------
  /** O corpo da luz (prato, calha, refletor). A claridade sai de luzes(). */
  function lampada(P, o, s, off, alt) {
    const x = o.x * K, y = (G - o.y) * K, t = o.t, L = P.L, X = P.X, g = off ? 0 : P.tre(X + x, .06), teto = s.fora ? y + 60 : Math.max(y + 8, alt), c = cor3(o.cor); if (o.so || /^(brilho|fogo|tv|estrobo)$/.test(t) || !P.ve(X + x - 40, 80, -30)) return;
    if (/^(lampada|pendente|lampiao)$/.test(t)) return P.pendente(x, y, -30, teto, g); if (t === "fluoro") return P.pendente(x, y, -30, teto, g, 1);
    if (t === "vela") { P.bloco("p_reboco", x - 2, x + 2, y - 8, y + 2, -40, -37, [1.2, 1.1, .9, .01]); L.push(P.plano(P.tex["fogo" + ((P.t * 11 | 0) % 6)], X + x - 4, y + 1, -36, { e: .4, p: { cor: [1, 1, 1, .6 * (off ? 0 : 1)], rug: 1 } })); return; }
    if (t === "janela") return P.L.push(P.plano(P.tex.janela, X + x - P.tex.janela.w / 2, y - P.tex.janela.h / 2, P.ZF + 3, { p: { cor: [c[0] * .8, c[1] * .8, c[2] * .9, off ? 0 : .12] } }));
    const ch = t === "chao", z = t === "arandela" ? P.ZF + 8 : -34; P.bloco("t_cimento", x - 8, x + 8, y - 6, y + 6, z - 8, z, [.2, .21, .23, 0]); P.parede("t_cimento", x - 5, x + 5, ch ? y + 4 : y - 7, ch ? y + 7 : y - 3, z + 1, [c[0], c[1], c[2], .9 * g]); if (!ch && t !== "arandela" && teto > y + 6) L.push({ tex: P.tex.t_cimento, o: [X + x - .8, y + 6, z - 3], u: [1.6, 0, 0], w: [0, teto - y - 6, 0], uv: [0, .1, .02, .3], cheio: 1, cor: [.14, .13, .13, 0] });
  }
  function luzes(P, m, r, i, d, s) {
    const t = P.t, pr = P.S, X0 = r.x0;
    // cômodo com lâmpada demais vira neblina: a claridade somada tem teto
    if (r._luz == null) { let q = 0; for (const l of m.lights) if (l.x >= r.x0 && l.x <= r.x1 && l.i > .02) q += l.i * l.r; q *= 1.75 / (r.x1 - r.x0); r._luz = q > 1.4 ? 1.4 / q : 1; }
    for (const l of m.lights) {
      if (l.x < r.x0 - 1 || l.x >= r.x1 + 1 || !(l.i > .02)) continue; const o = l.lz, D = o && MAPA.LUZES.TIPOS[o.t], x = (l.x - X0) * K, y = (G - l.y) * K; let c = cor3(l.c || "#ffd58a"), k = l.i, q = {}; const padrao = !l.c || /^#ffd58a$/i.test(l.c), quente = /^#ff[c-f]/i.test(l.c || "#ff"); if (padrao) c = [1, .55, .22]; else if (quente) c = [1, Math.min(.72, c[1]), Math.min(.45, c[2])];
      if (l.fl === "falha") k *= P.falha(l.x % 97); else if (l.fl) k *= P.tre(l.x, .06); let z = l.neon ? -30 : -18, rr = l.r * K * 1.75, f = 3.4;
      if (o) { const v = MAPA.LUZES.val, H = [0, .35, .6, 1, 1.7, 2.6][o.vel || 3], w = t * H; let a = v(o, "ang") || 0; if (o.t === "canhao" || o.t === "laser") a += Math.sin(w * 2) * 32; if (o.t === "giro") { const u = w % 1 < .5; c = cor3(u ? o.cor : o.cor2 || o.cor); a = 0; k *= .5 + .5 * Math.abs(Math.sin(w * 6.28)); } if (o.t === "globo") c = cor3((w * 2 | 0) % 2 ? o.cor : o.cor2 || o.cor); if (o.t === "estrobo") k *= w % 1 < .3 ? 1.6 : .08; if (o.t === "tv") k *= .7 + .3 * Math.sin(t * 5 + Math.sin(t * 13)); if (/^(fogo|vela|lampiao)$/.test(o.t)) k *= P.tre(l.x, .2);
        if (D.cone) { const ra = a * Math.PI / 180, ab = v(o, "ab") * Math.PI / 360; q = { dir: P.nrm([Math.sin(ra), -Math.cos(ra), o.t === "janela" ? .7 : .12]), cone: Math.cos(Math.min(1.45, ab * 1.15)), som: 1 }; rr *= 1.25; f = 4.4; if (o.fe === 0) q.limpo = 1; if (o.t === "janela") z = P.ZF + 10; } if (o.t === "arandela") z = P.ZF + 18; }
      else if (l.o && l.o.t === "nz-poste-luz-noir") { if (padrao) c = [1, .68, .34]; z = -30; rr = 300; f = 4; q = { dir: [0, -1, 0], cone: .72, som: 1 }; pr.push({ x: P.X + x, y: y - 6, z: -22, r: 70, c, i: 2 * k }); }
      else if (l.o && /^#ff[3-9]/i.test(l.c)) { c = [1, .42, .12]; z = -26; rr = Math.max(150, l.r * 2.3); f = 3.4; q = { som: 1 }; } // fogo clareia para todo lado
      else if (l.fl) { q = { dir: P.nrm([0, -1, .16]), cone: .5, som: 1 }; rr = l.r * 2.5; f = 3.3 / .95; pr.push({ x: P.X + x, y: y - 3, z: -22, r: rr * .36, c, i: 1.5 * k }); }
      if (r._luz < .55) q.limpo = 1; else if (r._luz < .9) q.meio = 1; if (!P.ve(P.X + x - rr, rr * 2, z)) continue; P.luz(x, y, z, cl(rr, 40, 620), c, f * k * r._luz, q);
    }
  }
  // ==================== para a tela do criador ====================
  const EXPL = { gas: "botijao", barrel: "proto-tambor", bottles: "engradados", trash: "proto-lixo", screen: "" };
  /** Distância z em que cada coisa fica no motor. */
  const prof = (o) => { const P = F(), D = o.k === "obj" && O[o.t]; if (!P) return 0; if (D && D.pz) return o.pf > 3 ? zDe(o.pf) : o.zz || (D.forma === "parede" ? P.ZF + 2 : D.forma === "cena" ? P.ZF : -40); if (D) return D.linha ? o.pf ? 20 : o.zz || (o.cam ? -30 : -58) : D.soChao ? 20 : fundura(P, o, 30, D); return { perk: -54, loja: -48, geladeira: -56, mesa: -50, arma: -30, expl: -12, frente: 235, saida: P.ZF + 3, luz: -30, chave: P.ZF + 5, teto: o.t === "alley" ? P.ZF : 0 }[o.k] || 0; };
  /** Arte de um item que não é peça (perk, loja, arma...), no motor: a textura, com w e h, e quanto ela desce do lugar. */
  function daCoisa(m, i, n, o) {
    const P = F(), T = P.tex; switch (o.k) {
      case "perk": { const p = m && m.perks.find((q) => q.room === i && q.item === n); return [T["proto-maq_" + (p ? p.id : o.t || "jug")]]; }
      case "loja": return [T["proto-loja"]]; case "geladeira": return [T["armario-arma"]]; case "mesa": return [T["proto-mesaup"]];
      case "arma": { const b = m && m.buys.find((q) => q.room === i && q.item === n) || { w: o.t || "rifle", room: i }, e = PONTE.caixaArma(b.w, m && m.criador.salas[i] ? m.criador.salas[i].emb : ""); return [e && e.t]; }
      case "expl": return [T[EXPL[o.t]] || T["tv-tubo"] || T.engradados]; case "frente": { const D = O[FRENTE[o.t]]; return [D ? D.arte : null, 78]; }
      case "saida": { const v = vaoDe(m ? m.criador.salas[i] : { fora: 0, itens: [] }, o)[0]; return [v === "beco" ? { w: P.VAO, h: 142 } : T["vao_" + v]]; }
    } return [];
  }
  /** Retângulo de um item no mapa: canto de cima, largura e altura em pontos do jogo, e a distância z em que ele está. */
  function caixa(m, i, n) {
    const s = m.criador.salas[i], o = s.itens[n], y = o.y == null ? G : MAPA.cai(o) ? o.y : MAPA.assenta(s, o) || G, X = m.rooms[i].x0 + o.x, D = o.k === "obj" && O[o.t], z = prof(o), R = (x, y1, w, h) => ({ x, y: y1, w, h, z });
    if (D && D.linha) { let a = 0, b = 0; for (let t = 0; t <= 1; t += .1) { const q = MAPA.altura(o, t); a = Math.min(a, q); b = Math.max(b, q); } return R(X - o.w / 2, o.y + a - 3, o.w, b - a + 10); }
    if (D) { const f = MAPA.figObj(o); return D.soChao ? R(X - f.w / 2, o.y - 4, f.w, 26) : R(X - f.w / 2, D.parede ? o.y : o.y + f.oy, f.w, f.h); }
    if (o.k === "piso") return R(X - o.w / 2, o.y, o.w, 12); if (o.k === "escada") { const e = MAPA.escadas(s).find((q) => q.n === n); return R(X - o.w / 2, o.y, o.w, Math.max(12, e.yb - o.y)); } if (o.k === "plat") return R(X - o.w / 2, o.y, o.w, Math.max(12, MAPA.peDaPlat(s, o) - o.y));
    if (o.k === "luz") return R(X - 14, o.y - 16, 28, 24); if (o.k === "chave") return R(X - 8, o.y - 10, 16, 20); if (o.k === "teto") return R(X - 20, y - 70, 40, 70);
    const [t, desce] = F() ? daCoisa(m, i, n, o) : [], w = t ? t.w / K : 40, h = t ? t.h / K : 60; return R(X - w / 2 - (o.k === "loja" ? 2 : 0), y + (desce || 0) / K - h, w, h);
  }
  /** Profundidade no chão (pf) que aparece ap pontos abaixo da linha dos pés, com a câmera à distância d; e a conta de volta para z. */
  const pfDe = (ap, d) => { const q = ap * K, z = d * q / (190 + q); return Math.min(1090, 190 * z / Math.max(1, 1100 - z)) / K; }, zDe = (pf) => pf > 3 ? Math.min(230, 1100 * pf * K / (190 + pf * K)) : 20;
  /** Desenho de um item para a lista de peças: canvas ou imagem. */
  function mini(o) {
    const P = F(); if (!P) return null; const B = P.bmp, n = { perk: "proto-maq_" + (o.t || "jug"), loja: "proto-loja", geladeira: "armario-arma", mesa: "proto-mesaup", expl: EXPL[o.t] || "engradados" }[o.k]; if (n && B[n]) return B[n]; if (n && P.tex[n] && P.tex[n].fonte) return P.tex[n].fonte;
    if (o.k === "arma") { const e = PONTE.caixaArma(o.t || "rifle", ""); return e && e.t.fonte; } if (o.k === "frente") { const D = O[FRENTE[o.t]]; return D ? MAPA.figNu(MAPA.limpaItem({ k: "obj", t: D.id, x: 100 }, 400)).c : null; }
    if (o.k === "saida") { const v = VAO_DE[o.t]; return v || !CORRE[o.t] && o.t !== "hole" ? B["vao_" + (v || "buraco")] || null : null; } return null;
  }
  /** A peça tapa o que está encostado na parede (máquina, loja, saída)? Só a que fica mais perto da câmera, e poste fino não conta. */
  const tapa = (o) => prof(o) > -46 && !/poste/.test(o.t);
  /** A fachada tem cômodo por dentro e está inteira no lugar dela? */
  const temCasa = (o) => { const D = O[o.t], n = D && D.tras && D.arte && nomeTex(MAPA.figObj(o)); return !!(n && window.CASAS && CASAS.SALA[n] && !o.vira && !o.tm && !o.ew && !o.eh && (!o.zz || F() && Math.abs(o.zz - F().ZF) < 1)); };
  return { temCasa, get fundoZ() { return F() ? F().ZF : -76; }, tapa, ceu, mini, caixa, prof, pfDe, zDe, gasto, ID, K, ar, saidasDe, vaoDe, fig, estica, def, vao, prepara, mh, velha, aviso, FRENTE, ABAS, chaoTex, paredeTex, get versao() { return versao; }, get furadas() { return [...VAZ.keys()]; }, arte, gasto, conteudo, IMG };
})();
