/* v30.02: o jogo passa a ser o noir (PR 131, do Diego) ligado na conta, no online e nos menus.
   Uso, na raiz do repositório e em cima da v30.01: node tools/patches/v30.02-noir.js index.html
   Troca o index.html e o launcher/launcher.js. Depois roda tools/noir/monta.js, que faz os pacotes de arte, a lista do offline e o sw.js.
   As trocas estão em v30.02-noir/trocas.json, um par [antes, depois] por trecho; cada "antes" tem de existir uma vez só. */
const fs = require("fs"), path = require("path");
const alvo = process.argv[2] || "index.html", raiz = path.dirname(path.resolve(alvo)), T = JSON.parse(fs.readFileSync(path.join(__dirname, "v30.02-noir/trocas.json"), "utf8")), sai = [];
for (const nome of Object.keys(T)) {
  const f = nome === "index.html" ? alvo : path.join(raiz, nome); let s = fs.readFileSync(f, "utf8");
  T[nome].forEach(([a, b], i) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(nome + ", troca " + i + ": esperava 1, achei " + n + "\n" + a.slice(0, 160)); s = s.replace(a, () => b); });
  sai.push([f, s, T[nome].length]);
}
for (const [f, s, n] of sai) { fs.writeFileSync(f, s); console.log(f + ": " + n + " trocas"); }
if (alvo === "index.html") require("../noir/monta.js");
