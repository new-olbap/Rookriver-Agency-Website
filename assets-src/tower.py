"""La tour de Rook & River, modélisée en code. Unité : 1 = 4 m environ. Face avant = -Y (devient +Z en glTF).
Usage : python tower.py [preview|build]"""
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get('OUT', HERE)
T8 = math.tan(math.pi / 8); C8 = math.cos(math.pi / 8)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def obj(name, bm, smooth=False):
    me = bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o); return o

def face_matrix(k): return Matrix.Rotation(k * math.pi / 4, 4, 'Z')     # k = 0 : face avant (-Y)

def octa(bm, a, z):
    """anneau octogonal d'apothème a"""
    R = a / C8
    return [bm.verts.new((R * math.sin(t), -R * math.cos(t), z)) for t in [(i + .5) * math.pi / 4 for i in range(8)]]

def loft(name, outer, inner=None):
    """révolution octogonale fermée ; outer/inner = [(apothème, z), ...] de bas en haut"""
    bm = bmesh.new(); prof = list(outer) + list(reversed(inner or [])); rings = [octa(bm, a, z) for a, z in prof]
    n = len(rings)
    for i in range(n if inner else n - 1):
        r0, r1 = rings[i], rings[(i + 1) % n]
        for j in range(8): bm.faces.new((r0[j], r0[(j + 1) % 8], r1[(j + 1) % 8], r1[j]))
    if not inner: bm.faces.new(rings[-1]); bm.faces.new(list(reversed(rings[0])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj(name, bm)

def box(bm, M, x0, x1, y0, y1, z0, z1, taper=0):
    """boîte dans le repère d'une face : x le long de la face, y vers l'extérieur, z en haut"""
    P = [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
    vs = []
    for i, (x, y, z) in enumerate(P):
        if i >= 4 and taper: x -= math.copysign(taper, x - (x0 + x1) / 2)
        vs.append(bm.verts.new(M @ Vector((x, -y, z))))
    for f in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)): bm.faces.new([vs[i] for i in f])
    return vs

def arch_prism(bm, M, w, h, y0, y1, z0, seg=10):
    """prisme à arc plein cintre, base z0, hauteur totale h, traversant de y0 à y1"""
    r = w / 2; pts = [(-r, z0), (r, z0)] + [(r * math.cos(t), z0 + h - r + r * math.sin(t)) for t in [i * math.pi / seg for i in range(seg + 1)]]
    a = [bm.verts.new(M @ Vector((x, -y0, z))) for x, z in pts]; b = [bm.verts.new(M @ Vector((x, -y1, z))) for x, z in pts]; n = len(pts)
    bm.faces.new(a); bm.faces.new(list(reversed(b)))
    for i in range(n): bm.faces.new((a[(i + 1) % n], a[i], b[i], b[(i + 1) % n]))

def tube(bm, pts, r, seg=8, closed=False):
    """tube de rayon r (nombre ou liste) le long de pts, repères transportés"""
    n = len(pts); rr = r if isinstance(r, (list, tuple)) else [r] * n; rings = []; up = None
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        if up is None: up = d.orthogonal().normalized()
        up = (up - d * up.dot(d)).normalized(); s = d.cross(up)
        rings.append([bm.verts.new(p + (up * math.cos(t) + s * math.sin(t)) * rr[i]) for t in [k * 2 * math.pi / seg for k in range(seg)]])
    for a, b in zip(rings, rings[1:]):
        for k in range(seg): bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])

def cut(o, cutter, op='DIFFERENCE'):
    m = o.modifiers.new('b', 'BOOLEAN'); m.operation = op; m.object = cutter; m.solver = 'EXACT'
    m.use_self = True      # les outils de coupe se chevauchent entre eux
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear(); old = o.data; o.data = me; bpy.data.meshes.remove(old); bpy.data.objects.remove(cutter); return o

def join(name, objs):
    bm = bmesh.new()
    for o in objs: bm.from_mesh(o.data); bpy.data.objects.remove(o)
    return obj(name, bm)

