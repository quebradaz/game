// v29.18: tela de carregamento só com o Z do logo e a legenda "O jogo está baixando..." (pedido do dono: sem barra,
// sem tela de download). O Z (tools/patches/v29.18-carregando/z.png, 8 KB, tirado do logo do jogo) vai embutido no
// HTML logo no começo, para aparecer antes do resto baixar. qzLoadStep continua existindo (o jogo chama), mas não
// mexe mais em barra nem troca a legenda.
// Uso: node tools/patches/v29.18-carregando.js index.html [versão-antiga]
const fs = require('fs'), path = require('path');
const F = process.argv[2], OLD = process.argv[3];
let s = fs.readFileSync(F, 'utf8');
if (s.includes('id="qlZ"')) throw new Error('v29.18-carregando já aplicado');
const z = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'v29.18-carregando/z.png')).toString('base64');
const a = s.indexOf('<div id="qzLoad"'), b = s.indexOf('</script>', s.indexOf("window.qzLoadStep=function")) + '</script>'.length;
if (a < 0 || b < a) throw new Error('qzLoad não achado');
const novo = `<div id="qzLoad" style="position:fixed;inset:0;z-index:9500;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;background:radial-gradient(ellipse at 50% 42%,#1e1432,#0d0b14 70%);color:#e8e4d8;transition:opacity .4s">
<style>#qlZ{width:min(30vw,22vh,150px);height:auto;image-rendering:pixelated;filter:drop-shadow(4px 5px 0 #000);animation:qlZ 1.3s cubic-bezier(.3,1.6,.5,1) infinite;transform-origin:50% 70%}
@keyframes qlZ{0%,55%,100%{transform:scale(1) rotate(0)}62%{transform:scale(1.08) rotate(-2deg)}72%{transform:scale(.97) rotate(1deg)}}
#qlTx{font:600 15px/1.2 system-ui,sans-serif;letter-spacing:1px;color:#cfc8da;text-shadow:2px 2px 0 #000}
#qlTx i{display:inline-block;animation:qlD 1.2s steps(4) infinite;width:1.2em;text-align:left;overflow:hidden;vertical-align:bottom;font-style:normal}
@keyframes qlD{0%{width:0}100%{width:1.2em}}
@media (prefers-reduced-motion:reduce){#qlZ,#qlTx i{animation:none}}</style>
<img id="qlZ" alt="Quebrada Z" src="${z}">
<span id="qlTx">O jogo está baixando<i>...</i></span></div>
<script>window.qzLoadStep=function(){};</script>`;
s = s.slice(0, a) + novo + s.slice(b);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (OLD && m[1] !== OLD) throw new Error('versão atual ' + m[1] + ' != ' + OLD);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='29.18'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v29.18";'));
console.log('ok', m[1], '-> 29.18');
