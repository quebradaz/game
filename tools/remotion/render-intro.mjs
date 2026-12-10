// Renderiza a intro do jogo (v29.16) e gera os arquivos que o jogo usa:
//   media/intro/intro.mp4  (H.264 1280x720 30 fps + AAC)   media/intro/intro.webm (VP9 + Opus)
// Antes: python3 intro/som.py (som) e python3 intro/arte.py (logo separado do Z, céu, fontes; saem do index.html)
// Uso: cd tools/remotion && npm run render:intro
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition, ensureBrowser } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, "../../media/intro");
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(path.join(HERE, "out"), { recursive: true });
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });
const sys = ["/opt/pw-browsers/chromium_headless_shell", process.env.REMOTION_CHROME].find((p) => p && fs.existsSync(p));
if (!sys) await ensureBrowser();
const serveUrl = await bundle({ entryPoint: path.join(HERE, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Intro", browserExecutable: sys || null });
const master = path.join(HERE, "out/intro-master.mp4");
await renderMedia({
  serveUrl, composition, codec: "h264", crf: 12, outputLocation: master, browserExecutable: sys || null,
  onProgress: ({ progress }) => process.stdout.write(`\rrender ${(progress * 100) | 0}%   `),
});
console.log("\nmaster", master);
const wav = path.join(HERE, "public/intro/intro.wav");
ff("-i", master, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-profile:v", "main", "-level", "3.1", "-preset", "veryslow", "-crf", "24",
  "-maxrate", "1600k", "-bufsize", "3200k", "-g", "30", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "112k", "-shortest", "-movflags", "+faststart", path.join(OUT, "intro.mp4"));
ff("-i", master, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "libvpx-vp9", "-b:v", "1300k", "-crf", "33", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-g", "30",
  "-c:a", "libopus", "-b:a", "96k", "-shortest", path.join(OUT, "intro.webm"));
for (const f of ["intro.mp4", "intro.webm"]) console.log(f, (fs.statSync(path.join(OUT, f)).size / 1e6).toFixed(2) + " MB");
