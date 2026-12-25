// v30.18: o celular antigo do canto sai do jogo. No lugar entra o RÁDIO: missões, mapa que arrasta e dá zoom, conversas e ficha.
// O desenho está em noir/radio.js, noir/guia.js, noir/toque.js e noir/ponte.js, e as imagens em noir/mapas/ (tools/noir/mapas.js); aqui só o que muda no index.html.
// Uso, na raiz: node tools/patches/v30.18-radio-mapa.js index.html [versão-nova]   e depois: node tools/noir/monta.js
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.18";
let s = fs.readFileSync(alvo, "utf8");
const conta = (a) => s.split(a).length - 1;
const rep = (a, b) => { const n = conta(a); if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
/** tira do começo de a até o começo de b (b fica) e põe c no lugar */
const corta = (a, b, c = "") => { if (conta(a) !== 1) throw new Error("começo do corte: " + conta(a) + " " + a.slice(0, 80)); const i = s.indexOf(a), j = s.indexOf(b, i + a.length); if (j < 0) throw new Error("fim do corte: " + b.slice(0, 80)); s = s.slice(0, i) + c + s.slice(j); };
const NOTA = "Rádio novo com as suas missões e um mapa da fase para arrastar, dar zoom e marcar aonde ir.";
s = s.replace(/const QZ_VERSION='[^']*';/, () => "const QZ_VERSION='" + V + "';").replace(/const QZ_NOTE="[^"]*";/, () => 'const QZ_NOTE="' + NOTA + '";');

// ---------- arquivo novo, depois de tudo que ele usa. papel.js e eu-cena.js tinham entrado sem ?v= e podiam ficar velhos no aparelho ----------
{ const m = s.match(/<script defer src="noir\/leve\.js[^"]*"><\/script>/); if (!m) throw new Error("leve.js"); rep(m[0], m[0] + '<script defer src="noir/radio.js?v=0"></script>'); }
rep('<script src="noir/papel.js"></script><script src="noir/eu-cena.js"></script>', '<script src="noir/papel.js?v=0"></script><script src="noir/eu-cena.js?v=0"></script>');

// ---------- estilo ----------
corta("/* ---------- Nokia minimap ---------- */\n", "/* ranks */");
corta("#nokia{pointer-events:auto;cursor:pointer}", "/* mission banner */");
corta("/* Okia + pause bar: top-left, away from the right-hand buttons */\n", "#pauseBar{right:auto!important", "/* pause bar: top-left, away from the right-hand buttons */\n");
rep(".shBtn.go,#phSkip{", ".shBtn.go{");
rep("body.gpHudOn #pauseBtn,body.gpHudOn #nokia,body.gpHudOn .slots{", "body.gpHudOn #pauseBtn,body.gpHudOn .slots{");
rep("body.gpHudOn #pauseBtn::after,body.gpHudOn #nokia::after,", "body.gpHudOn #pauseBtn::after,");
corta('body.gpHudOn #nokia::after{content:"TOUCHPAD"', "body.gpHudOn .slots::after{content");
corta('body.gpXb.gpHudOn #nokia::after{', "body.gpXb.gpHudOn .slots::after{");

// ---------- página ----------
corta('  <div id="nokia" title="Abrir o Okia"', '  <div id="banner"></div>');
corta('<div id="phone" class="hidden">', '<div id="shutter" class="hidden">', '<div id="phone" class="hidden" role="dialog" aria-label="Rádio"></div>\n');
rep("(aparece no Okia como <b>Z</b>)", "(aparece no alto da tela)");
rep("<h4>OKIA</h4><p>O celular no canto: toque pra ver missões, mapa dos cômodos e status. Missões dão grana extra.</p>", "<h4>RÁDIO E MAPA</h4><p>Tecla <b>M</b>, botão <b>RÁDIO</b> no celular ou touchpad no controle (no Xbox, segure VIEW). Mostra a missão, quem pediu e o <b>mapa da fase</b>: arraste, dê zoom, toque em uma coisa e <b>marque</b>. A seta leva até lá, e no online os parceiros veem a sua marca.</p>");

// as frases rápidas do online se chamavam RÁDIO: agora esse nome é do rádio das missões
rep('aria-label="Frases rápidas">RÁDIO</button>', 'aria-label="Frases rápidas">FRASES</button>');

// ---------- código do aparelho antigo ----------
rep("    UI.nokia();\n", "");
corta("  // ---------- Nokia brick minimap: whole level on an 84x48 LCD ----------\n", "  // ---------- shop ----------\n", `  // ---------- rádio: missões e mapa (noir/radio.js) ----------
  /** aba: "mis", "mapa", "conv" ou "ficha"; sem aba, abre onde a pessoa deixou */
  phoneOpen(aba) { if (window.RADINHO) RADINHO.abre(aba); },
  phoneClose() { if (window.RADINHO) RADINHO.fecha(); },
`);
corta('$("nokia").onclick = () => UI.phoneOpen();\n', '$("shBuyBtn").onclick');
corta('(function() {\n  const c = $("nokiaBody");', "const HUD_ELS = [");
rep('  ["nokia", "Okia"],\n', "");
rep("button,#bAct,#nokia,#phone,", "button,#bAct,#phone,");
rep("[R_('TOUCHPAD'), 'CELULAR']", "[R_('TOUCHPAD'), 'RÁDIO E MAPA']");
rep("no Xbox, segurar VIEW abre o Okia.", "no Xbox, segurar VIEW abre o rádio.");
rep("(que abre os perks ao apertar) abre o Okia", "(que abre os perks ao apertar) abre o rádio");

// ---------- conversa: o rádio guarda o que foi dito ----------
rep("    falaOn = PAPEL.fala(cru).slice();\n", "    falaOn = PAPEL.fala(cru).slice();\n    if (window.RADINHO) RADINHO.ouviu(cru);\n");
rep("para(); }, lista, prepara, falaGravada,", "para(); }, lista, /** esta fala tem voz gravada? */ tem: (q, t) => !!vozes[chave(q || \"NARRADOR\", t)], prepara, falaGravada,");

// ---------- online: lugar marcado no mapa ----------
rep('      case "rdy": pollSoon(); break;\n', '      case "mk": try { if (window.RADINHO) RADINHO.rede(m.d, who); } catch (e) { console.warn("marca online", e); } break;\n      case "rdy": pollSoon(); break;\n');
rep('    grSend: (d) => { if (live()) send(-1, { k: "gr", d }); },\n', '    grSend: (d) => { if (live()) send(-1, { k: "gr", d }); },\n    mkSend: (d) => { if (live()) send(-1, { k: "mk", d }); },\n');
if (/nokia|okia/i.test(s.replace(/data:[^"')]+/g, ""))) console.warn("ainda cita o aparelho antigo: " + s.split("\n").map((l, i) => /nokia|okia/i.test(l.replace(/data:[^"')]+/g, "")) ? i + 1 : 0).filter(Boolean).join(", "));
fs.writeFileSync(alvo, s);
console.log("index.html v" + V);
