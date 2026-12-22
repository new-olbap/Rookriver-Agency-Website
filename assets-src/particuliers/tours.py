"""Sept petites tours d'échecs faites avec les objets d'un projet, une table, et quelques objets seuls.
Même caméra et même soleil pour tous : tours.py <travail|emploi|evenement|activite|vente|temps|idee|table|tasse|carnet|bougie|photo-NOM> <sortie.png> [pixels] [échantillons]
Unités : le pied d'une tour fait 2 de large, elle monte à 3,4. x à droite, y au fond, z en haut."""
import sys, os, math, random
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
QUOI, SORTIE = sys.argv[1], sys.argv[2]; PX = int(sys.argv[3]) if len(sys.argv) > 3 else 400; SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 24
from outils import *
from mathutils import Euler, noise
random.seed(7); pi = math.pi; V = Vector
R = random.uniform; T = Matrix.Translation; RZ = lambda a: Matrix.Rotation(a, 4, 'Z'); RX = lambda a: Matrix.Rotation(a, 4, 'X'); RY = lambda a: Matrix.Rotation(a, 4, 'Y')

# ---------------------------------------------------------------- matières
def lin(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x < .04 else ((x + .055) / 1.055) ** 2.4 for x in v)
def mat(nom, coul, rug=.6, fonce=None, ech=8, relief=0., dist=.02, metal=0, sheen=0, etir=(1, 1, 1), sss=0, vernis=0):
    if nom in bpy.data.materials: return bpy.data.materials[nom]
    m, t, b = noeuds(nom); c = lin(coul); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    if vernis: b.inputs['Coat Weight'].default_value = vernis; b.inputs['Coat Roughness'].default_value = .12
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.3, .16, .08); b.inputs['Subsurface Scale'].default_value = .25
    if fonce or relief:
        co = N(t, 'ShaderNodeTexCoord').outputs['Object']; al = N(t, 'ShaderNodeObjectInfo').outputs['Random']
        dec = N(t, 'ShaderNodeVectorMath', operation='ADD'); t.links.new(etire(t, co, etir), dec.inputs[0]); t.links.new(calc(t, 'MULTIPLY', al, 40.), dec.inputs[1])
        g = bruit(t, dec.outputs[0], ech, 8, .62)
        if fonce: t.links.new(rampe(t, g, (.3, lin(fonce)), (.68, c)), b.inputs['Base Color'])
        if relief: bp = N(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = relief; bp.inputs['Distance'].default_value = dist; t.links.new(g, bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal'])
    return m
BLANC = lambda: mat('blanc', 'f3efe6', .7, 'e6dfd2', 5, .12)
CREME = lambda: mat('creme', 'e9dcc3', .75, 'd8c7a8', 5, .15)
KRAFT = lambda: mat('kraft', 'c79a68', .82, 'a97c4d', 9, .35, .012, etir=(1, 1, .3))
KRAFT2 = lambda: mat('kraft2', 'b4804f', .85, '94643a', 9, .35, .012, etir=(1, 1, .3))
VERT = lambda: mat('vert', '6fae9b', .55, '5a9785', 6, .1)
OXYDE = lambda: mat('oxyde', '1f6355', .5, '184f44', 6, .12)
CUIVRE = lambda: mat('cuivre', 'dd8f67', .28, 'b96a44', 12, .05, metal=1)
ACIER = lambda: mat('acier', 'c3cac9', .28, '9aa3a2', 14, .06, metal=1)
HETRE = lambda: mat('hetre', 'dcb487', .5, 'b98755', 5, .15, etir=(9, 9, .7))
NOYER = lambda: mat('noyer', '8a5a38', .5, '5e3820', 5, .18, etir=(9, 9, .7))
FICELLE = lambda: mat('ficelle', 'e8d3a8', .9, 'b99c66', 60, .5)
CUIR = lambda: mat('cuir', '8a4a2a', .55, '6c351b', 22, .3)

def imprime(nom, px, sx, sy, plan='xz', rug=.55, dos='f3efe6'):
    """une image dessinée au pixel, posée à plat sur une face ; les tranches gardent la couleur du papier"""
    h, w = px.shape[:2]; im = bpy.data.images.new(nom, w, h); im.colorspace_settings.name = 'sRGB'
    a = np.ones((h, w, 4), np.float32); a[..., :3] = px[::-1]; im.pixels.foreach_set(a.ravel()); im.pack()
    m, t, b = noeuds(nom); co = N(t, 'ShaderNodeTexCoord').outputs['Object']; s = N(t, 'ShaderNodeSeparateXYZ'); t.links.new(co, s.inputs[0])
    c = N(t, 'ShaderNodeCombineXYZ'); t.links.new(calc(t, 'MULTIPLY_ADD', s.outputs[0], 1 / sx, .5), c.inputs[0]); t.links.new(calc(t, 'MULTIPLY_ADD', s.outputs['xyz'.index(plan[1])], 1 / sy, .5), c.inputs[1])
    i = N(t, 'ShaderNodeTexImage', extension='EXTEND'); i.image = im; t.links.new(c.outputs[0], i.inputs[0]); t.links.new(i.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rug; b.inputs['Coat Weight'].default_value = .25
    return m
H = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
def vue(k, w=300, h=300, bord=.07):
    """paysages d'exemple : ciel, soleil, collines, eau"""
    r = np.random.default_rng(k); ciel, bas, sol, col = [('8fc3b1', 'f3d2ba', 'fff3dc', '1f6355'), ('dd8f67', 'f6d9b0', 'fff3dc', '7c3c20'), ('5f9d90', 'd3e6dd', 'ffffff', '0b2320'), ('f0b189', 'f8e4c8', 'dd8f67', '5b7f70')][k % 4]
    Y, X = np.mgrid[0:h, 0:w]; u, v = X / w, Y / h; p = H(ciel) + (H(bas) - H(ciel)) * (v[..., None] ** .8)
    cx, cy = r.uniform(.25, .75), r.uniform(.3, .5); d = np.hypot(u - cx, (v - cy) * h / w); p = np.where((d < .11)[..., None], H(sol), p)
    for j in range(4):
        base = .5 + j * .12; y = base + .07 * np.sin(u * r.uniform(4, 9) + r.uniform(0, 6)) + .025 * np.sin(u * r.uniform(18, 30) + j); p = np.where((v > y)[..., None], H(bas) + (H(col) - H(bas)) * (.35 + .2 * j), p)
    e = np.minimum(np.minimum(u, 1 - u) * w, np.minimum(v, 1 - v) * h) < bord * w; return np.where(e[..., None], H('f6f2ea'), p)
def page(w=300, h=420, titre='1f6355', k=0):
    r = np.random.default_rng(k); p = np.ones((h, w, 3)) * H('f6f2ea'); y = int(h * .08); p[y:y + 26, 26:int(w * .62)] = H('0b2320'); p[y + 36:y + 44, 26:int(w * .42)] = H(titre); y += 74
    while y < h - 24:
        if r.random() < .16: y += 12; p[y:y + 9, 26:int(w * .4)] = H(titre); y += 20
        p[y:y + 4, 26:int(w * r.uniform(.62, .92))] = H('5b6a65'); y += 12
    return p

# ---------------------------------------------------------------- formes
def pave(m, sx, sy, sz, x=0, y=0, z=0, rot=0., ch=.02, seg=2, M=None, voile=0):
    """boîte chanfreinée, z = dessous"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.transform(Matrix.Diagonal((sx, sy, sz, 1)))
    if voile:                                                             # carton et papier ne sont jamais tout à fait plans
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=10, use_grid_fill=True); g = V((R(0, 90), R(0, 90), R(0, 90)))
        for v in bm.verts: v.co += noise.noise_vector(v.co * 1.3 + g) * voile
    o = mesh('p', bm, m, min(ch, sz * .45), bool(voile)); o.modifiers and setattr(o.modifiers[0], 'segments', seg)
    o.matrix_world = M @ T((0, 0, sz / 2)) if M else T((x, y, z + sz / 2)) @ RZ(rot); return o
def tour(m, prof, n=72, f=None, M=Matrix(), smooth=True, bouts=True):
    """pièce tournée ; f(angle, rayon, z) déforme le rayon"""
    bm = bmesh.new(); L = [[bm.verts.new(((q := f(2 * pi * k / n, r, z) if f else r) * math.cos(2 * pi * k / n), q * math.sin(2 * pi * k / n), z)) for k in range(n)] for r, z in prof]
    for a, b in zip(L, L[1:]):
        for k in range(n): bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
    if bouts: bm.faces.new(L[0]); bm.faces.new(L[-1])
    o = mesh('t', bm, m, 0, smooth); smooth and o.data.set_sharp_from_angle(angle=math.radians(38)); o.matrix_world = M; return o
def cyl(m, r, h, x=0, y=0, z=0, ch=.015, n=48, M=None): return tour(m, [(r - ch, 0), (r - ch * .3, ch * .3), (r, ch), (r, h - ch), (r - ch * .3, h - ch * .3), (r - ch, h)], n, M=M or T((x, y, z)))
def corde(P, r, m, brins=3, pas=.1, ferme=False):
    """fil fait de brins tordus : la torsion est de la vraie géométrie"""
    D = []
    for a, b in zip(P, P[1:]):
        n = max(1, int((V(b) - V(a)).length / .012)); D += [V(a).lerp(V(b), i / n) for i in range(n)]
    D.append(V(P[-1])); c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r * .58; c.bevel_resolution = 2; c.use_fill_caps = True
    for b in range(brins):
        s = c.splines.new('POLY'); s.points.add(len(D) - 1); L = 0
        for i, p in enumerate(D):
            t = (D[min(i + 1, len(D) - 1)] - D[max(i - 1, 0)]).normalized(); u = t.orthogonal().normalized() if abs(t.z) > .95 else t.cross(V((0, 0, 1))).normalized(); w = t.cross(u)
            if i: L += (p - D[i - 1]).length
            a = 2 * pi * (L / pas + b / brins); s.points[i].co = (*(p + (u * math.cos(a) + w * math.sin(a)) * r * (.5 if brins > 1 else 0)), 1)
    o = bpy.data.objects.new('c', c); scene.collection.objects.link(o); c.materials.append(m); return o
def pile(m, n, w, d, ep, z, jeu=.03, tour_=.05, trou=()):
    """n feuilles l'une sur l'autre, posées à la main"""
    ms = m if isinstance(m, list) else [m]
    for i in range(n): pave(ms[i % len(ms)], w * R(.985, 1.01), d * R(.985, 1.01), ep * .93, R(-jeu, jeu), R(-jeu, jeu), z + i * ep, R(-tour_, tour_), ep * .2, 1)
    return z + n * ep
def noeud(x, y, z, k=1., m=None, a=0.):
    """rosette de ficelle"""
    M = T((x, y, z)) @ RZ(a) @ Matrix.Scale(k, 4)
    for s in (-1, 1):
        corde([M @ V((s * .3 * math.sin(t) * (.6 + .4 * math.sin(t)), .1 * math.cos(t) * math.sin(t) * 2, .015 + .09 * math.sin(t))) for t in [pi * i / 24 for i in range(25)]], .02 * k, m or FICELLE(), pas=.07)
        corde([M @ V(p) for p in ((0, 0, .02), (s * .1, -.08, .03), (s * .2, -.2, .012), (s * .24, -.3, .008))], .018 * k, m or FICELLE(), pas=.07)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=.04 * k); o = mesh('n', bm, m or FICELLE(), 0, True); o.location = M @ V((0, 0, .03))
def ficele(w, d, h, z, M=Matrix(), r=.016, rosette=1., cx=0, cy=0):
    """ficelle en croix autour d'une boîte"""
    e = r * .6; a, b = w / 2 + e, d / 2 + e
    corde([M @ V(p) for p in ((cx, -b, z), (cx, -b, z + h + e), (cx, b, z + h + e), (cx, b, z))], r, FICELLE()); corde([M @ V(p) for p in ((-a, cy, z), (-a, cy, z + h + e), (a, cy, z + h + e), (a, cy, z))], r, FICELLE())
    if rosette: p = M @ V((cx, cy, z + h + e)); noeud(p.x, p.y, p.z, rosette, a=.4)
def enveloppe(w, h, ep, M, m, sceau=True, rabat=None):
    """debout : face vers -y, bas en z = 0"""
    pave(m, w, ep, h, M=M, ch=.006, seg=1)
    bm = bmesh.new(); P = [(-w / 2, h - .004), (w / 2, h - .004), (.02, h * .42), (-.02, h * .42)]; A = [bm.verts.new((x, -ep / 2 - .004 - (.01 if z < h * .5 else 0), z)) for x, z in P]; B = [bm.verts.new((x, -ep / 2 + .002, z)) for x, z in P]
    bm.faces.new(A); bm.faces.new(B[::-1]); [bm.faces.new((A[i], B[i], B[(i + 1) % 4], A[(i + 1) % 4])) for i in range(4)]; o = mesh('r', bm, rabat or m, .003); o.matrix_world = M
    if sceau: cyl(mat('cire', 'c4623c', .35, 'a94c2a', 12, .3), min(w, h) * .13, .02, ch=.008, n=20, M=M @ T((0, -ep / 2 - .008, h * .46)) @ RX(pi / 2))
CARRE = [(x, y) for x in (-1, 0, 1) for y in (-1, 0, 1) if (x, y) != (0, 0)]
ROND = [pi / 8 + k * pi / 4 for k in range(8)]

# ---------------------------------------------------------------- objets seuls, réemployés dans les tours
def tasse(M, r=.5, h=.52, m=None, anse=0., dedans=True):
    m = m or mat('email', 'eef1ea', .22, 'e2e7df', 6, .03, vernis=.6); e = r * .09
    tour(m, [(r * .8, 0), (r * .84, .015), (r * .9, .04), (r * .985, h * .3), (r, h * .97), (r - e * .3, h), (r - e * .8, h), (r - e, h * .97), (r - e * 1.05, h * .3), (r * .72, .05)], 80, M=M)
    tour(mat('lisere', '1f6355', .3, vernis=.5), [(r - e * .1, h * .965), (r + .006, h * .975), (r - e * .2, h + .008), (r - e * .8, h + .008), (r - e * 1.02, h * .975), (r - e * .9, h * .965)], 80, M=M, bouts=False)
    if dedans: tour(mat('cafe', '7a4526', .12), [(r - e, h * .74), (.01, h * .74)], 60, M=M, bouts=False)
    c = bpy.data.curves.new('a', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r * .085; c.bevel_resolution = 5; s = c.splines.new('NURBS'); P = [(.93, .8), (1.25, .86), (1.56, .72), (1.5, .4), (1.2, .2), (.9, .24)]; s.points.add(len(P) - 1)
    for p, (x, z) in zip(s.points, P): p.co = (x * r, 0, z * h, 1)
    s.order_u = 4; s.use_endpoint_u = True; s.resolution_u = 10; o = bpy.data.objects.new('a', c); scene.collection.objects.link(o); c.materials.append(m); o.matrix_world = M @ RZ(anse)
def carnet(M, w, d, ep, m, elastique=None):
    """couverture débordante, dos rond, tranche de pages, ruban"""
    pave(m, w, d, .03, M=M, ch=.012); pave(m, w, d, .03, M=M @ T((0, 0, ep - .03)), ch=.012); pave(mat('tranche', 'f0e8d6', .85, 'cbbfa5', 9, .5, .01, etir=(.2, .2, 40)), w - .08, d - .08, ep - .055, M=M @ T((.0, .0, .028)), ch=.004)
    cyl(m, ep / 2, d, ch=.01, n=24, M=M @ T((-w / 2 + ep * .12, d / 2, ep / 2)) @ RX(pi / 2) @ Matrix.Diagonal((.45, 1, 1, 1)))
    if elastique: pave(elastique, .045, d + .02, ep + .02, M=M @ T((w * .33, 0, -.01)), ch=.012)
def bougie(M, r, h, m, flamme=True, coule=True):
    k = R(0, 9); tour(m, [(r * .98, 0), (r, .02), (r, h * .9), (r * .985, h - .01), (r * .9, h + .008), (r * .74, h - .015), (r * .3, h - .035)], 40, f=(lambda a, q, z: q * (1 + (.05 * max(0, math.sin(a * 3 + k)) * (z / h) ** 2 if q > r * .9 else 0))) if coule else None, M=M)
    cyl(mat('meche', '2a1c14', .9), .012, .09, M=M @ T((0, 0, h - .04)), ch=.003, n=8)
    if not flamme: return
    n = 'flamme'
    if n not in bpy.data.materials:
        f, t, b = noeuds(n); b.inputs['Base Color'].default_value = (1, .6, .2, 1); b.inputs['Emission Color'].default_value = (1, .52, .16, 1); b.inputs['Emission Strength'].default_value = 7
    tour(bpy.data.materials[n], [(.004, 0), (.03, .03), (.042, .07), (.034, .12), (.016, .18), (.002, .23)], 16, M=M @ T((R(-.004, .004), 0, h + .03)) @ RY(R(-.06, .06)))
def cadran(px=420):
    p = np.ones((px, px, 3)) * H('f4efe2'); Y, X = np.mgrid[0:px, 0:px] / px - .5; r, a = np.hypot(X, Y), np.arctan2(X, -Y)
    for k in range(60):
        g = k % 5 == 0; u = X * math.cos(2 * pi * k / 60) + Y * math.sin(2 * pi * k / 60); w = X * math.sin(2 * pi * k / 60) - Y * math.cos(2 * pi * k / 60); p[(abs(u) < (.011 if g else .004)) & (w > (.34 if g else .4)) & (w < .44)] = H('0b2320')
    return p
def aiguilles(M, r, h=10, mn=9):
    for a, l, e in ((h * 30 + mn / 2, .5, .055), (mn * 6, .76, .038)): pave(mat('aiguille', '0b2320', .4), e * r, .012, l * r, M=M @ T((0, -.012, 0)) @ RY(math.radians(a)) @ T((0, 0, -.08 * r)), ch=.004)
    cyl(CUIVRE(), .06 * r, .03, ch=.008, n=20, M=M @ T((0, -.004, 0)) @ RX(pi / 2))
def reveil(M, r=.5, m=None):
    """réveil à deux cloches, cadran vers -y, posé en z = 0"""
    m = m or VERT(); c = M @ T((0, 0, r * 1.22)) ; F = c @ RX(pi / 2); d = r * .62
    tour(m, [(r * .6, -d), (r * .92, -d * .95), (r, -d * .7), (r, d * .02), (r * 1.03, d * .08), (r * 1.03, d * .2), (r * .93, d * .24), (r * .9, d * .1), (.01, d * .1)], 72, M=F)
    tour(CUIVRE(), [(r * .9, d * .12), (r * .93, d * .245), (r * .985, d * .25), (r * 1.0, d * .2)], 72, M=F, bouts=False)
    pave(imprime('cadran', cadran(), 1.8 * r, 1.8 * r), 1.8 * r, .01, 1.8 * r, M=c @ T((0, -d * .115, -.9 * r)), ch=.001); aiguilles(c @ T((0, -d * .14, 0)), r)
    for s in (-1, 1):
        B = c @ T((0, d * .4, 0)) @ RY(s * .62) @ T((0, 0, r * 1.06)); cyl(ACIER(), r * .05, r * .12, M=B @ T((0, 0, -r * .06)), ch=.004, n=12)
        tour(CUIVRE(), [(r * .4, .02), (r * .41, .04), (r * .37, r * .16), (r * .24, r * .27), (r * .08, r * .31), (.01, r * .315)], 40, M=B)
        cyl(ACIER(), r * .055, r * .5, M=c @ T((0, d * .4, 0)) @ RY(pi - s * .55) @ T((0, 0, r * .92)), ch=.01, n=14)
    P = [c @ V((r * .16 * math.cos(t) , d * .4, r * 1.3 + r * .28 * math.sin(t))) for t in [pi * i / 16 for i in range(17)]]; corde(P, .02, ACIER(), 1)

# ---------------------------------------------------------------- les sept tours
def travail():
    ph = [imprime(f'vue{k}', vue(k, 300, 300 if k != 2 else 240), 1, 1, 'xy') for k in range(4)]
    toile = mat('toile', '1f6355', .8, '17493f', 90, .35, .008); pave(toile, 2.06, 2.06, .30, 0, 0, 0, .02, .025); pave(toile, 2.12, 2.12, .12, 0, 0, .27, .02, .025); pave(CREME(), .62, .012, .15, 0, -1.035, .06, .02, .004)
    z = pile([BLANC(), BLANC(), CREME()], 7, 1.74, 1.74, .022, .39, .03, .06)
    for k in range(4):                                                     # tirages en vrac sur l'épaule de la tour
        a = k * pi / 2 + .5; M = T((.52 * math.cos(a - .9), .52 * math.sin(a - .9), z + .004 * k)) @ RZ(a + R(-.3, .3)); o = pave(ph[k], 1, 1, .02, M=M, ch=.003, seg=1); o.matrix_world = M @ T((0, 0, .01)) @ Matrix.Diagonal((.86, .86, 1, 1))
    z += .035; z = pile([BLANC(), BLANC(), CREME(), BLANC(), mat('tirage', 'dd8f67', .5), BLANC(), BLANC(), mat('noir', '14211e', .5), BLANC(), VERT()], 70, 1.08, 1.08, .026, z, .022, .07)
    z = pile([BLANC(), CREME()], 4, 1.3, 1.3, .026, z, .02, .05); pave(toile, 1.56, 1.56, .2, 0, 0, z, .03, .022); z += .2
    dia = mat('dia', 'f1ede2', .5, 'e2dccd', 8, .1); film = [mat('film0', 'dd8f67', .15, vernis=1), mat('film1', '1f6355', .15, vernis=1), mat('film2', 'e9b98f', .15, vernis=1)]
    for x, y in CARRE:                                                     # créneaux : diapositives empilées
        px, py, zz = x * .56, y * .56, z
        for i in range(12): pave([dia, dia, dia, mat('dia2', '8fc3b1', .5)][i % 4], .41, .41, .031, px + R(-.012, .012), py + R(-.012, .012), zz + i * .034, R(-.07, .07), .007, 1)
        pave(film[(x + y * 2) % 3], .27, .19, .006, px, py, zz + 12 * .034, R(-.07, .07), .001, 1)
    for k, (x, a, l) in enumerate(((-.72, .28, .78), (.98, -.35, .62))):    # deux tirages appuyés contre le pied
        i = imprime(f'debout{k}', vue(k + 1, 360, 300), l * 1.2, l); M = T((x, -1.42 + .1 * k, .0)) @ RZ(a) @ RX(-.42); o = pave(i, l * 1.2, .018, l, M=M, ch=.004, seg=1)
def emploi():
    kr, bl, ve = KRAFT(), BLANC(), mat('envelo', '9ccabb', .75, '8bbbab', 5, .12); z = 0
    for i, (m, w) in enumerate(((kr, 2.1), (bl, 2.02), (ve, 2.06), (bl, 1.98), (kr, 2.02), (bl, 1.94), (ve, 1.9), (bl, 1.92))):
        ep = .062; enveloppe(w, w * .97, ep, T((R(-.03, .03), w * .485, z + ep / 2)) @ RZ(R(-.045, .045)) @ RX(pi / 2) @ T((0, 0, 0)), m, i == 7); z += ep + .004
    # un CV plié en accordéon, roulé en colonne : chaque pli est une cannelure
    cv, t, b = noeuds('cv'); co = N(t, 'ShaderNodeTexCoord').outputs['Object']; s = N(t, 'ShaderNodeSeparateXYZ'); t.links.new(co, s.inputs[0])
    li = calc(t, 'LESS_THAN', calc(t, 'FRACT', calc(t, 'MULTIPLY', s.outputs[2], 13.)), .3); gr = bruit(t, etire(t, co, (2.2, 2.2, 13)), 1.4, 1, .4); f = calc(t, 'MULTIPLY', li, calc(t, 'GREATER_THAN', gr, .47)); f = calc(t, 'MULTIPLY', f, calc(t, 'LESS_THAN', s.outputs[2], 1.42)); f = calc(t, 'MULTIPLY', f, calc(t, 'GREATER_THAN', s.outputs[2], .14))
    t.links.new(mele(t, f, lin('f5f1e8'), lin('3e5a52')), b.inputs['Base Color']); b.inputs['Roughness'].default_value = .75; b.inputs['Subsurface Weight'].default_value = .15; b.inputs['Subsurface Scale'].default_value = .05
    n = 26; pli = lambda pr, am, m, zz: tour(m, pr, n * 2, f=lambda a, q, h: q * (1 + (am if round(a * n / pi) % 2 else -am)), M=T((0, 0, zz)), smooth=False)
    pli([(.86, 0), (.86, .02), (.74, .16), (.74, .18)], .07, ve, z); z += .12
    pli([(.70, 0), (.66, .35), (.60, 1.1), (.60, 1.56)], .085, cv, z); z += 1.5
    pli([(.64, 0), (.70, .05), (.96, .3), (.97, .32)], .06, bl, z); z += .28
    cyl(kr, .97, .05, z=z, ch=.012, n=8, M=T((0, 0, z)) @ RZ(pi / 8)); z += .05
    for k, a in enumerate(ROND): enveloppe(.5, .4, .1, T((.78 * math.cos(a), .78 * math.sin(a), z)) @ RZ(a + pi / 2) @ RX(-.03), [bl, kr, ve, bl][k % 4])
    corde([V((.715 * math.cos(2 * pi * i / 60), .715 * math.sin(2 * pi * i / 60), 1.5)) for i in range(61)], .018, mat('fil cuivre', 'c4623c', .8), pas=.08)
    pave(imprime('page', page(), 1.0, 1.4, 'xy'), 1.0, 1.4, .012, 1.18, -.5, .0, -.32, .002, 1)
def evenement():
    gl = mat('glacage', 'f6eee2', .42, 'efe4d4', 7, .16, .02, sss=.25); ros = mat('glacage rose', 'eab79a', .42, 'dfa384', 7, .1, .02, sss=.25); ru = mat('ruban', '4f9583', .32, sheen=.4); per = mat('perle', 'fbf5ea', .35, sss=.2)
    def etage(r, h, z, m): k = R(0, 9); tour(m, [(r * .985, 0), (r, .03), (r, h - .07), (r * .985, h - .025), (r * .94, h), (.01, h)], 128, f=lambda a, q, y: q * (1 + .004 * math.sin(a * 9 + k + y * 14)), M=T((0, 0, z)))
    def perles(r, z, q, m=None):
        n = round(2 * pi * r / (q * 1.75)); bm = bmesh.new()
        for i in range(n): a = 2 * pi * i / n; bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=q * R(.94, 1.06), matrix=T((r * math.cos(a), r * math.sin(a), z)))
        mesh('perles', bm, m or per, 0, True)
    def coulure(r, z, m):                                                   # nappage qui déborde, lobes irréguliers
        L = [R(.1, .34) for _ in range(22)]; d = lambda a: (lambda x: L[int(x) % 22] * math.sin(pi * (x % 1)) ** .7)(a / (2 * pi) * 22)
        bm = bmesh.new(); n = 264; G = [[] for _ in range(6)]
        for i in range(n):
            a = 2 * pi * i / n; q = d(a); e = .035
            for j, (rr, zz) in enumerate(((r * .5, .03), (r - .02, .03), (r + e * .8, 0), (r + e, -.04 - q * .6), (r + e * .9, -.05 - q), (r - .01, -.07 - q))): G[j].append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), z + zz)))
        for p, q in zip(G, G[1:]): [bm.faces.new((p[i], p[(i + 1) % n], q[(i + 1) % n], q[i])) for i in range(n)]
        bm.faces.new(G[0]); mesh('nappage', bm, m, 0, True)
    tour(CUIVRE(), [(.86, 0), (.84, .03), (.7, .06), (.7, .09), (1.02, .14), (1.08, .16), (1.08, .19), (1.05, .2), (.01, .2)], 96)
    etage(1.0, .5, .2, gl); perles(1.0, .235, .045); cyl(ru, 1.008, .13, z=.36, ch=.01, n=128); coulure(.99, .705, ros)
    etage(.72, .42, .7, gl); perles(.72, .755, .04)
    etage(.6, 1.0, 1.12, gl); perles(.6, 1.16, .036); cyl(ru, .607, .16, z=1.5, ch=.01, n=96)
    # guirlandes de glaçage
    for k in range(8):
        a0 = k * pi / 4; corde([V((.625 * math.cos(a0 + pi / 4 * t), .625 * math.sin(a0 + pi / 4 * t), 2.0 - .15 * math.sin(pi * t))) for t in [i / 14 for i in range(15)]], .022, per, 2, .09)
    tour(gl, [(.6, 0), (.66, .04), (.86, .16), (.9, .2)], 128, M=T((0, 0, 2.1))); etage(.9, .28, 2.28, gl); perles(.9, 2.33, .038); perles(.8, 2.575, .032)
    for a in ROND: bougie(T((.68 * math.cos(a), .68 * math.sin(a), 2.55)), .15, .38, [ros, gl][round(a * 8 / pi) // 2 % 2])
    rs = mat('fruit', 'a8371f', .25, '7f2410', 8, .1, vernis=.5); fe = mat('feuille', '2f6b52', .5, '234f3d', 10, .2)
    for a, r, z in ((-1.35, .86, .77), (-1.12, .88, .76), (-1.24, .84, .86), (-2.3, .87, .77), (-.35, .86, .77), (-.2, .85, .76), (-1.9, .72, 1.16), (-1.75, .7, 1.17)):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=.075); o = mesh('fruit', bm, rs, 0, True); o.location = (r * math.cos(a), r * math.sin(a), z + .04)
        for s in (-1, 1): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=6, radius=.1, matrix=Matrix.Diagonal((1, .45, .08, 1))); o = mesh('feuille', bm, fe, 0, True); o.matrix_world = T(((r + .02) * math.cos(a + s * .1), (r + .02) * math.sin(a + s * .1), z)) @ RZ(a + s * .9) @ RY(.3)
