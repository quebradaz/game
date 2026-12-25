/* v30.04: 150 peças de roupa novas (30 chapéus, 30 camisetas, 30 blusas, 30 calças, 30 calçados) na loja da conta e física nos acessórios.
   Uso, na raiz do repositório e em cima da v30.02: node tools/patches/v30.04-roupas150.js index.html [versão]
   Antes dele, só se o desenho de alguma peça mudou: python3 tools/noir/roupas150/monta.py (refaz os atlas e noir/roupas-novas.js).
   A lista da loja (ROUPA150) sai de noir/roupas-novas.js. Com "sql" no lugar do index.html, escreve supabase/migrations/v30_04_roupas150.sql.
   Preço: comum e roxa em moedas do jogo (a tabela MOEDAS abaixo); lendária em Z-Coin (Z). Quem manda no preço é o servidor. */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "../..");
const MOEDAS = { chapeu: [180, 900], camiseta: [160, 800], blusa: [260, 1200], calca: [200, 900], pe: [240, 1000] }, Z = { chapeu: 600, camiseta: 600, blusa: 900, calca: 600, pe: 600 };
const LUGAR = { chapeu: "head", camiseta: "chest", blusa: "chest", calca: "legs", pe: "feet" }, TIPO = { chapeu: "bone", camiseta: "camiseta", blusa: "jaqueta", calca: "calca", pe: "tenis" }; // TIPO: o desenho antigo, só com ?noir=0
const w = {}; new Function("window", fs.readFileSync(path.join(R, "noir/roupas-novas.js"), "utf8"))(w);
const J = (f) => JSON.parse(fs.readFileSync(path.join(R, f), "utf8")).itens, AT = J("noir/pecas/atelie/atlas.json"), AC = J("noir/pecas/corpo/atlas.json"), hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const L = [];
for (const s in w.ROUPAS_NOVAS) for (const k in w.ROUPAS_NOVAS[s]) {
  const [nome, rar] = w.ROUPAS_NOVAS[s][k], id = "nv_" + s + "_" + k.slice(3).replace(/-/g, "_"), z = s === "chapeu" ? AT[k].z : AC["nv-" + s + "-" + k.slice(3)].z;
  L.push([id, LUGAR[s], TIPO[s], nome, hex(z[0]), hex(z[1] || z[0]), rar, rar === 4 ? 0 : MOEDAS[s][rar ? 1 : 0], s, k]);
}
if (L.length !== 150 || new Set(L.map((q) => q[0])).size !== 150) throw new Error("esperava 150 peças, achei " + L.length);
if (process.argv[2] === "sql") {
  const v = (l) => l.join(",\n") + "\n", moeda = L.filter((q) => q[6] < 4), z = L.filter((q) => q[6] === 4);
  const f = path.join(R, "supabase/migrations/v30_04_roupas150.sql");
  fs.writeFileSync(f, `-- v30.04: preço das 150 roupas novas. Gerado por node tools/patches/v30.04-roupas150.js sql
-- APLICAR SÓ NA HORA DE PUBLICAR a v30.04: antes disso a loja do dia sortearia peças que o jogo no ar não conhece.
-- ${moeda.length} em moedas (comuns e roxas) e ${z.length} lendárias em Z-Coin. Quem está em skin_vip recebe tudo sozinho (gatilho skin_vip_sync).
begin;
insert into public.shop_item_slot (item_id, slot) values
${v(L.map((q) => `('${q[0]}','${q[1]}')`))}on conflict (item_id) do update set slot = excluded.slot;
insert into public.coin_prices (item_id, price, active) values
${v(moeda.map((q) => `('${q[0]}',${q[7]},true)`))}on conflict (item_id) do update set price = excluded.price, active = true;
insert into public.shop_items (item_id, rarity, price_z, kind, active) values
${v(z.map((q) => `('${q[0]}',3,${Z[q[8]]},'item',true)`))}on conflict (item_id) do update set rarity = excluded.rarity, price_z = excluded.price_z, kind = excluded.kind, active = true;
commit;
`); console.log(f + ": " + moeda.length + " em moedas, " + z.length + " em Z-Coin"); return;
}
const alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.04"; let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + "\n" + a.slice(0, 160)); s = s.replace(a, () => b); };
const v0 = /const QZ_VERSION='([^']+)'/.exec(s)[0], n0 = /const QZ_NOTE='([^']*)'/.exec(s)[0];
rep(v0, "const QZ_VERSION='" + V + "'"); rep(n0, "const QZ_NOTE='150 roupas novas: 30 chapéus, 30 camisetas, 30 blusas, 30 calças e 30 tênis. Capa, mochila e corrente agora balançam'");
rep("const LOOK = (function () {\n", `// v30.04: 150 roupas novas. Gerado de noir/roupas-novas.js por tools/patches/v30.04-roupas150.js
// [id, slot, tipo antigo, nome, cor base, detalhe, raridade, preço em moedas (0 = Z-Coin), lugar no ateliê, peça do ateliê]
const ROUPA150 = ${JSON.stringify(L)};
const LOOK = (function () {
`);
rep("  // v29: quem tinha um item repetido fica com o gêmeo e com a peça nova (ver sanitize)\n", `  ROUPA150.forEach((q) => {
    const b = q[4], x = { d: q[5], nv: [q[8], q[9]] };
    if (!q[7]) x.unlock = { src: "loja" };
    if (q[1] === "head") x.hideHair = 1;
    if (q[2] === "jaqueta") x.in = [q[5], shade(q[5], -0.4)];
    ITEMS[q[0]] = I(q[1], q[2], q[3], q[7], q[6], [b, shade(b, -0.4), shade(b, 0.28)], x);
  });
  // v29: quem tinha um item repetido fica com o gêmeo e com a peça nova (ver sanitize)
`);
const at = /<script src="noir\/atelie\.js\?v=[^"]*"><\/script>/.exec(s)[0]; rep(at, '<script src="noir/roupas-novas.js?v=0"></script><script src="noir/balanco.js?v=0"></script>' + at);
fs.writeFileSync(alvo, s); console.log(alvo + " v" + V + ": " + L.length + " roupas novas"); if (alvo === "index.html") require("../noir/monta.js");
