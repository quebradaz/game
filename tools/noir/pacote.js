/* Junta em noir/pacote/ a arte que o jogo novo pede para abrir (noir/lista.json), em poucos arquivos grandes, e escreve noir/pacote-lista.js, que diz onde cada um está.
   O nome do arquivo leva o resumo do conteúdo: arte mudada = nome novo, e o navegador nunca usa a velha. Uso, na raiz: node tools/noir/pacote.js
   Os arquivos soltos continuam no lugar: são a fonte, e servem de reserva se um pacote não baixar. */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "../.."), DIR = path.join(R, "noir/pacote"), MAX = 2.2e6;
const lista = JSON.parse(fs.readFileSync(path.join(R, "noir/lista.json"), "utf8")).filter((f) => /\.(png|webp|json)$/.test(f));
// o que falta para o personagem aparecer vem primeiro
const PRIMEIRO = /^noir\/(mini\.json|pecas\/(atelie|corpo)\/|jogo\/(dados|pecas|arsenal|pecas_n|efeitos|t_\w+)\.)/, ordem = [...lista.filter((f) => PRIMEIRO.test(f)), null, ...lista.filter((f) => !PRIMEIRO.test(f))];
const p = [], a = {}; let L = [], n = 0;
const fecha = () => { if (!L.length) return; const b = Buffer.concat(L), h = require("crypto").createHash("sha1").update(b).digest("hex").slice(0, 10); p.push({ n: h + ".bin", t: b.length, b }); L = []; n = 0; };
for (const f of ordem) { if (!f) { fecha(); continue; } const b = fs.readFileSync(path.join(R, f)); if (n && n + b.length > MAX && !PRIMEIRO.test(f)) fecha(); a[f] = [p.length, n, b.length]; L.push(b); n += b.length; }
fecha(); fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true }); for (const q of p) fs.writeFileSync(path.join(DIR, q.n), q.b);
fs.writeFileSync(path.join(R, "noir/pacote-lista.js"), "// Feito por tools/noir/pacote.js. Não editar na mão.\nwindow.PACOTE_LISTA = " + JSON.stringify({ p: p.map((q) => ({ n: q.n, t: q.t })), a }) + ";\n");
console.log("noir/pacote: " + p.length + " arquivos, " + (p.reduce((s, q) => s + q.t, 0) / 1e6).toFixed(1) + " MB, " + lista.length + " peças");
