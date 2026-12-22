"""VELOCITY : voiture de record électrique, modélisée en code. Usage : blender voiture.py [apercu|glb]"""
import bpy, bmesh, math, sys, os, time
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from mathutils.interpolate import poly_3d_calc
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from coque import *
OUT = os.environ.get('OUT', '/tmp/rook-river/velocity')
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
PIECES = {}                                                     # nom de matière -> [objets]


def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


class Lot:
    """accumule des bandes de quadrilatères avec leurs normales et leur noirceur, puis en fait un objet"""
    def __init__(s): s.V, s.N, s.F, s.K, s.n = [], [], [], [], 0

    def bande(s, P, N=None, ferme=(False, False), ombre=None, inverse=False):
        P = np.asarray(P, float); a, b = P.shape[:2]
        if N is None: N = normales(P, ferme[1]) if a > 1 and b > 1 else np.zeros_like(P)
        i, j = np.meshgrid(np.arange(a if ferme[0] else a - 1), np.arange(b if ferme[1] else b - 1), indexing='ij'); i2, j2 = (i + 1) % a, (j + 1) % b
        F = np.stack([i * b + j, i * b + j2, i2 * b + j2, i2 * b + j], -1).reshape(-1, 4)
        # sens des faces accordé aux normales
        q = P.reshape(-1, 3)[F]; g = np.cross(q[:, 2] - q[:, 0], q[:, 3] - q[:, 1]); m = N.reshape(-1, 3)[F].mean(1); F = np.where(((g * m).sum(-1) < 0)[:, None], F[:, ::-1], F)
        s.V.append(P.reshape(-1, 3)); s.N.append(np.broadcast_to(N, P.shape).reshape(-1, 3)); s.F.append(F + s.n)
        s.K.append(np.broadcast_to(np.ones(b) if ombre is None else ombre, (a, b)).reshape(-1)); s.n += a * b; return s

    def faces(s, V, F, N, ombre=1.):
        V = np.asarray(V, float); s.V.append(V); s.N.append(np.broadcast_to(N, V.shape)); s.F += [np.array([f]) + s.n for f in F]; s.K.append(np.full(len(V), ombre)); s.n += len(V); return s

    def objet(s, nom, matiere):
        V = np.concatenate(s.V); N = unit(np.concatenate(s.N)); me = bpy.data.meshes.new(nom); me.from_pydata(V.tolist(), [], [tuple(int(k) for k in f) for g in s.F for f in g]); me.update()
        return poser(nom, me, matiere, N, np.concatenate(s.K))


def poser(nom, me, matiere, N=None, K=None):
    me.shade_smooth()
    if N is not None: me.normals_split_custom_set_from_vertices(N.tolist())
    k = me.attributes.new('fonce', 'FLOAT', 'POINT'); k.data.foreach_set('value', np.ones(len(me.vertices)) if K is None else K)
    o = bpy.data.objects.new(nom, me); S.collection.objects.link(o); PIECES.setdefault(matiere, []).append(o); return o


# ---------------------------------------------------------------- coque de référence : toutes les découpes s'y projettent
xs, PC = grille(); NC = normales(PC); NC[-1] = (1, 0, 0); nx, nv = PC.shape[:2]
VC = [Vector(p) for p in PC.reshape(-1, 3)]; NCF = NC.reshape(-1, 3)
FC = [(i * nv + j, i * nv + (j + 1) % nv, (i + 1) * nv + (j + 1) % nv, (i + 1) * nv + j) for i in range(nx - 1) for j in range(nv)]
ARBRE = BVHTree.FromPolygons(VC, FC)


def normale_en(p, k):
    f = FC[k]; w = poly_3d_calc([VC[i] for i in f], p); n = sum((NCF[i] * a for i, a in zip(f, w)), np.zeros(3)); return n / np.linalg.norm(n)


def projeter(pts, axe):
    """points (a, b) d'une vue -> position et normale sur la coque. axe : 'droite' et 'gauche' (x, z), 'dessus' (x, y), 'face' (y, z)"""
    P, N = [], []
    for a, b in pts:
        o, d = {'droite': ((a, -3, b), (0, 1, 0)), 'gauche': ((a, 3, b), (0, -1, 0)), 'dessus': ((a, b, 3), (0, 0, -1)), 'face': ((5, a, b), (-1, 0, 0))}[axe]
        p, _, k, _ = ARBRE.ray_cast(Vector(o), Vector(d))
        if p is None: raise ValueError(f'hors de la coque : {a:.3f} {b:.3f} {axe}')
        P.append(p); N.append(normale_en(p, k))
    return np.array(P), np.array(N)


def plaquer(Q):
    P, N = [], []
    for q in Q: p, _, k, _ = ARBRE.find_nearest(Vector(q)); P.append(p); N.append(normale_en(p, k))
    return np.array(P), np.array(N)


def tangentes(P, ferme):
    Q = np.concatenate([P[-2:], P, P[:2]]) if ferme else P; T = np.gradient(Q, axis=0); return unit(T[2:-2] if ferme else T)


laque, noir, metal, joints = Lot(), Lot(), Lot(), Lot()


def joint(P, N, ferme=False, l=.0036, lot=None):
    """joint creux : un ruban posé sur la tôle, dont les normales plongent. Net à toute distance, sans texture"""
    B = np.cross(N, tangentes(P, ferme)); o = np.array([-1, -.42, 0, .42, 1]) * l; inc = np.array([0, .75, 0, -.75, 0])
    X = P[:, None] + B[:, None] * o[:, None] + N[:, None] * .0007; M = unit(N[:, None] + B[:, None] * inc[:, None] * 1.3)
    (lot or joints).bande(X, M, (ferme, False), [1, .5, .02, .5, 1])


