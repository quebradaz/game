/* Escreve noir/criador-pecas.js: a lista de artes que o CRIADOR DE MAPAS usa, com o tamanho de cada uma.
   Rodar na raiz quando entrar arte nova em noir/pecas/ ou noir/jogo/:  node tools/noir/criador-pecas.js   (e depois node tools/noir/monta.js)
   - V: peças que já existiam no criador e ganharam arte nova. O id é o de sempre: mapa guardado abre com o desenho novo.
   - N: peças novas. O id começa com "nz-". Nunca renomear nem tirar um id: os mapas guardados usam.
   O tamanho vai escrito aqui para a física e o editor não dependerem de a imagem já ter baixado (e serem iguais nos dois aparelhos do online). */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "../..");
const cat = new Map(JSON.parse(fs.readFileSync(path.join(R, "noir/pecas/catalogo.json"), "utf8")).pecas.map((q) => [q.id, q]));
const mede = (f) => { const b = fs.readFileSync(path.join(R, "noir", f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
/** Pontos opacos e cores do PNG (8 bits: com cor direta ou paleta). */
function abre(f) {
  const b = fs.readFileSync(path.join(R, "noir", f)), w = b.readUInt32BE(16), h = b.readUInt32BE(20), t = b[25], Z = []; let P, A, i = 8;
  if (b[24] !== 8 || b[28]) throw new Error("PNG de outro tipo: " + f);
  while (i < b.length) { const n = b.readUInt32BE(i), k = b.toString("latin1", i + 4, i + 8), d = b.subarray(i + 8, i + 8 + n); if (k === "PLTE") P = d; else if (k === "tRNS") A = d; else if (k === "IDAT") Z.push(d); i += n + 12; }
  const n = { 6: 4, 2: 3, 3: 1, 4: 2, 0: 1 }[t], r = require("zlib").inflateSync(Buffer.concat(Z)), L = w * n, o = Buffer.alloc(L * h), out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) { const m = r[y * (L + 1)]; for (let x = 0; x < L; x++) { const a = x >= n ? o[y * L + x - n] : 0, c = y ? o[(y - 1) * L + x] : 0, e = x >= n && y ? o[(y - 1) * L + x - n] : 0, q = a + c - e, pa = Math.abs(q - a), pc = Math.abs(q - c), pe = Math.abs(q - e); o[y * L + x] = r[y * (L + 1) + 1 + x] + [0, a, c, a + c >> 1, pa <= pc && pa <= pe ? a : pc <= pe ? c : e][m]; } }
  for (let k = 0; k < w * h; k++) { const v = o.subarray(k * n, k * n + n), c = t === 3 ? [P[v[0] * 3], P[v[0] * 3 + 1], P[v[0] * 3 + 2], A && v[0] < A.length ? A[v[0]] : 255] : t === 6 ? v : t === 2 ? [...v, 255] : [v[0], v[0], v[0], t === 4 ? v[1] : 255]; out.set(c, k * 4); }
  return { w, h, d: out };
}
/** quanto do topo é reto (dá para empilhar em cima) e o trecho do meio que se repete quase igual, nos dois sentidos: mesma conta de MAPA.miolo */
function forma(f) {
  const { w, h, d } = abre(f), op = (x, y) => d[(y * w + x) * 4 + 3] > 8, o = {}; let y0 = 0; while (y0 < h - 1 && ![...Array(w).keys()].some((x) => op(x, y0))) y0++;
  let r = 0; for (let x = 0; x < w; x++) for (let y = y0; y < Math.min(h, y0 + 6); y++) if (op(x, y)) { r++; break; } o.reto = +(r / w).toFixed(2);
  for (const v of [0, 1]) {
    const n = v ? h : w, m = v ? w : h, at = (i, j) => (v ? i * w + j : j * w + i) * 4, igual = (i, k) => { let fo = 0, co = 0, te = 0; for (let j = 0; j < m; j++) { const p = at(i, j), q = at(k, j), u = d[p + 3] > 8, z = d[q + 3] > 8; if (u || z) te++; if (u !== z) fo++; else if (u && Math.abs(d[p] - d[q]) + Math.abs(d[p + 1] - d[q + 1]) + Math.abs(d[p + 2] - d[q + 2]) > 90) co++; } return !te ? 0 : fo * 2 + co <= Math.max(1, te * .1) ? 1 : fo ? 0 : -1; };
    let a = 0, b = [0, 0]; for (let i = 1; i <= n; i++) { let ok = i < n ? igual(i, i - 1) : 0; if (ok < 0) for (let k = i + 1; k < Math.min(n, i + 4); k++) if (igual(k, i - 1) > 0) { i = k; ok = 1; break; } if (ok < 1) { if (i - a > b[1] - b[0]) b = [a, i]; a = i; } }
    if (b[1] - b[0] >= Math.max(8, n * .3)) o[v ? "my" : "mx"] = b;
  }
  return o;
}
const PASTAS = ["pecas/remaster-grande/", "pecas/novas-grande/", "pecas/extra-grande/"], acha = (n) => PASTAS.map((d) => d + n + ".png").find((f) => fs.existsSync(path.join(R, "noir", f)));
/** miolo que repete e passo, na escala da arte grande */
const corte = (q, w, h) => { const o = {}, kx = w / q.r[2], ky = h / q.r[3]; if (q.cx) o.cx = q.cx.map((v) => Math.round(v * kx)); if (q.cy) o.cy = q.cy.map((v) => Math.round(v * ky)); if (q.passo) o.passo = Math.round(q.passo * kx); return o; };

// ---- peças de sempre
const V = {}, troca = { "blindado-pm": "blindado-canhao", "blindado-leve": "blindado-canhao", "camburao-pm": "jogo/m_viatura.png", tanque: "blindado-canhao" }; // sem arte própria: a mais parecida
for (const [id, q] of cat) {
  if (!id.startsWith("r-") || /^r-(tapete|mancha-umidade)$/.test(id)) continue;
  const n = id.slice(2), t = troca[n], f = t ? /\//.test(t) ? t : acha(t) : acha(n); if (!f) continue;
  const [w, h] = mede(f); V[n] = { f, w, h, o: q.o, oy: q.oy, ...forma(f), ...(t ? {} : corte(q, w, h)) };
}
// poste: a conta de cima não acha o cano, porque a pintura é gasta. Trecho liso que cresce quando o autor estica, em linhas da arte
for (const [n, a, b] of [["poste", 137, 160], ["poste-simples", 145, 172], ["poste-trafo", 216, 252]]) V[n].my = [a, b];
// ---- peças novas: [id, nome, aba, arquivo (vazio = novas-grande/id), campos]
const N = [], poe = (id, nome, aba, f, x = {}) => { f = f || acha(id); const [w, h] = mede(f), q = cat.get("n-" + id); N.push(Object.assign({ id: "nz-" + id, nome, aba, f, w, h }, forma(f), q ? corte(q, w, h) : null, q && q.faixa ? { faixa: 1 } : null, q && q.wm && !q.faixa ? { cresce: 1, cor: q.cor } : null, q && q.parede ? { parede: 1 } : null, q && q.tras && !q.faixa ? { tras: 1 } : null, q && q.luz ? { luz: q.luz } : null, x)); };
const nome = (id) => cat.get("n-" + id).nome, lista = (aba, s, x) => s.split(" ").forEach((id) => poe(id, nome(id), aba, "", x));
lista("n-abrigo", "radio-amador fogareiro cama-papelao galoes-agua bau-mantimento varal-carne baterias-carro lampiao-mesa radio-pilha mochila-fuga kit-medico cadeira-roda-improv mesa-cartas maquina-costura barbeiro-noir caixa-registro balanca-feira fardo-jornal projetor-cine jukebox-quebrada armario-arma proto-bancada proto-cadeira proto-caixas proto-geladeira proto-gerador proto-mesa proto-sinuca proto-lixo");
lista("n-abrigo", "quadro-pistas riscos-dias santo-nicho ventilador-exaustor ar-cond-ferrugem caixa-luz-gato");
poe("mesa-dobra", "Mesa dobrável", "n-abrigo", "pecas/etapas/mesa-dobra.png"); poe("caixa-ferramenta", "Caixa de ferramentas", "n-abrigo", "pecas/etapas/caixa-ferramenta.png"); poe("cadeira-nenem", "Cadeira da Dona Neném", "n-abrigo", "pecas/etapas/cadeira-nenem.png"); poe("cartolina", "Cartolina na parede", "n-abrigo", "pecas/etapas/cartolina.png", { parede: 1 });
lista("n-rua", "latao-fogo carrinho-mercado placa-evacuacao barreira-portas cruz-beira orelhao-morto caixa-correio hidrante-quebrado poste-luz-noir semaforo-caido proto-barricada proto-kombi proto-moto proto-poste proto-tambor onibus-tombado fusca-mato caminhao-lixo viatura-batida banca-abandonada altar-rua posto-triagem palco-caixas");
N.find((q) => q.id === "nz-proto-poste").my = [268, 300];
for (const [id, n, f] of [["m-ambulancia", "Ambulância parada", "m_ambulancia"], ["m-cacamba", "Caçamba", "m_cacamba"], ["m-entulho", "Monte de entulho", "m_entulho"], ["m-onibus", "Ônibus parado", "m_onibus"], ["m-ponto-onibus", "Ponto de ônibus", "m_ponto-onibus"], ["m-tambores", "Tambores", "m_tambores-militar"], ["m-viatura", "Viatura", "m_viatura"], ["m-placa-rua", "Placa de rua", "m_placa-rua"], ["m-muro-gabiao", "Muro de gabião", "m_muro-gabiao"]]) poe(id, n, "n-rua", "jogo/" + f + ".png");
poe("moto-rafael", "Moto do Rafael", "n-rua", "pecas/etapas/moto-rafael.png"); poe("bonde", "Bonde de Santa Teresa", "n-rua", "pecas/etapas/bonde.png"); poe("trem-corcovado", "Trem do Corcovado", "n-rua", "pecas/etapas/trem-corcovado.png");
lista("n-predio", "casa-a casa-b casa-c casa-d casa-porta casa-escada escada-morro barraco-zinco bar-esquina casa-queimada cinema-fechado farmacia-saqueada igreja-tabua muro-onca");
for (const [id, n, f] of [["c-adega", "Fachada da adega", "c_adega"], ["c-rua1", "Sobrados da rua", "c_rua1"], ["c-rua2", "Loja com letreiro", "c_rua2"], ["c-rua3", "Casas da rua", "c_rua3"], ["c-laje", "Casas com laje", "c_laje"], ["m-cinema-grande", "Cinema de rua", "m_cinema-grande"], ["m-mural-zumbi", "Muro com mural", "m_mural-zumbi"]]) poe(id, n, "n-predio", "jogo/" + f + ".png", { tras: 1 });
for (const i of [1, 2]) poe("lapa-sobrado" + i, "Sobrado da Lapa " + i, "n-predio", "pecas/etapas/lapa-sobrado" + i + ".png", { tras: 1 });
poe("casa-janela", nome("casa-janela"), "n-predio"); poe("casa-marquise", nome("casa-marquise"), "n-predio");
lista("n-grade", "grade-alambrado-a grade-alambrado-b grade-lanca-a grade-lanca-b grade-tabua-a grade-tabua-b grade-zinco-a grade-zinco-b grade-contencao-a grade-contencao-b grade-farpado-a grade-farpado-b grade-corrimao-a grade-corrimao-b grade-balaustre-a grade-balaustre-b");
lista("n-marca", "marca-tijolo marca-tijolo-g marca-bloco marca-infiltra marca-limo marca-trinca marca-descasca marca-buraco marca-tiros marca-cartazes marca-hera marca-ferrugem cartaz-procura calha-mato placa-neon-seta pixo-cria pixo-fe pixo-paz pixo-nao-entra pixo-tem-gente pixo-saudade pixo-deus pixo-riscos");
lista("n-verde", "bananeira-noir trepadeira horta-pneu horta-garrafa raiz-calcada arvore-seca mamona cogumelo-podre proto-folha"); poe("m-arvore", "Árvore grande", "n-verde", "jogo/m_arvore.png");
for (const [id, n, x] of [["catraca", "Catraca"], ["catraca-tombada", "Catraca tombada"], ["bilheteria", "Bilheteria"], ["banco-metro", "Banco da estação"], ["armario-tunel", "Armário do túnel"], ["caixa-rele", "Caixa de relés", { parede: 1 }], ["quadro-tunel", "Quadro de energia", { parede: 1 }], ["placa-saida", "Placa de saída", { parede: 1 }], ["sinal-trilho", "Sinal de trilho"], ["vagoneta", "Vagoneta"], ["vagao-fora", "Vagão por fora", { tras: 1 }], ["vagao-quebrado", "Vagão quebrado", { tras: 1 }], ["vagao-queimado", "Vagão queimado", { tras: 1 }], ["tunel-entulho", "Desabamento"], ["escada-rolante", "Escada rolante", { tras: 1 }], ["estacao-parede", "Parede da estação", { tras: 1 }], ["tunel-parede", "Parede do túnel", { tras: 1 }], ["grade-corrente", "Grade com corrente", { tras: 1 }], ["portao-ferro", "Portão de ferro", { tras: 1 }], ["portao-torto", "Portão torto", { tras: 1 }], ["painel-comando", "Painel de comando"], ["radio-torre", "Rádio da torre"]]) poe(id, n, "n-metro", "pecas/etapas/" + id + ".png", x);
for (const [id, n] of [["sala", "Fundo de sala"], ["quarto", "Fundo de quarto"], ["cozinha", "Fundo de cozinha"], ["oficina", "Fundo de oficina"], ["mercado", "Fundo de mercado"], ["boteco", "Fundo de boteco"], ["igreja", "Fundo de igreja"], ["barbearia", "Fundo de barbearia"]]) poe("dentro-" + id, n, "n-dentro", "pecas/etapas/casa-" + id + ".png", { tras: 1 });

const ids = N.map((q) => q.id); if (new Set(ids).size !== ids.length) throw new Error("id repetido");
const linha = (o) => JSON.stringify(o).replace(/"([a-z]+)":/gi, "$1:");
fs.writeFileSync(path.join(R, "noir/criador-pecas.js"), "// Feito por tools/noir/criador-pecas.js. Não editar na mão.\nwindow.CRIA_PECAS = {\n  V: {\n" + Object.entries(V).map(([k, v]) => "    " + JSON.stringify(k) + ": " + linha(v)).join(",\n") + "\n  },\n  N: [\n" + N.map((q) => "    " + linha(q)).join(",\n") + "\n  ]\n};\n");
console.log(Object.keys(V).length + " peças de sempre com arte nova, " + N.length + " peças novas");
