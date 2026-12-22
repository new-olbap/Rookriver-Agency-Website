"""La table de Maison Aube, modélisée en code. 1 unité = 1 m, la nappe est à z = 0, la fenêtre du côté +Y.
La bougie est l'aiguille d'un cadran solaire de 24 heures brodé sur la nappe : 15 degrés par heure, 13 h devant.
Usage (toujours par la file d'attente de Blender) :
  table.py construire                       modèle + simulation des tissus -> TRAVAIL/table.blend
  table.py essai <cadre> <heure> <largeur>  un rendu d'un seul coup, pour juger la composition
  table.py passe <cadre> <nom> <largeur> <echantillons>   ciel_est, ciel_ouest, lampe, bougie, matiere, profondeur
  table.py soleil <cadre> <h0> <h1> <pas> <largeur> <echantillons>"""
import bpy, bmesh, math, os, random, sys, time
import numpy as np
from mathutils import Matrix, Vector, noise

ICI = os.path.dirname(os.path.abspath(__file__))
TRAVAIL = os.environ.get('TRAVAIL', '/tmp/rook-river/aube')
POLICE = os.environ.get('POLICE', '/tmp/rook-river/polices/kalnia-560.ttf')
TAU = math.tau
CENTRE, RAYON = Vector((0, .08, 0)), .255          # pied de la bougie, rayon du cadran brodé

# ------------------------------------------------------------------ outils
def objet(nom, bm, mat=None, lisse=True):
    me = bpy.data.meshes.new(nom); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = lisse
    o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o)
    if mat: me.materials.append(mat)
    return o

def arrondi(P, n=3):
    """coupe les coins d'une ligne brisée : chaque arête vive devient un congé"""
    P = [Vector(p) for p in P]
    for _ in range(n):
        Q = [P[0]]
        for a, b in zip(P, P[1:]): Q += [a.lerp(b, .25), a.lerp(b, .75)]
        P = Q + [P[-1]]
    return P

def spline(cles, u):
    """courbe douce passant par des clés [(u, valeur)]"""
    x = [k[0] for k in cles]; y = [k[1] for k in cles]; n = len(x); i = max(0, min(n - 2, int(np.searchsorted(x, u)) - 1))
    m = lambda k: 0 if k in (0, n - 1) else (y[k + 1] - y[k - 1]) / (x[k + 1] - x[k - 1])
    h = x[i + 1] - x[i]; t = min(1, max(0, (u - x[i]) / h)); a, b = m(i) * h, m(i + 1) * h
    return (2*t**3 - 3*t*t + 1) * y[i] + (t**3 - 2*t*t + t) * a + (-2*t**3 + 3*t*t) * y[i + 1] + (t**3 - t*t) * b

def tourne(nom, profil, mat, seg=128, rayon=None, voile=0.):
    """solide de révolution ; profil = [(rayon, z)] ; rayon(angle, r, z) déforme la section ; voile = petite irrégularité de la main"""
    bm = bmesh.new(); A = []
    for r, z in [(p[0], p[1]) for p in profil]:
        if r < 1e-6: A.append([bm.verts.new((0, 0, z))]); continue
        ring = []
        for k in range(seg):
            t = TAU * k / seg; q = rayon(t, r, z) if rayon else r
            q += voile * q * (math.sin(2 * t + 1) + .5 * math.sin(3 * t + 2.2)); ring.append(bm.verts.new((q * math.cos(t), q * math.sin(t), z)))
        A.append(ring)
    for a, b in zip(A, A[1:]):
        if len(a) == 1 and len(b) == 1: continue
        for k in range(seg):
            v = [a[k % len(a)], a[(k + 1) % len(a)], b[(k + 1) % len(b)], b[k % len(b)]]
            v = [x for i, x in enumerate(v) if x not in v[:i]]
            if len(v) > 2: bm.faces.new(v)
    return objet(nom, bm, mat)

def tube(bm, pts, r, seg=10):
    n = len(pts); rr = r if isinstance(r, (list, tuple)) else [r] * n; A = []; haut = None
    for i, p in enumerate(pts):
        d = (Vector(pts[min(i + 1, n - 1)]) - Vector(pts[max(i - 1, 0)])).normalized()
        if haut is None: haut = d.orthogonal().normalized()
        haut = (haut - d * haut.dot(d)).normalized(); c = d.cross(haut)
        A.append([bm.verts.new(Vector(p) + (haut * math.cos(t) + c * math.sin(t)) * rr[i]) for t in [k * TAU / seg for k in range(seg)]])
    for a, b in zip(A, A[1:]):
        for k in range(seg): bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
    bm.faces.new(A[0][::-1]); bm.faces.new(A[-1])

def boite(bm, x0, x1, y0, y1, z0, z1, M=Matrix()):
    v = [bm.verts.new(M @ Vector((x, y, z))) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
    for f in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)): bm.faces.new([v[i] for i in f])

def poser(o, x, y, z=0., a=0., incl=None):
    o.location = (x, y, z); o.rotation_euler = incl or (0, 0, math.radians(a)); return o

def modif(o, genre, **k):
    m = o.modifiers.new(genre.lower(), genre)
    for a, b in k.items(): setattr(m, a, b)
    return m

def figer(o):
    """applique les modificateurs"""
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear()
    if o.data.shape_keys: o.shape_key_clear()
    o.data = me; return o

# ------------------------------------------------------------------ matières
def noeud(m, genre, props=None, **e):
    x = m.node_tree.nodes.new('ShaderNode' + genre)
    for k, v in (props or {}).items(): setattr(x, k, v)
    for k, v in e.items():
        s = x.inputs[int(k[1:]) if k[1:].isdigit() else k.replace('_', ' ')]
        if isinstance(v, bpy.types.NodeSocket): m.node_tree.links.new(v, s)
        else: s.default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 and s.type == 'RGBA' else v
    return x

class M:
    """petite écriture des matières : m.bruit(...), m.melange(...), m.calcul('MULTIPLY', a, b)"""
    def __init__(s, nom):
        s.m = bpy.data.materials.new(nom); s.m.use_nodes = True; s.b = s.m.node_tree.nodes['Principled BSDF']; s.sortie = s.m.node_tree.nodes['Material Output']
        s.co = noeud(s.m, 'TexCoord')
    def n(s, genre, props=None, **e): return noeud(s.m, genre, props, **e)
    def bruit(s, echelle, v=None, detail=4, rug=.55, **k): return s.n('TexNoise', None, Vector=v or s.co.outputs['Object'], Scale=echelle, Detail=detail, Roughness=rug, **k).outputs[0]
    def rampe(s, x, *cles):
        r = s.n('ValToRGB', None, _0=x).color_ramp if False else None
        q = s.n('ValToRGB'); s.m.node_tree.links.new(x, q.inputs[0]); e = q.color_ramp.elements
        while len(e) < len(cles): e.new(.5)
        for el, (p, c) in zip(e, cles): el.position = p; el.color = (c, c, c, 1) if isinstance(c, (int, float)) else (*c, 1)
        return q.outputs[0]
    def melange(s, f, a, b, mode='MIX'):
        q = s.n('Mix', {'data_type': 'RGBA', 'blend_type': mode}); L = s.m.node_tree.links
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, bpy.types.NodeSocket): L.new(v, q.inputs[i])
            else: q.inputs[i].default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 else v
        return q.outputs[2]
    def calcul(s, op, *a): return s.n('Math', {'operation': op}, **{f'_{i}': v for i, v in enumerate(a)}).outputs[0]
    def etirer(s, v, sx, sy, sz=1): return s.n('Mapping', None, Vector=v, Scale=(sx, sy, sz)).outputs[0]
    def relief(s, h, dist, force=1., normale=None):
        q = s.n('Bump', None, Height=h, Distance=dist, Strength=force)
        if normale: s.m.node_tree.links.new(normale, q.inputs['Normal'])
        return q.outputs[0]
    def attribut(s, nom): return s.n('Attribute', {'attribute_name': nom}).outputs['Fac']
    def set(s, **e):
        for k, v in e.items():
            i = s.b.inputs[k.replace('_', ' ')]
            if isinstance(v, bpy.types.NodeSocket): s.m.node_tree.links.new(v, i)
            else: i.default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 and i.type == 'RGBA' else v
        return s.m