# ------------------------------------------------------------------ gabarit
Z_BASE, Z1, Z2, Z3, Z_CORB, Z_CROWN, Z_TOP = 2.2, 2.2, 3.9, 5.6, 7.3, 7.95, 9.0
A_SHAFT = lambda z: 1.5 - .08 * (z - Z_BASE) / (Z_CORB - Z_BASE)
A_IN = 1.18                      # apothème intérieur des tambours : place pour les salles
A_CROWN = 1.96

# ------------------------------------------------------------------ le lit de la rivière
def surf(z):
    """apothème de la surface extérieure à la hauteur z"""
    P = [(0, 2.5), (.22, 2.5), (.24, 2.32), (.46, 2.32), (.48, 2.14), (.7, 2.1), (Z_BASE - .02, 1.56), (Z_BASE, 1.5), (Z_CORB, 1.42), (Z_CROWN - .12, 1.93), (Z_CROWN, 1.96), (Z_TOP, 1.96)]
    for (z0, a0), (z1, a1) in zip(P, P[1:]):
        if z <= z1: return a0 + (a1 - a0) * (z - z0) / (z1 - z0)
    return P[-1][1]
def meander(n=400, w0=1.5, bends=2.2, phase=-.3):
    """courbe de Langbein-Leopold : la direction oscille en sinus le long du parcours, comme un vrai cours d'eau"""
    u = z = 0; P = [(0, 0)]
    for i in range(n):
        w = w0 * math.sin(2 * math.pi * bends * (i + .5) / n + phase) * min(1, (n - i) / (n * .16)); u -= math.sin(w); z -= math.cos(w); P.append((u, z))
    return [(x / -z, y / -z) for x, y in P]      # hauteur totale ramenée à 1
_M = meander(); Z_SRC, Z_MOUTH = 8.42, -.05
def river(t):
    """t = 0 à la source (créneau avant droit), 1 à l'embouchure (face avant) -> (angle, z, largeur)"""
    i = max(0, min(len(_M) - 1, t * (len(_M) - 1))); k = min(int(i), len(_M) - 2); f = i - k; h = Z_SRC - Z_MOUTH
    u = (_M[k][0] * (1 - f) + _M[k + 1][0] * f) * h; z = Z_SRC + (_M[k][1] * (1 - f) + _M[k + 1][1] * f) * h
    return math.pi / 8 + u / 1.62, z, .2 + .36 * max(0, t) ** 1.3
def on_surface(th, z, lift=0.):
    a = surf(z); k = (th + math.pi / 8) % (math.pi / 4) - math.pi / 8
    soft = 1 / math.cos(max(-math.pi / 8 + .06, min(math.pi / 8 - .06, k)))      # arrondit le passage des arêtes
    r = (a + lift) * soft; return Vector((r * math.sin(th), -r * math.cos(th), z))

def river_tube(rise, grow=0.):
    """tube posé sur le lit ; rise = hauteur du sommet au-dessus de la paroi (None : tranchée ouverte)"""
    bm = bmesh.new(); N = 300; pts, rad = [], []
    for i in range(N + 1):
        th, z, w = river(i / N); r = w / 2 + grow; pts.append(on_surface(th, z, -.012 if rise is None else rise - r)); rad.append(r)
    tube(bm, pts, rad, 14); return obj('lit', bm)

def carve(o, z0, z1):
    """berges en relief, puis lit creusé, le tout limité à la tranche z0..z1 de la pièce"""
    bm = bmesh.new(); box(bm, Matrix(), -4, 4, -4, 4, z0, z1); slab = obj('tranche', bm); bank = cut(river_tube(.045, .06), slab, 'INTERSECT')
    cut(o, bank, 'UNION'); return cut(o, river_tube(None))


