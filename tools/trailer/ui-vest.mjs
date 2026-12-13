// Grava a tela do vestiário (v29.23) para os vídeos curtos: poses, dado, tinta spray. Saída: pasta passada em argv[2].
import { open } from "./lib.mjs";
const dir = process.argv[2] || "/tmp/ui";
const { browser, ctx, page } = await open({ w: 1366, h: 768, video: dir, save: { lvl: 40, coins: 99999 } });
const w = (ms) => page.waitForTimeout(ms);
await page.evaluate(() => { try { VST.open("title"); } catch (e) { console.log("vst", e.message); } });
await w(1500);
const click = async (sel, i = 0) => { const l = page.locator(sel); const n = await l.count(); if (n > i) { await l.nth(i).click({ force: true }); return true; } console.log("faltou", sel); return false; };
for (const p of ["CHUTE", "GOLPE", "ROLÊ", "CORRER"]) { await click(`.vsPose:has-text("${p}")`); await w(1300); }
for (let i = 0; i < 3; i++) { await click('[data-k="dice"]'); await w(1200); }
await click(".vsSlot", 4); await w(900);
for (const i of [3, 4, 5, 7, 9]) { await click(".vsSw", i); await w(700); }
await click('[data-k="turn"]'); await w(1500);
await ctx.close(); await browser.close();
console.log("ok");