def broderie(px=4096, L=1.6):
    """cadran brodé : chiffres et graduations, dessinés à plat. Repère : carré de côté L centré sur la bougie."""
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new('L', (px, px), 0); d = ImageDraw.Draw(im); k = px / L; f = ImageFont.truetype(POLICE, int(.043 * k))
    for q in range(96):
        t = q / 4; a = (t - 13) * TAU / 24; s, c = -math.sin(a), -math.cos(a); h = q % 4 == 0
        r0, r1 = RAYON + .008, RAYON + (.027 if h else .017); e = max(2, int((.0030 if h else .0015) * k))
        d.line([(px / 2 + s * r * k, px / 2 - c * r * k) for r in (r0, r1)], fill=255, width=e)
        if h and 6 <= t <= 23:
            c0 = Image.new('L', (int(.08 * k),) * 2, 0); ImageDraw.Draw(c0).text((c0.width / 2, c0.width / 2), str(int(t)), font=f, fill=255, anchor='mm')
            c0 = c0.rotate(-math.degrees(a), resample=Image.BICUBIC); r = RAYON + .058
            im.paste(255, (int(px / 2 + s * r * k - c0.width / 2), int(px / 2 - c * r * k - c0.width / 2)), c0)
    p = os.path.join(TRAVAIL, 'broderie.png'); im.save(p); return p

def matieres():
    R = {}
    # lin : fils irréguliers dans les deux sens, liteaux tissés, cadran brodé
    m = M('lin'); uv = m.co.outputs['UV']; sep = m.n('SeparateXYZ', None, Vector=uv)
    fils = m.calcul('ADD', m.bruit(1, m.etirer(uv, 700, 9), 3), m.bruit(1, m.etirer(uv, 9, 700), 3))
    tex = m.n('TexImage', {'image': bpy.data.images.load(broderie()), 'extension': 'CLIP'}); tex.image.colorspace_settings.name = 'Non-Color'
    cad = m.n('Mapping', None, Vector=uv, Location=(.5, .5 - CENTRE.y / 1.6, 0), Scale=(1 / 1.6, 1 / 1.6, 1)); m.m.node_tree.links.new(cad.outputs[0], tex.inputs[0]); fil = m.calcul('MINIMUM', m.calcul('MULTIPLY', tex.outputs[0], 1.25), 1.)
    y = sep.outputs[1]; bande = lambda c, l: m.calcul('LESS_THAN', m.calcul('ABSOLUTE', m.calcul('SUBTRACT', y, c)), l)
    lit = m.calcul('MAXIMUM', bande(-.560, .0055), m.calcul('MAXIMUM', bande(-.578, .0018), m.calcul('MAXIMUM', bande(.455, .0055), bande(.472, .0018))))
    col = m.melange(m.calcul('MULTIPLY', m.calcul('SUBTRACT', fils, .7), .35), (.80, .785, .775), (.62, .60, .60))
    col = m.melange(m.calcul('MULTIPLY', lit, .82), col, (.23, .012, .045)); col = m.melange(m.calcul('MULTIPLY', fil, .95), col, (.23, .012, .045))
    h = m.calcul('ADD', m.calcul('MULTIPLY', fils, .25), m.calcul('MULTIPLY', fil, 1.6))
    R['lin'] = m.set(Base_Color=col, Roughness=.86, Sheen_Weight=.25, Sheen_Roughness=.5, Specular_IOR_Level=.15, Normal=m.relief(h, .0005))
    m = M('serviette'); uv = m.co.outputs['UV']; fils = m.calcul('ADD', m.bruit(1, m.etirer(uv, 900, 14), 3), m.bruit(1, m.etirer(uv, 14, 900), 3))
    R['serviette'] = m.set(Base_Color=m.melange(m.calcul('SUBTRACT', fils, .55), (.20, .29, .50), (.40, .50, .70)), Roughness=.85, Sheen_Weight=.35, Specular_IOR_Level=.15, Normal=m.relief(fils, .0004))
    # grès émaillé : filet lie-de-vin peint à la main, piqûres de cuisson
    for nom, base, filet in (('email', (.74, .76, .79), .1262), ('email_bleu', (.25, .34, .52), .0)):
        m = M(nom); o = m.co.outputs['Object']; s = m.n('SeparateXYZ', None, Vector=o); r = m.calcul('SQRT', m.calcul('ADD', m.calcul('MULTIPLY', s.outputs[0], s.outputs[0]), m.calcul('MULTIPLY', s.outputs[1], s.outputs[1])))
        r = m.calcul('ADD', r, m.calcul('MULTIPLY', m.calcul('SUBTRACT', m.bruit(26, o, 2), .5), .0012))
        pts = m.rampe(m.n('TexVoronoi', None, Vector=o, Scale=170).outputs[0], (.05, 1), (.13, 0)); pts = m.calcul('MULTIPLY', pts, m.rampe(m.bruit(40, o), (.52, 0), (.6, 1)))
        c = m.melange(m.calcul('MULTIPLY', pts, .55), m.melange(m.bruit(9, o), base, tuple(x * .86 for x in base)), (.12, .07, .05))
        if filet: c = m.melange(m.calcul('LESS_THAN', m.calcul('ABSOLUTE', m.calcul('SUBTRACT', r, filet)), .0011), c, (.20, .008, .035))
        R[nom] = m.set(Base_Color=c, Roughness=m.rampe(m.bruit(30, o), (.3, .16), (.7, .3)), Coat_Weight=.6, Coat_Roughness=.08, Normal=m.relief(m.n('TexWave', {'wave_type': 'RINGS', 'rings_direction': 'Z'}, Vector=o, Scale=38, Distortion=1.2).outputs[1], .00025))
    # verre et liquides : la lumière directe les traverse (ombres teintées), le reste est réfracté
    def verre(nom, teinte, ior, rug=0., absorbe=None):
        m = M(nom); g = m.n('BsdfGlass', None, Color=(1, 1, 1), Roughness=rug, IOR=ior); f = m.n('LayerWeight', None, Blend=.32).outputs['Facing']
        t = m.n('BsdfTransparent', None, Color=m.melange(m.rampe(f, (.25, 0), (.97, 1)), teinte, (.10, .11, .12)) if not absorbe else (1, 1, 1)); lp = m.n('LightPath')
        x = m.n('MixShader', None, _0=lp.outputs['Is Shadow Ray'], _1=g.outputs[0], _2=t.outputs[0]); m.m.node_tree.links.new(x.outputs[0], m.sortie.inputs[0])
        if absorbe: a = m.n('VolumeAbsorption', None, Color=absorbe[0], Density=absorbe[1]); m.m.node_tree.links.new(a.outputs[0], m.sortie.inputs[1])
        return m.m
    R['verre'] = verre('verre', (.93, .955, .95), 1.5)
    R['eau'] = verre('eau', None, 1.333, 0, ((.80, .93, .96), 2.5)); R['vin'] = verre('vin', None, 1.345, 0, ((.74, .014, .060), 96))
    # métaux
    m = M('argent'); o = m.co.outputs['Object']; ray = m.bruit(1, m.etirer(o, 60, 2600, 900), 2)
    R['argent'] = m.set(Base_Color=(.86, .835, .80), Metallic=1., Roughness=m.rampe(m.bruit(55, o), (.3, .13), (.75, .3)), Normal=m.relief(ray, .00006))
    m = M('laiton'); o = m.co.outputs['Object']
    R['laiton'] = m.set(Base_Color=m.melange(m.bruit(28, o), (.78, .53, .22), (.42, .24, .09)), Metallic=1., Roughness=m.rampe(m.bruit(60, o), (.3, .2), (.75, .42)), Normal=m.relief(m.bruit(400, o), .00008))
    m = M('laque'); o = m.co.outputs['Object']; R['laque'] = m.set(Base_Color=(.20, .010, .042), Roughness=.38, Coat_Weight=1., Coat_Roughness=.12, Normal=m.relief(m.bruit(900, o, 2), .00004))
    m = M('blanc'); R['blanc'] = m.set(Base_Color=(.85, .83, .80), Roughness=.6)
    m = M('ampoule'); R['ampoule'] = m.set(Base_Color=(1, 1, 1), Emission_Color=(1, 1, 1), Emission_Strength=0.)
    m = M('flamme'); R['flamme'] = m.set(Base_Color=(0, 0, 0), Emission_Color=(1, 1, 1), Emission_Strength=0., Alpha=1.)
    m = M('cire'); o = m.co.outputs['Object']; R['cire'] = m.set(Base_Color=(.93, .46, .30), Roughness=.42, Subsurface_Weight=1., Subsurface_Scale=.012, Subsurface_Radius=Vector((1, .45, .25)), Normal=m.relief(m.bruit(70, o), .0004))
    m = M('meche'); R['meche'] = m.set(Base_Color=(.02, .015, .012), Roughness=.9)
    # croûte de pain : cuisson, voile de farine, grigne claire et striée, lèvre roussie
    m = M('croute'); o = m.co.outputs['Object']; s = m.n('SeparateXYZ', None, Vector=o); e, l = m.attribut('entaille'), m.attribut('levre')
    cuit = m.rampe(m.calcul('ADD', m.calcul('MULTIPLY', m.bruit(15, o, 8, .62), .8), m.calcul('MULTIPLY', m.bruit(110, o, 5), .28)), (.36, (.070, .022, .008)), (.50, (.21, .075, .020)), (.66, (.46, .20, .060)))
    q = m.calcul('SQRT', m.calcul('ADD', m.calcul('POWER', m.calcul('MULTIPLY', s.outputs[0], .48), 2.), m.calcul('POWER', s.outputs[1], 2.)))
    anneaux = m.calcul('ADD', m.calcul('MULTIPLY', m.calcul('SINE', m.calcul('MULTIPLY', m.calcul('ADD', q, m.calcul('MULTIPLY', m.bruit(13, o), .010)), TAU / .0088)), .10), m.calcul('ADD', m.calcul('MULTIPLY', m.bruit(9, o, 3), .75), m.calcul('MULTIPLY', m.bruit(300, o, 6, .75), .38)))
    farine = m.calcul('MULTIPLY', m.calcul('MULTIPLY', m.rampe(anneaux, (.53, 0), (.78, 1)), m.rampe(s.outputs[2], (.030, 0), (.062, 1))), m.calcul('SUBTRACT', 1., m.calcul('MAXIMUM', e, l)))
    c = m.melange(e, cuit, m.rampe(m.bruit(1, m.etirer(o, 260, 40, 40), 5), (.32, (.34, .155, .055)), (.68, (.66, .42, .20)))); c = m.melange(m.calcul('MULTIPLY', l, .85), c, (.085, .026, .010)); c = m.melange(m.calcul('MULTIPLY', farine, .80), c, (.80, .73, .64))
    R['croute'] = m.set(Base_Color=c, Roughness=m.melange(m.calcul('MAXIMUM', farine, e), (.46,) * 3, (.95,) * 3), Specular_IOR_Level=.4, Normal=m.relief(m.bruit(190, o, 8, .7), .0014))
    m = M('mie'); o = m.co.outputs['Object']; t = m.attribut('trou')
    R['mie'] = m.set(Base_Color=m.melange(t, m.melange(m.bruit(60, o), (.78, .64, .45), (.68, .52, .34)), (.46, .29, .14)), Roughness=.88, Subsurface_Weight=.4, Subsurface_Scale=.005, Specular_IOR_Level=.12, Normal=m.relief(m.bruit(700, o, 5, .75), .0009))
    # citron : zeste grenu ; tranche : quartiers, membranes, peau blanche
    m = M('zeste'); o = m.co.outputs['Object']; pores = m.rampe(m.n('TexVoronoi', None, Vector=o, Scale=430).outputs[0], (.0, 0), (.5, 1))
    R['zeste'] = m.set(Base_Color=m.melange(m.bruit(25, o), (.93, .60, .035), (.80, .56, .06)), Roughness=.36, Subsurface_Weight=.25, Subsurface_Scale=.006, Coat_Weight=.15, Normal=m.relief(m.calcul('ADD', pores, m.calcul('MULTIPLY', m.bruit(45, o), 1.4)), .0011))
    m = M('pulpe'); o = m.co.outputs['Object']; s = m.n('SeparateXYZ', None, Vector=o); X, Y = s.outputs[1], s.outputs[2]
    r = m.calcul('DIVIDE', m.calcul('SQRT', m.calcul('ADD', m.calcul('MULTIPLY', X, X), m.calcul('MULTIPLY', Y, Y))), .0268); a = m.calcul('ARCTAN2', Y, X)
    q = m.calcul('ABSOLUTE', m.calcul('SUBTRACT', m.calcul('FRACT', m.calcul('MULTIPLY', a, 9 / TAU)), .5)); arc = m.calcul('MULTIPLY', m.calcul('SUBTRACT', .5, q), m.calcul('MULTIPLY', r, TAU / 9))
    dans = m.calcul('MULTIPLY', m.rampe(arc, (.018, 0), (.05, 1)), m.calcul('MULTIPLY', m.rampe(r, (.10, 0), (.16, 1)), m.rampe(r, (.83, 1), (.87, 0))))
    pol = m.n('CombineXYZ', None, X=m.calcul('MULTIPLY', a, 26.), Y=m.calcul('MULTIPLY', r, 4.)).outputs[0]; ves = m.n('TexVoronoi', None, Vector=pol, Scale=1.6).outputs[0]
    c = m.melange(dans, m.melange(m.rampe(r, (.93, 0), (.965, 1)), (.88, .82, .62), (.90, .58, .04)), m.melange(ves, (.93, .70, .16), (.80, .50, .05)))
    R['pulpe'] = m.set(Base_Color=c, Roughness=m.melange(dans, (.6,) * 3, (.12,) * 3), Subsurface_Weight=.55, Subsurface_Scale=.012, Subsurface_Radius=Vector((1, .7, .2)), Coat_Weight=.5, Normal=m.relief(m.calcul('ADD', m.calcul('MULTIPLY', dans, -1.2), m.calcul('MULTIPLY', ves, .8)), .0009))
    m = M('beurre'); o = m.co.outputs['Object']; R['beurre'] = m.set(Base_Color=(.90, .74, .36), Roughness=.4, Subsurface_Weight=.6, Subsurface_Scale=.008, Normal=m.relief(m.bruit(60, o), .0009))
    for nom, a0, b0 in (('petale', (.93, .60, .55), (.80, .20, .24)), ('feuille', (.20, .30, .075), (.12, .20, .05))):
        m = M(nom); co = m.melange(m.attribut('coeur'), a0, b0); d = m.n('BsdfPrincipled', None, Base_Color=co, Roughness=.5); t = m.n('BsdfTranslucent', None, Color=co); x = m.n('MixShader', None, _0=.45, _1=d.outputs[0], _2=t.outputs[0]); m.m.node_tree.links.new(x.outputs[0], m.sortie.inputs[0]); R[nom] = m.m
    m = M('rameau'); o = m.co.outputs['Object']; R['rameau'] = m.set(Base_Color=m.melange(m.bruit(120, o), (.16, .075, .045), (.075, .035, .022)), Roughness=.7, Normal=m.relief(m.bruit(300, o), .0005))
    # la pièce
    m = M('boiserie'); o = m.co.outputs['Object']; R['boiserie'] = m.set(Base_Color=m.melange(m.bruit(7, o), (.235, .305, .44), (.19, .25, .37)), Roughness=.45, Normal=m.relief(m.bruit(1, m.etirer(o, 220, 220, 9), 3), .0004))
    m = M('platre'); o = m.co.outputs['Object']; R['platre'] = m.set(Base_Color=m.melange(m.bruit(3, o), (.62, .34, .27), (.52, .27, .22)), Roughness=.9, Normal=m.relief(m.bruit(25, o, 6), .003))
    m = M('parquet'); R['parquet'] = m.set(Base_Color=(.10, .055, .035), Roughness=.5)
    m = M('vitre'); g = m.n('BsdfGlossy', None, Color=(1, 1, 1), Roughness=0.); t = m.n('BsdfTransparent'); x = m.n('MixShader', None, _0=m.n('Fresnel', None, IOR=1.6).outputs[0], _1=t.outputs[0], _2=g.outputs[0]); m.m.node_tree.links.new(x.outputs[0], m.sortie.inputs[0]); R['vitre'] = m.m
    return R