def levre(P, N, vers, r=.009, prof=.03, ferme=True, lot=None):
    """bord roulé d'une ouverture : quart de rond puis retour vers l'intérieur"""
    B = np.cross(N, tangentes(P, ferme)); B *= np.sign((B * (np.asarray(vers) - P)).sum(-1))[:, None]; a = np.linspace(0, np.pi / 2, 5)
    C = P - N * r; X = [C + N * r * math.cos(t) + B * r * math.sin(t) for t in a]; M = [N * math.cos(t) + B * math.sin(t) for t in a]
    X += [X[-1] - N * prof]; M += [B]; X[0] = X[0] + N * .0004
    (lot or joints).bande(np.stack(X, 1), np.stack(M, 1), (ferme, False), [1, 1, .9, .8, .7, .12]); return P + B * r * .55


# ---------------------------------------------------------------- découpes
COUPES = []


def couteau(H, B, matiere):
    """volume de coupe entre deux contours fermés de même longueur ; les couvercles relient les points symétriques"""
    n = len(H); V = np.concatenate([H, B]); F = [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    for k, sens in ((0, 1), (n, -1)):
        for i in range(n // 2 - 1): F.append(tuple(np.array([i, i + 1, n - 2 - i, n - 1 - i])[::sens] + k))
    COUPES.append((V, F, matiere))


def fente(centre, axe, demi, prof, r=.006, matiere=1, n=34, lot=None):
    """entaille allongée autour d'une ligne projetée ; renvoie la ligne posée sur la coque, pour y loger une lumière ou des ailettes"""
    P, N = projeter(centre, axe); u = np.linspace(0, 1, len(P)); T = tangentes(P, False); B = np.cross(N, T); d = np.linspace(0, 1, n)
    at = lambda A, t: np.stack([np.interp(t, u, A[:, k]) for k in range(3)], -1)
    h = demi(d)[:, None]; b = np.linspace(-np.pi / 2, np.pi / 2, 9)[1:-1]
    c1 = at(P, d) + at(B, d) * h; c2 = at(P, d[::-1]) - at(B, d[::-1]) * h[::-1]
    fin = P[-1] + T[-1] * demi(1.) * np.cos(b)[::-1, None] + B[-1] * demi(1.) * np.sin(b)[::-1, None]; deb = P[0] - T[0] * demi(0.) * np.cos(b)[:, None] + B[0] * demi(0.) * np.sin(b)[:, None]
    # contour symétrique : le point i fait face au point n - 1 - i
    m = len(b) // 2; C = np.concatenate([deb[m:], c1, fin, c2, deb[:m]]) if len(b) % 2 == 0 else np.concatenate([deb[m + 1:], c1, fin[:m], fin[m + 1:], c2, deb[:m]])
    Q, M = plaquer(C); k = [((q - P) ** 2).sum(-1).argmin() for q in Q]
    bord = levre(Q, M, P[k], r, .012, lot=lot); couteau(bord + N[k] * .03, bord - N[k] * prof, matiere); return P, N, T, B         # une seule direction par tranche : les parois ne se croisent pas


COTES = (('droite', -1), ('gauche', 1))
for axe, sy in COTES:
    # passages de roue : l'avant suit la roue, l'arrière est à demi caréné
    a = np.linspace(-44.3, 224.3, 90) * np.pi / 180; av = np.stack([AV + .374 * np.cos(a), R + .374 * np.sin(a)], -1)
    ar = np.stack([AR + .374 * np.cos(a), np.minimum(R + .374 * np.sin(a), .468 + .03 * np.cos(np.clip((np.cos(a)) * 1.2, -1.5, 1.5)))], -1)
    w = np.exp(-(np.arange(-9, 10) / 3.2) ** 2); w /= w.sum(); lis = np.concatenate([ar[:9], np.stack([np.convolve(ar[:, k], w, 'valid') for k in (0, 1)], -1), ar[-9:]])
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(lis, axis=0), axis=1))]); ar = np.stack([np.interp(np.linspace(0, d[-1], 90), d, lis[:, k]) for k in (0, 1)], -1)
    for pts, cx in ((av, AV), (ar, AR)):
        pts = pts[pts[:, 1] > .0895]; P, N = projeter(pts, axe); bord = levre(P, N, (cx, sy * .9, .30), .010, .05, False)
        plan = np.concatenate([bord[:, [0, 2]], [[bord[-1, 0], -.1], [bord[0, 0], -.1]]]); n = len(plan)       # prisme ouvert vers le sol
        V = np.concatenate([np.stack([plan[:, 0], np.full(n, sy * 1.3), plan[:, 1]], -1), np.stack([plan[:, 0], np.full(n, sy * .585), plan[:, 1]], -1)])
        COUPES.append((V, [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], 1))
    # ouïes derrière la roue avant, sous l'arête de flanc
    for k in range(4):
        x0 = 1.085 - .082 * k; z = np.linspace(.195, .385, 9); fente(np.stack([x0 - (z - .195) * .42, z], -1), axe, lambda t: .0125 + 0 * np.asarray(t), .05, .005, 1, 14)

# phares : deux entailles horizontales qui suivent le nez ; bouche d'air dessous
PHARES = []
for sy in (-1, 1):
    y = np.linspace(.40, .885, 26); PHARES.append(fente(np.stack([sy * y, .392 + .085 * lisse(.38, .95, y)], -1), 'face', lambda t: .0125 - .004 * np.abs(2 * np.asarray(t) - 1) ** 2, .034, .005))
