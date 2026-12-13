// Grava o menu inicial (vídeo de fundo + JOGAR) e a escolha de campanha/quebrada. Saída: pasta em argv[2].
import { open } from "./lib.mjs";
const dir = process.argv[2] || "/tmp/ui";
const { browser, ctx, page } = await open({ w: 1280, h: 720, video: dir });
const w = (ms) => page.waitForTimeout(ms);
await page.evaluate(() => { try { UI.show("title"); } catch (e) {} });
await w(9000);
await page.locator("#bPlay").click({ force: true }).catch((e) => console.log("bPlay", e.message));
await w(3500);
await page.locator(".cpGo").first().click({ force: true }).catch((e) => console.log("cpGo", e.message));
await w(4000);
await ctx.close(); await browser.close();
console.log("ok");
