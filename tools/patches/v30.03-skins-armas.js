// v30.03: 20 skins novas, cada uma em todas as armas (as 38 da folha, a VAI FALAR COM DEUS e o ROJÃO 12 TIROS), com kit por classe.
// - As skins são desenho calculado (v30.03-skins-armas/pele.js = ARM.pele): nenhum arquivo de imagem novo para baixar ou guardar na memória.
// - ARMÁRIO: as 20 entram na lista de cada arma, 20 kits por classe na aba KITS e o botão USAR EM TODAS AS ARMAS.
// - ARM.tem não monta mais uma lista de mil itens a cada consulta (era chamado várias vezes por quadro).
// - A pintura na arte noir fica em noir/pinturas.js.
// - Preços no servidor: supabase/migrations/v30_03_skins_armas.sql (aplicar ANTES de publicar).
// Uso, na raiz: node tools/patches/v30.03-skins-armas.js index.html [versão-nova]   (roda depois do v30.02-voltar.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2] || 'index.html', V = process.argv[3] || '30.03', D = path.join(__dirname, 'v30.03-skins-armas');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('ARM.pele')) throw new Error('v30.03-skins-armas já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 90)); s = s.replace(a, () => b); };

// ---------- quem tem o quê: conjunto pronto, refeito só quando a lista muda ----------
rep(`  const srvItems = () => (typeof ECO !== "undefined" ? (ECO.items || []).concat(ECO.data && ECO.data.items || []) : []);`,
`  const MEUS = { a: null, b: null, na: 0, nb: 0, s: new Set() };
  const srvItems = () => {
    if (typeof ECO === "undefined") return MEUS.s;
    const a = ECO.items || null, b = ECO.data && ECO.data.items || null, na = a ? a.length : 0, nb = b ? b.length : 0;
    if (a !== MEUS.a || b !== MEUS.b || na !== MEUS.na || nb !== MEUS.nb) { MEUS.a = a; MEUS.b = b; MEUS.na = na; MEUS.nb = nb; MEUS.s = new Set((a || []).concat(b || [])); }
    return MEUS.s;
  };`);
rep(`    return srvItems().indexOf(id) >= 0 || D().wsk.indexOf(id) >= 0;`, `    return srvItems().has(id) || D().wsk.indexOf(id) >= 0;`);

// ---------- catálogo e kits ----------
rep(`    for (const e of ARM.est.filter((x) => x.arma === arma))`, `    if (ARM.pele) for (const p of ARM.pele.lista) if (ARM.q[arma + "." + p.id]) l.push({ id: p.id, n: p.n, r: p.r, preco: p.r === ARM.pele.Z.r ? ARM.pele.Z.um : P.r[p.r] || 600, z: p.r === ARM.pele.Z.r ? 1 : 0, geral: 1 });
    for (const e of ARM.est.filter((x) => x.arma === arma))`);
rep(`    const M = ARM.meta, armas = M.classes[M.kits[k].classe].armas.filter((a) => ARM.q[a + ".kit-" + k]);
    const falta = armas.filter((a) => !ARM.tem(a, "kit-" + k));
    return { armas, falta, cheio: armas.length * M.precos.kit_skin, preco: Math.round(falta.length * M.precos.kit_skin * M.precos.kit_desconto / 10) * 10 };
  };`, `    const M = ARM.meta, K = M.kits[k], sk = ARM.kitSkin(k), um = K.pele ? M.precos.r[K.r] : M.precos.kit_skin, armas = M.classes[K.classe].armas.filter((a) => ARM.q[a + "." + sk]);
    const falta = armas.filter((a) => !ARM.tem(a, sk));
    if (K.pele && K.r === ARM.pele.Z.r) { const Z = ARM.pele.Z; return { armas, falta, z: 1, cheio: falta.length * Z.um, preco: Math.min(falta.length * Z.um, Z.kit) }; }
    return { armas, falta, cheio: armas.length * um, preco: Math.round(falta.length * um * M.precos.kit_desconto / 10) * 10 };
  };
  /** nome da skin que o kit dá: a própria do kit ou uma das que servem em todas as armas */
  ARM.kitSkin = (k) => ARM.meta.kits[k].pele || "kit-" + k;`);
rep(`    if (ARM.cut[k]) return ARM.cut[k];
    const r = ARM.q[k];`, `    if (ARM.cut[k]) return ARM.cut[k];
    const pe = ARM.pele && ARM.pele.folha(k);
    if (pe) return ARM.cut[k] = pe;
    const r = ARM.q[k];`);