y = np.linspace(-.36, .36, 30); bouche = fente(np.stack([y, .172 - .012 * (y / .36) ** 2], -1), 'face', lambda t: .024 - .009 * np.abs(2 * np.asarray(t) - 1) ** 3, .10, .008)
for k in range(1, 8): i = int(k * 29 / 8); p, n, t, b = [bouche[j][i] for j in range(4)]; noir.bande(np.stack([[p + t * e + b * .022 * s - n * d for d in (.018, .09)] for e, s in ((-.002, -1), (-.002, 1), (.002, 1), (.002, -1))]), ferme=(True, False))

# prises d'air arrière, profil évasé : la rampe descend vers l'arrière
for sy in (-1, 1):
    u = np.linspace(0, 1, 22); ev = lambda t: .012 + .062 * lisse(0, 1, np.asarray(t)) ** 1.1
    c = np.stack([-.52 - .50 * u, sy * (.625 + .035 * u)], -1); g = np.stack([c[:, 0], c[:, 1] + ev(u)], -1); d = np.stack([c[:, 0], c[:, 1] - ev(u)], -1)
    P, N = projeter(np.concatenate([g, d[::-1]]), 'dessus'); mil, _ = projeter(np.concatenate([c, c[::-1]]), 'dessus'); bord = levre(P, N, mil, .005, .004); pr = np.concatenate([u, u[::-1]])[:, None]
    couteau(bord + N * .03, bord - N * (.004 + .06 * pr ** 1.2), 2)

# habitacle : ouverture sous la verrière
u = np.linspace(0, np.pi, 40); cx = .28 + .86 * np.cos(u); hw = np.interp(cx, *zip(*[(q, float(-verriere(q, 0.)[0])) for q in np.linspace(-.9, 1.25, 60)])) - .045
c = np.concatenate([np.stack([cx, hw], -1), np.stack([cx, -hw], -1)[::-1]]); couteau(np.c_[c, np.full(80, 1.4)], np.c_[c * [1, .96], np.full(80, .235)], 1)


def couper():
    """un seul booléen exact, puis les normales de la coque d'origine sont rendues à la tôle"""
    me = bpy.data.meshes.new('coque'); me.from_pydata([tuple(v) for v in VC], [], FC + [tuple(range(nv))[::-1], tuple(range((nx - 1) * nv, nx * nv))]); o = bpy.data.objects.new('coque', me); S.collection.objects.link(o)
    for m in ('laque', 'noir', 'rampe'): me.materials.append(bpy.data.materials.new(m))
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    k, c = 0, bpy.data.meshes.new('coupe'); V, F, Mi = [], [], []
    for v, f, m in (COUPES if not os.environ.get('N') else COUPES[:int(os.environ['N'])]): V += v.tolist(); F += [tuple(int(i) + k for i in q) for q in f]; Mi += [m] * len(f); k += len(v)
    c.from_pydata(V, [], F); [c.materials.append(m) for m in me.materials]; c.polygons.foreach_set('material_index', Mi); bm = bmesh.new(); bm.from_mesh(c); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(c); bm.free()
    co = bpy.data.objects.new('coupe', c); S.collection.objects.link(co); b = o.modifiers.new('b', 'BOOLEAN'); b.object = co; b.solver = 'EXACT'; b.material_mode = 'INDEX'
    dg = bpy.context.evaluated_depsgraph_get(); r = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); mi = np.zeros(len(r.polygons), int); r.polygons.foreach_get('material_index', mi); print('coque', len(me.polygons), '->', np.bincount(mi), 'normale', [round(sum(p.normal[k] for p in r.polygons), 1) for k in range(3)], flush=True); bpy.data.objects.remove(o); bpy.data.objects.remove(co)
    for nom, indices in (('laque', (0, 2)), ('noir', (1,))):
        q = r.copy(); bm = bmesh.new(); bm.from_mesh(q); fond = lambda f: f.material_index == 0 and f.normal.z < -.93 and f.calc_center_median().z < .2       # le dessous est brut
        garde = lambda f: (f.material_index in indices and not fond(f)) if nom == 'laque' else (f.material_index in indices or fond(f))
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if not garde(f)], context='FACES'); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bm.to_mesh(q); bm.free(); q.shade_smooth()
        L = np.zeros((len(q.loops), 3))
        for p in q.polygons:
            for l in p.loop_indices:
                if p.material_index == 0: co_ = q.vertices[q.loops[l].vertex_index].co; h = ARBRE.find_nearest(co_); L[l] = normale_en(h[0], h[2])
                else: L[l] = p.normal
        q.normals_split_custom_set(L.tolist()); a = q.attributes.new('fonce', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.ones(len(q.vertices))); q.materials.clear(); ob = bpy.data.objects.new('coque_' + nom, q); S.collection.objects.link(ob); PIECES.setdefault(nom, []).append(ob)


# ---------------------------------------------------------------- verrière, carénage, dérive
xc = lambda a: -.60 - .46 * np.sin(np.pi / 2 * a) ** 1.6                   # limite entre verre et tôle
a = np.linspace(0, 2, 57); u = np.linspace(0, 1, 60)[:, None]
Xg = V_AV - .0004 + (xc(a) - V_AV) * (1 - np.cos(u * np.pi / 2)) ** .8; G = np.stack([Xg, *verriere(Xg, a)], -1); verre = Lot().bande(G, normales(G, False)); verre.objet('verriere', 'verre')
u = np.linspace(0, 1, 44)[:, None]; Xt = xc(a) + (V_AR - xc(a)) * u; T_ = np.stack([Xt, *verriere(Xt, a)], -1); NT = normales(T_, False); laque.bande(T_, NT); joint(T_[0], NT[0], l=.006)
D_ = derive(); laque.bande(D_, normales(D_), (False, True)); m = D_.shape[1] // 2; sommet = D_[-1]; laque.bande(np.stack([sommet[:m + 1], np.concatenate([[sommet[0]], sommet[:m:-1], [sommet[m]]])], 1), np.broadcast_to((0, 0, 1.), (m + 1, 2, 3)))


