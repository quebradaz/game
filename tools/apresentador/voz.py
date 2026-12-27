"""Voz provisória do Macete (Kokoro, licença Apache 2.0). Quem gravar a voz de verdade põe "audio": "arquivo.wav" na fala do roteiro e isto não é usado.
Precisa de `pip install kokoro-onnx soundfile` e, na pasta KOKORO, de kokoro-v1.0.onnx e voices-v1.0.bin
(https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0)."""
import os, numpy as np
_k=None
def fala(texto,vel=1.08):
    global _k
    if _k is None:
        from kokoro_onnx import Kokoro
        d=os.environ.get('KOKORO','.'); _k=Kokoro(d+'/kokoro-v1.0.onnx',d+'/voices-v1.0.bin')
    a,sr=_k.create(texto,voice='pm_alex',speed=vel,lang='pt-br'); return np.asarray(a,np.float32),sr
