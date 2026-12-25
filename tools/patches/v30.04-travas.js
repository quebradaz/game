/* v30.04: o jogo não trava mais sem volta. Uso, na raiz e em cima da v30.03: node tools/patches/v30.04-travas.js index.html [versão]
   1) Partida espera (sozinho) enquanto noir/motor.js recupera a imagem; se o navegador parar de chamar o laço, ele é chamado de novo.
   2) Folhas do zumbi antigo só existem quando alguém usa o desenho antigo (eram uns 120 MB parados em todo celular).
   3) Sons do banco guardados em 32 kHz e mono no celular. O resto da versão está direto em noir/ (motor, boneco, ponte, cinema, menu, caixa). */
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.04"; let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
rep("const QZ_VERSION='30.03';", "const QZ_VERSION='" + V + "';");
s = s.replace(/const QZ_NOTE='[^']*';/, () => "const QZ_NOTE='O jogo parou de travar: a imagem volta sozinha e ele gasta bem menos memória';");

// ---------- 1. laço ----------
{ const i = s.indexOf("function loop(ts) {\n  const d = ts - VSY.prev;"), f = s.indexOf("\n}\n", i); if (i < 0 || f < 0) throw new Error("não achei o laço");
  let l = s.slice(i, f); if (l.split("requestAnimationFrame(loop);").length !== 4) throw new Error("laço mudou"); l = l.split("requestAnimationFrame(loop);").join("LOOPID = requestAnimationFrame(loop);");
  const a = "    if (S.hitStop > 0) S.hitStop -= dt;\n"; if (l.split(a).length !== 2) throw new Error("hitStop"); l = l.replace(a, "    if (window.IMAGEM_FORA && !ONL.live()) { // sem imagem ninguém apanha no escuro; no online o mundo não para\n    } else if (S.hitStop > 0) S.hitStop -= dt;\n");
  s = s.slice(0, i) + "let LOOPID = 0;\n" + l + s.slice(f); }
rep("// v29.28: no online, aba escondida ou janela coberta", `// v30.04: ao voltar para o jogo, às vezes o iPhone não chama mais o laço e tudo fica parado. Com a tela à vista e 1,5 s sem quadro, chama de novo
setInterval(() => {
  if (document.hidden || !last || performance.now() - last < 1500) return;
  cancelAnimationFrame(LOOPID);
  loop(performance.now());
}, 250);
// v29.28: no online, aba escondida ou janela coberta`);

// ---------- 2. zumbi antigo ----------
rep("  function build() {\n    if (!RZ.O) RZ.O = RZ.c(RIG_O);\n", `  // O visual novo não usa estas folhas: servem para medir cabeça e corpo ao abrir e depois são soltas.
  // Quem pedir uma (desenho antigo, sem WebGL2) recebe na hora, feita naquele momento.
  const NOVO = visualNovo();
  function tarde(O, k, f) {
    Object.defineProperty(O, k, { configurable: true, enumerable: true, get() { const c = f(); O[k] = c; return c; }, set(c) { Object.defineProperty(O, k, { value: c, writable: true, configurable: true, enumerable: true }); } });
  }
  function solta() {
    if (!NOVO) return;
    for (const base in BASE) for (const k in SHEETS) if (k.indexOf(base + "_") === 0) {
      const c = IMG[k];
      tarde(IMG, k, () => sheet(base, k, lookEq(base, null)));
      c.width = c.height = 0; // no Safari a memória do canvas só sai na hora assim
    }
  }
  function build() {
    if (!RZ.O) RZ.O = RZ.c(RIG_O);
`);
rep(`        VIMG[vid + ":" + k] = IMG[k];
        if (ZARM[v.acc]) {`, `        if (NOVO) {
          const muda = v.shirt || v.pants || v.skin || v.hair || VO[vid] || ZHAT[v.acc] || ZBACK[v.acc];
          tarde(VIMG, vid + ":" + k, () => muda ? sheet(v.base, k, lookEq(v.base, vid)) : IMG[k]);
          if (ZARM[v.acc]) tarde(VIMG, vid + "~:" + k, () => sheet(v.base, k, lookEq(v.base, vid + "~")));
          continue;
        }
        VIMG[vid + ":" + k] = IMG[k];
        if (ZARM[v.acc]) {`);
// folhas do corpo antigo de quem joga: as parado e andando ficam (medidas); as 5 inclinações da mira e a aura só no desenho antigo
rep("function rigPump() {\n", `/** true enquanto o jogo desenha (ou ainda vai desenhar) no visual novo */
function visualNovo() { return !/[?&]noir=0/.test(location.search) && typeof WebGL2RenderingContext !== "undefined" && !(window.PONTE && PONTE.erro > 3); }
let RIG_ESPERA = 0;
function rigPump() {
  if (visualNovo()) { if (!RIG_ESPERA) RIG_ESPERA = setTimeout(() => { RIG_ESPERA = 0; rigPump(); }, 2000); return; }
`);
rep("  return { BASE, VO, build, pending };", "  return { BASE, VO, build, solta, pending };");
rep("  zGradeAll();\n}\n// v26:", "  zGradeAll();\n  ZRIG.solta();\n}\n// v26:");

// ---------- 3. banco de som ----------
rep("  function load(k) {\n    if (!SOM.idx || !SOM.idx[k] || SOM.buf[k] || SOM.pend[k]) return;\n", `  // celular: 32 kHz (o ouvido não nota no alto-falante dele) e, em som curto, um canal só. O banco inteiro cai de uns 150 MB para uns 50
  let dec = null; const magro = () => { if (dec === null) { dec = false; if (typeof DEVP !== "undefined" && DEVP.kind !== "pc") try { dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 32000); } catch (e) {} } return dec || ac; };
  const junta = (b) => { if (!dec || b.numberOfChannels < 2 || b.duration > 9) return b; const c = ac.createBuffer(1, b.length, b.sampleRate), o = c.getChannelData(0), x = b.getChannelData(0), y = b.getChannelData(1); for (let i = 0; i < o.length; i++) o[i] = (x[i] + y[i]) / 2; return c; };
  function load(k) {
    if (!SOM.idx || !SOM.idx[k] || SOM.buf[k] || SOM.pend[k]) return;
`);
rep("        const p = ac.decodeAudioData(ab, ok, no);\n        if (p && p.catch) p.catch(no);\n      })).then((b) => { L.push(b); })", "        const p = magro().decodeAudioData(ab, ok, no);\n        if (p && p.catch) p.catch(no);\n      })).then((b) => { L.push(junta(b)); })");

// a música do menu fica decodificada inteira na memória: durante a partida ela sai, e volta quando o menu voltar
rep("try { this.s.stop(); } catch (e) {} this.s = null; } }", "try { this.s.stop(); } catch (e) {} this.s = null; } clearTimeout(this.sai); this.sai = setTimeout(() => { if (this.paused) this.b = this.pega = null; }, 8000); }");
rep("  while (RIG_CACHE_KEYS.length > 2) delete", "  while (RIG_CACHE_KEYS.length > (visualNovo() ? 1 : 2)) delete");

// ---------- 4. caixa-preta ----------
rep('<script defer src="noir/saida.js', '<script defer src="noir/caixa.js?v=' + V + '"></script><script defer src="noir/saida.js');
fs.writeFileSync(alvo, s); if (alvo === "index.html") require("../noir/monta.js");
