import React from "react";
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame,
  useVideoConfig, continueRender, delayRender,
} from "remotion";

// Vídeo curto vertical (Reels/TikTok/Shorts) de patch notes. Cenas gravadas por tools/trailer/capture.mjs
// (partida real, bot jogando) e telas reais do jogo. Uma lista SHORTS por vídeo; cada vídeo = uma composição.
export const SFPS = 30;
const f = (s: number) => Math.round(s * SFPS);
const D = "short/";
const C = { ink: "#f3ead8", gold: "#ffc93c", red: "#e0322b", pink: "#ff3d8b", cyan: "#3ee6ff", bg: "#0d0b14" };

const FONTS: [string, string][] = [["Anton", "Anton.ttf"], ["Pixelzone", "Pixelzone.ttf"], ["Yoster", "YosterIsland.ttf"]];
let fontsReady = false;
const useFonts = () => {
  const [h] = React.useState(() => (fontsReady ? null : delayRender("fontes")));
  React.useEffect(() => {
    if (!h) return;
    Promise.all(FONTS.map(([n, file]) => new FontFace(n, `url(${staticFile(D + "fonts/" + file)})`).load().then((ff) => document.fonts.add(ff))))
      .then(() => { fontsReady = true; continueRender(h); });
  }, [h]);
};

