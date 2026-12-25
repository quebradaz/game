/* v30.07: climas novos (garoa, neblina, ventania e cinzas) e chuva mais rara. O desenho fica em noir/clima.js; aqui entram a agenda, o som e as opções.
   Uso, na raiz e em cima da versão anterior: node tools/patches/v30.07-climas.js index.html [versão]. Roda tools/noir/monta.js no fim. */
"use strict";
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.07"; let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
s = s.replace(/const QZ_VERSION='[^']*';/, () => "const QZ_VERSION='" + V + "';");
s = s.replace(/const QZ_NOTE='[^']*';/, () => "const QZ_NOTE='Climas novos: neblina, ventania, cinzas e garoa. A chuva agora é mais rara';");

// ---------- 1. agenda: sorteia pela semente da partida e não repete o clima que acabou de passar ----------
{ const i = s.indexOf("  function plan(seed, beach, night) {"), f = s.indexOf("\n  }\n", i); if (i < 0 || f < 0) throw new Error("não achei a agenda");
  s = s.slice(0, i) + `  // v30.07: peso de cada clima no sorteio. Chuva e tempestade juntas ficam em menos de um quarto das vezes que o tempo vira
  const PESOS = { garoa: 16, rain: 13, storm: 10, nevoa: 22, vento: 22, cinza: 17 }, PRAIA = { garoa: 10, rain: 12, storm: 12, nevoa: 16, vento: 20, sand: 30 };
  const DURA = { clear: 2, garoa: 2, rain: 2, storm: 1, nevoa: 2, vento: 2, cinza: 2, sand: 2 };
  function plan(seed, beach, night) {
    const R = RNG(seed >>> 0), P = beach ? PRAIA : PESOS, out = [null];
    let ult = "";
    const vira = () => { const L = Object.keys(P).filter((k) => k !== ult); let r = R() * L.reduce((t, k) => t + P[k], 0); for (const k of L) if ((r -= P[k]) <= 0) return ult = k; return ult = L[0]; };
    let w = R() < 0.45 + night ? vira() : "clear";
    while (out.length < 120) {
      for (let i = DURA[w] + (R() * 2 | 0); i > 0; i--) out.push(w);
      w = w === "clear" || R() < 0.35 ? vira() : "clear";
    }
    return out;` + s.slice(f); }

// ---------- 2. som: garoa é a chuva baixinha; o vento usa a gravação de vento da praia ----------
rep('const k = wx === "rain" || wx === "storm" ? "chuva" : wx === "sand" ? "areia" : null;', 'const k = wx === "rain" || wx === "storm" || wx === "garoa" ? "chuva" : wx === "sand" || wx === "vento" ? "areia" : null;');
rep('let v = (wx === "storm" ? 1.15 : 1) * FXV.st.k;', 'let v = (wx === "storm" ? 1.15 : wx === "garoa" ? 0.4 : wx === "vento" ? 0.8 : 1) * FXV.st.k;');

rep('const molhado = (w) => w === "rain" || w === "storm";', 'const molhado = (w) => w === "rain" || w === "storm" || w === "garoa";');
rep('const wet = () => st.wx === "rain" || st.wx === "storm";', 'const wet = () => st.wx === "rain" || st.wx === "storm" || st.wx === "garoa";');
rep('(wx.wx === "rain" || wx.wx === "storm") && wx.k > 0.35', '(wx.wx === "rain" || wx.wx === "storm" || wx.wx === "garoa") && wx.k > 0.35');
rep('if (FXV.st.wx === "storm" || FXV.st.wx === "sand") AMB.wind *= 2.2;', 'if (FXV.st.wx === "storm" || FXV.st.wx === "sand" || FXV.st.wx === "vento") AMB.wind *= 2.2;');
rep('st.plan = plan(((S.matchSeed || 3)', 'st.sorteia = plan;\n    st.plan = plan(((S.matchSeed || 3)');

// ---------- 3. escolha no criador de mapas e no painel de teste ----------
rep('["tempestade", "Tempestade"], ["areia", "Vento com areia"]];', '["tempestade", "Tempestade"], ["areia", "Vento com areia"], ["garoa", "Garoa"], ["neblina", "Neblina"], ["ventania", "Ventania"], ["cinzas", "Cinzas"]];');
rep('const WX = { limpo: "clear", chuva: "rain", tempestade: "storm", areia: "sand" };', 'const WX = { limpo: "clear", chuva: "rain", tempestade: "storm", areia: "sand", garoa: "garoa", neblina: "nevoa", ventania: "vento", cinzas: "cinza" };');
rep('<option value="sand">Areia (praia)</option></select>', '<option value="sand">Areia (praia)</option><option value="garoa">Garoa</option><option value="nevoa">Neblina</option><option value="vento">Ventania</option><option value="cinza">Cinzas</option></select>');

// ---------- 4. módulo ----------
rep('<script defer src="noir/caixa.js', '<script defer src="noir/clima.js?v=' + V + '"></script><script defer src="noir/caixa.js');
fs.writeFileSync(alvo, s);
require("child_process").execFileSync("node", [require("path").join(__dirname, "../noir/monta.js")], { stdio: "inherit" });
