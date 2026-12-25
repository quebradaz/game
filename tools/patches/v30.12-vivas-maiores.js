// v30.12: a arma com skin animada aparece grande no palco do ARMÁRIO e cresce na mão.
// - Palco: a conta do tamanho usava a imagem inteira, com a folga onde passam fogo, olhos e asas; no celular a pistola ficava minúscula.
//   Agora a medida é a do que aparece de verdade nos quadros, e o centro também.
// - Na mão quem aumenta é o noir (PINTURA.aumento, poses.js e ponte.js). Aqui só o clarão do tiro vai para a ponta da arma maior.
//   A bala, o dano e a parede continuam medidos do mesmo ponto de antes.
// Uso, na raiz: node tools/patches/v30.12-vivas-maiores.js index.html [versão-nova]
const fs = require('fs');
const F = process.argv[2] || 'index.html', V = process.argv[3] || '30.12';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('function encheViva(')) throw new Error('v30.12-vivas-maiores já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 90)); s = s.replace(a, () => b); };

rep(`  function palco() {
    if (!R) return;`, `  /** o que aparece da arma animada: a caixa dos pontos pintados em pelo menos um de cada seis quadros (faísca solta não conta) */
  const CAIXAS = new WeakMap();
  function caixaViva(im) {
    let b = CAIXAS.get(im);
    if (b) return b;
    const w = im.width, h = im.height, q = im.__an.q, n = new Uint8Array(w * h), pede = Math.max(1, q.length / 6);
    for (const f of q) { const d = f.getContext("2d").getImageData(0, 0, w, h).data; for (let i = 0; i < n.length; i++) if (d[i * 4 + 3] > 40) n[i]++; }
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0; i < n.length; i++) if (n[i] >= pede) { const x = i % w, y = i / w | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
    b = x1 > x0 ? [x0, y0, x1, y1] : [0, 0, w, h];
    CAIXAS.set(im, b);
    return b;
  }
  /** arma animada no palco: enche o espaço com o que se vê dela; a folga em volta passa da beira sem encolher a arma */
  function encheViva(c, im, mw, mh, mx) {
    desenha(c, im, im.width, im.height, 1);
    const [x0, y0, x1, y1] = caixaViva(im), p = window.devicePixelRatio || 1, s = Math.max(1, Math.floor(Math.min(mx, mw / (x1 - x0), mh / (y1 - y0)) * p) / p);
    c.style.cssText = "position:absolute;width:" + im.width * s + "px;height:" + im.height * s + "px;left:calc(50% - " + (x0 + x1) / 2 * s + "px);top:calc(50% - " + (y0 + y1) / 2 * s + "px)";
  }
  function palco() {
    if (!R) return;`);
rep(`    desenha(cv, im, Math.max(120, box.width * 0.86), Math.max(60, box.height * 0.8), 12);`, `    if (im && im.__an && ARM.pele && ARM.pele.viva(s)) encheViva(cv, im, Math.max(120, box.width * 0.96), Math.max(60, box.height * 0.96), 12);
    else { cv.style.cssText = ""; desenha(cv, im, Math.max(120, box.width * 0.86), Math.max(60, box.height * 0.8), 12); }`);
rep(`  muzzleFlash(w2.id, W.kind, mx, my, gp.a);`, `  const naPonta = gp.sobra && mx === gp.muz[0] ? gp.sobra : [0, 0];
  muzzleFlash(w2.id, W.kind, mx + naPonta[0], my + naPonta[1], gp.a);`);
rep(`    let mx = b.x + b.face * 16, my = b.y - 40, hand = null;`, `    let mx = b.x + b.face * 16, my = b.y - 40, hand = null, sobra = [0, 0];`);
rep(`mx = gp.muz[0]; my = gp.muz[1]; hand = gp.hand; }`, `mx = gp.muz[0]; my = gp.muz[1]; hand = gp.hand; sobra = gp.sobra || sobra; }`);
rep(`    muzzleFlash(id, w.kind, mx, my, a);`, `    muzzleFlash(id, w.kind, mx + sobra[0], my + sobra[1], a);`);

const m = s.match(/QZ_VERSION\s*=\s*['"]([\d.]+)['"]/);
s = s.split(m[0]).join(m[0].replace(m[1], V));
s = s.replace(/const QZ_NOTE\s*=\s*(['"]).*?\1/, () => 'const QZ_NOTE="As skins de arma animadas ficaram maiores no ARMÁRIO e na mão"');
fs.writeFileSync(F, s);
console.log('ok', m[1], '->', V, '(agora: node tools/noir/monta.js)');
