// PINTURAS: a skin de arma e de granada que a pessoa tem na conta aparece na arte noir.
// A skin guarda o desenho antigo pintado. Aqui cada ponto da arma noir procura o mesmo lugar no desenho antigo: onde a
// skin mudou a cor, o ponto ganha a cor nova e fica com a luz e o volume da arte noir; onde não mudou, continua igual.
// Cada pessoa aparece com as skins dela: as minhas saem do ARMÁRIO, as do parceiro chegam pela rede (ARM.net).
// Arma feita no ESTÚDIO DE ARMAS não tem arte noir: entra com o próprio desenho e a pose da arma que serviu de modelo.
"use strict";
window.PINTURA = (() => {
  const G = () => PONTE.G, MAX = 4; // no máximo 4 pinturas da mesma arma no atlas, uma por jogador da sala
  const luma = (d, i) => (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
  const pontos = (c) => c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
  function caixa(im) { let a = 1e9, b = 1e9, c = -1, e = -1; for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) if (im.data[(y * im.width + x) * 4 + 3] > 40) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); } return c < 0 ? null : [a, b, c - a + 1, e - b + 1]; }

  /** devolve a função que pinta um desenho noir com a troca de cor entre dois desenhos antigos (padrão e skin) */
  function tinta(padrao, skin, molde) {
    const A = pontos(padrao), S = pontos(skin), ca = caixa(A), cs = caixa(S), cm = caixa(pontos(molde)); if (!ca || !cs || !cm) return null;
    let soma = 0, n = 0; for (let i = 0; i < S.data.length; i += 4) if (S.data[i + 3] > 40) { soma += luma(S.data, i); n++; } const media = Math.max(.08, soma / n);
    // o ponto pintado mais perto do lugar pedido, para a borda da arma noir não ficar sem cor
    const perto = (im, x, y) => { for (let r = 0; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= im.width || Y >= im.height) continue; const i = (Y * im.width + X) * 4; if (im.data[i + 3] > 40) return i; } return -1; };
    return (c) => {
      const [o, x] = G().novo(c.width, c.height); x.drawImage(c, 0, 0); const D = x.getImageData(0, 0, o.width, o.height), d = D.data;
      let sm = 0, k = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { sm += luma(d, i); k++; } const meio = Math.max(.06, sm / Math.max(1, k));
      for (let py = 0; py < o.height; py++) for (let px = 0; px < o.width; px++) {
        const i = (py * o.width + px) * 4; if (d[i + 3] < 40) continue; const u = (px + .5 - cm[0]) / cm[2], v = (py + .5 - cm[1]) / cm[3];
        const s = perto(S, Math.floor(cs[0] + u * cs[2]), Math.floor(cs[1] + v * cs[3])), a = perto(A, Math.floor(ca[0] + u * ca[2]), Math.floor(ca[1] + v * ca[3])); if (s < 0) continue;
        const dif = a < 0 ? 1 : Math.min(1, (Math.abs(S.data[s] - A.data[a]) + Math.abs(S.data[s + 1] - A.data[a + 1]) + Math.abs(S.data[s + 2] - A.data[a + 2])) / 60); if (dif <= .05) continue;
        const luz = Math.min(1.7, Math.max(.35, .45 + .55 * luma(d, i) / meio)), piso = Math.max(1, .3 / media) ** .35;
        for (let q = 0; q < 3; q++) d[i + q] = Math.min(255, d[i + q] * (1 - dif) + S.data[s + q] * luz * piso * dif);
      }
      x.putImageData(D, 0, 0); return o;
    };
  }

  const FEITA = {}; // "arma.skin" -> arma noir pintada (mesmos campos de G.ARMA)
  function antiga(id, skin) { return ARM.cut[id + "." + skin] || (ARM.q && ARM.q[id + "." + skin] ? ARM.img(id, skin) : null); }
  function pintada(id, skin) {
    const o = G().ARMA[id]; if (!o || !skin || skin === "padrao" || typeof ARM === "undefined" || !ARM.ok) return o; const k = id + "." + skin; if (ARM.pele && ARM.pele.tem(skin)) return geral(o, k, skin); const im = antiga(id, skin), pd = antiga(id, "padrao"); if (!im || !pd) return o;
    const f = FEITA[k]; if (f && f.de === im) return f; const t = tinta(pd, im, o.q[0]); if (!t) return o; return FEITA[k] = veste(o, im, k, t);
  }
  const veste = (o, de, k, t) => Object.assign({}, o, { de, k, tx: null, base: t(o.base), movel: o.movel && t(o.movel), pente: o.pente && t(o.pente), quadros: o.quadros.map(t), q: o.q.map(t) });
  /** skin que serve em todas as armas (ARM.pele): o motivo é pintado direto na arte noir. Guarda as últimas 60 armas pintadas */
  const GERAL = new Map();
  function geral(o, k, skin) { let r = GERAL.get(k); if (r && r.de === o) { GERAL.delete(k); GERAL.set(k, r); return r; } r = veste(o, o, k, ARM.pele.noir(o.q[0], skin)); GERAL.set(k, r); if (GERAL.size > 60) GERAL.delete(GERAL.keys().next().value); return r; }
  /** miniatura do ARMÁRIO: sem acessório basta o desenho inteiro, sem separar pente e ferrolho */
  function miniatura(id, skin) { const o = G().ARMA[id]; if (!o || !ARM.pele || !ARM.pele.tem(skin)) return null; try { if (Object.keys(ARM.accEq(id)).length) return null; } catch (e) {} return ARM.pele.mini(id, skin, o.q[0]); }

  /** acessórios do armário (luneta, silenciador, coronha...) por cima da arma já pintada. A tela cresce para caber o que passa da ponta */
  const COMAC = {}, FOLGA = [10, 9, 18, 8];
  function comAc(o, id) {
    let ts = []; try { ts = Object.values(ARM.accEq(id)).sort(); } catch (e) {} if (!o || !ts.length) return o; const pd = antiga(id, "padrao"), A = ARM.accDe(id); if (!pd) return o; const k = id + (o.k || "") + ts.join(), f = COMAC[k]; if (f && f.mae === o) return f;
    const [L, T, D, B] = FOLGA, kx = o.w / pd.width, ky = o.h / pd.height, W = o.w + L + D, H = o.h + T + B, P = ts.map((t) => A[t] && { m: A[t], c: ARM.corta(id + ".acc-" + t) }).filter((q) => q && q.c);
    const cresce = (c, ac) => { if (!c) return c; const [n, x] = G().novo(W, H); x.drawImage(c, L, T); if (ac) for (const q of P) x.drawImage(q.c, Math.round(L + q.m.o[0] * kx), Math.round(T + q.m.o[1] * ky), Math.max(1, Math.round(q.c.width * kx)), Math.max(1, Math.round(q.c.height * Math.max(ky, kx * .9)))); return n; }, anda = (v) => v && [v[0] + L, v[1] + T, ...v.slice(2)];
    const r = Object.assign({}, o, { mae: o, k, tx: null, w: W, h: H, base: cresce(o.base, 1), movel: cresce(o.movel), pente: cresce(o.pente), quadros: o.quadros.map((c) => cresce(c, 1)), q: o.q.map((c) => cresce(c, 1)) }); for (const c of ["grip", "fore", "muz", "jan", "tubo", "pt", "pb", "pm"]) if (Array.isArray(o[c])) r[c] = anda(o[c]); return COMAC[k] = r;
  }

  // ---------- peças no atlas do personagem ----------
  const VAGA = {}; let vez = 0;
  function noAtlas(id, skin, ac) {
    const P = G().PO, p0 = pintada(id, skin), o = ac ? comAc(p0, id) : p0; if (o === G().ARMA[id]) return P.AR[id]; const L = VAGA[id] || (VAGA[id] = []); let v = L.find((q) => q.o === o); if (v) { v.t = ++vez; return v.a; }
    const B = G().B, IG = L.filter((q) => q.o.w === o.w && q.o.h === o.h); if (L.length < MAX || !IG.length) { const p = (c) => B.poe3(c, o.grip[0], o.grip[1]); v = { a: { q: o.quadros.map(p), mov: o.movel && p(o.movel), pente: o.pente && p(o.pente), pmao: o.pente && B.poe3(o.pente, o.pm[0], o.pm[1]), todo: p(o.q[0]) } }; L.push(v); }
    else { v = IG.reduce((a, b) => a.t < b.t ? a : b); const p = (c, q) => { B.ctx.clearRect(...q.c); B.ctx.drawImage(c, 0, 0, c.width, c.height, ...q.c); }; o.quadros.forEach((c, i) => p(c, v.a.q[i])); if (o.movel) p(o.movel, v.a.mov); if (o.pente) { p(o.pente, v.a.pente); p(o.pente, v.a.pmao); } p(o.q[0], v.a.todo); }
    v.o = o; v.t = ++vez; const l = [...v.a.q, v.a.mov, v.a.pente, v.a.pmao, v.a.todo].filter(Boolean); for (const q of l) B.sobe(...q.c); return v.a;
  }
  const minha = (id) => { try { return ARM.eq(id); } catch (e) { return "padrao"; } };
  const skinDe = (p, id) => !p || p.ator ? "padrao" : p === S.player ? minha(id) : p.remote ? (ARM.net[p.slot] || {})[id] || "padrao" : "padrao";
  function liga() {
    const P = G().PO, d0 = P.desenhaJogador;
    P.desenhaJogador = function (Q, r) {
      const p = G().quem, volta = []; try { for (const w of Q.ws || []) { if (!w || !P.AR[w.id]) continue; const s = skinDe(p, w.id), ac = p === S.player; if (s === "padrao" && !ac || volta.some((v) => v[0] === w.id)) continue; const a = noAtlas(w.id, s, ac); if (a !== P.AR[w.id]) { volta.push([w.id, P.AR[w.id]]); P.AR[w.id] = a; } } return d0.call(P, Q, r); }
      finally { for (const [id, a] of volta) P.AR[id] = a; }
    };
  }

  // ---------- armas do estúdio ----------
  const NEGA = {};
  /** põe a arma do estúdio na lista noir; devolve falso se ela não existe neste aparelho */
  function nova(id) {
    if (G().ARMA[id]) return true; const W = WEAP[id], g = GUNS[id], P = G().PO; if (!W || !g || !W.modelo || NEGA[id]) return false; const M = G().ARMA[W.modelo]; if (!M) { NEGA[id] = 1; return false; }
    const [c, x] = G().novo(g.img.width, g.img.height); x.drawImage(g.img, 0, 0); const gr = g.grip, k = W.kind, eixo = gr[1] - g.muz[1], h = P.PEGA[W.modelo], B = G().B, p = (q) => B.poe3(q, gr[0], gr[1]);
    G().ARMA[id] = { w: c.width, h: c.height, grip: gr, fore: g.fore || M.fore, muz: g.muz, jan: [Math.round((gr[0] + g.muz[0]) / 2), g.muz[1]], tubo: M.tubo && gr, comp: M.comp, kind: k, base: c, quadros: [c], q: [c], tipo: "" };
    const D = G().D.WEAP; D[id] = Object.assign({}, D[W.modelo], { name: W.name, kind: k, mag: W.mag });
    P.PEGA[id] = { t: h.t, v: h.t === "pistola" ? [h.v[0], 6 - eixo] : h.t === "fuzil" ? [gr[0] + 4.5, 4 - eixo] : h.v }; P.AR[id] = { q: [p(c)], todo: p(c) }; for (const q of [P.AR[id].q[0], P.AR[id].todo]) B.sobe(...q.c); return true;
  }
  function branca(id) {
    if (G().BRANCA[id]) return true; const m = MELEE[id], a = m && m.mao; if (!a || !a.im) return false; const [c, x] = G().novo(a.im.width, a.im.height); x.drawImage(a.im, 0, 0); const B = G().B, d = G().BRANCA[id] = { w: c.width, h: c.height, grip: a.pega, c };
    G().PO.MEL[id] = B.poe3(c, a.pega[0], a.pega[1]); B.sobe(...G().PO.MEL[id].c); return !!d;
  }

  // ---------- granadas ----------
  const GR = {};
  function granada(k, sk) {
    const g = G().GRANADA[k]; if (!g || !sk || sk === "padrao" || !ARM.ok) return null; const n = k + "." + sk, im = antiga(k, sk), pd = antiga(k, "padrao"); if (!im || !pd) return null; if (GR[n] && GR[n].de === im) return GR[n];
    const t = tinta(pd, im, g.c); if (!t) return null; const c = t(g.c), x = MOTOR.textura(c); x.fonte = c; x.de = im; return GR[n] = x;
  }
  const doChao = (id) => { const o = comAc(pintada(id, minha(id)), id); return o && (o.tx || (o.tx = MOTOR.textura(o.q[0]))); };
  return { liga, nova, branca, granada, pintada, minha: (id) => comAc(pintada(id, minha(id)), id), vista: (id, skin) => { nova(id); const m = miniatura(id, skin); if (m) return m; const o = comAc(pintada(id, skin), id); return o && o.q[0]; }, texArma: doChao, skinDe, sig: () => { try { return JSON.stringify([SAVE.d.weq || 0, SAVE.d.wacc || 0]) + GRAN.IDS.map((k) => GUNS[k].skin || ""); } catch (e) { return ""; } } };
})();
