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
//    Dentro de sala fechada o som de fora fica abafado (bem mais baixo).
//  - Clima vivo: muda no começo das rodadas (agenda pela semente da partida, igual no online), entra e sai aos poucos
//    (~10 s), tempestade e tempestade de areia duram 3 rodadas, e areia/véu do clima não entram em ambiente interno. Os dois arquivos fazem laço sem emenda.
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
      let v = (wx === "storm" ? 1.3 : 1) * FXV.st.k;
      const m = k && MAPS[S.mi], p = S.player;
      if (m && p && indoorAt(m, p.x)) v *= 0.18;
      SFX.musWx(k, v);
    }
    SFX.musApply();`);

// ---------------------------------------------------------------- clima vivo: muda entre as rodadas, entra e sai aos poucos
// Agenda do clima da partida inteira, igual para todos no online (vem da semente da partida): tempo bom 2-4 rodadas,
// chuva 2-3 rodadas, tempestade e tempestade de areia (praia) exatamente 3 rodadas. Clima só troca no começo de rodada
// e nunca de uma vez: st.k (força 0-1) sobe ou desce em ~10 s; a chuva acaba afinando até parar.
rep(`  const st = { wx: "clear", flash: 0, bolt: 8, pts: null, gust: 0, sand: [], beach: 0, force: null };`,
`  const st = { wx: "clear", flash: 0, bolt: 8, pts: null, gust: 0, sand: [], beach: 0, force: null, k: 0, tk: 0, next: null, plan: null, rd: 0 };
  // v29.14: agenda do clima por rodada (plan[n] = clima da rodada n)
  function plan(seed, beach, night) {
    const R = RNG(seed >>> 0), out = [null];
    let w = R() < 0.42 + night ? beach ? R() < 0.5 ? "sand" : R() < 0.5 ? "storm" : "rain" : R() < 0.55 ? "rain" : "storm" : "clear";
    while (out.length < 120) {
      const len = w === "storm" || w === "sand" ? 3 : w === "rain" ? 2 + (R() * 2 | 0) : 2 + (R() * 3 | 0);
      for (let i = 0; i < len; i++) out.push(w);
      w = w !== "clear" ? "clear" : beach ? R() < 0.45 ? "sand" : R() < 0.55 ? "rain" : "storm" : R() < 0.6 + night ? "rain" : "storm";
    }
    return out;
  }
  // v29.14: começo de rodada n: troca o clima aos poucos
  function round(n) {
    st.rd = n;
    if (!st.plan || st.force) return;
    const w = st.plan[Math.min(n, st.plan.length - 1)] || "clear";
    if (w === (st.next || st.wx)) {
      if (!st.next) st.tk = w === "clear" ? 0 : 1;
      return;
    }
    if (st.wx === "clear") {
      st.wx = w;
      st.k = 0;
      st.tk = 1;
      st.next = null;
      AMB.wet = wet() ? 1 : 0;
    } else {
      st.next = w;
      st.tk = 0;
    }
  }`);
rep(`    st.wx = st.force || (st.beach ? r < 0.4 ? "sand" : r < 0.52 ? "storm" : r < 0.64 ? "rain" : "clear" : r < 0.22 + night ? "rain" : r < 0.36 + night ? "storm" : "clear");
    st.flash = 0;`, `    st.wx = st.force || (st.beach ? r < 0.4 ? "sand" : r < 0.52 ? "storm" : r < 0.64 ? "rain" : "clear" : r < 0.22 + night ? "rain" : r < 0.36 + night ? "storm" : "clear");
    // v29.14: o clima segue a agenda da partida (rodada 1 já começa nela, na força toda)
    st.plan = plan(((S.matchSeed || 3) ^ 0x5bd1e995) + (m && m.id ? m.id.length * 131 : 0), st.beach, night);
    if (!st.force) st.wx = st.plan[1];
    st.k = st.tk = st.wx === "clear" ? 0 : 1;
    st.next = null;
    st.rd = 1;
    st.flash = 0;`);
rep(`  function update(dt) {
    st.gust = 0.5 + 0.5 * Math.sin(S.t * 0.7) * Math.sin(S.t * 0.23 + 1.3);`, `  function update(dt) {
    st.gust = 0.5 + 0.5 * Math.sin(S.t * 0.7) * Math.sin(S.t * 0.23 + 1.3);
    // v29.14: rodada nova troca o clima (vale também para o convidado do online, que recebe S.round pela rede)
    if (S.round && S.round !== st.rd) round(S.round);
    st.k += clamp(st.tk - st.k, -dt / 10, dt / 10);
    if (st.next && st.k <= 0.01) {
      st.wx = st.next;
      st.next = null;
      st.k = 0;
      st.tk = st.wx === "clear" ? 0 : 1;
      AMB.wet = wet() ? 1 : 0;
    }`);
rep(`    if (st.wx === "storm") {
      st.bolt -= dt;`, `    if (st.wx === "storm" && st.k > 0.6) {
      st.bolt -= dt;`);
rep(`    const n = QUAL.tier === 2 ? 0 : Math.round((st.wx === "sand" ? 120 : st.beach ? 18 : 0) * (fxReduced() ? 0.5 : 1) * (QUAL.tier ? 0.6 : 1));`,
`    const n = QUAL.tier === 2 ? 0 : Math.round((st.wx === "sand" ? 18 + 102 * st.k : st.beach ? 18 : 0) * (fxReduced() ? 0.5 : 1) * (QUAL.tier ? 0.6 : 1));`);
// céu: sol, véu e nuvens pesadas seguem a força do clima
rep(`    const p = per(), s = SKY[p], heavy = wet() || st.wx === "sand";
    if (!heavy || p === "noite") {
      const b = bodySpr(p);
      g2.globalAlpha = heavy ? 0.45 : 1;`, `    const p = per(), s = SKY[p], heavy = wet() || st.wx === "sand", K = heavy ? st.k : 0;
    if (!heavy || p === "noite" || K < 0.99) {
      const b = bodySpr(p);
      g2.globalAlpha = 1 - K * (p === "noite" ? 0.55 : 1);`);
rep(`    if (heavy) {
      g2.fillStyle = st.wx === "sand" ? "rgba(190,150,90,.34)" : p === "noite" ? "rgba(10,8,24,.45)" : "rgba(70,80,100,.4)";
      g2.fillRect(0, 0, VW, G0);
    }
    const cl = cloudSpr(p, heavy), w = (AMB.wind || 1) * (st.wx === "storm" ? 3 : 1);
    if (QFX.parallax()) {
      g2.globalAlpha = 0.6;
      tile(g2, cl, S.t * 3 * w + camX * 0.04 + 300, 34, 640);
      g2.globalAlpha = 0.95;
      tile(g2, cl, S.t * 7 * w + camX * 0.08, 2, 640);`, `    if (heavy) {
      g2.globalAlpha = K;
      g2.fillStyle = st.wx === "sand" ? "rgba(190,150,90,.34)" : p === "noite" ? "rgba(10,8,24,.45)" : "rgba(70,80,100,.4)";
      g2.fillRect(0, 0, VW, G0);
      g2.globalAlpha = 1;
    }
    const w = (AMB.wind || 1) * (st.wx === "storm" ? 1 + 2 * K : 1);
    if (QFX.parallax()) {
      // v29.14: nuvem leve some enquanto a pesada chega (e o contrário quando o tempo abre)
      for (const [cl, f] of heavy && K < 0.99 ? [[cloudSpr(p, 0), 1 - K], [cloudSpr(p, 1), K]] : [[cloudSpr(p, heavy), 1]]) {
        if (f < 0.01) continue;
        g2.globalAlpha = 0.6 * f;
        tile(g2, cl, S.t * 3 * w + camX * 0.04 + 300, 34, 640);
        g2.globalAlpha = 0.95 * f;
        tile(g2, cl, S.t * 7 * w + camX * 0.08, 2, 640);
      }`);
rep(`    const p = per(), k = wet() ? 0.4 : REFL[p] || 0.3;`, `    const p = per(), k0 = REFL[p] || 0.3, k = wet() ? k0 + (0.4 - k0) * st.k : k0;`);
rep(`    const s = SKY[p], a = s.rayA * (wet() ? 0.25 : st.wx === "sand" ? 0.6 : 1) * (0.8 + 0.2 * Math.sin(S.t * 0.5));`,
`    const s = SKY[p], a = s.rayA * (1 - st.k * (wet() ? 0.75 : st.wx === "sand" ? 0.4 : 0)) * (0.8 + 0.2 * Math.sin(S.t * 0.5));`);
// areia e véu do clima só onde é céu aberto (mesma linha onde a chuva para): nada dentro de casa
rep(`  function post(g2) {
    const p = per(), s = SKY[p];
    if (st.sand.length) {
      const d = AMB.wind > 0 ? 1 : -1;
      for (const q of st.sand) {
        g2.globalAlpha = 0.25 + q.s * 0.45;
        g2.fillStyle = q.s > 0.6 ? "#f2d9a0" : q.s > 0.3 ? "#d9b46a" : "#b08a4a";
        g2.fillRect(Math.round(q.x), Math.round(q.y), q.l * d, 1);
      }
      g2.globalAlpha = 1;
    }
    if (st.wx === "sand") {
      g2.fillStyle = "rgba(214,172,98," + (0.08 + 0.12 * st.gust).toFixed(3) + ")";
      g2.fillRect(0, 0, VW, VH);
    } else if (wet()) {
      g2.fillStyle = p === "noite" ? "rgba(20,26,60,.12)" : "rgba(60,76,104,.16)";
      g2.fillRect(0, 0, VW, VH);
    }`, `  // v29.14: recorta o desenho para a parte da tela a céu aberto (até onde a chuva desce em cada coluna)
  function openClip(g2) {
    const m = MAPS[S.mi];
    if (!m || typeof rainFloor !== "function") return 0;
    const camX = S.cam ? S.cam.x : 0, stp = 8;
    g2.beginPath();
    let x0 = 0, f0 = rainFloor(m, camX);
    for (let x = stp; x <= VW + stp; x += stp) {
      const f = x <= VW ? rainFloor(m, camX + x) : -1;
      if (f !== f0) {
        g2.rect(x0, 0, x - x0, f0 >= G0 ? VH : f0);
        x0 = x;
        f0 = f;
      }
    }
    g2.clip();
    return 1;
  }
  function post(g2) {
    const p = per(), s = SKY[p];
    if (st.sand.length || st.k > 0.01 && (st.wx === "sand" || wet())) {
      g2.save();
      openClip(g2);
      if (st.sand.length) {
        const d = AMB.wind > 0 ? 1 : -1;
        for (const q of st.sand) {
          g2.globalAlpha = 0.25 + q.s * 0.45;
          g2.fillStyle = q.s > 0.6 ? "#f2d9a0" : q.s > 0.3 ? "#d9b46a" : "#b08a4a";
          g2.fillRect(Math.round(q.x), Math.round(q.y), q.l * d, 1);
        }
        g2.globalAlpha = 1;
      }
      g2.globalAlpha = st.k;
      if (st.wx === "sand") {
        g2.fillStyle = "rgba(214,172,98," + (0.08 + 0.12 * st.gust).toFixed(3) + ")";
        g2.fillRect(0, 0, VW, VH);
      } else if (wet()) {
        g2.fillStyle = p === "noite" ? "rgba(20,26,60,.12)" : "rgba(60,76,104,.16)";
        g2.fillRect(0, 0, VW, VH);
      }
      g2.restore();
    }`);
rep(`  return { st, SKY, reset, update, sky, ground, post, wet, set: (w) => { st.force = w || null; st.wx = w || "clear"; AMB.wet = wet() ? 1 : 0; st.sand.length = 0; } };`,
`  return { st, SKY, reset, update, sky, ground, post, wet, round, set: (w) => { st.force = w || null; st.wx = w || "clear"; st.k = st.tk = st.wx === "clear" ? 0 : 1; st.next = null; AMB.wet = wet() ? 1 : 0; st.sand.length = 0; } };`);
// chuva: gotas acompanham a força do clima
rep(`    const n2 = Math.round((fxReduced() ? 35 : 70) * (FXV.st.wx === "storm" ? 2 : 1) * (QUAL.tier >= 2 ? 0.6 : 1));`,
`    const n2 = Math.round((fxReduced() ? 35 : 70) * (FXV.st.wx === "storm" ? 2 : 1) * (QUAL.tier >= 2 ? 0.6 : 1) * FXV.st.k);`);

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
