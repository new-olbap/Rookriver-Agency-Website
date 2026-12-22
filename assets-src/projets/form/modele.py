"""La bibliothèque en pente, modélisée en code pour le concept FORM. 1 unité = 1 m.
x : de la rue (0) vers la rivière. y : d'ouest en est. z : altitude, 0 = trottoir. Tout est posé sur une trame de 1,30 m.
Construit les pièces, relève les arêtes utiles au dessin, et enregistre modele.blend pour cuire.py et dessins.py."""
import bpy, bmesh, math, os, random, signal, sys, time
from mathutils import Vector, Matrix
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

ICI = os.path.dirname(os.path.abspath(__file__)); TMP = os.environ.get('TMP_FORM', '/tmp'); POLICE = os.path.join(ICI, '../../../public/fonts/projets/form/plaster.woff2')
X = [.4, 7.2, 11.1, 15.0, 18.9, 22.8, 26.7, 34.0]      # nez des gradins
L, LOGGIA, W, E, D = 34.4, 37.6, 14.0, .4, .75         # longueur, bout de la loggia, largeur, épaisseur des murs, hauteur d'un gradin
PLAF, TOIT, ACRO, EAU, FOND = 3.2, 3.55, 3.95, -5.32, -8.4
SITE = (-22, 56, -20, 32)                               # plateau de la maquette
I = Matrix(); T = lambda *v: Matrix.Translation(v); Rz = lambda a: Matrix.Rotation(math.radians(a), 4, 'Z')
sol = lambda i: -D * i
niveau = lambda x: sol(max(i for i in range(7) if x >= X[i] or i == 0))
oculus = lambda i: X[i] + (1.95 if i < 6 else 3.6)          # un puits de lumière par niche
rail = lambda x: -.75 - (x - 8.2) / 5.2                 # plancher de la cabine inclinée : de niveau avec chaque gradin
R = random.Random(7)
TRAITS = {'corps': [], 2: [], 3: [], 'site': [], 'cabine': [], 'lettres': [], 'portrait': []}  # segments à dessiner, du plus fort au plus fin

def objet(nom, bm, lisse=False):
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    if lisse: me.shade_smooth()
    o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o); return o

class Piece:
    """un maillage en cours, et l'épaisseur de trait de ses arêtes (None : pas de trait)"""
    def __init__(s, nom, trait=None): s.nom, s.bm, s.trait = nom, bmesh.new(), trait
    def noter(s, a, b, trait): TRAITS[trait].append((Vector(a), Vector(b)))
    def prisme(s, pts, a, b, axe='z', M=I, trait=0, fines=None):
        """contour fermé extrudé de a à b le long d'un axe ; pts dans le plan perpendiculaire"""
        t = s.trait if trait == 0 else trait; f = {'z': lambda u, v, w: (u, v, w), 'y': lambda u, v, w: (u, w, v), 'x': lambda u, v, w: (w, u, v)}[axe]
        A, B = [[s.bm.verts.new(M @ Vector(f(u, v, w))) for u, v in pts] for w in (a, b)]; n = len(pts)
        F = [s.bm.faces.new(A), s.bm.faces.new(B[::-1])] + [s.bm.faces.new((A[(i + 1) % n], A[i], B[i], B[(i + 1) % n])) for i in range(n)]
        bmesh.ops.recalc_face_normals(s.bm, faces=F)
        if t:
            for i in range(n):
                j = (i + 1) % n; s.noter(A[i].co, A[j].co, t); s.noter(B[i].co, B[j].co, t)
                e, g = Vector(pts[i]) - Vector(pts[i - 1]), Vector(pts[j]) - Vector(pts[i])
                if e.length and g.length and e.angle(g) > .5: s.noter(A[i].co, B[i].co, t)
        return A + B
    def b(s, x0, x1, y0, y1, z0, z1, M=I, trait=0, ch=0):
        V = s.prisme([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1, 'z', M, trait)
        if ch: bmesh.ops.bevel(s.bm, geom=list({e for v in V for e in v.link_edges}), offset=ch, segments=1, affect='EDGES')
    def disque(s, r, z0, z1, M=I, n=24, trait=0): s.prisme([(r * math.cos(i * math.tau / n), r * math.sin(i * math.tau / n)) for i in range(n)], z0, z1, 'z', M, trait)
    def tube(s, pts, r, n=6, trait=0, ferme=False):
        t = s.trait if trait == 0 else trait; pts = [Vector(p) for p in pts]; N = len(pts); an = []; up = None
        for i, p in enumerate(pts):
            d = ((pts[(i + 1) % N] - pts[i - 1]) if ferme else (pts[min(i + 1, N - 1)] - pts[max(i - 1, 0)])).normalized()
            up = d.orthogonal().normalized() if up is None else (up - d * up.dot(d)).normalized(); q = d.cross(up)
            an.append([s.bm.verts.new(p + (up * math.cos(k * math.tau / n) + q * math.sin(k * math.tau / n)) * r) for k in range(n)])
        for i in range(N if ferme else N - 1):
            a, b = an[i], an[(i + 1) % N]
            for k in range(n): s.bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
            if t: s.noter(pts[i], pts[(i + 1) % N], t)
        if not ferme: s.bm.faces.new(an[0][::-1]); s.bm.faces.new(an[-1])
    def fin(s, lisse=False): return objet(s.nom, s.bm, lisse)

def booleen(o, outil, op='DIFFERENCE', soi=True):
    m = o.modifiers.new('b', 'BOOLEAN'); m.operation, m.object, m.solver, m.use_self = op, outil, 'EXACT', soi
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; bpy.data.objects.remove(outil)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts, edges=bm.edges); bm.to_mesh(me); bm.free(); return o

def relever(o, trait, angle=.42, garder=lambda a, b: True):
    """arêtes vives d'un volume fini"""
    bm = bmesh.new(); bm.from_mesh(o.data)
    for e in bm.edges:
        if len(e.link_faces) != 2 or e.calc_face_angle(0) > angle:
            a, b = (o.matrix_world @ v.co for v in e.verts)
            if garder(a, b): TRAITS[trait].append((a, b))
    bm.free()

