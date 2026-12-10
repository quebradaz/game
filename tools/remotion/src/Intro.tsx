import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";

// Intro do jogo (v29.16): à noite, o poste pisca, a lata chacoalha, o spray pinta o QUEBRADA no muro, a batida da
// trilha das partidas entra (4,4 s) e o Z vermelho cai em cima (4,8 s). O lema é carimbado em 6,4 s.
// Os tempos casam com o som de intro/som.py (trilha a partir de 136,5 s). Arte: o céu noturno e o logo do próprio jogo.
export const INTRO_FPS = 30;
export const INTRO_DUR = 9 * INTRO_FPS;
const W = 1280, H = 720;
const s = (sec: number) => Math.round(sec * INTRO_FPS);
const T = { pinta: s(1.6), fimPinta: s(4.25), batida: s(4.4), z: s(4.8), lema: s(6.4), b3: s(7.6), b4: s(8.0) };
// fundo noite.png 1672x941 -> cobre 1280x720; o poste fica em (430,330) da imagem
const K = W / 1672;
const POSTE: [number, number] = [430 * K, 330 * K];
// logo 640x401 desenhado com 680 px de largura, centro em (640, 312): cabe inteiro mesmo cortado em tela larga (celular deitado)
const LW = 680, LH = (401 * LW) / 640, LX = (W - LW) / 2, LY = 312 - LH / 2;
const L = LW / 640; // escala do logo

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// caminho do braço do spray sobre o logo (coordenadas do logo 640x401): linhas de vai e volta
const PASSOS: [number, number][] = [[-30, 55], [670, 55], [670, 145], [-30, 145], [-30, 235], [670, 235], [670, 320], [-30, 320], [-30, 395], [670, 395]];
const SEGS = PASSOS.slice(1).map((p, i) => Math.hypot(p[0] - PASSOS[i][0], p[1] - PASSOS[i][1]));
const TOTAL = SEGS.reduce((a, b) => a + b, 0);
const ponto = (u: number): [number, number] => {
  let d = Math.max(0, Math.min(1, u)) * TOTAL;
  for (let i = 0; i < SEGS.length; i++) {
    if (d <= SEGS[i]) { const k = d / SEGS[i], a = PASSOS[i], b = PASSOS[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
    d -= SEGS[i];
  }
  return PASSOS[PASSOS.length - 1];
};
const progresso = (f: number) => interpolate(f, [T.pinta, T.fimPinta], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });

// poste: aceso nos mesmos trechos do zumbido do som.py
const aceso = (sec: number) => [[0.15, 0.35], [0.5, 0.58], [0.7, 1.05], [1.2, 99]].some(([a, b]) => sec >= a && sec < b);

const tremor = (f: number) => {
  let a = 0;
  for (const [h, forca, dur] of [[T.batida, 14, 8], [T.z, 22, 10], [T.lema, 5, 5], [T.b3, 4, 4], [T.b4, 4, 4]] as const) {
    if (f >= h && f < h + dur) a = Math.max(a, forca * (1 - (f - h) / dur));
  }
  return [(random(`x${f}`) - 0.5) * 2 * a, (random(`y${f}`) - 0.5) * 2 * a];
};

const Fontes: React.FC = () => (
  <style>{`
    @font-face{font-family:'Yoster';src:url(${staticFile("intro/Yoster.ttf")})}
    @font-face{font-family:'Pixelzone';src:url(${staticFile("intro/Pixelzone.ttf")})}
  `}</style>
);

// névoa do spray: pontinhos cinza-esverdeados em volta do bico; os que caem fora do traço ficam no muro
const Nevoa: React.FC<{ f: number }> = ({ f }) => {
  const dots: React.ReactNode[] = [];
  const ini = T.pinta, fim = Math.min(f, T.fimPinta);
  for (let g = ini; g <= fim; g++) {
    const [px, py] = ponto(progresso(g));
    const vivo = f - g;
    const n = g === fim && f <= T.fimPinta ? 26 : 3; // o quadro atual tem a nuvem cheia, os antigos só os respingos
    for (let i = 0; i < n; i++) {
      const r = Math.sqrt(-2 * Math.log(random(`r${g}-${i}`) + 1e-6)) * 26;
      const a = random(`a${g}-${i}`) * Math.PI * 2;
      const x = LX + (px + Math.cos(a) * r) * L, y = LY + (py + Math.sin(a) * r) * L;
      const sz = 2 + Math.floor(random(`s${g}-${i}`) * 3);
      const op = n > 3 ? 0.55 : Math.max(0, 0.35 - vivo * 0.004);
      if (op <= 0) continue;
      dots.push(<div key={`${g}-${i}`} style={{ position: "absolute", left: x, top: y, width: sz, height: sz, background: random(`c${g}-${i}`) < 0.5 ? "#9fd86b" : "#b9b4a8", opacity: op }} />);
    }
  }
  return <>{dots}</>;
};

// lata de spray (desenhada em pixels) seguindo o bico
const Lata: React.FC<{ f: number }> = ({ f }) => {
  if (f < s(1.2) || f > T.fimPinta + 6) return null;
  const chacoalha = f < T.pinta ? Math.sin(f * 2.2) * 10 : 0;
  const [px, py] = f < T.pinta ? [-30, 55] : ponto(progresso(f));
  const x = LX + px * L + 30, y = LY + py * L + 26 + chacoalha;
  const op = interpolate(f, [s(1.2), s(1.4), T.fimPinta, T.fimPinta + 6], [0, 1, 1, 0], clamp);
  const P = 4; // tamanho do pixel da lata
  const px_ = (cx: number, cy: number, w: number, h: number, c: string) => <div style={{ position: "absolute", left: cx * P, top: cy * P, width: w * P, height: h * P, background: c }} />;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: op, transform: "rotate(-28deg)", transformOrigin: "0 0", filter: "drop-shadow(3px 3px 0 #000)" }}>
      {px_(0, 0, 2, 1, "#ddd")}
      {px_(-1, 1, 4, 2, "#222")}
      {px_(-2, 3, 6, 11, "#4a7f2a")}
      {px_(-2, 3, 1, 11, "#7fc94a")}
      {px_(3, 3, 1, 11, "#2a4a18")}
      {px_(-2, 7, 6, 3, "#e8e2cf")}
      {px_(-1, 8, 1, 1, "#d22")}
      {px_(1, 8, 1, 1, "#111")}
      {px_(-2, 14, 6, 1, "#1a1a1a")}
    </div>
  );
};