// ---------- cena: vídeo do jogo ou print, recortado para o vertical ----------
// clipes 1920x1080 com o jogo nos 960 px de cima; prints em qualquer tamanho.
type Shot = { src: string; img?: boolean; ar?: number; at?: number; fx?: number; fy?: number; z0?: number; z1?: number; vol?: number; game?: boolean; rate?: number };
const STAGE_Y = 430, STAGE_H = 1060;
const Stage: React.FC<Shot & { dur: number }> = ({ src, img, ar: arIn, at = 0, fx = 0.5, fy = 0.5, z0 = 1, z1 = 1.08, vol = 0.55, game = true, rate = 1, dur }) => {
  const fr = useCurrentFrame();
  const z = interpolate(fr, [0, f(dur)], [z0, z1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const punch = interpolate(fr, [0, 5], [1.12, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  // mídia desenhada na altura do palco; o jogo (2:1) fica mais largo que 1080 e mostra o pedaço em fx
  const ar = arIn || (img || !game ? 16 / 9 : 2);
  const h = STAGE_H, w = h * ar;
  const left = -(w - 1080) * fx;
  const med: React.CSSProperties = { position: "absolute", width: w, height: game && !img ? h * (1080 / 960) : h, left, top: 0, imageRendering: img ? "auto" : "pixelated", objectFit: img ? "cover" : "fill" };
  const inner = img ? <Img src={staticFile(D + "img/" + src)} style={med} /> : <OffthreadVideo src={staticFile(D + "clips/" + src)} startFrom={f(at)} playbackRate={rate} volume={vol} style={med} />;
  return (
    <AbsoluteFill>
      {/* fundo: o mesmo quadro borrado */}
      <AbsoluteFill style={{ filter: "blur(38px) brightness(.38) saturate(1.3)", transform: "scale(1.3)" }}>
        {img ? <Img src={staticFile(D + "img/" + src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <OffthreadVideo src={staticFile(D + "clips/" + src)} startFrom={f(at)} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      </AbsoluteFill>
      <div style={{ position: "absolute", top: STAGE_Y, left: 0, width: 1080, height: STAGE_H, overflow: "hidden", boxShadow: "0 0 0 6px #000, 0 30px 80px rgba(0,0,0,.8)" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${z * punch})`, transformOrigin: `50% ${fy * 100}%` }}>{inner}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- textos ----------
const stroke = "-4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000, 4px 4px 0 #000, 0 8px 0 #000, 0 0 40px rgba(0,0,0,.9)";
const Pop: React.FC<{ children: React.ReactNode; delay?: number; style?: React.CSSProperties }> = ({ children, delay = 0, style }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: fr - delay, fps, config: { damping: 11, stiffness: 180, mass: 0.6 } });
  return <div style={{ transform: `scale(${interpolate(s, [0, 1], [0.4, 1])}) rotate(${interpolate(s, [0, 1], [-6, 0])}deg)`, opacity: s > 0.02 ? 1 : 0, ...style }}>{children}</div>;
};
// título do topo (o "gancho" de cada cena)
const Top: React.FC<{ t: string; s?: string; tag?: string; col?: string; size?: number }> = ({ t, s, tag, col = C.ink, size = 104 }) => (
  <div style={{ position: "absolute", top: 120, left: 40, right: 40, textAlign: "center" }}>
    {tag ? <Pop><span style={{ display: "inline-block", fontFamily: "Pixelzone", fontSize: 40, background: C.red, color: "#fff", padding: "6px 18px 10px", transform: "rotate(-2deg)", boxShadow: "6px 6px 0 #000" }}>{tag}</span></Pop> : null}
    <Pop delay={3}><div style={{ fontFamily: "Anton", fontSize: size, lineHeight: 1.0, color: col, textShadow: stroke, textTransform: "uppercase", marginTop: 14 }}>{t}</div></Pop>
    {s ? <Pop delay={7}><div style={{ fontFamily: "Pixelzone", fontSize: 46, color: C.gold, marginTop: 14, textShadow: "0 4px 0 #000, 0 0 20px #000" }}>{s}</div></Pop> : null}
  </div>
);
// legenda de baixo, palavra por palavra (estilo legenda de Reels)
const Sub: React.FC<{ t: string; dur: number; hi?: string[] }> = ({ t, dur, hi = [] }) => {
  const fr = useCurrentFrame();
  const w = t.split(" ");
  const per = Math.max(3, Math.min(7, Math.floor((f(dur) - 10) / w.length)));
  return (
    <div style={{ position: "absolute", top: STAGE_Y + STAGE_H + 50, left: 70, right: 70, textAlign: "center", fontFamily: "Anton", fontSize: 68, lineHeight: 1.12, textTransform: "uppercase" }}>
      {w.map((x, i) => {
        const on = fr >= i * per;
        const now = fr >= i * per && fr < (i + 1) * per;
        const h = hi.includes(x.replace(/[^\p{L}\d]/gu, "").toLowerCase());
        return <span key={i} style={{ opacity: on ? 1 : 0, color: now ? C.gold : h ? C.cyan : C.ink, textShadow: stroke, display: "inline-block", marginRight: 18, transform: `scale(${now ? 1.1 : 1})` }}>{x}</span>;
      })}
    </div>
  );
};
const Flash: React.FC<{ col?: string; len?: number }> = ({ col = "#fff", len = 5 }) => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{ background: col, opacity: interpolate(fr, [0, len], [0.85, 0], { extrapolateRight: "clamp" }), pointerEvents: "none" }} />;
};
// selo fixo do patch (canto de cima)
const Badge: React.FC<{ v: string }> = ({ v }) => (
  <div style={{ position: "absolute", top: 40, left: 40, display: "flex", alignItems: "center", gap: 14 }}>
    <Img src={staticFile(D + "img/z.png")} style={{ height: 64, imageRendering: "auto" }} />
    <span style={{ fontFamily: "Pixelzone", fontSize: 34, color: C.ink, background: "rgba(0,0,0,.6)", padding: "4px 14px 8px", border: `3px solid ${C.red}` }}>{v}</span>
  </div>
);
// barra de progresso fina embaixo (prende quem tá assistindo até o fim)
const Progress: React.FC<{ total: number }> = ({ total }) => {
  const fr = useCurrentFrame();
  return <div style={{ position: "absolute", left: 0, bottom: 0, height: 10, width: `${(fr / total) * 100}%`, background: `linear-gradient(90deg, ${C.red}, ${C.gold})` }} />;
};

// ---------- roteiro do vídeo 1: patch notes v29.29 ----------
type Scene = { cta?: string; dur: number; shot: Shot; top?: { t: string; s?: string; tag?: string; col?: string; size?: number }; sub?: string; hi?: string[]; sfx?: string; flash?: string };
export const PATCH_2929: Scene[] = [
  { dur: 2.6, shot: { src: "s02-horda-adega.mp4", at: 0.3, fx: 0.3, z0: 1.15, z1: 1.3, vol: 0.9 }, top: { t: "zumbi na favela", s: "e o jogo atualizou de novo", size: 130 }, sfx: "impact", flash: "#fff" },
  { dur: 4.2, shot: { src: "s06-capitao.mp4", at: 3.0, fx: 0.0, z0: 1.0, z1: 1.1 }, top: { tag: "NOVO", t: "chefe no online", s: "agora aparece pra todo mundo" }, sub: "o capitão caveira chega pro seu parceiro também", hi: ["capitão", "caveira", "parceiro"], sfx: "braam" },
  { dur: 3.4, shot: { src: "s06-capitao.mp4", at: 7.3, fx: 0.08, z0: 1.05, z1: 1.2 }, top: { tag: "MULTIJOGADOR", t: "co-op sem travar", s: "chute, rolê e ping do parceiro" }, sub: "dá pra levantar o amigo caído no PC", hi: ["levantar", "amigo"], sfx: "whoosh" },
  { dur: 3.8, shot: { src: "vest.mp4", at: 7.0, fx: 0.43, fy: 0.5, z0: 1.0, z1: 1.06, game: false, vol: 0 }, top: { tag: "NOVO", t: "vestiário novo", s: "monta o teu cria do teu jeito" }, sub: "poses, foto e conjuntos salvos", hi: ["poses", "foto", "conjuntos"], sfx: "whoosh", flash: "#000" },
  { dur: 3.0, shot: { src: "pc-3-tinta.png", img: true, ar: 2.23, fx: 1, fy: 0.8, z0: 1.05, z1: 1.2 }, top: { tag: "TINTA SPRAY", t: "pinta tua roupa", s: "16 cores pra liberar" }, sub: "a cor que tu quiser", hi: ["cor"], sfx: "glitch" },
  { dur: 3.6, shot: { src: "pc-2-editor-bone.png", img: true, fx: 0.4, fy: 0.45, z0: 1.0, z1: 1.18 }, top: { tag: "BASTIDORES", t: "estúdio de pixel", s: "acessório novo feito à mão" }, sub: "boné, óculos, mochila: vem coisa nova na loja", hi: ["boné", "óculos", "mochila", "loja"], sfx: "whoosh" },
  { dur: 3.0, shot: { src: "pc-2-painel.png", img: true, fx: 0.62, fy: 0.4, z0: 1.05, z1: 1.2 }, top: { tag: "TODO DIA", t: "desafio do dia", s: "ranking novo a cada dia" }, sub: "tu aguenta mais que teus amigos?", hi: ["amigos"], sfx: "glitch" },
  { dur: 3.2, shot: { src: "s08-copa-rpg.mp4", at: 0.6, fx: 0.25, z0: 1.05, z1: 1.2, vol: 0.9 }, top: { t: "pc, celular e controle", s: "joga de graça no navegador", size: 96 }, sub: "sem baixar nada", hi: ["baixar"], sfx: "impact", flash: "#fff" },
  { dur: 4.2, shot: { src: "s05-laje-diamante.mp4", at: 2.5, fx: 0.4, z0: 1.1, z1: 1.25, vol: 0.5 }, sfx: "braam_low" },
];
// ---------- vídeo 2: gameplay real do dono (gravação de 10/12, 23-32-18.mkv, 1280x720 com HUD) ----------
const G = (at: number, fx = 0.4, z0 = 1.0, z1 = 1.1, vol = 0.85): Shot => ({ src: "dono-2332.mp4", at, fx, z0, z1, vol, game: false });
export const GAMEPLAY_DONO: Scene[] = [
  { dur: 2.6, shot: G(180.4, 0.55, 1.15, 1.3, 1), top: { t: "eu fiz um jogo de zumbi na favela", s: "e joguei pra vocês verem", size: 100 }, sfx: "impact", flash: "#fff" },
  { dur: 3.0, shot: G(2.0, 0.5, 1.0, 1.08, 0.7), top: { tag: "GAMEPLAY REAL", t: "hell de janeiro", s: "a primeira campanha" }, sub: "começa com o morro pegando fogo", hi: ["morro", "fogo"], sfx: "whoosh" },
  { dur: 2.2, shot: G(15.2, 0.15, 1.05, 1.15, 0.7), top: { t: "escolhe a quebrada" }, sub: "cada mapa é um pedaço do rio", hi: ["rio"], sfx: "glitch" },
  { dur: 2.2, shot: G(167.6, 0.45, 1.05, 1.15), top: { t: "cada onda vem pior" }, sub: "mais zumbi a cada rodada", hi: ["zumbi"], sfx: "glitch", flash: "#000" },
  { dur: 3.0, shot: G(196.4, 0.45, 1.15, 1.3, 1) , top: { t: "sem dó", size: 140 }, sub: "zumbi morto vira grana pra arma nova", hi: ["grana", "arma"], sfx: "impact" },
  { dur: 3.0, shot: G(351.8, 0.4, 1.1, 1.25, 1), top: { t: "e não para", s: "o chefe ainda tá vindo" }, sub: "quanto mais longe, mais pesado", hi: ["pesado"], sfx: "braam" },
  { dur: 3.0, shot: G(384.4, 0.35, 1.15, 1.3, 1), top: { t: "estourou a horda" }, sub: "isso aqui é jogo de navegador", hi: ["navegador"], sfx: "impact", flash: "#fff" },
  { dur: 4.2, shot: G(640.0, 0.45, 1.05, 1.2, 0.6), cta: "até que onda tu chega? comenta 👇", sfx: "braam_low" },
];
// ---------- vídeo 3: 1 minuto, ritmo calmo, só imagem lisa (trecho fluido da gravação do dono 177-197 s + cenas 60 fps) ----------
const V = (src: string, at: number, fx = 0.5, z0 = 1.0, z1 = 1.08, vol = 0.6): Shot => ({ src, at, fx, z0, z1, vol, game: false });
export const MINUTO: Scene[] = [
  { dur: 4.0, shot: { src: "s02-horda-adega.mp4", at: 0.3, fx: 0.3, z0: 1.15, z1: 1.3, vol: 0.9 }, top: { t: "eu fiz um jogo de zumbi na favela", s: "e olha como ficou", size: 104 }, sfx: "impact", flash: "#fff" },
  { dur: 6.0, shot: V("menu-fundo.mp4", 4.0, 0.5, 1.0, 1.1, 0), top: { t: "o rio caiu", s: "e os zumbis tomaram a cidade" }, sub: "helicóptero no céu, morro pegando fogo e só sobrou tu na quebrada", hi: ["helicóptero", "fogo", "quebrada"], sfx: "braam_low" },
  { dur: 5.0, shot: V("intro.mp4", 2.6, 0.5, 1.0, 1.05, 0), sub: "esse é o quebrada z, um jogo de sobrevivência em pixel art", hi: ["quebrada", "z", "pixel", "art"], sfx: "riser" },
  { dur: 4.5, shot: { src: "campanha.png", img: true, fx: 0.28, fy: 0.55, z0: 1.0, z1: 1.12 }, top: { tag: "CAMPANHA 1", t: "hell de janeiro" }, sub: "sete quebradas do rio pra sobreviver", hi: ["sete", "rio"], sfx: "whoosh" },
  { dur: 6.5, shot: V("dono-2332.mp4", 177.3, 0.42, 1.12, 1.2, 0.9), top: { tag: "GAMEPLAY REAL", t: "eu jogando na lapa" }, sub: "aqui é gravação minha, sem corte, na onda três", hi: ["minha", "onda", "três"], sfx: "glitch", flash: "#000" },
  { dur: 6.0, shot: V("dono-2332.mp4", 184.0, 0.45, 1.15, 1.25, 0.9), top: { t: "cada onda vem pior" }, sub: "eles chegam em bando, de todo lado", hi: ["bando"], sfx: "whoosh" },
  { dur: 6.5, shot: V("dono-2332.mp4", 190.2, 0.45, 1.12, 1.22, 0.9), top: { t: "zumbi morto vira grana" }, sub: "e a grana vira arma nova e upgrade no meio da partida", hi: ["arma", "upgrade"], sfx: "impact" },
  { dur: 5.0, shot: { src: "s06-capitao.mp4", at: 3.0, fx: 0.0, z0: 1.0, z1: 1.08 }, top: { tag: "ONDA 7", t: "o primeiro chefe" }, sub: "o capitão caveira chega com a tropa dele", hi: ["capitão", "caveira"], sfx: "braam" },
  { dur: 4.5, shot: { src: "s06-capitao.mp4", at: 9.5, fx: 0.15, z0: 1.05, z1: 1.18 }, top: { t: "e ele não cai fácil" }, sub: "granada, tiro e muito sangue", hi: ["granada"], sfx: "impact", flash: "#fff" },
  { dur: 4.5, shot: { src: "s03-lava.mp4", at: 1.0, fx: 0.45, z0: 1.05, z1: 1.18, vol: 0.8 }, top: { t: "horda gigante" }, sub: "quanto mais longe tu vai, maior a horda", hi: ["horda"], sfx: "whoosh" },
  { dur: 5.0, shot: { src: "s07-observador.mp4", at: 3.2, fx: 0.25, z0: 1.0, z1: 1.08 }, top: { tag: "ONDA 14", t: "o observador" }, sub: "e na onda catorze vem coisa pior", hi: ["catorze", "pior"], sfx: "braam_low" },
  { dur: 4.0, shot: { src: "s08-copa-rpg.mp4", at: 0.6, fx: 0.25, z0: 1.05, z1: 1.2, vol: 0.9 }, top: { t: "tem até rpg" }, sub: "e explode tudo na praia", hi: ["rpg", "praia"], sfx: "impact", flash: "#fff" },
  { dur: 5.5, shot: { src: "s05-laje-diamante.mp4", at: 2.5, fx: 0.4, z0: 1.1, z1: 1.25, vol: 0.5 }, cta: "joga de graça no navegador. até que onda tu chega? comenta 👇", sfx: "braam_low" },
];
export const shortDur = (s: Scene[]) => s.reduce((a, x) => a + f(x.dur), 0);

const End: React.FC<{ dur: number; cta?: string }> = ({ dur, cta = "comenta o que tu quer na próxima atualização 👇" }) => {
  const fr = useCurrentFrame();
  const a = interpolate(fr, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `rgba(13,11,20,${0.55 * a})`, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <Pop><Img src={staticFile(D + "img/logo.webp")} style={{ width: 820 }} /></Pop>
      <Pop delay={8}><div style={{ fontFamily: "Anton", fontSize: 86, color: C.ink, textShadow: stroke, marginTop: 30, textTransform: "uppercase" }}>link na bio</div></Pop>
      <Pop delay={14}><div style={{ fontFamily: "Pixelzone", fontSize: 50, color: C.gold, marginTop: 24, textShadow: "0 4px 0 #000", padding: "0 80px" }}>{cta}</div></Pop>
    </AbsoluteFill>
  );
};

export const Short: React.FC<{ scenes: Scene[]; v: string; music: string; mvol?: number }> = ({ scenes, v, music, mvol = 0.42 }) => {
  useFonts();
  const total = shortDur(scenes);
  let t = 0;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio loop src={staticFile(D + music)} volume={(fr) => interpolate(fr, [0, 10, total - 20, total], [0.0, mvol, mvol, 0], { extrapolateRight: "clamp" })} />
      {scenes.map((s, i) => {
        const from = t; t += f(s.dur);
        const last = i === scenes.length - 1;
        return (
          <Sequence key={i} from={from} durationInFrames={f(s.dur)}>
            <Stage {...s.shot} dur={s.dur} />
            {s.top ? <Top {...s.top} /> : null}
            {s.sub ? <Sub t={s.sub} dur={s.dur} hi={s.hi} /> : null}
            {s.flash ? <Flash col={s.flash} /> : null}
            {s.sfx ? <Audio src={staticFile(D + "sfx/" + s.sfx + ".wav")} volume={0.55} /> : null}
            {last ? <End dur={s.dur} cta={s.cta} /> : null}
          </Sequence>
        );
      })}
      <Badge v={v} />
      <Progress total={total} />
    </AbsoluteFill>
  );
};
