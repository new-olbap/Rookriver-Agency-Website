"""Bobines de laine et navette de tisserand, modélisées et rendues pour PÉNÉLOPE.
blender -b -P objets.py -- <dossier de sortie> <bobine|navette> <couleur hex> <nom> [pixels] [échantillons]"""
import bpy, bmesh, sys, math
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[-6:]
SORTIE, QUOI, HEXA, NOM = A[:4]
PX, ECH = int(A[4]) if len(A) > 4 else 700, int(A[5]) if len(A) > 5 else 32
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

def lin(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x < .04 else ((x + .055) / 1.055) ** 2.4 for x in v] + [1]

def matiere(nom, couleur, rug, grain=None, sheen=0, metal=0):
    m = bpy.data.materials.new(nom); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    b = N['Principled BSDF']; b.inputs['Base Color'].default_value = couleur; b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if sheen: b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Sheen Roughness'].default_value = .5
    if grain:
        co, mp, n, r, bp = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeMapping'), N.new('ShaderNodeTexNoise'), N.new('ShaderNodeValToRGB'), N.new('ShaderNodeBump')
        mp.inputs['Scale'].default_value = grain['echelle']; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .62; n.inputs['Scale'].default_value = 1
        r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .7
        r.color_ramp.elements[0].color = grain['fonce']; r.color_ramp.elements[1].color = couleur
        L.new(co.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], n.inputs[0]); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
        bp.inputs['Strength'].default_value = grain['relief']; bp.inputs['Distance'].default_value = .01; L.new(n.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m

teinte = lin(HEXA)
LAINE = matiere('laine', teinte, .92, dict(echelle=(60, 60, 60), fonce=[c * .62 for c in teinte[:3]] + [1], relief=.5), sheen=.35)
BOIS = matiere('hetre', lin('d9a873'), .42, dict(echelle=(26, 26, 1.6), fonce=lin('a8703f'), relief=.12))
ACIER = matiere('acier', lin('c9ced0'), .24, metal=1)

def objet(nom, bm, m):
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nom, me); S.collection.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    return o

def tourner(profil, n=96):
    bm = bmesh.new(); R = []
    for r, z in profil: R.append([bm.verts.new((r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n), z)) for k in range(n)])
    for a, b in zip(R, R[1:] + R[:1]):
        for k in range(n): bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

