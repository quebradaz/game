// PAPEL: quem protagoniza a história é o personagem que a pessoa criou. Corpo de homem = Marcos, com a Duda ao lado; corpo de mulher = Duda, com o Marcos ao lado.
// O roteiro, a rede e as regras continuam escritos do mesmo jeito ("MARCOS" = quem joga, "DUDA" = quem acompanha). A troca acontece só na hora de mostrar:
// nome de quem fala, texto, retrato, voz e corpo do acompanhante. No online cada aparelho mostra a sua versão.
// Fala nova no roteiro: escrever para o Marcos. Se a frase concorda com homem ou mulher sem dizer o nome, pôr a versão da Duda em LINHA.
"use strict";
window.PAPEL = (() => {
  const duda = () => { try { return !!(window.ATELIE && ATELIE.usa && /^mulher/.test(ATELIE.AP.corpo)); } catch (e) { return false; } };
  const ART = { o: "a", do: "da", no: "na", pro: "pra", ao: "à", pelo: "pela" }, VOLTA = Object.fromEntries(Object.entries(ART).map(([a, b]) => [b, a])), NOME = { marcos: "Duda", "marcão": "Dudão", marquinho: "Dudinha", duda: "Marcos" };
  const caixa = (de, para) => de === de.toUpperCase() && de.length > 1 ? para.toUpperCase() : de[0] === de[0].toUpperCase() ? para[0].toUpperCase() + para.slice(1) : para;
  const RE = /(^|[^\p{L}])(?:(pro|pra|do|da|no|na|ao|à|pelo|pela|o|a) )?(marcos|marcão|marquinho|duda)(?!\p{L})/giu;
  const nomes = (t) => t.replace(RE, (m, antes, art, n) => { const homem = n.toLowerCase() !== "duda", novo = caixa(n, NOME[n.toLowerCase()]); let a = ""; if (art) { const k = art.toLowerCase(), v = (homem ? ART : VOLTA)[k] || k; a = (art.length === 1 ? art === art.toUpperCase() ? v.toUpperCase() : v : caixa(art, v)) + " "; } return antes + a + novo; });
  // frases que concordam com quem joga (ou com quem acompanha) sem dizer o nome: [quem fala, trecho, versão da Duda]. "" = vale para qualquer um
  const LINHA = [
    ["SEU ADEMIR", ", filho", ", filha"], ["SEU NILTON", ", filho", ", filha"], ["DONA LÚCIA", "meu filho", "minha filha"], ["DONA LÚCIA", "Meu filho", "Minha filha"],
    ["DONA NENÉM", "minha filha", "meu fi1ho"], ["DONA NENÉM", "Minha filha", "Meu fi1ho"], ["DONA NENÉM", "meu filho", "minha filha"], ["DONA NENÉM", "fi1ho", "filho"],
    ["DONA NENÉM", "Moça...", "Moço..."], ["DONA NENÉM", "a minha neta", "o meu neto"], ["DONA NENÉM", "Ela é brava. Mas é boa.", "Ele é bravo. Mas é bom."], ["DONA NENÉM", "A mãe dela deixou", "A mãe dele deixou"], ["DUDA", "Ela já tá chegando", "Ele já tá chegando"],
    ["MAQUINISTA", "moço", "moça"], ["ELIAS", "moço", "moça"], ["LUANA", "Moço, seu guarda-sol", "Moça, seu guarda-sol"], ["LUANA", "ele veio. Entrega atrasada, mas veio", "ela veio. Entrega atrasada, mas veio"], ["LUANA", "Será que o senhor pode", "Será que a senhora pode"],
    ["TONINHO RECIBO", "garoto", "garota"], ["CAPITÃO", "garoto", "garota"], ["DONO DO ESCURO", "garoto", "garota"], ["JUNINHO", "Meu herói!", "Minha heroína!"], ["JUNINHO", "Corre, irmão!", "Corre, irmã!"],
    ["RAFAEL", "pro senhor", "pra senhora"], ["AGENTE 000", "senhor Marcos", "senhora Marcos"],
    ["DUDA", "Enfermeira conta", "Enfermeiro conta"], ["DUDA", "E vem quieto", "E vem quieta"], ["DUDA", "Obrigada", "Obrigado"], ["DUDA", "eu tô armada", "eu tô armado"], ["DUDA", "Paciente Um. Menino.", "Paciente Um. Menina."], ["DUDA", "Origem: menino", "Origem: menina"],
    ["DR. OTÁVIO", "de um menino", "de uma menina"], ["MARCOS", "esse menino", "essa menina"], ["MARCOS", "E o menino?", "E a menina?"], ["MARCOS", "E com o menino.", "E com a menina."],
    ["MARCOS", "o menor da rua", "a menor da rua"], ["MARCOS", "Obrigado", "Obrigada"], ["MARCOS", "de boa sozinho", "de boa sozinha"], ["MARCOS", "Um cara que tem", "Uma mulher que tem"], ["MARCOS", "pequeno, isso", "criança, isso"],
    ["", "no braço do irmão)", "no braço da irmã)"], ["", "(ele senta na frente do irmão", "(ela senta na frente do irmão"], ["", "(a mão dele treme. ele segura o pulso", "(a mão dela treme. ela segura o pulso"], ["", "(ele acha no bolso uma tampinha", "(ela acha no bolso uma tampinha"],
    ["", "chorar. o queixo dele treme. ele segura", "chorar. o queixo dela treme. ela segura"], ["", "ele abraça o irmão", "ela abraça o irmão"], ["", "então ele assobia de volta", "então ela assobia de volta"], ["", "ela deixa na mesa e sai", "ele deixa na mesa e sai"], ["", "o Marcos fica sentado", "o Marcos fica sentada"], ["", "a Duda segura a mão dele", "a Duda segura a mão dela"]
  ];
  const guarda = new Map();
  /** texto como a pessoa lê. quem = nome de quem fala no roteiro */
  function t(x, quem) {
    if (typeof x !== "string" || !x || !duda()) return x; const k = (quem || "") + "|" + x; if (guarda.has(k)) return guarda.get(k);
    let r = x; for (const [q, a, b] of LINHA) if (q === (quem || "") && r.includes(a)) r = r.split(a).join(b); r = nomes(r); if (guarda.size > 600) guarda.clear(); guarda.set(k, r); return r;
  }
  const TROCA = { MARCOS: "DUDA", DUDA: "MARCOS" };
  /** nome mostrado de quem fala no roteiro */
  const quem = (q) => duda() && TROCA[q] || q;
  /** fala [quem, texto, expressão, voz] pronta para mostrar; f.cru guarda a do roteiro */
  function fala(f) { if (!f || !duda()) return f; const r = f.slice(); r[0] = quem(f[0]); r[1] = t(f[1], f[0]); r.cru = f; return r; }
  /** nome do protagonista */
  const eu = () => duda() ? "DUDA" : "MARCOS";
  return { duda, t, quem, fala, eu, nomes };
})();