def activite():
    email = mat('email vert', '2b7463', .35, '1f5b4d', 5, .08, vernis=.3); ac, he, no, cu, la = ACIER(), HETRE(), NOYER(), CUIR(), mat('laiton', 'd9ab5e', .3, 'b07f38', 12, .06, metal=1)
    pave(email, 2.1, 1.7, .5, 0, 0, .04, 0, .05, 3); pave(email, 2.16, 1.76, .16, 0, 0, .5, 0, .05, 3); pave(mat('joint', '0f2f28', .6), 2.06, 1.66, .03, 0, 0, .485, 0, .005)
    for x in (-.62, .62): pave(ac, .2, .05, .26, x, -.885, .4, 0, .018); pave(la, .13, .05, .1, x, -.915, .46, 0, .014); [cyl(ac, .022, .02, M=T((x + s * .065, -.91, .43)) @ RX(pi / 2), ch=.006, n=12) for s in (-1, 1)]
    for x in (-.95, .95):
        for z in (.12, .42): cyl(ac, .028, .02, M=T((x, -.85, z)) @ RX(pi / 2), ch=.008, n=12)
    corde([(-.24, -.87, .3), (-.24, -.97, .28), (-.2, -.99, .27), (.2, -.99, .27), (.24, -.97, .28), (.24, -.87, .3)], .034, no, 1)
    z = .66; pave(no, 1.6, 1.44, .3, 0, 0, z, .03, .02)                      # petite caisse en bois à tenons
    for s in (-1, 1): [pave(he, .1, .02, .09, s * .74, -.722 - .02 * 0, z + .03 + .13 * i, .03, .004) for i in range(2)]
    z += .3; tour(no, [(.5, 0), (.5, 1.42), (.45, 1.44)], 40, M=T((0, 0, z)))
    n = 15                                                                    # fagot d'outils debout, manches en bas
    for k in range(n):
        a = 2 * pi * k / n + .1; M = T((.545 * math.cos(a), .545 * math.sin(a), z)) @ RZ(a + pi / 2); g = k % 5
        if g in (0, 2):                                                       # ciseau à bois : manche, virole, lame
            tour(he if g else mat('manche rouge', 'c4623c', .35, 'a94c2a', 6, .05, vernis=.6), [(.05, 0), (.085, .03), (.1, .16), (.085, .42), (.098, .6), (.07, .72)], 24, M=M); tour(la, [(.074, .7), (.074, .78), (.05, .8)], 24, M=M); pave(ac, .13, .035, .62, M=M @ T((0, 0, .8)), ch=.012)
        elif g == 1: pave(mat('regle', 'e6c65c', .5, 'd3ae3f', 8, .05), .17, .07, 1.36, M=M, ch=.01); [pave(mat('trait', '1c1c18', .6), .06 if i % 5 else .11, .004, .008, M=M @ T((-.03, -.036, .06 + i * .043)), ch=.001) for i in range(30)]
        elif g == 3: tour(no, [(.06, 0), (.09, .04), (.075, .3), (.095, .56), (.05, .66)], 24, M=M); cyl(ac, .035, .72, M=M @ T((0, 0, .64)), n=16)
        else: pave(ac, .16, .05, 1.38, M=M, ch=.01); [pave(mat('strie', '7b8584', .4, metal=1), .15, .004, .01, M=M @ T((0, -.026, .3 + i * .035)) @ RY(.35), ch=.001) for i in range(28)]
    for zz in (z + .3, z + 1.06):                                             # sangles de cuir et boucle
        cyl(cu, .665, .12, z=zz, ch=.018, n=64); pave(la, .22, .04, .17, -.12, -.665, zz - .025, -.1, .016); pave(cu, .13, .05, .09, -.12, -.672, zz + .015, -.1, .012); [cyl(no, .012, .01, M=T((.1 + i * .08, -.655 + i * .012, zz + .06)) @ RX(pi / 2), ch=.002, n=10) for i in range(4)]
    z += 1.42; tour(he, [(.6, 0), (.66, .03), (.92, .2), (.94, .24), (.94, .36), (.91, .39), (.01, .39)], 8, M=T((0, 0, z)) @ RZ(pi / 8), smooth=False); z += .39
    for k, a in enumerate(ROND):                                              # créneaux : têtes de maillet cerclées
        M = T((.72 * math.cos(a), .72 * math.sin(a), z)) @ RZ(a + pi / 2); pave([he, no][k % 2], .38, .3, .42, M=M, ch=.035, seg=3); pave(la, .392, .312, .05, M=M @ T((0, 0, .06)), ch=.008); pave(la, .392, .312, .05, M=M @ T((0, 0, .31)), ch=.008)
    M = T((1.18, -.95, .075)) @ RZ(.5) @ RX(-pi / 2) @ RY(.0); tour(he, [(.05, 0), (.07, .05), (.055, .4), (.07, .75), (.045, .85)], 24, M=M); cyl(ac, .028, .5, M=M @ T((0, 0, .85)), n=14)
