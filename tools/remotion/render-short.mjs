// Renderiza um vídeo curto vertical (Reels/TikTok/Shorts) de src/Short.tsx.
// Uso: cd tools/remotion && node render-short.mjs ShortPatch2929 [saida.mp4] [--still segundos]
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition, ensureBrowser } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const id = process.argv[2] || "ShortPatch2929";
const si = process.argv.indexOf("--still");
const out = process.argv[3] && !process.argv[3].startsWith("--") ? path.resolve(process.argv[3]) : path.join(HERE, "out", id + ".mp4");
fs.mkdirSync(path.dirname(out), { recursive: true });
const sys = ["/opt/pw-browsers/chromium_headless_shell", process.env.REMOTION_CHROME].find((p) => p && fs.existsSync(p));
if (!sys) await ensureBrowser();
const serveUrl = await bundle({ entryPoint: path.join(HERE, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id, browserExecutable: sys || null });
if (si > 0) {
  for (const s of process.argv.slice(si + 1)) {
    const o = path.join(HERE, "out", `${id}-${s}s.png`);
    await renderStill({ serveUrl, composition, frame: Math.round(+s * composition.fps), output: o, browserExecutable: sys || null });
    console.log("still", o);
  }
  process.exit(0);
}
const master = path.join(HERE, "out", id + "-master.mp4");
await renderMedia({ serveUrl, composition, codec: "h264", crf: 14, outputLocation: master, browserExecutable: sys || null,
  onProgress: ({ progress }) => process.stdout.write(`\rrender ${(progress * 100) | 0}%   `) });
// entrega: H.264 high, 1080x1920, áudio normalizado em -14 LUFS (padrão das redes)
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", master, "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
  "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out], { stdio: "inherit" });
console.log("\nok", out, (fs.statSync(out).size / 1e6).toFixed(1) + " MB");
