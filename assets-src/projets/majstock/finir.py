# PNG de Blender -> WebP : enlève le voile d'ombre uniforme, adoucit le bord du cadre. python finir.py <png>… <dossier>
import sys, os, numpy as np
from PIL import Image
for f in sys.argv[1:-1]:
    im = np.asarray(Image.open(f).convert('RGBA')).astype(float); a = im[..., 3] / 255; h, w = a.shape
    nom = os.path.basename(f)[:-4]; bande = nom in ('tapis', 'rouleaux')
    a = np.clip((a - .1) / .9, 0, 1) if not nom.endswith('devant') and nom != 'portique' else a
    m = h * .07; y = np.minimum(np.arange(h), h - 1 - np.arange(h)) / m; x = np.minimum(np.arange(w), w - 1 - np.arange(w)) / m
    bord = np.clip(y, 0, 1)[:, None] * (1 if bande else np.clip(x, 0, 1)[None]); a = np.where(a < .97, a * bord, a)
    im[..., 3] = a * 255
    Image.fromarray(im.round().astype('uint8')).save(f'{sys.argv[-1]}/{nom}.webp', quality=74, alpha_quality=80, method=6)
    print(nom, w, h, os.path.getsize(f'{sys.argv[-1]}/{nom}.webp') // 1024, 'ko')
