// v29.16: tela de entrada ("toque pra entrar") + intro em vídeo feita no Remotion (media/intro), menu principal novo
// ("o muro da quebrada": placas com ícones pixel, etiquetas vivas, respingo no toque, profundidade com o mouse, logo
// animado com o Z separado) na escala do print de referência do PC, e carimbos na partida (na cabeça, na mão, sequência).
// O código fica em tools/patches/v29.16-menu/{menu.css,menu.js}; este script só cola os dois no index.html.
// Os IDs e os onclick dos botões não mudam (online/sala/convite seguem iguais): o menu só move e decora os botões.
// Uso: node tools/patches/v29.16-menu-intro.js index.html [versão-antiga]
const fs = require('fs'), path = require('path');
const F = process.argv[2], OLD = process.argv[3];
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== MENU v29.16')) throw new Error('v29.16-menu-intro já aplicado');
const D = path.join(__dirname, 'v29.16-menu');
const css = fs.readFileSync(path.join(D, 'menu.css'), 'utf8'), js = fs.readFileSync(path.join(D, 'menu.js'), 'utf8');
const one = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error('count ' + c + ' ' + a.slice(0, 60)); s = s.replace(a, b); };
one('</head>', '<style id="qmCss">\n' + css + '</style>\n</head>');
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
if (OLD && m[1] !== OLD) throw new Error('versão atual ' + m[1] + ' != ' + OLD);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='29.16'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v29.16";'));
console.log('ok', m[1], '-> 29.16');