# ------------------------------------------------------------------ objets
def assiette(nom, R, mat, e=1.):
    p = [(0, .004), (.068, .004), (.072, .0005), (.079, .0005), (.082, .004), (.104, .010), (.126, .0205), (.1315, .0238), (.1318, .0255), (.1285, .0258), (.112, .0170), (.092, .0106), (.074, .0082), (.03, .0076), (0, .0074)]
    return tourne(nom, arrondi([(a * e, 0 if a == 0 else z * (e * .5 + .5), 0) if False else (a * e, z * (e * .5 + .5), 0) for a, z in p], 3), R[mat], 192, voile=.0022)

def couvert(nom, R, genre):
    """fourchette ou cuillère : une feuille de métal dont la largeur, la hauteur et le creux suivent la longueur"""
    F = genre == 'fourchette'; L = .204; nu = 110; bm = bmesh.new()
    haut = [(0, .0030), (.05, .0075), (.105, .0150), (.130, .0118), (.150, .0052), (.168, .0036), (L, .0135)] if F else [(0, .0030), (.05, .0070), (.105, .0140), (.128, .0118), (.146, .0058), (.170, .0036), (.190, .0056), (L, .0098)]
    large = [(0, .0100), (.004, .0170), (.018, .0205), (.05, .0150), (.10, .0072), (.125, .0072), (.138, .0130), (.152, .0238), (.165, .0250), (L, .0215)] if F else [(0, .0100), (.004, .0170), (.018, .0205), (.05, .0150), (.10, .0072), (.128, .0076), (.140, .0190), (.158, .0360), (.176, .0405), (.192, .0320), (.200, .0190), (L, .0050)]
    creux = [(0, .0), (.12, .0), (.14, .0010), (.165, .0018), (L, .0010)] if F else [(0, 0), (.125, 0), (.140, .0022), (.170, .0072), (.192, .0048), (L, .0006)]
    dents = [(-1, -.80, -.64), (-.42, -.27, -.12), (.12, .27, .42), (.64, .80, 1)]
    V = sorted({v for d in dents for v in d}) if F else [i / 7 - 1 for i in range(15)]
    G = []
    for i in range(nu + 1):
        u = L * i / nu; w = spline(large, u) / 2; z = spline(haut, u); c = spline(creux, u); pointe = max(0, (u - L + .012) / .012); ligne = []
        for v in V:
            vv = v
            if F and pointe > 0:
                d = next(d for d in dents if d[0] <= v <= d[2]); vv = d[1] + (v - d[1]) * (1 - .62 * pointe ** 2)
            ligne.append(bm.verts.new((u, vv * w, z + c * v * v + (.0012 * (1 - v * v) if u < .12 else 0))))
        G.append(ligne)
    fente = L - .049
    for i in range(nu):
        for j in range(len(V) - 1):
            if F and (V[j], V[j + 1]) in ((-.64, -.42), (-.12, .12), (.42, .64)) and L * i / nu > fente + (.0022 if j != 5 else 0): continue
            bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
    o = objet(nom, bm, R['argent']); modif(o, 'SOLIDIFY', thickness=.0021, offset=1.); modif(o, 'SUBSURF', levels=2, render_levels=2); return figer(o)