def tube(P, r, lot, seg=8, ferme=False, ombre=None):
    P = np.asarray(P, float); T = tangentes(P, ferme); r = np.broadcast_to(r, len(P)); up = np.cross(T[0], (0, 0, 1.)); up = up if np.linalg.norm(up) > .1 else np.cross(T[0], (0, 1., 0)); A = []
    for t in T: up = unit(up - t * (up @ t)); A.append(up)
    A = np.array(A); B = np.cross(T, A); q = np.linspace(0, 2 * np.pi, seg, endpoint=False); N = A[:, None] * np.cos(q)[:, None] + B[:, None] * np.sin(q)[:, None]
    lot.bande(P[:, None] + N * r[:, None, None], N, (ferme, True), ombre)


def tour(profil, seg, lot, M=None, ombre=None):
    """pièce tournée autour de X local puis placée ; profil : [(rayon, position)]"""
    pr = np.array(profil, float); q = np.linspace(0, 2 * np.pi, seg, endpoint=False); X = np.stack([np.stack([np.full(seg, a), r * np.cos(q), r * np.sin(q)], -1) for r, a in pr], 1)
    d = np.gradient(pr, axis=0); n = np.stack([-d[:, 0], d[:, 1]], -1); n = unit(n); N = np.stack([np.stack([np.full(seg, a), r * np.cos(q), r * np.sin(q)], -1) for a, r in n], 1)
    if M is not None: M = np.array(M); X = X @ M[:3, :3].T + M[:3, 3]; N = N @ M[:3, :3].T
    lot.bande(X, N, (True, False), ombre)


# joint de verrière : la ligne où la goutte entre dans la tôle
L = []
for x in np.concatenate([np.linspace(V_AV - .012, 1.0, 14), np.linspace(.96, -1.9, 60)]):
    q = np.linspace(0, 1, 260); yv, zv = verriere(x, q); yh, zh = section(x, np.linspace(0, 1, 90)); e = zv - np.interp(-yv, yh, zh); i = np.argmax(e > 0); L.append((x, yv[i], zv[i] + .001))
L = np.array(L); tube(np.concatenate([L[::-1], L * [1, -1, 1]]), .0065, noir, 6)

# ---------------------------------------------------------------- lames, diffuseur, sonde
def lame(P, B, prof, lot=noir):
    """barre plate le long de P : B = direction de la largeur, prof = [(largeur, hauteur)] fermé"""
    pr = np.array(prof); X = P[:, None] + B[:, None] * pr[:, 0][:, None] + np.array([0, 0, 1.]) * pr[:, 1][:, None]
    for i in range(len(pr)): j = (i + 1) % len(pr); e = pr[j] - pr[i]; n = B * e[1] - np.array([0, 0, 1.]) * e[0]; n = n if (pr[i] - pr.mean(0)) @ (e[1], -e[0]) > 0 else -n; lot.bande(np.stack([X[:, i], X[:, j]], 1), np.repeat(n[:, None], 2, 1))


q = np.linspace(-1, 1, 90); xn = 1.99 + 1.06 * np.sqrt(np.clip(1 - np.abs(q) ** 2.4, 0, 1)); P = np.stack([xn, q * .93, np.full(90, .07)], -1); T = tangentes(P, False); B = np.cross(T, (0, 0, 1.)); B *= np.sign((B * (P - [1.9, 0, .07])).sum(-1))[:, None]
lame(P, B, [(-.16, 0), (-.004, 0), (0, .004), (0, .010), (-.012, .015), (-.16, .02)])
for sy in (-1, 1):
    tube([(2.86, sy * .30, .078), (2.84, sy * .30, .125)], .006, metal, 6)
    x = np.linspace(1.18, -1.18, 40); P = np.stack([x, sy * (large(x) - .045), np.full(40, .058)], -1); B = np.tile([0, sy, 0.], (40, 1))
    lame(P, B, [(-.18, .012), (.016, 0), (.026, .004), (.030, .034), (.024, .034), (.018, .012), (-.18, .024)])
    for y0, k in ((.13, 1.), (.33, .8)):
        x = np.linspace(-2.25, -3.70, 20); zb = bas(x) + .01; h = .10 * lisse(-2.2, -3.2, x) * k + .004; y = sy * y0 * np.interp(x, [-3.8, -2.2], [.62, 1.25])
        for e, n in ((-.004, -1), (.004, 1)): noir.bande(np.stack([np.stack([x, y + e, zb], -1), np.stack([x, y + e, zb - h], -1)], 1), np.broadcast_to((0, n, 0.), (20, 2, 3)))
        noir.bande(np.stack([np.stack([x, y - .004, zb - h], -1), np.stack([x, y + .004, zb - h], -1)], 1), np.broadcast_to((0, 0, -1.), (20, 2, 3)))
    # caméras à la place des rétroviseurs
    tube([(.60, sy * .455, .655), (.555, sy * .57, .725), (.53, sy * .655, .752)], [.011, .008, .010], laque, 8)
    e = np.linspace(0, 1, 14); tour([(.030 * math.sqrt(max(0, 1 - (1 - min(1, t / .28)) ** 2)) * (1 - max(0, (t - .28) / .72) ** 2.2 * .72) + 1e-4, .075 - .17 * t) for t in e], 16, laque, Matrix.Translation((.53, sy * .675, .757)))
    tour([(.0001, .0762), (.013, .0755), (.016, .073)], 14, noir, Matrix.Translation((.53, sy * .675, .757)))