def vente():
    k1, k2 = KRAFT(), KRAFT2(); ru = mat('adhesif', 'd9b98c', .3, vernis=.4); et = imprime('etiquette', page(260, 180, 'c4623c', 3), .5, .34); z = 0
    def colis(w, d, h, z, m, rot=0, x=0, y=0, ros=1., scotch=False, r=.018, eti=False, dec=0):
        M = T((x, y, z)) @ RZ(rot); pave(m, w, d, h, M=M, ch=.022, seg=2, voile=.012 * min(1, w))
        pave(mat('fente', '5e3d20', .9), w * .985, .008, .004, M=M @ T((0, 0, h - .001)), ch=.001)
        if scotch: pave(ru, w + .01, .16, .004, M=M @ T((0, 0, h + .003)), ch=.001); pave(ru, .004, .16, h * .35, M=M @ T((-w / 2 - .008, 0, h * .65)), ch=.001)
        if ros is not None: ficele(w, d, h, 0, M, r, ros, dec, 0)
        if eti: pave(et, .5, .008, .34, M=M @ T((w * .24, -d / 2 - .014, h * .24)) @ RY(.03), ch=.002)
    colis(2.06, 1.9, .56, 0, k1, .02, ros=0, eti=True, dec=-.42, r=.022); colis(1.56, 1.46, .32, .56, k2, -.05, ros=0, dec=.2)
    colis(1.12, 1.08, .74, .88, k1, .06, ros=0, dec=-.1); pave(mat('timbre', '6fae9b', .5), .2, .008, .24, .32, -.565, 1.3, .06, .003); colis(1.08, 1.06, .62, 1.62, k2, -.04, ros=0, dec=.12)
    colis(1.3, 1.24, .14, 2.24, k1, .03, ros=None); colis(1.72, 1.66, .28, 2.38, k1, -.01, ros=0, dec=.0, r=.02); z = 2.66
    for i, (x, y) in enumerate(CARRE): colis(.45, .45, .4, z, [k1, k2, mat('papier vert', '7fb8a5', .7, '6ca591', 7, .3), k1, mat('papier blanc', 'efe9dc', .7, 'e0d8c6', 7, .3)][i % 5], R(-.07, .07), x * .6, y * .58, .42, r=.012)
    # pelote de ficelle, au pied
    P = []; 
    for i in range(1500): a = i * .42; b = i * .0137; q = V((math.cos(a), math.sin(a), 0)) * .2; P.append(T((1.2, -.98, .22)) @ RZ(b * 2.1) @ RX(b * 3.3 + .6) @ q)
    corde(P, .017, FICELLE(), 1); corde([(1.0, -1.1, .02), (.8, -1.25, .012), (.5, -1.2, .012), (.2, -1.35, .012), (-.2, -1.3, .012)], .017, FICELLE())
