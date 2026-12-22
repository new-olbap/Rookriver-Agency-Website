"""Le flacon d'ÉCLAT, modélisé en code. Unité : 1 = 1 cm. Repère de travail = celui de three.js (x droite, y haut, z vers le visiteur).
Usage : blender flacon.py [export | rendu fichier.png]
L'export écrit flacon.glb (verre gravé, bouchon, bague) et flacon.json (plans de taille et cavité), que le calcul de lumière de la page relit."""
import bpy, bmesh, json, math, os, sys
from mathutils import Matrix, Vector

ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.join(ICI, '..', '..', '..')
bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene
V = lambda x, y, z: Vector((x, -z, y))                       # three -> Blender
sin, cos, rad = lambda a: math.sin(math.radians(a)), lambda a: math.cos(math.radians(a)), math.radians

# ------------------------------------------------------------------ cotes
DEMI = [2.1, 2.45, 2.45]; ARETE = [2.5, 2.69, 2.5]            # demi-épaisseurs entre pans opposés, puis entre arêtes opposées
H, EPAULE, COL = 8.4, 7.1, 1.35
CAVITE = dict(x=2., z=1.4, y=4.75, h=2.9, k=1.3); NIVEAU = 6.15
TUBE = (.13, 2.25); POMPE = (.46, 6.95)

def plan(angle, r0, y0, r1, y1):
    """plan incliné tourné vers `angle`, passant par (r0, y0) et (r1, y1) dans la coupe verticale ; normale vers l'extérieur"""
    n = Vector((y1 - y0, r0 - r1)).normalized()
    return [n.x * sin(angle), n.y, n.x * cos(angle), n.x * r0 + n.y * y0]
