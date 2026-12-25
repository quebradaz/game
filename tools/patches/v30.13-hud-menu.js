/* v30.13: o HUD da partida não fica mais por cima do menu. Uso, na raiz e em cima da v30.12: node tools/patches/v30.13-hud-menu.js index.html [versão]
   O HUD aparece com a classe "noir" do body, e quem liga e desliga essa classe é PONTE.nativa(), chamada só ao desenhar a partida.
   No menu nada é desenhado, então a classe ficava ligada. Agora toMenu() confere na hora de sair. */
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.13"; let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
rep("const QZ_VERSION='30.12';", "const QZ_VERSION='" + V + "';");
s = s.replace(/const QZ_NOTE='[^']*';/, () => "const QZ_NOTE='O placar da partida não fica mais por cima do menu';");
rep(`  $("shop").classList.add("hidden");
  document.body.classList.remove("playing");
`, `  $("shop").classList.add("hidden");
  document.body.classList.remove("playing");
  if (window.PONTE && PONTE.nativa) PONTE.nativa(); // no menu ninguém desenha a partida: sem isto o HUD dela (body.noir) ficava por cima do menu
`);
fs.writeFileSync(alvo, s);
console.log("ok ->", V, "(agora: node tools/noir/monta.js)");
