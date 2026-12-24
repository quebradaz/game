/* v30.02: todo menu tem como sair. Uso, na raiz e depois do v30.02-noir.js: node tools/patches/v30.02-voltar.js index.html
   No Safari do iPhone 100vh é maior que a área que aparece: ranking, perfil, loja, ajuda e outros passavam da tela e o VOLTAR ficava fora dela.
   Agora a altura é a que aparece (--tela), e noir/saida.js põe um X no canto se mesmo assim o botão não couber. */
const fs = require("fs"), alvo = process.argv[2] || "index.html"; let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
const n = s.split("100vh").length - 1; if (n !== 12) throw new Error("esperava 12 alturas de tela, achei " + n); s = s.split("100vh").join("var(--tela)");
rep(":root{--auto:1;--auto2:1;", ":root{--tela:100vh}@supports (height:100dvh){:root{--tela:100dvh}}\n:root{--auto:1;--auto2:1;");
s = s.replace(/<script defer src="noir\/offline\.js/, (m) => '<script defer src="noir/saida.js?v=30.02"></script>' + m); if (s.split("noir/saida.js").length !== 2) throw new Error("tag de saida.js");
fs.writeFileSync(alvo, s); if (alvo === "index.html") require("../noir/monta.js");
