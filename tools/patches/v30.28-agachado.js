// v30.28: quem continuava do checkpoint voltava agachado. O conserto está em noir/checkpoint.js; aqui só sobe a versão.
// Uso, na raiz: node tools/patches/v30.28-agachado.js index.html [versão-nova]   e depois: node tools/noir/monta.js
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.28";
let s = fs.readFileSync(alvo, "utf8");
const troca = (re, b) => { if (!re.test(s)) throw new Error("não achei " + re); s = s.replace(re, () => b); };
troca(/const QZ_VERSION='[^']*';/, "const QZ_VERSION='" + V + "';");
// a limpeza da v30.27 tirou QZ_NOTE (nada no jogo a usa: quem lê é o aviso de versão nova, no texto da página). Volta para a linha de baixo.
s = s.replace(/const QZ_NOTE=(["'])[^\n]*?\1;\r?\n/, "");
troca(/const QZ_VERSION='[^']*';/, "const QZ_VERSION='" + V + "';\nconst QZ_NOTE='Quem continua a história do checkpoint não volta mais agachado.';");
fs.writeFileSync(alvo, s);
