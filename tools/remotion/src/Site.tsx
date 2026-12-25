import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Chuva, Profundidade } from "./Profundidade";

/**
 * Vídeos da página do jogo (site/):
 *   AberturaSite / AberturaSiteVertical  cutscene de entrada
 *   FundoSite / FundoSiteVertical        fundo do topo, em laço
 *   FaixaRepo                            faixa animada do README
 * Os sons da abertura estão em render-site.mjs e seguem os tempos de T.
 */
export const SITE_FPS = 30;
const s = (n: number) => Math.round(n * SITE_FPS);
/** Tempos da abertura, em segundos. render-site.mjs usa os mesmos números para o som. */
export const T = { apaga: 3.1, beco: 4.9, raio1: 5.2, raio2: 6.5, raio3: 7.55, caderno: 8.0, vela: 12.7, falta: 13.7, logo: 14.6, fim: 17.6 };
export const ABERTURA_DUR = s(T.fim);
export const FUNDO_DUR = s(8);
export const FAIXA_DUR = s(4);

const LETRA = "'Jost Site', sans-serif";
const CREME = "#f4ead8";
const Fonte: React.FC = () => <style>{`@font-face{font-family:'Jost Site';src:url(${staticFile("site/jost.woff2")}) format('woff2');font-weight:100 900}`}</style>;
const li = (f: number, de: number[], para: number[]) => interpolate(f, de.map(s), para, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
/** Clarão de raio: estala, some, volta mais fraco e apaga. */
const clarao = (t: number) => (t < 0 ? 0 : t < 0.07 ? 1 : t < 0.12 ? 0.18 : t < 0.2 ? 0.85 : Math.max(0, 0.7 * (1 - (t - 0.2) / 0.5)));

const Frase: React.FC<{ de: number; ate: number; children: React.ReactNode; centro?: boolean; tam?: number }> = ({ de, ate, children, centro, tam = 1 }) => {
  const f = useCurrentFrame(); const { width: w, height: h } = useVideoConfig(); const pe = h > w;
  if (f < s(de) || f > s(ate)) return null;
  const o = Math.min(li(f, [de, de + 0.35], [0, 1]), li(f, [ate - 0.25, ate], [1, 0]));
  return (
    <AbsoluteFill style={{ justifyContent: centro ? "center" : "flex-end", alignItems: "center", padding: pe ? "0 48px" : "0 90px", paddingBottom: centro ? undefined : pe ? 250 : 74 }}>
      <div style={{ fontFamily: LETRA, fontWeight: 500, fontSize: (pe ? 58 : 50) * tam, lineHeight: 1.14, letterSpacing: "-.01em", color: CREME, textAlign: "center", textWrap: "balance", opacity: o, textShadow: "0 2px 18px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.9)" }}>{children}</div>
    </AbsoluteFill>
  );
};
const Escurece: React.FC<{ base?: number; pe?: boolean }> = ({ base = 0.75, pe }) => (
  <AbsoluteFill style={{ background: `linear-gradient(to top, rgba(6,5,12,${base}) ${pe ? 26 : 0}%, rgba(6,5,12,0) ${pe ? 58 : 45}%), radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(4,3,9,.62) 100%)` }} />
);

const Abertura: React.FC = () => {
  const f = useCurrentFrame(); const { width: w, height: h } = useVideoConfig(); const pe = h > w; const t = f / SITE_FPS;
  // Cena 1: a festa. A luz falha duas vezes e morre.
  const falha = t < 2.35 ? 1 : t < 2.42 ? 0.35 : t < 2.62 ? 0.95 : t < 2.72 ? 0.2 : t < T.apaga ? 0.85 : Math.max(0, 0.16 - (t - T.apaga) * 0.3);
  // Cena 2: o beco só existe quando o raio cai, e a cada raio está mais perto.
  const raios = [T.raio1, T.raio2, T.raio3], n = raios.filter((r) => t >= r).length;
  const r = n ? clarao(t - raios[n - 1]) : 0;
  const pulsa = 1 + 0.035 * Math.sin(t * 17) + 0.025 * Math.sin(t * 29 + 1);
  const acesa = t < T.vela ? pulsa : Math.max(0.02, 0.3 - (t - T.vela) * 1.4);
  const batida = t - T.logo;
  return (
    <AbsoluteFill style={{ background: "#050409" }}>
      <Fonte />
      {t < T.beco && (
        <>
          <Profundidade nome="z3_adega_festa" foco={[pe ? 0.4 : 0.5, 0.52]} zoom={1.1 + t * 0.03} camera={[-0.02 + t * 0.011, 0]} luz={falha * li(f, [0, 0.7], [0, 1])} fogo={t > T.apaga ? Math.max(0, 0.35 - (t - T.apaga) * 0.6) : 0} />
          <Escurece pe={pe} />
        </>
      )}
      <Frase de={0.55} ate={T.apaga}>Domingo. Festa de despedida da minha mãe.</Frase>
      <Frase de={T.apaga + 0.35} ate={T.beco + 0.05} centro tam={1.12}>Isso não é queda de luz.</Frase>
      {t >= T.beco && t < T.caderno && (
        <>
          <Profundidade nome="p02_beco" foco={[0.475, n < 2 ? 0.45 : n < 3 ? 0.4 : 0.33]} zoom={(n < 2 ? 1.06 : n < 3 ? 1.75 : 3.1) + (t - T.beco) * 0.02} camera={[0.012 * Math.sin(t), 0]} luz={0.035 + r * 0.25} raio={r} />
          <Chuva ciclo={120} gotas={150} forca={0.35 + r * 1.3} />
          <Escurece base={0.4} />
        </>
      )}
      {t >= T.caderno && t < T.logo && (
        <>
          <Profundidade nome="p03_caderno" foco={[pe ? 0.56 + (t - T.caderno) * 0.012 : 0.5, 0.52]} zoom={1.08 + (t - T.caderno) * 0.045} camera={[0.02 - (t - T.caderno) * 0.008, 0.004]} luz={acesa * li(f, [T.caderno, T.caderno + 0.4], [0.2, 0.92])} />
          <Escurece base={0.88} pe={pe} />
        </>
      )}
      <Frase de={T.caderno + 0.25} ate={T.caderno + 2.55}>Na Laje, sobraram trinta e sete.</Frase>
      <Frase de={T.caderno + 2.6} ate={T.vela}>A gente conta toda noite.</Frase>
      <Frase de={T.vela + 0.15} ate={T.falta} centro tam={1.12}>Trinta e seis.</Frase>
      <Frase de={T.falta + 0.02} ate={T.logo} centro tam={1.5}>Falta um.</Frase>
      {batida >= 0 && (
        <>
          <Morro t={batida} raio={clarao(batida)} />
          <Chuva ciclo={FUNDO_DUR} gotas={pe ? 110 : 150} />
          <Escurece base={0.7} />
          <Logo t={batida} />
        </>
      )}
      <AbsoluteFill style={{ background: "#dfe9f5", opacity: batida >= 0 && batida < 0.1 ? 0.5 : 0 }} />
    </AbsoluteFill>
  );
};

const Logo: React.FC<{ t: number }> = ({ t }) => {
  const { width: w, height: h } = useVideoConfig(); const pe = h > w;
  const e = interpolate(t, [0, 0.28], [1.35, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.exp) }) * (1 + t * 0.008);
  const treme = t < 0.45 ? Math.sin(t * 90) * 7 * (1 - t / 0.45) : 0;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: pe ? 120 : 30 }}>
      <Img src={staticFile("site/logo.png")} style={{ width: pe ? "88%" : "50%", imageRendering: "pixelated", transform: `translate(${treme}px,${-treme * 0.6}px) scale(${e})`, filter: "drop-shadow(0 10px 26px rgba(0,0,0,.75))" }} />
    </AbsoluteFill>
  );
};

