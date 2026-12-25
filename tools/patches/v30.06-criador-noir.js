/* v30.06: o CRIADOR DE MAPAS passa a desenhar no motor noir, com as peças novas.
   Uso, na raiz do repositório e em cima da v30.07: node tools/patches/v30.06-criador-noir.js index.html [versão] (saiu como v30.08; os arquivos guardam o número 30.06)
   Cada troca exige que o trecho antigo exista uma vez só. No fim roda tools/noir/monta.js (pacotes, lista do offline e sw.js). */
"use strict";
const fs = require("fs"), path = require("path");
const alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.08", PASTA = path.join(__dirname, "v30.06-criador-noir");
let s = fs.readFileSync(alvo, "utf8");
function rep(a, b, n = 1) { const q = s.split(a).length - 1; if (q !== n) throw new Error("esperava " + n + ", achei " + q + ": " + a.slice(0, 160)); s = s.split(a).join(b); }
const corte = (ini, fim) => { const a = s.indexOf(ini), b = s.indexOf(fim, a); if (a < 0 || b < 0) throw new Error("trecho não achado: " + ini.slice(0, 80)); return s.slice(a, b); };

rep("const QZ_VERSION='30.07';", `const QZ_VERSION='${V}';`);
rep(corte("const QZ_NOTE=", "\n"), "const QZ_NOTE='Criador de mapas refeito no visual novo: peças, interiores, becos e luz do jogo noir';");

// ---------------------------------------------------------------- núcleo: figura, medidas e campos novos
rep('const D = O[it.t], w1 = TXT.cresce(it, D);', 'const D = O[it.t], nova = (D.arte || D.pz) && window.CRIA && CRIA.fig(it); // a arte do jogo novo, quando a peça tem\n    if (nova) return nova;\n    const w1 = TXT.cresce(it, D);');
rep('const mediaPronta = () => (INK.ok ? 1 : 0) + (window.GRA && GRA.ok ? 2 : 0);', 'const mediaPronta = () => (INK.ok ? 1 : 0) + (window.GRA && GRA.ok ? 2 : 0) + (window.CRIA ? CRIA.versao * 4 : 0);');
rep('de: f, my };\n    if (G.size > 40) G.clear();', 'de: f, my };\n    if (f.hd && window.CRIA) CRIA.estica(e, f, X.P, Y.P);\n    if (G.size > 40) G.clear();');
// FH = 0: o chão visto de cima, para virar textura do motor novo
rep('const v0 = fundura(j, FH), v1 = fundura(j + 1, FH), v = (v0 + v1) / 2,', 'const v0 = FH ? fundura(j, FH) : j, v1 = FH ? fundura(j + 1, FH) : j + 1, v = (v0 + v1) / 2,');
rep('["asphalt", "Asfalto",', '["cz_calcada", "Calçada e rua", "#8c8a88", "#45454c", "avenida"], ["asphalt", "Asfalto",');
rep('if (/^[bcd]$/.test(i.est)) o.est = i.est;\n        const q = MAPA.VIDA.limpaPeca(o, i);', 'if (/^[bcd]$/.test(i.est)) o.est = i.est;\n        if (i.zz) { const v = num(i.zz, -420, 300, 0); if (v) o.zz = v; if (v > 100 && i.y > G0) o.y = num(i.y, 50, G0 + 90, G0); } // distância da câmera, no motor novo\n        if (i.tm) { const v = num(i.tm, 5, 220, 100); if (v !== 100) o.tm = v; } if (D.fundo && i.pr) o.pr = num(i.pr, 1, 400, D.fundo); // claridade da peça, em %\n        const q = MAPA.VIDA.limpaPeca(o, i);');
rep('r2: cor1(pa.r2, "#6d9cc7") };', 'r2: cor1(pa.r2, "#6d9cc7") };\n      if (pa.tt) o.parede.tt = 1; // a cor tinge a textura do jogo, sem pintar por cima');
rep('cor2: cor1(ch.cor2, cd[3]) };', 'cor2: cor1(ch.cor2, cd[3]) };\n      if (ch.tt) o.chao.tt = 1; if (ch.agua != null) o.chao.agua = num(ch.agua, 0, 100, 0); // poça e reflexo no chão');
rep('if (/^[abcd]$/.test(s.est)) o.est = s.est;\n    const fd', 'if (/^[abcd]$/.test(s.est)) o.est = s.est;\n    if (s.alt && !fora) { const v = num(s.alt, 90, 240, 0); if (v) o.alt = v; } // pé-direito\n    if (s.forro === "liso") o.forro = "liso";\n    if (typeof s.emb === "string" && /^(maleta|caixote|papelao|engradado|isopor|ferramentas|bolsa)$/.test(s.emb)) o.emb = s.emb; // em que a arma vem guardada\n    const fd');
rep('    m.criador = autor;\n', '    m.criador = autor;\n    m.tela = tela ? 1 : 0;\n    if (!tela) { // para o motor novo: o cômodo depois da queda e quanto cada peça ainda está no ar\n      m.assentadas = j.salas;\n      m.cria = j.salas.map((s, i) => new Map(s.itens.filter((o) => o.k === "obj" && cai(o) && !soltaveis[i].has(o)).map((o) => [o, { k: "obj", x: m.rooms[i].x0 + o.x, y: o.y, pe: o.y + pe(o), q: o.q || 0 }])));\n    }\n');
rep('(m.soltos || []).concat(m.frentes || [], m.meios || [], m.acima || []) : []) {', '(m.soltos || []).concat(m.frentes || [], m.meios || [], m.acima || [], (m.cria || []).flatMap((q) => [...q.values()])) : []) {');
rep('movel, tiro, golpe, chute, explode, tique, rede, desenha, plano,', 'movel, tiro, golpe, chute, explode, tique, rede, desenha, acende, plano,');