def couteau(nom, R):
    bm = bmesh.new(); L = .224; n = 90; A = []
    large = [(0, .0110), (.006, .0170), (.03, .0190), (.075, .0160), (.098, .0140), (.104, .0125), (.112, .0190), (.15, .0212), (.19, .0200), (.212, .0130), (L, .0020)]
    epais = [(0, .0040), (.006, .0078), (.03, .0092), (.075, .0080), (.098, .0074), (.106, .0040), (.114, .0018), (.2, .0014), (L, .0009)]
    decal = [(0, 0), (.1, 0), (.112, -.0012), (.17, -.0010), (.205, .0022), (L, .0072)]
    for i in range(n + 1):
        u = L * i / n; w, t, d = spline(large, u) / 2, spline(epais, u) / 2, spline(decal, u); p = .75 if u < .1 else 1.; r = []
        for k in range(28):
            a = TAU * k / 28; c, s = math.cos(a), math.sin(a); r.append(bm.verts.new((u, d + w * math.copysign(abs(c) ** p, c), .0050 + t * math.copysign(abs(s) ** p, s))))
        A.append(r)
    for a, b in zip(A, A[1:]):
        for k in range(28): bm.faces.new((a[k], a[(k + 1) % 28], b[(k + 1) % 28], b[k]))
    bm.faces.new(A[0][::-1]); bm.faces.new(A[-1]); return objet(nom, bm, R['argent'])

def gobelet(nom, R):
    """verre de bistrot à neuf facettes : un cône rond coupé par neuf plans"""
    def f(t, r, z):
        phi = (t % (TAU / 9)) - TAU / 18; plan = (.0262 + z * .155) / math.cos(phi); return min(r, plan) if z > .004 else r
    ext = arrondi([(0, .0030), (.020, .0022), (.0245, 0), (.0272, .0008), (.0292, .006), (.0318, .024), (.0355, .050), (.0395, .078), (.0408, .0905), (.0400, .0922)], 3)
    dedans = arrondi([(.0390, .0920), (.0382, .078), (.0342, .050), (.0304, .026), (.0268, .0155), (.018, .0125), (0, .0122)], 3)
    return tourne(nom, [*ext, *dedans], R['verre'], 288, rayon=lambda t, r, z: f(t, r, z) if (r, z) not in D else r) if (D := {(p[0], p[1]) for p in dedans}) else None

def ballon(nom, R):
    ext = [(0, .0012), (.030, .0002), (.0365, .0002), (.0372, .0012), (.030, .0032), (.012, .0062), (.0052, .0125), (.0038, .030), (.0036, .068), (.0050, .083), (.0135, .0925), (.0275, .1040), (.0375, .1240), (.0402, .1440), (.0380, .1740), (.0338, .2050), (.0332, .2068)]
    dedans = [(.0324, .2065), (.0368, .1740), (.0390, .1440), (.0364, .1250), (.0265, .1062), (.0130, .0955), (0, .0932)]
    return tourne(nom, [*arrondi(ext, 3), *arrondi(dedans, 3)], R['verre'], 160)

def carafe(nom, R):
    ext = [(0, .0050), (.036, .0025), (.045, 0), (.0515, .0020), (.0560, .012), (.0575, .035), (.0555, .070), (.0480, .110), (.0360, .148), (.0235, .178), (.0180, .202), (.0174, .226), (.0200, .247), (.0262, .2585), (.0268, .2605)]
    dedans = [(.0252, .2608), (.0180, .247), (.0153, .226), (.0158, .202), (.0212, .178), (.0338, .148), (.0458, .110), (.0533, .070), (.0552, .035), (.0535, .016), (.045, .0095), (0, .0115)]
    return tourne(nom, [*arrondi(ext, 3), *arrondi(dedans, 3)], R['verre'], 192), dedans

def liquide(nom, dedans, niveau, mat, jeu=.0004):
    """le liquide mord légèrement dans la paroi : pas de film d'air entre les deux"""
    P = arrondi(dedans, 3); Q = [(p[0] + jeu if p[0] > 0 else 0, p[1] - jeu) for p in P if p[1] < niveau]
    r = Q[0][0]; haut = [(0, niveau), (r * .90, niveau), (r * .97, niveau + .0006), (r, niveau + .0016)]
    return tourne(nom, [*haut, *Q], mat, 160)

def bougie(R):
    socle = tourne('bougeoir', arrondi([(0, .003), (.044, .003), (.050, .0), (.0545, .001), (.0580, .008), (.0590, .0125), (.0572, .0135), (.0545, .0095), (.040, .0062), (.020, .0068), (.0150, .012), (.0125, .022), (.0135, .030), (.0178, .034), (.0182, .0375), (.0150, .0385), (.0122, .0370), (.0118, .024), (0, .024)], 3), R['laiton'], 128, voile=.0012)
    bm = bmesh.new(); P = [(.056 + .019 * (1 - math.cos(a)), 0.0 + .0001, .0115 + .015 * math.sin(a)) for a in [k * math.pi / 9 for k in range(-3, 19)]]; tube(bm, [Vector(p) for p in P], [.0030] * len(P), 12); anse = objet('anse', bm, R['laiton'])
    h = .366
    def cire(t, r, z): return r + (.0016 * math.exp(-((t - 2.2) / .30) ** 2) * (1 if z > .22 else math.exp(-((z - .22) / .012) ** 2)) + .0013 * math.exp(-((t - 4.9) / .22) ** 2) * (1 if z > .30 else math.exp(-((z - .30) / .010) ** 2))) * (z > .06)
    n = 60; corps = [(.0112 - .0022 * i / n, .026 + (h - .026) * i / n) for i in range(n + 1)]
    c = tourne('cierge', [(0, .026), *corps, (.0088, h + .0010), (.0072, h + .0006), (.0052, h - .0026), (.0022, h - .0034), (0, h - .0034)], R['cire'], 96, rayon=cire)
    bm = bmesh.new(); tube(bm, [Vector((0, 0, h - .004)), Vector((.0003, 0, h + .003)), Vector((.0012, .0004, h + .0075)), Vector((.0026, .0007, h + .0105))], [.0009, .0009, .0008, .0006], 8); me = objet('meche', bm, R['meche'])
    f = tourne('flamme', arrondi([(0, .0), (.0030, .0015), (.0052, .0085), (.0048, .0165), (.0026, .0265), (.0007, .0355), (0, .0385)], 3), R['flamme'], 32); f.location.z = h + .0055
    for o in (socle, anse, c, me, f): o.location += CENTRE
    anse.rotation_euler.z = socle.rotation_euler.z = math.radians(152); return h

def lampe(R, x, y):
    pied = tourne('lampe_pied', arrondi([(0, .0), (.050, .0), (.0545, .0012), (.0555, .006), (.0545, .0125), (.050, .0145), (.012, .0165), (.0065, .020), (.0052, .030), (.0052, .296), (.0064, .300), (.0064, .306), (0, .306)], 2), R['laque'], 128)
    P = arrondi([(.0, .3420), (.0050, .3418), (.0060, .3350), (.0100, .3335), (.0360, .3310), (.0400, .3290), (.0440, .3190), (.0885, .2420), (.0905, .2378), (.0893, .2378), (.0868, .2420), (.0422, .3175), (.0350, .3225), (0, .3230)], 2)
    a = tourne('abat_jour', P, R['laque'], 160); bm = bmesh.new(); bm.from_mesh(a.data); a.data.materials.append(R['blanc'])
    for i, p in enumerate(a.data.polygons):
        c = p.center; dehors = p.normal.dot(Vector((c.x, c.y, 0))) > 0 or c.z > .3265; p.material_index = 0 if dehors else 1
    bm.free(); am = tourne('ampoule', arrondi([(0, .3215), (.030, .3215), (.0315, .3185), (.029, .3160), (0, .3150)], 2), R['ampoule'], 64)
    for o in (pied, a, am): o.location = (x, y, 0)