def temps():
    c = [mat('toile v', '2b7463', .85, '205b4e', 80, .3, .006), mat('toile c', 'cf7f58', .85, 'b56742', 80, .3, .006), mat('toile e', 'e7decb', .85, 'd5c9b0', 80, .3, .006), mat('toile n', '17332d', .85, '0f2620', 80, .3, .006)]
    z = 0
    for (w, e, m, el, r) in ((2.1, .2, c[3], c[1], .02), (2.0, .17, c[1], None, -.06), (1.94, .15, c[2], c[0], .05)): carnet(T((0, 0, z)) @ RZ(r), w, w * .92, e, m, el); z += e
    tour(mat('soucoupe', 'eef1ea', .22, vernis=.6), [(.4, 0), (.44, .02), (.8, .09), (.83, .11), (.82, .125), (.78, .12), (.45, .05), (.01, .05)], 80, M=T((0, 0, z))); z += .06
    tasse(T((0, 0, z)), .55, .56, None, -.35); z += .54
    w = 1.12                                                                  # réveil de voyage cubique : le fût de la tour
    pave(mat('laque', 'dd8f67', .3, 'd08059', 5, .03, vernis=.5), w, .98, 1.04, 0, 0, z, .0, .12, 6); F = T((0, -.49, z + .52)); tour(ACIER(), [(.4, -.02), (.46, .0), (.46, .035), (.43, .045), (.4, .02)], 72, M=F @ RX(pi / 2), bouts=False)
    im = imprime('cadran3', cadran(), .84, .84, 'xy'); tour(im, [(.41, -.02), (.41, .015), (.001, .016)], 72, M=F @ RX(pi / 2)); aiguilles(F @ T((0, -.02, 0)), .42); [cyl(ACIER(), .05, .05, x, .1, z + 1.03, .012) for x in (-.3, .3)]; z += 1.06
    carnet(T((0, 0, z)) @ RZ(.03), 1.36, 1.26, .12, c[2]); z += .12; carnet(T((0, 0, z)) @ RZ(-.03), 1.66, 1.54, .16, c[3], c[1]); z += .16
    for k, a in enumerate(ROND): tasse(T((.6 * math.cos(a), .58 * math.sin(a), z)), .19, .38, [None, mat('email c', 'dd8f67', .22, vernis=.6), None, mat('email v', '5f9d8b', .22, vernis=.6)][k % 4], a, True)
    reveil(T((.98, -1.08, 0)) @ RZ(.28), .3, VERT()); pave(mat('crayon', 'd9a441', .4), .07, 1.0, .07, -1.1, -1.05, .0, 1.05, .02, 3)
