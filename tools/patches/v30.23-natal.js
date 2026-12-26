// v30.23: presentes de Natal para quem entrar na conta até 30 de dezembro (Gorro de Natal e skin PAPEL DE PRESENTE, resgatados
// numa janela no menu) e ROJÃO 12 TIROS à venda na LOJA DA QUEBRADA até 1º de janeiro.
// - Gorro: desenho em tools/noir/roupas150/chapeus.py (peça "natal"); peça da conta nv_chapeu_natal, não se vende.
// - Skin: v30.23-natal/skin.js entra dentro do módulo ARM.pele, junto das animadas. Não tem preço nem kit. Uma marca só na conta
//   (wsk_todas_presente) vale para todas as armas, também para as que forem lançadas depois.
// - Janela e loja: v30.23-natal/natal.js (window.NATAL) e natal.css. Datas: CONFIG.natal (rojão) e tabela gift_events (presente).
// - Servidor: supabase/migrations/v30_23_natal.sql. Sem ela a janela não aparece e o resto do jogo segue igual.
// Uso, na raiz: node tools/patches/v30.23-natal.js index.html [versão-nova] && node tools/noir/monta.js
const fs = require('fs'), path = require('path');
const F = process.argv[2] || 'index.html', V = process.argv[3] || '30.23', D = path.join(__dirname, 'v30.23-natal'), le = (n) => fs.readFileSync(path.join(D, n), 'utf8');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('NATAL v30.23')) throw new Error('v30.23-natal já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 90)); s = s.replace(a, () => b); };

// ---------- gorro ----------
rep(`  PECAS102.forEach((q) => {`, `  // v30.23: presente de Natal. Não se vende: vem do resgate no menu
  ITEMS.nv_chapeu_natal = I("head", "bone", "Gorro de Natal da Quebrada", 0, 3, ["#c81e26", shade("#c81e26", -0.4), shade("#c81e26", 0.28)], { d: "#f1ece0", nv: ["chapeu", "nv-natal"], unlock: { src: "natal" }, hideHair: 1, noTint: 1 });
  PECAS102.forEach((q) => {`);
rep(`.filter((k) => (sub === "all" || ITEMS[k].slot === sub) && (SD`, `.filter((k) => (sub === "all" || ITEMS[k].slot === sub) && !(ITEMS[k].unlock && ITEMS[k].unlock.src === "natal" && !owns(k)) && (SD`);
rep(`mine.indexOf(k) < 0 && (ITEMS[k].price > 0 || ITEMS[k].unlock));`, `mine.indexOf(k) < 0 && (ITEMS[k].price > 0 || ITEMS[k].unlock && ITEMS[k].unlock.src !== "natal"));`);

// ---------- skin ----------
rep(`// as que só mexem na pele, sem nada para fora`, le('skin.js') + `// as que só mexem na pele, sem nada para fora`);
rep(`s = { w: g.w, h: g.h, n: 0,`, `s = { w: g.w, h: g.h, f: g.fim - g.topo, larg: g.x1 - g.x0, n: 0,`);
rep(`preco: (s) => !M[s] ? null :`, `preco: (s) => !M[s] || s === "presente" ? null :`);
rep(`for (const p of P) for (const c in ARM.meta.classes) if (c !== "granadas")`, `for (const p of P) for (const c in ARM.meta.classes) if (c !== "granadas" && p[0] !== "presente")`);
rep(`    const id = ARM.item(arma, skin);
    return srvItems().has(id)`, `    if (skin === "presente" && (srvItems().has("wsk_todas_presente") || D().wsk.indexOf("wsk_todas_presente") >= 0)) return true;
    const id = ARM.item(arma, skin);
    return srvItems().has(id)`);
rep(`if (ARM.pele) for (const p of ARM.pele.lista) if (ARM.q[arma + "." + p.id]) l.push(`, `// o presente de Natal aparece para quem tem ou ainda pode resgatar
    if (ARM.q[arma + ".presente"] && (ARM.tem(arma, "presente") || window.NATAL && NATAL.aberto())) l.push({ id: "presente", n: "PAPEL DE PRESENTE", r: 2, preco: 0, geral: 1, v: 1, gift: 1 });
    if (ARM.pele) for (const p of ARM.pele.lista) if (p.id !== "presente" && ARM.q[arma + "." + p.id]) l.push(`);
rep(`quanto = (o) => o.preco`, `quanto = (o) => o.gift ? "PRESENTE" : o.preco`);
rep(`eq ? "EQUIPADA" : tem ? "EQUIPAR" : "COMPRAR`, `eq ? "EQUIPADA" : tem ? "EQUIPAR" : sk.gift ? "RESGATAR" : "COMPRAR`);
rep(`    const id = ARM.item(a, s);
    (sk.z`, `    if (sk.gift) { sfx("swap"); return NATAL.abre(); }
    const id = ARM.item(a, s);
    (sk.z`);

// ---------- janela, loja da partida ----------
rep(`<canvas id="tela" style="display:none"></canvas>`, `<style id="natCss">\n${le('natal.css')}</style>\n<script>\n${le('natal.js')}</script>\n<canvas id="tela" style="display:none"></canvas>`);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE=('[^']*'|"[^"]*")/, "const QZ_NOTE='Presente de Natal: entre até 30 de dezembro e resgate o gorro e a skin PAPEL DE PRESENTE para todas as armas. ROJÃO 12 TIROS na loja até 1º de janeiro'");
fs.writeFileSync(F, s);
console.log('ok', m[1], '->', V, '(agora: node tools/noir/monta.js)');
