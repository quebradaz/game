// Fotografa a rua da Adega vazia: é o palco do bestiário da página.
// Uso: node tools/site/rua.js <saida.jpg>
const H = require("./jogo.js"), fs = require("fs");
(async () => {
  const { b, p } = await H.abre({ w: 1280, h: 720 });
  await p.evaluate(() => { QUAL.mode = "alta"; window.__des = MOTOR.desenha; MOTOR.desenha = () => {}; });
  await p.evaluate(`(async()=>{TT.per='noite';await TT.ini(0);S.wait=99})()`);
  await p.waitForTimeout(1500);
  const u = await p.evaluate(() => {
    __prende(); MOTOR.desenha = __des;
    const r = M().rooms[0], mh = 170; let c;
    for (let i = 0; i < 3; i++) c = PONTE.vista(M(), { x: r.x0 + (r.x1 - r.x0) * 0.47, mh, y: 150, sh: 1 + 150 / mh - 2 * 0.86, w: 1600, h: 900, t: 3 });
    return c.toDataURL("image/jpeg", 0.95);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(u.split(",")[1], "base64"));
  await b.close();
})().catch((e) => { console.log(e.stack); process.exit(1); });
