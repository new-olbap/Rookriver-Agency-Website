"""Ce qu'il y a dans la tour quand elle s'ouvre : un mécanisme par métier, en pièces mobiles.
A machinerie (automatisations), B archives (assistants IA), C atelier (sites web), D balancier (identités).
Chaque pièce porte sa couleur et son occlusion dans ses sommets : rouge vert bleu = teinte, alpha = rugosité (moitié haute : métal).
Usage : python salles.py [apercu|construire]"""
import sys, os, math, random
sys.argv = [sys.argv[0]] + sys.argv[1:]
import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import tower as T
V = Vector; pi = math.pi; HERE = T.HERE

TEINTES = {  # linéaire, rugosité, métal
    'cuivre': (.80, .36, .23, .30, 1), 'bronze': (.40, .20, .075, .36, 1), 'laiton': (.78, .52, .20, .30, 1), 'fer': (.045, .055, .052, .50, 1), 'acier': (.42, .46, .46, .26, 1),
    'noyer': (.085, .034, .020, .55, 0), 'chene': (.27, .14, .062, .62, 0), 'email': (.78, .84, .80, .25, 0), 'vert': (.12, .36, .30, .30, 0), 'nuit': (.012, .045, .040, .4, 0), 'papier': (.86, .84, .76, .8, 0), 'brique': (.60, .17, .075, .4, 0),
}
PIECES = {}

def cyl(bm, a, b, r, seg=16, ch=.0, r2=None):
    """cylindre chanfreiné de a à b"""
    a, b = V(a), V(b); d = (b - a).normalized(); u = d.orthogonal().normalized(); s = d.cross(u); r2 = r if r2 is None else r2; L = (b - a).length
    prof = [(0, r - ch), (ch, r), (L - ch, r2), (L, r2 - ch)] if ch else [(0, r), (L, r2)]
    R = [[bm.verts.new(a + d * h + (u * math.cos(t) + s * math.sin(t)) * q) for t in [2 * pi * i / seg for i in range(seg)]] for h, q in prof]
    for p, q in zip(R, R[1:]):
        for i in range(seg): bm.faces.new((p[i], p[(i + 1) % seg], q[(i + 1) % seg], q[i]))
    bm.faces.new(list(reversed(R[0]))); bm.faces.new(R[-1])
def bloc(bm, c, sx, sy, sz, ch=.012, M=Matrix()):
    """boîte chanfreinée centrée sur c"""
    n = set(bm.verts); r = bmesh.ops.create_cube(bm, size=1, matrix=M @ Matrix.Translation(c) @ Matrix.Diagonal((sx, sy, sz, 1)))
    if ch: bmesh.ops.bevel(bm, geom=list({e for v in r['verts'] for e in v.link_edges}), offset=ch, segments=1, affect='EDGES')
def tore(bm, c, axe, R, r, n=40, m=8, a0=0, a1=2 * pi):
    axe = V(axe).normalized(); u = axe.orthogonal().normalized(); s = axe.cross(u); c = V(c); plein = abs(a1 - a0 - 2 * pi) < 1e-6; N = n if plein else n + 1
    G = [[bm.verts.new(c + (u * math.cos(t) + s * math.sin(t)) * (R + r * math.cos(p)) + axe * r * math.sin(p)) for p in [2 * pi * j / m for j in range(m)]] for t in [a0 + (a1 - a0) * i / n for i in range(N)]]
    for i in range(n if plein else n):
        A, B = G[i], G[(i + 1) % N]
        for j in range(m): bm.faces.new((A[j], B[j], B[(j + 1) % m], A[(j + 1) % m]))
    if not plein: bm.faces.new(G[0]); bm.faces.new(list(reversed(G[-1])))
def sphere(bm, c, r, u=16, v=10): bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=r, matrix=Matrix.Translation(c))
def anneau(bm, c, prof, seg=48):
    """révolution autour de l'axe Y passant par c ; prof = [(rayon, y), ...] fermé"""
    c = V(c); R = [[bm.verts.new(c + V((r * math.cos(t), y, r * math.sin(t)))) for t in [2 * pi * i / seg for i in range(seg)]] for r, y in prof]
    for k in range(len(R)):
        p, q = R[k], R[(k + 1) % len(R)]
        for i in range(seg): bm.faces.new((p[i], p[(i + 1) % seg], q[(i + 1) % seg], q[i]))