# ------------------------------------------------------------------ pièces de la coque
def panels(o, z0, z1, inset=.13, depth=.05):
    """caissons en creux sur les faces planes extérieures comprises entre z0 et z1"""
    bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
    F = [f for f in bm.faces if len(f.verts) == 4 and abs(f.normal.z) < .3 and f.normal.xy.dot(f.calc_center_median().xy) > 0
         and min(v.co.z for v in f.verts) > z0 - 1e-3 and max(v.co.z for v in f.verts) < z1 + 1e-3 and f.calc_area() > .5]
    bmesh.ops.inset_individual(bm, faces=F, thickness=inset, depth=0); bmesh.ops.inset_individual(bm, faces=F, thickness=.022, depth=-depth)
    bm.normal_update(); bm.to_mesh(o.data); bm.free(); return o

def drum(i, z0, z1):
    a0, a1 = A_SHAFT(z0), A_SHAFT(z1); b = .05
    o = loft(f'tambour_{"ABC"[i]}', [(a0 + b, z0), (a0 + b, z0 + .1), (a0, z0 + .13), (a1, z1 - .13), (a1 + b, z1 - .1), (a1 + b, z1)], [(A_IN, z0), (A_IN, z1)])
    panels(o, z0 + .12, z1 - .12)
    bm = bmesh.new()
    for k in range(8):
        if (k + i) % 2 == 0:
            arch_prism(bm, face_matrix(k), .15, .8, .9, 1.9, z0 + .46); arch_prism(bm, face_matrix(k), .3, .96, a0 - .1, 1.9, z0 + .39)
    # deux formes qui se chevauchent : union implicite par le solveur exact
    m = obj('meurtrieres', bm); return cut(o, m)

def base():
    o = loft('base', [(2.5, 0), (2.5, .2), (2.47, .23), (2.32, .24), (2.32, .44), (2.29, .47), (2.14, .48), (2.1, .7), (1.6, 2.0), (1.6, 2.2)])
    panels(o, .69, 2.01, .12, .045)
    porch = bmesh.new()
    for k in (2, 4, 6): arch_prism(porch, face_matrix(k), 1.02, 1.3, 1.3, 2.17, .46, 14)
    cut(o, obj('porches', porch), 'UNION')
    niche = bmesh.new()
    for k in (2, 4, 6): arch_prism(niche, face_matrix(k), .72, 1.12, 1.15, 2.6, .5, 14)
    return cut(o, obj('niches', niche))

def crown():
    o = loft('couronne', [(1.47, 7.3), (1.47, 7.4), (1.42, 7.43), (1.93, 7.86), (1.97, 7.9), (1.97, 8.0), (1.93, 8.03), (1.93, 8.36), (1.97, 8.4), (1.97, 8.46)],
             [(A_IN, 7.3), (A_IN, 8.05), (1.62, 8.1), (1.62, 8.46)])
    ar = bmesh.new()
    for k in range(8):
        for x in (-.53, 0, .53): arch_prism(ar, face_matrix(k) @ Matrix.Translation((x, 0, 0)), .4, .62, 1.44, 2.4, 7.2, 10)
    cut(o, obj('arcature', ar))
    mer = bmesh.new(); fw = 2 * 1.97 * T8
    for k in range(8):
        M = face_matrix(k); w = fw * .31
        box(mer, M, -w, w, 1.62, 1.97, 8.3, 8.86); box(mer, M, -w - .035, w + .035, 1.585, 2.005, 8.86, 8.93); box(mer, M, -w - .035, w + .035, 1.585, 2.005, 8.93, 9.03, .11)
    m = obj('merlons', mer)
    slit = bmesh.new()
    for k in range(8): arch_prism(slit, face_matrix(k), .08, .34, 1.4, 2.3, 8.47, 6)
    cut(m, obj('fentes', slit)); cut(o, m, 'UNION')
    notch = bmesh.new(); M = Matrix.Rotation(math.pi / 8, 4, 'Z'); arch_prism(notch, M, .2, .3, 1.3, 2.4, 8.28, 6)
    return cut(o, obj('deversoir', notch))

def plate(name, z, t=.06):
    """plancher de salle"""
    return loft(name, [(A_IN - .01, z - t), (A_IN - .01, z)])

