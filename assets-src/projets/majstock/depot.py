# Dépôt MAJSTOCK : chaque objet est rendu seul, en projection orthographique, puis assemblé en HTML (voir components/projets/majstock/iso.ts).
# blender depot.py -- <objet> <dossier> [px par unité] [échantillons]
import bpy, bmesh, sys, math, random
from mathutils import Vector, Matrix
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
quoi, sortie = args[0], args[1]
P = int(args[2]) if len(args) > 2 else 240
ECH = int(args[3]) if len(args) > 3 else 32
A, E_ = math.radians(20), math.radians(28)
ca, sa, ce, se = math.cos(A), math.sin(A), math.cos(E_), math.sin(E_)
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def ecran(x, y, z): return (x * ca - y * sa, x * sa * se + y * ca * se + z * ce)

# --- matières ---
def mat(nom, coul, rug=.5, metal=0., **k):
    m = bpy.data.materials.new(nom); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*[(c / 255) ** 2.2 for c in coul], 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    for n, v in k.items(): b.inputs[n.replace('_', ' ')].default_value = v
    return m
def noeuds(m):
    t = m.node_tree; return t, t.nodes, t.links, t.nodes['Principled BSDF']
def bruit(t, coord, echelle, etire=(1, 1, 1), detail=6):
    n, l = t.nodes, t.links
    mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = etire; l.new(coord, mp.inputs['Vector'])
    b = n.new('ShaderNodeTexNoise'); b.inputs['Scale'].default_value = echelle; b.inputs['Detail'].default_value = detail; l.new(mp.outputs[0], b.inputs['Vector'])
    return b.outputs[0]
def rampe(t, src, stops):
    r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for x, (p, c) in zip(e, stops): x.position = p; x.color = (*[(v / 255) ** 2.2 for v in c], 1)
    t.links.new(src, r.inputs[0]); return r.outputs[0]
def meler(t, a, b, f, mode='MULTIPLY'):
    m = t.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = mode
    if isinstance(f, (int, float)): m.inputs[0].default_value = f
    else: t.links.new(f, m.inputs[0])
    t.links.new(a, m.inputs[6]); t.links.new(b, m.inputs[7]); return m.outputs[2]

