// v29.19: recompensa diária com sequência. Placa no menu ("PEGAR DIA N" / "VOLTA AMANHÃ" com relógio) e painel com
// os 7 dias; o prêmio sai do baú animado. Regras no servidor: supabase/migrations/v29_19_diaria.sql (daily_info, daily_claim).
// Funciona com o menu antigo e com o menu novo v29.16 (a placa se posiciona pelo quadro "AGORA NA QUEBRADA").
// O código fica em tools/patches/v29.19-diaria/{diaria.css,diaria.js}; este script só cola os dois no index.html.
// Uso: node tools/patches/v29.19-diaria.js index.html [versão-nova]   (padrão 29.19)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.19';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== DIÁRIA v29.19')) throw new Error('v29.19-diaria já aplicado');
const D = path.join(__dirname, 'v29.19-diaria');
const css = fs.readFileSync(path.join(D, 'diaria.css'), 'utf8'), js = fs.readFileSync(path.join(D, 'diaria.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
if (i0 < 0) throw new Error('</head>');
s = s.slice(0, i0) + '<style id="dyCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
