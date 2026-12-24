/* v30.02: o jogo passa a ser o noir (PR 131, do Diego) ligado na conta, no online e nos menus.
   Uso, na raiz do repositório e em cima da v30.01: node tools/patches/v30.02-noir.js index.html
   Troca o index.html e também o sw.js e o launcher/launcher.js. A arte, as cenas e os scripts ficam na pasta noir/.
   Também põe em media/sfx/ os três arquivos de som que mudam (guardados em teste/sfx/ enquanto o jogo novo está só no endereço de teste).
   As trocas estão em v30.02-noir/trocas.json, um par [antes, depois] por trecho; cada "antes" tem de existir uma vez só. */
const fs = require("fs"), path = require("path");
const alvo = process.argv[2] || "index.html", raiz = path.dirname(path.resolve(alvo)), T = JSON.parse(fs.readFileSync(path.join(__dirname, "v30.02-noir/trocas.json"), "utf8")), sai = [];
for (const nome of Object.keys(T)) {
  const f = nome === "index.html" ? alvo : path.join(raiz, nome); let s = fs.readFileSync(f, "utf8");
  T[nome].forEach(([a, b], i) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(nome + ", troca " + i + ": esperava 1, achei " + n + "\n" + a.slice(0, 160)); s = s.replace(a, () => b); });
  sai.push([f, s, T[nome].length]);
}
for (const [f, s, n] of sai) { fs.writeFileSync(f, s); console.log(f + ": " + n + " trocas"); }
const som = path.join(raiz, "teste/sfx"); if (fs.existsSync(som)) for (const f of fs.readdirSync(som)) { fs.copyFileSync(path.join(som, f), path.join(raiz, "media/sfx", f)); console.log("media/sfx/" + f); }
