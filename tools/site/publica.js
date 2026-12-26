// Copia site/ para o repositório do endereço principal (quebradaz.github.io). Não apaga o que já está lá (imprensa.html e os vídeos dela).
// Uso: node tools/site/publica.js <pasta do clone de quebradaz/quebradaz.github.io>
const fs = require("fs"), path = require("path");
const de = path.resolve(__dirname, "../../site"), para = process.argv[2];
if (!para || !fs.existsSync(path.join(para, "imprensa.html"))) { console.error("passe a pasta do clone de quebradaz/quebradaz.github.io"); process.exit(1); }
fs.cpSync(de, para, { recursive: true });
console.log("copiado para " + para);
