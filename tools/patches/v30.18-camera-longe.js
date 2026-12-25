/* v30.18: no celular a câmera fica mais longe e o personagem não vai para trás da HUD. Uso, na raiz e em cima da v30.17: node tools/patches/v30.18-camera-longe.js index.html [versão]
   A câmera do desenho está em noir/ponte.js (PT.quadro); a HUD, em noir/toque.js e noir/rua.js. Aqui ficam os números e o tanto de mundo que cabe na tela. */
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.18"; let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
s = s.replace(/const QZ_VERSION='[^']*';/, () => "const QZ_VERSION='" + V + "';").replace(/const QZ_NOTE='[^']*';/, () => "const QZ_NOTE='No celular a câmera ficou mais longe e a HUD menor e transparente';");

rep(`  view: { zoom: 1.6, zoomLeve: 1.22, anchor: 0.8, follow: 5 },`, `  view: { zoom: 1.6, zoomLeve: 1.22, anchor: 0.8, follow: 5,
    // celular: rua e dentro = quantas vezes mais mundo aparece; chao = altura do chão na tela (menor = pés mais altos, longe da arma);
    // sobe = quanto a câmera acompanha quem sobe; esq e dir = faixa da tela em que o personagem fica, livre dos botões (0 = beira esquerda, 1 = direita);
    // hud = tamanho dos botões; papel = tamanho das outras peças da HUD, em cima do dos botões
    cel: { rua: 1.18, dentro: 1.36, chao: 0.56, sobe: 0.72, esq: 0.32, dir: 0.66, hud: 0.9, papel: 0.92 } },`);

rep(`function resize() {
  rotlApply();`, `/** Ajuste da câmera no celular (CONFIG.view.cel); null no computador. */
const camCel = () => DEVP.kind === "pc" ? null : CONFIG.view.cel;
/** Leva o começo da câmera (x) para dentro do mapa m. No celular ela passa um pouco da ponta, só o bastante para p não ficar debaixo dos botões. */
function camLim(x, m, p) {
  const c = camCel(), q = clamp(x, 0, Math.max(0, m.w - VW));
  return c && p ? clamp(q, p.x - VW * c.dir, p.x - VW * c.esq) : q;
}
function resize() {
  rotlApply();`);
rep(`window.PONTE && PONTE.on ? CONFIG.view.zoom : CONFIG.view.zoomLeve : 1;`, `window.PONTE && PONTE.on ? CONFIG.view.zoom / (camCel() ? camCel().rua : 1) : CONFIG.view.zoomLeve : 1;`);
rep(`S.cam.x = lerp(S.cam.x, clamp(tx2, 0, Math.max(0, m.w - VW)), Math.min(1, dt * (S.player ? 7 : 1.5)));`, `S.cam.x = lerp(S.cam.x, camLim(tx2, m, ONL.camP() || S.player), Math.min(1, dt * (S.player ? 7 : 1.5)));`);
fs.writeFileSync(alvo, s); console.log("ok: v" + V);