def batard(R, x, y, a):
    """pain bâtard : une seule entaille en biais, une lèvre qui se relève et roussit d'un côté"""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=460, v_segments=300, radius=1); E, V = bm.verts.layers.float.new('entaille'), bm.verts.layers.float.new('levre')
    for v in bm.verts:
        d = Vector((v.co.z, v.co.y, v.co.x)); p = Vector((d.x * .138, d.y * .070 * (1 - .10 * d.x * d.x), (.062 * d.z if d.z > 0 else .024 * math.tanh(d.z * 3.2)) + .023))      # pôles aux deux bouts
        gros = noise.fractal(p * 10, 1, 2, 3); fin = noise.fractal(p * 60 + Vector((3, 1, 7)), .8, 2.1, 5); cloque = max(0, noise.noise(p * 130 + Vector((5, 5, 5))) - .18); haut = max(0, min(1, d.z * 3)); e = lev = dz = 0
        if haut > 0 and abs(p.x) < .116:
            w = .0205 * (1 - (p.x / .116) ** 2) ** .75; q = (p.y - (.003 - .19 * p.x) + .0020 * noise.noise(Vector((p.x * 45, 0, 2)))) / max(w, 1e-4)
            if -1 < q < 1.15: u = (q + 1) / 2.15; e = min(1, u * 9) * min(1, (1 - u) * 5); dz = -.0135 * (1 - u) ** 1.25 * min(1, w / .008) + .0013 * noise.noise(Vector((p.x * 260, q * 2.2, 4))) + .0011 * noise.fractal(Vector((p.x * 90, q * 6, 1)), 1, 2, 3)
            lev = math.exp(-((q + 1.13) / .15) ** 2) * min(1, w / .010); dz += .0088 * lev
        n = Vector((d.x * .4, d.y, max(d.z, -.3))).normalized(); p += n * (.0042 * gros + (.0010 * fin + .0016 * cloque) * (1 - e)); p.z += dz * haut; p.y -= .0040 * lev * haut; p.z = max(p.z, .0004); v.co = p; v[E] = e * haut; v[V] = lev * haut
    return poser(objet('batard', bm, R['croute']), x, y, 0, a)

def tranche(R, x, y, a, incl):
    """une tranche de 14 mm : alvéoles creusées une à une dans la mie, croûte sur le chant"""
    n, m, g = 260, 84, random.Random(8); C = []
    for k in range(n):
        t = TAU * k / n; c, s = math.cos(t), math.sin(t); r = .088 * (1 + .02 * math.sin(3 * t)); C.append((r * c, (.052 * s if s > 0 else .034 * math.copysign(abs(s) ** .45, s)) * (1 + .03 * noise.noise(Vector((c * 2, s * 2, 4))))))
    C = np.array(C); f = np.linspace(0, .955, m) ** .85; P = (C[None] * f[:, None, None]).reshape(-1, 2); creux = np.zeros(len(P))
    for _ in range(330):
        r = .0007 + .0050 * g.random() ** 3.6; t = g.random() * TAU; b = math.sqrt(g.random()) * .93; c = C[int(t / TAU * n) % n] * b; an = g.random() * math.pi; el = 1 + 1.1 * g.random(); d = P - c; u = d @ np.array([math.cos(an), math.sin(an)]) / el; w = d @ np.array([-math.sin(an), math.cos(an)]); q = 1 - (u * u + w * w) / (r * r); creux = np.maximum(creux, np.sqrt(np.clip(q, 0, 1)) * r * .95)
    bm = bmesh.new(); T = bm.verts.layers.float.new('trou'); bm.verts.layers.float.new('entaille'); bm.verts.layers.float.new('levre'); A = []
    for i in range(m):
        ring = []
        for k in range(n): q = i * n + k; v = bm.verts.new((P[q, 0], P[q, 1], .0140 - creux[q] + .0005 * noise.noise(Vector((P[q, 0] * 320, P[q, 1] * 320, 1))))); v[T] = min(1, creux[q] / .0022); ring.append(v)
        A.append(ring)
    for fa, z in ((.975, .0142), (.995, .0134), (1.003, .011), (1.004, .006), (1, .002), (.985, .0004), (.90, 0)): A.append([bm.verts.new((*(p * fa), z)) for p in C])
    for i, (a0, b0) in enumerate(zip(A, A[1:])):
        for k in range(n): bm.faces.new((a0[k], a0[(k + 1) % n], b0[(k + 1) % n], b0[k])).material_index = 1 if i < m else 0
    o = objet('tranche', bm, R['croute']); o.data.materials.append(R['mie']); return poser(o, x, y, .001, 0, (math.radians(incl), 0, math.radians(a)))

def miettes(R, zone, n, graine):
    g = random.Random(graine); bm = bmesh.new()
    for _ in range(n):
        x, y = zone[0] + g.gauss(0, zone[2]), zone[1] + g.gauss(0, zone[3]); r = .0007 + .0022 * g.random() ** 3; M4 = Matrix.Translation((x, y, r * .6)) @ Matrix.Rotation(g.random() * 6, 4, (g.random(), g.random(), g.random())) @ Matrix.Diagonal((r, r * (.5 + .5 * g.random()), r * .7, 1))
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1, matrix=M4)
    for v in bm.verts: v.co += Vector((g.uniform(-1, 1), g.uniform(-1, 1), g.uniform(-1, 1))) * .0002
    objet('miettes', bm, R['croute'])

def citrons(R, x, y):
    P = arrondi([(0, -.0385), (.0030, -.0380), (.0058, -.0350), (.0125, -.0300), (.0225, -.0190), (.0268, 0), (.0225, .0200), (.0120, .0312), (.0062, .0350), (.0040, .0385), (0, .0392)], 3)
    a = tourne('citron', P, R['zeste'], 128, voile=.006); a.rotation_euler = (math.radians(8), math.radians(84), math.radians(24)); a.location = (x, y, .0262)
    demi = [p for p in P if p[1] <= 0]; b = tourne('demi_citron', demi, R['zeste'], 128, voile=.004)
    # la tranche est un disque finement maillé, légèrement bombé
    bm = bmesh.new(); A = [[bm.verts.new((0, 0, .0004))]]
    for i in range(1, 15): r = .0268 * i / 14; A.append([bm.verts.new((r * math.cos(t) * (1 + .004 * (math.sin(2 * t + 1) + .5 * math.sin(3 * t + 2.2))), r * math.sin(t) * (1 + .004 * (math.sin(2 * t + 1) + .5 * math.sin(3 * t + 2.2))), .0005 * (1 - (i / 14) ** 4))) for t in [TAU * k / 128 for k in range(128)]])
    for p, q in zip(A, A[1:]):
        for k in range(128): v = [p[k % len(p)], q[k], q[(k + 1) % 128], p[(k + 1) % len(p)]]; bm.faces.new([w for i, w in enumerate(v) if w not in v[:i]])
    c = objet('pulpe', bm, R['pulpe']); c.data.transform(Matrix.Rotation(math.pi / 2, 4, 'Y'))
    b.data.transform(Matrix.Rotation(math.pi / 2, 4, 'Y'))
    for o in (b, c): o.rotation_euler = (0, math.radians(-38), math.radians(-112)); o.location = (x - .070, y - .030, .0225)