def idee():
    ar, t, b = noeuds('argile'); co = N(t, 'ShaderNodeTexCoord').outputs['Object']; g1 = bruit(t, co, 2.2, 6, .6); g2 = bruit(t, etire(t, co, (1, 1, 7)), 7, 7, .65); g3 = bruit(t, co, 70, 4, .7)
    t.links.new(rampe(t, g1, (.28, lin('a9a294')), (.55, lin('c9c2b2')), (.75, lin('ddd6c6'))), b.inputs['Base Color']); t.links.new(rampe(t, g1, (.3, (.42,) * 3), (.7, (.86,) * 3)), b.inputs['Roughness'])
    bp = N(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .035; t.links.new(calc(t, 'MULTIPLY_ADD', g3, .22, calc(t, 'MULTIPLY', g2, .7)), bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal'])
    bm = bmesh.new()
    def bl(c, d, a=0, inc=0): bmesh.ops.create_cube(bm, size=1, matrix=T(c) @ RZ(a) @ RX(inc) @ Matrix.Diagonal((*d, 1)))
    # le bloc sort du pain : pied carré, fût en facettes coupées au fil, tête à peine crénelée
    bl((0, 0, .3), (2.06, 1.86, .62), .03); bl((.04, .02, .66), (1.72, 1.5, .4), -.1, .05); bmesh.ops.create_cone(bm, cap_ends=True, segments=7, radius1=.8, radius2=.62, depth=1.6, matrix=T((0, 0, 1.45)) @ RZ(.3)); bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=.62, radius2=.95, depth=.4, matrix=T((0, 0, 2.3)) @ RZ(pi / 8)); bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=.95, radius2=.93, depth=.28, matrix=T((0, 0, 2.6)) @ RZ(pi / 8))
    for k, a in enumerate(ROND): h = (.42, .36, .46, .2, .4, .44, .34, .43)[k]; bl((.72 * math.cos(a), .72 * math.sin(a), 2.7 + h / 2), (.34, .4, h), a + R(-.12, .12), R(-.06, .06))
    o = mesh('bloc', bm, ar); rm = o.modifiers.new('r', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = .022; rm.use_smooth_shade = True
    sm = o.modifiers.new('s', 'SMOOTH'); sm.iterations = 3; sm.factor = .6
    for nom, ty, ech, f in (('gros', 'CLOUDS', .7, .12), ('coups', 'VORONOI', .34, .075), ('doigts', 'CLOUDS', .16, .035)):
        x = bpy.data.textures.new(nom, ty); x.noise_scale = ech; d = o.modifiers.new(nom, 'DISPLACE'); d.texture = x; d.strength = f; d.mid_level = .5; d.texture_coords = 'LOCAL'
    for i in range(16):                                                       # copeaux tombés autour
        a = R(pi, 2 * pi) if i % 4 else R(0, pi); q = R(1.15, 1.42); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=R(.03, .09)); g = V((i * 3.1, 0, 0))
        for v in bm.verts: v.co *= 1 + .7 * noise.noise(v.co * 9 + g)
        e = mesh('copeau', bm, ar, 0, True); e.location = (q * math.cos(a), q * math.sin(a) * .95, .035); e.scale.z = .6
    M = T((.5, -1.32, 0)) @ RY(.16) @ RX(-.3); tour(HETRE(), [(.03, 0), (.055, .08), (.05, .5), (.06, .62)], 20, M=M); cyl(CUIVRE(), .06, .06, M=M @ T((0, 0, .6)), n=20, ch=.01); corde([M @ V((.11 * math.sin(t) * (1 - .2 * math.cos(t)), 0, .66 + .17 * (1 - math.cos(t)))) for t in [2 * pi * i / 24 for i in range(25)]], .014, ACIER(), 1)