// ---------- ARMÁRIO ----------
// lendárias por Z-Coin: saldo no topo, preço com o ícone, dois toques para confirmar e compra no servidor (buy_arm_z)
rep(`<span class="arCoins"><i class="ic coin"></i><b></b></span>`, `<span class="arCoins"><i class="ic coin"></i><b></b></span><span class="arCoins arZc"><i class="ic zc"></i><b></b></span>`);
rep(`    R.querySelector(".arCoins b").textContent = (SAVE.d.coins | 0).toLocaleString("pt-BR");`, `    R.querySelector(".arCoins b").textContent = (SAVE.d.coins | 0).toLocaleString("pt-BR");
    R.querySelector(".arZc i").style.backgroundImage = "url(" + ICON_ZC + ")";
    R.querySelector(".arZc b").textContent = meuZ().toLocaleString("pt-BR");`);
rep(`eq ? "EQUIPADA" : tem ? "SUA" : s.preco.toLocaleString("pt-BR") + " moedas");`, `eq ? "EQUIPADA" : tem ? "SUA" : quanto(s));`);
rep(`(kp.preco < kp.cheio ? "<s>" + kp.cheio + "</s> " : "") + kp.preco.toLocaleString("pt-BR") + " moedas";`, `(kp.preco < kp.cheio ? "<s>" + kp.cheio + "</s> " : "") + quanto(kp);`);
rep(`"COMPRAR \\xB7 " + sk.preco.toLocaleString("pt-BR") + " moedas";`, `"COMPRAR \\xB7 " + quanto(sk);`);
rep(`  // compra: com conta o servidor`, `  const meuZ = () => typeof ECO !== "undefined" ? ECO.zcoin | 0 : 0, quanto = (o) => o.preco.toLocaleString("pt-BR") + (o.z ? " Z-Coin" : " moedas");
  /** compra com Z-Coin: vale dinheiro de verdade, então pede um segundo toque e só acontece no servidor */
  let certeza = null, indo = 0;
  function compraZ(id, ids, preco, b, fim) {
    if (indo) return;
    if (typeof ECO === "undefined" || !ECO.srvOn()) return nega(b, "ENTRE NA SUA CONTA PRA USAR Z-COIN");
    if (meuZ() < preco) {
      nega(b, "FALTA " + (preco - meuZ()) + " Z-COIN");
      // a loja de Z-Coin só abre pelo menu: no meio da partida o jogador perderia a tela do jogo
      if (ui.from === "title" || ui.from === "profile") setTimeout(() => { if (ui.on) { msTab = "zc"; showMShop(); } }, 700);
      return;
    }
    if (!certeza || certeza.id !== id || certeza.b !== b) {
      certeza = { id, b };
      const c = certeza, lab = b.innerHTML;
      b.textContent = "CONFIRMAR " + preco + " Z-COIN";
      setTimeout(() => { if (certeza === c) { certeza = null; b.innerHTML = lab; } }, 4000);
      return;
    }
    certeza = null;
    indo = 1;
    b.disabled = true;
    NET.rpc("buy_arm_z", { p_id: id, p_max: preco }).then((r) => {
      indo = 0;
      const d = D();
      if (r && r.zcoin != null) ECO.zcoin = r.zcoin;
      ids.forEach((q) => { if (d.wsk.indexOf(q) < 0) d.wsk.push(q); });
      ECO.items = Array.from(new Set((ECO.items || []).concat(ids)));
      SAVE.save();
      sfx("buy");
      fim();
      if (ui.on) pinta();
      try { ECO.refresh(); } catch (e) {}
    }, (e) => { indo = 0; b.disabled = false; if (ui.on) pinta(); nega(b, ecoErr(e)); });
  }
  // compra: com conta o servidor`);
rep(`    compra("buy_look", { p_item: id }, [id], sk.preco, b, () => { equipa(a, s);`, `    (sk.z ? (...q) => compraZ(id, ...q) : (...q) => compra("buy_look", { p_item: id }, ...q))([id], sk.preco, b, () => { equipa(a, s);`);
rep(`    compra("buy_kit", { p_kit: ARM.kitId(k) }, ids, kp.preco, b, () => {`, `    (kp.z ? (...q) => compraZ(ARM.kitId(k), ...q) : (...q) => compra("buy_kit", { p_kit: ARM.kitId(k) }, ...q))(ids, kp.preco, b, () => {`);
rep(`const ECO_ERR = { `, `const ECO_ERR = { PRECO_MUDOU: "O preço mudou. Abra de novo pra ver", `);
rep(`(s.unica ? " \\xB7 \\xDANICA" : s.est ?`, `(s.unica ? " \\xB7 \\xDANICA" : s.geral ? " \\xB7 TODAS" : s.est ?`);
rep(`      b.style.setProperty("--rc", KITC);
      b.append(h("b", "", "KIT " + M.kits[k].n), h("small", "", kp.armas.length + " skins \\xB7 " + M.classes[M.kits[k].classe].n));`,
`      b.style.setProperty("--rc", M.kits[k].pele ? RAR[M.kits[k].r][1] : KITC);
      b.append(h("b", "", "KIT " + M.kits[k].n), h("small", "", kp.armas.length + " skins \\xB7 " + M.classes[M.kits[k].classe].n + (M.kits[k].pele ? " \\xB7 " + RAR[M.kits[k].r][0] : "")));`);