tour([(.024, -.05), (.021, .0), (.012, .03), (.0072, .05), (.0065, .20), (.0062, .235), (.0042, .262), (.0024, .263), (.0022, .24)], 14, metal, Matrix.Translation((3.185, 0, .262)))        # sonde de pression

# ---------------------------------------------------------------- arrière : anneau de feu, trappe du parachute
b0 = PC[0]; c0 = b0.mean(0); ang = np.arctan2(b0[:, 2] - c0[2], b0[:, 1] - c0[1]); av1 = np.array([1., 0, 0])
def anneau(k, x): return np.stack([np.full(nv, QUEUE + x), c0[1] + (b0[:, 1] - c0[1]) * k, c0[2] + (b0[:, 2] - c0[2]) * (1 - (1 - k) * 2.0)], -1)
rad = unit(b0 - c0); laque.bande(np.stack([b0 + av1 * .0002, anneau(.985, -.006), anneau(.955, -.006), anneau(.945, .0)], 1), np.stack([NC[0], unit(rad - av1), unit(-av1 * 1.5 - rad * .3), -rad], 1), (True, False), [1, 1, 1, .6])
noir.bande(np.stack([anneau(.945, 0), anneau(.94, .035), anneau(.62, .035), anneau(.60, .008), anneau(.02, .008)], 1), np.stack([-rad, -rad, 0 * rad - av1, rad, 0 * rad - av1], 1), (True, False), [.5, .2, .3, .7, .8])
Lot().bande(np.stack([anneau(.86, .030), anneau(.84, .020), anneau(.76, .020), anneau(.74, .030)], 1), np.stack([rad, rad - av1, -rad - av1, -rad], 1), (True, False)).objet('anneau', 'feu_ar')
tour([(.0001, .012), (.040, .012), (.046, .008), (.048, .0)], 28, metal, Matrix.Translation((QUEUE + .004, 0, c0[2])) @ Matrix.Rotation(math.pi, 4, 'Z'))
q = np.linspace(0, 2 * np.pi, 22, endpoint=False); Lot_s = Lot(); tube(np.stack([QUEUE - .012 - .022 * (1 + np.cos(q)), .030 * np.sin(q), c0[2] - .012 - .03 * (1 + np.cos(q)) * .5], -1), .0036, Lot_s, 6, True); Lot_s.objet('tirette', 'sangle')
z = np.linspace(.60, 1.07, 24); xf = -3.60 - .23 * (z - D_bas) / (D_haut - D_bas); f = np.stack([xf - .0035, 0 * z, z], -1); Lot().bande(np.stack([f + [0, -.0032, 0], f + [-.003, 0, 0], f + [0, .0032, 0]], 1), np.stack([np.tile(v, (24, 1)) for v in ((-1., -1, 0), (-1., 0, 0), (-1., 1, 0))], 1)).objet('lame_feu', 'feu_ar')