# ---------------------------------------------------------------- lumière du jour, la même partout
ELEV = math.radians(13)
def lumiere(ombre=True):
    soleil((.62, .72, -1.15), 3.6, .07, (1, .93, .82)); monde((.80, .90, .90), .62); aire((-5, -6, 4), (0, 0, 1.4), 130, 5, (1, .97, .93)); aire((6, -4, 2.4), (0, 0, 1.4), 60, 4, (.8, .93, 1))
    if ombre: bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=30); o = mesh('sol', bm, mat('sol', 'd9b88c', .8)); o.is_shadow_catcher = True
def viser(cible, larg, res, elev=ELEV, az=0., focale=None, flou=0):
    c = bpy.data.cameras.new('c'); d = V((math.sin(az) * math.cos(elev), -math.cos(az) * math.cos(elev), math.sin(elev))); o = bpy.data.objects.new('c', c); scene.collection.objects.link(o); scene.camera = o; cible = V(cible)
    if focale: c.lens = focale; dist = larg * focale / 36; c.dof.use_dof = True; c.dof.focus_distance = dist; c.dof.aperture_fstop = flou or 8; c.sensor_width = 36
    else: c.type = 'ORTHO'; dist = 20; c.ortho_scale = max(larg, larg * res[1] / res[0])
    o.location = cible + d * dist; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    r = scene.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = res; r.film_transparent = True; r.filepath = SORTIE; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '8'
    scene.cycles.samples = SPP; scene.cycles.use_denoising = True; scene.cycles.max_bounces = 5; scene.cycles.use_adaptive_sampling = True; scene.cycles.adaptive_threshold = .03; scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'; scene.view_settings.exposure = .12
    bpy.ops.render.render(write_still=True)