# ------------------------------------------------------------------ serrurerie : échelle, tuyaux, galerie
def fittings(z0, z1, name):
    bm = bmesh.new(); M3, M5 = face_matrix(3), face_matrix(5)
    prof = lambda z, off: surf(z) + off
    zs = [z0 + (z1 - z0) * i / 14 for i in range(15)]
    for x in (-.11, .11): tube(bm, [M3 @ Vector((x, -prof(z, .1), z)) for z in zs], .014, 6)
    z = math.ceil(z0 / .085) * .085
    while z < z1: tube(bm, [M3 @ Vector((-.11, -prof(z, .1), z)), M3 @ Vector((.11, -prof(z, .1), z))], .009, 5); z += .085
    for x, r in ((-.2, .062), (.08, .045), (.24, .03)):
        tube(bm, [M5 @ Vector((x, -prof(z, .03 + r), z)) for z in zs], r, 12)
        for zc in (z0 + .06, z1 - .06):
            tube(bm, [M5 @ Vector((x, -prof(zc - .025, .03 + r), zc - .025)), M5 @ Vector((x, -prof(zc + .025, .03 + r), zc + .025))], r * 1.55, 12)
    return obj(name, bm)

def gallery(z=2.2):
    o = loft('galerie', [(1.78, z - .05), (1.8, z - .03), (1.8, z)], [(1.5, z - .05), (1.5, z)])
    bm = bmesh.new()
    for k in range(8):
        M = face_matrix(k); hw = 1.76 * T8
        for h, r in ((.27, .013), (.15, .008)): tube(bm, [M @ Vector((-hw, -1.76, z + h)), M @ Vector((hw, -1.76, z + h))], r, 6)
        for i in range(4): x = -hw + 2 * hw * i / 4; tube(bm, [M @ Vector((x, -1.76, z)), M @ Vector((x, -1.76, z + .27))], .01, 5)
        for x in (-.4, .4): box(bm, M, x - .025, x + .025, 1.52, 1.76, z - .16, z - .05)
    return o, obj('garde_corps', bm)

# ------------------------------------------------------------------ finitions : rivets, inscription, eau
def rivets(z0, z1, name):
    """rivets le long des cadres de caissons ; aucun là où passe la rivière"""
    R = [(on_surface(*river(i / 160)[:2]), river(i / 160)[2]) for i in range(161)]; bm = bmesh.new(); n = 0
    for k in range(8):
        M = face_matrix(k); hw = lambda z: surf(z) * T8 - .06
        for z in [z0 + .2 + i * (z1 - z0 - .4) / 9 for i in range(10)]:
            for sx in (-1, 1):
                p = M @ Vector((sx * hw(z), -surf(z), z)); d = (M @ Vector((0, -1, 0))).normalized()
                if k in (3, 5) or min((p - q).length - w for q, w in R) < .02: continue
                up = Vector((0, 0, 1)); sd = d.cross(up); r = .02; n += 1
                a = [bm.verts.new(p + (sd * math.cos(t) + up * math.sin(t)) * r) for t in [i * math.pi / 3 for i in range(6)]]
                b = [bm.verts.new(p + d * r * .55 + (sd * math.cos(t) + up * math.sin(t)) * r * .62) for t in [i * math.pi / 3 for i in range(6)]]
                for i in range(6): bm.faces.new((a[i], a[(i + 1) % 6], b[(i + 1) % 6], b[i]))
                bm.faces.new(b)
    return obj(name, bm)