PLANS = [[sin(a), 0, cos(a), DEMI[a // 60 % 3]] for a in range(0, 360, 60)]                              # 0-2 pans lisses, 3-5 pans taillés
PLANS += [[sin(a), 0, cos(a), ARETE[(a - 30) // 60 % 3]] for a in range(30, 360, 60)]
PLANS += [plan(a, DEMI[a // 60 % 3], EPAULE, COL, H) for a in range(0, 360, 60)]
PLANS += [plan(a, ARETE[(a - 30) // 60 % 3], 5.1 if a == 90 else 6.2, 1.34 if a == 90 else 1.5, H) for a in range(30, 360, 60)]  # à 90 degrés : l'éclat, une facette plus profonde
PLANS += [plan(a, DEMI[a // 60 % 3] - .38, 0, DEMI[a // 60 % 3], .5) for a in range(0, 360, 60)]
PLANS += [[0, 1, 0, H], [0, -1, 0, 0]]

# ------------------------------------------------------------------ outils
def objet(nom, bm, lisse=False):
    me = bpy.data.meshes.new(nom); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = lisse
    o = bpy.data.objects.new(nom, me); scene.collection.objects.link(o); return o
def appliquer(o):
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()), preserve_all_data_layers=True, depsgraph=bpy.context.evaluated_depsgraph_get())
    o.modifiers.clear(); o.data = me; return o
def couper(o, outil, op='DIFFERENCE', soi=False):
    m = o.modifiers.new('b', 'BOOLEAN'); m.operation, m.object, m.solver, m.material_mode = op, outil, 'EXACT', 'TRANSFER'; m.use_self = soi
    appliquer(o); bpy.data.objects.remove(outil); return o
def chanfrein(o, largeur, segments=2, angle=20):
    m = o.modifiers.new('c', 'BEVEL'); m.width, m.segments, m.limit_method, m.angle_limit, m.harden_normals = largeur, segments, 'ANGLE', rad(angle), True
    for p in o.data.polygons: p.use_smooth = True
    return appliquer(o)
def matiere(nom):
    m = bpy.data.materials.get(nom) or bpy.data.materials.new(nom); m.use_nodes = True; return m
def revolution(nom, profil, n=128, rayon=None):
    """profil = [(r, y)] fermé sur l'axe ; rayon(i, r, y) module le rayon (moletage)"""
    bm = bmesh.new(); anneaux = []
    for r, y in profil: anneaux.append([bm.verts.new(V((rayon(i, r, y) if rayon else r) * math.sin(2 * math.pi * i / n), y, (rayon(i, r, y) if rayon else r) * math.cos(2 * math.pi * i / n))) for i in range(n)])
    for a, b in zip(anneaux, anneaux[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(anneaux[0]); bm.faces.new(anneaux[-1]); return objet(nom, bm)

def lettres(mot, corps, prof, foyer, fente=.05):
    """texte plein, centré, dans le plan XY, chaque lettre fendue par un rayon parti de `foyer` : la même coupe que le titre de la page"""
    police = bpy.data.fonts.load(os.path.join(ICI, 'ysabeau-860.ttf'), check_existing=True); x = 0; L = []
    for c in mot:
        cu = bpy.data.curves.new('t', 'FONT'); cu.body, cu.font, cu.size, cu.extrude, cu.resolution_u = c, police, corps, prof, 5
        t = bpy.data.objects.new('t', cu); scene.collection.objects.link(t); bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t)
        xs = [v.co.x for v in me.vertices]; me.transform(Matrix.Translation((x - min(xs), 0, 0))); x += max(xs) - min(xs) + corps * (.02 if c in 'LA' else .05); L.append(me)
    bm = bmesh.new()
    for me in L:
        me.transform(Matrix.Translation((-(x - corps * .05) / 2, -corps * .33, 0)))
        o = bpy.data.objects.new('l', me); scene.collection.objects.link(o)
        xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]; c = Vector(((min(xs) + max(xs)) / 2, corps * .0)); d = c - Vector(foyer)
        no = Vector((-d.y, d.x, 0)).normalized()                 # deux demi-lettres refermées : plus sûr qu'un booléen sur des contours de police
        for s in (1, -1):
            w = bmesh.new(); w.from_mesh(me); bmesh.ops.remove_doubles(w, verts=w.verts, dist=1e-4)
            r = bmesh.ops.bisect_plane(w, geom=w.verts[:] + w.edges[:] + w.faces[:], plane_co=c.to_3d() + no * s * corps * fente / 2, plane_no=no * s, clear_inner=True)
            bmesh.ops.holes_fill(w, edges=[e for e in w.edges if e.is_boundary], sides=0); bmesh.ops.recalc_face_normals(w, faces=w.faces)
            m = bpy.data.meshes.new('demi'); w.to_mesh(m); w.free(); bm.from_mesh(m)
        bpy.data.objects.remove(o)
    return objet('mot', bm)

# ------------------------------------------------------------------ verre
def polytope():
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=40)
    for a, b, c, h in PLANS:
        n = V(a, b, c); r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=n * h, plane_no=n, clear_outer=True)
        bmesh.ops.contextual_create(bm, geom=[e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-3); bmesh.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts, edges=bm.edges); return objet('verre', bm)

def verre():
    o = polytope(); chanfrein(o, .07, 3); o.data.materials.clear(); o.data.materials.append(matiere('verre'))
    for k, a in enumerate((0, 60, 120)):                       # le nom est gravé sur les trois pans lisses : le flacon a trois avants
        t = lettres('ÉCLAT', .88 if k == 0 else .68, .07, (.5, 6))   # dans l'épaisseur claire du pied : c'est là que le nom se lit
        t.data.transform(Matrix.Rotation(rad(a), 4, 'Z') @ Matrix.Translation((0, -DEMI[k], 1.02)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
        t.data.materials.append(matiere('givre')); couper(o, t, soi=True)
    return o

# ------------------------------------------------------------------ bouchon tourné, tranché en biais, gravé ; bague
PENTE, Y_AXE, TOUR = 32, 11.25, -46    # la coupe regarde le visiteur, un peu vers la droite
def bouchon():
    n = 192; mol = lambda i, r, y: r - (.035 if 9.02 < y < 9.44 and i % 4 > 1 else 0)
    prof = [(1.05, 8.96), (1.34, 8.96), (1.4, 9.02), (1.4, 9.03), (1.4, 9.43), (1.4, 9.44), (1.4, 9.5), (1.34, 9.52), (1.34, 9.58), (1.4, 9.6), (1.4, 13)]
    o = revolution('bouchon', prof, n, mol)
    bm = bmesh.new(); bm.from_mesh(o.data); no = Matrix.Rotation(rad(PENTE), 4, 'Y') @ Vector((0, 0, 1)); co = Vector((0, 0, Y_AXE))
    r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    f = bmesh.ops.contextual_create(bm, geom=[e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)])['faces']
    bmesh.ops.bevel(bm, geom=[e for x in f for e in x.edges], offset=.06, segments=3, affect='EDGES', profile=.5); bm.to_mesh(o.data); bm.free()
    # l'accent du É, entaillé dans la coupe : la signature du nom, lisible à toutes les tailles
    b = bmesh.new(); q = [(-.62, -.2), (-.62, .05), (.72, .34), (.72, -.34)]; f = [[b.verts.new((x, y, z)) for x, y in q] for z in (-.16, .3)]
    b.faces.new(f[0][::-1]); b.faces.new(f[1])
    for i in range(4): b.faces.new((f[0][i], f[0][(i + 1) % 4], f[1][(i + 1) % 4], f[1][i]))
    bmesh.ops.recalc_face_normals(b, faces=b.faces); t = objet('accent', b); t.data.transform(Matrix.Translation(co) @ Matrix.Rotation(rad(PENTE), 4, 'Y') @ Matrix.Rotation(rad(180 + 34), 4, 'Z'))
    o.data.materials.clear(); o.data.materials.append(matiere('metal')); t.data.materials.append(matiere('creux')); couper(o, t)
    o.data.transform(Matrix.Rotation(rad(TOUR), 4, 'Z')); return o
def bague():
    o = revolution('bague', [(.9, 8.38), (1.2, 8.38), (1.24, 8.42), (1.24, 8.78), (1.2, 8.82), (1.0, 8.82), (1.0, 9.1)], 96); o.data.materials.append(matiere('metal')); return o

def lisser_par_angle(o, angle=32):
    for p in o.data.polygons: p.use_smooth = True
    o.data.validate(); o.data.name = o.name; o.data.set_sharp_from_angle(angle=rad(angle)); return o

# ------------------------------------------------------------------ dedans : cavité, liquide au ménisque, tube, pompe (pour les rendus)
def dedans(liquide):
    c = CAVITE; bm = bmesh.new(); N, M = 96, 60; an = []
    def r(y): return min(1, c['k'] * math.sqrt(max(0, 1 - ((y - c['y']) / c['h']) ** 2)))
    y0, y1 = c['y'] - c['h'], NIVEAU if liquide else c['y'] + c['h']
    ys = [y0 + (y1 - y0) * (1 - math.cos(math.pi * i / M)) / 2 for i in range(1, M)] + ([y1] if liquide else [])
    e = .996 if liquide else 1
    for y in ys: an.append([bm.verts.new(V(c['x'] * r(y) * e * math.sin(2 * math.pi * i / N), y, c['z'] * r(y) * e * math.cos(2 * math.pi * i / N))) for i in range(N)])
    if liquide:                                                # ménisque : le liquide grimpe d'un millimètre et demi le long du verre
        for i, v in enumerate(an[-1]): v.co.z += .14
        for d in (.03, .07, .13, .22, .4, .8):
            k = 1 - d / 1.4; an.append([bm.verts.new(V(c['x'] * r(y1) * k * math.sin(2 * math.pi * i / N), y1 + .14 * math.exp(-d / .07), c['z'] * r(y1) * k * math.cos(2 * math.pi * i / N))) for i in range(N)])
    for a, b in zip(an, an[1:]):
        for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i]))
    bm.faces.new(an[0]); bm.faces.new(an[-1]); return objet('liquide' if liquide else 'cavite', bm, True)
def tube():
    return revolution('tube', [(TUBE[0] * .7, TUBE[1]), (TUBE[0], TUBE[1]), (TUBE[0], POMPE[1])], 24)
def pompe():
    return revolution('pompe', [(.2, POMPE[1] - .25), (.3, POMPE[1] - .2), (.3, POMPE[1]), (POMPE[0], POMPE[1] + .05), (POMPE[0], 7.4), (.72, 7.45), (.72, H)], 48)

# ------------------------------------------------------------------ sorties
def exporter(objets):
    for o in bpy.data.objects: o.select_set(o in objets)
    brut = os.path.join(os.environ.get('OUT', '/tmp'), 'flacon-brut.glb')
    bpy.ops.export_scene.gltf(filepath=brut, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_materials='EXPORT', export_texcoords=False, export_animations=False)
    json.dump(dict(plans=[[round(v, 5) for v in p] for p in PLANS], demi=DEMI, cavite=CAVITE, niveau=NIVEAU, tube=TUBE, pompe=POMPE, hauteur=H, bouchon=dict(r=1.4, bas=8.96, axe=Y_AXE, n=[round(v, 5) for v in (sin(PENTE) * cos(TOUR), cos(PENTE), -sin(PENTE) * sin(TOUR))])), open(os.path.join(RACINE, 'components/projets/eclat/flacon.json'), 'w'))
    print('export', brut, os.path.getsize(brut) // 1024, 'ko', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objets})

def rendre(sortie, cam=(2.5, 13, 34), vise=(0, 5.6, 0), foc=85, taille=(620, 760), n=48):
    scene.render.engine = 'CYCLES'; cy = scene.cycles; cy.samples, cy.use_denoising, cy.max_bounces, cy.transmission_bounces, cy.caustics_refractive = n, True, 14, 12, True
    scene.render.resolution_x, scene.render.resolution_y = taille; scene.view_settings.view_transform = 'AgX'
    def bsdf(nom, **k):
        b = matiere(nom).node_tree.nodes['Principled BSDF']
        for c, v in k.items(): b.inputs[c.replace('_', ' ')].default_value = v
        return b
    bsdf('verre', Base_Color=(1, 1, 1, 1), Roughness=0, IOR=1.52, Transmission_Weight=1); bsdf('givre', Base_Color=(1, .97, .9, 1), Roughness=.45, IOR=1.52, Transmission_Weight=.7)
    bsdf('metal', Base_Color=(.62, .6, .57, 1), Metallic=1, Roughness=.28); bsdf('creux', Base_Color=(.05, .035, .03, 1), Metallic=.6, Roughness=.5)
    li = matiere('liquide'); bsdf('liquide', Base_Color=(1, 1, 1, 1), Roughness=0, IOR=1.36 / 1.52, Transmission_Weight=1)
    ab = li.node_tree.nodes.new('ShaderNodeVolumeAbsorption'); ab.inputs['Color'].default_value = (.86, .45, .06, 1); ab.inputs['Density'].default_value = .55; li.node_tree.links.new(ab.outputs[0], li.node_tree.nodes['Material Output'].inputs['Volume'])
    bsdf('air', Base_Color=(1, 1, 1, 1), Roughness=0, IOR=1 / 1.52, Transmission_Weight=1); bsdf('tube', Base_Color=(1, 1, 1, 1), Roughness=.1, IOR=1.1, Transmission_Weight=1)
    ca, liq, tu, po = dedans(False), dedans(True), tube(), pompe()
    for o, m in ((ca, 'air'), (liq, 'liquide'), (tu, 'tube'), (po, 'metal')): o.data.materials.append(matiere(m))
    bm = bmesh.new(); bmesh.ops.create_grid(bm, size=60, x_segments=1, y_segments=1); sol = objet('table', bm); bsdf('table', Base_Color=(.2, .06, .015, 1), Roughness=.5); sol.data.materials.append(matiere('table'))
    w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.32, .09, .02, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
    def lampe(p, e, t, col):
        d = bpy.data.lights.new('a', 'AREA'); d.energy, d.size, d.color = e, t, col; o = bpy.data.objects.new('a', d); o.location = V(*p); scene.collection.objects.link(o); o.rotation_euler = (V(0, 5, 0) - V(*p)).to_track_quat('-Z', 'Y').to_euler()
    lampe((-3, 13, -10), 3500, .8, (1, .93, .82)); lampe((-16, 9, 8), 1500, 6, (1, .9, .8)); lampe((15, 12, 3), 1200, 5, (1, .85, .7))
    d = bpy.data.cameras.new('c'); d.lens = foc; o = bpy.data.objects.new('c', d); scene.collection.objects.link(o); scene.camera = o; o.location = V(*cam); o.rotation_euler = (V(*vise) - V(*cam)).to_track_quat('-Z', 'Y').to_euler()
    scene.render.filepath = sortie; bpy.ops.render.render(write_still=True)

if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'export'
    P = [lisser_par_angle(verre(), 40), lisser_par_angle(bouchon()), lisser_par_angle(bague())]
    for o in P: print(o.name, len(o.data.polygons), 'faces', [m.name for m in o.data.materials], [tuple(round(x, 2) for x in d) for d in (o.dimensions,)])
    if mode == 'export': exporter(P)
    else: rendre(sys.argv[2], **(json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}))