TOURS = dict(travail=travail, emploi=emploi, evenement=evenement, activite=activite, vente=vente, temps=temps, idee=idee)
if QUOI in TOURS: TOURS[QUOI](); lumiere(); viser((.22, 0, 1.6), 3.7, (PX, round(PX * 1.07)))
elif QUOI == 'table':
    lumiere(False)
    for i in range(5):                                                       # cinq planches de hêtre clair, chant arrondi
        y0 = -1.9 + i * 1.18; bo = mat(f'planche{i}', ['dcb27f', 'd4a872', 'dfb98b', 'd8ae7b', 'dcb27f'][i], .48, ['b98a58', 'b4814d', 'c0915f', 'b78853', 'b98a58'][i], 2.6, .1, .02, etir=(.16, 3.2, 3.2), vernis=.12); pave(bo, 30, 1.165, .34, 0, y0 + .585, -.34, 0, .05, 4)
    viser((0, .9, 0), 14, (PX, round(PX * .15)))
elif QUOI.startswith('photo-'):
    # la série d'exemple du portfolio : les mêmes tours, photographiées de près sur un fond de couleur
    n = QUOI[6:]; TOURS[n](); lumiere(False); f = dict(travail='1f6355', emploi='8fc3b1', evenement='dd8f67', activite='e9dcc3', vente='1f6355', temps='c97a52', idee='8a4a2a')[n]
    m = mat('papier fond', f, .9); pave(m, 30, 30, .1, z=-.1); pave(m, 30, .1, 20, 0, 3.4, -.1)
    cible, larg, az, el = dict(travail=((-.2, -.7, 2.7), 1.9, -.5, .62), emploi=((.1, -.5, 1.5), 1.5, .35, .12), evenement=((0, -.6, 2.5), 2.1, .3, .22), activite=((-.1, -.6, 1.7), 1.7, -.45, .2), vente=((.1, -.5, 2.6), 2.2, .5, .5), temps=((.3, -.8, .9), 2.4, .3, .3), idee=((0, -.4, 2.2), 2.4, -.5, .16))[n]
    viser(cible, larg, (PX, round(PX * 1.25)), el, az, 70, 3.5)
else:
    M = RZ(-.45)
    if QUOI == 'tasse': tasse(M, .8, .95, None, .2)
    elif QUOI == 'carnet': carnet(RZ(-.5), 1.5, 2.0, .26, mat('toile v', '2b7463', .85, '205b4e', 80, .3, .006), mat('toile c', 'cf7f58', .85, 'b56742', 80, .3, .006)); 
    else: bougie(Matrix(), .52, 1.1, mat('cire', 'eab79a', .42, 'dfa384', 7, .1, .02, sss=.3))
    lumiere(); viser((.15, 0, .55), 3.0, (PX, PX), math.radians(28))
