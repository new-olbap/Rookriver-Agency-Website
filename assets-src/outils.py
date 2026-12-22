"""Outils communs aux objets vus de face (vantail, compteur) : formes, bois mouillé, bronze patiné, lumière, rendu.
Face avant = -Y, z en haut. Modifier un matériau ici le change pour tous."""
import bpy, bmesh, math
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene

def mesh(name, bm, mat, bevel=0., smooth=False):
    me = bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = smooth
    if bevel: m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 2; m.limit_method = 'ANGLE'
    return o
def boite(name, mat, x0, x1, y0, y1, z0, z1, bevel=.02, rot=0.):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    bm.transform(Matrix.Diagonal((x1 - x0, y1 - y0, z1 - z0, 1))); o = mesh(name, bm, mat, bevel); o.location = c; o.rotation_euler.y = rot; return o
def rond(name, mat, x, y, z, r, l, seg=20, axe='Y', bevel=.01):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=l)
    if axe == 'Y': bm.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
    o = mesh(name, bm, mat, bevel, True); o.location = (x, y, z); return o

def noeuds(nom):
    m = bpy.data.materials.new(nom); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; return m, n, b
def N(t, k, **p):
    n = t.nodes.new(k)
    for a, v in p.items(): setattr(n, a, v)
    return n
def rampe(t, src, *arrets):
    r = N(t, 'ShaderNodeValToRGB'); t.links.new(src, r.inputs[0]); e = r.color_ramp.elements
    while len(e) < len(arrets): e.new(.5)
    for el, (p, c) in zip(e, arrets): el.position = p; el.color = (*c, 1) if len(c) == 3 else c
    return r.outputs[0]
