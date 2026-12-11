// v29.25: multijogador — chefe igual pra todos, botão LEVANTAR e rede mais leve.
//
// O que muda:
//  1. CHEFE NO ONLINE: o convidado agora vê a apresentação do chefe, a barra de vida, as trocas de fase (rugido,
//     tremida, clarão, "SEM COLETE!", "EM FÚRIA!", roupa nova do Capitão), o colete estourando e os ataques
//     (espinhos, onda do chão, raio, marca do pulo, pedras, rajada, granadas, morteiro, minas, ataque aéreo).
//     Os ataques de área rodam no aparelho de cada um e cada um toma o próprio dano. O chefe também escolhe quem
//     caçar (quem está mais perto, de pé), em vez de só ir atrás do anfitrião.
//     Projéteis dos zumbis comuns (cuspe ácido etc.) também passam a aparecer pros convidados.
//  2. LEVANTAR: no celular o reviver sai da faixa de cima e vira um botão redondo LEVANTAR ao lado do CHUTE e da
//     ESQUIVA. Só aparece perto de um parceiro caído, enche um anel enquanto segura. Alcance maior (não precisa
//     ficar exatamente em cima). Na rede o progresso não volta mais pra trás sozinho. No PC continua o E / AÇÃO.
//  3. REDE: o anfitrião só manda o que mudou em cada zumbi (máscara de bits) e uma foto completa por segundo;
//     posição em pixel inteiro; timers que só descem e o quadro da animação não vão mais toda vez; zumbi longe de
//     todo mundo vai 1 a cada 3 fotos; barricadas e portas só quando mudam; eventos juntados (30 por segundo,
//     12 pelo servidor). Do outro lado, zumbis e parceiros andam com a velocidade estimada entre as fotos.
// Uso: node tools/patches/v29.25-multi.js index.html
const fs = require('fs');
const F = process.argv[2] || 'index.html';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const c = s.split(a).length - 1;
  if (c !== 1) throw new Error('count ' + c + ' ' + a.slice(0, 100));
  s = s.split(a).join(b);
};
const block = (from, to, b) => {
  const i = s.indexOf(from), j = s.indexOf(to, i + 1);
  if (i < 0 || j < 0 || s.indexOf(from, i + 1) >= 0) throw new Error('block ' + from.slice(0, 60));
  s = s.slice(0, i) + b + s.slice(j);
};

// ------------------------------------------------------------------ versão
s = s.replace(/QZ_VERSION\s*=\s*'[^']*'/, "QZ_VERSION='29.25'");
if (!/QZ_VERSION='29.25'/.test(s)) throw new Error('QZ_VERSION');
s = s.replace(/QZ_NOTE='[^']*'/, "QZ_NOTE='Multijogador: chefe com barra e fases pra todos, botão LEVANTAR perto do parceiro e rede mais leve'");
{
  const sw = require('path').join(require('path').dirname(F), 'sw.js');
  if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[^"]*"/, 'const CACHE = "qz-v29.25"'));
}

