/* v30.03: HUD da Rua. Uso, na raiz e depois do v30.02-voltar.js: node tools/patches/v30.03-hud-rua.js index.html
   O desenho está em noir/rua.js (e os números em noir/hud.js); as telas de vestir no celular em noir/camarim.js; aqui entram só as tags e a versão. */
const fs = require("fs"), alvo = process.argv[2] || "index.html"; let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
rep("const QZ_VERSION='30.02';", "const QZ_VERSION='30.03';");
s = s.replace(/const QZ_NOTE='[^']*';/, () => "const QZ_NOTE='HUD nova da rua, menu do personagem arrumado no celular e chefe que não fica preso na porta';");
const tag = /<script defer src="noir\/toque\.js\?v=[^"]*"><\/script>/, m = tag.exec(s); if (!m) throw new Error("tag de toque.js"); rep(m[0], m[0] + '<script defer src="noir/rua.js?v=30.03"></script><script defer src="noir/camarim.js?v=30.03"></script>');
fs.writeFileSync(alvo, s); if (alvo === "index.html") require("../noir/monta.js");
