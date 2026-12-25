// v30.17: a primeira vez no jogo abre a criação completa do personagem (Marcos ou Duda), e é ele que protagoniza a campanha.
// O desenho está em noir/ (provador.js, papel.js, eu-cena.js, cinema.js, pacote.js); aqui só o que muda no index.html.
// Uso, na raiz: node tools/patches/v30.17-protagonista.js index.html [versão-nova]   e depois: node tools/noir/monta.js
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.17";
let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
const NOTA = "Crie o seu Marcos ou a sua Duda por completo já na primeira vez, e jogue a história com o seu personagem.";
s = s.replace(/const QZ_VERSION='[^']*';/, () => "const QZ_VERSION='" + V + "';").replace(/const QZ_NOTE="[^"]*";/, () => 'const QZ_NOTE="' + NOTA + '";');

// ---------- arquivos novos ----------
{ const m = s.match(/<script src="noir\/cinema\.js[^"]*"><\/script>/); if (!m) throw new Error("cinema.js"); rep(m[0], '<script src="noir/papel.js"></script><script src="noir/eu-cena.js"></script>' + m[0]); }

// ---------- criação do personagem ----------
rep("  return { rigDef, SPRAY, tintOk,", `  /** as três peças de uma roupa de começo, prontas para vestir */
  function roupa(id) {
    const eq = {}, o = OUTFITS.find((z) => z.id === id) || OUTFITS[0];
    SLOTS.forEach((s) => { eq[s] = null; });
    o.items.forEach((k) => equipInto(eq, k));
    return eq;
  }
  /** fim da criação (noir/provador.js): aparência da conta e roupa do começo, que passa a ser da pessoa */
  function cria(look, id) {
    const d = SAVE.d, o = OUTFITS.find((z) => z.id === id) || OUTFITS[0];
    sanitize(d);
    o.items.forEach((k) => { if (d.inv.indexOf(k) < 0) d.inv.push(k); });
    d.look = Object.assign({}, look);
    d.eq = roupa(o.id);
    d.created = true;
    if (typeof acctBodyLock === "function") acctBodyLock(d.look.body);
    sanitize(d);
    SAVE.save();
    AVA_CLEAR();
  }
  return { OUTFITS, roupa, cria, rigDef, SPRAY, tintOk,`);
rep(`  if (!SAVE.d.created) LOOK.open("create", "title");`, `  if (!SAVE.d.created) {
    UI.show("creator"); // por baixo da criação: assim nenhum aviso do menu aparece antes da hora
    // a página fica clicável antes de os arquivos de noir/ chegarem: espera a criação existir
    const cria = () => { if (window.PROVADOR) PROVADOR.cria(() => UI.show("title")); else setTimeout(cria, 60); };
    cria();
  }`);

// ---------- aviso de versão nova: lê só o começo da página e espera o personagem baixar ----------
rep(`  fetch(location.pathname + "?nocache=" + Date.now(), { cache: "no-store" }).then((r) => r.ok ? r.text() : "").then((t) => {
    const m = /QZ_VERSION\\s*=\\s*["']([\\d.]+)["']/.exec(t), nt = /QZ_NOTE\\s*=\\s*'([^']*)'/.exec(t);`, `  // a página tem 3 MB: para assim que a versão e a nota aparecem
  const comeco = async (r) => {
    if (!r.ok) return "";
    if (!r.body || !r.body.getReader) return r.text();
    const l = r.body.getReader(), dec = new TextDecoder();
    let t = "";
    for (;;) {
      const { done, value } = await l.read();
      if (value) t = (t + dec.decode(value, { stream: true }));
      const i = t.indexOf("const QZ_VERSION");
      if (done || i >= 0 && t.length > i + 1200) { if (!done) l.cancel().catch(() => {}); return i < 0 ? t : t.slice(i, i + 1200); }
      if (i < 0) t = t.slice(-40);
    }
  };
  fetch(location.pathname + "?nocache=" + Date.now(), { cache: "no-store" }).then(comeco).then((t) => {
    const m = /QZ_VERSION\\s*=\\s*["']([\\d.]+)["']/.exec(t), nt = /QZ_NOTE\\s*=\\s*["']([^"']*)["']/.exec(t);`);
rep(`  setTimeout(qzCheckUpdate, 1500);`, `  { const ini = Date.now(), t = setInterval(() => { if (!(window.PONTE && PONTE.pronto) && Date.now() - ini < 30000) return; clearInterval(t); qzCheckUpdate(); }, 1500); }`);

// ---------- história: nomes e falas de quem a pessoa é (noir/papel.js) ----------
rep(`    falaOn = fila.shift();
    falaOn.n = -1;`, `    const cru = fila.shift(), quem = cru[0]; // cru = como está no roteiro e na rede
    falaOn = PAPEL.fala(cru).slice();
    falaOn.n = -1;`);
rep(`if (fila[0]) RADIO.prepara(fila[0][0], fila[0][1]);`, `if (fila[0]) { const f = PAPEL.fala(fila[0]); RADIO.prepara(f[0], f[1]); }`);
rep(`on.perto = q === "NARRADOR" || !q ? 2 : q === "MARCOS" || pertinho(q) ? 1 : 0;`, `on.perto = q === "NARRADOR" || !q ? 2 : quem === "MARCOS" || pertinho(quem) ? 1 : 0;`);
rep(`function aviso(t, c) { UI.toast(t, c);`, `function aviso(t, c) { UI.toast(PAPEL.t(t), c);`);
rep(`"Capítulo da história, com o rádio do Marcos."`, `"Capítulo da história, com o seu personagem."`);
rep(`$("mzLore").textContent = sel.modo === "camp" && c.sin ? c.sin :`, `$("mzLore").textContent = sel.modo === "camp" && c.sin ? PAPEL.t(c.sin) :`);
rep(`const texto = (f) => (f[0] ? `, `const texto = (f0) => { const f = PAPEL.fala(f0); return (f[0] ? `);
rep("`<b>${f[0]}</b> ` : \"\") + f[1];", "`<b>${f[0]}</b> ` : \"\") + f[1]; };");
rep(`      if (rd === "conv") return;
      el.querySelector(".hqSkip")`, `      EUCENA.pagina(el.querySelector(".hqQ"), q);
      if (rd === "conv") return;
      el.querySelector(".hqSkip")`);
rep(`UI.toast(h.mx ? (MIS.passo() || {}).obj || "" : OBJ[h.fase] || "", "#ffd84a");`, `UI.toast(PAPEL.t(h.mx ? (MIS.passo() || {}).obj || "" : OBJ[h.fase] || ""), "#ffd84a");`);
rep(`UI.toast(limpa(d[1]), /^#`, `UI.toast(PAPEL.t(limpa(d[1])), /^#`);
// quem é levado para outra tela (convite de sala, por exemplo) no meio da criação não fica com ela por cima
rep(`  last: {},
  show(id) {
`, `  last: {},
  show(id) {
    if (id !== "creator" && window.PROVADOR && PROVADOR.criando) PROVADOR.larga();
`);
fs.writeFileSync(alvo, s);
console.log("ok v" + V);