// ================================================================== 1. zumbis na rede (delta) + chefe no convidado
block('  const ZDYN = [', '  function openDoor(id) {', `  // v29.25: cada foto leva só o que mudou em cada zumbi (máscara de bits); uma foto completa por segundo.
  const ZDYN = ["x", "y", "gy", "face", "anim", "at", "state", "hp", "maxHp", "onGround", "duck", "block", "wind", "fuse", "buff", "armor", "emerge", "flashT", "hurtT", "cap", "immune", "bs", "dash", "elite", "phase", "vest", "vestMax", "tell", "dir", "dx0"];
  const ZI = {};
  ZDYN.forEach((k, i) => (ZI[k] = i));
  const ZINT = { x: 1, y: 1, gy: 1, hp: 1, maxHp: 1, vest: 1, vestMax: 1, dx0: 1 };
  const ZUP = { flashT: 1, hurtT: 1 };
  const ZSKIP = { tg: 1, tgT: 1, plat: 1, wounds: 1, nid: 1, _fk: 1, _fr: 1, lk: 1, btg: 1, btgT: 1, _ns: 1, _ph: 1, _vs: 1, seen: 1 };
  function zNew(z) {
    if (!host()) return;
    z.nid = ++st.nid;
    st.zq.push(z);
  }
  function zFull(z) {
    const o = {};
    for (const k in z) {
      if (ZSKIP[k]) continue;
      const v = z[k], t = typeof v;
      if (t === "number") o[k] = Math.round(v * 100) / 100;
      else if (t === "string" || t === "boolean") o[k] = v;
    }
    o.nid = z.nid;
    return o;
  }
  function zq(k, v) {
    if (typeof v === "number") return ZINT[k] ? Math.round(v) : Math.round(v * 10) / 10;
    return v === void 0 ? null : v;
  }
  // [nid, máscara, ...valores que mudaram]. Timers que só descem vão quando sobem; quadro da animação só na troca.
  function zRow(z, key) {
    const last = z._ns || (z._ns = []), r = [z.nid, 0], ac = z.anim !== last[ZI.anim];
    let m = 0;
    for (let i = 0; i < ZDYN.length; i++) {
      const k = ZDYN[i], v = zq(k, z[k]);
      const go = key || (k === "at" ? ac : ZUP[k] ? v > (last[i] || 0) + 0.02 : v !== last[i]);
      last[i] = v;
      if (go) { m |= 1 << i; r.push(v); }
    }
    r[1] = m;
    return r;
  }
  function zMirror(o) {
    if (st.zmap[o.nid]) return st.zmap[o.nid];
    const z = Object.assign({ wounds: [], tx: o.x, ty: o.y, vx: 0, vy: 0 }, o);
    st.zmap[o.nid] = z;
    S.zs.push(z);
    try { if (z.v && ZV_SND[z.v]) SFX.zPre(ZV_SND[z.v]); } catch (e) {}
    if (z.boss) bossIn(z);
    return z;
  }
  // chefe chegou no convidado: mesma apresentação, barra e ataques do anfitrião
  function bossIn(z) {
    z._ph = z.phase || 1;
    z._vs = z.vest || 0;
    S.boss = z;
    S.bossSpawned = 1;
    S.bspikes = []; S.bwaves = []; S.beam = null; S.bmark = null;
    S.cgren = []; S.cmine = []; S.cmort = []; S.cstrike = [];
    st.beamHit = 0;
    const pan = clamp((z.x - S.cam.x) / VW * 2 - 1, -1, 1);
    try { SFX.roar(pan); } catch (e) {}
    const nm = z.cap ? "CAPIT\\xC3O CAVEIRA" : "O OBSERVADOR", sub = z.cap ? (z.fury ? "VOLTOU EM F\\xDARIA - \\xDALTIMA ONDA" : "TROPA DE ELITE DOS MORTOS") : "ELE ENXERGA TUDO NA QUEBRADA";
    try { cutStart(z, nm, sub); } catch (e) {}
    if (!CUT.on) UI.toast(z.cap && z.fury ? "CAPIT\\xC3O CAVEIRA \\xB7 EM F\\xDARIA!" : nm, "#ff4a5a");
  }
  // troca de fase e colete do chefe, do jeito que o anfitrião vê
  function bossNet(z) {
    if (z.state !== "dead" && S.boss !== z) S.boss = z;
    const pan = clamp((z.x - S.cam.x) / VW * 2 - 1, -1, 1);
    if (z.cap && z._vs > 0 && !(z.vest > 0)) {
      try { SFX.clang(); SFX.explode(pan, true); } catch (e) {}
      S.cam.shake = Math.max(S.cam.shake, 6);
      UI.toast("COLETE ESTOUROU!", "#7ac8ff");
    }
    z._vs = z.vest || 0;
    const ph = z.phase || 1;
    if (ph > (z._ph || 1)) {
      z._ph = ph;
      try { SFX.roar(pan); } catch (e) {}
      if (z.cap) {
        try { capSkin(z, ph); } catch (e) {}
        S.cmort = []; S.cstrike = [];
        S.cam.shake = Math.max(S.cam.shake, 8);
        UI.flash(0.3);
        UI.toast(ph === 3 ? "EM F\\xDARIA!" : "SEM COLETE!", "#ff6a6a");
        for (let i = 0; i < 10; i++) S.parts.push({ x: z.x + rnd(-14, 14), y: z.y - rnd(0, z.h), vx: rnd(-120, 120), vy: rnd(-160, -20), life: 0.6, max: 0.6, col: ph === 3 ? pick(["#ff2a2a", "#7a0a10", "#ff8a3a"]) : pick(["#8a8378", "#6a6460"]), sz: 2, g: 100, smoke: ph === 2 ? 1 : 0 });
      } else {
        S.cam.shake = Math.max(S.cam.shake, 6);
        UI.flash(0.25);
      }
    }
  }
  function zTick(z, dt) {
    if (!z.nid) return updateZ(z, dt);
    if (z.state === "dead") {
      z.deadT = (z.deadT || 0) + dt;
      z.at = Math.min(4.9, z.at + dt * 10);
      return;
    }
    // anda com a velocidade estimada entre as fotos (até 0,25 s sem foto nova)
    if (z.nvx || z.nvy) {
      if (now() - z.txT < 250) { z.tx += (z.nvx || 0) * dt; z.ty += (z.nvy || 0) * dt; }
      else z.nvx = z.nvy = 0;
    }
    const dx = z.tx - z.x, dy = z.ty - z.y;
    if (Math.abs(dx) > 120 || Math.abs(dy) > 120) { z.x = z.tx; z.y = z.ty; }
    else { const k = Math.min(1, dt * 12); z.x += dx * k; z.y += dy * k; }
    try { z.at += dt * (zAnimFps(z) || 8) * (z.anim === "Hurt" ? 1.5 : 1); } catch (e) { z.at += dt * 8; }
    if (z.flashT > 0) z.flashT -= dt;
    if (z.hurtT > 0) z.hurtT -= dt;
    if (z.tell > 0) z.tell -= dt;
    zBleedTick && zBleedTick(z, dt);
    if (z.boss && !z.seen && onScreen(z.x, z.y, -20)) { z.seen = 1; UI.bossShow(z); }
  }
  function zDie(z, head) {
    if (z.state === "dead") return;
    z.state = "dead"; z.anim = "Dead"; z.at = 0; z.deadT = 0; z.vx = 0;
    const pan = clamp((z.x - S.cam.x) / VW * 2 - 1, -1, 1);
    try { goreDeath(z, false); } catch (e) {}
    try { head ? SFX.head(pan) : SFX.zdie(pan); } catch (e) {}
    if (z.boss) try { bossDefeated(z); } catch (e) { console.warn(e); }
  }
  function applySnap(d) {
    const t = now();
    st.lastSnapAt = t;
    if (st.warned) { st.warned = 0; UI.toast("ANFITRIÃO VOLTOU", "#7dff6a"); }
    const seen = {};
    for (const r of d.z || []) {
      const z = st.zmap[r[0]];
      if (!z) continue;
      seen[r[0]] = 1;
      if (r.length < 2) continue;
      const m = r[1];
      let gotX = 0, gotY = 0;
      if (m) {
        const wasDead = z.state === "dead";
        let j = 2, animNew = 0;
        for (let i = 0; i < ZDYN.length; i++) {
          if (!(m & (1 << i))) continue;
          const k = ZDYN[i], v = r[j++];
          if (k === "x") { gotX = 1; const q = (t - (z.txT || 0)) / 1e3; z.nvx = q > 0.03 && q < 0.5 ? clamp((v - z.tx) / q, -500, 500) : 0; z.tx = v; }
          else if (k === "y") { gotY = 1; const q = (t - (z.txT || 0)) / 1e3; z.nvy = q > 0.03 && q < 0.5 ? clamp((v - z.ty) / q, -700, 700) : 0; z.ty = v; }
          else if (k === "state") { if (v === "dead") { if (!wasDead) zDie(z); } else if (!wasDead) z.state = v; }
          else if (wasDead && (k === "anim" || k === "hp" || k === "at")) continue;
          else if (k === "anim") { if (z.anim !== v) animNew = 1; z.anim = v; }
          else if (k === "at") { if (animNew || Math.abs(z.at - v) > 1.5) z.at = v; }
          else if (v === null) delete z[k];
          else z[k] = v;
        }
      }
      if (gotX || gotY) z.txT = t;
      if (!gotX) z.nvx = 0;
      if (!gotY) z.nvy = 0;
      if (z.boss) bossNet(z);
    }
    // o anfitrião tirou (morreu há tempo ou sumiu): tira também
    for (const k in st.zmap) {
      const z = st.zmap[k];
      if (!seen[k] && (z.state !== "dead" || z.deadT > 4.5)) {
        if (z.state !== "dead" && !(now() - (z.bornAt || 0) < 1500)) { S.zs.splice(S.zs.indexOf(z) >>> 0, 1); delete st.zmap[k]; }
        else if (z.state === "dead" && z.deadT > 4.5) delete st.zmap[k];
      }
    }
    for (const a of d.a || []) if (a[0] !== st.me) actorIn(pup(a[0]), a);
    for (const f of d.fx || []) if (f[0] !== st.me) for (const sh of f[1]) shotFx(pup(f[0]), sh);
    if (d.b) for (let i = 0; i < d.b.length && i < S.bars.length; i++) {
      const b = S.bars[i];
      if (b.fixAt && now() - b.fixAt < 600) b.planks = Math.max(b.planks, d.b[i]);
      else b.planks = d.b[i];
    }
    if (d.bp && S.buyPhase.active) { S.buyPhase.t = d.bp[0]; S.buyPhase.duration = d.bp[1]; }
    if (d.o) for (const id of d.o) if (!S.opened[id]) openDoor(id);
    // raio e marca do pulo do chefe
    if (d.bm) S.beam = { x0: d.bm[0], y0: d.bm[1], x1: d.bm[2], y1: d.bm[3], on: d.bm[4] };
    else { S.beam = null; st.beamHit = 0; }
    if (d.mk) S.bmark = { x: d.mk[0], y: d.mk[1], t: d.mk[2] };
    st.hostRound = d.r;
  }
  // ---------- ataques do chefe e projéteis: o anfitrião avisa, cada aparelho roda e toma o próprio dano ----------
  const HZ = ["eproj", "bspikes", "bwaves", "cgren", "cmort", "cmine", "cstrike"];
  const HZSKIP = { _n: 1, dead: 1, hit: 1, burst: 1 };
  function hazOut() {
    const out = [];
    for (let h = 0; h < HZ.length; h++) {
      const L = S[HZ[h]];
      if (!L) continue;
      for (const o of L) {
        if (o._n || o.dead || o.net) continue;
        o._n = 1;
        const c = {};
        for (const k in o) {
          if (HZSKIP[k]) continue;
          const v = o[k], ty = typeof v;
          if (ty === "number") c[k] = Math.round(v * 100) / 100;
          else if (ty === "string") c[k] = v;
        }
        out.push(["hz", h, c]);
      }
    }
    return out;
  }
  function hazIn(e) {
    const key = HZ[e[1]], o = e[2];
    if (!key || !o) return;
    o._n = 1;
    // chega atrasado: adianta o relógio do que explode por tempo
    const l = st.links[0], lat = Math.min(0.15, ((l && l.rtt) || 80) / 2000);
    if (key === "eproj") { o.net = 1; o.x += (o.vx || 0) * lat; o.y += (o.vy || 0) * lat; }
    else if (key === "bspikes" || key === "cmort" || key === "cstrike") o.t = (o.t || 0) + lat;
    (S[key] = S[key] || []).push(o);
  }
  // no convidado: anda os ataques de área e checa o próprio dano (o anfitrião faz o mesmo com ele)
  function hazTick(dt) {
    if (!guest()) return;
    if (S.bmark) { S.bmark.t -= dt; if (S.bmark.t <= 0) S.bmark = null; }
    if ((S.bwaves && S.bwaves.length) || (S.bspikes && S.bspikes.length)) bossHaz(dt);
    if (S.cgren && S.cmine && S.cmort && S.cstrike && (S.cgren.length || S.cmine.length || S.cmort.length || S.cstrike.length)) capFx(dt);
    const p = S.player, b = S.beam;
    if (b && b.on && !st.beamHit && p && !p.dead && !(p.down > 0) && S.boss) {
      const L = Math.hypot(b.x1 - b.x0, b.y1 - b.y0) || 1, ux = (b.x1 - b.x0) / L, uy = (b.y1 - b.y0) / L;
      const px = p.x - b.x0, py = p.y - 34 - b.y0, tt = px * ux + py * uy, dd = Math.abs(px * uy - py * ux);
      if (tt > 0 && dd < 14) { st.beamHit = 1; hurtPlayer(bossDmg("beam"), Math.sign(ux || 1) * 200); }
    }
  }
`);