def branche(R, x, y):
    """rameau de pêcher en fleur dans un petit flacon : son ombre traverse la table le matin"""
    g = random.Random(21); v = tourne('flacon', arrondi([(0, .004), (.022, .003), (.0275, 0), (.0315, .004), (.0365, .030), (.0345, .060), (.0205, .088), (.0118, .106), (.0106, .126), (.0142, .139), (.0138, .1405), (.0098, .138), (.0084, .122), (.0092, .100), (0, .090)], 3), R['email_bleu'], 128, voile=.003); poser(v, x, y)
    bois, pet, feu = bmesh.new(), bmesh.new(), bmesh.new(); Lp, Lf = pet.verts.layers.float.new('coeur'), feu.verts.layers.float.new('coeur')
    def rameau(p, d, L, r0, n=16, courbe=.5):
        P = []; p = Vector(p); d = Vector(d).normalized()
        for i in range(n + 1): P.append(p.copy()); d = (d + Vector((g.gauss(0, .11), g.gauss(0, .11), .05 * courbe))).normalized(); p += d * L / n
        tube(bois, P, [r0 * (1 - .62 * i / n) * (1 + .22 * (i % 4 == 0)) for i in range(n + 1)], 8); return P
    def nappe_courbe(bm, couche, M4, L, l, creux, bout, nu=9, nv=6):
        G = []
        for i in range(nu + 1):
            u = i / nu; w = l * math.sin(math.pi * min(1, u ** bout)) ** .75 + .0004 * (1 - u); ligne = []
            for j in range(nv + 1): t = j / nv * 2 - 1; q = bm.verts.new(M4 @ Vector((w * t, L * u, creux * (u * u * .9 + t * t * .45)))); q[couche] = max(0, 1 - u * 2.1); ligne.append(q)
            G.append(ligne)
        for i in range(nu):
            for j in range(nv): bm.faces.new((G[i][j], G[i][j + 1], G[i + 1][j + 1], G[i + 1][j]))
    def fleur(p, d, e):
        B = d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        for k in range(5): nappe_courbe(pet, Lp, Matrix.Translation(p) @ B @ Matrix.Rotation(TAU * k / 5 + g.gauss(0, .06), 4, 'Z') @ Matrix.Rotation(math.radians(g.uniform(12, 34)), 4, 'X'), .0165 * e, .0088 * e, .0058 * e, .62)
        for k in range(11):
            a = TAU * k / 11 + g.random() * .4; q = B.to_3x3() @ Vector((math.cos(a) * .0045, math.sin(a) * .0045, .0085 + .002 * g.random())) * e; tube(pet, [p, p + q * .6, p + q], [.00018] * 3, 4)
            for w in bmesh.ops.create_icosphere(pet, subdivisions=1, radius=.0006, matrix=Matrix.Translation(p + q))['verts']: w[Lp] = 1
    def noeuds(P, debut, pas):
        i = debut
        while i < len(P) - 1:
            d = (P[i + 1] - P[i]).normalized(); c = (d.orthogonal().normalized() * math.cos(i * 2.4) + d.cross(d.orthogonal().normalized()) * math.sin(i * 2.4)); q = (c + d * .35 + Vector((0, -.25, .1))).normalized(); h = g.random()
            if h < .66: fleur(P[i] + q * .0045, q, g.uniform(.82, 1.12))
            elif h < .84:
                for w in bmesh.ops.create_icosphere(pet, subdivisions=2, radius=.0042, matrix=Matrix.Translation(P[i] + q * .006))['verts']: w[Lp] = .75
            if g.random() < .34: B = (q + d * .8).normalized().to_track_quat('Y', 'Z').to_matrix().to_4x4(); nappe_courbe(feu, Lf, Matrix.Translation(P[i]) @ B, g.uniform(.026, .046), .0052, .004, .8, 10, 4)
            i += pas
    tronc = rameau((x, y, .015), (.10, -.02, 1), .385, .0027, 26, .2); noeuds(tronc, 13, 3)
    for i, d, L in ((11, (.85, -.25, .62), .215), (14, (-.80, .10, .75), .165), (17, (.62, .35, .75), .150), (20, (-.35, -.45, .85), .115)): noeuds(rameau(tronc[i], d, L, .0016, 14), 2, 2)
    objet('bois', bois, R['rameau']); objet('petales', pet, R['petale']); objet('feuilles', feu, R['feuille'])

def fenetre(R):
    """bow-window à cinq pans : poteaux moulurés, petits bois, tablette, allège"""
    P = [Vector(p) for p in ((-1.45, -1.5, 0), (-1.45, .42, 0), (-.92, 1.02, 0), (.92, 1.02, 0), (1.45, .42, 0), (1.45, -1.5, 0))]; bm = bmesh.new(); vm = bmesh.new()
    for q, (a, b) in enumerate(zip(P, P[1:])):
        d = b - a; L = d.length; k = .0006 * (q % 2)      # faces jamais confondues dans les angles
        M4 = Matrix.Translation(a) @ Matrix.Rotation(math.atan2(d.y, d.x), 4, 'Z'); n = max(1, round(L / .62))
        for i in range(n + 1):
            x = L * i / n; g = .019 if i in (0, n) else .007
            boite(bm, x - g, x + g, -.022, .022, -.02, 2.35, M4); boite(bm, x - g * .55, x + g * .55, -.036, .036, -.02, 2.35, M4)
        for z in (.02, .56, 1.90, 2.32): g = .024 if z in (.02, 2.32) else .007; boite(bm, 0, L, -.022, .022, z - g, z + g, M4); boite(bm, 0, L, -.036, .036, z - g * .55, z + g * .55, M4)
        boite(bm, -.06, L + .06, -.16 - k, .05, -.045 - k, -.018 - k, M4); boite(bm, -.02, L + .02, -.05 - k, .05, -.78, -.045, M4)
        v = [vm.verts.new(M4 @ Vector(p)) for p in ((0, .004, 0), (L, .004, 0), (L, .004, 2.35), (0, .004, 2.35))]; vm.faces.new(v)
    o = objet('fenetre', bm, R['boiserie'], False); modif(o, 'BEVEL', width=.0035, segments=2, limit_method='ANGLE'); figer(o)
    v = objet('vitres', vm, R['vitre'], False); v.visible_shadow = False; v.visible_diffuse = False; v.visible_transmission = False
    bm = bmesh.new(); boite(bm, -3, 3, -3.3, 1.05, -.80, -.78); objet('parquet', bm, R['parquet'], False)
    bm = bmesh.new(); boite(bm, -3, 3, -3.4, -3.3, -.8, 2.4); boite(bm, -3, 3, -3.4, 1.05, 2.36, 2.4); objet('murs', bm, R['platre'], False)

# ------------------------------------------------------------------ tissus simulés
def simuler(o, nom, n):
    """joue la simulation une seule fois ; ensuite on relit la forme obtenue (effacer TRAVAIL/<nom>.npy pour la rejouer)"""
    f = os.path.join(TRAVAIL, nom + '.npy')
    if not os.path.exists(f):
        t = time.time()
        for k in range(1, n + 1): bpy.context.scene.frame_set(k)
        me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; co = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co); np.save(f, co); print(nom, 'simulée', round(time.time() - t, 1), 's', flush=True)
    o.modifiers.clear()
    if o.data.shape_keys: o.shape_key_clear()
    o.data.vertices.foreach_set('co', np.load(f)); o.data.update()

