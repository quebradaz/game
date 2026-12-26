/* Fecha uma versão do jogo. Rodar na raiz do repositório DEPOIS de todo patch no index.html e de toda mudança em noir/, media/, audio/ ou icons/:
     node tools/noir/monta.js
   Faz os pacotes de arte (pacote.js), sobe o ?v= dos scripts e estilos de noir/ no index.html, e escreve noir/offline-lista.js e sw.js.
   A versão sai de QZ_VERSION do index.html. Rodar duas vezes seguidas não muda nada. */
const fs = require("fs"), path = require("path"), cr = require("crypto"), R = path.join(__dirname, "../.."), F = path.join(R, "index.html");
require("./pacote.js");
let s = fs.readFileSync(F, "utf8"); const V = (/const QZ_VERSION='([^']+)'/.exec(s) || [])[1]; if (!V) throw new Error("não achei QZ_VERSION no index.html");
// arquivo de noir/ mudado = endereço novo, senão o navegador usa o guardado
const h = cr.createHash("sha1"); for (const f of fs.readdirSync(path.join(R, "noir")).sort()) if (/\.(js|css)$/.test(f) && f !== "offline-lista.js" && f !== "versao.js") h.update(fs.readFileSync(path.join(R, "noir", f)));
const v = V + "-" + h.digest("hex").slice(0, 7); let n = 0;
s = s.replace(/<script defer src="noir\/offline-lista\.js[^"]*"><\/script>/g, "").replace(/((?:src|href)="noir\/[^"?]+\.(?:js|css)\?v=)[^"]*"/g, (m, a) => { n++; return a + v + '"'; }); if (!n) throw new Error("index.html sem os scripts de noir/");
// diz à página de que versão são os arquivos que estão no ar: página velha com arquivo novo não abre misturada (ARRANQUE, no index.html)
fs.writeFileSync(path.join(R, "noir/versao.js"), "/* montado por tools/noir/monta.js */ARRANQUE.versao(" + JSON.stringify(v) + "," + (n + 1) + ");\n");
const vo = require("./offline.js")(s, V), a = '<script defer src="noir/offline.js'; if (s.split(a).length !== 2) throw new Error("não achei a tag de noir/offline.js");
s = s.replace(a, () => '<script defer src="noir/offline-lista.js?v=' + vo + '"></script>' + a); fs.writeFileSync(F, s); console.log("index.html v" + V + ": " + n + " arquivos de noir/ em ?v=" + v);