// raio / marca no snapshot do anfitrião + delta + interesse + barricadas/portas só quando mudam
rep(`        const snap = { r: S.round, z: S.zs.filter((z) => z.nid).map(zRow), a, fx, b: S.bars.map((b) => b.planks), o: Object.keys(S.opened) };`,
`        // foto completa 1x por segundo; zumbi longe de todo mundo vai 1 a cada 3 fotos (só pra continuar vivo nas outras)
        st.snapN = (st.snapN || 0) + 1;
        const key = st.snapN % (relay ? T.snapHzRelay : T.snapHz) === 1, third = st.snapN % 3 === 0, near = [S.player];
        for (const b of S.bots || []) if (!b.gone && !b.out) near.push(b);
        const zr = [];
        for (const z of S.zs) {
          if (!z.nid) continue;
          let far = !key && !third && z.state !== "dead" && !z.boss;
          if (far) for (const q of near) if (Math.abs(q.x - z.x) < VW * 0.8) { far = false; break; }
          zr.push(far ? [z.nid] : zRow(z, key));
        }
        const snap = { r: S.round, z: zr, a, fx };
        const bs = S.bars.map((b) => b.planks), bk = bs.join(","), ok = Object.keys(S.opened);
        if (key || bk !== st.barsK) { snap.b = bs; st.barsK = bk; }
        if (key || ok.length !== st.openN) { snap.o = ok; st.openN = ok.length; }
        if (S.beam) { const B = S.beam; snap.bm = [Math.round(B.x0), Math.round(B.y0), Math.round(B.x1), Math.round(B.y1), B.on ? 1 : 0]; }
        if (S.bmark) snap.mk = [Math.round(S.bmark.x), Math.round(S.bmark.y), Math.round(S.bmark.t * 100) / 100];`);
