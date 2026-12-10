// v29.21: desafio do dia. Mesma quebrada e semente pra todo mundo (servidor sorteia pela data), ranking só do dia.
// Placa no menu embaixo da diária e painel com mapa, horário, ranking e JOGAR O DESAFIO (solo, sem bots).
// Regras no servidor: supabase/migrations/v29_21_desafio.sql. Código em tools/patches/v29.21-desafio/{desafio.css,desafio.js}.
// Uso: node tools/patches/v29.21-desafio.js index.html [versão-nova]   (padrão 29.21)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.21';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== DESAFIO DO DIA v29.21')) throw new Error('v29.21-desafio já aplicado');
const D = path.join(__dirname, 'v29.21-desafio');
const css = fs.readFileSync(path.join(D, 'desafio.css'), 'utf8'), js = fs.readFileSync(path.join(D, 'desafio.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
if (i0 < 0) throw new Error('</head>');
s = s.slice(0, i0) + '<style id="dsCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
