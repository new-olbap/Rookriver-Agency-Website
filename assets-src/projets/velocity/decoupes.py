"""Découpes 2D de la voiture à partir des captures de la scène (laque blanche et laque noire, sans sol).
Usage : python decoupes.py <dossier des captures> <public/img/projets/velocity>. La tôle peinte est ce qui change entre les deux captures."""
import sys, math, numpy as np
from PIL import Image
S, D = sys.argv[1:3]
lire = lambda n: np.asarray(Image.open(f'{S}/{n}.png').convert('RGBA')).astype(float)
def tole(w, b):
    d = (w[..., :3] - b[..., :3]).mean(-1) / np.maximum(w[..., :3].mean(-1), 8); m = np.clip((d - .10) / .22, 0, 1) * w[..., 3]
    return Image.fromarray(np.dstack([np.zeros((*m.shape, 3)), m]).astype('uint8'), 'RGBA')
def sauver(im, n, boite, taille, q): im.crop(boite).resize(taille, Image.LANCZOS).save(f'{D}/{n}.webp', quality=q, alpha_quality=88, method=6)
k = 272 / (40 * math.tan(math.radians(3.7 / 2)))              # pixels par mètre, voir la caméra de capture
x0, x1 = 850 - 3.6 * k, 850 + 3.8 * k; W = x1 - x0; H = W * 330 / 1600; w, b = lire('profil-blanc'), lire('profil-noir'); bas = np.nonzero(w[..., 3].max(1) > 40)[0].max() + 4
P = tuple(round(v) for v in (x0, bas - H, x1, bas)); image = lambda a: Image.fromarray(a.astype('uint8'), 'RGBA'); print('profil', P, 'k', k, 'haut', np.nonzero(w[..., 3].max(1) > 40)[0].min())
sauver(image(w), 'profil', P, (1600, 330), 84); sauver(tole(w, b), 'profil-tole', P, (1600, 330), 50); sauver(image(lire('nuit')), 'nuit', P, (1600, 330), 84)
ys = 272 + (.62 - .345) * k; xr = 850 + (1.62 + .3) * k * 40 / (40 - .9); r = .243 * k * 40 / (40 - .9); print('roue', xr, ys, r, 'en %', (xr - x0) / (7 * k) * 100, (ys - P[1]) / H * 100, 2 * r / (7 * k) * 100)
sauver(image(w), 'roue', tuple(round(v) for v in (xr - r, ys - r, xr + r, ys + r)), (200, 200), 82)
w, b = lire('debout-blanc'), lire('debout-noir'); x, y, X, Y = Image.fromarray((w[..., 3] > 40)).getbbox(); cx, cy, e = (x + X) / 2, (y + Y) / 2, max((X - x) / 3, (Y - y) / 2) * .52; B = tuple(round(v) for v in (cx - 3 * e, cy - 2 * e, cx + 3 * e, cy + 2 * e)); print('debout', (x, y, X, Y), B)
sauver(image(w), 'debout', B, (1080, 720), 84); sauver(tole(w, b), 'debout-tole', B, (1080, 720), 50)