rep(`      if (st.zq.length) { ev(-1, ["z", st.zq.splice(0).map(zFull)]); }`,
`      if (st.zq.length) { ev(-1, ["z", st.zq.splice(0).map(zFull)]); }
      { const hz = hazOut(); for (const e of hz) ev(-1, e); }`);
rep(`      if (k === "z") { for (const o of e[1]) { const z = zMirror(o); z.bornAt = now(); } return; }`,
`      if (k === "z") { for (const o of e[1]) { const z = zMirror(o); z.bornAt = now(); } return; }
      if (k === "hz") { hazIn(e); return; }`);

// eventos juntados: no máximo 30 envios por segundo (12 pelo servidor); fim/saída mandam na hora
rep(`  function flush() {
    for (const to in st.ev) {`, `  function flush(soon) {
    if (soon) {
      const t = now(), gap = viaRelay() ? 83 : 33;
      if (t - (st.flushAt || 0) < gap) return;
      st.flushAt = t;
    }
    for (const to in st.ev) {`);
rep(`    if (host()) for (const id in S.opened) if (S.opened[id] && !st.doors[id]) st.doors[id] = 1;
    flush();`, `    if (host()) for (const id in S.opened) if (S.opened[id] && !st.doors[id]) st.doors[id] = 1;
    flush(1);`);

