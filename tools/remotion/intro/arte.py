# Arte da intro (v29.16), tirada do próprio index.html (nada gerado nem baixado):
#   céu noturno (ART.noite), logo inteiro, logo sem o Z (logo-base) e só o Z com o contorno (logo-z), fontes do jogo.
# Uso: python3 -I tools/remotion/intro/arte.py  -> tools/remotion/public/intro/
import re, base64, io, os
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
OUT = os.path.join(HERE, '../public/intro'); os.makedirs(OUT, exist_ok=True)
html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
art = {m[0]: base64.b64decode(m[1]) for m in re.findall(r'"(noite|logo)": *"data:image/\w+;base64,([^"]+)"', html)}
Image.open(io.BytesIO(art['noite'])).convert('RGB').save(os.path.join(OUT, 'noite.png'))
im = Image.open(io.BytesIO(art['logo'])).convert('RGBA'); im.save(os.path.join(OUT, 'logo.png'))
A = np.array(im).astype(int)
red = (A[..., 3] > 0) & (A[..., 0] > 110) & (A[..., 1] < 90) & (A[..., 2] < 90) & (A[..., 0] > A[..., 1] * 1.8)
perto = np.array(Image.fromarray((red * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7))) > 0
pega = perto & ((A[..., :3].sum(-1) < 200) | red)  # o vermelho e o contorno escuro em volta dele
Z = A.copy(); Z[~pega, 3] = 0; B = A.copy(); B[pega, 3] = 0
Image.fromarray(Z.astype('uint8')).save(os.path.join(OUT, 'logo-z.png'))
Image.fromarray(B.astype('uint8')).save(os.path.join(OUT, 'logo-base.png'))
for nome, b64 in re.findall(r"@font-face\{[^}]*?font-family:\s*'(Yoster|Pixelzone)'[^}]*?url\(\"?data:[^;]+;base64,([A-Za-z0-9+/=]+)", html):
    open(os.path.join(OUT, nome + '.ttf'), 'wb').write(base64.b64decode(b64))
print('ok', sorted(os.listdir(OUT)))