def nappe(R, appuis):
    """lin posé puis resserré de quelques millimètres : les plis naissent d'eux-mêmes ; aplati sous les objets, plis de repassage ajoutés"""
    W, H, nx, ny = 2.1, 1.5, 210, 150; bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); y0 = -.9
    G = [[bm.verts.new((W * (i / nx - .5), y0 + H * j / ny, .004 + .0025 * noise.noise(Vector((i * .11, j * .11, 1.7))) + .0015 * noise.noise(Vector((i * .31, j * .27, 9)))) ) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]))
            for l in f.loops: l[uv].uv = (l.vert.co.x, l.vert.co.y)
    o = objet('nappe', bm, R['lin']); bord = o.vertex_groups.new(name='bord'); bord.add([k for k, v in enumerate(o.data.vertices) if k % (nx + 1) in (0, nx) or k // (nx + 1) in (0, ny)], 1, 'REPLACE')
    o.shape_key_add(name='base'); k = o.shape_key_add(name='serre')
    for v, p in zip(o.data.vertices, k.data): p.co = (v.co.x * .982 + .010 * math.sin(v.co.y * 5), (v.co.y - .0) * .980 + .008 * math.sin(v.co.x * 4 + 1), v.co.z)
    k.value = 0; k.keyframe_insert('value', frame=1); k.value = 1; k.keyframe_insert('value', frame=34)
    bm = bmesh.new(); boite(bm, -1.4, 1.4, -1.2, 1.0, -.05, 0); sol = objet('_sol', bm); modif(sol, 'COLLISION'); sol.collision.thickness_outer = .002; sol.collision.cloth_friction = 12
    c = modif(o, 'CLOTH'); s = c.settings; s.quality = 5; s.mass = .25; s.tension_stiffness = s.compression_stiffness = 18; s.shear_stiffness = 6; s.bending_stiffness = .35; s.air_damping = 1.5; s.vertex_group_mass = 'bord'; c.collision_settings.distance_min = .002; c.collision_settings.use_self_collision = False
    c.point_cache.frame_end = 52; simuler(o, 'nappe', 52); bpy.data.objects.remove(sol)
    me = o.data; n = len(me.vertices); co = np.empty(n * 3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); z = co[:, 2] - np.percentile(co[:, 2], 4)
    print('plis (mm)', np.percentile(z, [5, 50, 95, 99.5]) * 1000, flush=True)
    calme = np.ones(n)
    for x, y, r in appuis: d = np.hypot(co[:, 0] - x, co[:, 1] - y) / r; calme *= 1 - np.clip(1.35 - d * .62, 0, 1) ** 1.5
    d = np.abs(np.hypot(co[:, 0] - CENTRE.x, co[:, 1] - CENTRE.y) - RAYON - .03) / .09; calme *= 1 - .55 * np.exp(-d * d)      # le cadran reste lisible
    d = np.hypot(np.maximum(0, np.abs(co[:, 0]) - .62), co[:, 1] + .39) / .11; calme *= 1 - .5 * np.exp(-d * d)               # la bande du nom aussi
    calme *= 1 - .6 * np.clip((-.60 - co[:, 1]) / .05, 0, 1)                                                                     # et le bord où se posent les commandes sur téléphone
    z = np.minimum(z * 1.35, .020) * calme
    for axe, pos in ((0, -.52), (0, .0), (0, .52), (1, -.27), (1, .27)): d = (co[:, axe] - pos) / .0045; z += (.0021 if pos else -.0019) * np.exp(-d * d) * (.35 + .65 * calme)
    co[:, 2] = z - .0006
    yb, rb = .50, .016; s = co[:, 1] - yb; q = s > 0; a = np.minimum(s[q] / rb, math.pi / 2); reste = np.maximum(0, s[q] - rb * math.pi / 2)      # retombée derrière la table
    onde = np.minimum(1, reste / .2) * .012 * np.sin(co[q, 0] * 34 + 2 * np.sin(co[q, 0] * 7)); zq = co[q, 2]
    co[q, 1] = yb + rb * np.sin(a) + zq * np.sin(a) + onde; co[q, 2] = zq * np.cos(a) - rb * (1 - np.cos(a)) - reste
    me.vertices.foreach_set('co', co.ravel()); me.update()
    for p in me.polygons: p.use_smooth = True
    modif(o, 'SUBSURF', levels=1, render_levels=1); return o

def serviette(R, x, y, z, a, collision):
    """serviette pliée en quatre, lâchée de deux centimètres sur l'assiette"""
    W, H, nx, ny = .115, .235, 46, 94; bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); G = []
    for j in range(ny + 1): G.append([bm.verts.new((W * (i / nx - .5) * (1 + .02 * math.sin(j * .09)), H * (j / ny - .5), .002 * noise.noise(Vector((i * .12, j * .1, 3))))) for i in range(nx + 1)])
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]))
            for l in f.loops: l[uv].uv = (l.vert.co.x, l.vert.co.y)
    o = objet('serviette', bm, R['serviette']); poser(o, x, y, z + .02, a)
    for c in collision: modif(c, 'COLLISION'); c.collision.thickness_outer = .003; c.collision.cloth_friction = 20
    bm = bmesh.new(); boite(bm, x - .3, x + .3, y - .3, y + .3, -.05, .002); sol = objet('_sol', bm); modif(sol, 'COLLISION'); sol.collision.thickness_outer = .003; sol.collision.cloth_friction = 20
    c = modif(o, 'CLOTH'); s = c.settings; s.quality = 10; s.mass = .5; s.tension_stiffness = s.compression_stiffness = 40; s.shear_stiffness = 20; s.bending_stiffness = 6; s.air_damping = 3; c.collision_settings.distance_min = .003; c.collision_settings.collision_quality = 4
    c.point_cache.frame_end = 45; simuler(o, 'serviette', 45); bpy.data.objects.remove(sol)
    for c in collision: c.modifiers.clear()
    # quatre épaisseurs : on empile la même forme avec de petits décalages, bord cousu
    P = np.array([v.co for v in o.data.vertices]).reshape(ny + 1, nx + 1, 3)      # l'amidon : on lisse les micro-plis que la chute a froissés aux deux bouts
    for _ in range(26): Q = np.pad(P, ((1, 1), (1, 1), (0, 0)), 'edge'); P[1:-1, 1:-1] = ((Q[:-2, 1:-1] + Q[2:, 1:-1] + Q[1:-1, :-2] + Q[1:-1, 2:]) / 4)[1:-1, 1:-1]; P[[0, -1]] = P[[1, -2]] + (P[[1, -2]] - P[[2, -3]]) * .9; P[:, [0, -1]] = P[:, [1, -2]] + (P[:, [1, -2]] - P[:, [2, -3]]) * .9
    base = [Vector(p) for p in P.reshape(-1, 3)]; bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    for k in range(4):
        V = [bm.verts.new((p.x * (1 - .012 * k) + .0008 * math.sin(k * 5), p.y * (1 - .008 * k) + .0010 * math.cos(k * 3), p.z + .0021 * k + .0005 * noise.noise(Vector((p.x * 40, p.y * 40, k * 3.1))))) for p in base]
        for f in o.data.polygons:
            g = bm.faces.new([V[i] for i in f.vertices])
            for l, i in zip(g.loops, f.vertices): l[uv].uv = (base[i].x + k, base[i].y)
    me = bpy.data.meshes.new('serviette'); bm.to_mesh(me); bm.free(); o.data = me; me.materials.append(R['serviette'])
    for p in me.polygons: p.use_smooth = True
    modif(o, 'SOLIDIFY', thickness=.0019, offset=1.); modif(o, 'BEVEL', width=.0005, segments=1, limit_method='ANGLE'); modif(o, 'SUBSURF', levels=1, render_levels=1); return o

# ------------------------------------------------------------------ lumières et cadres
def soleil_en(t):
    """direction du soleil : 15 degrés par heure, midi solaire à 13 h, hauteur d'un jour de mi-avril à 48,9 degrés nord"""
    a = (t - 13) * TAU / 24; h = math.asin(max(-1, min(1, .1307 + .648 * math.cos(a)))); return Vector((math.sin(a) * math.cos(h), math.cos(a) * math.cos(h), math.sin(h)))