// Z: cai de cima na batida, com respingos vermelhos e escorridos que crescem
const ESCORRE = [[247, 372, 44], [272, 380, 30], [300, 352, 24], [393, 360, 52], [410, 340, 26]];
const Zeta: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.z - 3) return null;
  const k = interpolate(f, [T.z - 3, T.z], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const esc = 2.8 - 1.8 * k;
  const gotas: React.ReactNode[] = [];
  for (let i = 0; i < 46; i++) {
    const v = f - T.z;
    if (v < 0 || v > 16) break;
    const a = random(`za${i}`) * Math.PI * 2, sp = 8 + random(`zs${i}`) * 22;
    const x = LX + 320 * L + Math.cos(a) * sp * v, y = LY + 300 * L + Math.sin(a) * sp * v * 0.7 + 1.6 * v * v;
    const sz = 3 + Math.floor(random(`zz${i}`) * 5);
    gotas.push(<div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: sz, background: i % 3 ? "#d4141c" : "#8c0a10", opacity: 1 - v / 16 }} />);
  }
  return (
    <>
      <div style={{ position: "absolute", left: LX, top: LY, width: LW, height: LH, opacity: k, transform: `scale(${esc})`, transformOrigin: `${(320 / 640) * 100}% ${(300 / 401) * 100}%` }}>
        <Img src={staticFile("intro/logo-z.png")} style={{ width: "100%", height: "100%", imageRendering: "pixelated" }} />
        {ESCORRE.map(([x, y, max], i) => {
          const h = interpolate(f, [T.z + 2 + i * 3, T.z + 50 + i * 6], [0, max], { ...clamp, easing: Easing.out(Easing.quad) });
          return <div key={i} style={{ position: "absolute", left: x * L, top: y * L, width: 5, height: h, background: "#b80f17", borderBottom: "5px solid #e0222b" }} />;
        })}
      </div>
      {gotas}
    </>
  );
};