// medidor de rede (bytes enviados/recebidos) pro teste e pro painel de depuração
rep(`      ch.onmessage = (e) => { l.lastIn = now(); let m;`, `      ch.onmessage = (e) => { l.lastIn = now(); st.rx = (st.rx || 0) + e.data.length; let m;`);
rep(`        try { ch.send(JSON.stringify(msg)); return true; } catch (e) {}`, `        try { const j = JSON.stringify(msg); st.tx = (st.tx || 0) + j.length; st.txN = (st.txN || 0) + 1; ch.send(j); return true; } catch (e) {}`);

// ================================================================== parceiros: movimento previsto + levantar sem voltar
rep(`    const n = b.nx;
    if (!n) return;
    const dx = n.x - b.x, dy = n.y - b.y;`, `    const n = b.nx;
    if (!n) return;
    // anda com a velocidade estimada entre as fotos (até 0,2 s)
    const lead = Math.min(0.2, (now() - b.nxT) / 1e3), px = n.x + (n.vx || 0) * lead;
    const dx = px - b.x, dy = n.y - b.y;`);
rep(`    b.nx = { x: a[1], y: a[2], gy: a[3], at };
    b.nxT = t;`, `    const q = b.nx ? (t - b.nxT) / 1e3 : 0;
    b.nx = { x: a[1], y: a[2], gy: a[3], at, vx: q > 0.03 && q < 0.5 && b.nx ? clamp((a[1] - b.nx.x) / q, -400, 400) : 0 };
    b.nxT = t;`);
rep(`    b.hp = a[8]; b.maxHp = a[9] || b.maxHp; b.down = a[10]; b.rev = a[11];`,
`    const wasDown = b.down > 0;
    b.hp = a[8]; b.maxHp = a[9] || b.maxHp; b.down = a[10];
    // quem está levantando aqui não perde o progresso por causa da foto atrasada do outro lado
    b.rev = S.t - (b.revAt || -9) < 0.35 ? Math.max(b.rev || 0, a[11]) : a[11];
    if (wasDown && !(b.down > 0) && !a[12]) { b.rev = 0; UI.toast(b.name + " LEVANTOU!", "#7dff6a"); for (let i = 0; i < 10; i++) S.parts.push({ x: b.x + rnd(-10, 10), y: b.y - rnd(4, 40), vx: rnd(-30, 30), vy: rnd(-90, -30), life: 0.6, max: 0.6, col: "#7dff6a", sz: 1, g: -30 }); }`);
rep(`    p.revAt = S.t + 0.1;
    p.rev = Math.max(p.rev, +e[2] || 0);`, `    // mensagens chegam a cada ~0,1 s: segura o progresso por 0,4 s antes de começar a perder
    p.revAt = S.t + 0.25;
    p.rev = Math.max(p.rev, +e[2] || 0);`);

