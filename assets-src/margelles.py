"""Neuf couronnes de tour vues du ciel, une par projet, chacune dans sa matière. Le puits est transparent, sauf l'ombre portée sur l'eau : la page montre le projet dessous.
Demi-largeur de l'image : 1,74 unité, reprise dans components/creations/carte.ts.
Usage : python margelles.py <dossier> <slug|tous> [largeur=640] [echantillons=48]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import random
import outils
from outils import *
C8 = math.cos(math.pi / 8); EXT, INT = 1.5, 1.05 # apothèmes de la margelle

def hexa(h): h = h.lstrip('#'); return tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (0, 2, 4))
def anneau(name, mat, profil, bevel=.03, seg=8, lisse=False, rot=0.):
    """profil fermé (apothème, z) tourné sur huit pans"""
    bm = bmesh.new(); k = C8 if seg == 8 else 1; R = [[bm.verts.new((a / k * math.cos(t), a / k * math.sin(t), z)) for t in [(i + .5) * 2 * math.pi / seg + rot for i in range(seg)]] for a, z in profil]
    for i in range(len(R)):
        A, B = R[i], R[(i + 1) % len(R)]
        for j in range(seg): bm.faces.new((A[j], A[(j + 1) % seg], B[(j + 1) % seg], B[j]))
    return mesh(name, bm, mat, bevel, lisse)
MARGELLE = [(INT, 0), (EXT, 0), (EXT + .1, -.16), (EXT + .1, -.5), (INT, -.5)]
PUITS = [(INT + .02, -.4), (INT + .3, -.4), (INT + .3, -2.5), (INT + .02, -2.5)]
def place(o, k, r=(EXT + INT) / 2, z=0., tourne=0.):
    a = k * math.pi / 4; o.location = (math.cos(a) * r, math.sin(a) * r, z); o.rotation_euler = (0, 0, a + math.pi / 2 + tourne); return o
def bloc(mat, l=.7, p=.44, h=.42, bevel=.03, pointe=0.):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.transform(Matrix.Diagonal((l, p, h, 1)))
    for v in bm.verts:
        v.co.x += math.copysign(.045, v.co.x) * (-v.co.y / p * 2) # les joues suivent le rayon
        if v.co.z > 0 and pointe: v.co.x *= 1 - pointe; v.co.y *= 1 - pointe * .6
        v.co.z += h / 2
    return mesh('merlon', bm, mat, bevel)
def mat(nom, c, rug=.6, met=0., relief=0., ech=20., coat=0., var=.0):
    m, t, b = noeuds(nom); p = N(t, 'ShaderNodeTexCoord').outputs['Object'] if var < 0 else N(t, 'ShaderNodeNewGeometry').outputs['Position']; f = bruit(t, p, ech, 7, .62)
    b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = met; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .03
    t.links.new(rampe(t, f, (.3, tuple(x * (1 - abs(var)) for x in c)), (.7, tuple(min(1, x * (1 + abs(var))) for x in c))), b.inputs['Base Color'])
    if relief: bp = N(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = relief; bp.inputs['Distance'].default_value = .02; t.links.new(f, bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal'])
    return m, t, b
def onde(t, b, sorte, ech, force, dist=0., couleur=None):
    """sillons réguliers : cannelures de carton, fil enroulé, brossage"""
    w = N(t, 'ShaderNodeTexWave', wave_type=sorte[0], **({'bands_direction': sorte[1]} if sorte[0] == 'BANDS' else {'rings_direction': sorte[1]})); w.inputs['Scale'].default_value = ech; w.inputs['Distortion'].default_value = dist
    t.links.new(N(t, 'ShaderNodeTexCoord').outputs['Object'], w.inputs['Vector']); bp = N(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = force; bp.inputs['Distance'].default_value = .02; t.links.new(w.outputs['Fac' if 'Fac' in w.outputs else 1], bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal'])
    if couleur: t.links.new(rampe(t, w.outputs[1], (.2, couleur[0]), (.7, couleur[1])), b.inputs['Base Color'])

def majstock():
    kraft, t, b = mat('kraft', hexa('#b98a55'), .82, 0, .15, 34, 0, .16); onde(t, b, ('RINGS', 'Z'), 9, .25, .4)
    bord, t, b = mat('tranche', hexa('#a97a48'), .9); onde(t, b, ('BANDS', 'Z'), 16, .9, 0, (hexa('#6f4a26'), hexa('#d0a26a')))
    scotch = mat('scotch', hexa('#d7b27a'), .16, 0, 0, 5, .6)[0]; blanc = mat('etiquette', (.8, .8, .76), .7)[0]; vert = mat('encre', hexa('#0b6b34'), .6)[0]; noir = mat('barres', (.02, .02, .02), .7)[0]
    anneau('puits', bord, PUITS, 0); anneau('margelle', kraft, MARGELLE)
    for k in range(8):
        h = .4 + random.uniform(-.05, .08); r = random.uniform(-.07, .07); place(bloc(kraft, .7, .46, h, .012), k, tourne=r)
        o = boite('scotch', scotch, -.36, .36, -.05, .05, 0, .004, 0); place(o, k, z=h + .001, tourne=r)
        o = boite('rabat', noir, -.35, .35, -.004, .004, 0, .002, 0); place(o, k, z=h - .0005, tourne=r)
        if k % 2: o = boite('etiq', blanc, .08, .3, -.2, -.07, 0, .004, 0); place(o, k, z=h + .003, tourne=r); [place(boite('barre', noir, .1 + i * .024, .1 + i * .024 + .006 + .008 * (i * 7 % 3 == 0), -.18, -.1, 0, .003, 0), k, z=h + .0065, tourne=r) for i in range(8)]
        else: o = rond('tampon', vert, 0, 0, 0, .085, .003, 40, 'Z', 0); place(o, k, 1.12, h + .003, r); o = rond('coeur', kraft, 0, 0, 0, .066, .004, 40, 'Z', 0); place(o, k, 1.12, h + .0035, r); o = boite('ok', vert, -.05, .05, -.012, .012, 0, .003, 0); place(o, k, 1.12, h + .005, r + .3)
def penelope():
    fils = [('#8f1626', '#c5293c'), ('#c9b92f', '#f2e76a'), ('#efe6d3', '#fffaf0'), ('#211810', '#4d3a2a')]
    def fil(i, ech, sorte=('BANDS', 'Z')): m, t, b = mat(f'fil{i}{sorte[1]}', hexa(fils[i][0]), .75); onde(t, b, sorte, ech, .9, .25, (tuple(x * .45 for x in hexa(fils[i][0])), hexa(fils[i][1]))); return m
    tour = fil(1, 17, ('RINGS', 'Z')); anneau('puits', fil(1, 13), PUITS, 0, 64, True); bois = mat('buis', hexa('#c79a62'), .5, 0, .2, 22, .3, .2)[0]
    anneau('margelle', tour, MARGELLE, .05); m = [fil(0, 26), fil(2, 26), fil(0, 26), fil(3, 26)]; dessus = [fil(i, 34, ('RINGS', 'Z')) for i in (0, 2, 0, 3)]
    for k in range(8):
        for z, r, l in ((.03, .27, .05), (.45, .27, .05)): place(rond('joue', bois, 0, 0, 0, r, l, 48, 'Z', .012), k, z=z)
        place(rond('bobine', m[k % 4], 0, 0, 0, .22, .36, 48, 'Z', .01), k, z=.24); place(rond('ame', dessus[k % 4], 0, 0, 0, .15, .03, 48, 'Z', .01), k, z=.475); place(rond('trou', mat('trou', (.02, .012, .008), .9)[0], 0, 0, 0, .055, .02, 32, 'Z', 0), k, z=.486)
    bm = bmesh.new(); pts = [Vector((math.cos(a) * (1.28 + .12 * math.sin(a * 3.2)), math.sin(a) * (1.28 + .12 * math.sin(a * 3.2)), .012)) for a in [i * .03 for i in range(150)]] # un fil échappé
    prec = None
    for q in pts:
        an = [bm.verts.new(q + Vector((math.cos(u) * .014 * q.x / 1.3, math.cos(u) * .014 * q.y / 1.3, math.sin(u) * .014))) for u in [j * math.pi / 3 for j in range(6)]]
        if prec: [bm.faces.new((prec[j], prec[(j + 1) % 6], an[(j + 1) % 6], an[j])) for j in range(6)]
        prec = an
    mesh('fil', bm, m[0], 0, True)
def eclat():
    m, t, b = noeuds('ambre'); b.inputs['Base Color'].default_value = (.98, .5, .1, 1); b.inputs['Transmission Weight'].default_value = .93; b.inputs['Roughness'].default_value = .03; b.inputs['IOR'].default_value = 1.52
    fond = mat('laque', hexa('#5a2608'), .25, 0, 0, 3, .8, .3)[0]; dore = mat('dore', hexa('#d9973e'), .2, 1, .04, 60)[0]
    anneau('puits', fond, PUITS, 0); anneau('assise', dore, [(INT, -.42), (EXT + .06, -.42), (EXT + .06, -.52), (INT, -.52)], .01); anneau('margelle', m, [(INT, 0), (EXT, 0), (EXT + .1, -.16), (EXT + .1, -.41), (INT, -.41)], .07)
    for k in range(8): place(bloc(m, .72, .44, .42, .085, .1), k, z=.004)
    anneau('filet', dore, [(INT + .012, .004), (INT + .04, .004), (INT + .04, .02), (INT + .012, .02)], 0)
def orbit():
    alu, t, b = mat('alu', hexa('#c9ced6'), .28, 1); onde(t, b, ('RINGS', 'Z'), 60, .12, .6); noir = mat('ano', hexa('#15171c'), .35, .9)[0]; o_ = mat('orange', hexa('#ff4b1f'), .32, 0, 0, 5, .7)[0]; chrome = mat('chrome', (.86, .88, .9), .05, 1)[0]
    anneau('puits', noir, PUITS, 0, 96, True); anneau('margelle', alu, MARGELLE, .06)
    for k in range(8): place(bloc(noir if k == 5 else alu, .7, .42, .38, .1), k)
    anneau('gorge', noir, [(1.255, .001), (1.285, .001), (1.285, .008), (1.255, .008)], 0, 128, True)
    for a, r, m in ((.42, .1, chrome), (1.22, .06, o_), (2.75, .13, chrome), (3.6, .045, o_), (5.1, .08, chrome), (5.92, .055, chrome)):
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=r); s = mesh('astre', bm, m, 0, True); s.location = (math.cos(a) * 1.27, math.sin(a) * 1.27, r + .005 if abs((a / (math.pi / 4)) % 1 - .5) < .24 else r + .39)
def aube():
    terre = mat('terre', hexa('#c9764f'), .85, 0, .6, 9, 0, .22)[0]; chaux = mat('chaux', hexa('#f0dcc6'), .9, 0, .5, 14, 0, .1)[0]; feuille = mat('olivier', hexa('#5d6b3c'), .5, 0, .1, 30, .2, .25)[0]; dos = mat('dos', hexa('#a9b08c'), .7)[0]; vin = mat('emaille', hexa('#8a1f3d'), .2, 0, 0, 6, .8)[0]
    anneau('puits', chaux, PUITS, 0); anneau('margelle', chaux, MARGELLE, .07)
    for k in range(8):
        for i, (l, p) in enumerate(((.74, .46), (.7, .43), (.73, .45), (.68, .42))): place(bloc(terre, l, p, .096, .022), k, z=i * .104, tourne=random.uniform(-.035, .035))
    anneau('bord', vin, [(INT, .002), (INT + .05, .002), (INT + .05, .03), (INT, .03)], .008)
    for a0, sens in ((.3, 1), (3.3, 1)):
        for i in range(11):
            a = a0 + i * .075; r = 1.36 + .05 * math.sin(i * .9); z = .47 if abs((a / (math.pi / 4) + .5) % 1 - .5) < .3 else .3
            for c in (-1, 1): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=8, radius=1); bm.transform(Matrix.Diagonal((.1, .026, .007, 1))); f = mesh('feuille', bm, feuille if (i + c) % 3 else dos, 0, True); f.location = (math.cos(a) * (r + c * .062), math.sin(a) * (r + c * .062), z + random.uniform(0, .05)); f.rotation_euler = (random.uniform(-.4, .4), random.uniform(-.3, .3), a + math.pi / 2 + c * -.75)
            if i in (3, 7): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=.044); ol = mesh('olive', bm, mat('olive', hexa('#3d4a1f'), .25, 0, 0, 5, .5)[0], 0, True); ol.location = (math.cos(a) * r, math.sin(a) * r, z + .05)
def form():
    beton, t, b = mat('beton', hexa('#c4c2bb'), .88, 0, .55, 13, 0, .13); trou = mat('trou', (.05, .05, .05), .9)[0]; bleu = mat('bleu', hexa('#1f3bff'), .5)[0]
    anneau('puits', beton, PUITS, 0); anneau('margelle', beton, MARGELLE, .012)
    for k in range(8):
        h = (.42, .42, .42, .42, .16, .42, .42, .42)[k]; place(bloc(beton, .7, .45, h, .01), k)
        for dx in (-.2, .2): place(rond('banche', trou, 0, 0, 0, .026, .004, 24, 'Z', 0), k, z=h + .001).location += Vector((math.cos(k * math.pi / 4 + math.pi / 2), math.sin(k * math.pi / 4 + math.pi / 2), 0)) * dx
        o = boite('joint', trou, -.003, .003, -.225, .225, 0, .002, 0); place(o, k, z=h + .0008)
    for i in range(3): a = 4 * math.pi / 4; o = boite('cote', bleu, -.35 + i * .35 - .006, -.35 + i * .35 + .006, -.3, .3, 0, .004, 0); place(o, 4, z=.162)
    o = boite('cote', bleu, -.4, .4, -.006, .006, 0, .004, 0); place(o, 4, z=.163)
def velocity():
    m, t, b = noeuds('laque'); p = N(t, 'ShaderNodeSeparateXYZ'); t.links.new(N(t, 'ShaderNodeNewGeometry').outputs['Position'], p.inputs[0]); x = calc(t, 'ADD', p.outputs[0], calc(t, 'MULTIPLY', p.outputs[1], .32))
    bande = calc(t, 'MAXIMUM', calc(t, 'LESS_THAN', calc(t, 'ABSOLUTE', calc(t, 'SUBTRACT', x, .1)), .17), calc(t, 'LESS_THAN', calc(t, 'ABSOLUTE', calc(t, 'SUBTRACT', x, .4)), .035))
    t.links.new(mele(t, bande, hexa('#0d0e10'), hexa('#f0381a')), b.inputs['Base Color']); b.inputs['Roughness'].default_value = .35; b.inputs['Metallic'].default_value = .3; b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .02
    alu = mat('alu', (.7, .7, .7), .25, 1)[0]; anneau('puits', mat('noir', (.012, .012, .014), .4, .4)[0], PUITS, 0, 96, True); anneau('margelle', m, MARGELLE, .08)
    for k in range(8):
        place(bloc(m, .74, .44, .36, .06, .22), k)
        for dx in (-.22, .22): v = place(rond('vis', alu, 0, 0, 0, .026, .02, 6, 'Z', .004), k, 1.27 + .3, -.14); v.location += Vector((-math.sin(k * math.pi / 4), math.cos(k * math.pi / 4), 0)) * dx
    anneau('jonc', alu, [(INT, .001), (INT + .03, .001), (INT + .03, .022), (INT, .022)], .006, 128, True)
def flow():
    def carreau(nom, a, b_, ech):
        m, t, b = noeuds(nom); g = N(t, 'ShaderNodeTexBrick'); g.offset = .5; g.inputs['Scale'].default_value = ech; g.inputs['Color1'].default_value = (*hexa(a), 1); g.inputs['Color2'].default_value = (*hexa(b_), 1); g.inputs['Mortar'].default_value = (.82, .84, .82, 1); g.inputs['Mortar Size'].default_value = .018; g.inputs['Brick Width'].default_value = .34; g.inputs['Row Height'].default_value = .34; t.links.new(N(t, 'ShaderNodeTexCoord').outputs['Object'], g.inputs['Vector'])
        t.links.new(g.outputs[0], b.inputs['Base Color']); t.links.new(rampe(t, g.outputs[1], (0, (.07,) * 3), (1, (.8,) * 3)), b.inputs['Roughness']); b.inputs['Coat Weight'].default_value = .6
        bp = N(t, 'ShaderNodeBump'); bp.invert = True; bp.inputs['Strength'].default_value = .8; bp.inputs['Distance'].default_value = .012; t.links.new(g.outputs[1], bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal']); return m
    c1, c2 = carreau('c1', '#0f7fa8', '#35a3c4', 3.6), carreau('c2', '#e9f4f5', '#bfe0e8', 3.6); anneau('puits', carreau('c3', '#0b5f80', '#1888ad', 3), PUITS, 0); anneau('margelle', c2, MARGELLE, .02)
    for k in range(8): place(bloc(c1, .7, .45, .42, .03), k)
def individual():
    pap = [mat(f'p{i}', hexa(c), .85, 0, .06, 50)[0] for i, c in enumerate(('#2c2bd1', '#f7f5ef', '#ff7a59', '#1d1a3a', '#ffd23f', '#f7f5ef', '#7fd1ae'))]
    anneau('puits', pap[0], PUITS, 0)
    for i in range(12): o = anneau('feuille', pap[(1, 0, 1, 1, 2, 1, 3, 1, 4, 1, 0, 1)[i]], [(INT + random.uniform(-.012, .02), 0), (EXT + random.uniform(-.03, .06), 0), (EXT + random.uniform(-.03, .06), -.034), (INT, -.034)], .003); o.location.z = -i * .042; o.rotation_euler.z = random.uniform(-.035, .035)
    for k in range(8):
        c = (0, 2, 1, 4, 0, 6, 3, 2)[k]
        for i in range(10): place(bloc(pap[1] if i % 3 == 1 and i < 9 else pap[c], .66 + random.uniform(-.03, .03), .42 + random.uniform(-.02, .02), .036, .002), k, z=i * .041, tourne=random.uniform(-.09, .09))
TOUS = {'majstock': majstock, 'penelope': penelope, 'eclat': eclat, 'orbit': orbit, 'maison-aube': aube, 'form': form, 'velocity': velocity, 'flow': flow, 'individual': individual}

def rendu(slug, sortie, larg, spp, demi=1.74, eau=True):
    for d in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.worlds): [d.remove(x) for x in list(d)]
    random.seed(slug); TOUS[slug]()
    # l'eau n'est pas dessinée : elle ne garde que l'ombre de la couronne, posée ensuite par la page sur l'aperçu du projet
    if eau: bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=48, radius=INT + .2); o = mesh('eau', bm, mat('eau', (.7, .7, .7), .9)[0]); o.location.z = -.5; o.is_shadow_catcher = True
    soleil((.62, -.5, -1), 4.2, .12, (1, .94, .85)); soleil((-.5, .6, -.8), .7, 1.2, (.66, .86, .82)); monde((.62, .74, .72), .75)
    c = bpy.data.cameras.new('c'); c.lens = 78.6; co = bpy.data.objects.new('c', c); co.location = (0, 0, 7.6 * demi / 1.74); scene.collection.objects.link(co); scene.camera = co
    r = scene.render; r.engine = 'CYCLES'; r.resolution_x = r.resolution_y = larg; r.film_transparent = True; r.filepath = os.path.join(sortie, slug + '.png'); r.image_settings.color_mode = 'RGBA'
    scene.cycles.samples = spp; scene.cycles.use_denoising = True; scene.cycles.max_bounces = 10 if slug == 'eclat' else 5; scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'
    bpy.ops.render.render(write_still=True)
d, quoi = sys.argv[1], sys.argv[2]; larg = int(sys.argv[3]) if len(sys.argv) > 3 else 640; spp = int(sys.argv[4]) if len(sys.argv) > 4 else 48
os.makedirs(d, exist_ok=True)
for q in (TOUS if quoi == 'tous' else [] if quoi == 'aucun' else quoi.split(',')): rendu(q, d, larg, spp); print('fait', q, flush=True)
