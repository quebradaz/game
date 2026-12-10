# Som da intro (v29.16): trecho da trilha das partidas (audio/trilha.mp3, 136,5 s a 145,5 s: a virada da batida cai
# em 4,4 s) + efeitos sintetizados aqui (nada baixado): zumbido do poste, chiado do spray, pancada do Z.
# Uso: python3 tools/remotion/intro/som.py  -> tools/remotion/public/intro/intro.wav
import subprocess, numpy as np, wave, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
OUT = os.path.join(HERE, '../public/intro/intro.wav')
SR, DUR, INI = 44100, 9.0, 136.5
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(INI), '-t', str(DUR), '-i', os.path.join(ROOT, 'audio/trilha.mp3'),
                      '-ac', '2', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
mus = np.frombuffer(raw, np.int16).reshape(-1, 2).astype(np.float32) / 32768
n = int(SR * DUR); mus = np.pad(mus, ((0, max(0, n - len(mus))), (0, 0)))[:n]
t = np.arange(n) / SR
env = np.clip(t / 1.2, 0, 1) ** 2 * 0.55 + 0.45 * np.clip((t - 3.6) / 0.8, 0, 1)  # começa baixo, cresce até a virada
env *= np.clip((DUR - t) / 1.1, 0, 1)
mix = mus * env[:, None] * 0.95
rng = np.random.default_rng(7)
def bp(x, lo, hi):  # passa-faixa simples por FFT
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
# zumbido do poste piscando (0-1,5 s): 120 Hz com harmônicos, liga/desliga nas piscadas
buzz = sum(np.sin(2 * np.pi * 120 * k * t) / k for k in (1, 2, 3, 5)) * 0.05
gate = np.zeros(n)
for a, b in [(0.15, 0.35), (0.5, 0.58), (0.7, 1.05), (1.2, 1.6)]: gate[int(a * SR):int(b * SR)] = 1
gate = np.convolve(gate, np.ones(200) / 200, 'same')
clicks = np.zeros(n)
for a in [0.15, 0.5, 0.7, 1.2]: clicks[int(a * SR):int(a * SR) + 300] = rng.normal(0, .25, 300) * np.linspace(1, 0, 300)
mix += ((buzz * gate) + clicks)[:, None]
# spray: rajadas de chiado de 1,6 s a 4,25 s, no ritmo do braço
hiss = bp(rng.normal(0, 1, n), 2500, 11000)
hiss /= np.abs(hiss).max()
sp = np.zeros(n)
for a, b in [(1.6, 2.15), (2.25, 2.8), (2.9, 3.5), (3.6, 4.25)]:
    i, j = int(a * SR), int(b * SR); m = j - i
    sp[i:j] = np.minimum(1, np.linspace(0, 8, m)) * np.minimum(1, np.linspace(6, 0, m)) * (0.8 + 0.2 * np.sin(np.linspace(0, 40, m)))
# chocalho da lata antes de pintar
for a in [1.25, 1.36, 1.47]:
    i = int(a * SR); k = rng.normal(0, 1, 1800) * np.exp(-np.linspace(0, 9, 1800)); mix[i:i + 1800] += (bp(np.pad(k, (0, 0)), 1500, 6000) * 0.35)[:, None]
mix += (hiss * sp * 0.16)[:, None]
# pancada do Z (4,8 s): grave que cai + estalo
i = int(4.8 * SR); m = int(0.5 * SR); tt = np.arange(m) / SR
thump = np.sin(2 * np.pi * (90 * tt - 60 * tt ** 2)) * np.exp(-tt * 9) * 0.55 + bp(rng.normal(0, 1, m), 200, 4000) * np.exp(-tt * 30) * 0.25
mix[i:i + m] += thump[:, None]
# carimbo do lema (6,4 s)
i = int(6.4 * SR); m = int(0.25 * SR); tt = np.arange(m) / SR
mix[i:i + m] += (np.sin(2 * np.pi * 140 * tt) * np.exp(-tt * 25) * 0.4 + bp(rng.normal(0, 1, m), 300, 3000) * np.exp(-tt * 40) * 0.3)[:, None]
mix = np.tanh(mix * 1.1) * 0.9
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', OUT)
