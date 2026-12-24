/* Lista do que é guardado no aparelho para jogar sem internet: teste/offline-lista.js (página e service worker) e teste/sw.js.
   "base" = tudo para jogar os mapas e os minigames; "historia" = cenas e vozes. Chamado por tools/noir/teste.js, com o html já montado. */
const fs = require("fs"), path = require("path"), cr = require("crypto"), R = path.join(__dirname, "../..");
module.exports = (html, saida, raiz) => {
  const PULA = /(^noir\/(docs|testes|pacote)\/|\.(md|py|txt|bat|sh|DS_Store)$|^media\/intro\/)/, base = [], historia = [], anda = (d) => fs.readdirSync(path.join(R, d), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? anda(d + "/" + e.name) : [d + "/" + e.name]);
  const pac = {}; new Function("window", fs.readFileSync(path.join(R, "noir/pacote-lista.js"), "utf8"))(pac); const noPacote = pac.PACOTE_LISTA.a;
  const poe = (L, p, f) => { const b = fs.readFileSync(path.join(R, f || p)); L.push([p, cr.createHash("sha1").update(b).digest("hex").slice(0, 7), b.length]); };
  for (const f of [...anda("noir"), ...anda("media"), ...anda("audio"), ...anda("teste/sfx"), ...anda("icons")]) if (!PULA.test(f) && !noPacote[f] && !/\.(js|css)$/.test(f)) poe(/^noir\/cenas\/(voz|cam|[^/]+\.webp$)/.test(f) && !/lista\.json$/.test(f) ? historia : base, f);
  // scripts e estilos: o endereço com ?v= é o que a página pede
  const cod = new Set([...html.matchAll(/(?:src|href)="(noir\/[^"]+\.(?:js|css)(?:\?[^"]*)?)"/g)].map((m) => m[1])); for (const u of cod) if (!/offline-lista/.test(u)) poe(base, u, u.split("?")[0]);
  const o = { raiz, pagina: "teste/index.html", base, historia }; o.v = cr.createHash("sha1").update(JSON.stringify(o)).digest("hex").slice(0, 8);
  const t = "self.QZ_OFF=" + JSON.stringify(o) + ";\n"; fs.writeFileSync(path.join(R, saida, "offline-lista.js"), t);
  fs.writeFileSync(path.join(R, saida, "sw.js"), t + "self.QZ_OFF.pac=" + JSON.stringify(pac.PACOTE_LISTA) + ";\n" + fs.readFileSync(path.join(R, "noir/offline-sw.js"), "utf8"));
  const mb = (L) => (L.reduce((s, q) => s + q[2], 0) / 1e6).toFixed(0) + " MB em " + L.length; console.log("offline: base " + mb(base) + ", história " + mb(historia)); return o.v;
};
