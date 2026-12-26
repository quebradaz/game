// v30.26: atualizar o jogo nunca mais mostra o menu e a HUD antigos.
// A página só aparece com todos os arquivos de noir/ carregados e da mesma versão (ver v30.26-arranque/arranque.js).
// Junto: noir/offline-sw.js (cada página recebe os arquivos da versão dela), noir/offline.js e tools/noir/monta.js.
// Uso, na raiz: node tools/patches/v30.26-arranque.js index.html [versão]   e depois: node tools/noir/monta.js
const fs = require("fs"), path = require("path"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.26", D = path.join(__dirname, "v30.26-arranque");
let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
const entre = (a, z, b) => { const i = s.indexOf(a), j = s.indexOf(z, i); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error("não achei " + a.slice(0, 60)); s = s.slice(0, i) + b + s.slice(j + z.length); };
const NOTA = "O menu e a HUD antigos não aparecem mais ao atualizar: o jogo só abre quando está inteiro.";
s = s.replace(/const QZ_VERSION='[^']*';/, () => "const QZ_VERSION='" + V + "';").replace(/const QZ_NOTE="[^"]*";/, () => 'const QZ_NOTE="' + NOTA + '";');

entre("<script>\n// script do jogo que não chegou", "</script>\n", "<script>\n" + fs.readFileSync(path.join(D, "arranque.js"), "utf8") + "</script>\n");
entre('<div id="qzLoad"', "</div>\n", fs.readFileSync(path.join(D, "capa.html"), "utf8"));
rep('<script>window.qzLoadStep=function(){};</script>\n', "");
rep('    try {\n      qzLoadStep(60 + 35 * (1 - n2 / n0), "Preparando a quebrada...");\n    } catch (e) {\n    }\n', "");
rep(`  try {
    qzLoadStep(100, "Pronto!");
    const ql = $("qzLoad");
    ql.style.opacity = 0;
    setTimeout(() => ql.remove(), 450);
  } catch (e) {
  }
  S.mode = "menu";`, `  ARRANQUE.arte();
  S.mode = "menu";`);
rep('<script>window.NOIR_BASE="noir/pecas/"</script>', '<script src="noir/versao.js?v=0"></script><script>window.NOIR_BASE="noir/pecas/"</script>');
rep(`  w2.location.replace(u + (u.indexOf("?") < 0 ? "?" : "&") + "v=" + v + "&t=" + Date.now());`, `  const vai = () => w2.location.replace(u + (u.indexOf("?") < 0 ? "?" : "&") + "v=" + v + "&t=" + Date.now());
  vai();
  setInterval(vai, 20000); // se a troca de página parar no meio, pede outra vez (ver ARRANQUE)`);
// aviso de versão nova no visual do jogo (era verde e arredondado)
rep("padding:8px 10px 8px 14px;background:#344324;border:2px solid #9bb87b;border-radius:8px;color:#ffffff;font:700 12px/1.2 var(--fs),sans-serif;box-shadow:none}", "width:max-content;max-width:min(620px,92vw);padding:10px 10px 10px 18px;background:#0b0c10f5;border:1px solid #6b5a3c;color:#cfc4aa;font:400 14px/1.35 Jost,\"Century Gothic\",sans-serif}");
rep("#qzUpd span{opacity:.85}#qzUpd button{font:800 13px/1 var(--fs),sans-serif;padding:8px 12px;background:#d8b45a;color:#170d03;border:1px solid #e9dfc626;border-radius:6px;cursor:pointer}", "#qzUpd b{flex:none;font-weight:600;color:#e9dfc8}#qzUpd button{flex:none;font:600 14px/1 Jost,\"Century Gothic\",sans-serif;letter-spacing:.04em;min-height:44px;padding:0 18px;background:#c98a2e;color:#140d04;border:0;cursor:pointer}");
rep("<b>VERSÃO NOVA DISPONÍVEL</b>", "<b>Versão nova</b>"); rep(">ATUALIZAR AGORA</button>", ">ATUALIZAR</button>");
fs.writeFileSync(alvo, s); console.log("ok v" + V + ", " + s.length + " letras");
