// ---------- presente de Natal (v30.23): não se vende nem entra em kit, só no resgate. A arma embrulhada: papel vermelho, fita, laço e etiqueta ----------
const PAPEL = R("4a070d 7c0f17 ad1a20 d22c2b e9544a f9988a"), NEVE = R("8d8a94 b5b2ba d6d4d8 efeeec fbfaf6 ffffff"), FITAO = R("5c3305 96600f cf921d f0ba38 fbdc77 fff4c0");
const LACO = .4, FLOCO = [".w.......", "www......", ".w....t..", ".........", "........."]; // floco e bolinha dourada
viva("presente", "PAPEL DE PRESENTE", { corpo: PAPEL, cabo: PAPEL, cano: PAPEL, mira: "#ffe9a0", fino: 1 }, (x, y, s) => {
  const b = Math.abs(s.u - LACO) * s.larg, q = mod(s.u - .35 * y / s.w - T0() * 1.5, 1.5); // a fita que dá a volta e o brilho que corre por ela
  if (s.n < 4) return mod(x + y, 5) < 2 ? NEVE : null; // cano fino vira bengala de açúcar
  if (b < (s.larg > 30 ? 1.6 : 1.1) || s.f > 4 && y === Math.round(s.f / 2)) return q < .05 ? "#ffffff" : FITAO;
  const c = carimbo(FLOCO, x + 1, y, 9, 5, 4); return c === "w" ? NEVE : c === "t" ? FITAO : null;
}, (g, px, t, L) => {
  const P1 = (x, y, c) => { if (!dentro(g, x, y)) px(x, y, c); }, gr = L.larg > 30, c = L.em(LACO), X = c[0], Y = c[1] - 1, v = Math.sin(TAU * t), w = Math.sin(TAU * t - 1.2);
  // o papel fecha o vão do gatilho
  for (let x = g.x0; x <= g.x1; x++) for (let y = 1; y < g.h; y++) { if (dentro(g, x, y) || !dentro(g, x, y - 1)) continue; let k = 1; while (k < 5 && y + k < g.h && !dentro(g, x, y + k)) k++; if (k < 5 && y + k < g.h) for (let i = 0; i < k; i++) px(x, y + i, i ? "#7c0f17" : "#4a070d"); }
  // ponta do embrulho na traseira, em leque
  const a = L.em(0), h0 = Math.max(a[1], 0), h1 = Math.min(a[2], h0 + 9); for (let y = h0; y <= h1; y++) { const f = mod(y - h0, 3); P1(a[0] - 1, y, f === 1 ? "#d22c2b" : "#7c0f17"); if (gr && f !== 0) P1(a[0] - 2, y, f === 1 ? "#f9988a" : "#ad1a20"); }
  // pontas da fita caindo atrás, balançando
  for (const [d, n, f] of [[-1, gr ? 7 : 4, v], [1, gr ? 6 : 4, w]]) for (let i = 1; i <= n; i++) { const x = Math.round(X + d * (1 + i * .75) + f * i * .16), y = Y - 1 + Math.round(i * .55); px(x, y, i === n ? "#cf921d" : "#f0ba38"); px(x, y + 1, "#96600f"); }
  // laço: duas voltas gordas e o nó
  const D = gr ? [".ooo.....ooo.", "oLLGo...oGLLo", "oLGdGovoGdGLo", "oGdddGnGdddGo", "oGGdvvrvvdGGo", ".oGo.vrv.oGo.", "..o.......o.."] : [".oo...oo.", "oLGo.oGLo", "oGdGnGdGo", "oGovrvoGo", ".o.....o."];
  selo(px, D, X - (gr ? 6 : 4), Y - D.length + 3, { o: "#7a4a0a", L: "#fff4c0", G: "#f0ba38", d: "#96600f", n: "#fbdc77", v: "#2f8f45", r: "#ff5a4a" });
  // etiqueta DE/PARA pendurada no ponto mais alto de baixo do cano, para não ficar no pente
  if (gr) { const e = [.52, .56, .6, .64, .68, .72].map((u) => L.em(u)).filter((q) => q[2] >= 0).sort((m, n) => m[2] - n[2])[0] || L.em(.6), ex = Math.round(e[0] + v * 1.2), ey = e[2] + 2; if (e[2] >= 0) { px(e[0], e[2] + 1, "#cf921d"); selo(px, ["..k..", ".www.", "wwoww", "wrrrw", "wwwww", "wrrww", "wwwww"], ex - 2, ey, { k: "#cf921d", w: "#fbf3dc", o: "#96600f", r: "#c0303a" }); } }
  // neve bem rala
  for (let i = 0; i < (gr ? 7 : 4); i++) { const p = mod(t + i * .382, 1), x = Math.round(g.x0 + mod(.1 + i * .618, 1) * L.larg + Math.sin(TAU * (p + i * .3)) * 2), y = Math.round(-9 + p * (g.h + 16)); if (p > .06 && p < .94) P1(x, y, i % 3 ? "#ffffff" : "#cfe6ff"); }
});
