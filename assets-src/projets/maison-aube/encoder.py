"""EXR en lumière réelle (dossier TRAVAIL) -> PNG 8 bits (racine 2,2, divisé par l'échelle qu'attend nuanceur.ts), dans TRAVAIL/png. Ne refait que ce qui manque."""
import bpy, glob, numpy as np, os
from PIL import Image, ImageFilter
T = os.environ['TRAVAIL']; D = os.path.join(T, 'png'); os.makedirs(D, exist_ok=True)
ECHELLES = {'ciel_est': ('est', 1.8), 'ciel_ouest': ('ouest', 1.8), 'lampe': ('lampe', 1.5), 'bougie': ('bougie', .05)}
def lire(f):
    im = bpy.data.images.load(f); w, h = im.size; a = np.empty(w * h * im.channels, 'f'); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h, w, -1)[::-1]
def ecrire(a, nom): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).save(os.path.join(D, nom + '.png'))
fait = lambda n: os.path.exists(os.path.join(D, n + '.png'))
for c, k, L, l, zn in (('l', 'large', 1400, 1200, 1.70), ('h', 'haut', 800, 660, 2.03)):
    for passe, (nom, e) in ECHELLES.items():
        f = f'{T}/{k}_{passe}_{L}.exr'
        if os.path.exists(f) and not fait(f'{c}-{nom}'): ecrire(np.clip(lire(f)[..., :3] / e, 0, 1) ** (1 / 2.2), f'{c}-{nom}')
    for f in sorted(glob.glob(f'{T}/{k}_s*_{l}.exr')):
        n = f'{c}-s{os.path.basename(f).split("_")[1][1:]}'
        if not fait(n): ecrire(np.clip(lire(f)[..., :3] / .75, 0, 1) ** (1 / 2.2), n)
    z = glob.glob(f'{T}/{k}_*profondeur*.exr'); a = f'{T}/{k}_ciel_est_{L}.exr'
    if os.path.exists(a) and not (fait(f'{c}-plan') and z):       # rouge : opacité ; vert : proximité, .5 au plan du nom brodé
        al = lire(a)[..., 3]; g = np.full_like(al, .5)
        if z: p = lire(z[0])[..., 0]; g = np.asarray(Image.fromarray(np.clip(.5 + (zn - np.where(p <= 0, 3.4, p)) * .34, 0, 1).astype('f')).resize(al.shape[::-1]).filter(ImageFilter.GaussianBlur(5)))
        ecrire(np.stack([al, g, g], 2), f'{c}-plan')
# les quatre lumières séparées de la section « sous la nappe », en fin d'après-midi
for nom, passe, teinte in (('soleil', 's1100_1200', (4.2, 2.4, 1.2)), ('ciel', 'ciel_ouest_1400', (.36, .34, .44)), ('lampe', 'lampe_1400', (1.5, .8, .36)), ('bougie', 'bougie_1400', (55, 26, 9))):
    f = f'{T}/large_{passe}.exr'
    if os.path.exists(f) and not fait('c-' + nom): ecrire((1 - np.exp(-lire(f)[..., :3] * np.array(teinte))) ** (1 / 2.2), 'c-' + nom)