const Lema: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.lema) return null;
  const k = interpolate(f, [T.lema, T.lema + 4], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 548, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: "Pixelzone", fontSize: 50, letterSpacing: 2, color: "#ffd84a", background: "#0b0910", border: "4px solid #000", boxShadow: "6px 6px 0 #000, inset 0 0 0 2px #3a2f12", padding: "10px 22px 6px", transform: `rotate(-2deg) scale(${1.7 - 0.7 * k})`, opacity: k }}>
        O RIO CAIU. <span style={{ color: "#8be04e" }}>A QUEBRADA NÃO.</span>
      </div>
    </div>
  );
};

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / INTRO_FPS;
  // câmera: começa colada no poste e abre sobre a cidade
  const u = interpolate(f, [s(0.9), s(4.3)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const zoom = 2.5 - 1.42 * u + interpolate(f, [T.batida, s(9)], [0, 0.05], clamp);
  const foco = [POSTE[0] + (W / 2 - POSTE[0]) * u, POSTE[1] + (H / 2 - POSTE[1]) * u];
  const [tx, ty] = tremor(f);
  const luz = aceso(sec) ? 1 : 0.18;
  const brilho = f < s(1.2) ? luz * 0.6 : interpolate(f, [s(1.2), s(3)], [0.6, 0.72], clamp);
  const flash = (f >= T.batida ? interpolate(f, [T.batida, T.batida + 5], [0.7, 0], clamp) : 0) + (f >= T.z ? interpolate(f, [T.z, T.z + 4], [0.3, 0], clamp) : 0);
  const molhado = f < T.batida;
  const bate = (h: number, d: number) => (f >= h ? interpolate(f, [h, h + d], [1, 0], clamp) : 0);
  const pulso = Math.max(bate(T.b3, 8), bate(T.b4, 8), bate(T.batida, 12));
  const fim = interpolate(f, [s(8.1), s(9)], [0, 0.55], clamp);
  return (
    <AbsoluteFill style={{ background: "#05040a", overflow: "hidden" }}>
      <Fontes />
      <Audio src={staticFile("intro/intro.wav")} />
      <AbsoluteFill style={{ transform: `translate(${tx}px,${ty}px)` }}>
        {/* cidade */}
        <AbsoluteFill style={{ transform: `translate(${W / 2 - foco[0] * zoom}px,${H / 2 - foco[1] * zoom}px) scale(${zoom})`, transformOrigin: "0 0", filter: `brightness(${brilho})` }}>
          <Img src={staticFile("intro/noite.png")} style={{ width: W, height: 941 * K, imageRendering: "pixelated" }} />
          {/* luz do poste */}
          <div style={{ position: "absolute", left: POSTE[0] - 90, top: POSTE[1] - 60, width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,196,90,.55), rgba(255,160,60,0) 70%)", opacity: aceso(sec) ? 1 : 0 }} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 60% at 50% 45%, rgba(5,4,10,.15), rgba(5,4,10,.75))" }} />
        {/* logo pintado com o spray (máscara = traço do braço com borda áspera) */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id="aspero" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="3" />
              <feDisplacementMap in="SourceGraphic" scale="34" />
            </filter>
            <mask id="spray" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
              <g transform={`translate(${LX},${LY}) scale(${L})`} filter="url(#aspero)">
                <polyline points={PASSOS.map((p) => p.join(",")).join(" ")} fill="none" stroke="#fff" strokeWidth={112} strokeLinecap="round" strokeLinejoin="round"
                  pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - (f >= T.batida ? 1 : progresso(f))} />
              </g>
            </mask>
            <filter id="brilho" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="6" dy="6" stdDeviation="0" floodColor="#000" floodOpacity={0.85} /><feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#9dff5a" floodOpacity={0.7 * pulso} /></filter>
          </defs>
          <g mask="url(#spray)" filter="url(#brilho)">
            <image href={staticFile("intro/logo-base.png")} x={LX} y={LY} width={LW} height={LH} style={{ imageRendering: "pixelated", opacity: molhado ? 0.88 : 1 }} />
          </g>
        </svg>
        <Nevoa f={f} />
        <Lata f={f} />
        <Zeta f={f} />
        <Lema f={f} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff8e0", opacity: flash, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "#05040a", opacity: fim }} />
      <AbsoluteFill style={{ opacity: 0.14, background: "repeating-linear-gradient(0deg,#000 0 1px,transparent 1px 3px)" }} />
    </AbsoluteFill>
  );
};
