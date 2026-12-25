// Renderiza os vídeos da página do jogo (site/video/): abertura, fundo do topo e faixa do README.
// Uso: cd tools/remotion && npm run render:site            (tudo)
//      node render-site.mjs AberturaSite FaixaRepo         (só essas)
//      node render-site.mjs --quadros AberturaSite 1.5 5.3 (fotos em out/ nos segundos pedidos)
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition, ensureBrowser } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(HERE, "../..");
const OUT = path.join(RAIZ, "site/video"), TMP = path.join(HERE, "out"), PUB = path.join(HERE, "public/site");
for (const d of [OUT, TMP, PUB]) fs.mkdirSync(d, { recursive: true });
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });

// a arte e a letra saem do próprio jogo
for (const n of ["z3_adega_festa", "p02_beco", "p03_caderno", "p01_morro"]) for (const k of ["", "_z"]) fs.copyFileSync(path.join(RAIZ, `noir/cenas/${n}${k}.webp`), path.join(PUB, `${n}${k}.webp`));
fs.copyFileSync(path.join(RAIZ, "launcher/img/logo.png"), path.join(PUB, "logo.png"));
fs.copyFileSync(path.join(RAIZ, "site/fontes/jost.woff2"), path.join(PUB, "jost.woff2"));

const args = process.argv.slice(2);
const browserExecutable = ["/opt/pw-browsers/chromium_headless_shell", process.env.REMOTION_CHROME].find((p) => p && fs.existsSync(p)) || null;
if (!browserExecutable) await ensureBrowser();
const chromiumOptions = { gl: "swangle" };
const serveUrl = await bundle({ entryPoint: path.join(HERE, "src/index.ts") });
const comp = (id) => selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });

if (args[0] === "--quadros") {
  const c = await comp(args[1]);
  for (const seg of args.slice(2)) {
    const output = path.join(TMP, `${args[1]}-${seg}.jpeg`);
    await renderStill({ serveUrl, composition: c, frame: Math.min(c.durationInFrames - 1, Math.round(seg * c.fps)), output, imageFormat: "jpeg", browserExecutable, chromiumOptions });
    console.log(output);
  }
  process.exit(0);
}

/** Som da abertura: gravações do jogo nos mesmos tempos de T, em src/Site.tsx. */
function som() {
  const T = Object.fromEntries([...fs.readFileSync(path.join(HERE, "src/Site.tsx"), "utf8").match(/export const T = \{([^}]*)\}/)[1].matchAll(/(\w+): ([\d.]+)/g)].map((m) => [m[1], +m[2]]));
  const sfx = (n) => path.join(RAIZ, `media/sfx/${n}.mp3`), voz = path.join(RAIZ, "noir/cenas/voz/n3.mp3");
  // [arquivo, começa em, dura, volume dB, filtro extra]
  const L = [
    [sfx("lugar_festa_0"), 0, T.apaga, 10, `afade=t=in:d=0.6`],
    [sfx("n_lampada_0"), 2.33, 0.4, 2], [sfx("n_lampada_1"), 2.6, 0.36, 4], [sfx("n_do_apagao_0"), T.apaga - 0.05, 1.3, 0],
    [sfx("lugar_c_chuva_rua_0"), T.beco - 0.5, T.caderno - T.beco + 0.5, 9, "afade=t=in:d=0.7"],
    [sfx("n_raio_1"), T.raio1, 1.3, -5], [sfx("n_horda_0"), T.raio1 + 0.5, T.caderno - T.raio1 - 0.5, -9, "afade=t=in:d=1.6"], [sfx("n_raio_2"), T.raio2, 0.91, -3], [sfx("n_raio_0"), T.raio3, 0.45, -1],
    [sfx("lugar_c_vela_0"), T.caderno, T.vela - T.caderno, 7, "afade=t=in:d=0.2"], [voz, T.caderno + 0.25, 4.24, 2],
    [sfx("n_ad_risca_0"), T.caderno + 0.05, 1.2, -14], [sfx("k_coracao_0"), T.vela, 0.8, 2], [sfx("k_coracao_0"), T.falta, 0.8, 5],
    [sfx("n_tr_raio_0"), T.logo, 1.75, -1], [sfx("n_impacto_0"), T.logo, 0.55, -1],
    [sfx("lugar_c_chuva_rua_0"), T.logo, T.fim - T.logo, 10, `afade=t=out:st=${(T.fim - T.logo - 1.6).toFixed(2)}:d=1.6`],
  ];
  const ent = [], fil = [];
  L.forEach(([a, de, dura, vol, extra], i) => {
    ent.push("-i", a);
    fil.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${dura.toFixed(3)},afade=t=out:st=${Math.max(0, dura - 0.05).toFixed(3)}:d=0.05,volume=${vol}dB${extra ? "," + extra : ""},adelay=${Math.round(de * 1000)}:all=1[a${i}]`);
  });
  fil.push(L.map((_, i) => `[a${i}]`).join("") + `amix=inputs=${L.length}:normalize=0,alimiter=limit=.86:level=0,apad,atrim=0:${T.fim}[o]`);
  const wav = path.join(TMP, "abertura.wav");
  ff(...ent, "-filter_complex", fil.join(";"), "-map", "[o]", wav);
  return wav;
}

const pede = args.length ? args : ["AberturaSite", "AberturaSiteVertical", "FundoSite", "FundoSiteVertical", "FaixaRepo"];
const NOME = { AberturaSite: "abertura", AberturaSiteVertical: "abertura-vertical", FundoSite: "fundo", FundoSiteVertical: "fundo-vertical", FaixaRepo: "faixa" };
for (const id of pede) {
  const mestre = path.join(TMP, `${id}.mp4`);
  await renderMedia({ serveUrl, composition: await comp(id), codec: "h264", crf: 14, imageFormat: "jpeg", jpegQuality: 92, muted: true, outputLocation: mestre, browserExecutable, chromiumOptions, concurrency: 4 });
  const x264 = ["-c:v", "libx264", "-profile:v", "high", "-preset", "veryslow", "-pix_fmt", "yuv420p", "-movflags", "+faststart"];
  const sai = path.join(OUT, NOME[id] + (id === "FaixaRepo" ? ".webp" : ".mp4"));
  if (id.startsWith("Abertura")) ff("-i", mestre, "-i", som(), ...x264, "-crf", "26", "-maxrate", "1900k", "-bufsize", "3800k", "-c:a", "aac", "-b:a", "112k", "-shortest", sai);
  else if (id.startsWith("Fundo")) ff("-i", mestre, "-an", ...x264, "-crf", "29", "-maxrate", "1500k", "-bufsize", "3000k", sai);
  else ff("-i", mestre, "-an", "-vf", "fps=12,scale=1100:-2:flags=lanczos", "-c:v", "libwebp_anim", "-quality", "58", "-compression_level", "6", "-loop", "0", sai);
  console.log(path.relative(RAIZ, sai), (fs.statSync(sai).size / 1e6).toFixed(2) + " MB");
}
