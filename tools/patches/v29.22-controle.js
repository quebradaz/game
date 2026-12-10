// v29.22: controle (DualSense/Xbox/genérico) no PC e no navegador do PS5: menus pelo foco, partida pelos analógicos.
// O código fica em tools/patches/v29.22-controle/{controle.css,controle.js}; este script só cola os dois no index.html.
// Uso: node tools/patches/v29.22-controle.js index.html [versão-nova]   (padrão 29.22)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.22';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== CONTROLE v29.22')) throw new Error('v29.22-controle já aplicado');
const D = path.join(__dirname, 'v29.22-controle');
const css = fs.readFileSync(path.join(D, 'controle.css'), 'utf8'), js = fs.readFileSync(path.join(D, 'controle.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
if (i0 < 0) throw new Error('</head>');
s = s.slice(0, i0) + '<style id="gpCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Agora dá pra jogar com controle: DualSense ou Xbox no PC e no navegador do PS5'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