def engrenage(bm, c, r, n, ep=.05, bras=5, trou=.03):
    """roue dentée d'axe Y, denture arrondie, jante, bras galbés, moyeu"""
    c = V(c); h = .024; P = []
    for i in range(n):
        for f, d in ((-.30, -h), (-.20, -h), (-.115, h * .75), (-.06, h), (.06, h), (.115, h * .75), (.20, -h), (.30, -h)): t = 2 * pi * (i + f) / n; P.append(((r + d) * math.cos(t), (r + d) * math.sin(t)))
    ri = r - .062; N = len(P)
    I = [(ri * math.cos(2 * pi * (i // 8 + (-.30 + (i % 8) * .6 / 7)) / n), ri * math.sin(2 * pi * (i // 8 + (-.30 + (i % 8) * .6 / 7)) / n)) for i in range(N)]
    L = [[bm.verts.new(c + V((x, y, z))) for x, z in Q] for Q, y in ((P, -ep / 2), (P, ep / 2), (I, ep / 2), (I, -ep / 2))]
    for a in range(4):
        p, q = L[a], L[(a + 1) % 4]
        for i in range(N): bm.faces.new((p[i], p[(i + 1) % N], q[(i + 1) % N], q[i]))
    m = min(.07, r * .33); anneau(bm, c, [(trou, -ep * .9), (m, -ep * .9), (m, ep * .9), (trou, ep * .9)], 20)
    for k in range(bras):
        t = 2 * pi * k / bras; M = Matrix.Translation(c) @ Matrix.Rotation(-t, 4, 'Y'); bloc(bm, ((m + ri) / 2, 0, 0), ri - m + .02, ep * .62, .036, .007, M)
def boulons(bm, pts, d, r=.016):
    for p in pts: cyl(bm, V(p), V(p) + V(d) * r * .9, r, 6)

def plancher(piece, teinte, n=11, a=1.165):
    """lames de bois coupées à la forme de l'étage"""
    b = B(); l = 2 * a / n; prof = lambda x: min(a, a * math.sqrt(2) - abs(x)) - .004
    for i in range(n):
        x0, x1 = -a + i * l + .004, -a + (i + 1) * l - .004; P = [(x0, -prof(x0)), (x1, -prof(x1)), (x1, prof(x1)), (x0, prof(x0))]
        bas, haut = [b.verts.new((x, y, -.02)) for x, y in P], [b.verts.new((x, y, .05 - .002 * (i % 3))) for x, y in P]
        b.faces.new(haut); [b.faces.new((bas[j], bas[(j + 1) % 4], haut[(j + 1) % 4], haut[j])) for j in range(4)]
    poser(piece, b, teinte); b = B(); bloc(b, (0, 0, -.03), 1.6, 1.6, .02, 0); poser(piece, b, 'nuit')

def poser(piece, bm, teinte, angle=32):
    """range une matière dans une pièce mobile"""
    o = T.obj(teinte, bm, True); o.data.set_sharp_from_angle(angle=math.radians(angle)); c = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); r, g, b, ru, me = TEINTES[teinte]
    for d in c.data: d.color = (r, g, b, (ru + me) / 2)
    PIECES.setdefault(piece, []).append(o)
def B(): return bmesh.new()

# ------------------------------------------------------------------ A. machinerie : la roue tourne, la noria monte l'eau toute seule
def machinerie():
    plancher('A_fixe', 'chene')
    C1, C2, C3 = V((-.30, 0, .80)), V((.17, 0, .63)), V((.475, 0, .994)); yg = -.27
    b = B()                                                   # bâti : deux portiques en fer, paliers boulonnés
    for y in (-.36, .30):
        for x in (-.98, .86): bloc(b, (x, y, .70), .075, .06, 1.34, .008); bloc(b, (x, y, .07), .17, .13, .05, .008)
        bloc(b, (-.06, y, 1.36), 1.95, .06, .085, .008); bloc(b, (-.06, y, .115), 1.95, .05, .06, .008)
        for c in (C1, C2, C3): bloc(b, (c.x, y, (c.z + 1.36) / 2 if c.z > .9 else c.z / 2 + .05), .06, .045, abs(1.36 - c.z) if c.z > .9 else c.z, .008)
        for s in (-1, 1): T.tube(b, [V((-.06 + s * .92, y, 1.0)), V((-.06 + s * .62, y, 1.33))], .022, 8)
    for x in (-.98, .86): bloc(b, (x, -.03, 1.36), .07, .62, .07, .008)
    poser('A_fixe', b, 'fer')
    b = B()
    for y in (-.385, .325):
        for c in (C1, C2, C3): anneau(b, (c.x, y, c.z), [(.03, -.03), (.066, -.03), (.066, .03), (.03, .03)], 20); boulons(b, [(c.x + sx * .05, y - .03, c.z + sz * .05) for sx in (-1, 1) for sz in (-1, 1)], (0, -1, 0), .011)
    tuyaux = [([(-.80, .10, 1.62), (-.80, .10, 1.50), (-.74, .06, 1.46), (-.60, .02, 1.45)], .052), ([(.99, -.1, 0), (.99, -.1, .9), (.95, -.1, .98), (.80, -.1, 1.0), (.66, -.06, 1.01)], .034), ([(-1.02, .1, 0), (-1.02, .1, 1.62)], .03)]
    for P, r in tuyaux: T.tube(b, [V(p) for p in P], r, 14)
    for p, r in (((-.80, .10, 1.55), .07), ((.99, -.1, .5), .05), ((.99, -.1, .12), .05), ((-1.02, .1, .8), .046)): cyl(b, V(p) - V((0, 0, .02)), V(p) + V((0, 0, .02)), r, 14, .005)
    poser('A_fixe', b, 'cuivre')
    b = B(); bloc(b, (-.47, 0, 1.405), .30, .20, .018, .004); bloc(b, (-.47, -.10, 1.44), .30, .014, .075, .003); bloc(b, (-.47, .10, 1.44), .30, .014, .075, .003)      # goulotte
    for c, s in (((-.30, 0, .10), 1.0), ((.475, 0, .10), .46)):                      # bacs
        bloc(b, (c[0], -.20, .15), .74 * s, .02, .16, .005); bloc(b, (c[0], .20, .15), .74 * s, .02, .16, .005); bloc(b, (c[0] - .37 * s, 0, .15), .02, .42, .16, .005); bloc(b, (c[0] + .37 * s, 0, .15), .02, .42, .16, .005)
    poser('A_fixe', b, 'bronze')
    # roue à augets
    b = B(); n = 14
    for y in (-.13, .13):
        anneau(b, (0, y, 0), [(.565, -.014), (.62, -.014), (.62, .014), (.565, .014)], 56)
        for k in range(7): t = 2 * pi * k / 7; M = Matrix.Rotation(-t, 4, 'Y'); bloc(b, (.33, y, 0), .50, .024, .042, .006, M)
    anneau(b, (0, 0, 0), [(.03, -.17), (.085, -.17), (.085, .17), (.03, .17)], 22); poser('A_roue', b, 'cuivre')
    b = B()
    for k in range(n):
        t = 2 * pi * k / n; M = Matrix.Rotation(-t, 4, 'Y'); bloc(b, (.545, 0, .012), .15, .245, .014, .003, M @ Matrix.Translation((0, 0, 0))); bloc(b, (.60, 0, .055), .014, .245, .09, .003, M)
    poser('A_roue', b, 'chene')
    b = B(); cyl(b, (0, -.46, 0), (0, .38, 0), .03, 16, .005); poser('A_roue', b, 'acier')
    b = B(); engrenage(b, (0, yg, 0), .30, 24, .055, 5); poser('A_roue', b, 'laiton')
    b = B(); engrenage(b, (0, yg, 0), .20, 16, .055, 4); poser('A_pignon', b, 'bronze'); b = B(); cyl(b, (0, -.44, 0), (0, .36, 0), .03, 14, .005); poser('A_pignon', b, 'acier')
    b = B(); engrenage(b, (0, yg, 0), .275, 22, .055, 5); poser('A_couronne', b, 'laiton'); b = B(); cyl(b, (0, -.46, 0), (0, .38, 0), .03, 14, .005); poser('A_couronne', b, 'acier')
    b = B(); engrenage(b, (0, .02, 0), .135, 12, .07, 4); poser('A_couronne', b, 'fer')
    b = B(); engrenage(b, (0, .02, 0), .135, 12, .07, 4); poser('A_renvoi', b, 'fer')
    b = B(); bloc(b, (0, 0, -.045), .085, .13, .10, .012); cyl(b, (-.02, -.075, .0), (-.02, .075, .0), .014, 8); poser('A_godet', b, 'cuivre')     # un godet de la noria, répété
    # vanne à volant
    b = B(); tore(b, (0, 0, 0), (0, 1, 0), .13, .016, 32, 8)
    for k in range(5): t = 2 * pi * k / 5; cyl(b, (0, 0, 0), (.13 * math.cos(t), 0, .13 * math.sin(t)), .010, 8)
    cyl(b, (0, -.04, 0), (0, .16, 0), .022, 12, .004); poser('A_vanne', b, 'brique')
    return {'A_roue': C1, 'A_pignon': C2, 'A_couronne': C3, 'A_renvoi': V((.475, 0, .24)), 'A_vanne': V((.99, -.30, .72))}

# ------------------------------------------------------------------ B. archives : le meuble tourne, le bon tiroir s'ouvre, la fiche se lève
def archives():
    plancher('B_fixe', 'noyer')
    b = B(); tore(b, (0, 0, .055), (0, 0, 1), .74, .016, 56, 8); tore(b, (0, 0, .055), (0, 0, 1), .90, .012, 56, 6); poser('B_fixe', b, 'laiton')
    rang, nr, ap = .225, 5, .50; z0 = .17; larg = 2 * ap * T.T8
    b = B()                                                   # meuble octogonal
    for a, z in (((ap + .05), .06), ((ap + .05), .13), ): pass
    for (a0, h0), (a1, h1) in (((ap + .06, .06), (ap + .06, .15)), ((ap - .028, .15), (ap - .028, z0 + nr * rang)), ((ap + .06, z0 + nr * rang), (ap + .06, z0 + nr * rang + .06)), ((ap - .06, z0 + nr * rang + .06), (ap - .10, z0 + nr * rang + .11))):
        lo, hi = T.octa(b, a0, h0), T.octa(b, a1, h1)
        for j in range(8): b.faces.new((lo[j], lo[(j + 1) % 8], hi[(j + 1) % 8], hi[j]))
        b.faces.new(list(reversed(lo))); b.faces.new(hi)
    for k in range(8):
        M = T.face_matrix(k)
        for j in range(nr + 1): bloc(b, (0, -ap + .012, z0 + j * rang), larg - .01, .05, .020, .004, M)
        for s in (-1, 1): bloc(b, (s * (larg / 2 - .012), -ap + .012, z0 + nr * rang / 2), .024, .05, nr * rang, .004, M)
    poser('B_meuble', b, 'noyer')
    fa, la, et = B(), B(), B(); ouvert = (0, 3)
    def tiroir(bf, bl, be, M, z):
        bloc(bf, (0, -ap + .004, z), larg - .055, .03, rang - .036, .007, M); bloc(be, (0, -ap - .013, z + .035), .13, .006, .052, .001, M)
        bloc(bl, (0, -ap - .012, z + .035), .155, .008, .076, .002, M); cyl(bl, M @ V((0, -ap - .01, z - .045)), M @ V((0, -ap - .052, z - .045)), .017, 12, .004)
    for k in range(8):
        for j in range(nr):
            if (k, j) != ouvert: tiroir(fa, la, et, T.face_matrix(k), z0 + (j + .5) * rang)
    poser('B_meuble', fa, 'chene'); poser('B_meuble', la, 'laiton'); poser('B_meuble', et, 'papier')
    zt = z0 + (ouvert[1] + .5) * rang; I = Matrix(); fa, la, et = B(), B(), B(); tiroir(fa, la, et, I, zt)
    bloc(fa, (0, -ap + .21, zt - .075), larg - .08, .40, .014, .003); [bloc(fa, (s * (larg / 2 - .045), -ap + .21, zt - .035), .012, .40, .085, .003) for s in (-1, 1)]
    for i in range(15): bloc(et, (random.uniform(-.004, .004), -ap + .05 + i * .024, zt - .015 + random.uniform(-.006, .006)), larg - .12, .007, .10, .0)
    poser('B_tiroir', fa, 'chene'); poser('B_tiroir', la, 'laiton'); poser('B_tiroir', et, 'papier')
    b = B(); bloc(b, (0, 0, 0), larg - .12, .008, .17, .002); poser('B_fiche', b, 'papier')
    # échelle de bibliothèque sur rail et potence à loupe
    b = B()
    for x in (-.09, .09): T.tube(b, [V((-.74 + x * .72, -.42 - x * .7, .06)), V((-.62 + x * .72, -.32 - x * .7, 1.42))], .016, 8)
    for i in range(8): f = .07 + i * .125; c = V((-.74 + .12 * f, -.42 + .10 * f, .06 + 1.36 * f)); T.tube(b, [c - V((.065, -.063, 0)), c + V((.065, -.063, 0))], .011, 6)
    poser('B_fixe', b, 'chene')
    b = B(); cyl(b, (.80, -.30, .05), (.80, -.30, 1.46), .026, 14, .005); cyl(b, (.80, -.30, .05), (.80, -.30, .10), .085, 20, .01); sphere(b, (.80, -.30, 1.49), .042)
    poser('B_fixe', b, 'laiton')
    b = B(); T.tube(b, [V((.80, -.30, 1.22)), V((.62, -.52, 1.30)), V((.40, -.72, 1.26)), V((.22, -.80, 1.13))], .015, 8); tore(b, (.10, -.83, 1.04), (.15, 1, -.05), .135, .017, 36, 10); cyl(b, (.78, -.30, 1.17), (.82, -.30, 1.27), .045, 14, .006); poser('B_loupe', b, 'laiton')
    b = B(); anneau(b, (0, 0, 0), [(.0001, -.012), (.06, -.010), (.122, -.003), (.122, .003), (.06, .010), (.0001, .012)], 30)
    bmesh.ops.transform(b, matrix=Matrix.Translation((.10, -.83, 1.04)) @ V((0, 1, 0)).rotation_difference(V((.15, 1, -.05)).normalized()).to_matrix().to_4x4(), verts=b.verts); poser('B_verre', b, 'email')
    return {'B_fiche': V((0, -ap + .17, zt - .02))}

# ------------------------------------------------------------------ C. atelier : une page montée pièce par pièce, au format large et au format poche
def atelier():
    plancher('C_fixe', 'chene')
    X, Z, W, H = -.17, .80, 1.26, .98                        # grand châssis
    b = B()
    for s in (-1, 1): bloc(b, (X + s * (W / 2 + .03), 0, Z), .06, .085, H + .12, .01); bloc(b, (X, 0, Z + s * (H / 2 + .03)), W + .12, .085, .06, .01)
    for s in (-1, 1): bloc(b, (X + s * .42, .10, .20), .06, .06, .34, .008); bloc(b, (X + s * .42, .02, .075), .08, .62, .05, .008); T.tube(b, [V((X + s * .42, .30, .09)), V((X + s * .42, .07, .92))], .02, 8)
    boulons(b, [(X + sx * (W / 2 + .03), -.043, Z + sz * (H / 2 + .03)) for sx in (-1, 1) for sz in (-1, 0, 1)], (0, -1, 0), .018)
    x2, z2, w2, h2 = .84, .60, .30, .58                      # châssis de poche
    for s in (-1, 1): bloc(b, (x2 + s * (w2 / 2 + .02), -.28, z2), .04, .06, h2 + .08, .008); bloc(b, (x2, -.28, z2 + s * (h2 / 2 + .02)), w2 + .08, .06, .04, .008)
    bloc(b, (x2, -.24, .17), .05, .05, .24, .006); bloc(b, (x2, -.24, .065), .26, .24, .03, .006); poser('C_fixe', b, 'fer')
    b = B(); bloc(b, (X, .030, Z), W, .012, H, .002); bloc(b, (x2, -.262, z2), w2, .010, h2, .002); poser('C_fixe', b, 'nuit')
    b = B()                                                   # pont roulant
    for s in (-1, 1): bloc(b, (X + s * .80, .16, .80), .05, .06, 1.52, .008)
    bloc(b, (X, .16, 1.545), 1.72, .07, .075, .01); poser('C_fixe', b, 'bronze')
    b = B(); bloc(b, (0, .16, 1.545), .17, .15, .12, .012); cyl(b, (0, .06, 1.60), (0, .26, 1.60), .05, 18, .006); T.tube(b, [V((0, .16, 1.48)), V((0, .06, 1.44)), V((0, -.02, 1.40))], .012, 6); poser('C_chariot', b, 'cuivre')
    y = -.012
    def vis(nom, x, z, w, h, t, ep=.055, f=None):
        b = B(); bloc(b, (0, 0, 0), w, ep, h, .008); poser(nom, b, t)
        if f: q = B(); f(q, w, h, -ep / 2); poser(nom, q, f.__defaults__[0])
        return V((x, y, z))
    L, TT = X - W / 2, Z + H / 2; P = {}
    def lignes(q, w, h, y0, t='nuit'): [bloc(q, (-w * .5 + .03 + l / 2, y0 - .004, h * .5 - .045 - i * .058), l, .012, .026, .003) for i, l in enumerate((w * .82, w * .60))]
    def menu(q, w, h, y0, t='laiton'): bloc(q, (-w / 2 + .10, y0 - .004, 0), .12, .012, .03, .003); [bloc(q, (w / 2 - .08 - i * .10, y0 - .004, 0), .06, .012, .016, .002) for i in range(4)]
    def paysage(q, w, h, y0, t='vert'):
        for cx, r, z in ((-.12, .13, -.16), (.09, .19, -.20)):
            a = [q.verts.new((cx + r * math.cos(k * pi / 14), y0 - .012, z + r * math.sin(k * pi / 14))) for k in range(15)]; e = [q.verts.new((v.co.x, y0 + .004, v.co.z)) for v in a]; q.faces.new(a)
            for i in range(14): q.faces.new((a[i], a[i + 1], e[i + 1], e[i]))
    def texte(q, w, h, y0, t='vert'): [bloc(q, (-.5 * w + .03 + l / 2, y0 - .003, h / 2 - .035 - i * .036), l, .010, .012, .002) for i, l in enumerate([w * k for k in (.84, .78, .86, .52)][:max(1, int(h / .045))])]
    P['C_1'] = vis('C_1', X, TT - .055, W - .03, .085, 'email', f=menu)
    P['C_2'] = vis('C_2', L + .335, TT - .335, .63, .43, 'email', f=lignes)
    P['C_3'] = vis('C_3', L + .955, TT - .335, .575, .43, 'cuivre', f=paysage)
    P['C_4'] = vis('C_4', L + .215, TT - .765, .39, .37, 'email', f=texte); P['C_5'] = vis('C_5', L + .63, TT - .765, .40, .37, 'vert'); P['C_6'] = vis('C_6', L + 1.045, TT - .765, .39, .37, 'email', f=texte)
    P['C_7'] = vis('C_7', L + .165, TT - .475, .24, .085, 'brique', .075)
    b2 = B(); [bloc(b2, (x2 + dx, -.292, z2 + dz), w, .04, h, .005) for dx, dz, w, h in ((0, .255, .28, .045), (0, -.095, .28, .10))]; poser('C_poche', b2, 'email')
    b2 = B(); bloc(b2, (x2, -.292, z2 + .125), .28, .04, .19, .005); poser('C_poche', b2, 'cuivre'); b2 = B(); bloc(b2, (x2, -.297, z2 - .195), .28, .05, .06, .006); poser('C_poche', b2, 'brique'); b2 = B(); bloc(b2, (x2, -.292, z2 - .259), .28, .04, .045, .005); poser('C_poche', b2, 'vert')
    return P

# ------------------------------------------------------------------ D. balancier à vis : il frappe la médaille
def monogramme():
    """relief du monogramme, tiré du même tracé que le logo"""
    import re; src = open(os.path.join(HERE, '..', 'content', 'marque.ts')).read(); return {k: re.search(k + r"\s*=\s*['\"`]([^'\"`]+)", src).group(1) for k in ('TOUR', 'RIVIERE')}
def svg(d, ep, ech, cx, cy):
    """tracé SVG -> solide extrudé (courbes importées par Blender)"""
    import tempfile; f = tempfile.mktemp('.svg'); open(f, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg"><path d="{d}"/></svg>')
    av = set(bpy.data.objects); bpy.ops.import_curve.svg(filepath=f); N = [o for o in bpy.data.objects if o not in av]; bm = bmesh.new()
    for o in N:
        o.data.dimensions = '2D'; o.data.fill_mode = 'BOTH'; o.data.extrude = 1e-5; o.data.resolution_u = 5; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(o.matrix_world); bm.from_mesh(me); bpy.data.objects.remove(o)
    return bm
def balancier():
    plancher('D_fixe', 'noyer'); b = B()
    for a0, h0, a1, h1 in ((.62, 0, .62, .07), (.55, .07, .47, .13), (.40, .13, .40, .20)):
        lo, hi = T.octa(b, a0, h0), T.octa(b, a1, h1); [b.faces.new((lo[j], lo[(j + 1) % 8], hi[(j + 1) % 8], hi[j])) for j in range(8)]; b.faces.new(list(reversed(lo))); b.faces.new(hi)
    for s in (-1, 1):
        cyl(b, (s * .33, 0, .18), (s * .33, 0, .98), .058, 20, .008); cyl(b, (s * .33, 0, .19), (s * .33, 0, .235), .088, 20, .01); cyl(b, (s * .33, 0, .93), (s * .33, 0, .975), .088, 20, .01)
    bloc(b, (0, 0, 1.055), .86, .24, .17, .03); cyl(b, (0, 0, .95), (0, 0, 1.18), .115, 24, .014); poser('D_fixe', b, 'fer')
    b = B(); cyl(b, (0, 0, .19), (0, 0, .30), .17, 32, .014); cyl(b, (0, 0, .30), (0, 0, .325), .135, 32, .006); [sphere(b, (s * .33, 0, 1.165), .042, 12, 8) for s in (-1, 1)]; poser('D_fixe', b, 'bronze')
    b = B(); cyl(b, (0, 0, -.62), (0, 0, .30), .048, 20, .006); P = [V((math.cos(t) * .052, math.sin(t) * .052, -.56 + t * .0062)) for t in [k * pi / 9 for k in range(200)]]; T.tube(b, P, .013, 6); poser('D_vis', b, 'acier')
    b = B(); cyl(b, (0, 0, -.74), (0, 0, -.60), .115, 26, .014); cyl(b, (0, 0, .24), (0, 0, .345), .08, 20, .012); T.tube(b, [V((-.80, 0, .29)), V((0, 0, .29)), V((.80, 0, .29))], .024, 12); poser('D_vis', b, 'bronze')
    b = B(); [sphere(b, (s * .84, 0, .29), .105, 24, 16) for s in (-1, 1)]; poser('D_vis', b, 'laiton')
    b = B(); cyl(b, (0, 0, 0), (0, 0, .03), .125, 48, .006); tore(b, (0, 0, .03), (0, 0, 1), .112, .007, 48, 6); poser('D_medaille', b, 'laiton')
    try:
        m = monogramme(); bm = bmesh.new()
        for d in m.values(): q = svg(d, 0, 1, 0, 0); me = bpy.data.meshes.new('t'); q.to_mesh(me); q.free(); bm.from_mesh(me)
        xs = [v.co.x for v in bm.verts]; ys = [v.co.y for v in bm.verts]; e = .145 / max(max(xs) - min(xs), max(ys) - min(ys)); c = V(((max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, 0))
        bmesh.ops.transform(bm, matrix=Matrix.Diagonal((e, e, 1, 1)) @ Matrix.Translation(-c), verts=bm.verts); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
        haut = [f for f in bm.faces if f.normal.z > .5 or True]; r = bmesh.ops.extrude_face_region(bm, geom=haut); bmesh.ops.translate(bm, verts=[g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)], vec=(0, 0, .012)); bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, .029)); poser('D_medaille', bm, 'cuivre')
    except Exception as x: print('monogramme :', x)
    return {'D_vis': V((0, 0, 1.24)), 'D_medaille': V((0, 0, .325))}

# ------------------------------------------------------------------ occlusion par sommet, assemblage, export
def occlusion(objs, rayons=40, portee=.55):
    random.seed(3); D = []
    for i in range(rayons): z = (i + .5) / rayons; a = i * 2.39996; r = math.sqrt(1 - z * z); D.append(V((r * math.cos(a), r * math.sin(a), z)))
    dg = bpy.context.evaluated_depsgraph_get(); vs, fs = [], []
    for o in objs:
        n = len(vs); vs += [o.matrix_world @ v.co for v in o.data.vertices]; fs += [[n + i for i in p.vertices] for p in o.data.polygons]
    t = BVHTree.FromPolygons(vs, fs)
    for o in objs:
        c = o.data.color_attributes['Col']
        for v, d in zip(o.data.vertices, c.data):
            p = o.matrix_world @ v.co; n = v.normal; q = V((0, 0, 1)).rotation_difference(n); s = 0
            for w in D:
                h = t.ray_cast(p + n * .004, q @ w, portee)[3]; s += 1 if h is None else (h / portee) ** .8
            k = .18 + .82 * (s / rayons) ** 1.15; d.color = (d.color[0] * k, d.color[1] * k, d.color[2] * k, d.color[3])

def assembler():
    out = {}
    for f, dz in ((machinerie, 0), (archives, 0), (atelier, 0), (balancier, 0)):
        PIECES.clear(); pivots = f(); objs = []
        for nom, L in PIECES.items():
            me = bpy.data.meshes.new(nom); o = L[0]
            for x in bpy.context.selected_objects: x.select_set(False)
            for x in L: x.select_set(True)
            bpy.context.view_layer.objects.active = o
            if len(L) > 1: bpy.ops.object.join()
            o.name = nom; o.location = v = pivots.get(nom, V()); o['pivot'] = [v[0], v[2], -v[1]]; objs.append(o)      # pivot en repère glTF : la compression le perdrait
        bpy.context.view_layer.update(); occlusion(objs); out[f.__name__] = objs
        print(f.__name__, sum(len(p.vertices) - 2 for o in objs for p in o.data.polygons), 'triangles', [o.name for o in objs], flush=True)
    return out

if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'apercu'; S = assembler()
    if mode == 'apercu':
        m = bpy.data.materials.new('m'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; a = N.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; L.new(a.outputs[0], b.inputs['Base Color'])
        g = N.new('ShaderNodeMath'); g.operation = 'GREATER_THAN'; g.inputs[1].default_value = .5; L.new(a.outputs[1], g.inputs[0]); L.new(g.outputs[0], b.inputs['Metallic'])
        q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = 2; L.new(a.outputs[1], q.inputs[0]); h = N.new('ShaderNodeMath'); h.operation = 'MULTIPLY'; h.inputs[1].default_value = -1; L.new(g.outputs[0], h.inputs[0]); L.new(h.outputs[0], q.inputs[2]); L.new(q.outputs[0], b.inputs['Roughness'])
        for i, (k, objs) in enumerate(S.items()):
            for o in objs: o.data.materials.clear(); o.data.materials.append(m); o.location.x += i * 2.7
        T.scene.view_settings.exposure = .2; T.preview(os.environ.get('PNG', '/tmp/salles.png'), (4.05, -13, 3.0), (4.05, 0, .74), 42, (1500, 420), 20)
    else:
        P = os.path.join(T.OUT, 'salles_brut.glb'); objs = [o for L in S.values() for o in L]
        for o in bpy.data.objects: o.select_set(o in objs)
        bpy.ops.export_scene.gltf(filepath=P, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_animations=False, export_texcoords=False, export_extras=True); print(os.path.getsize(P) // 1024, 'ko')