# optiques : barre de lumière au fond de l'entaille ; la coordonnée le long de la barre sert aux signatures lumineuses
for k, (P, N, T, B) in enumerate(PHARES):
    h = (.0062 - .0012 * np.abs(np.linspace(-1, 1, len(P))) ** 2)[:, None]; C = P - N * .017
    o = Lot().bande(np.stack([C - B * h, C - B * h * .5 + N * .004, C + B * h * .5 + N * .004, C + B * h], 1), np.stack([N - B, N - B * .3, N + B * .3, N + B], 1)).objet(f'phare_{k}', 'feu_av')
    uv = o.data.uv_layers.new(name='UVMap'); li = np.zeros(len(o.data.loops), int); o.data.loops.foreach_get('vertex_index', li); uv.data.foreach_set('uv', np.stack([(li // 4) / (len(P) - 1), (li % 4) / 3], -1).ravel())

# ---------------------------------------------------------------- lignes de tôle
def ligne(pts, axe, ferme=False, pas=.022):
    p = np.array(pts, float); p = np.concatenate([p, p[:1]]) if ferme else p; d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); n = max(4, int(d[-1] / pas)); t = np.linspace(0, d[-1], n + 1); t = t[:-1] if ferme else t
    P, N = projeter(np.stack([np.interp(t, d, p[:, k]) for k in (0, 1)], -1), axe); joint(P, N, ferme)


def arrondi(x0, x1, y0, y1, r, n=7):
    q = np.linspace(0, np.pi / 2, n); C = []
    for cx_, cy_, a0 in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, 1), (x0 + r, y0 + r, 2), (x1 - r, y0 + r, 3)): C += [(cx_ + r * math.cos(a0 * np.pi / 2 + t), cy_ + r * math.sin(a0 * np.pi / 2 + t)) for t in q]
    return C


def vis(pts, axe, r=.0062):
    P, N = projeter(pts, axe)
    for p, n in zip(P, N):
        A = unit(np.cross(n, (1, .2, .1))); B = np.cross(n, A); q = np.linspace(0, 2 * np.pi, 10, endpoint=False); c = A[None] * np.cos(q)[:, None] + B[None] * np.sin(q)[:, None]
        metal.bande(np.stack([p + c * r - n * .0004, p + c * r * .86 + n * .0011, p + c * r * .42 + n * .0011, p + c * r * .30 - n * .0002, p + c * 1e-5 - n * .0002], 1), np.stack([c + n * .4, n + c * .5, 0 * c + n, n - c * .6, 0 * c + n], 1), (True, False), [.8, 1, 1, .3, .2])


y = np.linspace(-.86, .86, 60); ligne(np.stack([1.13 + .10 * (y / .86) ** 2, y], -1), 'dessus')                                                     # capot avant
y = np.linspace(-.70, .70, 60); ligne(np.stack([-2.42 - .16 * (y / .8) ** 2, y], -1), 'dessus')                                                   # capot arrière
for sy in (-1, 1): ligne(arrondi(2.02, 2.36, sy * .30 - .13, sy * .30 + .13, .05), 'dessus', True)
ligne(arrondi(2.10, 2.44, -.10, .10, .045), 'dessus', True) if False else None
vis([(x, y) for x in (2.06, 2.32) for y in (-.39, -.21, .21, .39)], 'dessus')
for axe, sy in COTES:
    q = np.linspace(28, 152, 40) * np.pi / 180; ligne(np.stack([AR + .425 * np.cos(q), R + .425 * np.sin(q) * .93], -1), axe)                        # carénage amovible de la roue arrière
    vis([(AR + .398 * math.cos(t), R + .398 * .93 * math.sin(t)) for t in np.radians([38, 64, 90, 116, 142])], axe)
    ligne([(1.12, .60), (1.135, .47), (1.17, .33), (1.20, .22)], axe); ligne([(-1.20, .22), (-1.13, .36), (-1.12, .50)], axe) if False else None
    ligne(arrondi(-2.33, -2.17, .53, .66, .035), axe, True); vis([(-2.31, .55), (-2.19, .64)], axe, .005)                                            # trappe de charge
    ligne([(.86, .115), (.30, .135), (-.40, .135), (-1.0, .115)], axe)

# ---------------------------------------------------------------- roues : pneu et moyeu tournés, un secteur de chaque jante (répété par le site)
RW = .1175
pneu, moyeu = Lot(), Lot()
pr = [(.243, -.095), (.262, -.108), (.296, -.1165), (.322, -.112), (.337, -.100), (.3435, -.086), (.3446, -.062), (.3448, -.0605), (.3385, -.059), (.3385, -.053), (.3450, -.0515), (.3452, -.024), (.3390, -.0225), (.3390, -.0165), (.3454, -.015)]
pr = pr + [(r, -a) for r, a in pr[::-1]]; pr[-5:] = [(.337, .100), (.325, .1105), (.3215, .1118), (.3185, .1135), (.298, .1165), (.2955, .1158), (.293, .1166), (.264, .1085), (.2615, .1062), (.258, .1062), (.243, .099)]; tour(pr, 96, pneu)
tour([(.225, -.095), (.243, -.10), (.249, -.098), (.243, -.085), (.232, -.04), (.232, .06), (.243, .094), (.2445, .100), (.2505, .1035), (.2520, .1075), (.2485, .1095), (.2405, .1065), (.2385, .099), (.236, .08), (.226, .06), (.226, -.05), (.225, -.095)], 80, moyeu, ombre=[.3, .3, .3, .2, .15, .2, .5, .9, 1, 1, 1, .9, .7, .4, .3, .2, .2])
tour([(.0001, .050), (.170, .050), (.176, .046), (.176, .030), (.170, .026), (.0001, .026)], 56, moyeu, ombre=[.4, .55, .5, .4, .3, .3])         # disque de frein
tour([(.052, .02), (.052, .094), (.049, .100), (.034, .1015), (.0325, .104), (.0315, .122), (.0285, .1255), (.020, .1262), (.0185, .121), (.0001, .121)], 6 * 6, moyeu, ombre=[.3, .8, 1, .9, .8, 1, 1, 1, .4, .3])
pneu.objet('pneu', 'gomme'); moyeu.objet('moyeu', 'jante')


def secteur(nom, n, relief, ombre, nr=26, nq=26, r0=.050, r1=.2395):
    """plaque polaire : relief(r, q) = position axiale, q de 0 à 1 dans le secteur ; les fentes sont de vrais creux, noirs au fond"""
    r = np.linspace(r0, r1, nr); q = np.linspace(0, 1, nq); Rr, Q = np.meshgrid(r, q, indexing='ij'); A, tq = relief(Rr, Q); a = tq * 2 * np.pi / n
    X = np.stack([A, Rr * np.cos(a), Rr * np.sin(a)], -1); N = normales(X, False); N *= np.sign((N[..., 0]).mean()); l = Lot().bande(X, N); l.K = [ombre(Rr, Q).ravel()]; return l.objet(nom, 'jante')


def lune(r, q):                                                                         # disque plein à cinq virgules
    t = np.clip((r - .095) / .115, 0, 1); c = .5 + .16 * (t - .5); w = .085 * np.sin(np.pi * np.clip(t, 0, 1)) ** .6 * (.7 + .5 * t); d = np.abs(q - c) - w
    return .1135 - .10 * np.clip((r - .06) / .18, 0, 1) ** 2 * .10 + .006 * np.exp(-((r - .06) / .02) ** 2) - .030 * lisse(.022, -.012, d) * ((r > .095) & (r < .21)), q
secteur('jante_lune', 5, lune, lambda r, q: 1 - .93 * (lune(r, q)[0] < .097), 46, 60)
def turbine(r, q): t = (r - .05) / .19; return .070 + .040 * q ** 1.4 * np.clip(np.sin(np.pi * np.clip(t * 1.04, 0, 1)) ** .35 + .15, 0, 1) - .004 * t, q + .55 * t ** 1.5 * 2.2
secteur('jante_turbine', 20, turbine, lambda r, q: np.clip(.12 + 1.1 * q, 0, 1), 16, 8)
def branche(sens):
    """bras en Y à section arrondie, usiné sur le dessus"""
    l = Lot(); t = np.linspace(0, 1, 16); r = .046 + .196 * t; a = sens * (.05 + .13 * t ** 1.6); w = .0125 - .003 * np.sin(np.pi * t) + .004 * t ** 6; h = .103 - .012 * np.sin(np.pi * t) ** 1.2 + .001 * t
    pf = [(-1, -.030), (-1, -.004), (-.72, 0), (.72, 0), (1, -.004), (1, -.030)]; C = np.stack([0 * r, r * np.cos(a), r * np.sin(a)], -1); Tq = np.stack([0 * r, -np.sin(a), np.cos(a)], -1)
    X = np.stack([C + Tq * (w * u)[:, None] + np.stack([h + v, 0 * h, 0 * h], -1) for u, v in pf], 1); nn = [(0, -1), (.35, -1), (1, -.3), (1, .3), (.35, 1), (0, 1)]
    return X, np.stack([np.array([[u, 0, 0]]) + Tq * v for u, v in nn], 1)
l = Lot()
for sens in (-1, 1): X, N = branche(sens); l.bande(X, N, ombre=[.25, .75, 1, 1, .75, .25])
l.objet('jante_bras', 'jante')

# ---------------------------------------------------------------- habitacle
dedans, sangle = Lot(), Lot()
q = np.linspace(0, 1, 30); f = lambda P: np.stack([np.interp(q, np.linspace(0, 1, len(P)), np.array(P)[:, k]) for k in (0, 1)], -1); c = f([(.30, .345), (.18, .325), (.02, .30), (-.10, .30), (-.20, .335), (-.29, .43), (-.37, .55), (-.44, .67), (-.485, .755), (-.51, .815)])
w = np.exp(-(np.arange(-4, 5) / 2.2) ** 2); w /= w.sum(); c[4:-4] = np.stack([np.convolve(c[:, k], w, 'valid') for k in (0, 1)], -1); tg = unit(np.gradient(c, axis=0)); nr = np.stack([-tg[:, 1], tg[:, 0]], -1); nr *= np.sign(nr[0, 1]) if nr[0, 1] else 1
s = np.linspace(-1, 1, 21); lg = np.interp(q, [0, .3, .6, .82, .90, 1], [.21, .235, .235, .19, .13, .12]); cr = np.interp(q, [0, .3, .55, .8, .9, 1], [.04, .085, .095, .06, .02, .015])
P = np.stack([[(cx_ + n0 * k * abs(v) ** 3.5, v * l_, cz_ + n1 * k * abs(v) ** 3.5) for v in s] for (cx_, cz_), (n0, n1), l_, k in zip(c, nr, lg, cr)]); N = normales(P, False); N *= np.sign((N[:, 10] * np.c_[nr[:, 0], 0 * q, nr[:, 1]]).sum()); dedans.bande(P, N); dedans.bande(P - N * .022, -N)
for a_, b_ in ((P, P - N * .022),):
    for bord in (0, -1): dedans.bande(np.stack([a_[:, bord], b_[:, bord]], 1), np.broadcast_to((0, np.sign(a_[3, bord, 1]), .3), (30, 2, 3)))
for sy in (-1, 1): sangle.bande(np.stack([P[7:26, 10 + sy * k] + N[7:26, 10 + sy * k] * .008 for k in (3, 5)], 1), np.stack([N[7:26, 10]] * 2, 1))
sangle.objet('harnais', 'sangle')
q = np.linspace(0, 2 * np.pi, 40, endpoint=False); g = np.stack([.40 - .03 * np.sin(q), .155 * np.sign(np.cos(q)) * np.abs(np.cos(q)) ** .5, .60 + .075 * np.sign(np.sin(q)) * np.abs(np.sin(q)) ** .6], -1); tube(g, .0115, dedans, 8, True); tube([(.40, 0, .60), (.72, 0, .50)], .018, dedans, 8)
q = np.linspace(0, np.pi, 24); tube(np.stack([np.full(24, -.60), .34 * np.cos(q), .50 + .36 * np.sin(q) ** .9], -1), .017, dedans, 8)
y = np.linspace(-.40, .40, 24); pb = np.stack([.74 + .16 * (1 - (y / .44) ** 2), y, .575 + .03 * (1 - (y / .4) ** 2)], -1); dedans.bande(np.stack([pb + [.22, 0, -.06], pb, pb + [-.02, 0, -.02], pb + [.03, 0, -.12]], 1), np.stack([np.tile(v, (24, 1)) for v in ((.1, 0, 1.), (-.5, 0, 1.), (-1., 0, -.2), (-1., 0, -.3))], 1))
dedans.objet('dedans', 'habitacle')
y = np.linspace(-.17, .17, 14); e = np.stack([.735 + .16 * (1 - (y / .44) ** 2), y, .545 + .03 * (1 - (y / .4) ** 2)], -1); Lot().bande(np.stack([e + [.004, 0, -.026], e + [-.006, 0, .018]], 1), np.broadcast_to((-1., 0, .25), (14, 2, 3))).objet('ecran', 'ecran')

# ---------------------------------------------------------------- marquage : le compteur est sur la carrosserie
def repere(x, d, sy):
    """point de la coque à la station x, à d mètres de la ligne d'épaule (positif vers le haut)"""
    t = np.linspace(0, 1.6, 420); y, z = section(x, t); s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(y), np.diff(z)))]); s0 = np.interp(.80, t, s); q = s0 - d; return np.array([x, sy * np.interp(q, s, y), np.interp(q, s, z)])


