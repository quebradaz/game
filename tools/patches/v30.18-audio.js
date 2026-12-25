// v30.18: o som para de cortar e engasgar com muito tiro e muito zumbi na tela.
// 1) cada som que acaba solta as suas ligações na hora (eram umas 100 peças novas por segundo na cena cheia; o Safari pode segurar as velhas);
// 2) volume só é agendado quando muda (eram umas 240 ordens por segundo que nunca saíam da fila);
// 3) celular: eco leve, posições de lado compartilhadas e limite de sons ao mesmo tempo; no PC fica completo;
// 4) o fim do tiro anterior some aos poucos em vez de ser cortado, e a saída não estoura mais.
// Uso, na raiz: node tools/patches/v30.18-audio.js index.html [versão-nova]   e depois: node tools/noir/monta.js
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.18";
let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
const NOTA = "O som não corta nem engasga mais quando tem muito tiro e muito zumbi na tela.";
s = s.replace(/const QZ_VERSION='[^']*';/, () => "const QZ_VERSION='" + V + "';").replace(/const QZ_NOTE="[^"]*";/, () => 'const QZ_NOTE="' + NOTA + '";');

// ---------- ferramentas do som ----------
// trilha pausada antes de carregar rejeita o play() com AbortError: não é som bloqueado, não pode desligar as outras
rep(`if (p && p.then) p.then(after, () => {
          this.unlocked = 0;
        });`, `if (p && p.then) p.then(after, (e) => {
          if (!e || e.name !== "AbortError") this.unlocked = 0;
        });`);
rep(`  function mkNoise(ctx, sec) {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * sec), ctx.sampleRate), d`, `  /** celular e tablet: menos conta de som ao mesmo tempo. O PC fica completo */
  const leve = () => typeof DEVP !== "undefined" && DEVP.kind !== "pc";
  let ativos = 0;
  /** Som que acaba solta as ligações dele. Sem isto o Safari pode seguir passando pelas velhas (WebKit 222098), e o som engasga. */
  function solta(s, ...nos) {
    ativos++;
    s.addEventListener("ended", () => {
      ativos--;
      for (const n of [s, ...nos]) try { n.disconnect(); } catch (e) {}
    }, { once: true });
  }
  /** Cabe mais um som? Só o celular tem limite; o que é enfeite (passo de zumbi, cápsula, ricochete) para antes */
  const ENFEITE = { zpasso: 1, casing: 1, ric: 1, roupa: 1, fall: 1, longe: 1 };
  const cabe = (cat) => !leve() || ativos < (ENFEITE[cat] ? 14 : 24);
  /** Leva um volume (ou outro valor) até v em tc segundos. Só agenda quando muda: ordem repetida fica na fila do navegador para sempre. */
  const ULT = new WeakMap();
  function mira(par, v, tc) {
    const u = ULT.get(par);
    if (u === v || u !== void 0 && v !== 0 && Math.abs(v - u) < 0.015 * Math.max(Math.abs(v), Math.abs(u))) return;
    ULT.set(par, v);
    par.setTargetAtTime(v, ac.currentTime, tc);
  }
  function mkNoise(ctx, sec) {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * sec), ctx.sampleRate), d`);
rep(`({ latencyHint: "interactive" });`, `({ latencyHint: leve() ? "balanced" : "interactive" });`);

// ---------- música: só fica ligada na saída enquanto toca, e volume só quando muda ----------
rep(`        T.n.connect(T.g);
        T.g.connect(ac.destination);
        T.a.volume = 1;`, `        T.n.connect(T.g);
        T.a.volume = 1;`);
rep(`            T.g.gain.setTargetAtTime(v, ac.currentTime, v > T.lvl ? xf ? 1.1 : 0.6 : xf ? 0.8 : 0.35);`, `            if (v > 0 && !T.lig) { T.g.connect(fim); T.lig = 1; }
            mira(T.g.gain, v, v > T.lvl ? xf ? 1.1 : 0.6 : xf ? 0.8 : 0.35);`);
rep(`          if (this.target(k) === 0) T.a.pause();
        }, 1500);`, `          if (this.target(k) !== 0) return;
          T.a.pause();
          if (T.lig) { T.g.disconnect(fim); T.lig = 0; }
        }, 1500);`);

