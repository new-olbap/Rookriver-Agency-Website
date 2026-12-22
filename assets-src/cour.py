"""Pièces du jeu de la page 404, vues du ciel : la tour, quatre pierres, la source. Même lumière que les couronnes de la page Créations.
Demi-largeur de l'image : 1,74 unité pour la tour, 0,8 pour les pierres et la source, reprise dans components/cour/peindre.ts.
Usage : python cour.py <dossier> [largeur=520] [echantillons=48]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
dossier = sys.argv[1]; larg = int(sys.argv[2]) if len(sys.argv) > 2 else 520; spp = int(sys.argv[3]) if len(sys.argv) > 3 else 48
sys.argv = ['margelles.py', dossier, 'aucun', '8', '1'] # on reprend les outils des couronnes sans relancer leurs rendus
import random
import margelles
from margelles import *

def calcaire(nom, c='#d8d2c2', relief=.55): return mat(nom, hexa(c), .85, 0, relief, 7, 0, .12)[0]
def tour():
    pierre = calcaire('calcaire', '#dcd6c6'); cuivre = mat('cuivre', hexa('#c8764a'), .3, 1, .12, 9, 0, .1)[0]; patine = mat('patine', hexa('#5fa08c'), .7, .2, .3, 16, 0, .25)[0]
    anneau('margelle', pierre, MARGELLE, .05); anneau('fond', cuivre, [(0.001, -.16), (INT + .02, -.3), (INT + .02, -.6), (.001, -.6)], .0)
    for k in range(8): place(bloc(pierre, .72, .46, .4, .05), k); o = bloc(cuivre, .78, .52, .06, .015); place(o, k, z=.4)
    for k in range(8): o = boite('couvre-joint', patine, -.02, .02, -.5, .5, 0, .035, .01); place(o, k + .5, .56, -.22) ; o.rotation_euler.z = (k + .5) * math.pi / 4 + math.pi / 2; o.rotation_euler.x = -.13
    anneau('epi', cuivre, [(.001, .1), (.17, .02), (.2, -.12), (.001, -.12)], .02); anneau('epi2', patine, [(.001, .3), (.05, .16), (.07, .06), (.001, .06)], .01)
def pierre(i):
    random.seed(40 + i); m = calcaire(f'p{i}', ('#cfcabb', '#c3c4b6', '#d6cdb8', '#c9c7bd')[i], .8); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.transform(Matrix.Diagonal((1.0, 1.0, .5, 1)))
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=3, use_grid_fill=True)
    for v in bm.verts:
        n = Vector((random.gauss(0, .022), random.gauss(0, .022), random.gauss(0, .018)))
        if abs(v.co.x) > .49 and abs(v.co.y) > .49: v.co.x *= random.uniform(.88, .98); v.co.y *= random.uniform(.88, .98)
        v.co += n
    o = mesh('pierre', bm, m, .035); o.location.z = -.25
    if i == 2: a = boite('ciseau', calcaire('saignee', '#8f8a7c'), -.02, .02, -.3, .3, -.02, .012, .004, .5)
def source():
    bronze = mat('bronze', hexa('#8a4a26'), .38, 1, .2, 12, 0, .2)[0]; pierre_ = calcaire('seuil', '#cbc6b6'); noir = mat('puits', (.01, .02, .018), .9)[0]
    anneau('seuil', pierre_, [(.3, .03), (.56, .03), (.6, -.05), (.3, -.05)], .02); anneau('collier', bronze, [(.27, .06), (.34, .06), (.35, -.02), (.27, -.02)], .012, 48, True); rond('trou', noir, 0, 0, -.02, .29, .01, 48, 'Z', 0)
    for k in range(3): boite('barre', bronze, -.29, .29, -.016, .016, .0, .03, .006, k * math.pi / 3)
    rond('noyau', bronze, 0, 0, .02, .07, .05, 24, 'Z', .012)
    for k in range(8): o = rond('boulon', bronze, .45 * math.cos(k * math.pi / 4), .45 * math.sin(k * math.pi / 4), .035, .028, .03, 6, 'Z', .004)
random.seed(4)
for nom, f, demi in [('tour', tour, 1.74)] + [(f'pierre-{i}', lambda i=i: pierre(i), .8) for i in range(4)] + [('source', source, .8)]:
    TOUS['aucun'] = f; margelles.DEMI = demi
    rendu('aucun', dossier, larg if nom == 'tour' else larg * 2 // 3, spp, demi); os.replace(os.path.join(dossier, 'aucun.png'), os.path.join(dossier, nom + '.png')); print('fait', nom, flush=True)
