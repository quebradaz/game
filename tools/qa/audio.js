// QA do som v30.18: cena cheia (18+ zumbis, metralhadora sem parar, explosões) sem acumular nada no som e sem estourar a saída.
// Uso: node tools/qa/audio.js [index.html] [segundos=20]   (roda celular e PC ao mesmo tempo)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const HTML = path.resolve(process.argv[2] || 'index.html'), ROOT = path.dirname(HTML), SEG = +process.argv[3] || 20;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const IPHONE = { viewport: { width: 808, height: 365 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' };
let bad = 0;
/** conta tudo que passa pelo som: peças ligadas, ordens de volume, aparelhos de som e o pico do que sai */
function espia() {
  localStorage.setItem('qz_save', JSON.stringify({ created: 1, eu: 1, matches: 5, level: 30, tut: 1, tutDone: 1, coins: 900, best: {}, won: { adega: 1, lava: 1, quadra: 1, laje: 1, cristo: 1, copa: 1, lapa: 1 } }));
  if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject(Error('teste'));
  for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'clear', 'generateMipmap']) WebGL2RenderingContext.prototype[k] = () => {};
  const Q = window.__q = { ordens: 0, ctx: 0, eco: 0, presas: new Set(), saida: [], an: [], fontes: 0 };
  const AC = window.AudioContext; window.AudioContext = class extends AC { constructor(...a) { super(...a); Q.ctx++; } };
  const B = BaseAudioContext.prototype, cv = B.createConvolver; B.createConvolver = function () { if (this instanceof AC) Q.eco++; return cv.apply(this, arguments); };
  for (const n of ['setTargetAtTime', 'setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime']) { const f = AudioParam.prototype[n]; AudioParam.prototype[n] = function () { Q.ordens++; return f.apply(this, arguments); }; }
  const con = AudioNode.prototype.connect, des = AudioNode.prototype.disconnect;
  AudioNode.prototype.connect = function (d, ...a) {
    if (this.context instanceof AC) { Q.presas.add(this); if (d instanceof AudioDestinationNode) { const n = this.context.createAnalyser(); n.fftSize = 2048; con.call(this, n); Q.an.push(n); } }
    return con.call(this, d, ...a);
  };
  AudioNode.prototype.disconnect = function () { Q.presas.delete(this); return des.apply(this, arguments); };
  setInterval(() => { const d = new Float32Array(2048), t = new Float32Array(2048); for (const n of Q.an) { n.getFloatTimeDomainData(d); for (let i = 0; i < 2048; i++) t[i] += d[i]; } let m = 0; for (const v of t) m = Math.max(m, Math.abs(v)); if (m) Q.saida.push(m); }, 40);
}
async function roda(b, nome, opt) {
  const L = [], ok = (c, m) => { L.push((c ? 'ok     ' : 'FALHOU ') + nome + ': ' + m); if (!c) bad++; };
  const x = await b.newContext(opt); await x.addInitScript(espia);
  await x.route('**/*', async (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'localhost') return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }); const f = u.pathname === '/' ? HTML : path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' }); if (/audio\/onda/.test(f)) await new Promise((k) => setTimeout(k, 4000)); /* internet lenta: a trilha é pausada antes de carregar */ r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }); });
  const p = await x.newPage(), erros = []; p.setDefaultTimeout(60000); p.on('pageerror', (e) => erros.push(e.message));
  await p.goto('http://localhost/'); await p.waitForFunction(() => window.PONTE && PONTE.pronto);
  await p.evaluate(() => {
    SAVE.save = SAVE.push = () => {}; NET.startRun = () => {}; SFX.init(); SFX.resume(); SFX.musUnlock(); HIST.escolhe('inf'); S.mi = 0; startGame();
    window.__arma = 'm249'; const u = update;
    update = function (dt) { const P = S.player; if (P && window.__arma) { P.hp = P.max || P.maxHp || 100; if (!P.ws[0] || P.ws[0].id !== __arma) giveWeapon(__arma, 'blue', 0); P.cur = 0; P.ws[0].mag = 50; P.ws[0].res = 99; S.input.fire = true; S.input.move = Math.sin(S.t / 2) > 0 ? 1 : -1; } return u(dt); };
  });
  for (let i = 0; i < 10; i++) { await p.waitForTimeout(400); await p.evaluate(() => { if (CINE.on) CINE.pula(); }); }
  await p.evaluate(() => { S.round = 14; S.zs.forEach((z) => z.hp = 0); }); await p.waitForTimeout(5000);
  const luta = async (seg) => { for (let i = 0; i < seg; i++) { await p.waitForTimeout(1000); await p.evaluate(() => { const P = S.player; while (S.zs.filter((z) => z.state !== 'dead').length < 18) spawnZombie({ x: P.x + (Math.random() < 0.5 ? -1 : 1) * (80 + Math.random() * 260), y: G0 }, 'in', pick(['ze', 'ze2', 'torcedor', 'vovo', 'cao'])).emerge = 0; if (Math.random() < 0.2) explode(P.x + 200, P.y, 120, 50); }); } };
  const zera = () => p.evaluate(() => { __q.ordens = 0; __q.saida = []; return __q.presas.size; });
  const p0 = await zera(); await luta(SEG);
  const toca = await p.waitForFunction(() => { const s = SFX.musState, l = s[s.want]; return /^trilha/.test(s.want) && l && !l.paused && l.lvl > 0; }, null, { timeout: 4000 }).then(() => 1, () => 0); // a troca de trilha leva um instante
  const r = await p.evaluate(() => ({ ordens: __q.ordens, presas: __q.presas.size, pico: Math.max(...__q.saida), n: __q.saida.length, estouro: __q.saida.filter((v) => v >= 1).length, eco: __q.eco, mus: SFX.musState.want, lvl: SFX.musState[SFX.musState.want], ativos: SFX.ativos, modo: S.mode, zs: S.zs.length }));
  ok(r.modo === 'play' && r.zs >= 10 && r.n > 100, 'cena cheia rodando (' + r.zs + ' zumbis)');
  ok(r.ordens / SEG < 40, 'ordens de volume por segundo: ' + (r.ordens / SEG).toFixed(1));
  ok(r.presas - p0 < 90, 'peças de som ligadas não acumulam: ' + p0 + ' antes, ' + r.presas + ' depois de ' + SEG + ' s');
  ok(!r.estouro, 'saída não estoura: pico ' + r.pico.toFixed(2) + ', acima do limite em ' + r.estouro + ' de ' + r.n);
  ok(nome === 'PC' ? r.eco === 2 : r.eco === 0, 'eco ' + (nome === 'PC' ? 'completo' : 'leve') + ' (' + r.eco + ' gravados)');
  ok(toca, 'música tocando: ' + r.mus + ' ' + JSON.stringify(r.lvl));
  // a metralhadora do cano giratório usa o som do jogo, não outro aparelho
  await p.evaluate(() => { __arma = 'deus'; }); await luta(6);
  const d = await p.evaluate(() => ({ ctx: __q.ctx, id: S.player.ws[0] && S.player.ws[0].id })); ok(d.ctx === 1, 'um aparelho de som só, com ' + d.id);
  // parou de atirar: volta quase tudo ao silêncio
  await p.evaluate(() => { __arma = ''; S.input.fire = false; S.input.move = 0; S.zs.length = 0; S.toSpawn = 0; }); await p.waitForTimeout(6000);
  const f = await p.evaluate(() => ({ a: SFX.ativos, pr: __q.presas.size })); ok(f.a <= 8, 'sons ainda tocando depois da luta: ' + f.a + ' (' + f.pr + ' peças ligadas)');
  // música do menu volta e a da partida desliga
  await p.evaluate(() => toMenu()); await p.waitForTimeout(5000);
  const m = await p.evaluate(() => { const s = SFX.musState; return { w: s.want, amb: s.amb, soltas: Object.keys(s).filter((k) => k.indexOf('trilha') === 0 && s[k] && !s[k].paused).length }; }); ok(m.w === 'amb' && m.amb.lvl > 0 && !m.soltas, 'no menu toca só a música do menu');
  ok(!erros.length, 'sem erro de página ' + erros.slice(0, 2).join(' | ')); await x.close(); console.log(L.join('\n'));
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  await Promise.all([roda(b, 'celular', IPHONE), roda(b, 'PC', { viewport: { width: 1366, height: 768 } })]);
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'TUDO CERTO'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