KMH = lambda v: NEZ - (NEZ - QUEUE) * v / 500                                         # la laque se lit ici : même loi dans le shader
marques = Lot()


def decalque(V, F):
    P, N = plaquer(V); marques.faces(P + N * .0011, F, N[0]); marques.N[-1] = N


def texte(mot, taille_, place, ferme_=.02):
    """lettres vectorielles, recoupées pour épouser la courbure ; place(u, v) -> point proche de la coque"""
    fo = bpy.data.fonts.load(os.path.join(ICI, 'anybody-marques.ttf')); c = bpy.data.curves.new('t', 'FONT'); c.body, c.font, c.size, c.align_x, c.resolution_u = mot, fo, taille_, 'CENTER', 3; o = bpy.data.objects.new('t', c); S.collection.objects.link(o); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); bm = bmesh.new(); bm.from_mesh(me)
    X = [v.co.x for v in bm.verts]; Y = [v.co.y for v in bm.verts]
    for ax, lo, hi, pas in ((0, min(X), max(X), ferme_), (1, min(Y), max(Y), ferme_)):
        for k in np.arange(lo + pas, hi, pas): n = [0, 0, 0]; n[ax] = 1; p = [0, 0, 0]; p[ax] = k; bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=p, plane_no=n)
    bmesh.ops.triangulate(bm, faces=bm.faces); bm.verts.index_update(); V = [place(v.co.x, v.co.y) for v in bm.verts]; F = [tuple(v.index for v in f.verts) for f in bm.faces]; bm.free(); return np.array(V), F