def bruit(t, vec, ech, det=6, rug=.6, dist=0.):
    n = N(t, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = ech; n.inputs['Detail'].default_value = det; n.inputs['Roughness'].default_value = rug; n.inputs['Distortion'].default_value = dist
    t.links.new(vec, n.inputs['Vector']); return n.outputs['Fac' if 'Fac' in n.outputs else 0]
def etire(t, vec, s):
    m = N(t, 'ShaderNodeMapping'); m.inputs['Scale'].default_value = s; t.links.new(vec, m.inputs['Vector']); return m.outputs[0]
def mele(t, f, a, b, mode='MIX'):
    m = N(t, 'ShaderNodeMix', data_type='RGBA', blend_type=mode)
    for s, v in (('Factor_Float', f), ('A_Color', a), ('B_Color', b)):
        k = next(i for i in m.inputs if i.identifier == s)
        if isinstance(v, bpy.types.NodeSocket): t.links.new(v, k)
        else: k.default_value = v if isinstance(v, (int, float)) else (*v, 1)
    return next(o for o in m.outputs if o.identifier == 'Result_Color')
def calc(t, op, a, b=0., c=None):
    m = N(t, 'ShaderNodeMath', operation=op)
    for i, v in enumerate((a, b) if c is None else (a, b, c)):
        if isinstance(v, bpy.types.NodeSocket): t.links.new(v, m.inputs[i])
        else: m.inputs[i].default_value = v
    return m.outputs[0]

def bois(nom, couche):
    """couche 'v' : fil vertical, 'h' : fil horizontal. Sec et argenté en haut, noir et verdi sous la ligne d'eau."""
    m, t, b = noeuds(nom); g = N(t, 'ShaderNodeNewGeometry'); al = N(t, 'ShaderNodeObjectInfo'); mo = g.outputs['Position']
    dec = N(t, 'ShaderNodeVectorMath', operation='ADD'); t.links.new(mo, dec.inputs[0]); k = N(t, 'ShaderNodeVectorMath', operation='SCALE'); k.inputs[0].default_value = (37, 11, 53); t.links.new(al.outputs['Random'], k.inputs['Scale']); t.links.new(k.outputs[0], dec.inputs[1])
    v = dec.outputs[0]; s = (1, 1, .045) if couche == 'v' else (.045, 1, 1)
    fil = bruit(t, etire(t, v, s), 26, 9, .68, .5); large = bruit(t, etire(t, v, tuple(c * .5 for c in s)), 7, 4, .55, 1.2); fente = bruit(t, etire(t, v, s), 58, 3, .5)
    c = rampe(t, fil, (.28, (.045, .029, .018)), (.47, (.17, .112, .066)), (.6, (.33, .235, .15)), (.78, (.5, .4, .285)))
    c = mele(t, calc(t, 'MULTIPLY', large, .75), c, rampe(t, fil, (.3, (.09, .085, .075)), (.7, (.47, .46, .42)))) # gris argenté du bois lavé
    ton = N(t, 'ShaderNodeHueSaturation'); t.links.new(c, ton.inputs['Color']); t.links.new(calc(t, 'MULTIPLY_ADD', al.outputs['Random'], .45, .4), ton.inputs['Value']); c = ton.outputs[0]
    z = N(t, 'ShaderNodeSeparateXYZ'); t.links.new(mo, z.inputs[0]); bord = bruit(t, etire(t, mo, (1.4, 1, .5)), 2.2, 5, .62)
    haut = calc(t, 'ADD', calc(t, 'MULTIPLY', z.outputs[2], .2), calc(t, 'MULTIPLY_ADD', bord, -1.7, .72)) # 0 sous l'eau, 1 au sec
    coul = calc(t, 'MULTIPLY', rampe(t, bruit(t, etire(t, mo, (7, 1, .22)), 1.6, 4, .6), (.56, (0, 0, 0)), (.72, (1, 1, 1))), .5) # coulures sous les ferrures
    c = mele(t, coul, c, (.2, .075, .03), 'MIX')
    alg = rampe(t, bruit(t, etire(t, mo, (3, 1, .7)), 5, 7, .7), (.3, (.007, .018, .012)), (.6, (.028, .075, .038)), (.8, (.11, .2, .09)))
    sec = rampe(t, haut, (.12, (0, 0, 0)), (.42, (1, 1, 1))); c = mele(t, sec, alg, c)
    f = rampe(t, fente, (.34, (.12, .12, .12)), (.42, (1, 1, 1))); c = mele(t, .8, c, f, 'MULTIPLY')
    t.links.new(c, b.inputs['Base Color'])
    t.links.new(rampe(t, haut, (.1, (.13,) * 3), (.42, (.72,) * 3)), b.inputs['Roughness'])
    bp = N(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .7; bp.inputs['Distance'].default_value = .03; t.links.new(calc(t, 'MULTIPLY_ADD', fente, .6, calc(t, 'MULTIPLY', fil, .5)), bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal'])
    return m
def metal(nom):
    """bronze coulé : nu sur les arêtes, vert-de-gris dans les creux et les coulures"""
    m, t, b = noeuds(nom); g = N(t, 'ShaderNodeNewGeometry'); p = g.outputs['Position']
    a = bruit(t, etire(t, p, (1, 1, .55)), 5.5, 8, .66, .3); fin = bruit(t, p, 60, 4, .6)
    v = rampe(t, a, (.44, (0, 0, 0)), (.6, (1, 1, 1))); nu = rampe(t, fin, (.3, (.2, .075, .035)), (.7, (.62, .28, .15)))
    vert = rampe(t, fin, (.3, (.07, .2, .165)), (.7, (.3, .56, .46)))
    t.links.new(mele(t, v, nu, vert), b.inputs['Base Color']); t.links.new(rampe(t, v, (0., (.95,) * 3), (1., (.08,) * 3)), b.inputs['Metallic']); t.links.new(rampe(t, v, (0., (.33,) * 3), (1., (.82,) * 3)), b.inputs['Roughness'])
    bp = N(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .012; t.links.new(calc(t, 'MULTIPLY_ADD', fin, .5, calc(t, 'MULTIPLY', a, .8)), bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal'])
    return m
def aire(p, but, e, taille, c):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = taille; l.color = c; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(but) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); scene.collection.objects.link(o)
def soleil(vers, e, angle, c):
    """lumière uniforme : deux tronçons voisins gardent la même teinte au raccord"""
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = angle; l.color = c; o = bpy.data.objects.new('s', l); o.rotation_euler = Vector(vers).to_track_quat('-Z', 'Y').to_euler(); scene.collection.objects.link(o)
def monde(couleur=(.42, .56, .52), force=.32):
    w = bpy.data.worlds.new('w'); w.use_nodes = True; f = w.node_tree.nodes['Background']; f.inputs[0].default_value = (*couleur, 1); f.inputs[1].default_value = force; scene.world = w
def rendre(sortie, cadre, larg, spp):
    """vue de face, sans perspective, fond transparent. cadre = (x0, x1, z0, z1)"""
    x0, x1, z0, z1 = cadre; cw, ch = x1 - x0, z1 - z0
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(cw, ch); co = bpy.data.objects.new('c', c); co.location = ((x0 + x1) / 2, -20, (z0 + z1) / 2); co.rotation_euler = (math.pi / 2, 0, 0); scene.collection.objects.link(co); scene.camera = co
    r = scene.render; r.engine = 'CYCLES'; r.resolution_x = larg; r.resolution_y = round(larg * ch / cw); r.film_transparent = True; r.filepath = sortie; r.image_settings.color_mode = 'RGBA'
    scene.cycles.samples = spp; scene.cycles.use_denoising = True; scene.cycles.max_bounces = 5; scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'
    bpy.ops.render.render(write_still=True)
