// v29.15: vídeo novo no fundo do menu (enviado pelo dono: a cidade sob ataque, helicóptero, fogo; 14 s em loop sem
// corte, o fim funde no começo). Sai a linha do tempo das quebradas (TITLE.VID.ids) e o selo "AGORA NA QUEBRADA"
// volta a mostrar o período (dia/tarde/noite) do relógio do menu, que é o que a partida usa.
// Arquivos: media/menu/menu-fundo.mp4 (H.264 1280x720, sem som) e .webm (VP9).
// Uso: node tools/patches/v29.15-menu-video.js index.html
const fs = require('fs'), path = require('path');
const F = process.argv[2];
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error('count ' + c + ' ' + a.slice(0, 70)); s = s.replace(a, b); };
rep('VID: {"passo":4.25,"fus":1.25,"ids":["adega","lava","quadra","laje","cristo","copa","lapa"]},', 'VID: {"passo":14,"fus":1,"ids":[]},');
rep(`    const V = this.VID, v = $("tVid"), i = Math.floor((v.currentTime + V.fus / 2) / V.passo) % V.ids.length, id = V.ids[i];`,
`    const V = this.VID, v = $("tVid");
    if (!V.ids.length) {
      // v29.15: vídeo sem quebradas: o selo mostra o período do relógio do menu
      if (this.vcur === this.cur) return;
      this.vcur = this.cur;
      const b = $("tPeriod");
      b.textContent = CONFIG.periods[this.cur].label;
      b.style.color = { dia: "#ffd84a", tarde: "#ff9a3c", noite: "#8ab8ff" }[this.cur];
      return;
    }
    const i = Math.floor((v.currentTime + V.fus / 2) / V.passo) % V.ids.length, id = V.ids[i];`);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='29.15'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v29.15";'));
console.log('ok', m[1], '-> 29.15');
