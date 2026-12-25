/* ==== PELE v30.03: 20 skins de coleção que servem em TODAS as armas, com kit por classe ====
   Nenhuma imagem nova: a skin é um desenho calculado (motivo + rampas de cor) pintado em cima da arma na hora em que ela aparece.
   Serve para a arte noir (PINTURA chama PELE.noir) e para o desenho da folha (ARM.corta chama PELE.folha), com o mesmo motivo.
   Skin nova: uma linha em P (id, nome, raridade, rampas, motivo) e uma linha de preço por arma no servidor (tools/armas/pele-sql.js).
   Motivo m(x, y, s) devolve: uma rampa (a luz da arma escolhe o degrau), uma cor "#rrggbb" (brilha igual em todo lugar) ou nada (fica a base).
     x, y = ponto da arma com o 0 no alto da faixa principal; s = { w, h, n: altura da coluna, d: distância até a borda, u: 0 a 1 da coronha à ponta }.
   Pela rede só vai o nome da skin, igual às outras (mensagem "wsk"). */
(function () {
  "use strict";
  const ARM = window.ARM;
  if (!ARM) return;
  const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const R = (s) => s.split(" ").map((c) => hex("#" + c)); // rampa: da sombra para a luz
  const mod = (a, n) => ((a % n) + n) % n;
  const sorte = (x, y, k) => { let h = Math.imul(x + 57 * y + 911 * k ^ 0x5bd1e995, 0x27d4eb2d); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
  const nuvem = (x, y, e, k) => { const a = x / e, b = y / e, i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, m = (p, q, t) => p + (q - p) * t; return m(m(sorte(i, j, k), sorte(i + 1, j, k), f), m(sorte(i, j + 1, k), sorte(i + 1, j + 1, k), f), g); };
  /** carimbo: desenho pequeno repetido a cada passo; devolve a letra do ponto ou "." */
  const carimbo = (L, x, y, px, py, desl) => { const l = Math.floor(y / py), X = mod(x + (l & 1 ? desl || 0 : 0), px), Y = mod(y, py); return (L[Y] || "")[X] || "."; };

  const PRETO = R("08080c 121219 1d1d27 2c2c3a 454556 6c6c80"), CHUMBO = R("14161b 23272f 363c47 505866 727c8c a3adbb"), BRANCO = R("4a4b55 80828e b0b2bb d3d4d8 ecebe8 ffffff"), OURO = R("4a2708 82500f b97c17 e0a92c f7d568 fff3b8"), OSSO = R("4d4334 85765a b5a481 d8c9a4 efe4c8 fffbea");
  const VERM = R("3a060b 6b0c14 a01620 cf2a2c ec5145 ff9a7e"), AZUL = R("0a1638 122a66 1d469c 2f6bcb 5c9be8 a9d3ff"), ROSADO0 = R("5c1c3a 963761 cc5c8a f084ae ffaecb ffdbe9");

  // [id, nome, raridade (0 comum, 1 rara, 2 lendária), { corpo, cabo, cano, mira }, motivo]
  const P = [
    // ---------- comuns ----------
    ["calcadao", "CALÇADÃO", 0, { corpo: BRANCO, cano: CHUMBO }, (x, y) => mod(y + Math.round(Math.sin(x * Math.PI / 5) * 1.6), 5) < 2 ? PRETO : null],
    ["azulejo", "AZULEJO", 0, { corpo: BRANCO, cabo: BRANCO, cano: AZUL }, (x, y) => { const c = carimbo(["...a...", "..aba..", ".ab.ba.", "ab.b.ba", ".ab.ba.", "..aba..", "a..a..a"], x, y + 1, 8, 7); return c === "a" ? AZUL : c === "b" ? CEU : null; }],
    ["xadrez-de-boteco", "XADREZ DE BOTECO", 0, { corpo: BRANCO, cano: PRETO }, (x, y) => { const a = mod(x, 4) < 2, b = mod(y, 4) < 2; return a && b ? VERM : a || b ? ROSADO : null; }],
    ["tijolinho", "TIJOLINHO", 0, { corpo: R("3b150c 66271a 8f3a24 b45433 cf754c e8a27b"), cano: CHUMBO }, (x, y) => mod(y, 3) === 2 || mod(x + (mod(y, 6) < 3 ? 0 : 3), 6) === 5 ? R_MASSA : sorte(Math.floor((x + (mod(y, 6) < 3 ? 0 : 3)) / 6), Math.floor(y / 3), 4) > .7 ? QUEIMADO : null],
    ["caixote", "CAIXOTE DE FEIRA", 0, { corpo: R("3c2411 654020 8f6033 b58249 d3a567 efcf98"), cano: CHUMBO }, (x, y) => { const t = Math.floor(x / 8), i = mod(x, 8); if (i === 7) return ESCURO_M; if ((i === 1 || i === 5) && mod(y, 5) === 1) return "#d8dbe0"; return nuvem(x, y * 4, 3, t) > .68 ? VEIO : null; }],
    ["remendo", "REMENDO", 0, { corpo: R("2a1710 4a271a 713a22 95512d b66e3f d79a65"), cano: CHUMBO }, (x, y) => { const i = mod(x + (y >> 1), 11); return i < 4 ? i === 0 ? CHUMBO : FITA : nuvem(x, y, 2.4, 8) > .66 ? CHUMBO : null; }],
    // ---------- raras ----------
    ["onca-pintada", "ONÇA-PINTADA", 1, { corpo: R("5a2c08 94520f c98022 e8a83c f8cd72 ffeab4"), cano: PRETO }, (x, y) => { const c = carimbo([".##..", "#oo#.", "#oo..", ".#.#.", "....."], x, y, 6, 5, 3); return c === "#" ? PRETO : c === "o" ? CAFE : null; }],
    ["cobra-coral", "COBRA-CORAL", 1, { corpo: VERM, cano: VERM }, (x, y, s) => { const i = mod(x, 14); return i === 6 || i === 10 ? BRANCO : i === 5 || i === 7 || i === 8 || i === 9 || i === 11 ? PRETO : mod(x + y, 2) === 0 && s.d < 1 ? VERM : null; }],
    ["placa-mae", "PLACA-MÃE", 1, { corpo: R("04200f 083a1c 0f5a2c 1b7d40 38a35c 7fd694"), cano: PRETO, mira: "#7dff9a" }, (x, y) => { const c = carimbo(["ggggo.......", "......kkkk..", "..o...kkkkgg", "..g...kkkk..", "..ggg.......", "............"], x, y, 12, 6, 5); return c === "g" ? OURO : c === "o" ? "#fff3b8" : c === "k" ? PRETO : null; }],
    ["teia", "TEIA", 1, { corpo: R("0d0714 1a0f29 2b1a43 402861 5d3f88 8e6cbd"), cano: PRETO, mira: "#c46bff" }, (x, y) => { const c = carimbo(["#....#....#.", ".#...#...#..", "..#######...", "...#.#.#....", "#####o#####.", "...#.#.#....", "..#######...", ".#...#...#..", "#....#....#."], x, y + 2, 13, 10, 0); return c === "#" ? PRATA : c === "o" ? "#ff4d6d" : null; }],
    ["trovoada", "TROVOADA", 1, { corpo: R("070d24 0e1a42 192c66 28448f 4166ba 7fa2e6"), cano: PRETO, mira: "#ffe160" }, (x, y) => { const c = carimbo(["....#..", "...##..", "..##...", ".#####.", "...##..", "..##...", "..#...."], x, y, 10, 8, 5); return c === "#" ? "#ffe45c" : nuvem(x, y, 4, 3) > .7 ? NUBLADO : null; }],
    ["escama", "ESCAMA DE DRAGÃO", 1, { corpo: R("04231f 083f38 0e6457 188d78 3dbd9f 98eed3"), cano: OURO }, (x, y) => { const l = Math.floor(y / 3), i = mod(x + (l & 1 ? 2 : 0), 4), j = mod(y, 3); return j === 2 && (i === 1 || i === 2) || j === 1 && (i === 0 || i === 3) ? FUNDO_E : j === 0 && i === 1 ? "#c8ffe9" : null; }],
    ["vaca-louca", "VACA LOUCA", 1, { corpo: BRANCO, cano: ROSADO0, mira: "#ff8fb8" }, (x, y, s) => { const n = nuvem(x, y * 1.2, 3.4, 14); return n > .57 ? PRETO : s.baixo && s.d < 1 && n < .3 ? ROSADO0 : null; }],
    ["baralho", "CARTA MARCADA", 1, { corpo: OSSO, cano: VERM }, (x, y) => { const k = mod(Math.floor(x / 7) + Math.floor(y / 6), 4), c = carimbo(NAIPE[k], x, y, 7, 6); return c === "#" ? k & 1 ? PRETO : VERM : null; }],
    // ---------- lendárias ----------
    ["labareda", "LABAREDA", 2, { corpo: PRETO, cano: PRETO, mira: "#ffb13c" }, (x, y, s) => { const lingua = Math.sin(x * .55 + y * 1.9) * .13 + (nuvem(x, y * 2.4, 3, 2) - .5) * .5, a = .86 - s.u * 1.35 + lingua; return a > .74 ? FOGO_C : a > .5 ? FOGO_A : a > .27 ? FOGO_L : a > .1 ? VERM : null; }],
    ["caveira-de-ouro", "CAVEIRA DE OURO", 2, { corpo: PRETO, cano: OURO, mira: "#ff3b30" }, (x, y) => { const c = carimbo([".###.", "#o#o#", "#####", ".#.#."], x, y, 9, 6, 4); return c === "#" ? OURO : c === "o" ? "#ff3b30" : null; }],
    ["galaxia", "GALÁXIA", 2, { corpo: R("0a0624 180d45 2b1670 4a2799 7a48c4 c49af2"), cano: R("0a0624 180d45 2b1670 4a2799 7a48c4 c49af2"), mira: "#8ff0ff" }, (x, y) => { const e = sorte(x, y, 21); if (e > .955) return "#ffffff"; if (e > .92) return "#9fe8ff"; const n = nuvem(x, y * 1.6, 6, 5), m = nuvem(x + 40, y * 1.6, 5, 9); return n > .62 ? MAGENTA : m > .62 ? CIANO : null; }],
    ["lava", "LAVA", 2, { corpo: R("0b0807 1a1210 2b1e1a 403029 5b473d 82695b"), cano: PRETO, mira: "#ff7a1f" }, (x, y) => { let a = 9, b = 9; const i = Math.floor(x / 7), j = Math.floor(y / 5); for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const X = (i + p + sorte(i + p, j + q, 1)) * 7, Y = (j + q + sorte(i + p, j + q, 2)) * 5, r = Math.hypot(x - X, y - Y); if (r < a) { b = a; a = r; } else if (r < b) b = r; } const t = b - a; return t < .42 ? "#ffe07a" : t < .9 ? "#ff7a1f" : t < 1.25 ? VERM : null; }],
    ["cristal", "CRISTAL", 2, { corpo: GELO(), cano: BRANCO, mira: "#ff8df0" }, (x, y) => { const a = Math.floor((x + y * 1.5) / 6), b = Math.floor((x - y * 1.5) / 6), k = mod(a * 2 + b * 3, 5); if (mod(x + y * 1.5, 6) < 1) return "#f4ffff"; return [null, CIANO, LILAS, BRANCO, ROSA_C][k]; }],
    ["letreiro", "LETREIRO DE NEON", 2, { corpo: R("050509 0a0a12 11111d 1a1a2b 282842 3d3d60"), cabo: R("050509 0a0a12 11111d 1a1a2b 282842 3d3d60"), cano: R("050509 0a0a12 11111d 1a1a2b 282842 3d3d60"), mira: "#ffffff" }, (x, y, s) => { if (s.d >= 1 && !(s.n > 5 && y === 2 && mod(x, 9) < 6)) return null; const t = s.u, c = t < .5 ? [[255, 47, 146], [176, 76, 255], t * 2] : [[176, 76, 255], [34, 233, 255], t * 2 - 1]; return [0, 1, 2].map((q) => Math.round(c[0][q] + (c[1][q] - c[0][q]) * c[2])); }]
  ];
  // rampas usadas só dentro dos motivos
  var CEU = R("2a5a9c 4078bd 5a96da 7db4f2 a6cffb d6ebff"), ROSADO = R("5e2a2c 94494b c26d6c dd9490 efbab3 ffe0da"), R_MASSA = R("4c453d 756b5e 988c7b b5a995 cfc4b1 e6dece"), QUEIMADO = R("250c07 451810 66261a 843723 a14e33 c4734f"), ESCURO_M = R("1c1008 2e1b0d 412712 54351b 694626 805a35"), VEIO = R("2c190b 4b2d14 6d4623 8c6134 ab7f49 cca26a");
  var FITA = R("3a3d44 5f646e 868c97 a9afb9 cdd2d9 f1f4f7"), CAFE = R("3a1a05 61300a 8a4a12 ab6420 c98236 e6a95e"), PRATA = R("5d5a6b 8a8799 b2b0be d2d1da ebeaf0 ffffff"), NUBLADO = R("101a3a 1d2f5e 304a86 4a69ab 7090cb a8c2ea"), FUNDO_E = R("021411 04241f 073a32 0b5246 126d5d 1f8c78");
  var FOGO_C = R("d07a10 eda326 ffc845 ffe06e fff0a0 fffbd8"), FOGO_A = R("a34505 d06a08 f08f12 ffb52c ffd658 fff0a0"), FOGO_L = R("6e1c04 a53006 d64a0b f56a16 ff9238 ffc37a"), MAGENTA = R("3a0a4a 6b1478 a0249e d141bb f078d4 ffc0ef"), CIANO = R("06304a 0b5478 1380a8 27aed0 66d9ee c2f8ff"), LILAS = R("35306e 5a50a0 8073cc a598ea c9c0fa eeeaff"), ROSA_C = R("5e2a62 93478f c46cb6 e595d3 f8c0e9 ffe8fa");
  var NAIPE = [["", ".#.#.", "#####", "#####", ".###.", "..#.."], ["", "..#..", ".###.", "#####", "#.#.#", "..#.."], ["", "..#..", ".###.", "#####", ".###.", "..#.."], ["", "..#..", ".###.", "#.#.#", "#####", "..#.."]];
  function GELO() { return R("1d4a66 3277a0 56a3c9 86cae5 b9e9f7 f2ffff"); }

  const M = {};
  for (const [id, n, r, s, m] of P) M[id] = { id, n, r, s, m };

  // ---------- pintura ----------
  const tela = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, x]; };
  const luz = (d, i) => (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
  /** grupo de material pela cor: 0 metal, 1 coronha (madeira, oliva, areia), 2 vidro ou luz, que a skin não cobre */
  function material(r, g, b) { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0; if (mn > 225 || s > .6 && b > 120 && b >= r || s > .6 && g > 190 && r < 120 || s > .85 && r > 190 && g < 50) return 2; return s > .3 && b < Math.max(r, g) - 14 ? 1 : 0; }
  /** medidas da arma inteira: faixa principal, altura de cada coluna, distância da borda e régua de luz por material */
  function mede(c) {
    const w = c.width, h = c.height, d = c.getContext("2d").getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40;
    const n = new Uint8Array(w * h), b = new Uint8Array(w * h), al = new Uint8Array(w * h), li = new Int16Array(h), L = [[9, -9], [9, -9], [0, 1]]; let x0 = w, x1 = 0;
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
      if (!on(x, y)) continue; let a = y; while (on(x, y + 1)) y++;
      for (let k = a; k <= y; k++) { const i = k * w + x, q = i * 4; n[i] = y - a + 1; b[i] = Math.min(k - a, y - k, on(x - 1, k) && on(x + 1, k) ? 9 : 0); al[i] = k === a ? 1 : k === y ? 2 : 0; li[k]++; const m = L[material(d[q], d[q + 1], d[q + 2])], l = luz(d, q); if (l < m[0]) m[0] = l; if (l > m[1]) m[1] = l; }
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    }
    const mx = Math.max(...li); let topo = 0; while (topo < h - 1 && li[topo] < mx * .45) topo++; let fim = topo; while (fim < h - 1 && li[fim + 1] >= mx * .45) fim++;
    return { w, h, n, b, al, L, topo, fim, x0, x1 };
  }
  /** pinta c com o desenho sk. g = medidas da arma (na escala 1); e = quantas vezes c é maior que g */
  function cobre(c, sk, g, e) {
    const [o, x] = tela(c.width, c.height); x.drawImage(c, 0, 0); const D = x.getImageData(0, 0, o.width, o.height), d = D.data, s = { w: g.w, h: g.h, n: 0, d: 0, u: 0 }, B = sk.s, um = (v) => typeof v === "string" ? v[0] === "#" ? hex(v) : null : v;
    for (let py = 0; py < o.height; py++) for (let px = 0; px < o.width; px++) {
      const i = (py * o.width + px) * 4; if (d[i + 3] < 40) continue; const X = Math.min(g.w - 1, px / e | 0), Y = Math.min(g.h - 1, py / e | 0), k = Y * g.w + X, m = material(d[i], d[i + 1], d[i + 2]); let cor;
      if (m === 2) { if (!B.mira) continue; cor = um(B.mira); }
      else {
        const fino = g.n[k] < 4, r = g.L[m], t0 = r[1] - r[0] > .02 ? (luz(d, i) - r[0]) / (r[1] - r[0]) : .5, beira = g.al[k] === 1 ? .16 : g.al[k] === 2 ? -.22 : 0, t = Math.min(1, Math.max(0, .24 + t0 * .52 + beira));
        s.n = g.n[k]; s.d = g.b[k]; s.alto = g.al[k] === 1; s.baixo = Y > g.fim; s.u = (X - g.x0) / Math.max(1, g.x1 - g.x0);
        let v = !fino || sk.s.fino ? sk.m(X, Y - g.topo, s) : sk.id === "labareda" || sk.id === "letreiro" || sk.id === "galaxia" ? sk.m(X, Y - g.topo, s) : null;
        if (typeof v === "string") v = hex(v); else if (!v) v = fino ? B.cano : m === 1 && B.cabo || B.corpo;
        cor = typeof v[0] === "number" ? v.map((q) => q * (g.al[k] === 2 ? .72 : 1)) : v[Math.min(v.length - 1, Math.round(t * (v.length - 1)))];
      }
      d[i] = cor[0]; d[i + 1] = cor[1]; d[i + 2] = cor[2];
    }
    x.putImageData(D, 0, 0); return o;
  }
  const MED = new WeakMap(), medida = (c) => { let g = MED.get(c); if (!g) MED.set(c, g = mede(c)); return g; };
  /** devolve a função que pinta cada peça solta (corpo, ferrolho, pente) da arma noir cujo desenho inteiro é molde */
  function noir(molde, skin) { const g = medida(molde), sk = M[skin]; return (c) => cobre(c, sk, g, 1); }
  // miniaturas do ARMÁRIO: só o desenho inteiro, guardando as últimas
  const MINI = new Map();
  function mini(id, skin, molde) { const k = id + "." + skin; let c = MINI.get(k); if (c) MINI.delete(k); else c = noir(molde, skin)(molde); MINI.set(k, c); if (MINI.size > 260) MINI.delete(MINI.keys().next().value); return c; }

  // ---------- catálogo: entra no ARMÁRIO de todas as armas ----------
  // VAI FALAR COM DEUS e ROJÃO não estão na folha de armas: entram aqui com o próprio desenho
  const FORA = ["deus", "rojao"];
  const daFolha = (k) => { const p = k.indexOf("."), s = k.slice(p + 1), g = s.endsWith("@2"), id = g ? s.slice(0, -2) : s; return M[id] ? { a: k.slice(0, p), id, g } : null; };
  ARM.pele = {
    /** lendárias destas 20 são só por Z-Coin: cada uma e o teto do kit. Tem que bater com arm_z_shop no servidor */
    Z: { r: 2, um: 150, kit: 450 },
    tem: (s) => !!M[s], noir, mini, lista: P.map((p) => ({ id: p[0], n: p[1], r: p[2] })),
    /** recorte da folha pintado (jogo com ?noir=0) */
    folha(k) { const f = daFolha(k); if (!f) return null; const b = ARM.corta(f.a + ".padrao"), c = f.g ? ARM.corta(f.a + ".padrao@2") || b : b; return b && c ? cobre(c, M[f.id], medida(b), c.width / b.width) : null; },
    /** armas que aceitam as skins: as da folha e as de FORA. Arma feita no estúdio fica de fora, o servidor não tem preço para ela */
    armas() { const o = [], C = ARM.meta.classes; for (const c in C) for (const a of C[c].armas) if (WEAP[a] && !WEAP[a].estudio && ARM.q[a + ".padrao"]) o.push(a); return o; },
    /** põe as skins no índice. Pode rodar de novo: só acrescenta o que falta */
    entra() {
      if (!ARM.ok || !ARM.meta) return;
      const PS = ARM.meta.classes.pesadas.armas;
      for (const a of FORA) { const G = GUNS[a]; if (!G || !G.img || !WEAP[a] || ARM.q[a + ".padrao"]) continue; const k = a + ".padrao"; ARM.q[k] = [0, 0, G.w, G.h]; ARM.cut[k] = G.img; ARM.cut[k + "@2"] = G.hd || G.img; ARM.pts[k] = { grip: G.grip, muz: G.muz, fore: G.fore }; if (PS.indexOf(a) < 0) PS.push(a); }
      // kit por classe: a mesma skin em todas as armas da classe, com o desconto dos outros kits
      if (!ARM.meta.kits[P[0][0] + "-fuzis"]) for (const p of P) for (const c in ARM.meta.classes) if (c !== "granadas") ARM.meta.kits[p[0] + "-" + c] = { n: p[1], classe: c, pele: p[0], r: p[2] };
      for (const a of ARM.pele.armas()) if (!ARM.q[a + "." + P[0][0]]) for (const p of P) { ARM.q[a + "." + p[0]] = ARM.q[a + ".padrao"]; if (ARM.pts[a + ".padrao"]) ARM.pts[a + "." + p[0]] = ARM.pts[a + ".padrao"]; }
    }
  };
  const ap = ARM.aplicar; ARM.aplicar = function () { ARM.pele.entra(); return ap.apply(this, arguments); };
  if (ARM.ok) ARM.aplicar();
})();