// exporta
rep(`    puppets, tickRemote, zNew, zTick, hitOut,`, `    hazTick, netStats: () => ({ tx: st.tx || 0, rx: st.rx || 0, txN: st.txN || 0 }),
    puppets, tickRemote, zNew, zTick, hitOut,`);

// convidado roda os ataques do chefe
rep(`  if (ONL.guest()) for (const z of S.zs) ONL.zTick(z, dt);
  else for (const z of S.zs) updateZ(z, dt);`, `  if (ONL.guest()) {
    for (const z of S.zs) ONL.zTick(z, dt);
    ONL.hazTick(dt);
  } else for (const z of S.zs) updateZ(z, dt);`);

// projétil que veio da rede: o anfitrião decide se acertou (não tira vida aqui, só some)
rep(`    if (p && !p.dead && Math.abs(q.x - p.x) < 10 && q.y > p.y - 62 && q.y < p.y) {
      hurtPlayer(q.dmg, Math.sign(q.vx) * 90);
      q.dead = 1;
    }`, `    if (p && !p.dead && Math.abs(q.x - p.x) < 10 && q.y > p.y - 62 && q.y < p.y) {
      if (!q.net) hurtPlayer(q.dmg, Math.sign(q.vx) * 90);
      q.dead = 1;
    }`);

// ================================================================== chefe caça quem está mais perto (online)
block(`  for (const w2 of S.bwaves) {
    w2.r += 520 * dt;`, `  if (z.bs !== "beam") S.beam = null;
}`, `  bossHaz(dt);
`);
// a marca do pulo some pelo bossHaz? não: ela some aqui no anfitrião e no hazTick do convidado
rep(`  bossHaz(dt);
  if (z.bs !== "beam") S.beam = null;`, `  if (S.bmark) {
    S.bmark.t -= dt;
    if (S.bmark.t <= 0) S.bmark = null;
  }
  bossHaz(dt);
  if (z.bs !== "beam") S.beam = null;`);

rep(`function bossAlive() {`, `// v29.25: no online o chefe caça quem estiver mais perto e de pé (troca de alvo no máx. a cada 4 s)
function bossTgt(z) {
  const p = S.player;
  if (!ONL.live() || !S.players || S.players.length < 2) return p;
  const ok = (a) => a && !a.dead && !a.out && !a.gone && !(a.down > 0);
  if (ok(z.btg) && S.t - (z.btgT || 0) < 4) return z.btg;
  let best = null, bd = 1e9;
  for (const a of S.players) {
    if (!ok(a)) continue;
    const d = Math.abs(a.x - z.x) + Math.abs(a.y - z.y) * 2.2 + (a === z.btg ? -60 : 0);
    if (d < bd) { bd = d; best = a; }
  }
  z.btg = best || p;
  z.btgT = S.t;
  return z.btg;
}
// espinhos, onda do chão e marca do pulo: cada aparelho checa só o próprio jogador
function bossHaz(dt) {
  const p = S.player;
  for (const w2 of S.bwaves) {
    w2.r += 520 * dt;
    if (p && !p.dead && !w2.hit && p.onGround && Math.abs(p.y - w2.y) < 26 && Math.abs(Math.abs(p.x - w2.x) - w2.r) < 12) {
      w2.hit = 1;
      hurtPlayer(bossDmg("slam"), Math.sign(p.x - w2.x || 1) * 240);
    }
  }
  S.bwaves = S.bwaves.filter((w2) => w2.r < w2.max);
  for (const s of S.bspikes) {
    s.t += dt;
    if (p && !p.dead && s.t > 0.45 && s.t < 0.7 && !s.hit && Math.abs(p.x - s.x) < 16 && Math.abs(p.y - s.y) < 30) {
      s.hit = 1;
      hurtPlayer(bossDmg("spikes"), Math.sign(p.x - s.x || 1) * 160);
    }
    if (s.t > 0.45 && !s.burst) {
      s.burst = 1;
      SFX.punch();
      for (let i = 0; i < 6; i++) S.parts.push({ x: s.x, y: s.y - 2, vx: rnd(-60, 60), vy: rnd(-160, -60), life: 0.5, max: 0.5, col: pick(["#8a8378", "#3a1a4a"]), sz: 2, g: 500 });
    }
  }
  S.bspikes = S.bspikes.filter((s) => s.t < 0.95);
}
function bossAlive() {`);
rep(`  const p = S.player, B = CONFIG.boss, adx = Math.abs(p.x - z.x)`, `  const p = bossTgt(z), B = CONFIG.boss, adx = Math.abs(p.x - z.x)`);
rep(`  const B = CONFIG.boss, p = S.player, m = M(), pan = (z.x - S.cam.x) / VW * 2 - 1, f2`, `  const B = CONFIG.boss, p = bossTgt(z), m = M(), pan = (z.x - S.cam.x) / VW * 2 - 1, f2`);
rep(`  const p = S.player, C = CONFIG.cap, adx`, `  const p = bossTgt(z), C = CONFIG.cap, adx`);
rep(`  const p = S.player, cd = z.cd, pan = capPan(z)`, `  const p = bossTgt(z), cd = z.cd, pan = capPan(z)`);
rep(`  const C = CONFIG.cap, p = S.player, m = M(), pan = capPan(z), f2`, `  const C = CONFIG.cap, p = bossTgt(z), m = M(), pan = capPan(z), f2`);
rep(`        hurtPlayer(bossDmg("dash"), z.dir * 320);`, `        hurtActor(p, bossDmg("dash"), z.dir * 320);`);
rep(`if (adx < 46 && Math.abs(p.y - z.y) < 36) hurtPlayer(bossDmg("claw"), z.face * 220);`, `if (adx < 46 && Math.abs(p.y - z.y) < 36) hurtActor(p, bossDmg("claw"), z.face * 220);`);
rep(`if (Math.abs(p.x - z.x) < 64 && Math.abs(p.y - z.y) < 44) hurtPlayer(bossDmg("leap"), Math.sign(p.x - z.x || 1) * 260);`, `if (Math.abs(p.x - z.x) < 64 && Math.abs(p.y - z.y) < 44) hurtActor(p, bossDmg("leap"), Math.sign(p.x - z.x || 1) * 260);`);
rep(`        hurtPlayer(capDmg("charge"), z.dir * 340);`, `        hurtActor(p, capDmg("charge"), z.dir * 340);`);
rep(`if (adx < 78 && Math.abs(p.y - z.y) < 40) hurtPlayer(capDmg("melee"), z.face * 240);`, `if (adx < 78 && Math.abs(p.y - z.y) < 40) hurtActor(p, capDmg("melee"), z.face * 240);`);
// raio: cada aparelho checa o próprio jogador (o convidado faz isso em ONL.hazTick)
rep(`        const px = p.x - ex, py = p.y - 34 - ey, t = px * ux + py * uy, d = Math.abs(px * uy - py * ux);
        if (t > 0 && d < 14) {`, `        const me = S.player, px = me.x - ex, py = me.y - 34 - ey, t = px * ux + py * uy, d = Math.abs(px * uy - py * ux);
        if (!me.dead && t > 0 && d < 14) {`);
