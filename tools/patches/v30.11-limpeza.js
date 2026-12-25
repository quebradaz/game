/* v30.11: LIMPEZA. Sai do jogo o visual antigo: cenário, zumbis, boneco, luz e efeitos do canvas de antes da v30.02.
   O motor noir é o único desenho. Regras, física, economia e rede não mudam.
   Uso, na raiz do repositório: NODE_PATH=<pasta com acorn e eslint-scope>/node_modules node tools/patches/v30.11-limpeza.js index.html <versão>
   As trocas são pelo NOME da função (tools/noir/cortes.js); depois tools/noir/poda.js tira tudo que ficou sem uso. */
"use strict";
const fs = require("fs"), path = require("path"), { troca, esvazia, limpaCss, semDesenho } = require("../noir/cortes.js"), { poda, usos } = require("../noir/poda.js");
const alvo = process.argv[2] || "index.html", V = process.argv[3], RAIZ = path.join(__dirname, "../.."), ler = (n) => fs.readFileSync(path.join(__dirname, "v30.11-limpeza", n), "utf8");
let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b, n = 1) => { const q = s.split(a).length - 1; if (q !== n) throw new Error("esperava " + n + ", achei " + q + ": " + a.slice(0, 140)); s = s.split(a).join(b); };
if (V) s = s.replace(/const QZ_VERSION='[^']*';/, `const QZ_VERSION='${V}';`).replace(/const QZ_NOTE=[^\n]*/, "const QZ_NOTE='Jogo mais leve: saiu tudo que sobrava do visual antigo';");

