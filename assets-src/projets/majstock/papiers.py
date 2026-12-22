# Textures raccordables : papier kraft (page) et usure d'encre (masque alpha). python papiers.py <dossier>
import sys, os, numpy as np
from PIL import Image
D = sys.argv[1]; rng = np.random.default_rng(4); N = 640
fy, fx = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N, indexing='ij')
def bruit(sx, sy, p=0):
    """bruit filtré dans Fourier : raccordable par construction"""
    b = np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * np.exp(-(fx / sx) ** 2 - (fy / sy) ** 2)).real
    return (b - b.mean()) / b.std()
kraft = np.array([200, 154, 99.]); v = .9 * bruit(5, 5) + 1.1 * bruit(130, 34) + 1.7 * bruit(220, 220)
im = kraft + v[..., None] * np.array([1.7, 1.75, 1.6])
t = bruit(75, 75); im -= np.clip(t - 3.1, 0, 1.2)[..., None] * np.array([46, 44, 36]); im += np.clip(-t - 3.2, 0, 1)[..., None] * 34
x = np.arange(N); im += (np.sin(x / N * 2 * np.pi * 64) * 1.1)[None, :, None] # cannelures sous le papier
Image.fromarray(im.clip(0, 255).astype('uint8')).save(f'{D}/kraft.webp', quality=82, method=6)
g = bruit(120, 120) * .6 + bruit(22, 22) * .75 + bruit(300, 300) * .35
a = np.clip((g + 2.05) * 2.2, .0, 1) * np.clip(.93 + bruit(10, 10) * .05, .8, 1)
o = np.zeros((N, N, 4), 'uint8'); o[..., 3] = a * 255
Image.fromarray(o).resize((448, 448)).save(f'{D}/encre.webp', quality=40, alpha_quality=62, method=6)
for f in ('kraft', 'encre'): print(f, os.path.getsize(f'{D}/{f}.webp') // 1024, 'ko')
