// v29.14: música da partida conforme o período (dia/tarde/noite) e som do clima (chuva, tempestade de areia).
//
// O que muda:
//  - S.period (dia / tarde / noite, vem do relógio do menu ou da roleta) escolhe a trilha:
//      dia   -> audio/trilha-dia.mp3   ("sond de dia")
//      tarde -> audio/trilha-tarde.mp3 ("kebrada song 2")
//      noite -> audio/trilha.mp3       (a trilha de sempre)
//  - A troca é um cruzamento suave (uma some enquanto a outra entra, ~3 s). Entrar e sair da partida segue igual.
//  - As trilhas de dia/tarde só baixam quando forem tocar (preload "metadata"), para não pesar o 1º toque no celular.
//  - Som de clima por cima da música, no volume de "ambiente" do mixer (FXV.st.wx da partida):
//      chuva ou tempestade (todos os mapas) -> audio/clima-chuva.mp3 (tempestade um pouco mais alta)
//      areia (tempestade de areia, só na praia) -> audio/clima-areia.mp3
//    Dentro de sala fechada o som de fora fica abafado (mais baixo). Os dois arquivos fazem laço sem emenda.
//  - Clique nos botões de menu (fora da partida): audio/ui-clique.mp3 vai embutido no index.html (base64, ~4 KB),
//    decodificado junto com os sons de power-up, e toca em qualquer botão/cartão clicável dos menus.
//  - sw.js guarda as músicas e os sons de clima no aparelho (offline) e o CACHE sobe de versão.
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
    T: { amb: { src: "audio/ambiente.mp3", base: 0.85 }, trilha: { src: "audio/trilha.mp3", base: 0.4 }, trilha_dia: { src: "audio/trilha-dia.mp3", base: 0.4, lazy: 1 }, trilha_tarde: { src: "audio/trilha-tarde.mp3", base: 0.4, lazy: 1 }, chuva: { src: "audio/clima-chuva.mp3", base: 0.5, lazy: 1, wx: 1 }, areia: { src: "audio/clima-areia.mp3", base: 0.5, lazy: 1, wx: 1 } },
    xf: 0,
    wxk: null,
    wxv: 1,
    // som do clima (camada por cima da música): k = "chuva" / "areia" / null, v = multiplicador (tempestade, dentro de sala)
    wxSet(k, v) {
      if (k && !this.T[k].a) this.el(k);
      this.wxk = k;
      this.wxv = v;
    },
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
      if (T.wx) return this.wxk !== k || document.hidden ? 0 : T.base * this.wxv * MIX.a * MIX.g * (typeof S !== "undefined" && S.mode === "pause" ? 0.5 : 1);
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
rep(`    musApply() {
      MUS.apply();
    },`, `    musApply() {
      MUS.apply();
    },
    // v29.14: som do clima da partida
    musWx(k, v) {
      MUS.wxSet(k, v);
    },`);
rep(`    SFX.mus(S.mode === "play" || S.mode === "pause" ? "trilha" : "amb");
    SFX.musApply();`, `    SFX.mus(S.mode === "play" || S.mode === "pause" ? "trilha" : "amb");
    // v29.14: chuva/tempestade em qualquer mapa, tempestade de areia na praia; abafado dentro de sala
    if (SFX.musWx) {
      const live = S.mode === "play" || S.mode === "pause", wx = live && typeof FXV !== "undefined" ? FXV.st.wx : null;
      const k = wx === "rain" || wx === "storm" ? "chuva" : wx === "sand" ? "areia" : null;
      let v = wx === "storm" ? 1.3 : 1;
      const m = k && MAPS[S.mi], p = S.player;
      if (m && p && indoorAt(m, p.x)) v *= 0.4;
      SFX.musWx(k, v);
    }
    SFX.musApply();`);

// ---------------------------------------------------------------- clique dos botões de menu
const CLK = fs.readFileSync(path.join(path.dirname(F), 'audio', 'ui-clique.mp3')).toString('base64');
rep(`\nconst POWSND = {`, `\n// v29.14: clique dos botões de menu (audio/ui-clique.mp3)\nconst UISND = {"uiclick":"${CLK}"};\nconst POWSND = {`);
rep(`  function powLoad() {
    for (const k in POWSND) decode(POWSND[k], (buf) => {
      if (buf) BUF[k] = [buf];
    });`, `  function powLoad() {
    for (const k in POWSND) decode(POWSND[k], (buf) => {
      if (buf) BUF[k] = [buf];
    });
    for (const k in UISND) decode(UISND[k], (buf) => {
      if (buf) BUF[k] = [buf];
    });`);
rep(`    swap() {`, `    // v29.14: clique de botão de menu
    click() {
      play("uiclick", { cat: "uiclick", max: 2, vol: 0.55, var: 0.04, gap: 0.04 });
    },
    swap() {`);
rep(`["touchend", "click", "keydown"].forEach((ev) => addEventListener(ev, audioUnlock, { passive: true }));`, `["touchend", "click", "keydown"].forEach((ev) => addEventListener(ev, audioUnlock, { passive: true }));
// v29.14: clique em botão de menu (na partida não, para não misturar com o tiroteio)
document.addEventListener("click", (e) => {
  try {
    if (typeof S !== "undefined" && (S.mode === "play" || S.mode === "boot")) return;
    const t = e.target && e.target.closest && e.target.closest("button, .btn, .card, .cpCard, [data-act], [role=button], select, label.sw");
    if (t && !t.disabled) SFX.click();
  } catch (er) {
  }
}, true);`);

// ---------------------------------------------------------------- versão (número seguinte ao que estiver no arquivo)
const vm = /const QZ_VERSION='(\d+)\.(\d+)(?:\.\d+)?';/.exec(s);
if (!vm) throw new Error('QZ_VERSION');
const NV = vm[1] === '29' ? '29.' + Math.max(+vm[2] + 1, 14) : vm[1] + '.' + (+vm[2] + 1);
s = s.replace(vm[0], `const QZ_VERSION='${NV}';`);
rep(/const QZ_NOTE='[^']*';/.exec(s)[0], `const QZ_NOTE='Som novo: música por horário (dia, tarde e noite), barulho de chuva quando chove em qualquer mapa, tempestade de areia na praia e clique nos botões';`);
fs.writeFileSync(F, s);
const SW = path.join(path.dirname(F), 'sw.js');
let w = fs.readFileSync(SW, 'utf8');
const cm = /const CACHE = "qz-v[^"]*";/.exec(w);
if (!cm) throw new Error('sw CACHE');
w = w.replace(cm[0], `const CACHE = "qz-v${NV}";`);
if (w.indexOf('clima-chuva.mp3') < 0) {
  const b = '"./audio/trilha.mp3", "./audio/ambiente.mp3"';
  if (w.indexOf(b) < 0) throw new Error('sw BASE');
  w = w.replace(b, '"./audio/trilha.mp3", "./audio/trilha-dia.mp3", "./audio/trilha-tarde.mp3", "./audio/ambiente.mp3", "./audio/clima-chuva.mp3", "./audio/clima-areia.mp3"');
}
fs.writeFileSync(SW, w);
console.log('ok', NV);