# ------------------------------------------------------------------ béton
def corps():
    p = Piece('corps')
    p.b(0, LOGGIA, 0, E, -7.9, ACRO); p.b(0, LOGGIA, W - E, W, -7.9, ACRO); p.b(0, E, 0, W, -1.2, ACRO)
    p.b(34, L, 9.6, W, -7.9, PLAF + .1); p.b(.2, 34.2, 9.6, 9.9, -5.2, PLAF + .1)
    p.b(0, LOGGIA, 0, W, PLAF, TOIT); p.b(LOGGIA - .25, LOGGIA, 0, W, PLAF, ACRO); p.b(-1.5, .2, 2.0, 8.0, 2.55, 2.75)
    for i in range(7):
        p.b(X[i] - .25 if i else .2, X[i + 1] + (.2 if i == 6 else 0), .2, W - .2, sol(i) - .3, sol(i))
        if i: p.b(X[i] - .25, X[i], .2, W - .2, sol(i) - .3, sol(i - 1)); p.b(X[i] - 1.6, X[i] - .1, 6.9, 9.7, sol(i) - .3, sol(i - 1) - .1)
    p.b(34, LOGGIA, .2, W - .2, -4.8, -4.5)
    for k in range(9): p.b(LOGGIA - .1, LOGGIA + .34 * (k + 1), 0, W, -7.9, -4.5 - .15 * (k + 1))
    p.prisme([(3, rail(3) - .3), (3, rail(3) - .8), (29.1, rail(29.1) - .8), (29.1, rail(29.1) - .3)], .2, 2, 'y')
    for k in range(26): p.b(.63 + 1.3 * k, .77 + 1.3 * k, .2, 9.7, PLAF - .45, PLAF + .05)                    # nervures du plafond
    for i in range(1, 7): p.b(X[i] - .1, X[i] + .1, 9.7, 13.8, sol(i) - .3, PLAF + .1); p.disque(.74, TOIT - .1, TOIT + .4, T(oculus(i), 11.75, 0), 32)
    p.b(.2, X[1], 9.7, 13.8, 2.45, 2.7); p.b(4.1, 4.25, 9.7, 13.8, -.1, 2.5); p.b(5.7, 5.82, 11.4, 13.8, -.1, 2.5)
    for i in range(1, 7):                                                                                    # lanterneaux
        a, b = X[i] + 1.3, X[i] + 2.6; p.prisme([(a - .1, 3.4), (a - .1, 5.3), (a + .52, 5.3), (b + .12, 3.4)], .75, 9.25, 'y')
    q = Piece('vides')
    for i in range(1, 7):
        a, b = X[i] + 1.3, X[i] + 2.6; q.disque(.56, 2.6, 4.2, T(oculus(i), 11.75, 0), 32)
        q.prisme([(a + .07, 2.6), (a + .07, 5.1), (a + .43, 5.1), (b - .07, 3.25), (b - .07, 2.6)], .9, 9.1, 'y'); q.b(a - .2, a + .1, .9, 9.1, 3.85, 4.95)
        q.b(a, b, -.1, .5, sol(i) + .9, sol(i) + 2.1)
        for k in range(4): q.b(X[i] - 1.2 + .3 * k, X[i] + .05 * (k == 3), 6.9, 9.6, sol(i - 1) - .15 * (k + 1), sol(i - 1) + .3)
        if i < 6: q.b(a, b, W - .5, W + .1, sol(i) + .9, sol(i) + 2.3); q.b(X[i] + .65, X[i] + 3.25, 9.5, 10, sol(i), sol(i) + 2.4)
    q.prisme([(3.2, .6), (3.2, rail(3.2) - .4), (28.9, rail(28.9) - .4), (28.9, .6)], .4, 2, 'y')
    q.b(-.1, .5, 2.4, 7.6, 0, 2.5); q.b(2, 5.9, -.1, .5, .9, 2.1); q.b(1.7, 3, W - .5, W + .1, .9, 2.1)
    q.b(27.4, 32.6, 9.5, 10, -4.5, -2.1); q.b(28, 33.2, W - .5, W + .1, -3.6, -2.2); q.b(33.9, 34.5, 10.6, 13, -3.6, -2.2)
    q.b(2.1, 3, 9.5, 10, 0, 2.1); q.b(4.5, 5.4, 9.5, 10, 0, 2.1)
    o = booleen(p.fin(), q.fin()); return o

# ------------------------------------------------------------------ terrain : des plaques de carton de 45 cm, comme une maquette de site
def rive(k, y):
    """abscisse de la courbe de niveau k ; tangente au bord du plateau pour pouvoir filer à l'infini"""
    u = (y - SITE[2]) / (SITE[3] - SITE[2]); f = math.sin(math.pi * u) ** 2
    return 2 + 2.6 * k + f * (2.3 * math.sin(y * .13 + 2.4) + 1.1 * math.sin(y * .31 + .4 + k * .16) + .05 * k * math.sin(y * .2))
