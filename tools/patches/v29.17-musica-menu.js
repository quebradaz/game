// v29.17: música nova do menu ("MENU KEBRADA"), em laço.
//
// O que muda:
//  - O canal "amb" (tudo fora da partida: menus, loja, perfil, sala) toca audio/menu.mp3 no lugar da ambiência antiga
//    (audio/ambiente.mp3 sai do jogo). Nivelada a -16,5 LUFS como as trilhas, laço sem corte (fim cruza no começo).
//  - Como agora é música, segue o volume de "trilha" do mixer (antes seguia "ambiente").
//  - A intro do menu (v29.16) continua segurando a música até acabar.
//  - sw.js guarda menu.mp3 no lugar de ambiente.mp3.
// Uso: node tools/patches/v29.17-musica-menu.js index.html   (sobe QZ_VERSION/CACHE para o número seguinte, no mínimo 29.17)
const fs = require('fs');
const path = require('path');
const F = process.argv[2];
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const c = s.split(a).length - 1;
  if (c !== 1) throw new Error('count ' + c + ' ' + a.slice(0, 90));
  s = s.split(a).join(b);
};
rep(`amb: { src: "audio/ambiente.mp3", base: 0.85 }`, `amb: { src: "audio/menu.mp3", base: 0.42 }`);
rep(`const T = this.T[k], tr = k.indexOf("trilha") === 0, mv = tr ? MIX.m : MIX.a;`,
  `const T = this.T[k], tr = k.indexOf("trilha") === 0, mv = tr || k === "amb" ? MIX.m : MIX.a;`);

const vm = /const QZ_VERSION='(\d+)\.(\d+)(?:\.\d+)?';/.exec(s);
if (!vm) throw new Error('QZ_VERSION');
const NV = vm[1] === '29' ? '29.' + Math.max(+vm[2] + 1, 17) : vm[1] + '.' + (+vm[2] + 1);
s = s.replace(vm[0], `const QZ_VERSION='${NV}';`);
rep(/const QZ_NOTE='[^']*';/.exec(s)[0], `const QZ_NOTE='Música nova no menu: MENU KEBRADA tocando em loop';`);
fs.writeFileSync(F, s);
const SW = path.join(path.dirname(F), 'sw.js');
let w = fs.readFileSync(SW, 'utf8');
const cm = /const CACHE = "qz-v[^"]*";/.exec(w);
if (!cm) throw new Error('sw CACHE');
w = w.replace(cm[0], `const CACHE = "qz-v${NV}";`);
if (w.indexOf('"./audio/ambiente.mp3"') >= 0) w = w.replace('"./audio/ambiente.mp3"', '"./audio/menu.mp3"');
if (w.indexOf('menu.mp3') < 0) throw new Error('sw BASE');
fs.writeFileSync(SW, w);
console.log('ok', NV);