// ---------- efeitos ----------
rep(`    if (V.length >= max) {
      const v = V.shift();
      try {
        v.g.gain.setTargetAtTime(0, now, 0.012);
        v.s.stop(now + 0.06);
      } catch (e) {
      }
    }
    const b = L[Math.random() * L.length | 0], s = ac.createBufferSource(), g2 = ac.createGain();`, `    if (V.length >= max) {
      const v = V.shift();
      try {
        // o tiro anterior some aos poucos: cortado seco, a rajada soava picotada
        v.g.gain.setTargetAtTime(0, now, cat === "shot" ? 0.05 : 0.012);
        v.s.stop(now + (cat === "shot" ? 0.25 : 0.06));
      } catch (e) {
      }
    } else if (!cabe(cat)) return true;
    const b = L[Math.random() * L.length | 0], s = ac.createBufferSource(), g2 = ac.createGain();`);
rep(`    g2.connect(bus(o.pan));
    const t0 = now + (o.delay || 0);
    s.start(t0);`, `    g2.connect(bus(o.pan));
    const t0 = now + (o.delay || 0);
    solta(s, g2);
    s.start(t0);`);
rep(`    if (!ac || !enabled || !liveOk(dur + delay)) return;
    const t = ac.currentTime + delay, s = ac.createBufferSource();`, `    if (!ac || !enabled || !cabe() || !liveOk(dur + delay)) return;
    const t = ac.currentTime + delay, s = ac.createBufferSource();`);
rep(`    g2.connect(bus(pan));
    s.start(t, Math.random());`, `    g2.connect(bus(pan));
    solta(s, f2, g2);
    s.start(t, Math.random());`);
rep(`    if (!ac || !enabled || !liveOk(dur + delay)) return;
    const t = ac.currentTime + delay, o = ac.createOscillator();`, `    if (!ac || !enabled || !cabe() || !liveOk(dur + delay)) return;
    const t = ac.currentTime + delay, o = ac.createOscillator();`);
rep(`    g2.connect(bus(pan));
    o.start(t);
    o.stop(t + dur + 0.05);`, `    g2.connect(bus(pan));
    solta(o, g2);
    o.start(t);
    o.stop(t + dur + 0.05);`);
rep(`      g2.connect(bus(pan));
      o.start(t);
      o2.start(t);`, `      g2.connect(bus(pan));
      solta(o);
      solta(o2, f2, g2);
      o.start(t);
      o2.start(t);`);
rep(`      src.start(now);
      V.push({ end: now + buf.duration / src.playbackRate.value, near: nr, g: g2 });`, `      solta(src, lp, g2);
      src.start(now);
      V.push({ end: now + buf.duration / src.playbackRate.value, near: nr, g: g2 });`);
rep(`        ns.connect(ng);
        ng.connect(bp);
        ns.start(t, Math.random() * 2);`, `        ns.connect(ng);
        ng.connect(bp);
        solta(ns, ng);
        ns.start(t, Math.random() * 2);`);
rep(`      g2.connect(zbus(pan));
      o.start(t);
      o2.start(t);`, `      g2.connect(zbus(pan));
      solta(o);
      solta(o2, bp, lp, g2);
      o.start(t);
      o2.start(t);`);
rep(`    noirSaida: () => ac && master ? { ac, master } : null,`, `    noirSaida: () => ac && master ? { ac, master } : null,
    solta,
    cabe,
    mira,
    leve,
    /** sons tocando agora (testes) */
    get ativos() {
      return ativos;
    },`);

// ---------- saída: joelho suave no topo. Música e efeitos somados passavam do limite e o alto-falante estalava ----------
rep(`  let ac = null, master, comp, fxG = null`, `  let ac = null, fim = null, master, comp, fxG = null`);
rep(`      master.connect(comp);
      comp.connect(ac.destination);`, `      fim = teto(ac);
      master.connect(comp);
      comp.connect(fim);`);
rep(`  function graph(o, wet, slap, irSec = 1.1) {`, `  /** Até 0,8 passa igual; dali para cima arredonda e nunca chega a 1. A curva vale de -1 a 1, por isso entra pela metade da força. */
  function teto(o) {
    const e = o.createGain(), w = o.createWaveShaper(), n = 4097, c = new Float32Array(n);
    e.gain.value = 0.5;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1) * 2 - 1) * 2, a = Math.abs(x);
      c[i] = Math.sign(x) * (a < 0.8 ? a : 0.8 + 0.19 * Math.tanh((a - 0.8) / 0.19));
    }
    w.curve = c;
    e.connect(w);
    w.connect(o.destination);
    return e;
  }
  function graph(o, wet, slap, irSec = 1.1) {`);
// ---------- metralhadora VAI FALAR COM DEUS: usava um segundo aparelho de som só dela ----------
rep(`    if (AU.ac || typeof AudioContext === "undefined" && typeof webkitAudioContext === "undefined") return;
    AU.ac = new (window.AudioContext || window.webkitAudioContext)();`, `    if (AU.ac || !SFX.ctx) return;
    AU.ac = SFX.ctx; // o mesmo do jogo: dois ao mesmo tempo dobravam o trabalho do som`);
