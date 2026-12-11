// v29.28: multijogador — o que o dono viu no vídeo de 10/12 (v29.25 no ar).
//
//  1. Zumbis e parceiros sem tranco: em vez de prever pra frente (que afundava zumbi no chão e passava do ponto),
//     cada um anda em linha reta da posição atual até a última foto do anfitrião, no tempo entre duas fotos.
//  2. Online sem reflexo no chão (fica o parallax, mesmo na qualidade média).
//  3. Rolagem/esquiva, chute, pulo, soco e aterrissagem dos parceiros aparecem pra todo mundo.
//  4. Chute no online: o empurrão e o atordoamento no zumbi vão pro anfitrião (antes só o dano ia).
//  5. Ping em cima de cada parceiro (verde/amarelo/vermelho), e o seu em cima de você no convidado.
//  6. Janela escondida ou coberta não congela a partida: um relógio em segundo plano segue rodando o mundo
//     e a rede (antes o anfitrião coberto travava os zumbis pra todo mundo).
//  7. Erro num quadro não para mais o desenho (a tela não congela); dano do chefe sem chefe não quebra.
// Uso: node tools/patches/v29.28-multi2.js index.html
const fs = require('fs');
const path = require('path');
const F = process.argv[2] || 'index.html';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const c = s.split(a).length - 1;
  if (c !== 1) throw new Error('count ' + c + ' ' + a.slice(0, 100));
  s = s.split(a).join(b);
};
s = s.replace(/QZ_VERSION\s*=\s*'[^']*'/, "QZ_VERSION='29.28'");
s = s.replace(/QZ_NOTE='[^']*'/, "QZ_NOTE='Online mais liso: zumbis sem tranco, esquiva e chute dos parceiros, chute empurra, ping em cima de cada um e sem reflexo no chão'");
{
  const sw = path.join(path.dirname(F), 'sw.js');
  if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[^"]*"/, 'const CACHE = "qz-v29.28"'));
}

// ------------------------------------------------------------ 1. zumbis: anda até a foto no tempo entre fotos
rep(`    // anda com a velocidade estimada entre as fotos (até 0,25 s sem foto nova)
    if (z.nvx || z.nvy) {
      if (now() - z.txT < 250) { z.tx += (z.nvx || 0) * dt; z.ty += (z.nvy || 0) * dt; }
      else z.nvx = z.nvy = 0;
    }
    const dx = z.tx - z.x, dy = z.ty - z.y;
    if (Math.abs(dx) > 120 || Math.abs(dy) > 120) { z.x = z.tx; z.y = z.ty; }
    else { const k = Math.min(1, dt * 12); z.x += dx * k; z.y += dy * k; }`,
`    // v29.28: anda em linha reta da posição de quando chegou a foto até ela, no tempo médio entre fotos
    // (nada de prever pra frente: não afunda no chão nem passa do ponto e volta)
    if (Math.abs(z.tx - z.x) > 120 || Math.abs(z.ty - z.y) > 120) { z.x = z.lx0 = z.tx; z.y = z.ly0 = z.ty; }
    else if (z.lt) { const k = Math.min(1, (now() - z.lt) / (st.gap || 70)); z.x = z.lx0 + (z.tx - z.lx0) * k; z.y = z.ly0 + (z.ty - z.ly0) * k; }
    else { z.x = z.tx; z.y = z.ty; }`);
rep(`          if (k === "x") { gotX = 1; const q = (t - (z.txT || 0)) / 1e3; z.nvx = q > 0.03 && q < 0.5 ? clamp((v - z.tx) / q, -500, 500) : 0; z.tx = v; }
          else if (k === "y") { gotY = 1; const q = (t - (z.txT || 0)) / 1e3; z.nvy = q > 0.03 && q < 0.5 ? clamp((v - z.ty) / q, -700, 700) : 0; z.ty = v; }`,
`          if (k === "x") { gotX = 1; z.tx = v; }
          else if (k === "y") { gotY = 1; z.ty = v; }`);