rep('if (o.k === "obj" && !o.pf && !O[o.t].zona && !O[o.t].parede', 'if (o.k === "obj" && !o.pf && (!window.CRIA || CRIA.tapa(o)) && !O[o.t].zona && !O[o.t].parede');

rep('o.k === "obj" && !o.pf && !O[o.t].parede && !O[o.t].tras && !O[o.t].atras && !O[o.t].soChao)\n', 'o.k === "obj" && !o.pf && (!window.CRIA || CRIA.tapa(o)) && !O[o.t].parede && !O[o.t].tras && !O[o.t].atras && !O[o.t].soChao)\n');

// teste, sala online e convidado: a arte das peças começa a chegar assim que o mapa é montado
rep('    ST.prev = JSON.stringify(j);\n    const m = compila(j);', '    ST.prev = JSON.stringify(j);\n    if (window.CRIA) { j = MAPA.solta(j); CRIA.prepara(j); }\n    const m = compila(j);');

// ---------------------------------------------------------------- saídas novas
rep('["gap", ', '["rombo", "Buraco na parede"], ["aberta", "Passagem aberta"], ["varal", "Beco com varal"], ["sucata", "Beco com sucata"], ["escadaria", "Beco com escadaria"], ["ferro", "Portão de ferro"], ["aco", "Porta de aço erguida"], ["gap", ');
rep('const l = t === "door" ? "porta" : t;', 'const l = { rombo: "hole", aberta: "beco", door: "porta", varal: "beco", sucata: "beco", escadaria: "beco", ferro: "portao", aco: "shutter" }[t] || t;');

// ---------------------------------------------------------------- scripts
const tag = s.match(/<script src="noir\/ponte\.js[^>]*><\/script>/); if (!tag) throw new Error("tag do ponte.js");
rep(tag[0], tag[0] + '\n<script src="noir/criador-pecas.js?v=0"></script>\n<script src="noir/criador-texto.js?v=0"></script>\n<script src="noir/criador.js?v=0"></script>\n<script src="noir/criador-copia.js?v=0"></script>');

for (const f of fs.existsSync(PASTA) ? fs.readdirSync(PASTA).filter((f) => /^\d.*\.js$/.test(f)).sort() : []) require(path.join(PASTA, f))({ rep, corte, ler: (n) => fs.readFileSync(path.join(PASTA, n), "utf8"), get s() { return s; } });
fs.writeFileSync(alvo, s); console.log(alvo + ": v" + V);
if (!process.env.SEM_MONTA) require("../noir/monta.js");
