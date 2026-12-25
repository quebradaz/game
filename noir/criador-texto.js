// CRIADOR DE MAPAS: escrita das placas. A arte nova vem com um texto pintado; quando o autor escreve outro, o texto da arte é
// apagado (o fundo em volta cobre as letras) e o novo é pintado no lugar, com a cor e o desgaste do original.
"use strict";
window.CRIA_TEXTO = (() => {
  // lugar da escrita em cada arte, em pontos dela: [x, y, largura, altura, linhas]. Mais de um lugar repete o texto
  const LUGAR = {
    neon: [[4, 3, 74, 13]], lousa: [[7, 6, 84, 14]], cartaz: [[3, 3, 41, 16]], letreiro: [[6, 4, 79, 15]], adega: [[58, 47, 198, 25]], boteco: [[46, 50, 226, 23]], mercadinho: [[56, 47, 224, 24]], barbearia: [[28, 44, 190, 25]],
    "oficina-motos": [[28, 45, 244, 25]], "comercio-fechado": [[44, 44, 158, 28]], igrejinha: [[42, 101, 142, 27]], "porta-aco": [[24, 28, 94, 22]], "placa-rua": [[4, 5, 94, 15]], expositora: [[6, 7, 54, 15]], "freezer-horizontal": [[12, 20, 56, 14]],
    cavalete: [[9, 11, 43, 40, 3]], "barraca-lanche": [[8, 90, 131, 34]], "letreiro-chapa": [[10, 7, 178, 29]], "placa-preco": [[4, 18, 70, 18]], "numero-casa": [[3, 3, 21, 13]], "anuncio-pintado": [[4, 9, 77, 18]], "cartaz-baile": [[3, 4, 52, 16]],
    "faixa-rua": [[24, 11, 143, 13]], "escudo-time": [[3, 14, 41, 14]], "geladeira-dupla": [[26, 8, 84, 16]], "ilha-gelo": [[10, 38, 92, 17]], "luminoso-bebida": [[5, 22, 80, 18]], "quadro-fiado": [[4, 15, 62, 24]], "paredao-gigante": [[33, 5, 217, 29]],
    "mesa-dj": [[18, 37, 100, 14]], telao: [[20, 42, 136, 28]], "tenda-fluxo": [[70, 40, 67, 17]], "faixa-baile": [[38, 13, 165, 19]], "kombi-lanche": [[79, 73, 116, 17]], placar: [[5, 8, 138, 17]], onibus: [[82, 18, 142, 15]], van: [[97, 2, 71, 14]],
    "banca-jornal": [[37, 3, 133, 15]], "caixa-eletronico": [[5, 5, 48, 14]], "agua-coco": [[8, 97, 120, 16]], guarita: [[15, 95, 82, 22]], mototaxi: [[25, 4, 117, 24]], fliperama: [[9, 5, 55, 16]], "quadro-negro": [[7, 8, 125, 19]], viatura: [[56, 47, 105, 18]],
    ambulancia: [[80, 88, 107, 16]], helicoptero: [[137, 165, 53, 20]], "placa-perigo": [[5, 18, 90, 24]], "blindado-canhao": [[129, 83, 74, 17]], jipe: [[97, 51, 43, 15]], "barraca-militar": [[80, 40, 110, 18]], "barraca-comando": [[117, 17, 76, 18]],
    "caixotes-militares": [[21, 13, 60, 17], [7, 51, 72, 19]], "escudos-choque": [[6, 38, 30, 17], [46, 42, 31, 16], [85, 38, 30, 17]], "guarita-militar": [[25, 101, 46, 17]], "placa-militar": [[6, 8, 112, 34, 2]]
  };
  const SEM = new Set(["porta-aco"]), LIMPO = new Map(), folha = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: true })]; };
  const rui = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const dist = (a, i, c) => Math.abs(a[i] - c[0]) + Math.abs(a[i + 1] - c[1]) + Math.abs(a[i + 2] - c[2]);
  /** Cor que mais aparece entre os pontos que passam em serve. */
  function moda(a, n, serve) { const H = new Map(); for (let i = 0; i < n * 4; i += 4) if (a[i + 3] > 200 && serve(i)) { const k = (a[i] >> 6) << 4 | (a[i + 1] >> 6) << 2 | a[i + 2] >> 6, q = H.get(k) || [0, 0, 0, 0]; q[0] += a[i]; q[1] += a[i + 1]; q[2] += a[i + 2]; q[3]++; H.set(k, q); } let m = null; for (const q of H.values()) if (!m || q[3] > m[3]) m = q; return m ? [m[0] / m[3], m[1] / m[3], m[2] / m[3]] : null; }
  /** A arte sem o texto dela, e a cor em que ele estava pintado. */
  function limpa(id, im, w, h, ch) {
    let r = LIMPO.get(ch); if (r) return r; const [c, x] = folha(w, h); x.drawImage(im, 0, 0, w, h); let cor = null;
    if (!SEM.has(id)) for (const [bx, by, bw, bh] of LUGAR[id]) {
      const d = x.getImageData(bx, by, bw, bh), a = d.data, n = bw * bh, fundo = moda(a, n, () => true); if (!fundo) continue; const letra = moda(a, n, (i) => dist(a, i, fundo) > 150) || [225, 215, 195]; cor = cor || letra;
      const M = new Uint8Array(n); for (let i = 0; i < n; i++) if (dist(a, i * 4, fundo) > Math.min(90, dist([...letra], 0, fundo) * .42)) M[i] = 1;
      const b = a.slice(); for (let y = 0; y < bh; y++) for (let k = 0; k < bw; k++) { const i = y * bw + k; if (!M[i]) continue; let q = -1; for (let t = 0; t < 40 && q < 0; t++) { const u = k + Math.round((rui(k + t * 7, y) - .5) * (6 + t * 3)), v = y + Math.round((rui(k, y + t * 5) - .5) * (4 + t)); if (u >= 0 && v >= 0 && u < bw && v < bh && !M[v * bw + u] && a[(v * bw + u) * 4 + 3] > 200) q = v * bw + u; } for (let t = 0; t < 3; t++) b[i * 4 + t] = q < 0 ? fundo[t] : a[q * 4 + t]; b[i * 4 + 3] = a[i * 4 + 3]; }
      d.data.set(b); x.putImageData(d, bx, by);
    }
    r = { c, cor: cor || [214, 206, 190] }; if (LIMPO.size > 80) LIMPO.clear(); LIMPO.set(ch, r); return r;
  }
  /** Quebra o texto em até n linhas parecidas. */
  function linhas(t, n) { const P = t.split(/\s+/).filter(Boolean); if (n < 2 || P.length < 2) return [t.trim()]; n = Math.min(n, P.length); const L = Array.from({ length: n }, () => ""), alvo = t.length / n; let k = 0; for (let i = 0; i < P.length; i++) { if (L[k] && k < n - 1 && (L[k].length + P[i].length / 2 > alvo || P.length - i <= n - 1 - k)) k++; L[k] += (L[k] ? " " : "") + P[i]; } return L.filter(Boolean); }
  // letras no tamanho em que foram desenhadas, da maior para a menor: fora dele o ponto entope. [fonte, corpo, traço]
  const CORPO = [["Quebrada Letreiro", 32, 2], ["Quebrada Letreiro", 16, 1], ["Yoster", 12, 1], ["Pixelzone", 16, 1]].map(([f, t, g]) => ({ f: t + 'px "' + f + '","Pixelzone",monospace', g }));
  const alto = (g, l) => { const m = g.measureText(l); return m.actualBoundingBoxAscent; };
  /** Pinta o texto na arte já esticada (dw = quanto ela alargou). */
  function escreve(x, id, txt, cor, dw) {
    if (!String(txt).trim()) return; for (const [bx, by, bw0, bh, n = 1] of LUGAR[id]) {
      const bw = Math.max(12, bw0 + dw), L = linhas(String(txt).toUpperCase(), n), ah = bh / L.length, [c, g] = folha(bw, bh); g.textBaseline = "alphabetic"; let E = null, largo = 0, folga = 0;
      for (const o of CORPO) { g.font = o.f; E = o; largo = Math.max(...L.map((l) => g.measureText(l).width)); folga = alto(g, "H") - (E.g > 1 ? 1 : 0) <= ah * .95 && (E.g < 2 || L.every((l) => alto(g, l) <= ah + 1)) && largo <= bw - 2; if (folga) break; }
      if (!folga) { E = CORPO[ah >= 15 ? 3 : 2]; g.font = E.f; largo = Math.max(...L.map((l) => g.measureText(l).width)); }
      const H = alto(g, "H"), ap = Math.min(1, (bw - 2) / largo); g.fillStyle = "#fff"; L.forEach((l, i) => { const lw = g.measureText(l).width * ap, X = Math.max(0, Math.round((bw - lw) / 2)), Y = Math.min(bh, Math.round(ah * (i + .5) + H / 2 + (alto(g, l) > H && ah - H > 2 ? 1 : 0))); g.setTransform(ap, 0, 0, 1, X, Y); g.fillText(l, 0, 0); if (E.g > 1) g.fillText(l, 1, 0); });
      const d = g.getImageData(0, 0, bw, bh), a = d.data, sombra = cor[0] + cor[1] + cor[2] > 330; for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 110) { a[i + 3] = 0; continue; } const X = (i >> 2) % bw, Y = (i >> 2) / bw | 0, k = .82 + rui(X >> 1, Y) * .24; if (H > 14 && rui(X >> 2, Y >> 1) > .965) { a[i + 3] = 0; continue; } for (let q = 0; q < 3; q++) a[i + q] = Math.min(255, cor[q] * k); a[i + 3] = 255; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(d, 0, 0); if (sombra) { const [e, y] = folha(bw, bh); y.drawImage(c, 0, 0); y.globalCompositeOperation = "source-in"; y.fillStyle = "rgba(14,10,12,.6)"; y.fillRect(0, 0, bw, bh); x.drawImage(e, bx + 1, by + 1); } x.drawImage(c, bx, by);
    }
  }
  return { LUGAR, limpa, escreve };
})();
