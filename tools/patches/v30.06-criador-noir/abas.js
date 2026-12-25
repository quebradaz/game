  // as abas ficam em grupos: primeiro o assunto, depois o que há dentro dele. Aba de outro módulo que não está aqui cai em OUTRAS
  const GRUPOS = [["CÔMODOS", ["salas"]], ["JOGO", ["jogo", "andar", "historia"]], ["LUZ", ["luz"]], ["PRÉDIOS", ["fachada", "predio", "estrut", "n-obra", "parede", "n-grade"]], ["RUA", ["rua", "infra", "comercio", "servico", "dia", "roda", "bairro", "militar"]], ["CASA", ["n-dentro", "sala", "cozinha", "quarto", "banho", "casa"]],
    ["BAR E FESTA", ["bar", "adega", "musica", "fluxo", "esporte"]], ["ABRIGO", ["n-abrigo", "sobrev", "trampo", "n-metro"]], ["MATO E PIXO", ["verde", "graf", "grafite"]], ["MEXE", ["viva", "frente"]]];
  const abas = () => [["salas", "CÔMODOS"], ["luz", "LUZ"]].concat(MAPA.CATS); // lida na hora: outro módulo pode somar abas
  const semAcento = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const daPeca = (D) => D.id === "led" ? { k: "obj", t: D.id, fio: "fio" } : { k: "obj", t: D.id };
  /** Peças que dá para escolher; as que nasceram com o jogo novo vêm primeiro. */
  const daAba = (id) => Object.values(O).filter((D) => D.cat === id && !CRIA.velha(D)).sort((a, b) => (b.nova || 0) - (a.nova || 0));
  /** Tudo que combina com o que a pessoa escreveu, de qualquer aba. */
  function busca(t) {
    const P = semAcento(t).split(/\s+/).filter(Boolean), nomes = new Map(abas()), serve = (n) => P.every((p) => n.includes(p)), L = [];
    for (const [q, n] of JOGO.concat(...ANDARES.map(([g, K]) => K.map(([q, n]) => [q, g.split(" ")[0].toLowerCase() + ": " + n])))) if (serve(semAcento(n))) L.push([q, n]);
    for (const D of Object.values(O)) if (!D.zona && nomes.has(D.cat) && !CRIA.velha(D) && serve(semAcento(D.nome + " " + nomes.get(D.cat)))) L.push([daPeca(D), D.nome]);
    return L;
  }
  function pintaAbas() {
    const ab = $("mzAbas"), T = new Map(abas()), G = GRUPOS.map(([n, L]) => [n, L.filter((id) => T.has(id))]), tem = new Set([].concat(...G.map((q) => q[1]))), resto = [...T.keys()].filter((id) => !tem.has(id));
    if (resto.length) G.push(["OUTRAS", resto]);
    const g = G.find((q) => q[1].indexOf(E.aba) >= 0) || G[0], um = h("div", "mzGrupos"), dois = h("div", "mzSubs"), vai = (id) => () => { E.aba = id; E.busca = ""; E.mao = null; sfx("click"); pintaPaleta(); }, b1 = (n, id, on) => { const b = h("button", on ? "on" : "", n); b.type = "button"; b.dataset.aba = id; b.onclick = vai(id); return b; };
    for (const q of G) um.append(b1(q[0], (E.abaDe || {})[q[0]] || q[1][0], q === g && !E.busca));
    (E.abaDe = E.abaDe || {})[g[0]] = E.aba;
    if (g[1].length > 1 && !E.busca) for (const id of g[1]) dois.append(b1(T.get(id), id, id === E.aba));
    let i = $("mzBusca");
    if (!i) { i = h("input"); i.id = "mzBusca"; i.type = "search"; i.placeholder = "Buscar peça"; i.oninput = () => { E.busca = i.value.trim(); pintaPaleta(); }; }
    if (i.value.trim() !== (E.busca || "")) i.value = E.busca || "";
    for (const v of [...ab.children]) if (v !== i) v.remove();
    if (!i.parentNode) ab.append(i);
    i.after(um, dois);
  }
