// v29.22: tira a arte, as fontes e os sons de dentro do index.html (era ~6 MB, quase tudo base64).
// Cada imagem/fonte/som grande vira um arquivo em media/a/<hash>.<ext> e o index passa a apontar para ele.
// O nome é o hash do conteúdo: arquivo que não mudou continua com o mesmo nome e o navegador reaproveita o
// que já baixou; a cada versão nova só o index.html (bem menor) desce de novo.
// - data:...;base64 de imagens e fontes (>= 3 KB) em qualquer lugar do index -> caminho "media/a/x.webp"
// - ZSND / POWSND / UISND (mp3 em base64) -> caminhos; o decode do SFX busca o arquivo quando é caminho
// - loadSprites tenta de novo (até 4x) se uma imagem falhar, em vez de travar o carregamento
// Pode rodar de novo: só tira o que ainda estiver embutido (patches novos que colarem arte voltam a sair).
// Uso: node tools/patches/v29.23-arte-fora.js index.html [versão-nova]   (padrão 29.22)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const F = process.argv[2], V = process.argv[3] || '29.22';
const ROOT = path.dirname(path.resolve(F)), OUT = path.join(ROOT, 'media', 'a');
fs.mkdirSync(OUT, { recursive: true });
let s = fs.readFileSync(F, 'utf8');
const before = Buffer.byteLength(s);
const EXT = { 'image/png': 'png', 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'font/ttf': 'ttf', 'font/woff': 'woff', 'font/woff2': 'woff2', 'audio/mpeg': 'mp3' };
let nFiles = 0, nBytes = 0;
const seen = new Set();
function put(b64, ext) {
  const buf = Buffer.from(b64, 'base64'), h = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 12), name = h + '.' + ext;
  if (!seen.has(name)) { seen.add(name); fs.writeFileSync(path.join(OUT, name), buf); nFiles++; nBytes += buf.length; }
  return 'media/a/' + name;
}
// 1) imagens e fontes em data URI
s = s.replace(/data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]{3000,})/g, (m, mime, b) => EXT[mime] ? put(b, EXT[mime]) : m);
// 2) sons em base64 puro (objetos de uma linha só)
let nSnd = 0;
for (const name of ['ZSND', 'POWSND', 'UISND']) {
  const re = new RegExp('^const ' + name + ' = (\\{.*\\});$', 'm'), m = re.exec(s);
  if (!m) { console.log('aviso: ' + name + ' não achado'); continue; }
  const o = JSON.parse(m[1]);
  const conv = (v) => typeof v === 'string' && v.length > 200 && !v.startsWith('media/') ? (nSnd++, put(v, 'mp3')) : v;
  for (const k in o) o[k] = Array.isArray(o[k]) ? o[k].map(conv) : conv(o[k]);
  s = s.slice(0, m.index) + 'const ' + name + ' = ' + JSON.stringify(o) + ';' + s.slice(m.index + m[0].length);
}
// 3) decode do SFX aceita caminho de arquivo
const DEC = '  function decode(b, ok) {\n    try {\n      const p = ac.decodeAudioData(b64buf(b), ok, () => ok(null));';
if (s.includes(DEC)) {
  s = s.replace(DEC, '  function decode(b, ok) {\n    if (typeof b === "string" && b.slice(0, 6) === "media/") {\n' +
    '      fetch(b).then((r) => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then((ab) => {\n' +
    '        const p = ac.decodeAudioData(ab, ok, () => ok(null));\n        if (p && p.catch) p.catch(() => {});\n      }).catch(() => ok(null));\n      return;\n    }\n' + DEC.slice(DEC.indexOf('\n') + 1));
} else if (!s.includes('b.slice(0, 6) === "media/"')) throw new Error('decode do SFX não achado');
// 4) loadSprites: imagem que falhar tenta de novo
const LS = 'function loadSprites(cb) {\n';
if (s.includes(LS) && !s.includes('const imgTry = ')) {
  const a = s.indexOf(LS), b = s.indexOf('\nfunction drawSheet(', a);
  let body = s.slice(a + LS.length, b);
  body = body.replace(/im\.src = ([^;\n]+);/g, 'imgTry(im, $1);');
  s = s.slice(0, a) + LS + '  const imgTry = (im, src) => { let t = 0; im.onerror = () => { if (t++ < 4) setTimeout(() => { im.src = src + (src.indexOf("?") < 0 ? "?r=" : "&r=") + t; }, 700 * t); }; im.src = src; };\n' + body + s.slice(b);
}
// versão
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='O jogo abre mais rápido: arte e sons agora vêm separados e ficam guardados no aparelho'");
fs.writeFileSync(F, s);
const sw = path.join(ROOT, 'sw.js');
if (fs.existsSync(sw)) {
  let w = fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";');
  w = w.replace('/\\.(png|webp|mp3|webmanifest|html)$/', '/\\.(png|webp|jpg|gif|mp3|ttf|woff2?|webmanifest|html)$/');
  fs.writeFileSync(sw, w);
}
console.log('ok', m[1], '->', V, '| arquivos', nFiles, '(' + (nBytes / 1e6).toFixed(2) + ' MB), sons', nSnd, '| index', (before / 1e6).toFixed(2), '->', (Buffer.byteLength(s) / 1e6).toFixed(2), 'MB');