def inscription(name):
    """lettres de bronze rapportées sur le bandeau de la couronne, un mot par face"""
    f = bpy.data.fonts.load(os.path.join(HERE, 'berge.ttf')); parts = []
    for k, t in enumerate(['', 'Courant', 'de source', 'coule', 'Le reste', 'Eau', 'Structure', 'Rook & River']):
        if not t: continue
        c = bpy.data.curves.new('t', 'FONT'); c.body, c.font, c.size, c.align_x, c.align_y, c.extrude, c.resolution_u = t, f, .225, 'CENTER', 'CENTER', .014, 1
        to = bpy.data.objects.new('t', c); scene.collection.objects.link(to); bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(to.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(to)
        me.transform(face_matrix(k) @ Matrix.Translation((0, -1.944, 8.195)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); parts.append(obj('texte', bm))
    return join(name, parts)

def water(z0, z1, name):
    """nappe d'eau dans le lit : u = largeur, v = distance parcourue (en unités), pour que le courant soit continu d'une pièce à l'autre"""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); N, W = 420, 6; rows, dist, prev = [], 0, None
    for i in range(N + 1):
        th, z, w = river(i / N); c = on_surface(th, z, -.028)
        if prev is not None: dist += (c - prev).length
        prev = c; d = (on_surface(*river(min(1, (i + 1) / N))[:2]) - on_surface(*river(max(0, (i - 1) / N))[:2])).normalized(); nrm = Vector((math.sin(th), -math.cos(th), 0)); sd = d.cross(nrm).normalized()
        rows.append((z, dist, [bm.verts.new(c + sd * w * .47 * (j / W * 2 - 1) + nrm * (.02 * (j / W * 2 - 1) ** 2)) for j in range(W + 1)]))
    for (za, da, A), (zb, db, B) in zip(rows, rows[1:]):
        if not z0 <= (za + zb) / 2 < z1: continue
        for j in range(W):
            f = bm.faces.new((A[j], B[j], B[j + 1], A[j + 1]))
            for l, (u, v) in zip(f.loops, ((j / W, da), (j / W, db), ((j + 1) / W, db), ((j + 1) / W, da))): l[uv].uv = (u, v)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); return obj(name, bm, True)

# ------------------------------------------------------------------ assemblage
SPANS = {'base': (0, 2.2), 'A': (2.2, 3.9), 'B': (3.9, 5.6), 'C': (5.6, 7.3), 'couronne': (7.3, 8.6)}
def build():
    """-> coque (cuivre), fer (serrurerie), eau, par pièce démontable"""
    shell = {'base': base(), 'A': drum(0, 2.2, 3.9), 'B': drum(1, 3.9, 5.6), 'C': drum(2, 5.6, 7.3), 'couronne': crown()}
    for k, (z0, z1) in SPANS.items(): carve(shell[k], z0, z1)
    gal, rail = gallery(); cut(gal, river_tube(None, .12)); cut(rail, river_tube(None, .22))
    grate = bmesh.new()
    for k in (2, 4, 6):
        for i in range(5): x = -.28 + .14 * i; tube(grate, [face_matrix(k) @ Vector((x, -1.62, .5)), face_matrix(k) @ Vector((x, -1.62, 1.6))], .018, 6)
        for z in (.8, 1.15): tube(grate, [face_matrix(k) @ Vector((-.36, -1.62, z)), face_matrix(k) @ Vector((.36, -1.62, z))], .018, 6)
    for k in 'ABC': z0, z1 = SPANS[k]; shell[k] = join(k, [shell[k], rivets(z0, z1, 'r')])
    shell['couronne'] = join('couronne', [shell['couronne'], inscription('i')])
    shell['base'] = join('base', [shell['base'], gal, rivets(.6, 2.15, 'r')])
    iron = {k: fittings(max(.5, z0), min(8.3, z1), 'fer_' + k) for k, (z0, z1) in SPANS.items()}
    iron['base'] = join('fer_base', [iron['base'], rail, obj('grilles', grate)])
    flow = {k: water(-1 if k == 'base' else z0, z1, 'eau_' + k) for k, (z0, z1) in SPANS.items()}
    for k, o in shell.items(): o.name = 'coque_' + k
    return shell, iron, flow