def lumieres():
    C = {}
    def aire(nom, loc, vers, lx, ly, e):
        d = bpy.data.lights.new(nom, 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y, d.energy = lx, ly, e * lx * ly; o = bpy.data.objects.new(nom, d); o.location = loc; o.rotation_euler = (Vector(vers) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
        bpy.context.scene.collection.objects.link(o); return o
    for nom, s in (('ciel_est', -1), ('ciel_ouest', 1)):
        C[nom] = [aire(nom, (s * 1.95, -.35, .95), (0, -.25, .2), 2.3, 1.9, 16), aire(nom, (s * 1.35, 1.10, .95), (0, 0, .1), 1.1, 1.9, 16), aire(nom, (s * .5, 1.55, 1.0), (s * .15, 0, .1), 1.0, 1.9, 16)]
    d = bpy.data.lights.new('soleil', 'SUN'); d.energy = math.pi; d.angle = math.radians(1.3); o = bpy.data.objects.new('soleil', d); bpy.context.scene.collection.objects.link(o); C['soleil'] = [o]
    d = bpy.data.lights.new('lampe', 'AREA'); d.shape = 'DISK'; d.size = .050; d.energy = 1.; o = bpy.data.objects.new('lampe', d); o.visible_camera = False; bpy.context.scene.collection.objects.link(o); C['lampe'] = [o]
    d = bpy.data.lights.new('bougie', 'POINT'); d.shadow_soft_size = .006; d.energy = .35; o = bpy.data.objects.new('bougie', d); bpy.context.scene.collection.objects.link(o); C['bougie'] = [o]
    return C

CADRES = {  # position, point visé, focale (capteur 36 mm sur le grand côté), rapport largeur / hauteur
    'large': ((0, -1.72, 1.12), (0, .15, .135), 40, 1.6),
    'pain': ((.20, -.30, .40), (.05, .38, .035), 58, 1.25), 'branche': ((-.35, -.55, .42), (-.58, .32, .24), 50, 1.), 'couvert': ((-.28, -.62, .40), (-.45, -.09, .01), 62, 1.25), 'tranche': ((.46, -.55, .36), (.54, -.09, .02), 74, 1.25), 'citron': ((-.02, -.25, .30), (-.13, .24, .02), 80, 1.25),
    'haut': ((0, -1.75, 1.55), (0, .05, .10), 42, .6),
}
def camera(cadre):
    p, v, f, r = CADRES[cadre]; s = bpy.context.scene; c = bpy.data.objects.get('camera') or bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
    if c.name not in s.collection.objects: s.collection.objects.link(c)
    c.location = p; c.rotation_euler = (Vector(v) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = f; c.data.sensor_width = 36; c.data.sensor_fit = 'AUTO'
    c.data.dof.use_dof = True; c.data.dof.aperture_fstop = 5.6; c.data.dof.focus_distance = (Vector(p) - Vector((0, -.06, .05) if cadre in ('large', 'haut') else v)).length; c.data.clip_start = .05; s.camera = c; return c, r

def construire():
    bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(4); R = matieres(); s = bpy.context.scene
    fenetre(R); h = bougie(R); L = (.375, .315); lampe(R, *L)
    g1 = poser(assiette('assiette_g', R, 'email'), -.53, -.10, 0, 20); g2 = poser(assiette('assiette_d', R, 'email'), .53, -.10, 0, 130)
    p2 = poser(assiette('petite_d', R, 'email_bleu', .66), .53, -.10, .0086, 60)
    for x, s0 in ((-.53, 1), (.53, 1)):
        poser(couvert('fourchette', R, 'fourchette'), x - .172, -.205, 0, 91.5 + 2 * s0); poser(couteau('couteau', R), x + .158, -.205, 0, 89); poser(couvert('cuillere', R, 'cuillere'), x + .196, -.200, 0, 90.5)
    v = [(-.345, .125), (.352, .108)]
    for x, y in v: poser(gobelet('gobelet', R), x, y, 0, 13 + 40 * x)
    interieur = [(.0390, .0920), (.0382, .078), (.0342, .050), (.0304, .026), (.0268, .0155), (.018, .0125), (0, .0122)]
    poser(liquide('eau_g', interieur, .061, R['eau']), *v[0]); poser(liquide('eau_d', interieur, .050, R['eau']), *v[1])
    b = [(-.440, .250), (.215, .245)]
    dedans = [(.0324, .2065), (.0368, .1740), (.0390, .1440), (.0364, .1250), (.0265, .1062), (.0130, .0955), (0, .0932)]
    for (x, y), n in zip(b, (.139, .146)): poser(ballon('ballon', R), x, y); poser(liquide('vin', dedans, n, R['vin']), x, y)
    c, d = carafe('carafe', R); K = (-.205, .330); poser(c, *K); poser(liquide('eau_carafe', d, .128, R['eau']), *K)
    batard(R, .040, .392, 14); tranche(R, .545, -.095, 205, 4).location.z = .0205; miettes(R, (.10, .300, .065, .028), 46, 2); miettes(R, (.53, -.09, .035, .03), 9, 5); branche(R, -.640, .335)
    citrons(R, -.085, .235)
    N = serviette(R, -.53, -.10, .012, 7, [g1])
    appuis = [(CENTRE.x, CENTRE.y, .058), (*L, .058), (-.53, -.10, .085), (.53, -.10, .085), *[(*p, .030) for p in v], *[(*p, .036) for p in b], (*K, .055), (-.02, .385, .075), (.10, .40, .075), (-.640, .335, .045), (-.085, .235, .03), (-.155, .205, .03), *[(x + dx, -.11, .10) for x in (-.53, .53) for dx in (-.17, .176)]]
    nappe(R, appuis); C = lumieres(); C['lampe'][0].location = (*L, .3145); C['lampe'][0].rotation_euler = (0, 0, 0); C['bougie'][0].location = (CENTRE.x, CENTRE.y, h + .022)
    s.frame_set(1); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(TRAVAIL, 'table.blend')); print('faces', sum(len(o.data.polygons) for o in s.objects if o.type == 'MESH'), flush=True)

# ------------------------------------------------------------------ rendus
def reglages(cadre, largeur, spp, rebonds=8):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .015; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = rebonds; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.transmission_bounces = 8; c.transparent_max_bounces = 16; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 6; c.blur_glossy = .5
    s.world = bpy.data.worlds.get('noir') or bpy.data.worlds.new('noir'); s.world.color = (0, 0, 0); s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    _, r = camera(cadre); g = max(1, r); s.render.resolution_x = largeur; s.render.resolution_y = round(largeur / r); s.render.film_transparent = True; s.render.use_persistent_data = True; s.render.threads_mode = 'AUTO'
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'None'; return s

def allumer(**force):
    """n'allume que les lumières citées ; valeur = (r, g, b) multiplicateur"""
    for o in bpy.context.scene.objects:
        if o.type != 'LIGHT': continue
        n = o.data.name.split('.')[0]; o.hide_render = n not in force
        if n in force: o.data.color = force[n]
    for nom, mat, e in (('lampe', 'ampoule', 60.), ('bougie', 'flamme', 90.)):
        b = bpy.data.materials[mat].node_tree.nodes['Principled BSDF']; b.inputs['Emission Strength'].default_value = e if nom in force else 0.; b.inputs['Emission Color'].default_value = (*force.get(nom, (1, 1, 1)), 1)
    bpy.data.objects['flamme'].hide_render = 'bougie' not in force

def viser(t): bpy.data.objects['soleil'].rotation_euler = (-soleil_en(t)).to_track_quat('-Z', 'Y').to_euler()

def rendre(nom):
    """image en lumière réelle (EXR demi-précision) ; c'est composer.py qui l'expose et la compresse"""
    s = bpy.context.scene; i = s.render.image_settings; i.file_format = 'OPEN_EXR'; i.color_depth = '16'; i.color_mode = 'RGBA'; i.exr_codec = 'ZIP'
    s.render.filepath = os.path.join(TRAVAIL, nom + '.exr'); t = time.time(); bpy.ops.render.render(write_still=True); print(nom, round(time.time() - t, 1), 's', flush=True)

def couches(cadre):
    """matière sans lumière (albédo suivi à travers les reflets) et profondeur, sorties par le compositeur"""
    s = bpy.context.scene; v = bpy.context.view_layer; v.cycles.denoising_store_passes = True; v.use_pass_z = True; s.cycles.use_denoising = False
    g = bpy.data.node_groups.new('sorties', 'CompositorNodeTree'); s.compositing_node_group = g; rl = g.nodes.new('CompositorNodeRLayers'); f = g.nodes.new('CompositorNodeOutputFile'); f.directory = TRAVAIL; f.file_name = cadre + '_'
    f.format.media_type = 'IMAGE'; f.format.file_format = 'OPEN_EXR'; f.format.color_depth = '16'; f.format.color_mode = 'RGBA'
    for nom, passe in (('matiere', 'Denoising Albedo'), ('profondeur', 'Denoising Depth')): f.file_output_items.new('RGBA' if nom == 'matiere' else 'FLOAT', nom); g.links.new(rl.outputs[passe], f.inputs[nom])
    print([o.name for o in rl.outputs]); t = time.time(); bpy.ops.render.render(); print('couches', round(time.time() - t, 1), 's', sorted(x for x in os.listdir(TRAVAIL) if x.startswith(cadre + '_')), flush=True)

if __name__ == '__main__':
  t0 = time.time()
  os.makedirs(TRAVAIL, exist_ok=True)
  for a in [x.split() for x in ' '.join(sys.argv[1:]).split(' + ')]:      # plusieurs ordres en un seul lancement, séparés par « + »
    if a[0] == 'construire': construire()
    else:
        bpy.ops.wm.open_mainfile(filepath=os.path.join(TRAVAIL, 'table.blend')); s = None
        if a[0] == 'essai':
          for cadre in a[1].split(','):
            t = float(a[2]); s = reglages(cadre, int(a[3]), int(a[4]) if len(a) > 4 else 24); h = soleil_en(t).z; viser(t); f = max(0, min(1, h * 5)); e = 3.2 * f
            j = dict(ciel_est=(.5, .56, .7), ciel_ouest=(.42, .52, .72)); k = max(.05, min(1, h * 2 + .25)); j = {n: tuple(x * k for x in v) for n, v in j.items()}
            if f > 0: j['soleil'] = (e, e * (.55 + .4 * min(1, h * 1.6)), e * (.28 + .55 * min(1, h * 1.6)))
            if h < .12: j['lampe'] = (1.6, .95, .45); j['bougie'] = (1.4, .7, .26)
            allumer(**j); s.render.image_settings.file_format = 'PNG'; s.render.filepath = os.path.join(TRAVAIL, f'essai_{cadre}_{t:g}.png'); bpy.ops.render.render(write_still=True)
        elif a[0] == 'passe':
            for nom in a[2].split(','):
                reglages(a[1], int(a[3]), int(a[4]))
                if nom == 'couches': allumer(ciel_est=(1, 1, 1)); couches(a[1])
                else: allumer(**{nom: (1, 1, 1)}); rendre(f'{a[1]}_{nom}_{a[3]}')
        elif a[0] == 'soleil':
            reglages(a[1], int(a[5]), int(a[6]), 6); allumer(soleil=(1, 1, 1)); t, pas = float(a[2]), float(a[4])
            while t <= float(a[3]) + 1e-6 and time.time() - t0 < float(os.environ.get('BUDGET', 100)):      # on rend la file aux autres au bout du budget ; relancer reprend où on en était
                nom = f'{a[1]}_s{round(t * 60):04d}_{a[5]}'
                if not os.path.exists(os.path.join(TRAVAIL, nom + '.exr')): viser(t); rendre(nom)
                t += pas
            print('RESTE' if t <= float(a[3]) + 1e-6 else 'FINI', t)
    print('durée', round(time.time() - t0, 1), 's', flush=True)