rep(`        f.connect(AU.ac.destination);
      } else g.connect(AU.ac.destination);`, `        f.connect(SFX.fim);
      } else g.connect(SFX.fim);`);
rep(`    get buses() {
      return { fx: fxG, z: zG, master };
    },`, `    get buses() {
      return { fx: fxG, z: zG, master };
    },
    get fim() {
      return fim;
    },`);
rep(`      if (rate) L.src.playbackRate.setTargetAtTime(rate, now, 0.04);
      L.gain.gain.setTargetAtTime(vol * mixVol(), now, k === "tiro" ? 0.015 : 0.05);`, `      if (rate) SFX.mira(L.src.playbackRate, rate, 0.04);
      SFX.mira(L.gain.gain, vol * mixVol(), k === "tiro" ? 0.015 : 0.05);`);
rep(`      L.gain.gain.setTargetAtTime(0, now, 0.03);
      try { s.stop(now + 0.25); } catch (e) {}`, `      SFX.mira(L.gain.gain, 0, 0.03);
      SFX.solta(s);
      try { s.stop(now + 0.25); } catch (e) {}`);
rep(`      if (ac.state === "suspended") ac.resume();
      if (!L.src) {`, `      if (!L.src) {`);

// ---------- módulo SOM: eco, lados e volumes ----------
rep(`  let ac = null, bus = null, rvRoom = null, rvStreet = null, rvRoomG = null, rvStreetG = null, rvIn = null, ambG = null, earLP = null, sfxIn = null, zIn = null;`, `  let ac = null, bus = null, rvRoom = null, rvStreet = null, rvRoomG = null, rvStreetG = null, rvIn = null, ambG = null, earLP = null, sfxIn = null, zIn = null, ecoD = -1;
  const LADOS = { f: [], z: [] }; // celular: nove posições de lado para todos os sons, em vez de uma peça nova por som`);
rep(`      rvRoom = ac.createConvolver(); rvRoom.buffer = mkIR(0.75, 3.2, 0.45, [[0.011, 0.5], [0.019, 0.35], [0.031, 0.25]]);
      rvStreet = ac.createConvolver(); rvStreet.buffer = mkIR(1.6, 4.5, 0.22, [[0.09, 0.45], [0.17, 0.3], [0.29, 0.18]]);
      rvRoomG = ac.createGain(); rvStreetG = ac.createGain(); rvRoomG.gain.value = 0; rvStreetG.gain.value = 0.5;
      rvIn.connect(rvRoom); rvIn.connect(rvStreet); rvRoom.connect(rvRoomG); rvStreet.connect(rvStreetG); rvRoomG.connect(earLP); rvStreetG.connect(earLP);`, `      rvRoomG = ac.createGain(); rvStreetG = ac.createGain(); rvRoomG.gain.value = 0; rvStreetG.gain.value = 0;
      if (SFX.leve()) {
        // celular: o eco gravado custava mais que todos os tiros juntos. Aqui são três rebatidas abafadas para cada lugar
        rvIn.channelCount = 1; rvIn.channelCountMode = "explicit";
        const rebate = (L, corte) => { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = corte; for (const [t, v] of L) { const d = ac.createDelay(0.4), g = ac.createGain(); d.delayTime.value = t; g.gain.value = v; rvIn.connect(d); d.connect(g); g.connect(f); } return f; };
        rvRoom = rebate([[0.019, 0.5], [0.037, 0.36], [0.061, 0.24]], 3200);
        rvStreet = rebate([[0.09, 0.42], [0.17, 0.27], [0.29, 0.16]], 1700);
        for (const [L, sai] of [[LADOS.f, sfxIn], [LADOS.z, zIn]]) for (let i = 0; i < 9; i++) { const p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (p.pan) p.pan.value = i / 4 - 1; p.connect(sai); L.push(p); }
      } else {
        rvRoom = ac.createConvolver(); rvRoom.buffer = mkIR(0.75, 3.2, 0.45, [[0.011, 0.5], [0.019, 0.35], [0.031, 0.25]]);
        rvStreet = ac.createConvolver(); rvStreet.buffer = mkIR(1.6, 4.5, 0.22, [[0.09, 0.45], [0.17, 0.3], [0.29, 0.18]]);
        rvIn.connect(rvRoom); rvIn.connect(rvStreet);
      }
      rvRoom.connect(rvRoomG); rvStreet.connect(rvStreetG); rvRoomG.connect(earLP); rvStreetG.connect(earLP);`);
