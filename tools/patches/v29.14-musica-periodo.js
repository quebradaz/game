// v29.14: música da partida conforme o período (clima) da partida.
//
// O que muda:
//  - S.period (dia / tarde / noite, vem do relógio do menu ou da roleta) escolhe a trilha:
//      dia   -> audio/trilha-dia.mp3   ("sond de dia")
//      tarde -> audio/trilha-tarde.mp3 ("kebrada song 2")
//      noite -> audio/trilha.mp3       (a trilha de sempre)
//  - A troca é um cruzamento suave (uma some enquanto a outra entra, ~3 s). Entrar e sair da partida segue igual.
//  - As trilhas de dia/tarde só baixam quando forem tocar (preload "metadata"), para não pesar o 1º toque no celular.
//  - sw.js guarda as duas músicas novas no aparelho (offline) e o CACHE sobe de versão.
// Uso: node tools/patches/v29.14-musica-periodo.js index.html   (sobe QZ_VERSION/CACHE para o número seguinte, no mínimo 29.14: a 29.13 é do PR #48)
const fs = require('fs');
const path = require('path');
const F = process.argv[2];
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const c = s.split(a).length - 1;
  if (c !== 1) throw new Error('count ' + c + ' ' + a.slice(0, 90));
  s = s.split(a).join(b);
};

rep(`    T: { amb: { src: "audio/ambiente.mp3", base: 0.85 }, trilha: { src: "audio/trilha.mp3", base: 0.4 } },`,
`    // v29.14: uma trilha por período da partida (noite = a de sempre)
    T: { amb: { src: "audio/ambiente.mp3", base: 0.85 }, trilha: { src: "audio/trilha.mp3", base: 0.4 }, trilha_dia: { src: "audio/trilha-dia.mp3", base: 0.4, lazy: 1 }, trilha_tarde: { src: "audio/trilha-tarde.mp3", base: 0.4, lazy: 1 } },
    xf: 0,
    per() {
      const p = typeof S !== "undefined" && S.period;
      return p === "dia" ? "trilha_dia" : p === "tarde" ? "trilha_tarde" : "trilha";
    },`);
rep(`      a.preload = "auto";
      a.src = T.src;`, `      a.preload = T.lazy ? "metadata" : "auto";
      a.src = T.src;`);
rep(`      const T = this.T[k], mv = k === "trilha" ? MIX.m : MIX.a;
      if (this.want !== k || document.hidden) return 0;
      return T.base * mv * MIX.g * (k === "trilha" && typeof S !== "undefined" && S.mode === "pause" ? 0.5 : 1);`,
`      const T = this.T[k], tr = k.indexOf("trilha") === 0, mv = tr ? MIX.m : MIX.a;
      if (this.want !== k || document.hidden) return 0;
      return T.base * mv * MIX.g * (tr && typeof S !== "undefined" && S.mode === "pause" ? 0.5 : 1);`);
rep(`            T.g.gain.setTargetAtTime(v, ac.currentTime, v > T.lvl ? 0.6 : 0.35);`,
`            // v29.14: troca de trilha por período cruza mais devagar
            const xf = this.xf > Date.now();
            T.g.gain.setTargetAtTime(v, ac.currentTime, v > T.lvl ? xf ? 1.1 : 0.6 : xf ? 0.8 : 0.35);`);
rep(`    set(k) {
      if (k && !this.T[k].a) this.el(k);
      if (this.want === k) return;
      this.want = k;`, `    set(k) {
      if (k === "trilha") k = this.per();
      if (k && !this.T[k].a) this.el(k);
      if (this.want === k) return;
      if (k && this.want && k.indexOf("trilha") === 0 && this.want.indexOf("trilha") === 0) this.xf = Date.now() + 5000;
      this.want = k;`);
// ---------------------------------------------------------------- versão (número seguinte ao que estiver no arquivo)
const vm = /const QZ_VERSION='(\d+)\.(\d+)(?:\.\d+)?';/.exec(s);
if (!vm) throw new Error('QZ_VERSION');
const NV = vm[1] === '29' ? '29.' + Math.max(+vm[2] + 1, 14) : vm[1] + '.' + (+vm[2] + 1);
s = s.replace(vm[0], `const QZ_VERSION='${NV}';`);
rep(/const QZ_NOTE='[^']*';/.exec(s)[0], `const QZ_NOTE='Trilha nova por clima: de dia toca Sond de Dia, de tarde Kebrada Song 2 e de noite a trilha de sempre, com troca suave';`);
fs.writeFileSync(F, s);
const SW = path.join(path.dirname(F), 'sw.js');
let w = fs.readFileSync(SW, 'utf8');
const cm = /const CACHE = "qz-v[^"]*";/.exec(w);
if (!cm) throw new Error('sw CACHE');
w = w.replace(cm[0], `const CACHE = "qz-v${NV}";`);
if (w.indexOf('trilha-dia.mp3') < 0) {
  const b = '"./audio/trilha.mp3", "./audio/ambiente.mp3"';
  if (w.indexOf(b) < 0) throw new Error('sw BASE');
  w = w.replace(b, '"./audio/trilha.mp3", "./audio/trilha-dia.mp3", "./audio/trilha-tarde.mp3", "./audio/ambiente.mp3"');
}
fs.writeFileSync(SW, w);
console.log('ok', NV);