def kraft(nom='kraft', clair=(206, 158, 104), sombre=(176, 126, 76)):
    m = mat(nom, clair, .86, Specular_IOR_Level=.22); t, n, l, b = noeuds(m)
    co = n.new('ShaderNodeTexCoord').outputs['Object']
    large = rampe(t, bruit(t, co, 2.2, detail=3), [(.3, sombre), (.7, clair)])
    fibres = rampe(t, bruit(t, co, 95, (1, 1, .5)), [(.3, (222, 216, 207)), (.62, (255, 255, 255))])
    taches = rampe(t, bruit(t, co, 230, detail=2), [(.27, (150, 122, 98)), (.35, (255, 255, 255))])
    # cannelures devinées sous le papier : fines raies verticales
    o = n.new('ShaderNodeTexWave'); o.wave_type = 'BANDS'; o.bands_direction = 'X'; o.inputs['Scale'].default_value = 11; o.inputs['Distortion'].default_value = .25; l.new(co, o.inputs['Vector'])
    raies = rampe(t, o.outputs[0], [(0, (228, 223, 215)), (.6, (255, 255, 255))])
    # arêtes frottées : plus claires
    bv = n.new('ShaderNodeBevel'); bv.samples = 4; bv.inputs[0].default_value = .022
    geo = n.new('ShaderNodeNewGeometry'); dot = n.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; l.new(bv.outputs[0], dot.inputs[0]); l.new(geo.outputs['Normal'], dot.inputs[1])
    c = meler(t, meler(t, meler(t, large, fibres, .8), taches, .55), raies, .8)
    bord = rampe(t, dot.outputs['Value'], [(.9, (255, 255, 255)), (.995, (0, 0, 0))])
    usure = meler(t, bord, rampe(t, bruit(t, co, 14), [(.4, (0, 0, 0)), (.62, (255, 255, 255))]), 1)
    cl = n.new('ShaderNodeRGB'); cl.outputs[0].default_value = (*[(v / 255) ** 2.2 for v in (232, 200, 156)], 1)
    l.new(meler(t, c, cl.outputs[0], usure, 'MIX'), b.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .22; bp.inputs['Distance'].default_value = .006
    l.new(meler(t, fibres, raies, .7), bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m
def acier(nom, coul, rug=.42, metal=.0):
    m = mat(nom, coul, rug, metal); t, n, l, b = noeuds(m); co = n.new('ShaderNodeTexCoord').outputs['Object']
    l.new(rampe(t, bruit(t, co, 7), [(.3, (rug * 200,) * 3), (.75, (rug * 330,) * 3)]), b.inputs['Roughness'])
    bv = n.new('ShaderNodeBevel'); bv.samples = 4; bv.inputs[0].default_value = .008; l.new(bv.outputs[0], b.inputs['Normal'])
    return m
KRAFT = kraft(); FONCE = kraft('fonce', (182, 132, 82), (150, 102, 60)); CLAIR = kraft('clair', (222, 180, 128), (198, 150, 100))
NOIR = acier('noir', (34, 31, 28), .45); INOX = acier('inox', (196, 194, 188), .3, .95); VERT = acier('vert', (10, 98, 47), .36); CAOUT = mat('caoutchouc', (40, 38, 36), .78)
BOIS = mat('bois', (206, 168, 116), .8); ROUGE = acier('rouge', (176, 40, 28), .4)
RUBAN = mat('ruban', (178, 112, 46), .2, Coat_Weight=.5)
def veiner():
    t, n, l, b = noeuds(BOIS); co = n.new('ShaderNodeTexCoord').outputs['Object']
    l.new(rampe(t, bruit(t, co, 5, (.5, 9, 9)), [(.25, (150, 108, 64)), (.7, (218, 184, 134))]), b.inputs['Base Color'])
veiner()

# --- formes ---
def objet(nom, me, m, parent=None):
    o = bpy.data.objects.new(nom, me); sc.collection.objects.link(o); o.data.materials.append(m)
    if parent: o.parent = parent
    return o
def boite(nom, a, b, m, ch=.01, seg=2, froisse=0., coupe=0):
    """boîte entre deux coins, chanfreinée ; froisse : bosses de manutention"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    a, b = Vector(a), Vector(b); d = b - a
    for v in bm.verts: v.co = Vector((v.co.x * d.x, v.co.y * d.y, v.co.z * d.z)) + (a + b) / 2
    if ch: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=ch, segments=seg, profile=.6, affect='EDGES', clamp_overlap=True)
    if coupe: bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > .1], cuts=coupe, use_grid_fill=True)
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = objet(nom, me, m)
    if froisse:
        t = bpy.data.textures.new(nom, 'CLOUDS'); t.noise_scale = .32
        md = o.modifiers.new('f', 'DISPLACE'); md.texture = t; md.strength = froisse; md.mid_level = .5
    o.modifiers.new('n', 'WEIGHTED_NORMAL')
    return o
def tube(nom, a, b, r, m, seg=28, ch=.006):
    a, b = Vector(a), Vector(b); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=(b - a).length)
    bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6 and e.is_manifold and any(len(f.verts) > 4 for f in e.link_faces)], offset=ch, segments=2, affect='EDGES')
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    o = objet(nom, me, m); o.matrix_world = Matrix.Translation((a + b) / 2) @ (b - a).to_track_quat('Z', 'Y').to_matrix().to_4x4(); return o
def plaque(nom, pts, m, ep=.002):
    me = bpy.data.meshes.new(nom); me.from_pydata(pts, [], [tuple(range(len(pts)))]); o = objet(nom, me, m)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = ep; s.offset = 1; return o

def carton(w=.96, d=.7, h=.7, m=KRAFT, poignee=False, ruban=RUBAN):
    e = .014
    c = boite('caisse', (0, 0, 0), (w, d, h - e), m, .014, 3, .012, 7)
    if poignee: # poignée découpée sur le petit côté
        k = boite('trou', (-.1, d / 2 - .13, h * .42), (.05, d / 2 + .13, h * .42 + .075), m, .036, 5); b = c.modifiers.new('b', 'BOOLEAN'); b.object = k; b.operation = 'DIFFERENCE'; k.hide_render = True
        boite('noir', (.03, d / 2 - .12, h * .42), (.032, d / 2 + .12, h * .42 + .075), NOIR, 0)
    for s in (0, 1): # deux rabats qui ne se touchent pas tout à fait
        r = boite('rabat', (.004, .004, 0), (w - .004, d / 2 - .005, e), m, .005, 2, .006, 6)
        if s: r.scale.y = -1; r.location.y = d
        r.location.z = h - e; r.rotation_euler.x = (.022 if not s else -.016); r.location.z -= .002
    y, l = d / 2, .075
    boite('ruban', (-.003, y - l, h + .004), (w + .003, y + l, h + .008), ruban, .0015, 1, .004, 8)
    dents = [(-.0045, y + l - i * (2 * l / 14), h - .2 - (.012 if i % 2 else 0)) for i in range(15)]
    plaque('queue', [(-.0045, y - l, h + .005), (-.0045, y + l, h + .005)] + dents, ruban)

def carton_ouvert(w=1.5, d=1.1, h=1.0):
    """panneaux en vrai carton ondulé : deux papiers et une feuille en vagues, visibles sur la tranche"""
    t = .034
    def panneau(nom, larg, haut, M):
        for z0, z1 in ((0, t * .16), (t * .84, t)):
            o = boite(nom, (0, 0, 0), (larg, haut, z1 - z0), KRAFT, .001, 1, .006, 5); o.matrix_world = M @ Matrix.Translation((0, 0, z0))
        n = int(larg / .0065); pas = larg / n; onde = lambda i: t * .5 + t * .33 * math.sin(i * pas / .042 * 2 * math.pi)
        v = [(i * pas, y, onde(i)) for i in range(n + 1) for y in (.001, haut - .001)]
        me = bpy.data.meshes.new('onde'); me.from_pydata(v, [], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)])
        o = objet('onde-' + nom, me, CLAIR); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = t * .14; s.offset = 0; o.matrix_world = M
    R = lambda a, x: Matrix.Rotation(math.radians(a), 4, x); T = lambda *v: Matrix.Translation(v)
    # murs : largeur en x local, hauteur en y local, épaisseur vers l'intérieur
    face = {'avant': T(0, 0, 0) @ R(90, 'X') @ T(0, 0, -t), 'arriere': T(w, d, 0) @ R(180, 'Z') @ R(90, 'X') @ T(0, 0, -t), 'gauche': T(0, d, 0) @ R(-90, 'Z') @ R(90, 'X') @ T(0, 0, -t), 'droite': T(w, 0, 0) @ R(90, 'Z') @ R(90, 'X') @ T(0, 0, -t)}
    ang = {'avant': 128, 'arriere': 24, 'gauche': 96, 'droite': 70}
    for k, M in face.items():
        larg = w if k in ('avant', 'arriere') else d - 2 * t; dec = 0 if k in ('avant', 'arriere') else t
        panneau(k, larg, h, M @ T(dec, 0, 0)); panneau(k, larg - .012, d / 2 - .01, M @ T(dec + .006, h + .004, t * .5) @ R(ang[k], 'X') @ T(0, 0, -t * .5))
    boite('fond', (t, t, 0), (w - t, d - t, .02), FONCE, 0)

def convoyeur(rouleaux, L=18):
    y0, y1, z = -.62, .62, .42
    for y in (y0, y1):
        boite('rail', (-L / 2, y - .035, z - .2), (L / 2, y + .035, z + .035), NOIR if not rouleaux else INOX, .008)
        for i in range(-int(L), int(L) + 1): tube('vis', (i * .5 + .25, y - .05, z - .08), (i * .5 + .25, y + .05, z - .08), .018, INOX, 12, .003)
    for i in range(-6, 7):
        for y in (y0, y1): boite('pied', (i * 1.5 - .035, y - .03, 0), (i * 1.5 + .035, y + .03, z - .18), NOIR, .006); boite('sabot', (i * 1.5 - .08, y - .07, 0), (i * 1.5 + .08, y + .07, .025), NOIR, .008)
        boite('entretoise', (i * 1.5 - .02, y0, .1), (i * 1.5 + .02, y1, .14), NOIR, .005)
    if rouleaux:
        for i in range(-60, 61): tube('rouleau', (i * .15, y0 + .04, z - .045), (i * .15, y1 - .04, z - .045), .055, INOX)
    else:
        boite('bande', (-L / 2, y0 + .045, z - .03), (L / 2, y1 - .045, z), CAOUT, .004)
        for i in range(-60, 61): boite('nervure', (i * .15 - .006, y0 + .05, z - .001), (i * .15 + .006, y1 - .05, z + .004), CAOUT, .002)

def portique():
    def montant(y0, y1):
        boite('socle', (-.42, y0 - .05, 0), (.42, y1 + .05, .1), NOIR, .02, 3)
        boite('montant', (-.34, y0, .1), (.34, y1, 1.86), VERT, .035, 4)
        boite('plinthe', (-.345, y0 - .005, .1), (.345, y1 + .005, .34), NOIR, .01)
        for i in range(4): tube('vis', (-.25 + (i % 2) * .5, y0 - .012, .44 + (i // 2) * 1.2), (-.25 + (i % 2) * .5, y0 + .01, .44 + (i // 2) * 1.2), .022, INOX, 18, .004)
    montant(-1.02, -.74)
    boite('poutre', (-.38, -1.06, 1.62), (.38, 1.06, 2.16), VERT, .045, 4)
    boite('ecran', (-.3, -1.075, 1.7), (.3, -1.05, 2.08), NOIR, .012, 3)
    boite('joint', (-.385, -1.065, 1.6), (.385, 1.065, 1.625), NOIR, .006)
    tube('feu', (0, -.6, 2.16), (0, -.6, 2.24), .1, NOIR); tube('dome', (0, -.6, 2.24), (0, -.6, 2.4), .085, mat('verre', (240, 240, 235), .12, Transmission_Weight=.5), 40, .03)

def travee(devant):
    w, d = 2.2, .84
    for x in (0, w):
        for y in (0, d):
            if devant and y: continue
            boite('poteau', (x - .035, y - .035, 0), (x + .035, y + .035, 2.02), NOIR, .006)
            for i in range(16): boite('trou', (x - .012, y - .038, .12 + i * .115), (x + .012, y - .034, .16 + i * .115), INOX, 0)
            boite('sabot', (x - .07, y - .07, 0), (x + .07, y + .07, .02), NOIR, .006)
    for z in ((1.14,) if devant else (.1, 1.14)):
        boite('tablette', (.0, -.0, z), (w, d, z + .03), CLAIR, .004)
        for y in (-.03, d - .01): boite('longeron', (.03, y, z - .06), (w - .03, y + .04, z + .032), NOIR, .008)
    if not devant:
        for s in (0, w):
            for z in (.5, 1.6): boite('croix', (s - .012, 0, z), (s + .012, d, z + .03), NOIR, .003)

def palette():
    w, d = 2.2, .9
    for i in range(5): boite('latte', (0, i * .19, .115), (w, i * .19 + .14, .14), BOIS, .005)
    for x in (0, w / 2 - .06, w - .12):
        for y in (0, d / 2 - .06, d - .14): boite('de', (x, y, .025), (x + .12, y + .12, .115), BOIS, .006)
        boite('trav', (x, 0, .0), (x + .12, d, .025), BOIS, .004)

# --- prise de vue : cadre = (gauche, droite, bas, haut) en unités d'écran autour de l'origine du monde ---
CADRES = {
    'carton-bas': (-.34, 1.24, -.14, 1.14), 'carton': (-.34, 1.24, -.14, 1.14), 'carton-haut': (-.34, 1.24, -.14, 1.3),
    'tapis': (-1.5 * ca, 1.5 * ca, -.95, 1.15), 'rouleaux': (-1.5 * ca, 1.5 * ca, -.95, 1.15),
    'portique-fond': (-.95, 1.75, -.75, 2.6), 'portique': (-.95, 1.75, -.75, 2.6),
    'travee': (-.5, 3.1, -.3, 2.75), 'travee-devant': (-.5, 3.1, -.3, 2.75), 'palette': (-.5, 2.5, -.2, .95),
    'ouvert': (-1.1, 2.3, -.35, 2.3), 'ouvert-devant': (-1.1, 2.3, -.35, 2.3),
}
sol = True
if quoi == 'carton-bas': carton(h=.52, m=FONCE)
elif quoi == 'carton': carton(h=.68)
elif quoi == 'carton-haut': carton(h=.86, m=CLAIR, poignee=True)
elif quoi in ('tapis', 'rouleaux'): convoyeur(quoi == 'rouleaux')
elif quoi == 'portique': portique(); sol = False
elif quoi == 'portique-fond':
    boite('socle', (-.42, .69, 0), (.42, 1.07, .1), NOIR, .02, 3); boite('montant', (-.34, .74, .1), (.34, 1.02, 1.86), VERT, .035, 4); boite('plinthe', (-.345, .735, .1), (.345, 1.025, .34), NOIR, .01)
    boite('capteur', (-.2, .7, .6), (.2, .745, 1.4), NOIR, .015, 3)
    portique()
elif quoi == 'travee': travee(False)
elif quoi == 'travee-devant': travee(True); sol = False
elif quoi == 'palette': palette()
elif quoi in ('ouvert', 'ouvert-devant'):
    carton_ouvert()
    if quoi == 'ouvert-devant':
        sol = False
        for o in list(sc.objects):
            if not o.name.startswith(('avant', 'onde-avant')): o.visible_camera = False

if sol:
    me = bpy.data.meshes.new('sol'); me.from_pydata([(-40, -40, 0), (40, -40, 0), (40, 40, 0), (-40, 40, 0)], [], [(0, 1, 2, 3)])
    s = objet('sol', me, mat('sol', (205, 165, 115), .9)); s.is_shadow_catcher = True
g, d, b, h = CADRES[quoi]
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
di = Vector((sa * ce, ca * ce, -se)); ri = Vector((ca, -sa, 0)); up = Vector((sa * se, ca * se, ce))
co.matrix_world = Matrix((ri, up, -di)).transposed().to_4x4()
co.location = ri * (g + d) / 2 + up * (b + h) / 2 - di * 40; cam.clip_end = 200
cam.ortho_scale = max(d - g, h - b)
sc.render.resolution_x, sc.render.resolution_y = round((d - g) * P), round((h - b) * P); sc.render.resolution_percentage = 100

def lampe(nom, typ, dirv, e, taille, coul):
    L = bpy.data.lights.new(nom, typ); L.energy = e; L.color = coul
    if typ == 'SUN': L.angle = taille
    o = bpy.data.objects.new(nom, L); sc.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(dirv).to_track_quat('-Z', 'Y'); return o
lampe('cle', 'SUN', (.6, .62, -1.15), 2.7, .3, (1, .955, .88))
lampe('face', 'SUN', (-.25, 1, -.35), .75, .5, (1, .97, .93))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.93, .95, 1, 1); bg.inputs[1].default_value = .62
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = ECH; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.filepath = f'{sortie}/{quoi}.png'
bpy.ops.render.render(write_still=True)