def fil(points, rayon, brins=3, pas=.17):
    """un fil est fait de brins tordus l'un autour de l'autre : la torsion est de la vraie géométrie"""
    c = bpy.data.curves.new('fil', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = rayon * .56; c.bevel_resolution = 2
    for b in range(brins):
        s, L = [], 0
        for i, p in enumerate(points):
            q = points[min(i + 1, len(points) - 1)]; o = points[max(i - 1, 0)]
            t = (q - o).normalized(); n1 = t.cross(Vector((0, 0, 1))).normalized(); n2 = t.cross(n1)
            if i: L += (p - o).length
            a = 2 * math.pi * (L / pas + b / brins)
            s.append(p + (n1 * math.cos(a) + n2 * math.sin(a)) * rayon * .5)
        sp = c.splines.new('POLY'); sp.points.add(len(s) - 1)
        for k, p in enumerate(s): sp.points[k].co = (*p, 1)
    o = bpy.data.objects.new('fil', c); S.collection.objects.link(o); c.materials.append(LAINE); return o

def enroulement(z0, z1, r0, bombe, rayon, couches=2, axe='z', n=300):
    P = []; tours = int((z1 - z0) / (rayon * 1.72)); sens = 1
    for c in range(couches):
        for i in range(tours * n):
            u = i / (tours * n); u = u if sens > 0 else 1 - u
            a = 2 * math.pi * (c * tours + i / n) + c * .4
            r = r0 + c * rayon * 1.5 + bombe * math.sin(math.pi * u) ** .6 + rayon * .22 * math.sin(a * .37 + u * 40)
            z = z0 + (z1 - z0) * u
            P.append(Vector((r * math.cos(a), r * math.sin(a), z)) if axe == 'z' else Vector((z, r * math.cos(a), r * math.sin(a))))
        sens = -sens
    return P

if QUOI == 'bobine':
    # profil tourné : perçage, joues épaisses chanfreinées, deux filets gravés, âme
    demi = [(.17, 1.17), (.2, 1.2), (.86, 1.2), (.93, 1.17), (.96, 1.12), (.96, 1.07), (.935, 1.055), (.935, 1.035), (.96, 1.02), (.96, .97), (.92, .93), (.6, .88), (.46, .8)]
    objet('bobine', tourner(demi + [(r, -z) for r, z in reversed(demi)]), BOIS)
    fil(enroulement(-.83, .83, .56, .2, .052), .052)
    for o in S.objects: o.location.z += 1.2
    cible, cam, echelle = Vector((.16, 0, 1.12)), Vector((0, -9, 3.6)), 3.3
    res = (PX, PX)
else:
    n, m, R, bm = 90, 40, [], bmesh.new()
    for i in range(n + 1):
        x = -3 + 6 * i / n; e = max(.02, (1 - (abs(x) / 3.02) ** 2.3)) ** .62
        a, h = .52 * e, .34 * e ** .8
        R.append([bm.verts.new((x, a * math.copysign(abs(math.cos(t)) ** .78, math.cos(t)), h * math.copysign(abs(math.sin(t)) ** .62, math.sin(t)))) for t in [2 * math.pi * k / m for k in range(m)]])
    for a, b in zip(R, R[1:]):
        for k in range(m): bm.faces.new((a[k], a[(k + 1) % m], b[(k + 1) % m], b[k]))
    bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    BOIS.node_tree.nodes['Mapping'].inputs['Scale'].default_value = (1.4, 22, 22)
    coque = objet('navette', bm, BOIS)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, .3)); t = bpy.context.object; t.scale = (3, .56, .8)
    bv = t.modifiers.new('b', 'BEVEL'); bv.width = .24; bv.segments = 8; bv.affect = 'EDGES'
    bpy.ops.object.transform_apply(scale=True)
    bo = coque.modifiers.new('evide', 'BOOLEAN'); bo.object = t; bo.solver = 'EXACT'; bo.operation = 'DIFFERENCE'
    ch = coque.modifiers.new('chanfrein', 'BEVEL'); ch.width = .02; ch.segments = 2; ch.limit_method = 'ANGLE'; ch.angle_limit = .7
    t.hide_render = True
    fil(enroulement(-1.12, 1.12, .1, .1, .036, 2, 'x', 90), .036, 3, .12)
    bpy.ops.mesh.primitive_cylinder_add(radius=.04, depth=3.1, rotation=(0, math.pi / 2, 0)); bpy.context.object.data.materials.append(ACIER)
    for s in (-1, 1):
        o = objet('pointe', tourner([(.001, 0), (.02, .02), (.05, .1), (.1, .26), (.115, .3), (.115, .36), (.001, .36)], 40), ACIER)
        o.rotation_euler.y = -s * math.pi / 2; o.location.x = s * 3.16
        bpy.context.view_layer.update()
    cible, cam, echelle = Vector((0, 0, 0)), Vector((0, -2.2, 8)), 6.7
    res = (int(PX * 1.6), int(PX * .6))

bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0 if QUOI == 'bobine' else -.36)); bpy.context.object.is_shadow_catcher = True
def lampe(p, t, e, c):
    l = bpy.data.lights.new('l', 'AREA'); l.size, l.energy, l.color = t, e, c
    o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = p; o.rotation_euler = (cible - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
lampe((-3.4, -4, 9), 3.6, 760, (1, .97, .9)); lampe((6, -3, 3), 5, 130, (.88, .94, 1)); lampe((1, 6, 6), 3, 260, (1, 1, 1))
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.9, .92, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = echelle; o = bpy.data.objects.new('c', c); S.collection.objects.link(o)
o.location = cam + cible; o.rotation_euler = (cible - o.location).to_track_quat('-Z', 'Y').to_euler(); S.camera = o
S.render.engine = 'CYCLES'; S.cycles.samples = ECH; S.cycles.use_denoising = True; S.cycles.device = 'CPU'
S.render.film_transparent = True; S.render.resolution_x, S.render.resolution_y = res; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = f'{SORTIE}/{NOM}.png'
bpy.ops.render.render(write_still=True)