for axe, sy in COTES:
    for v in range(10, 500, 10):
        x = KMH(v); gros = v % 100 == 0; moyen = v % 50 == 0; h, l = (.075, .0050) if gros else (.045, .0034) if moyen else (.024, .0026)
        if x > 2.95 or x < -3.62: continue
        roue = abs(x - AV) < .40                                                              # au droit de la roue avant, la graduation monte sur la crête de l'aile : le flanc est ouvert jusqu'à .185 m au-dessus de l'épaule
        V = [repere(x + sx * l, d, sy) for d in (np.linspace(.185 + h, .185, 6) if roue else np.linspace(0, -h, 6)) for sx in (-1, 1)]; decalque(V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(5)])
        if gros: decalque(*texte(str(v), .092, lambda a_, b_: repere(x - sy * a_, b_ + (.285 if roue else -.155), sy)))
    # nom sur la dérive, à plat
    V, F = texte('VELOCITY', .098, lambda a_, b_: (-3.24 - sy * a_, 0, .665 + b_), 1); ep = np.interp(V[:, 2], [.66, .76], [.0235, .021]); V[:, 1] = sy * (.0265 + 0 * ep); marques.faces(V, F, (0, sy, 0.))
marques.objet('marques', 'marque')
couper(); laque.objet('laque', 'laque'); joints.objet('joints', 'joints'); noir.objet('noir', 'noir'); metal.objet('metal', 'metal')


# ---------------------------------------------------------------- finition
def fusion():
    R_ = {}
    for m, objs in PIECES.items():
        if m == 'jante': R_.update({o.name: o for o in objs}); continue
        for o in bpy.context.selected_objects: o.select_set(False)
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join() if len(objs) > 1 else None; objs[0].data.name = m; R_[m] = objs[0]
    for m, o in R_.items():                                            # un nom par matière, sans suffixe
        if (x := bpy.data.objects.get(m)) and x is not o: x.name = '_'
        o.name = m
    return R_


def ombrer(objs, spp=256):
    """occlusion ambiante cuite par sommet, multipliée par le noir des joints ; le sol compte, les petits reliefs posés non"""
    bpy.ops.mesh.primitive_plane_add(size=30); sol = bpy.context.object; S.world = S.world or bpy.data.worlds.new('w'); S.world.light_settings.distance = .7; S.render.engine = 'CYCLES'; S.cycles.samples = spp; decor = [sol]
    for sy in (-1, 1):
        for cx_ in (AV, AR): bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=R, depth=.23, location=(cx_, sy * .79, R), rotation=(math.pi / 2, 0, 0)); decor.append(bpy.context.object)
    for n in ('verre', 'marque', 'metal', 'joints'): objs[n].hide_render = True
    for n, o in objs.items():
        me = o.data; c = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = c; k = np.ones(len(me.vertices)); me.attributes['fonce'].data.foreach_get('value', k); A = np.ones((len(k), 4))
        if n in ('laque', 'noir', 'habitacle', 'sangle'):
            for q in bpy.context.selected_objects: q.select_set(False)
            o.select_set(True); bpy.context.view_layer.objects.active = o
            if not me.materials: me.materials.append(bpy.data.materials.new('x'))
            bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); f = np.zeros(len(k) * 4); c.data.foreach_get('color', f); A = f.reshape(-1, 4)
        A[:, :3] *= k[:, None]; A[:, 3] = 1; me.color_attributes['ao'].data.foreach_set('color', A.ravel()); me.attributes.remove(me.attributes['fonce'])
    for q in decor: bpy.data.objects.remove(q)
    for q in bpy.context.selected_objects: q.select_set(False)
    objs['joints'].select_set(True); objs['laque'].select_set(True); bpy.context.view_layer.objects.active = objs['laque']; bpy.ops.object.join(); del objs['joints']


O = fusion(); print({n: sum(len(p.vertices) - 2 for p in o.data.polygons) for n, o in O.items()}, 'total', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in O.values()), flush=True)
if __name__ == '__main__' and (sys.argv[1:] or ['glb'])[0] == 'glb':
    t = time.time(); ombrer(O); print('occlusion', round(time.time() - t, 1), 's', flush=True)
    for o in bpy.data.objects: o.select_set(True); o.data.materials.clear(); o.data.validate()
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'voiture_brute.glb'), export_format='GLB', export_yup=True, export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_animations=False)
    print('glb', os.path.getsize(os.path.join(OUT, 'voiture_brute.glb')) // 1024, 'ko')