// ---------------------------------------------------------------- 1. o quadro do jogo
// "const X = window.X = (...)" vira "const X = (...); window.X = X;": é a forma que a poda sabe ler por dentro
s = s.replace(/^(?:const (\w+) = )?window\.(\w+) = (\(\(\) => \{\n[\s\S]*?\n\}\)\(\);)/gm, (t, a, b, c) => a && a !== b || !a && b !== "SAI" ? t : `const ${b} = ${c}\nwindow.${b} = ${b};`);
const OMB = JSON.parse(ler("ombros.json")), FOLHAS = ler("folhas.json").trim();
s = troca(s, {
  render: `function render() {
  const m = M();
  S.camX = Math.round(S.cam.x);
  if (PONTE.nativa()) return PONTE.quadro(m, null, S.camX);
  PONTE.parou();
  cx.setTransform(1, 0, 0, 1, 0, 0);
  cx.fillStyle = "#000";
  cx.fillRect(0, 0, cv.width, cv.height);
}`,
  drawPlayer: "function drawPlayer(c, p) {\n  PONTE.gente(c, p);\n}",
  buildMap: `function buildMap(mi) {
  const m = MAPS[mi];
  DRAW_PERIOD = S.period || "noite";
  if (LAYERS[mi]) return;
  LAYERS[mi] = 1;
  m.foot = m.foot || [];
  ensurePerks(m);
  for (const b of m.buys) if (b.mede) b.mede();
}`,
  cutStart: `function cutStart(z, name, sub) {
  if (!z || attractMode() || CINE.chefe(z, name, sub)) return;
  FXP.chefeVem(z);
}`,
  zAlpha: `function zAlpha(kk, fr) {
  const k = kk + ":" + fr;
  if (ZALPHA[k] !== void 0) return ZALPHA[k];
  const s = SHEETS[kk], t = SILH && SILH[kk] && SILH[kk][fr];
  if (!t) return null;
  const m = new Uint8Array(s.f * s.f);
  let i = 0;
  t.replace(/([0-9a-z]+)([,;])/g, (_, n, c) => { n = parseInt(n, 36); if (c === ";") m.fill(1, i, i + n); i += n; });
  return ZALPHA[k] = m;
}`,
  loadSprites: `function loadSprites(cb) {
  const imgTry = (im, src) => { let t = 0; im.onerror = () => { if (t++ < 4) setTimeout(() => { im.src = src + (src.indexOf("?") < 0 ? "?r=" : "&r=") + t; }, 700 * t); }; im.src = src; };
  const gk = Object.keys(GUNSPR), n0 = gk.length;
  let n2 = n0;
  const done = () => {
    try {
      qzLoadStep(60 + 35 * (1 - n2 / n0), "Preparando a quebrada...");
    } catch (e) {
    }
    if (--n2 === 0) {
      assetsReady = 1;
      initGuns();
      cb();
    }
  };
  gk.forEach((k) => {
    const im = new Image();
    im.onload = () => {
      GUNSPR[k].im = im;
      done();
    };
    imgTry(im, GUNSPR[k].src);
  });
  // silhueta de cada quadro dos zumbis: diz se o tiro passou pela cabeça ou pelo corpo. Sem ela vale a caixa da cabeça
  const pega = (t) => fetch("media/hitbox/silhuetas.json").then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => { SILH = d; }).catch(() => { if (t < 6) setTimeout(() => pega(t + 1), 1500 * (t + 1)); });
  pega(0);
}`,
  ambUpdate: `function ambUpdate(dt) {
  if (M && MAPS[S.mi] && (S.mode === "play" || S.mode === "over")) FXV.update(dt); // clima da rodada; vaga-lume, papel e chuva na tela são do motor
}`,
  // a agenda do clima da partida sai da semente da sala: igual para todos no online
  ambReset: `function ambReset() {
  FXV.reset(RNG(((S.matchSeed || 3) ^ 2654435769) >>> 0), MAPS[S.mi]);
}`,
  // o clarão é do motor; daqui saem só as faíscas
  muzzleFlash: `function muzzleFlash(id, kind, mx, my, a) {
  const k = MF_KIND[id] || "pistol", n = k === "shotgun" ? 6 : k === "supp" ? 0 : 3;
  for (let i = 0; i < n; i++) S.parts.push({ x: mx, y: my, vx: Math.cos(a) * rnd(80, 220) + rnd(-40, 40), vy: Math.sin(a) * rnd(80, 220) + rnd(-40, 40), life: 0.09, max: 0.09, col: pick(["#fff3c4", "#ffcf6b", "#ff9a3c"]), sz: 1, g: 0 });
}`,
  fxUpdate: "function fxUpdate(dt) {\n  ambUpdate(dt);\n  FXP.tick(dt);\n}",
  buildHelp: "function buildHelp() {}", // os textos da AJUDA são de noir/telas.js
  // o menu é do noir (noir/menus.js); aqui fica o relógio do período do dia, que vale para a partida, e os números da conta
  TITLE: `{
  on: 0,
  t0: performance.now(),
  cur: null,
  /** Dia, tarde e noite se revezam a cada 11 s enquanto o menu está aberto. */
  hora() {
    const c = (performance.now() - this.t0) / 1e3 % 33, i = Math.floor(c / 11);
    this.cur = ["dia", "tarde", "noite"][(i + (c - i * 11 > 9.5 ? 1 : 0)) % 3];
  },
  start() {
    if (this.on) return;
    this.on = 1;
    this.hora();
    this.rel = setInterval(() => this.hora(), 500);
  },
  stop() {
    this.on = 0;
    clearInterval(this.rel);
  },
  refresh() {
    const D = SAVE.d;
    $("tCoins").textContent = D.coins;
    $("tKills").textContent = D.kills;
    $("tLvl").textContent = D.level;
    $("tXp").style.width = D.xp / lvlNeed(D.level) * 100 + "%";
    $("tBest").textContent = D.bestWave;
    $("tKills2").textContent = D.kills;
    drawAvatar($("tAvatar"));
  }
}`,
  drawAvatar: `function drawAvatar(c) {
  if (!window.MANEQUIM) return void setTimeout(drawAvatar, 300, c); // o menu abre antes do motor
  MANEQUIM.rosto(c, SAVE.d.look, SAVE.d.eq, SAVE.d.tint);
}`,
  HQ: ler("historia.js").trim(),
  CENA: "{ butantan: (cb) => HQ.fim(\"adega\", cb), fecha: () => HQ.fecha(), get on() { return HQ.on; } }",
  "LOOK.apply": "function apply() {}",
  "COOP.lookAs": `function lookAs(id, lk, eq) {
    const sig = /^net:/.test(id) ? JSON.stringify([lk, eq]) : "";
    if (LK[id] && LK[id].sig === sig) return LK[id];
    const L = rigNormLook(lk), E = rigNormEq(eq);
    return LK[id] = { L, E, key: "bot:" + id + sig, sig };
  }`,
  // miniaturas e prévias: só o personagem noir. Enquanto a arte baixa, o manequim guarda o pedido e pinta depois
  "LOOK.drawPreview": "function drawPreview(cv, opt) {\n    MANEQUIM.previa(cv, opt || {}, D());\n  }",
  "LOOK.thumb": "function thumb(cv, keys, opt) {\n    try { MANEQUIM.mini(cv, keys, opt || {}); } catch (e) { console.warn(\"mini\", e); }\n  }",
  // as cenas dos capítulos no online: as páginas ilustradas do roteiro (HQ). Sozinho passa o filme (noir/cinema.js)
  "MIS.cena": "(fim) => HQ.fim(M().id, fim)",
  "MIS.draw": "function draw() {}",
  "MIS.frente": "function frente() {}",
  "MIS.fora": "function fora() {}",
  "HIST.draw": "function draw() {}",
  "SAI.z": "function z() { return false; }",
  drawPreview: "function drawPreview() {}", // vitrine da loja: quem desenha é noir/herdados.js, por cima desta
  frameTo: "function frameTo() {}", // tela antiga do estúdio de roupa: sobrou só o catálogo e a LOJA DO DIA
  ghostRows: "function ghostRows() { return null; }",
  zLift: "function zLift() {}",
  "FUNDO.draw": "function draw() {}",
  "FXP.draw": "function draw() {}",
  "FXP.on": "() => true"
});
rep("LEVELS.map((L) => L.zones ? genLevelZ(L) : genLevel(L))", "LEVELS.map(genLevelZ)");
rep('<img src="${ART[k]}" alt="">', '<img src="noir/cenas/${{ dia: "a10_estrada", tarde: "c5_luzes", noite: "c4_escuro" }[k]}.webp" alt="">'); // sorteio do horário
s = s.replace(/^const ART = \{.*"logo": ("[^"]+").*\};$/m, "const ART = { logo: $1 }; // cartão de compartilhar");
rep(' não roda o visual novo, então os mapas não batem."', ' não conseguiu abrir o desenho do jogo. Feche e abra de novo."');
// menu antigo: fundo desenhado, vídeo, logo com escorridos e vídeo de abertura
rep('$("tLogo").src = ART.logo;\naddEventListener("resize", () => {\n  if (TITLE.on) TITLE.fit();\n});\n', "");
rep("CONFIG.periods[TITLE.cur] && ARTIMG[TITLE.cur] ? TITLE.cur", "CONFIG.periods[TITLE.cur] ? TITLE.cur");
rep("  try {\n    if (ch && TITLE.on) TITLE.vidSync();\n  } catch (e) {\n  }\n", "");
rep('document.addEventListener("visibilitychange", () => {\n  try {\n    TITLE.vidSync();\n  } catch (e) {\n  }\n});\n', "");
rep('if (document.readyState === "complete" && ARTIMG.noite && ARTIMG.noite.width)', 'if (document.readyState === "complete" && assetsReady)');
rep("      const cn = navigator.connection, intro = false; // a abertura antiga não combina com o jogo novo: a história já começa com o prólogo\n", "");
rep("      if (intro) playIntro(close);\n      else close();\n", "      close();\n");
rep("      try { window.QMENU_KICK && window.QMENU_KICK(); } catch (e) {}\n", "");
rep('    try { E.style.backgroundImage = "url(" + ART.noite + ")"; } catch (e) {}\n', "");
rep('    E.querySelector(".qeLogo").src = ART.logo;\n', "");
rep('<img class="qeLogo" alt="Quebrada Z">', "");
rep(`'<div class="qeFoot">' + (seen() ? '<button class="qeBtn" id="qeIntro">▶ VER A INTRO</button>' : "") + '</div><div class="qeVer">v'`, `'<div class="qeVer">v'`);
rep('      go(!!e.target.closest("#qeIntro"));\n', "      go();\n");
{ // cada trecho vai do começo dado até antes do fim dado
  const corta = (ini, fim) => { const a = s.indexOf(ini), b = s.indexOf(fim, a); if (a < 0 || b < 0 || s.indexOf(ini, a + 1) >= 0) throw new Error("trecho: " + ini.slice(0, 80)); s = s.slice(0, a) + s.slice(b); };
  corta("  // ---------------------------------------------------------------- vídeo do fundo do menu no celular\n", "  window.QMENU = {");
  corta("    // logo animado\n", "    // JOGAR: rebites");
  corta('  <img id="tLogo" alt="Quebrada Z">\n', '  <div class="tChips">');
  corta('  <div class="tNow"><small class="yo">AGORA NA QUEBRADA', "</div>\n\n<div id=\"campaign\"");
  corta('<canvas id="tBg"></canvas>\n<video id="tVid"', '<div id="tFx">');
  corta('<div id="hiCena" class="hidden"></div>', "\n");
  // páginas antigas da AJUDA
  corta('<div class="hlShot">', '</div>\n    <div class="hlPage" data-p="1">');
}
rep("const LAYERS = {};", "const LAYERS = {}; // mapas já preparados");
rep("withLook(b, () => drawPlayer(g, b));", "drawPlayer(g, b);");
rep("  if (CUT.on) return cutUpdate(dt);\n", "");
rep("if (!CUT.on) ", "", 3);
rep('rigDrawFrame(x, 22, 84, rigNormLook(B.look), rigNormEq(B.eq), "Idle", 0, 1, { aura: false });', "MANEQUIM.rosto(cv, B.look, B.eq, null);");
rep(" else rigDrawFrame(x, 20 * sc, 62 * sc, LOOK.rigLook(sl), LOOK.eqItems(eq, sl), \"Idle\", 0, sc, {});", "");
rep('    pagina, cena, escolhe, fecha: acabaCena, get cenaOn() { return !!CI.on; }, get ci() { return CI; }, get x()', '    cena, fecha: () => HQ.fecha(), get cenaOn() { return HQ.on; }, get x()');
rep('try { rigDrawFrame(cv.getContext("2d"), 46, 156, rigLook(lk), eqItems(ui.eq, lk), "Idle", 0, 2, { face: 1 }); } catch (e) {}', "MANEQUIM.vem(() => MANEQUIM.pinta(cv.getContext(\"2d\"), 48, 150, 2, lk, ui.eq, null), cv);");
rep('rigDrawFrame(x, 20 * scale, 62 * scale, L, E, "Idle", 0, scale, { aura: false });', "");
rep('    else if (t === "e" && camp() && h.mx) MIS.escolhe(String(d[1]));\n', "");
rep("  m.main = (c, R2) => drawZones(c, R2, m);\n  m.fg = (c, R2) => drawZonesFg(c, R2, m);\n  m.door = drawDoor;\n", "");
const tira = (ini, fim) => { const a = s.indexOf(ini), b = s.indexOf(fim, a); if (a < 0 || b < 0 || s.indexOf(ini, a + 1) >= 0) throw new Error("trecho: " + ini.slice(0, 80)); s = s.slice(0, a) + s.slice(b + fim.length); };
tira("  const dp0 = drawPlayer;\n  drawPlayer = function (c, p) {\n    let L = null;", "mostra(v, 0); }\n  };\n"); // a arma animada e a skin do parceiro: noir/pinturas.js
tira("  const dp0 = drawPlayer;\n  drawPlayer = function (c, p) {\n    if (!p || !p.remote", "GUNS[k] = bak[k]; }\n  };\n");
tira("      if (!st.previa) {\n        const a = arte();\n        if (!a) { st.previa = { vazio: 1 }; }", "      drawPlayer(x, j);\n");
tira("(() => {\n  const spec = {\n    cooler:", "eval(n + \"=w\");\n    } catch (e) {\n    }\n  }\n})();\n"); // marcava o lugar dos móveis enquanto o cenário antigo era pintado
tira("/* v29.98 LUZ NOVA (window.LUZ3)", "\nLUZ3.inicio();\n");
tira("/* v29.98 VIDRO:", "\n  return V;\n})();\n");
// imagem do mapa nos menus: a capa do capítulo; mapa do criador é fotografado pelo motor
rep("function scenePreview(mi, w2, h) {", `/** Endereço da imagem de um mapa para os menus. */
function capaMapa(mi) {
  const m = MAPS[mi], c = m && window.QZMENU && QZMENU.capa(m.id);
  if (c || !m || !PONTE.pronto) return c || "noir/cenas/p04_adega.webp";
  const mh = 170;
  return PONTE.vista(m, { x: m.start[0], mh, y: 150, sh: 1 + 150 / mh - 2 * 0.86, w: 640, h: 360, t: 3 }).toDataURL("image/jpeg", 0.8);
}
function scenePreview(mi, w2, h) {`);
rep('try { url = scenePreview(i, 640, 360).toDataURL("image/jpeg", 0.82); } catch (e) {}', "try { url = capaMapa(i); } catch (e) {}");
rep('try { url = scenePreview(mi, 640, 360).toDataURL("image/jpeg", 0.8); } catch (e) {}\n      if (window.QZMENU && !cm) url = QZMENU.capa(L.map) || url;', "try { url = capaMapa(mi); } catch (e) {}");
rep('const capa = window.QZMENU && QZMENU.capa(m.id); // noir: a capa do capítulo é a cena dele\n    const pv = capa ? Object.assign(new Image(), { src: capa, alt: "" }) : scenePreview(i, 320, 180);\n    if (capa) pv', 'const pv = Object.assign(new Image(), { src: capaMapa(i), alt: "" });\n    pv');
rep('cv = scenePreview(mi, 192, 108); cv.className', 'cv = Object.assign(new Image(), { src: capaMapa(mi), alt: "" }); cv.className');
rep('this.art = scenePreview(mi, 640, 360).toDataURL("image/jpeg", 0.8);', "this.art = capaMapa(mi);");
rep("  if (LUZ3.vigia(rdt)) { FPSW.low = 0; return; }\n", "");
rep('    <p style="margin:6px 0 8px">Luz nova</p>\n    <div class="seg" id="luzSeg"><button data-v="off">Desligada</button><button data-v="on">Ligada</button></div>\n    <p class="segNote" id="luzNote"></p>\n', "");
rep("    if (typeof GIB !== \"undefined\" && GIB.empurra(p.x + f * K2.reach * 0.6, p.y - 6, K2.reach * 0.6, 200, f)) hit = true;\n", "");
// folhas dos zumbis: ficam só as medidas (quadros, tamanho, eixo); os ombros do boneco (de onde sai a mira) viram uma lista pronta
{
  const a = s.indexOf("const SHEETS = {"), b = s.indexOf("\n", a);
  if (a < 0) throw new Error("SHEETS");
  s = s.slice(0, a) + "// medidas de cada animação: quadros, tamanho do quadro e eixo. O desenho é do motor noir\nconst SHEETS = " + FOLHAS + ";\nlet SILH = null; // media/hitbox/silhuetas.json\n" +
    "// ombros do jogador por animação e inclinação da mira, um item por quadro: [dx, dy, ombro de perto x, y, ombro de longe x, y]\nfor (const [k, L] of Object.entries(" + JSON.stringify(OMB) + ")) SHEETS[\"c3_b\" + k] = { n: L.length, f: 128, ax: 61, offs: L.map((q) => [q[0], q[1]]), sh: L.map((q) => ({ ns: [q[2], q[3]], fs: [q[4], q[5]] })) };" + s.slice(b);
}

// ---------------------------------------------------------------- 2. o que só alimentava o desenho antigo
s = s.replace(/^  S\.(?:mfl = null|(?:mfls|sprays|splats|gifts|slashes|booms) = \[\]|puffs = \[\]|dyn = \[\]);\n/gm, "").replace(/^  if \(S\.puffs\.length > fc\).*\n/m, "").replace(/^  S\.dyn = S\.dyn\.filter\(.*\n/m, "");
{ const a = s.indexOf("      const mine = S.mfl;"), b = s.indexOf("\n", s.indexOf("S.dyn.push", a)), i = s.lastIndexOf("    try {", a); if (a < 0 || a - i > 20) throw new Error("clarão do parceiro"); s = s.slice(0, i) + "    muzzleFlash(id, w.kind, mx, my, a);" + s.slice(b); }
const r = esvazia(s, [
  "S.puffs.push", "S.dyn.push", "S.booms.push", "S.slashes.push", "updateBooms",
  "cutDraw", "cutUpdate", "FXP.draw", "FXP.toca", "FXP.limpa", "FXP.explosao", "GIB.morte", "GIB.empurra", "GIB.draw", "GIB.semCabeca",
  "spray", "drop", "drops", "decal", "flashAt", "bleedDrip", "zWound", "zBleedTick", "candleBlast", "splat", "stampSpr", "decalClear", "clearGore", "updateGore2", "updateSlashes", "ambSpawn",
  "LOOK.apply", "applySkin", "buildLook", "LUZ3.some", "zLift", "PROF.fixMap", "VIDRO.ret", "VIDRO.lata", "VIDRO.poli", "VIDRO.pinta"
], ["fxReduced", "rnd", "pick", "M", "leve"]);
s = r.html;
if (process.env.PARA) { fs.writeFileSync(alvo, s); console.log(r.conta); process.exit(); }

// peças do criador de mapas com arte nova (noir/criador-pecas.js): o desenho antigo delas não é mais chamado. Placa com texto próprio só entra se noir/criador-texto.js souber escrever nela
{
  const w = {}; for (const f of ["criador-pecas", "criador-texto"]) new Function("window", "document", fs.readFileSync(path.join(RAIZ, "noir", f + ".js"), "utf8"))(w, { fonts: { check: () => true, load: () => Promise.resolve() } });
  const V2 = w.CRIA_PECAS.V, LU = w.CRIA_TEXTO.LUGAR, q = semDesenho(s, (id, o) => V2[id] && (V2[id].id || LU[id] || !/\btxt\b/.test(o)));
  s = q.html; console.log("peças sem o desenho antigo:", q.ids.length, "de", Object.keys(V2).length);
  // a fase é montada antes de a arte nova carregar: até lá a peça é um quadradinho vazio, sem tentar desenhar
  rep(`    const w1 = TXT.cresce(it, D);
    if (w1 !== it.w) it`, `    if (!D.fn) return VAZIA || (VAZIA = { c: mkCanvas(16, 16)[0], w: 16, h: 16, ox: -8, oy: -15 }); // a arte nova ainda não carregou
    const w1 = TXT.cresce(it, D);
    if (w1 !== it.w) it`);
  rep("  function figNu(it) {", "  let VAZIA = null;\n  function figNu(it) {");
  rep("MAPA.def(cat, id, nome, (c, R, x, y, it) => {\n      EST = it.est", "MAPA.def(cat, id, nome, fn && ((c, R, x, y, it) => {\n      EST = it.est");
  rep(`finally { EST = "a"; }
    }, Object.assign({ cen: 1 }, o));`, `finally { EST = "a"; }
    }), Object.assign({ cen: 1 }, o));`);
  if (process.env.PECAS) fs.writeFileSync(process.env.PECAS, JSON.stringify(q.ids));
}

// ---------------------------------------------------------------- 3. poda
// módulos e valores montados na abertura que podem sair quando ninguém usa
const SAEM = "GLOW AURA EVT IPAL RZ ZRIG GIB CARTAZ TRACER SPRP DRP DRIP FLAME TORCH ICON_COIN ICON_SKULL ICON_CHIP LUZ3 VIDRO".split(" ");
rep('  im.onload = () => { pronto = true; };\n  im.src = "media/fx/efeitos.webp";\n', "");
rep("  const im = new Image();\n  let pronto = false, L = [], fila", "  const pronto = true;\n  let L = [], fila");
{ // o resto da apresentação antiga do chefe
  const f = path.join(RAIZ, "noir/ponte.js"), t = fs.readFileSync(f, "utf8");
  if (t.includes("if (CUT.on) cutDraw(cx); ")) fs.writeFileSync(f, t.replace("if (CUT.on) cutDraw(cx); ", ""));
}
const fora = fs.readdirSync(path.join(RAIZ, "noir")).filter((f) => /\.js$/.test(f) && !/lista\.js$/.test(f)).map((f) => usos(fs.readFileSync(path.join(RAIZ, "noir", f), "utf8"))).join("\n")
  // funções que só os testes chamam também ficam (PET.buy, MAPA.daCampanha...)
  + "\n" + [...new Set(fs.readdirSync(path.join(RAIZ, "tools/qa")).filter((f) => /\.js$/.test(f)).flatMap((f) => fs.readFileSync(path.join(RAIZ, "tools/qa", f), "utf8").match(/(?<![\w$.])[A-Z][A-Z0-9_]+(?:\.\w+)+/g) || []))].filter((n) => !/^(RZ|RIG|RIG_CUR|CUT|IMG|ARTIMG|QFX|AMB|FXP|ZONES|PROPS|PROF)\.|^MAPA\.(draw|poe)|^FXV\.(sky|ground|grab|post|tile|cloudSpr|SKY)\b/.test(n)).join("\n");
const p = poda(s, { fora, fica: ["QZ_NOTE", "QZ_VERSION"], aprova: SAEM, quem: process.env.QUEM && ((q) => fs.writeFileSync(process.env.QUEM, JSON.stringify(q))) });
console.log("saíram", p.tirados.length, "itens;", s.length, "->", p.html.length, "| conferir:", p.duvida.join(" "));
const fim = limpaCss(p.html, "tLogo qmLogo qmZ qmDrip qmGlint hiCena hlShot hlImg hlList pin tBg tVid tNow tPeriod qeLogo qeFoot qeBtn qmIntro qeSkip luzSeg".split(" "));
fs.writeFileSync(alvo, fim);
if (process.env.TIRADOS) fs.writeFileSync(process.env.TIRADOS, JSON.stringify(p.tirados));