// rugido empurra quem está perto deste aparelho
rep(`        if (adx < 260 && Math.abs(p.y - z.y) < 60) {
          p.vx = Math.sign(dx || 1) * 300;
          p.vy = -160;
          p.onGround = false;
        }`, `        const me = S.player;
        if (me && !me.dead && Math.abs(me.x - z.x) < 260 && Math.abs(me.y - z.y) < 60) {
          me.vx = Math.sign(me.x - z.x || 1) * 300;
          me.vy = -160;
          me.onGround = false;
        }`);
// ================================================================== 2. botão LEVANTAR
rep(`  <button class="tbtn" id="bKick" data-hud="bKick">`, `  <button class="tbtn hidden" id="bRev" data-hud="bRev" aria-label="Levantar parceiro"><i class="rvRing"></i><svg width="26" height="22" viewBox="0 0 13 11"><g fill="#7dff6a"><rect x="5" y="0" width="3" height="3"/><rect x="4" y="3" width="5" height="4"/><rect x="2" y="4" width="2" height="2"/><rect x="9" y="4" width="2" height="2"/><rect x="4" y="7" width="2" height="4"/><rect x="7" y="7" width="2" height="4"/></g><g fill="#fff"><rect x="0" y="0" width="1" height="3"/><rect x="12" y="0" width="1" height="3"/><rect x="0" y="0" width="3" height="1"/><rect x="10" y="0" width="3" height="1"/></g></svg><span class="lb">LEVANTAR</span><b class="rvN"></b></button>
  <button class="tbtn" id="bKick" data-hud="bKick">`);