rep(`      if (gotX || gotY) z.txT = t;
      if (!gotX) z.nvx = 0;
      if (!gotY) z.nvy = 0;`, `      if (gotX || gotY) { z.lx0 = z.x; z.ly0 = z.y; z.lt = t; }`);
// tempo médio entre fotos (o passo das animações de posição)
rep(`  function applySnap(d) {
    const t = now();
    st.lastSnapAt = t;`, `  function applySnap(d) {
    const t = now();
    if (st.lastSnapAt && t - st.lastSnapAt < 400) st.gap = clamp((st.gap || 70) * 0.8 + (t - st.lastSnapAt) * 0.2, 45, 160);
    st.lastSnapAt = t;
    if (d.pg) st.pg = d.pg;`);

// ------------------------------------------------------------ parceiros: mesma ideia + estados do corpo
rep(`    // anda com a velocidade estimada entre as fotos (até 0,2 s)
    const lead = Math.min(0.2, (now() - b.nxT) / 1e3), px = n.x + (n.vx || 0) * lead;
    const dx = px - b.x, dy = n.y - b.y;
    if (Math.abs(dx) > 140 || Math.abs(dy) > 90) { b.x = n.x; b.y = n.y; }
    else { const k = Math.min(1, dt * 14); b.x += dx * k; b.y += dy * k; }`,
`    if (b.dodgeT > 0) b.dodgeT -= dt;
    if (b.kickT > 0) b.kickT -= dt;
    if (b.land > 0) b.land -= dt;
    // v29.28: linha reta até a última posição recebida, no tempo médio entre mensagens
    if (Math.abs(n.x - b.x) > 140 || Math.abs(n.y - b.y) > 90) { b.x = n.x0 = n.x; b.y = n.y0 = n.y; }
    else { const k = Math.min(1, (now() - b.nxT) / (b.gap || 70)); b.x = n.x0 + (n.x - n.x0) * k; b.y = n.y0 + (n.y - n.y0) * k; }`);
rep(`    const q = b.nx ? (t - b.nxT) / 1e3 : 0;
    b.nx = { x: a[1], y: a[2], gy: a[3], at, vx: q > 0.03 && q < 0.5 && b.nx ? clamp((a[1] - b.nx.x) / q, -400, 400) : 0 };
    b.nxT = t;`, `    if (b.nxT && t - b.nxT < 400) b.gap = clamp((b.gap || 70) * 0.8 + (t - b.nxT) * 0.2, 45, 160);
    b.nx = { x: a[1], y: a[2], gy: a[3], at, x0: b.x, y0: b.y };
    b.nxT = t;`);
// manda o estado do corpo: esquiva, chute, pulo, soco, aterrissagem
rep(`r2(p.hurtT || 0), r2(p.pumpT || 0), r2(p.boltT || 0), p.running ? 1 : 0];`,
`r2(p.hurtT || 0), r2(p.pumpT || 0), r2(p.boltT || 0), p.running ? 1 : 0,
      r2(p.dodgeT || 0), p.dodgeDir || 0, r2(p.kickT || 0), r2(p.kickMax || 0), Math.round(p.vy || 0), r2(p.melMax || 0), p.melee || "", r2(p.land || 0)];`);
rep(`b.boltT = a[22]; b.running = !!a[23];`, `b.boltT = a[22]; b.running = !!a[23];
    if (a.length > 24) {
      if (a[24] > (b.dodgeT || 0) + 0.05 || !(a[24] > 0)) b.dodgeT = a[24];
      b.dodgeDir = a[25];
      if (a[26] > (b.kickT || 0) + 0.05 || !(a[26] > 0)) b.kickT = a[26];
      b.kickMax = a[27] || b.kickMax || 0.3; b.vy = a[28]; b.melMax = a[29] || b.melMax || 0.3;
      if (a[30] && MELEE[a[30]]) b.melee = a[30];
      if (a[31] > (b.land || 0) + 0.02 || !(a[31] > 0)) b.land = a[31];
    }`);

