// v29.20: compartilhar o fim de partida como imagem (1080x1350, recorde + carimbos) para Instagram/WhatsApp.
// Botão COMPARTILHAR no relatório; usa o menu de compartilhar do sistema (celular/PC), senão baixa/copia a imagem.
// O código fica em tools/patches/v29.20-compartilhar/{compartilhar.css,compartilhar.js}; este script só cola os dois.
// Uso: node tools/patches/v29.20-compartilhar.js index.html [versão-nova]   (padrão 29.20)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.20';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== COMPARTILHAR v29.20')) throw new Error('v29.20-compartilhar já aplicado');
const D = path.join(__dirname, 'v29.20-compartilhar');
const css = fs.readFileSync(path.join(D, 'compartilhar.css'), 'utf8'), js = fs.readFileSync(path.join(D, 'compartilhar.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
if (i0 < 0) throw new Error('</head>');
s = s.slice(0, i0) + '<style id="shCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