rep(`desenha(c, arte(a, "kit-" + k, 0), 70, 22)`, `desenha(c, arte(a, ARM.kitSkin(k), 0), 70, 22)`);
rep(`    for (const a of ARM.kitPreco(k).armas) equipa(a, "kit-" + k);
    sfx("buy");`, `    equipaVarias(ARM.kitPreco(k).armas, ARM.kitSkin(k));
    sfx("buy");`);
rep(`ids = kp.armas.map((a) => ARM.item(a, "kit-" + k));`, `ids = kp.armas.map((a) => ARM.item(a, ARM.kitSkin(k)));`);
rep(`() => { for (const a of kp.armas) equipa(a, "kit-" + k); try`, `() => { equipaVarias(kp.armas, ARM.kitSkin(k)); try`);
rep(`  function equiparKit(k) {`, `  /** a mesma skin em várias armas, gravando uma vez só */
  function equipaVarias(l, s) {
    const w = D().weq;
    for (const a of l) if (s === "padrao") delete w[a]; else w[a] = s;
    SAVE.save();
    ARM.aplicar();
  }
  /** armas em que dá para usar a skin escolhida: as que têm essa skin e a pessoa já comprou */
  const ondeCabe = (s) => { const o = [], C = ARM.meta.classes; if (s === "padrao" || ARM.pele && ARM.pele.tem(s)) for (const c in C) if (c !== "granadas") for (const a of C[c].armas) if (ARM.q[a + "." + s] && ARM.tem(a, s)) o.push(a); return o; };
  function equiparKit(k) {`);
rep(`<button class="btn yo arGo"></button></div>`, `<button class="btn yo arGo"></button><button class="btn alt yo arTodas hidden"></button></div>`);
rep(`    R.querySelector(".arGo").onclick = acao;`, `    R.querySelector(".arGo").onclick = acao;
    R.querySelector(".arTodas").onclick = () => { const s = ui.skin, l = ondeCabe(s); if (!l.length) return; equipaVarias(l, s); sfx("buy"); try { UI.toast(nomeSkin(ui.arma, s) + " EM " + l.length + " ARMAS", "#ffcf3a"); } catch (e) {} pinta(); };`);
rep(`    go.classList.toggle("poor", !tem && (SAVE.d.coins | 0) < sk.preco);`, `    go.classList.toggle("poor", !tem && (sk.z ? meuZ() : SAVE.d.coins | 0) < sk.preco);
    if (certeza && certeza.b === go) certeza = null;
    const td = R.querySelector(".arTodas"), lt = ui.cls === "granadas" ? [] : ondeCabe(s);
    td.classList.toggle("hidden", lt.length < 2 || lt.every((q) => ARM.eq(q) === s));
    td.textContent = s === "padrao" ? "PADR\\xC3O EM TODAS" : "USAR EM " + (lt.length >= ARM.pele.armas().length ? "TODAS AS ARMAS" : lt.length + " ARMAS");`);
rep(`.arAct{display:flex;justify-content:center}`, `.arAct{display:flex;justify-content:center;flex-wrap:wrap;gap:8px}`);

// ---------- módulo: depois do ROJÃO, que é a última arma feita por código ----------
const i = s.indexOf('/* ==== ROJ\u00c3O 12 TIROS v29.50 ===='), f = s.indexOf('</script>', i);
if (i < 0 || f < 0) throw new Error('não achei o módulo do ROJÃO');
s = s.slice(0, f) + '</script>\n<script>\n' + fs.readFileSync(path.join(D, 'pele.js'), 'utf8') + s.slice(f);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='20 skins novas que servem em todas as armas, com kits e bot\u00e3o para usar em todas de uma vez'");
fs.writeFileSync(F, s);
console.log('ok', m[1], '->', V, '(agora: node tools/noir/monta.js)');