// ------------------------------------------------------------ 4. chute empurra no online
rep(`    if (z.boss && z.state !== "dead") {
      if ((z.bs === "claw" || z.bs === "melee") && z.tell > 0) {
        z.stun = z.cap ? CONFIG.cap.kickStun : 0.75;
        z.kbv = p.face * 120;
        dtxt(z, "INTERROMPEU", "#ffd84a");
        S.cam.shake = Math.max(S.cam.shake, 5);
      }
      continue;
    }
    if (z.state !== "dead") {
      const big = z.ab === "brute" || z.v === "bruta";
      z.kbv = p.face * K2.knock * (1 + CONFIG.meta.up.chute.fx * metaLvl("chute")) * (big ? K2.big : 1);
      z.hurtT = big ? 0.15 : K2.stagger;
      z.anim = "Hurt";
      z.at = 0;
      z.swing = 0;
      z.atkT = Math.max(z.atkT || 0, (big ? 0.2 : K2.stagger) + 0.25);
    }`, `    if (z.state !== "dead") { kickKnock(z, p.face); ONL.kickOut(z, p.face); }
    if (z.boss) continue;`);
rep(`function kickHit(p) {`, `// empurrão/atordoamento do chute (também aplicado pelo anfitrião quando o chute vem de um convidado)
function kickKnock(z, face) {
  const K2 = CONFIG.kick;
  if (z.boss) {
    if ((z.bs === "claw" || z.bs === "melee") && z.tell > 0) {
      z.stun = z.cap ? CONFIG.cap.kickStun : 0.75;
      z.kbv = face * 120;
      dtxt(z, "INTERROMPEU", "#ffd84a");
      S.cam.shake = Math.max(S.cam.shake, 5);
    }
    return;
  }
  const big = z.ab === "brute" || z.v === "bruta";
  z.kbv = face * K2.knock * (1 + CONFIG.meta.up.chute.fx * metaLvl("chute")) * (big ? K2.big : 1);
  z.hurtT = big ? 0.15 : K2.stagger;
  z.anim = "Hurt";
  z.at = 0;
  z.swing = 0;
  z.atkT = Math.max(z.atkT || 0, (big ? 0.2 : K2.stagger) + 0.25);
}
function kickHit(p) {`);
rep(`  function hurtRemote(b, d, kb) {`, `  function kickOut(z, face) {
    if (!guest() || !z.nid) return;
    // no convidado o zumbi é só desenho: empurra aqui pra resposta na hora e avisa o anfitrião
    z.tx += face * 10;
    ev(0, ["kk", z.nid, face]);
  }
  function hurtRemote(b, d, kb) {`);
rep(`      if (k === "bar") { const b = S.bars[e[1]];`, `      if (k === "kk") { const z = S.zs.find((q) => q.nid === e[1]); if (z && z.state !== "dead") kickKnock(z, e[2] || 1); return; }
      if (k === "bar") { const b = S.bars[e[1]];`);
rep(`    hazTick, netStats:`, `    kickOut, rttOf, hazTick, netStats:`);

// ------------------------------------------------------------ 5. ping: mede durante a partida e mostra em cima de cada um
rep(`    if (st.id && t > st.pollT) { st.pollT = t + T.pollPlay; refresh(); }
    if (S.mode !== "play" && S.mode !== "pause" && S.mode !== "over") return;`, `    if (st.id && t > st.pollT) { st.pollT = t + T.pollPlay; refresh(); }
    if (t > (st.pingRtt || 0)) { st.pingRtt = t + 2000; for (const k in st.links) st.links[k].send({ k: "ping", d: now() }); }
    if (S.mode !== "play" && S.mode !== "pause" && S.mode !== "over") return;`);
rep(`        if (S.beam) { const B = S.beam; snap.bm =`, `        if (key) { snap.pg = []; for (const k in st.links) snap.pg.push([+k, st.links[k].rtt || 0]); }
        if (S.beam) { const B = S.beam; snap.bm =`);
