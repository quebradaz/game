/* Passa o CSS das telas antigas (dentro do index.html) para a paleta noir: roxo vira noite neutra, amarelo vivo vira ouro,
   moldura preta dupla vira um fio, sai sombra dura, brilho e inclinação. Só mexe em cor, borda e sombra; medida fica igual.
   Uso: node cores.js index.html (rodar uma vez só; as mudanças já estão em trocas.json do patch) */
const fs = require("fs"), f = process.argv[2]; let t = fs.readFileSync(f, "utf8"), n = 0;
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let h = M === r ? (g - b) / d % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, s, l]; };
const rgb = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(h / 60 % 2 - 1)), m = l - c / 2, v = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return v.map((q) => Math.round((q + m) * 255)); };
function tom(r, g, b) {
  let [h, s, l] = hsl(r, g, b); if (s < .04 || l > .985) return [r, g, b];
  if (h > 225 && h < 325 && s < .42) return l > .42 ? rgb(42, .13, Math.min(.86, l * .98)) : rgb(228, Math.min(.2, s * .7), l * (l < .2 ? .72 : .85)); // roxo de fundo e de texto
  if (h >= 325 || h < 14) return s > .5 ? rgb(10, Math.min(.6, s * .7), Math.min(.66, l * .92)) : [r, g, b]; // sangue
  if (h < 40) return s > .55 && l > .3 ? rgb(36, .63, Math.min(.72, Math.max(.48, l * .84))) : rgb(h, s * .8, l); // âmbar
  if (h < 62) return s > .5 && l > .35 ? rgb(43, .62, Math.min(.8, l * .93)) : [r, g, b]; // ouro
  if (h < 165) return s > .35 ? rgb(88, .3, Math.min(.62, l * .85)) : [r, g, b]; // verde de oliva
  if (h < 225) return s > .4 ? rgb(208, .3, Math.min(.68, l * .9)) : [r, g, b];
  return rgb(272, .28, Math.min(.68, l * .9));
}
const hx = (v) => "#" + v.map((q) => q.toString(16).padStart(2, "0")).join("");
const cor = (v) => v.replace(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi, (a, q) => { const c = q.length < 5 ? [...q].map((z) => z + z).join("") : q; return hx(tom(...[0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)))) + (c.length > 6 ? c.slice(6) : ""); })
  .replace(/rgba?\((\d+),\s*(\d+),\s*(\d+)/g, (a, r, g, b) => (a.startsWith("rgba") ? "rgba(" : "rgb(") + tom(+r, +g, +b).join(","));
const corta = (v) => { const o = []; let p = 0, s = ""; for (const c of v) { if (c === "(") p++; if (c === ")") p--; if (c === "," && !p) { o.push(s.trim()); s = ""; } else s += c; } if (s.trim()) o.push(s.trim()); return o; };
function bloco(corpo) {
  if (corpo.includes("data:") || corpo.includes("{")) return corpo; const d = corpo.split(";"); let fio = null; const bi = d.findIndex((q) => /^\s*border:\s*[23]px solid #000\s*$/.test(q));
  for (let i = 0; i < d.length; i++) { const m = d[i].match(/^(\s*box-shadow:\s*)([^!]*?)(\s*!important)?\s*$/); if (!m || m[2] === "none" || /var\(--(?!rc|bc|pc|rg)/.test(m[2])) continue;
    const L = corta(m[2]).filter((c) => { const e = c.match(/^inset 0 0 0 (\d)px (.+)$/); if (e) { if (bi >= 0 && !fio) { fio = e[2]; return false; } return true; } if (/^inset /.test(c)) return false; if (/^-?\d+(px)? -?\d+(px)? 0(px)? /.test(c) && !/^0 0 0 /.test(c)) return false; return !/^0 0 \d+px (?!rgba\(0)/.test(c); });
    d[i] = m[1] + (L.join(",") || "none") + (m[3] || ""); }
  if (bi >= 0) d[bi] = "border:1px solid " + (fio || "#e9dfc626");
  for (let i = 0; i < d.length; i++) { if (i !== bi || fio) d[i] = cor(d[i]); d[i] = d[i].replace(/rotate\(-?[0-3](\.\d+)?deg\)/, "none").replace(/transform:none\S+/, "transform:none").replace(/linear-gradient\((#[0-9a-f]{6}),(#[0-9a-f]{6})\)/g, (a, x, y) => { const q = hsl(...[1, 3, 5].map((k) => parseInt(x.slice(k, k + 2), 16))); return q[0] === 36 || q[0] > 34 && q[0] < 38 && q[1] > .5 ? "#c98a2e" : a; }); }
  return d.join(";");
}
t = t.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (a, x, c, y) => { if (/id="(stu|ar|mz|map)/i.test(x)) return a; n++; return x + c.replace(/([^{}]*)\{([^{}]*)\}/g, (q, s, b) => /#stu|#arEst|#mzScr|#tela|\.stu|@font|url\(|keyframes/.test(s) ? q : s + "{" + bloco(b) + "}") + y; });
fs.writeFileSync(f, t); console.log(n, "blocos de estilo");