rep(`#bKick{bottom:calc(var(--strip) + 196px)}#bDodge{bottom:calc(var(--strip) + 142px)}`, `#bKick{bottom:calc(var(--strip) + 196px)}#bDodge{bottom:calc(var(--strip) + 142px)}
/* v29.25: LEVANTAR parceiro, na coluna do chute e da esquiva (aparece só perto de quem caiu) */
#bRev{right:calc(max(14px,var(--sar)) + 120px);bottom:calc(var(--strip) + 160px);width:64px;height:64px;flex-direction:column;border-color:#7dff6a;background:rgba(14,40,10,.72);box-shadow:0 0 14px rgba(125,255,106,.45);animation:rvPulse 1s ease-in-out infinite}
#bRev.on{background:rgba(60,140,40,.8);animation:none}
#bRev .lb{font:800 9px/1 var(--fs)!important;letter-spacing:.4px;margin-top:1px;color:#d8ffc8}
#bRev .rvRing{position:absolute;inset:-5px;border-radius:50%;pointer-events:none;background:conic-gradient(#7dff6a calc(var(--rv,0)*360deg),rgba(0,0,0,.35) 0);-webkit-mask:radial-gradient(circle,transparent 62%,#000 63%);mask:radial-gradient(circle,transparent 62%,#000 63%)}
#bRev .rvN{position:absolute;top:-16px;left:50%;transform:translateX(-50%);font:800 10px/1 var(--fs);color:#ffd84a;white-space:nowrap;text-shadow:1px 1px 0 #000}
@keyframes rvPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
body.hudEditing #bRev{animation:none}`);
rep(`holdBtn("bKick", () => S.input.kick = true);`, `holdBtn("bKick", () => S.input.kick = true);
holdBtn("bRev", () => S.input.rev = true, () => S.input.rev = false);`);
rep(`const TOUCH_IDS = ["stickL", "stickR", "bJump", "bKick", "bDodge",`, `const TOUCH_IDS = ["stickL", "stickR", "bJump", "bKick", "bDodge", "bRev",`);
rep(`  ["bKick", "Chute"],`, `  ["bKick", "Chute"],
  ["bRev", "Levantar parceiro"],`);
rep(`    for (const id of ["bAct", "compass", "pauseBar"]) {`, `    for (const id of ["bAct", "compass", "pauseBar", "bRev"]) {`);
// alcance maior: não precisa ficar exatamente em cima
rep(`    for (const b of bots()) if (b.down > 0 && Math.abs(b.x - p.x) < 30 && Math.abs(b.y - p.y) < 14) return b;`,
`    for (const b of bots()) if (b.down > 0 && !b.out && Math.abs(b.x - p.x) < 46 && Math.abs(b.y - p.y) < 40) return b;`);
rep(`if (a.bot && S.player && !(S.player.down > 0) && Math.abs(S.player.x - a.x) < 30 && Math.abs(S.player.y - a.y) < 14 && !(a.rev > 0)) drawTxt(g, "SEGURE ACAO"`,
`if (a.bot && S.player && !(S.player.down > 0) && Math.abs(S.player.x - a.x) < 46 && Math.abs(S.player.y - a.y) < 40 && !(a.rev > 0) && !revBtn()) drawTxt(g, "SEGURE ACAO"`);
// no celular o reviver sai da faixa de AÇÃO (vai pro botão); no PC/controle continua no E
rep(`    const r = COOP.reviveNear(p);
    if (r) return { k: "revive", b: r };`, `    const r = COOP.reviveNear(p);
    if (r && !revBtn()) return { k: "revive", b: r };`);
rep(`function nearInteract() {`, `function revBtn() {
  const t = $("touch");
  return !!t && !t.classList.contains("hidden");
}
function nearInteract() {`);
rep(`  const it = nearInteract();
  S.near = it;`, `  if (revBtn()) {
    const r = COOP.reviveNear(p);
    if (r && S.input.rev) COOP.revStep(r, dt, p);
    S.revNear = r;
  } else S.revNear = null;
  const it = nearInteract();
  S.near = it;`);
// HUD: mostra/esconde e enche o anel
rep(`      if (L.dc !== dc) {
        $("bDodge").style.setProperty("--cd", dc);
        L.dc = dc;
      }`, `      if (L.dc !== dc) {
        $("bDodge").style.setProperty("--cd", dc);
        L.dc = dc;
      }
      {
        const r = S.revNear, rk = r ? (r.rev > 0 ? Math.round(r.rev / (r.revNeed || CONFIG.coop.reviveT) * 40) : -1) + ":" + Math.ceil(r.down) + ":" + r.name : "";
        if (L.rv !== rk) {
          const rb = $("bRev");
          rb.classList.toggle("hidden", !r);
          if (!r) { rb.classList.remove("on"); S.input.rev = false; }
          else {
            rb.style.setProperty("--rv", r.rev > 0 ? clamp(r.rev / (r.revNeed || CONFIG.coop.reviveT), 0, 1).toFixed(3) : "0");
            rb.querySelector(".rvN").textContent = r.name + " \\xB7 " + Math.ceil(r.down) + "s";
          }
          L.rv = rk;
        }
      }`);

fs.writeFileSync(F, s);
console.log('ok v29.25 multi');