rep(`try { v.g.gain.setTargetAtTime(0, now, 0.015); v.s.stop(now + 0.08); } catch (e) {} }
    // não repete`, `try { v.g.gain.setTargetAtTime(0, now, 0.015); v.s.stop(now + 0.08); } catch (e) {} } else if (!SFX.cabe(cat)) return true;
    // não repete`);
rep(`    let n = s;
    if (o.occ > 0) { const f`, `    let n = s;
    const nos = [g];
    if (o.occ > 0) { const f`);
rep(`n.connect(f); n = f; }
    n.connect(g);
    let out = g;
    if (ac.createStereoPanner && o.pan != null && isFinite(o.pan)) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); out = p; }
    out.connect(o.z ? zIn : sfxIn);`, `n.connect(f); n = f; nos.push(f); }
    n.connect(g);
    let out = g;
    const lado = o.pan != null && isFinite(o.pan) ? Math.max(-1, Math.min(1, o.pan)) : null, L9 = o.z ? LADOS.z : LADOS.f;
    if (lado !== null && L9.length) g.connect(L9[Math.round((lado + 1) * 4)]);
    else {
      if (lado !== null && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = lado; g.connect(p); out = p; nos.push(p); }
      out.connect(o.z ? zIn : sfxIn);
    }`);
rep(`sg.gain.value = rv; out.connect(sg); sg.connect(rvIn); }`, `sg.gain.value = rv; out.connect(sg); sg.connect(rvIn); nos.push(sg); }
    SFX.solta(s, ...nos);`);
rep(`    if (!SOM.on) return;
    const now = ac.currentTime;
    earT = now + 2.2 * k;
    try {
      earLP.frequency.cancelScheduledValues(now);
      earLP.frequency.setValueAtTime(900, now + 0.05);`, `    if (!SOM.on) return;
    const now = ac.currentTime;
    if (now < earT) return; // várias explosões seguidas abafam uma vez só: antes o som ia e voltava a cada uma
    earT = now + 2.2 * k;
    try {
      earLP.frequency.cancelScheduledValues(now);
      earLP.frequency.setTargetAtTime(900, now, 0.03);`);
rep(`    if (AMB.src) { const o = AMB; try { o.g.gain.setTargetAtTime(0, now, 0.8); o.src.stop(now + 4); } catch (e) {} }`, `    if (AMB.src) { try { AMB.g.gain.setTargetAtTime(0, now, 0.8); AMB.src.stop(now + 4); } catch (e) {} }`);
rep(`    s.connect(g); g.connect(ambG);
    s.start(now, Math.random() * L[0].duration);`, `    s.connect(g); g.connect(ambG);
    SFX.solta(s, g);
    s.start(now, Math.random() * L[0].duration);`);
rep(`    try { ambG.gain.setTargetAtTime(playing ? SOM.VOL.amb * (mx.a != null ? mx.a : 0.8) : 0, now, 0.5); } catch (e) {}`, `    try { SFX.mira(ambG.gain, playing ? SOM.VOL.amb * (mx.a != null ? mx.a : 0.8) : 0, 0.5); } catch (e) {}`);
rep(`    inT += ((inside ? 1 : 0) - inT) * Math.min(1, dt * 3);
    try { rvRoomG.gain.setTargetAtTime(0.55 * inT, now, 0.1); rvStreetG.gain.setTargetAtTime(0.42 * (1 - inT), now, 0.1); } catch (e) {}`, `    if (ecoD !== +inside) { ecoD = +inside; try { SFX.mira(rvRoomG.gain, 0.55 * ecoD, 0.4); SFX.mira(rvStreetG.gain, 0.42 * (1 - ecoD), 0.4); } catch (e) {} }`);
rep(`  let inT = 0, hb = 0, br = 0;`, `  let hb = 0, br = 0;`);

// ---------- rádio ----------
rep(`    s.connect(f); f.connect(g); g.connect(o); s.start(t); s.stop(t + dur + 0.05);
  }`, `    s.connect(f); f.connect(g); g.connect(o); SFX.solta(s, f, g); s.start(t); s.stop(t + dur + 0.05);
  }`);
rep(`    s.connect(g); g.connect(o); s.start(t); s.stop(t + dur + 0.02);`, `    s.connect(g); g.connect(o); SFX.solta(s, g); s.start(t); s.stop(t + dur + 0.02);`);
rep(`    s.connect(f); f.connect(g); g.connect(o); s.start(t); s.stop(t + 0.09);`, `    s.connect(f); f.connect(g); g.connect(o); SFX.solta(s, f, g); s.start(t); s.stop(t + 0.09);`);
fs.writeFileSync(alvo, s);
console.log("ok ->", V, "(agora: node tools/noir/monta.js)");
