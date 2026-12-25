// Cartão que aparece quando alguém manda o link da página (site/img/cartao.jpg, 1200x630).
// Uso: node tools/site/cartao.js
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const RAIZ = path.resolve(__dirname, "../.."), u = (f, t) => `data:${t};base64,` + fs.readFileSync(path.join(RAIZ, f)).toString("base64");
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(`<style>@font-face{font-family:J;src:url(${u("site/fontes/jost.woff2", "font/woff2")});font-weight:100 900}
  body{margin:0;width:1200px;height:630px;background:linear-gradient(to top,#0a0910f2 0,#0a091000 62%),url(${u("site/img/topo.webp", "image/webp")}) 50%/cover;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px}
  img{width:600px;image-rendering:pixelated;filter:drop-shadow(0 8px 26px #000)}p{margin:0;font:500 42px J;color:#f4ead8;letter-spacing:-.01em;text-shadow:0 2px 14px #000}</style>
  <img src="${u("launcher/img/logo.png", "image/png")}"><p>Faz dois anos que a luz caiu no Rio inteiro.</p>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(RAIZ, "site/img/cartao.jpg"), type: "jpeg", quality: 86 });
  await b.close();
})();