rep(`  // balão da frase em cima do personagem na partida
  function drawSays(g) {
    if (!live()) return;`, `  // ping de cada jogador (ms ida e volta até o anfitrião)
  function rttOf(slot) {
    if (host()) { const l = st.links[slot]; return l ? l.rtt || 0 : 0; }
    if (slot === 0 || slot === st.me) { const l = st.links[0]; return l ? l.rtt || 0 : 0; }
    const r = (st.pg || []).find((q) => q[0] === slot);
    return r ? r[1] : 0;
  }
  function pingTag(g, a, slot, y) {
    const ms = rttOf(slot);
    if (!ms) return;
    const t = ms + "MS", col = ms < 90 ? "#7dff6a" : ms < 170 ? "#ffd84a" : "#ff6a4a";
    drawTxt(g, t, a.x - textW(t) / 2, y, col, "#000");
  }
  // balão da frase em cima do personagem na partida
  function drawSays(g) {
    if (!live()) return;
    {
      const x0 = S.cam.x - 40, x1 = S.cam.x + VW + 40;
      for (const b of S.bots || []) if (!b.out && !b.gone && !(b.down > 0) && b.x > x0 && b.x < x1) pingTag(g, b, b.slot, b.y - 86 - b.idx * 11 - 10 - (S.buyPhase && S.buyPhase.active ? 10 : 0));
      const p = S.player;
      if (guest() && p && !p.dead && !(p.down > 0)) pingTag(g, p, st.me, p.y - 86);
    }`);

// ------------------------------------------------------------ 2. online: sem reflexo, com parallax
rep(`const QFX = { parallax: () => QUAL.tier === 0, heavyLight: () => QUAL.tier === 0, reflex: () => QUAL.tier <= 1 };`,
`const QFX = { parallax: () => QUAL.tier === 0 || QUAL.tier === 1 && ONL.live(), heavyLight: () => QUAL.tier === 0, reflex: () => QUAL.tier <= 1 && !ONL.live() };`);

// ------------------------------------------------------------ 7. erro num quadro não congela a tela
rep(`    else if (S.mode === "play" || S.mode === "over" || S.mode === "pause" && ONL.live()) update(dt);`,
`    else if (S.mode === "play" || S.mode === "over" || S.mode === "pause" && ONL.live()) {
      try { update(dt); } catch (e) { S.errN = (S.errN || 0) + 1; if (S.errN < 6) console.error("update error", e); }
    }`);
rep(`  return Math.min(Math.round(B.dmg[k] * (1 + (S.boss.lvl - 1) * 0.25)), Math.round(p.maxHp * B.capFrac));`,
`  return Math.min(Math.round(B.dmg[k] * (1 + ((S.boss && S.boss.lvl || 1) - 1) * 0.25)), Math.round(p.maxHp * B.capFrac));`);

// ------------------------------------------------------------ 6. janela escondida/coberta: o mundo e a rede seguem
rep(`const VIEW = { sc: 1, ch: 1, off: 0, maxOff: 0, set: null };`, `// v29.28: no online, aba escondida ou janela coberta (o navegador para de desenhar) não congela a partida:
// um relógio num Worker (que o navegador não segura) segue rodando o mundo e a rede ~30 vezes por segundo.
const BGT = { w: null, last: 0 };
function bgtTick() {
  if (!document.hidden || !ONL.live()) return;
  const t = performance.now();
  const rdt = Math.min(0.25, (t - (BGT.last || t)) / 1e3);
  BGT.last = t;
  if (S.mode === "play" || S.mode === "over" || S.mode === "pause") {
    try { for (let r = rdt; r > 0.002; r -= 0.033) update(Math.min(0.033, r)); } catch (e) {}
  }
  try { ONL.tick(rdt); } catch (e) {}
}
document.addEventListener("visibilitychange", () => {
  try {
    if (document.hidden && ONL.live()) {
      if (!BGT.w) {
        BGT.w = new Worker(URL.createObjectURL(new Blob(["let i=0;onmessage=(e)=>{clearInterval(i);if(e.data)i=setInterval(()=>postMessage(0),33)}"], { type: "text/javascript" })));
        BGT.w.onmessage = bgtTick;
      }
      BGT.last = performance.now();
      BGT.w.postMessage(1);
    } else if (BGT.w) BGT.w.postMessage(0);
  } catch (e) {}
});
const VIEW = { sc: 1, ch: 1, off: 0, maxOff: 0, set: null };`);

fs.writeFileSync(F, s);
console.log('ok v29.28 multi2');