def terrain(beton):
    N, K = 84, 17; ys = [SITE[2] + (SITE[3] - SITE[2]) * j / N for j in range(N + 1)]; bm = bmesh.new(); V = {}
    def v(x, y, z):
        c = (round(x, 4), round(y, 4), round(z, 4)); V[c] = V.get(c) or bm.verts.new(c); return V[c]
    prof = [(None, SITE[0], 0)] + [(k, None, z) for k in range(K + 1) for z in (-.45 * k, -.45 * (k + 1))] + [(None, SITE[1], -.45 * (K + 1)), (None, SITE[1], FOND), (None, SITE[0], FOND)]
    P = [[v(rive(k, y) if k is not None else x, y, z) for k, x, z in prof] for y in ys]
    for a, b in zip(P, P[1:]):
        for i in range(len(prof)): j = (i + 1) % len(prof); bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(P[0][::-1]); bm.faces.new(P[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = objet('terrain', bm)
    r = Piece('remblai')
    for i in range(7): r.b(X[i] - .25 if i else -.0, X[i + 1] if i < 6 else LOGGIA, 0, W, -8, sol(i) - .3)
    booleen(o, r.fin(), 'UNION')
    c = Piece('creux')
    for i in range(7): c.b(X[i] - .25 if i else 0, X[i + 1] if i < 6 else LOGGIA, 0, W, sol(i) - .3, 9)
    c.prisme([(3, 1), (3, rail(3) - .8), (29.1, rail(29.1) - .8), (29.1, 1)], .2, 2, 'y')
    booleen(o, c.fin()); m = beton.copy(); m.data = beton.data.copy(); bpy.context.scene.collection.objects.link(m); return booleen(o, m)

def venelle():
    """escalier public le long de la façade ouest"""
    p = Piece('venelle', 2)
    for i in range(7):
        x0, x1 = (X[i] if i else 1.0), X[i + 1] if i < 6 else 35.2
        p.b(x0, x1 - (1.5 if i < 6 else 0), -2.7, -1.1, sol(i) - 1.4, sol(i) + .02)
        for k in range(5 if i < 6 else 0): p.b(x1 - 1.5 + .3 * k, x1 - 1.2 + .3 * k, -2.7, -1.1, sol(i) - 1.4, sol(i) - .15 * k + .02 - (.15 if k else 0) * 0)
    return p.fin()

# ------------------------------------------------------------------ lettres : FORM est un quartier
def glyphes(texte):
    """contours aplatis de la police, en cadratins ; aucune lettre de Plaster n'a de contreforme fermée"""
    f = TTFont(POLICE); gs, cm, em = f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm; x = 0; C = []
    for c in texte:
        pen = DecomposingRecordingPen(gs); gs[cm[ord(c)]].draw(pen); cur = []
        for op, a in pen.value:
            if op == 'moveTo': cur = [a[0]]
            elif op == 'lineTo': cur.append(a[0])
            elif op == 'qCurveTo':
                P = list(a); on = [((P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2) for i in range(len(P) - 2)] + [P[-1]]
                for q, e in zip(P[:-1], on):
                    s = cur[-1]; cur += [tuple((1 - t) ** 2 * s[k] + 2 * t * (1 - t) * q[k] + t * t * e[k] for k in (0, 1)) for t in [i / 5 for i in range(1, 6)]]
            elif op == 'curveTo':
                s = cur[-1]; q, r, e = a; cur += [tuple((1 - t) ** 3 * s[k] + 3 * t * (1 - t) ** 2 * q[k] + 3 * t * t * (1 - t) * r[k] + t ** 3 * e[k] for k in (0, 1)) for t in [i / 8 for i in range(1, 9)]]
            elif op in ('closePath', 'endPath'):
                pts = [p for i, p in enumerate(cur) if math.dist(p, cur[i - 1]) > 2]; C.append([((px + x) / em, py / em) for px, py in pts])
        x += f['hmtx'][cm[ord(c)]][0]
    return C
CORPS_LETTRES, ORIGINE = 15.0, (-13.3 - 134 / 2048 * 15, -13.4)     # corps en mètres, position : repris tels quels dans la page
CORPS_P, LIGNES_P = 9.4, ((-11.2, 'FO', 134 / 2048), (-3.9, 'RM', 117 / 2048))   # portrait : deux lignes, tournées d'un quart de tour
def lettres(sol_site):
    a = Piece('lettres')
    for c in glyphes('FORM'): a.prisme([(ORIGINE[0] + u * CORPS_LETTRES, ORIGINE[1] + v * CORPS_LETTRES) for u, v in c], -8, 2.4)
    o = a.fin(); m = sol_site.copy(); m.data = sol_site.data.copy(); bpy.context.scene.collection.objects.link(m); booleen(o, m)
    b = Piece('lettres_portrait')
    for x, mot, g in LIGNES_P:
        for c in glyphes(mot): b.prisme([(x - v * CORPS_P, -1.35 + (u - g) * CORPS_P) for u, v in c], 0, 2.4)
    return o, b.fin()

# ------------------------------------------------------------------ mobilier et menuiseries
def chaise(p, x, y, z, a=0):
    M = T(x, y, z) @ Rz(a + R.uniform(-9, 9)); p.b(-.21, .21, -.2, .21, .43, .46, M, 3, .008); p.b(-.21, .21, .19, .22, .62, .84, M, None, .008)
    for u, v in ((-.19, -.18), (.19, -.18), (-.19, .2), (.19, .2)): p.b(u - .016, u + .016, v - .016, v + .016, 0, .43 if v < 0 else .84, M, None)
def table(p, x0, x1, y0, y1, z, h=.74):
    p.b(x0, x1, y0, y1, z + h - .04, z + h, trait=2, ch=.01); p.b(x0 + .12, x1 - .12, y0 + .12, y1 - .12, z + h - .12, z + h - .04, trait=None)
    for x in (x0 + .1, x1 - .1):
        for y in (y0 + .1, y1 - .1): p.b(x - .03, x + .03, y - .03, y + .03, z, z + h - .04, trait=3)
def fauteuil(p, x, y, z, a):
    M = T(x, y, z) @ Rz(a); p.b(-.36, .36, -.36, .3, .12, .42, M, 3, .03); p.b(-.36, .36, .24, .38, .12, .8, M, 3, .03)
    for s in (-1, 1): p.b(min(s * .36, s * .46), max(s * .36, s * .46), -.36, .38, .06, .6, M, 3, .02)
def lampe(p, l, x, y, z, a=0):
    M = T(x, y, z) @ Rz(a); p.disque(.09, 0, .02, M, 12, 3); p.tube([M @ Vector(v) for v in ((0, 0, 0), (0, 0, .4))], .009, 5); p.b(-.3, .3, -.03, .03, .4, .425, M, 3); l.b(-.29, .29, -.025, .025, .394, .4, M, None)
def rayon(p, q, u0, u1, prof, z0, z1, axe, fond, sens, plein=.9):
    """une travée de livres de u0 à u1 le long d'un axe, adossée à `fond`, tournée vers `sens`"""
    u = u0 + R.uniform(0, .05)
    while u < u1 - .05:
        if R.random() > plein: u += R.uniform(.08, .3); continue
        n, h0 = R.randint(4, 11), R.uniform(.6, .88) * (z1 - z0)
        for _ in range(n):
            e = R.choice((.022, .028, .034, .04, .05, .062)); h = min(z1 - z0 - .03, h0 * R.uniform(.9, 1.08)); d = prof * R.uniform(.62, .86)
            if u + e > u1: break
            a, b = sorted((fond, fond + sens * d)); q.b(*((a, b, u, u + e - .003) if axe == 'y' else (u, u + e - .003, a, b)), z0, z0 + h); u += e
        if u < u1: x = fond + sens * prof * .8; TRAITS[3].append(tuple(Vector((x, u, z)) if axe == 'y' else Vector((u, x, z)) for z in (z0, z0 + h0)))
def main_courante(p, pts, h=.95, pas=1.3):
    P = [Vector(q) for q in pts]; p.tube([q + Vector((0, 0, h)) for q in P], .022, 8, 2)
    for a, b in zip(P, P[1:]):
        n = max(1, round((b - a).length / pas))
        for k in range(n): c = a.lerp(b, k / n); p.tube([c, c + Vector((0, 0, h))], .012, 5, 3)
    p.tube([P[-1], P[-1] + Vector((0, 0, h))], .012, 5, 3)
def piano(p, x, y, z, a):
    M = T(x, y, z) @ Rz(a); C = [(0, 0), (1.5, 0), (1.5, .62), (1.42, .92), (1.2, 1.18), (1.0, 1.42), (.88, 1.7), (.72, 1.94), (.46, 2.08), (.2, 2.06), (0, 1.9)]
    p.prisme(C, .64, .98, 'z', M, 2); p.b(0, 1.5, -.24, 0, .6, .72, M, 2, .01); p.b(.08, 1.42, -.2, -.02, .72, .745, M, 3); p.prisme(C, 0, .03, 'z', M @ T(0, 0, 1) @ Matrix.Rotation(math.radians(-34), 4, 'Y'), 2)
    for u, v in ((.14, .1), (1.36, .1), (.4, 1.8)): p.tube([M @ Vector((u, v, 0)), M @ Vector((u, v, .64))], .05, 8, None)
    p.b(.35, 1.15, -.86, -.52, .4, .48, M, 3, .02)
    for u in (.4, 1.1): p.b(u - .02, u + .02, -.84, -.54, 0, .4, M, None)
def rondin(p, x, y, z, r=.4, h=.7): p.disque(r, h - .03, h, T(x, y, z), 24, 3); p.disque(.035, .02, h - .03, T(x, y, z), 8, None); p.disque(r * .5, 0, .02, T(x, y, z), 16, None)

def bois():
    p, q, l = Piece('bois', 3), Piece('livres'), Piece('lampes')
    for i in range(1, 7):                                           # la marche de 75 cm porte les livres d'un côté, un banc de l'autre
        x, z, h = X[i], sol(i), 1.17; p.b(x - .32, x + .4, 2.25, 6.75, z + h - .05, z + h, trait=2, ch=.01); p.b(x - .3, x - .27, 2.3, 6.7, z + D, z + h - .05)
        for k in range(6): y = 2.25 + .894 * k; p.b(x, x + .38, y, y + .03, z, z + h - .05)
        for m in (.05, .43, .8): p.b(x, x + .38, 2.25, 6.75, z + m - .03, z + m, trait=3)
        for k in range(5):
            for m, n in ((.05, .4), (.43, .77), (.8, 1.12)): rayon(p, q, 2.28 + .894 * k, 2.25 + .894 * (k + 1), .3, z + m, z + n, 'y', x + .02, 1)
        c = X[i] + 2.35
        if i in (1, 3, 5):
            table(p, c - .45, c + .45, 2.6, 6.4, z)
            for k in range(4): chaise(p, c - .72, 3.05 + .97 * k, z, -90 + 180); chaise(p, c + .72, 3.05 + .97 * k, z, -90)
            for y in (3.6, 5.4): lampe(p, l, c, y, z + .74, 90)
        elif i in (2, 4):
            for y, a in ((2.9, 200), (4.0, 160), (5.1, 205), (6.2, 158)): fauteuil(p, c + (.1 if a > 180 else -.1), y, z, a + 70)
            rondin(p, c + .95, 3.45, z, .32, .45); rondin(p, c + .95, 5.65, z, .32, .45)
    # mur de livres : horizontales de niveau, comme le toit
    for b in range(15, 41):
        x0, x1 = .7 + 1.3 * (b - 10), .7 + 1.3 * (b - 9)
        if x1 > 27: break
        i = max(k for k in range(7) if (x0 + x1) / 2 >= X[k]); z = sol(i); bas = z + .06; niche = 1 <= i <= 5 and X[i] + .6 < (x0 + x1) / 2 < X[i] + 3.3
        if i == 0: bas = -.62
        p.b(x0 - .02, x0 + .02, 9.3, 9.6, max(bas, z + 2.4) if niche and x0 > X[i] + .7 else bas - (.0 if i else 0), PLAF - .47, trait=2)
        zz = PLAF - .5
        while zz - .372 > (z + 2.44 if niche else bas):
            p.b(x0, x1, 9.3, 9.6, zz - .372, zz - .347); rayon(p, q, x0 + .03, x1 - .03, .26, zz - .347, zz - .02, 'x', 9.59, -1, .94); zz -= .372
    e = 14.6; p.tube([(e, 9.02, sol(2) + .02), (e, 9.24, PLAF - .7)], .02, 6, 3); p.tube([(e + .42, 9.02, sol(2) + .02), (e + .42, 9.24, PLAF - .7)], .02, 6, 3)   # échelle roulante
    for k in range(12): t = (k + 1) / 13; y, z = 9.02 + .22 * t, sol(2) + .02 + t * (PLAF - .7 - sol(2)); p.tube([(e, y, z), (e + .42, y, z)], .014, 5, 3)
    p.tube([(7.3, 9.24, PLAF - .74), (26.6, 9.24, PLAF - .74)], .014, 5, 3)
    # façade sur l'eau, sas d'entrée, fenêtres
    for k in range(8): y = .4 + 9.2 * k / 7; p.b(34.02, 34.3, max(.4, y - .03), min(9.6, y + .03), -4.5, PLAF, trait=2)
    for z in (-2.0, .62): p.b(34.06, 34.2, .4, 9.6, z - .035, z + .035, trait=3)
    for y in (4.34, 5.66): p.b(34.05, 34.12, y - .62, y - .56, -4.46, -2.04); p.b(34.05, 34.12, y + .56, y + .62, -4.46, -2.04)
    for y in (2.42, 3.72, 5.0, 6.28, 7.58): p.b(1.68, 1.76, y - .03, y + .03, 0, PLAF - .45)
    p.b(1.68, 1.76, 2.4, 7.6, 2.42, 2.5)
    def cadre(x0, x1, y, z0, z1, e=.05):
        for a in ((x0, x1, z0, z0 + e), (x0, x1, z1 - e, z1), (x0, x0 + e, z0 + e, z1 - e), (x1 - e, x1, z0 + e, z1 - e)): p.b(a[0], a[1], y - .04, y + .04, a[2], a[3])
    for i in range(1, 7):
        a = X[i] + 1.3; cadre(a, a + 1.3, .3, sol(i) + .9, sol(i) + 2.1)
        if i < 6: cadre(a, a + 1.3, W - .3, sol(i) + .9, sol(i) + 2.3)
        for k in range(8): y = .9 + 8.2 * k / 7; p.b(a - .05, a - .01, max(.9, y - .02), min(9.1, y + .02), 3.85, 4.95)
    for k in range(3): cadre(2 + 1.3 * k, 3.3 + 1.3 * k, .3, .9, 2.1); cadre(28 + 1.733 * k, 29.733 + 1.733 * k, W - .3, -3.6, -2.2)
    # accueil
    p.b(3.4, 6.2, 7.0, 7.7, 0, 1.02, trait=2, ch=.015); p.b(3.3, 6.3, 6.94, 7.74, 1.02, 1.07, trait=2, ch=.01); chaise(p, 4.4, 8.4, 0, 0); chaise(p, 5.4, 8.5, 0, 0); lampe(p, l, 3.9, 7.3, 1.07)
    table(p, 3.2, 4.6, 3.1, 3.9, 0, .8); table(p, 3.2, 4.6, 4.5, 5.3, 0, .8)
    for y in (3.35, 4.75):
        for k in range(4): p.b(3.35 + .3 * k, 3.55 + .3 * k, y + R.uniform(-.05, .05), y + .28, .8, .83, trait=3)
    # niches : chacun sa fenêtre
    for i in range(1, 6):
        z = sol(i); table(p, X[i] + .9, X[i] + 3.0, 12.7, 13.5, z); chaise(p, X[i] + 1.5, 12.35, z, 180); chaise(p, X[i] + 2.4, 12.35, z, 180); lampe(p, l, X[i] + 1.95, 13.2, z + .74)
        p.b(X[i] + 3.25, X[i] + 3.75, 10.0, 13.4, z, z + .42, trait=3, ch=.015); p.b(X[i] + .15, X[i] + .45, 10.2, 13.4, z, z + 2.1, trait=2)
        for m in range(5): rayon(p, q, 10.25, 13.35, .25, z + .05 + .41 * m, z + .43 + .41 * m, 'y', X[i] + .4, 1, .0)
    # bureau, sanitaires, salon de thé
    table(p, 1.0, 2.6, 12.0, 12.8, 0); chaise(p, 1.8, 11.7, 0, 180); p.b(3.6, 4.05, 10.1, 13.4, 0, 1.9, trait=2)
    for y in (12.2, 13.1): p.b(6.4, 7.0, y - .19, y + .19, 0, .42, trait=3, ch=.06); p.b(4.3, 4.75, y - .28, y + .28, .74, .86, trait=3, ch=.03)
    p.b(5.82, 7.1, 12.62, 12.68, 0, 2.1); p.b(27.2, 33.6, 12.9, 13.5, -4.5, -3.58, trait=2, ch=.01); p.b(27.1, 33.7, 12.85, 13.55, -3.58, -3.54, trait=2)
    for x in (28.3, 30.2, 32.1):
        rondin(p, x, 11.2, -4.5)
        for a in (20, 200): chaise(p, x + .62 * math.cos(math.radians(a)), 11.2 + .62 * math.sin(math.radians(a)), -4.5, a + 90 + 180)
    # salle basse : on y lit, on y joue
    piano(p, 29.4, 6.3, -4.5, -28)
    for x, y, a in ((32.5, 1.1, 95), (32.5, 2.2, 82), (32.6, 7.9, 96), (30.6, 1.6, -80)): fauteuil(p, x, y, -4.5, a)
    rondin(p, 31.6, 1.7, -4.5, .35, .45); table(p, 28.3, 29.2, 2.4, 5.0, -4.5)
    for k in range(3): chaise(p, 28.05, 2.85 + .85 * k, -4.5, 90); chaise(p, 29.45, 2.85 + .85 * k, -4.5, -90)
    lampe(p, l, 28.75, 3.7, -3.76, 90)
    # rampes
    P = [(1.0, 0, 0)]
    for i in range(1, 7): P += [(X[i] - 1.2, 0, sol(i - 1)), (X[i] + .1, 0, sol(i))]
    main_courante(p, [(x, 6.86, z) for x, _, z in P[1:]]); main_courante(p, [(x, 2.08, z) for x, _, z in [(4.9, 0, 0)] + [(X[i] + d, 0, sol(i - 1 + e)) for i in range(1, 7) for d, e in ((-.02, 0), (.02, 1))]], .95)
    main_courante(p, [(x, -2.75, z) for x, _, z in [(1, 0, 0)] + [(X[i] + d, 0, sol(i - 1 + e)) for i in range(1, 7) for d, e in ((-1.5, 0), (0, 1))] + [(35.1, 0, -4.5)]])
    for y in (.75, 1.65): p.tube([(3.3, y, rail(3.3) - .33), (28.8, y, rail(28.8) - .33)], .03, 6, 2)
    for k in range(39): x = 3.5 + .65 * k; p.b(-.05, .05, .55, 1.85, -.4, -.35, T(x, 0, rail(x)))
    # ponton, barque, mobilier de rue
    for k in range(44): p.b(38.9 + .3 * k, 39.17 + .3 * k, 3.9, 5.7, -4.98, -4.94)
    for x in (39.6, 43.2, 46.8, 50.4):
        for y in (4.05, 5.55): p.tube([(x, y, -7.9), (x, y, -4.4)], .07, 8, 3)
    for y in (4.1, 5.5): p.b(38.9, 52.1, y - .05, y + .05, -5.14, -4.98)
    M = T(46.6, 7.1, EAU - .12) @ Rz(8); C = [(1.85 * math.cos(t) * (1 if math.cos(t) > 0 else .92), .66 * math.sin(t) * (1 - .12 * math.cos(t))) for t in [i * math.tau / 24 for i in range(24)]]
    p.prisme(C, 0, .06, 'z', M, None)
    for i in range(24):
        a, b = Vector(C[i]), Vector(C[(i + 1) % 24]); n = (Vector((a + b)) / 2).normalized() * .04
        p.prisme([tuple(a), tuple(b), tuple(b - n), tuple(a - n)], .05, .44, 'z', M, None); p.noter(M @ Vector((*a, .44)), M @ Vector((*b, .44)), 2)
    for u in (-.9, 0, .95): p.b(u - .12, u + .12, -.6, .6, .3, .34, M, 3)
    for k in range(6): y = 11 + .75 * k; p.tube([(-20.2, y, 0), (-20.2, y, .72), (-20.1, y, .8), (-19.7, y, .8), (-19.6, y, .72), (-19.6, y, 0)], .025, 6, 3)
    for x, y, a in ((-20, 4, 90), (-20, -4, 90), (9, 19.5, 6), (22.4, 22.6, -8)):
        z = -.45 * sum(rive(k, y) < x for k in range(18)); M = T(x, y, z) @ Rz(a); p.b(-1, 1, -.24, .24, .4, .46, M, 2, .01)
        for u in (-.75, .75): p.b(u - .04, u + .04, -.2, .2, 0, .4, M, None)
    for x, y in ((-20.6, 0), (-20.6, 9), (-20.6, -9)): p.tube([(x, y, 0), (x, y, 5.2), (x + .1, y, 5.35), (x + 1.1, y, 5.4)], .05, 8, 3); p.b(x + .7, x + 1.4, y - .12, y + .12, 5.36, 5.42)
    for i in range(1, 7): l.b(X[i] - .9, X[i] - .8, 1, 9, PLAF - .5, PLAF - .47, trait=None)
    for x in (2.6, 4.6): l.b(x, x + .1, 1, 9, PLAF - .5, PLAF - .47, trait=None)
    for i in range(1, 6): l.b(X[i] + 1.4, X[i] + 2.5, 11.4, 11.46, sol(i) + 2.3, sol(i) + 2.33, trait=None)
    l.b(28, 32.6, 11.4, 11.46, -2.08, -2.05, trait=None)
    return p.fin(), q.fin(), l.fin()

def cabine():
    p = Piece('cabine', 'cabine'); p.b(-.68, .68, -.66, .66, -.1, 0); p.b(-.68, .68, -.66, .66, 2.1, 2.18)
    for x in (-.65, .61):
        for y in (-.63, .59): p.b(x, x + .04, y, y + .04, 0, 2.1)
    p.b(-.61, .61, -.62, -.6, .9, .94); p.prisme([(-.6, -.1), (.6, -.1), (.6, -.1 - .01 - .115), (-.6, -.33)], -.5, .5, 'y'); return p.fin()

def arbres():
    """des rondelles de carton enfilées sur une tige : lisibles en plan, en coupe et en ombre"""
    p = Piece('arbres', 3)
    for x, y, h, r in ((24, 18.6, 7.6, 2.3), (29.2, 21.4, 6.4, 1.9), (17.5, 20.6, 8.2, 2.4), (10.4, 23.8, 7.2, 2.1), (3.6, 20.2, 6.6, 2.0), (-4.4, 23.4, 7.8, 2.4), (-13.5, 21.6, 6.8, 2.1), (33.4, 27, 7, 2.2), (-17.4, -15.8, 7.4, 2.2), (4.5, -17, 6.2, 1.8), (17.8, -17.2, 7, 2.1), (27.6, -16.6, 5.6, 1.7)):
        z = -.45 * sum(rive(k, y) < x for k in range(18)); n = 8; M = T(x, y, z); p.disque(.075, 0, h * .97, M, 8, None)
        for k in range(n):
            t = k / (n - 1); s = r * math.sin(math.pi * (.16 + .8 * t)) ** .8 * R.uniform(.88, 1.08)
            p.disque(s, 0, .07, M @ T(R.uniform(-.12, .12), R.uniform(-.12, .12), h * (.32 + .66 * t)) @ Rz(R.uniform(0, 30)), 26)
    return p.fin()

# ------------------------------------------------------------------ personnages : un squelette, des volumes, une peau continue
def corps_humain(pose):
    A = {'bassin': (0, 0, .93), 'taille': (0, 0, 1.12), 'buste': (0, 0, 1.33), 'cou': (0, -.01, 1.5), 'tete': (0, -.03, 1.63), 'e1': (-.18, 0, 1.42), 'e2': (.18, 0, 1.42), 'h1': (-.09, 0, .9), 'h2': (.09, 0, .9),
         'c1': (-.24, .02, 1.14), 'c2': (.24, .02, 1.14), 'm1': (-.22, -.06, .88), 'm2': (.22, -.06, .88), 'g1': (-.1, -.02, .49), 'g2': (.1, -.02, .49), 'p1': (-.1, .02, .07), 'p2': (.1, .02, .07)}
    A.update({'marche': {'g1': (-.09, -.2, .5), 'p1': (-.09, -.3, .08), 'g2': (.09, .06, .48), 'p2': (.09, .34, .13), 'c1': (-.23, .12, 1.16), 'm1': (-.21, .16, .9), 'c2': (.23, -.08, 1.15), 'm2': (.2, -.24, .95)},
        'lit': {'c1': (-.24, -.06, 1.14), 'c2': (.24, -.06, 1.14), 'm1': (-.09, -.3, 1.2), 'm2': (.09, -.3, 1.2), 'tete': (0, -.07, 1.62), 'g2': (.12, -.07, .49), 'p2': (.15, -.06, .07)},
        'tend': {'c2': (.27, -.18, 1.46), 'm2': (.2, -.42, 1.62), 'c1': (-.24, -.04, 1.14), 'm1': (-.12, -.24, 1.08)},
        'assis': {'bassin': (0, .02, .56), 'taille': (0, .02, .76), 'buste': (0, -.02, .97), 'cou': (0, -.06, 1.14), 'tete': (0, -.11, 1.26), 'e1': (-.18, -.03, 1.06), 'e2': (.18, -.03, 1.06), 'h1': (-.09, -.02, .54), 'h2': (.09, -.02, .54),
                  'c1': (-.23, -.12, .82), 'c2': (.23, -.12, .82), 'm1': (-.09, -.36, .8), 'm2': (.09, -.36, .8), 'g1': (-.11, -.44, .53), 'g2': (.11, -.44, .53), 'p1': (-.11, -.42, .07), 'p2': (.12, -.5, .07)}}.get(pose.split('+')[0], {}))
    manteau = 'manteau' in pose; assis = pose.startswith('assis')
    C = [('bassin', .135, 'taille', .115), ('taille', .115, 'buste', .145), ('e1', .062, 'e2', .062), ('buste', .13, 'cou', .05), ('cou', .05, 'tete', .055), ('h1', .088, 'g1', .062), ('h2', .088, 'g2', .062), ('g1', .06, 'p1', .042), ('g2', .06, 'p2', .042),
         ('e1', .055, 'c1', .043), ('e2', .055, 'c2', .043), ('c1', .042, 'm1', .034), ('c2', .042, 'm2', .034)]
    V = [(Vector(A[a]), r, Vector(A[b]), s) for a, r, b, s in C] + [(Vector(A['tete']) + Vector((0, 0, -.02)), .088, Vector(A['tete']) + Vector((0, -.012, .035)), .094)]
    V += [(Vector(A[p]) + Vector((0, .04, -.025)), .04, Vector(A[p]) + Vector((0, -.15, -.035)), .034) for p in ('p1', 'p2')]
    if manteau and not assis: V += [(Vector(A['taille']), .13, (Vector(A['g1']) + Vector(A['g2'])) / 2 + Vector((0, 0, .02)), .165)]
    return V
def enveloppe(bm, a, r, b, s):
    P = []
    for c, q in ((a, r), (b, s)):
        for i in range(1, 6):
            for k in range(10): t, f = math.pi * i / 6, math.tau * k / 10; P.append(bm.verts.new(c + Vector((math.sin(t) * math.cos(f), math.sin(t) * math.sin(f), math.cos(t))) * q))
        P += [bm.verts.new(c + Vector((0, 0, q))), bm.verts.new(c - Vector((0, 0, q)))]
    g = bmesh.ops.convex_hull(bm, input=P); bmesh.ops.delete(bm, geom=[v for v in set(g['geom_interior']) if isinstance(v, bmesh.types.BMVert)], context='VERTS')
def figurine(pose):
    bm = bmesh.new()
    for v in corps_humain(pose): enveloppe(bm, *v)
    bmesh.ops.scale(bm, vec=(1, .92, 1), verts=bm.verts); o = objet(pose, bm); m = o.modifiers.new('r', 'REMESH'); m.mode, m.voxel_size = 'VOXEL', .017
    m = o.modifiers.new('s', 'SMOOTH'); m.factor, m.iterations = .5, 4; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = .036
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); return me
def gens():
    """les mêmes poses, placées ; les UV gardent le centre et la base de chacun : on ne coupe jamais une personne en deux"""
    P = {k: figurine(k) for k in ('debout+manteau', 'marche', 'marche+manteau', 'lit', 'tend', 'assis')}; bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); base = bm.loops.layers.uv.new('Base'); f0 = 0; liste = []
    def poser(k, x, y, z, a, e=1.):
        nonlocal f0
        me = P[k].copy(); me.transform(T(x, y, z) @ Rz(a) @ Matrix.Scale(e, 4)); bm.from_mesh(me); bpy.data.meshes.remove(me); bm.faces.ensure_lookup_table()
        for f in bm.faces[f0:]:
            for l in f.loops: l[uv].uv = (x / 100, y / 100); l[base].uv = (z / 100, 0)
        f0 = len(bm.faces); liste.append((x, y, z))
    # a : 0 = regarde vers l'ouest (-y), 90 = vers la rivière (+x)
    c = lambda i: X[i] + 2.35
    for x, y, z, a in ((c(1) - .72, 4.02, sol(1), 90), (c(1) + .72, 5.96, sol(1), -90), (c(1) - .72, 5.96, sol(1), 90), (c(3) - .72, 3.05, sol(3), 90), (c(3) + .72, 4.02, sol(3), -90), (c(5) - .72, 4.99, sol(5), 90), (c(5) + .72, 3.05, sol(5), -90), (c(5) - .72, 5.96, sol(5), 90),
                       (X[2] + .0, 3.3, sol(1) - .03, -90), (X[4] + .0, 5.6, sol(3) - .03, -90), (X[6], 4.2, sol(5) - .03, -90), (X[3] + 1.5, 12.35, sol(3), 180), (X[5] + 2.4, 12.35, sol(5), 180), (28.05, 3.7, -4.5, 90), (30.42, 5.05, -4.5, 152), (-20, 4.3, 0, 90)): poser('assis', x, y, z, a)
    for k, x, y, z, a in (('marche', 9.6, 8.1, sol(1), 90), ('marche+manteau', 17.0, 7.7, sol(3), -90), ('marche', 21.5, 8.3, sol(4), 80), ('tend', 16.4, 8.8, sol(3), 180), ('lit', 20.4, 8.75, sol(4), 150), ('debout+manteau', 5.4, 5.9, 0, 175), ('lit', 25.4, 8.7, sol(5), 60), ('debout+manteau', 33.0, 5.2, -4.5, 90),
                          ('marche+manteau', -2.6, 4.6, 0, 90), ('marche', -6.5, -1.8, 0, 70), ('debout+manteau', 13.6, -1.9, sol(2), 60), ('marche', 24.6, -1.8, sol(5), 90), ('debout+manteau', 36.6, 7.2, -4.5, 80), ('lit', 36.9, 2.6, -4.5, 120), ('debout+manteau', 50.6, 4.9, -4.94, 90), ('marche+manteau', 7, 18.6, -.45 * sum(rive(k, 18.6) < 7 for k in range(18)), 100), ('marche', -16.8, 19.2, 0, -30)): poser(k, x, y, z, a, R.uniform(.96, 1.04))
    poser('marche', 24.9, -2.35, sol(5), 85, .68); poser('lit', 36.4, 3.3, -4.5, 160, .7); poser('marche', -3.1, 5.2, 0, 80, .66)
    return objet('gens', bm, True)

def paves():
    """calepinage du parvis et du trottoir : des traits, pas de volume"""
    for k in range(6): x = -.02 - 1.3 * k; TRAITS[3].append((Vector((x, -1, .01)), Vector((x, 11, .01))))
    for k in range(11): y = -1 + 1.2 * k; TRAITS[3].append((Vector((-6.52, y, .01)), Vector((-.02, y, .01))))
    for x in (-18.6, -18.85): TRAITS['site'].append((Vector((x, SITE[2], .01)), Vector((x, SITE[3], .01))))
    for x, y0, a in ((2.1, 9.75, 1), (4.5, 9.75, 1)):                                                         # portes : le quart de cercle du plan
        A = [Vector((x + .9 * math.cos(t), y0 + .9 * math.sin(t), .02)) for t in [i * math.pi / 20 for i in range(11)]]; TRAITS[3].extend(zip(A, A[1:])); TRAITS[2].append((Vector((x, y0, .02)), Vector((x, y0 + .9, .02))))
    for y0, s in ((3.72, 1), (6.28, -1)):
        A = [Vector((1.72 + 1.2 * math.sin(t), y0 + s * 1.2 * (1 - math.cos(t)) * 0 + s * 1.2 * math.cos(t), .02)) for t in [i * math.pi / 20 for i in range(11)]]; TRAITS[3].extend(zip(A, A[1:])); TRAITS[2].append((Vector((1.72, y0, .02)), Vector((2.92, y0, .02))))

def eau():
    bm = bmesh.new(); bm.faces.new([bm.verts.new((x, y, EAU)) for x, y in ((31, SITE[2]), (SITE[1], SITE[2]), (SITE[1], SITE[3]), (31, SITE[3]))]); return objet('eau', bm)

def traits():
    for k, S in TRAITS.items():
        bm = bmesh.new()
        for a, b in S:
            if (a - b).length > .004: bm.edges.new((bm.verts.new(a), bm.verts.new(b)))
        objet(f'traits_{k}', bm)

def construire():
    bpy.ops.wm.read_factory_settings(use_empty=True); t = time.time(); dit = lambda s: print(s, round(time.time() - t, 1), 's', flush=True)
    beton = corps(); dit('béton'); relever(beton, 'corps', garder=lambda a, b: not (a.z < -5 and b.z < -5 and max(a.x, b.x) < LOGGIA))
    sit = terrain(beton); dit('terrain'); s = SITE
    dehors = lambda a, b: not (-.05 < (a.x + b.x) / 2 < LOGGIA + .05 and -.05 < (a.y + b.y) / 2 < W + .05) and (a.z + b.z) / 2 > FOND + .1 and not (abs(a.z - b.z) < .01 and round(a.z / .45) * .45 > -.01 and abs(a.x - b.x) > 40)
    relever(sit, 'site', .3, dehors); venelle(); l, lp = lettres(sit); relever(l, 'lettres'); relever(lp, 'portrait'); dit('lettres')
    bois(); cabine(); arbres(); dit('mobilier'); gens(); dit('gens'); paves(); eau(); traits()
    for o in bpy.data.objects:
        if o.type == 'MESH' and len(o.data.polygons):
            o.data.validate(); print(f'{o.name:18}', sum(len(p.vertices) - 2 for p in o.data.polygons), 'triangles')
        elif o.type == 'MESH': print(f'{o.name:18}', len(o.data.edges), 'traits')
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(TMP, 'modele.blend')); dit('enregistré')

if __name__ == '__main__': signal.alarm(118); construire()   # machine partagée : jamais plus de deux minutes
