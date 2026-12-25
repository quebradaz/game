import React, { useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Ilustração do jogo com volume: a imagem e o mapa de profundidade (`<nome>_z.webp`, claro = perto)
 * entram num shader que desloca cada ponto conforme a distância. Serve às cenas do site.
 */
export type Luz = {
  /** luz da cena, 1 = como foi pintada */
  luz: number;
  /** clarão frio de relâmpago, 0 a 1 */
  raio?: number;
  /** quanto só as partes claras (lâmpada, vela, janela) ficam acesas, 0 a 1 */
  fogo?: number;
};
type Props = Luz & {
  nome: string;
  /** centro do enquadramento na imagem, 0 a 1 */
  foco: [number, number];
  zoom: number;
  /** deslocamento da câmera, em fração da imagem; perto anda mais que longe */
  camera: [number, number];
};

const VS = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;varying vec2 v;uniform sampler2D img,prof;uniform vec2 foco,cam,esc;uniform float luz,raio,fogo;
void main(){
  vec2 b=foco+(vec2(v.x,1.-v.y)-.5)*esc;
  vec2 u=b;
  for(int i=0;i<6;i++){float d=texture2D(prof,clamp(u,.002,.998)).r;u=b-cam*(d-.35);}
  u=clamp(u,.002,.998);
  vec3 c=texture2D(img,u).rgb;float d=texture2D(prof,u).r;
  float l=dot(c,vec3(.3,.59,.11));
  float brasa=smoothstep(.42,.85,c.r)*smoothstep(.05,.35,c.r-c.b);
  vec3 o=c*luz;
  o=mix(o,c*1.08,brasa*fogo);
  vec3 frio=vec3(l*.78,l*1.,l*1.2)*1.7;
  o=mix(o,mix(c*1.35,frio,.88),raio*(1.-.35*d));
  gl_FragColor=vec4(o,1.);
}`;

const carrega = (src: string) => new Promise<HTMLImageElement>((ok, ruim) => {
  const i = new Image(); i.onload = () => ok(i); i.onerror = () => ruim(new Error("não abriu " + src)); i.src = src;
});

export const Profundidade: React.FC<Props> = ({ nome, foco, zoom, camera, luz, raio = 0, fogo = 0 }) => {
  const { width, height } = useVideoConfig();
  const quadro = useCurrentFrame();
  const tela = useRef<HTMLCanvasElement>(null);
  const gl = useRef<{ g: WebGLRenderingContext; u: Record<string, WebGLUniformLocation | null>; prop: number } | null>(null);
  const [pronto, setPronto] = useState(false);
  const [espera] = useState(() => delayRender("imagem " + nome));

  useLayoutEffect(() => {
    let vivo = true;
    Promise.all([carrega(staticFile(`site/${nome}.webp`)), carrega(staticFile(`site/${nome}_z.webp`))]).then(([a, z]) => {
      if (!vivo || !tela.current) return;
      const g = tela.current.getContext("webgl", { preserveDrawingBuffer: true, antialias: false })!;
      const pr = g.createProgram()!;
      for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) {
        const sh = g.createShader(t)!; g.shaderSource(sh, s); g.compileShader(sh);
        if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(sh) || "shader");
        g.attachShader(pr, sh);
      }
      g.linkProgram(pr); g.useProgram(pr);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const p = g.getAttribLocation(pr, "p"); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
      [a, z].forEach((im, n) => {
        g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, g.createTexture());
        g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im);
        for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
      });
      const u: Record<string, WebGLUniformLocation | null> = {};
      for (const n of ["img", "prof", "foco", "cam", "esc", "luz", "raio", "fogo"]) u[n] = g.getUniformLocation(pr, n);
      g.uniform1i(u.img, 0); g.uniform1i(u.prof, 1);
      gl.current = { g, u, prop: a.width / a.height };
      setPronto(true);
    });
    return () => { vivo = false; };
  }, [nome]);

  useLayoutEffect(() => {
    if (!pronto || !gl.current) return;
    const { g, u, prop } = gl.current, tp = width / height;
    const esc: [number, number] = tp > prop ? [1 / zoom, prop / tp / zoom] : [tp / prop / zoom, 1 / zoom];
    const lim = (f: number, e: number) => Math.min(1 - e / 2, Math.max(e / 2, f));
    g.viewport(0, 0, width, height);
    g.uniform2f(u.foco, lim(foco[0], esc[0]), lim(foco[1], esc[1])); g.uniform2f(u.cam, ...camera); g.uniform2f(u.esc, ...esc);
    g.uniform1f(u.luz, luz); g.uniform1f(u.raio, raio); g.uniform1f(u.fogo, fogo);
    g.drawArrays(g.TRIANGLES, 0, 3); g.finish();
    continueRender(espera);
  }, [pronto, quadro, width, height, foco, zoom, camera, luz, raio, fogo, espera]);

  return <canvas ref={tela} width={width} height={height} style={{ position: "absolute", inset: 0 }} />;
};

/** Chuva que fecha o ciclo: cada gota cai um número inteiro de vezes em `ciclo` quadros. */
export const Chuva: React.FC<{ ciclo: number; gotas: number; forca?: number; semente?: number }> = ({ ciclo, gotas, forca = 1, semente = 7 }) => {
  const { width: w, height: h } = useVideoConfig();
  const f = useCurrentFrame();
  const tela = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = tela.current!.getContext("2d")!;
    c.clearRect(0, 0, w, h);
    let s = semente; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    c.lineCap = "round";
    for (let i = 0; i < gotas; i++) {
      const perto = r(), x0 = r() * 1.2 - 0.1, y0 = r(), voltas = Math.round((ciclo / 30) * (1.3 + perto * 1.5));
      const y = ((y0 + (f / ciclo) * voltas) % 1) * 1.3 - 0.15, cp = h * (0.035 + perto * 0.07);
      c.strokeStyle = `rgba(214,226,238,${(0.1 + perto * 0.2) * forca})`; c.lineWidth = Math.max(1, (h / 720) * (0.7 + perto * 1.1));
      const x = x0 * w - y * h * 0.1;
      c.beginPath(); c.moveTo(x, y * h); c.lineTo(x - cp * 0.1, y * h + cp); c.stroke();
    }
  }, [f, w, h, ciclo, gotas, forca, semente]);
  return <canvas ref={tela} width={w} height={h} style={{ position: "absolute", inset: 0 }} />;
};
