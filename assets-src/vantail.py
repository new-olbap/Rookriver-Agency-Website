"""Un vantail d'écluse vu de face : charnière à gauche, joint à droite. L'autre vantail est son miroir.
Usage : python vantail.py <image.png> [largeur=1000] [echantillons=56]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import random
from outils import *
random.seed(7)
W, H = 6.6, 7.6

bv, bh, br = bois('planche', 'v'), bois('traverse', 'h'), metal('bronze')

# --- bordage : planches debout, aucune tout à fait pareille
x = .46
while x < W - .5:
    l = random.uniform(.27, .36); l = min(l, W - .44 - x); y = random.uniform(-.014, .014)
    boite('planche', bv, x, x + l - .016, y, y + .12, .12, H - .1 + random.uniform(-.03, .02), .012, random.uniform(-.0016, .0016)); x += l
boite('fond', bv, .3, W - .3, .13, .2, .05, H - .15, .01) # doublage : une porte d'écluse ne laisse pas passer le jour
# --- charpente
boite('poteau', bv, -.02, .48, -.27, .2, 0, H, .05); boite('busc', bv, W - .46, W, -.25, .2, 0, H + .06, .05)
Z = [.34, 1.78, 3.22, 4.66, 6.1, 7.36]
for i, z in enumerate(Z):
    e = .23 if i in (0, 5) else .17
    boite('traverse', bh, .44, W - .42, -.21, .02, z - e, z + e, .03)
# --- ferrures : équerres aux deux bouts de chaque traverse, tirant en écharpe, boulons
def boulon(x, z, y=-.262): rond('rondelle', br, x, y, z, .075, .02); rond('boulon', br, x, y - .03, z, .046, .06, 6)
for i, z in enumerate(Z):
    for sens, x0 in ((1, .03), (-1, W - .04)):
        a, c = sorted((x0, x0 + sens * 1.15)); boite('plat', br, a, c, -.262 if sens < 0 else -.282, -.2, z - .085, z + .085, .012)
        if i in (0, 2, 3, 5): p, q = sorted((x0 + sens * .06, x0 + sens * .24)); boite('montant', br, p, q, -.3, -.2, max(.02, z - .5), min(H, z + .5), .012)
        for d in (.15, .62, .98): boulon(x0 + sens * d, z, -.3 if d == .15 else -.275 if sens < 0 else -.295)
A, B = Vector((.4, 0, 7.05)), Vector((W - .42, 0, .62)); L = (B - A).length; ang = math.atan2(-(B - A).z, (B - A).x)
o = boite('tirant', br, -L / 2, L / 2, -.335, -.305, -.065, .065, .01, 0); o.location = ((A + B) / 2).to_tuple(); o.location.y = -.32; o.rotation_euler.y = ang
o = rond('ridoir', br, 0, 0, 0, .1, .62, 24, 'X', .02); o.rotation_euler = (0, ang + math.pi / 2, 0); o.location = (A + (B - A) * .5).to_tuple(); o.location.y = -.34
# --- crémaillère de la vantelle : une tige dentée qui monte, son pignon et son carter
cx = 4.35; boite('tige', br, cx - .07, cx + .07, -.42, -.32, 2.1, H + .7, .01)
for k in range(46): boite('dent', br, cx + .06, cx + .13, -.41, -.33, 5.2 + k * .066, 5.232 + k * .066, .006)
boite('carter', br, cx - .26, cx + .52, -.5, -.21, 6.78, 7.32, .05); rond('pignon', br, cx + .25, -.53, 7.05, .19, .07, 28); rond('axe', br, cx + .25, -.6, 7.05, .06, .16, 6)
for a in range(12): t = a * math.pi / 6; o = boite('dentp', br, -.03, .03, -.56, -.5, .17, .245, .006); o.location = (cx + .25 + math.sin(t) * .205, -.53, 7.05 + math.cos(t) * .205); o.rotation_euler.y = t
for dx, dz in ((-.18, .19), (.44, .19), (-.18, -.19), (.44, -.19)): rond('vis', br, cx + dx, -.51, 7.05 + dz, .035, .04, 6)
for z in (2.55, 4.05, 5.4): boite('guide', br, cx - .16, cx + .16, -.45, -.2, z - .06, z + .06, .015)
boite('vantelle', br, cx - .55, cx + .55, -.29, -.2, .62, 1.5, .02)
for dx in (-.44, .44):
    for dz in (.74, 1.38): rond('vis', br, cx + dx, -.3, dz, .04, .04, 6)

# --- lumière : une ouverture de ciel au-dessus du joint, une contre-lumière verte
aire((W + 1.5, -4.2, 11.5), (W * .55, 0, 4), 1500, 3.2, (1, .93, .82)); aire((-3, -7, 3), (2, 0, 3), 210, 6, (.62, .86, .8)); aire((W + 2.4, -1.2, 3), (W - 1, 0, 3), 160, 2, (.75, .95, .88))
monde()
rendre(sys.argv[1], (-.03, W + .03, -.04, H + .78), int(sys.argv[2]) if len(sys.argv) > 2 else 1000, int(sys.argv[3]) if len(sys.argv) > 3 else 56)