# ------------------------------------------------------------------ rendu d'essai
def copper(patina=True):
    m = bpy.data.materials.new('cuivre'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    bev = N.new('ShaderNodeBevel'); bev.samples = 6; bev.inputs['Radius'].default_value = .018
    geo = N.new('ShaderNodeNewGeometry'); n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 1.7; n1.inputs['Detail'].default_value = 9
    ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .5; ao.samples = 6
    mix = N.new('ShaderNodeMath'); mix.operation = 'MULTIPLY_ADD'; L.new(n1.outputs['Fac'], mix.inputs[0]); mix.inputs[1].default_value = 1.5
    inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = .25; L.new(ao.outputs['AO'], inv.inputs[1]); L.new(inv.outputs[0], mix.inputs[2])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .1, .42; L.new(mix.outputs[0], r.inputs[0])
    c = N.new('ShaderNodeMix'); c.data_type = 'RGBA'; c.inputs['A'].default_value = (.62, .25, .13, 1); c.inputs['B'].default_value = (.16, .42, .34, 1); L.new(r.outputs[0], c.inputs['Factor']); L.new(c.outputs['Result'], b.inputs['Base Color'])
    met = N.new('ShaderNodeMath'); met.operation = 'SUBTRACT'; met.inputs[0].default_value = 1; L.new(r.outputs[0], met.inputs[1]); L.new(met.outputs[0], b.inputs['Metallic'])
    ro = N.new('ShaderNodeMapRange'); L.new(r.outputs[0], ro.inputs['Value']); ro.inputs['To Min'].default_value, ro.inputs['To Max'].default_value = .32, .85; L.new(ro.outputs[0], b.inputs['Roughness'])
    L.new(bev.outputs[0], b.inputs['Normal']); return m

def preview(path, cam=(3.4, -17.5, 5.6), look=(0, 0, 4.45), lens=50, res=(560, 740), spp=24):
    scene.render.engine = 'CYCLES'; c = scene.cycles; c.samples = spp; c.use_denoising = True; c.max_bounces = 4; scene.render.threads_mode = 'AUTO'
    scene.render.resolution_x, scene.render.resolution_y = res; scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'
    w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links
    g = n.new('ShaderNodeTexGradient'); tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, -math.pi / 2, 0); l.new(tc.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], g.inputs[0])
    rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (.02, .05, .05, 1); rp.color_ramp.elements[1].color = (.5, .62, .6, 1); l.new(g.outputs[0], rp.inputs[0]); l.new(rp.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = .6
    def area(loc, e, size, col):
        d = bpy.data.lights.new('a', 'AREA'); d.energy, d.size, d.color = e, size, col; o = bpy.data.objects.new('a', d); o.location = loc; scene.collection.objects.link(o); o.rotation_euler = (Vector((0, 0, 4.5)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    area((-9, -6, 9), 1500, 3, (1, .86, .7)); area((8, 3, 7), 1100, 5, (.6, .85, .95)); area((3, -10, 2), 200, 6, (1, .95, .9))
    d = bpy.data.cameras.new('c'); d.lens = lens; o = bpy.data.objects.new('c', d); scene.collection.objects.link(o); scene.camera = o; o.location = cam; o.rotation_euler = (Vector(look) - Vector(cam)).to_track_quat('-Z', 'Y').to_euler()
    bm = bmesh.new(); bmesh.ops.create_grid(bm, size=60, x_segments=1, y_segments=1); fl = obj('eau', bm); wm = bpy.data.materials.new('eau'); wm.use_nodes = True; p = wm.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (.004, .014, .012, 1); p.inputs['Roughness'].default_value = .06; fl.data.materials.append(wm); fl.location.z = .1
    for i, (c, l, f) in enumerate([(cam, look, lens)] if not os.environ.get('VUES') else [((-4, -7.5, 7.6), (0, -1, 6.6), 50), ((2.6, -8, 1.7), (0, 0, 1.25), 42), ((5, 15, 7), (0, 0, 4.5), 50), ((-2.5, -9, 13.5), (0, 0, 7.6), 60)]):
        o.location = c; o.rotation_euler = (Vector(l) - Vector(c)).to_track_quat('-Z', 'Y').to_euler(); d.lens = f
        scene.render.filepath = path.replace('.png', f'_{i}.png') if os.environ.get('VUES') else path; bpy.ops.render.render(write_still=True)

def bake(objs, size=2048):
    """dépliage commun, normales chanfreinées, occlusion, arêtes ; R = occlusion, G = arêtes usées, B = creux"""
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    for o in objs:
        if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=.0015, area_weight=0, margin_method='FRACTION'); bpy.ops.object.mode_set(mode='OBJECT')
    m = bpy.data.materials.new('bake'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; img = N.new('ShaderNodeTexImage'); N.active = img
    bev = N.new('ShaderNodeBevel'); bev.samples = 8; bev.inputs['Radius'].default_value = .02; L.new(bev.outputs[0], b.inputs['Normal'])
    for o in objs: o.data.materials.clear(); o.data.materials.append(m)
    scene.render.engine = 'CYCLES'; scene.cycles.use_denoising = False; res = {}
    def go(name, kind, spp, **kw):
        im = bpy.data.images.new(name, size, size, float_buffer=False); im.colorspace_settings.name = 'Non-Color'; img.image = im; scene.cycles.samples = spp
        bpy.ops.object.bake(type=kind, margin=6, use_clear=True, **kw); im.filepath_raw = os.path.join(OUT, name + '.png'); im.file_format = 'PNG'; im.save(); print('bake', name, flush=True)
    go('tour_n', 'NORMAL', 12, normal_space='TANGENT')
    # occlusion courte portée, arêtes convexes (écart entre normale chanfreinée et géométrique) et creux, en émission
    em = N.new('ShaderNodeEmission'); cmb = N.new('ShaderNodeCombineColor'); ao = N.new('ShaderNodeAmbientOcclusion'); ao.samples = 12; ao.inputs['Distance'].default_value = .55; ao2 = N.new('ShaderNodeAmbientOcclusion'); ao2.samples = 8; ao2.inputs['Distance'].default_value = .12; ao2.inside = True
    ao3 = N.new('ShaderNodeAmbientOcclusion'); ao3.samples = 8; ao3.inputs['Distance'].default_value = .09
    for i, a in enumerate((ao, ao2, ao3)): L.new(a.outputs['AO'], cmb.inputs[i])
    L.new(cmb.outputs[0], em.inputs[0]); L.new(em.outputs[0], N['Material Output'].inputs[0]); go('tour_m', 'EMIT', 14)

def export(objs, path):
    for o in bpy.data.objects: o.select_set(o in objs)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_materials='NONE', export_tangents=False, export_animations=False)
    print('glb', os.path.getsize(path) // 1024, 'kB')

if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'preview'
    import time; t = time.time(); shell, iron, flow = build()
    print('modèle', round(time.time() - t, 1), 's, triangles :', {k: sum(len(p.vertices) - 2 for p in o.data.polygons) for d in (shell, iron, flow) for k, o in ((x.name, x) for x in d.values())}, flush=True)
    if mode == 'preview':
        cu = copper(); fe = bpy.data.materials.new('fer'); fe.use_nodes = True; i = fe.node_tree.nodes['Principled BSDF']; i.inputs['Base Color'].default_value = (.05, .045, .04, 1); i.inputs['Metallic'].default_value = 1; i.inputs['Roughness'].default_value = .45
        wa = bpy.data.materials.new('eau'); wa.use_nodes = True; i = wa.node_tree.nodes['Principled BSDF']; i.inputs['Base Color'].default_value = (.02, .16, .13, 1); i.inputs['Roughness'].default_value = .05
        for d, m in ((shell, cu), (iron, fe), (flow, wa)):
            for o in d.values(): o.data.materials.clear(); o.data.materials.append(m)
        t = time.time(); preview(os.environ.get('PNG', '/tmp/tour.png')); print('rendu', round(time.time() - t, 1), 's')
    else:
        t = time.time(); bake(list(shell.values()), int(os.environ.get('TAILLE', 2048))); print('bake', round(time.time() - t, 1), 's')
        export([*shell.values(), *iron.values(), *flow.values()], os.path.join(OUT, 'tour_brute.glb'))
