/* Monta teste/index.html: o jogo novo (v30.02) num endereço à parte, https://quebradaz.github.io/game/teste/, sem trocar o jogo de quem está jogando.
   Uso, na raiz do repositório, com o index.html ainda na versão de hoje: node tools/noir/teste.js
   É o index.html de hoje com as trocas do patch v30.02-noir, mais <base href="../"> (mídia, noir/ e sw.js vêm da raiz), a marca TESTE e os sons que mudam em teste/sfx/.
   Para publicar de vez: node tools/patches/v30.02-noir.js index.html e apagar a pasta teste/. */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "../..");
require("./pacote.js"); // a arte junta em poucos arquivos
let s = fs.readFileSync(path.join(R, "index.html"), "utf8");
const troca = (a, b, i) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("troca " + i + ": esperava 1, achei " + n + "\n" + a.slice(0, 160)); s = s.replace(a, () => b); };
JSON.parse(fs.readFileSync(path.join(R, "tools/patches/v30.02-noir/trocas.json"), "utf8"))["index.html"].forEach(([a, b], i) => troca(a, b, i));
troca('<meta charset="utf-8">\n', '<meta charset="utf-8">\n<base href="../">\n<meta name="robots" content="noindex">\n', "base");
troca("<title>Quebrada Z</title>", "<title>Quebrada Z (teste)</title>", "título");
troca('<link rel="manifest" href="manifest.webmanifest">\n', "", "manifesto");
troca('$("qzVer").textContent = "v" + QZ_VERSION', '$("qzVer").textContent = "TESTE v" + QZ_VERSION', "versão");
troca('fetch("media/sfx/index.json")', 'fetch("teste/sfx/index.json")', "lista de sons");
troca('fetch("media/sfx/" + k + "_" + i + ".mp3")', 'fetch((k === "amb_noite" || k === "amb_praia" ? "teste/sfx/" : "media/sfx/") + k + "_" + i + ".mp3")', "sons");
// arquivo de noir/ mudado = endereço novo, senão o navegador usa o guardado
const h = require("crypto").createHash("sha1"); for (const f of fs.readdirSync(path.join(R, "noir")).sort()) if (/\.(js|css)$/.test(f)) h.update(fs.readFileSync(path.join(R, "noir", f)));
s = s.split("?v=30.02").join("?v=30.02-" + h.digest("hex").slice(0, 7));
// guarda no aparelho e joga sem internet: service worker só deste endereço
troca('navigator.serviceWorker.register("sw.js")', 'navigator.serviceWorker.register("teste/sw.js", { updateViaCache: "none" })', "service worker");
fs.mkdirSync(path.join(R, "teste"), { recursive: true }); const vo = require("./offline.js")(s, "teste", "../");
s = s.replace(/(<script defer src="noir\/offline\.js)/, () => '<script defer src="teste/offline-lista.js?v=' + vo + '"></script>' + RegExp.$1); fs.writeFileSync(path.join(R, "teste/index.html"), s); console.log("teste/index.html: " + s.length + " letras");
