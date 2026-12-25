// BALANÇO: física do que a pessoa leva solto. Capa e aba de casaco voam, mochila e violão sacodem, corrente e medalha pendem, pompom e asa tremem.
// Cada pedaço tem `fis`: "pano", "bolsa", "pendulo", "mola", "helice" ou "pluma". Sem `fis` o pedaço é duro e segue o osso, como sempre foi.
// O estado é de cada pessoa e sai do que já se vê na tela (posição e lado), então o parceiro da sala balança igual sem mandar nada pela rede.
// Conta por pessoa: até uns 9 pedaços, de 1 a 4 pontos cada. O desenho usa o mesmo atlas e a mesma chamada do corpo.
"use strict";
window.BALANCO = (() => {
  const PI = Math.PI, G = 620, cl = (v, a, b) => v < a ? a : v > b ? b : v, K = 1.5; // K = pontos do ateliê por unidade do jogo
  // osso que carrega -> [nome no esqueleto, ângulo dele com o corpo parado]
  const OSSO = { cabeca: ["cabeca", PI / 2], peito: ["peito", PI / 2], bacia: ["peito", PI / 2], coxa: ["coxaP", -PI / 2], canela: ["canelaP", -PI / 2], pe: ["peP", 0], braco: ["bracoP", -PI / 2], coxaP: ["coxaP", -PI / 2] };
  const PANO = { trava: [-1.25, .3], nos: 3 }, LIM = { pendulo: .9, bolsa: .2, mola: .3, pluma: .5 };
  const rand = (n) => { const v = Math.sin(n * 91.7) * 4375.85; return v - Math.floor(v); };
  /** cada pedaço começa num ponto do balanço, sempre o mesmo, para dois não irem juntos */
  const fase = (q) => rand(q.w + q.h * 7 + q.u * 3) * 6;
  /** desvio máximo: enfeite colado no peito mexe pouco, o que pende da cintura mexe muito */
  const lim = (q) => q.lim || (q.fis === "pendulo" && q.em === "peito" ? .26 : LIM[q.fis] || .3);
  // ---------- estado de cada pessoa ----------
  const G_ = new WeakMap();
  const novo = (q, x, y) => ({ x, y, vx: 0, a: 0, va: 0, b: 0, vb: 0, n: q.fis === "pano" ? Array.from({ length: PANO.nos }, (_, i) => ({ a: 0, v: 0 })) : null, s: fase(q) });
  /** começo do quadro: quanto tempo passou e quanto a pessoa andou */
  function pessoa(p) {
    let s = G_.get(p); const t = S.t, d = p.face < 0 ? -1 : 1; if (!s) G_.set(p, s = { t, x: p.x, y: p.y, d, v: 0, vy: 0, ax: 0, ay: 0, f: 0, L: new Map(), dt: 0 });
    const dt = t - s.t; if (dt <= 0) { if (dt < 0) s.t = t; s.dt = 0; return s; } const k = Math.min(dt, .05); let vx = (p.x - s.x) / dt * d, vy = -(p.y - s.y) / dt; if (Math.abs(p.x - s.x) > 90 || Math.abs(p.y - s.y) > 120) { vx = vy = 0; } // porta, van e teletransporte não puxam a capa
    vx = cl(vx, -420, 420); vy = cl(vy, -700, 500); if (d !== s.d) { s.v = -s.v; for (const q of s.L.values()) { q.a = -q.a; q.va = -q.va; if (q.n) for (const o of q.n) { o.a = -o.a; o.v = -o.v; } } }
    const m = Math.min(1, k * 14), v = s.v + (vx - s.v) * m, w = s.vy + (vy - s.vy) * m; s.ax = cl((v - s.v) / k, -1800, 1800); s.ay = cl((w - s.vy) / k, -2600, 2600); s.v = v; s.vy = w; s.f += Math.abs(v) * k / 17; s.t = t; s.x = p.x; s.y = p.y; s.d = d; s.dt = k; return s;
  }
  /** um passo da conta de um pedaço. a = ângulo do osso fora do repouso */
  function passo(s, q, o, a) {
    const dt = s.dt; if (!dt) return; const n = dt > .025 ? 2 : 1, h = dt / n, chao = Math.abs(s.vy) < 25 ? Math.min(1, Math.abs(s.v) / 90) : 0, L = Math.max(5, (q.h - q.oy) / K);
    for (let i = 0; i < n; i++) {
      if (q.fis === "pano") { // vento contra quem anda, peso para baixo e cada trecho puxando o seguinte
        const vv = Math.max(120, G + s.ay * .5 - s.vy * 1.1), sopro = Math.sin(s.t * 1.3 + o.s) * 14; let ant = 0; o.n.forEach((e, j) => { const onda = (Math.sin(s.t * 13 - j * 1.5 + o.s) * .5 + Math.sin(s.f * 2 - j * .9) * .5) * Math.abs(s.v) * (.5 + j * .35), fx = -s.v * (2.1 + j * .75) - s.ax * .22 - sopro + onda, alvo = cl(Math.atan2(fx, vv + Math.min(0, s.vy) * .3), PANO.trava[0], q.atras ? .12 : .6), r = 16 - j * 2.6; e.v += ((alvo - e.a) * r * r * .55 + (j ? (ant - e.a) * 26 : 0) - e.v * r * .8) * h; e.a = cl(e.a + e.v * h, PANO.trava[0] - .15, q.atras ? .2 : .75); ant = e.a; });
      } else if (q.fis === "pendulo") { const m = lim(q), g = G / Math.min(34, L); o.va += (-Math.sin(o.a) * g - s.ax / Math.min(34, L) * .5 - s.v * .05 - o.va * 2.6 + Math.sin(s.f * 2 + o.s) * chao * 34) * h; o.a += o.va * h; if (Math.abs(o.a) > m) { o.a = m * Math.sign(o.a); o.va *= -.3; } }
      else { const m = lim(q), r = q.fis === "bolsa" ? 13 : q.fis === "pluma" ? 9 : 19, c = q.fis === "bolsa" ? 5 : q.fis === "pluma" ? 3.4 : 5.4, f = q.fis === "bolsa" ? .012 : .03; // mola: o osso puxa, o pedaço atrasa e volta tremendo
        o.va += (-o.a * r * r + s.ax * f * (q.fis === "bolsa" ? 1 : 1.3) - s.v * (q.fis === "pluma" ? .12 : 0) + s.vy * (q.fis === "mola" ? .05 : .015) + Math.sin(s.f * 2 + o.s) * chao * (q.fis === "bolsa" ? 11 : 32) + (q.fis === "bolsa" ? 0 : Math.sin(s.t * 2.1 + o.s) * 3) - o.va * c) * h; o.a = cl(o.a + o.va * h, -m, m);
        if (q.fis === "bolsa") { const g = Math.max(0, Math.sin(s.f * 2 + 1)) * chao * 300; o.vb += (-o.b * 330 - s.ay * .32 + g - 60 * chao - o.vb * 13) * h; o.b = cl(o.b + o.vb * h, -2.4, 3); } }
    }
  }
  /** o mesmo balanço em conta fechada, para a prévia dos menus: o laço de quadros se repete sem pulo */
  function menu(q, tipo, t) {
    const an = tipo === "anda" ? 1 : tipo === "corre" ? 2 : 0, w = an ? t * .95 * 2 * PI : t / 3.5 * 2 * PI, s = Math.round(fase(q)), c = { a: 0, b: 0, w: 0, n: null, s };
    if (q.fis === "pano") c.n = Array.from({ length: PANO.nos }, (_, j) => ({ a: an ? -(an * .3 + j * .1) + Math.sin(w * 2 - j * 1.1) * (.06 + j * .035) : -.02 + Math.sin(w - j * .8 + s) * (.02 + j * .014) }));
    else if (q.fis === "helice") c.w = an ? w * 3 : w * 2; else if (q.fis === "bolsa") { c.a = an ? Math.sin(w * 2 + s) * .05 * an : 0; c.b = an ? Math.max(0, Math.sin(w * 2 + 1)) * an - .4 * an : 0; }
    else { const m = lim(q); c.a = an ? Math.sin(w * 2 + s) * Math.min(m, .13 * an) - (q.fis === "pendulo" ? .05 * an : .06 * an) : Math.sin(w + s) * Math.min(m, .05); } return c;
  }
  /** saia, barra de casaco e poncho dão a volta no corpo: em vez de girar inteiras, a barra escorrega para trás e a cintura fica no lugar */
  const roda = (q) => !q.atras && q.w >= 22;
  /** em que retalhos o pedaço é desenhado: [linha, altura, coluna, largura, x, y, ângulo], em pontos do ateliê a partir do ponto preso, y para cima */
  function retalhos(q, o, g, a, f) {
    const R = []; if (q.fis === "helice") { const c = Math.max(.16, Math.abs(Math.cos(o.w))), w = Math.max(3, q.w * c), x = cl(q.ox - w / 2, 0, q.w - w); f(0, q.h, x, w, q.ox - x, q.oy, 0, 0, a); return; }
    if (!o.n) { const p = q.fis === "pendulo" ? o.a : a + o.a; f(0, q.h, 0, q.w, q.ox, q.oy, 0, (o.b || 0) * K, p); return; }
    // pano: fatias deitadas seguindo a curva dos nós
    const T = Math.max(1, q.h - q.oy), N = o.n.length, rd = roda(q); let x = 0, y = 0, y0 = 0; if (q.oy > 0) f(0, Math.min(q.h, q.oy + 1), 0, q.w, q.ox, q.oy, 0, 0, rd ? a : o.n[0].a * .3);
    for (y0 = Math.floor(q.oy); y0 < q.h;) { const h = Math.min(g, q.h - y0), u = cl((y0 + h / 2 - q.oy) / T * N - .5, 0, N - 1), i = Math.floor(u), k = u - i, an = o.n[i].a + ((o.n[i + 1] || o.n[i]).a - o.n[i].a) * k; if (rd) { f(y0, Math.min(h + 1, q.h - y0), 0, q.w, q.ox, 0, x, y, 0); x += Math.sin(an) * h * .5; y -= h; y0 += h; continue; } f(y0, Math.min(h + 1, q.h - y0), 0, q.w, q.ox, 0, x, y, an); x += Math.sin(an) * h; y -= Math.cos(an) * h; y0 += h; }
  }
  const UM = [1, 1, 1];
  /** desenha no jogo. p0 = ponto do osso na célula, ao = ângulo do osso */
  function solto(B, s, q, p0, ao, cor, lado = "") {
    const O = OSSO[q.em], a = ao - (q.em === "pe" ? 0 : O[1]), c = Math.cos(a), n = Math.sin(a), x = p0[0] + q.u * c - q.v * n, y = p0[1] + q.u * n + q.v * c, k = q.id + lado; let o = s.L.get(k); if (!o) { if (s.L.size > 40) s.L.clear(); s.L.set(k, o = novo(q, x, y)); }
    if (o.t !== s.t) { o.t = s.t; if (q.fis === "helice") o.w = (o.w || 0) + s.dt * (5 + Math.abs(s.v) * .09 + Math.abs(s.vy) * .05); else passo(s, q, o, a); }
    const r = q.p.c, grosso = window.LEVE && LEVE.nivel >= 3 ? 7 : 4;
    retalhos(q, o, grosso, a, (y0, h, x0, w, ox, oy, dx, dy, an) => B.peca([r[0] + x0 * 2, r[1] + y0 * 2, w * 2, h * 2], [ox * 2, oy * 2], B.esc3, x + dx / K, y + dy / K, an, cor || UM));
  }
  /** desenha na prévia: f(coluna, linha, x, y) para cada ponto visível, já com o giro. X, Y = ponto do osso na tela, y para baixo */
  function previa(q, tipo, t, X, Y, ao, ponto) {
    const a = ao - (q.em === "pe" ? 0 : OSSO[q.em][1]), c0 = Math.cos(a), s0 = Math.sin(a), PX = X + (q.u * c0 - q.v * s0) * K, PY = Y - (q.u * s0 + q.v * c0) * K;
    retalhos(q, menu(q, tipo, t), 3, a, (y0, h, x0, w, ox, oy, dx, dy, an) => { if (Math.abs(an) < .03) an = 0; const c = Math.cos(an), s = Math.sin(an), mx = PX + dx, my = PY - dy, r = Math.ceil(Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy))) + 1; for (let y = Math.floor(my - r); y <= my + r; y++) for (let x = Math.floor(mx - r); x <= mx + r; x++) { const u = x + .5 - mx, v = y + .5 - my, i = Math.floor(ox + u * c - v * s), j = Math.floor(oy + u * s + v * c); if (i >= 0 && j >= 0 && i < w && j < h) ponto(Math.floor(x0) + i, y0 + j, x, y); } });
  }
  return { OSSO, pessoa, solto, previa, menu, lim };
})();
