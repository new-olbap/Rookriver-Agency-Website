"""Un compteur d'eau en laiton sur son tuyau, vu de face. Les bords gauche et droit se raccordent : on peut en aligner autant qu'on veut.
Le cadran reste vide, la page y affiche ses mesures. Usage : python compteur.py <image.png> [largeur=880] [echantillons=64]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from outils import *
L = 2.2 # demi-largeur d'un tronçon

def tour(name, mat, profil, seg=96, axe='Y', lisse=True):
    """pièce tournée : profil = [(rayon, profondeur), ...], axe vers l'observateur"""
    bm = bmesh.new(); R = []
    for r, y in profil: R.append([bm.verts.new((r * math.cos(a), y, r * math.sin(a)) if axe == 'Y' else (y, r * math.cos(a), r * math.sin(a))) for a in [k * 2 * math.pi / seg for k in range(seg)]])
    for A, B in zip(R, R[1:]):
        for k in range(seg): bm.faces.new((A[k], A[(k + 1) % seg], B[(k + 1) % seg], B[k]))
    o = mesh(name, bm, mat, 0, lisse); m = o.modifiers.new('e', 'EDGE_SPLIT'); m.split_angle = math.radians(32); return o

def laiton(nom, nu0, nu1, vert):
    """métal poli par les mains sur les reliefs, vert-de-gris au fond des gorges"""
    m, t, b = noeuds(nom); g = N(t, 'ShaderNodeNewGeometry'); p = g.outputs['Position']; ao = N(t, 'ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .22
    a = bruit(t, p, 4.2, 8, .64, .4); fin = bruit(t, p, 70, 4, .6)
    v = rampe(t, calc(t, 'MULTIPLY_ADD', a, vert, calc(t, 'SUBTRACT', .62, ao.outputs['AO'])), (.3, (0, 0, 0)), (.52, (1, 1, 1)))
    t.links.new(mele(t, v, rampe(t, fin, (.3, nu0), (.7, nu1)), rampe(t, fin, (.3, (.075, .22, .18)), (.7, (.33, .6, .5)))), b.inputs['Base Color'])
    t.links.new(rampe(t, v, (0., (1,) * 3), (1., (.05,) * 3)), b.inputs['Metallic']); t.links.new(rampe(t, v, (0., (.24,) * 3), (1., (.8,) * 3)), b.inputs['Roughness'])
    bp = N(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .22; bp.inputs['Distance'].default_value = .008; t.links.new(calc(t, 'MULTIPLY_ADD', fin, .5, calc(t, 'MULTIPLY', a, .6)), bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal'])
    return m
cu, la = laiton('cuivre', (.42, .15, .07), (.78, .34, .19), .5), laiton('laiton', (.42, .24, .08), (.8, .53, .22), .42)

# tuyau, écrous à six pans, filetages
for s in (-1, 1):
    tour('tuyau', cu, [(.36, s * 1.2), (.36, s * (L + .4))], 64, 'X')
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=.62, radius2=.62, depth=.42); bm.transform(Matrix.Rotation(math.pi / 2, 4, 'Y') @ Matrix.Rotation(math.pi / 6, 4, 'Z'))
    mesh('ecrou', bm, la, .035).location.x = s * 1.63
    tour('collet', la, [(.36, s * 1.92), (.47, s * 1.9), (.47, s * 1.82)], 64, 'X')
    for k in range(5): x = s * (1.2 + k * .055); tour('filet', la, [(.43, x - .024), (.475, x), (.43, x + .024)], 64, 'X')
    tour('col', la, [(.5, s * 1.16), (.5, s * 1.4), (.43, s * 1.42)], 64, 'X')
# corps : cuve, lunette crantée, gorge, cadran d'émail
tour('cuve', la, [(.0, .75), (1.12, .75), (1.26, .6), (1.3, .1), (1.3, -.12), (1.24, -.2)])
tour('lunette', la, [(1.24, -.16), (1.36, -.2), (1.4, -.27), (1.4, -.46), (1.34, -.54), (1.22, -.57), (1.13, -.54), (1.1, -.48), (1.09, -.3)])
for k in range(40): a = k * math.pi / 20; o = boite('cran', la, -.028, .028, -.47, -.26, 1.38, 1.435, .014); o.location = (math.sin(a) * 1.405, -.365, math.cos(a) * 1.405); o.rotation_euler.y = a
tour('joint', la, [(1.09, -.3), (1.04, -.33), (1.01, -.3)])
em, t, b = noeuds('email'); b.inputs['Base Color'].default_value = (.86, .87, .8, 1); b.inputs['Roughness'].default_value = .28; tour('cadran', em, [(1.02, -.29), (0.001, -.29)], 96)
# charnière du couvercle, ergot de plombage
boite('charniere', la, -.3, .3, -.42, -.1, 1.36, 1.6, .03); rond('axe', la, 0, -.27, 1.62, .1, .8, 24, 'X', .02).rotation_euler.y = math.pi / 2
boite('ergot', la, -.1, .1, -.4, -.14, -1.58, -1.36, .03); rond('oeillet', la, 0, -.41, -1.49, .05, .04, 16)
# flèche de sens, moulée dans la cuve de part et d'autre
for s in (-1, 1):
    bm = bmesh.new(); P = [(-.14, .05), (.02, .05), (.02, .12), (.16, 0), (.02, -.12), (.02, -.05), (-.14, -.05)]; f = bm.faces.new([bm.verts.new((x, 0, z)) for x, z in P]); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, -.05, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
    mesh('fleche', bm, la, .008).location = (s * 1.63, -.56, 0)
soleil((.32, 1, -1.05), 5.2, .55, (1, .95, .86)); soleil((-.8, 1, .5), 1.1, .9, (.6, .88, .8)); monde((.5, .62, .58), .5)
rendre(sys.argv[1], (-L, L, -1.75, 1.85), int(sys.argv[2]) if len(sys.argv) > 2 else 880, int(sys.argv[3]) if len(sys.argv) > 3 else 64)