/** O morro com a lua vermelha. Com t = 0 é o primeiro quadro do fundo em laço, para a abertura emendar no site. */
const Morro: React.FC<{ t: number; raio?: number }> = ({ t, raio = 0 }) => {
  const { width: w, height: h } = useVideoConfig(); const pe = h > w; const a = (t / 8) * Math.PI * 2;
  return <Profundidade nome="p01_morro" foco={[pe ? 0.7 : 0.5, 0.5]} zoom={1.09} camera={[0.022 * Math.sin(a), 0.006 * (1 - Math.cos(a))]} luz={0.95 + 0.03 * Math.sin(a * 3)} raio={raio} fogo={0.5 + 0.18 * Math.sin(a * 7) + 0.12 * Math.sin(a * 11)} />;
};

const Fundo: React.FC = () => {
  const f = useCurrentFrame(); const { width: w, height: h } = useVideoConfig(); const t = f / SITE_FPS;
  return (
    <AbsoluteFill style={{ background: "#050409" }}>
      <Morro t={t} raio={0.42 * clarao(t - 5.1)} />
      <Chuva ciclo={FUNDO_DUR} gotas={h > w ? 110 : 150} />
    </AbsoluteFill>
  );
};

const Faixa: React.FC = () => {
  const f = useCurrentFrame(); const a = (f / FAIXA_DUR) * Math.PI * 2;
  return (
    <AbsoluteFill style={{ background: "#050409" }}>
      <Profundidade nome="p01_morro" foco={[0.5, 0.3]} zoom={1.05} camera={[0.018 * Math.sin(a), 0]} luz={0.86} fogo={0.5 + 0.25 * Math.sin(a * 5)} raio={0.5 * clarao(f / SITE_FPS - 2.4)} />
      <Chuva ciclo={FAIXA_DUR} gotas={70} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(5,4,9,.45) 0%, rgba(5,4,9,.1) 60%, rgba(5,4,9,.7) 100%)" }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <Img src={staticFile("site/logo.png")} style={{ height: "88%", imageRendering: "pixelated", filter: "drop-shadow(0 6px 18px rgba(0,0,0,.8))" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export { Abertura, Fundo, Faixa };
