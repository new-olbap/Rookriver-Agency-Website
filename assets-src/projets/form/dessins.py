"""Tire de modele.blend de vrais dessins vectoriels : plan, coupes, élévations. Lignes cachées éliminées par lancer de rayons, tranches remplies."""
import bpy, bmesh, math, os, signal, sys, time
from mathutils import Vector
from mathutils.bvhtree import BVHTree
signal.alarm(118); ICI = os.path.dirname(os.path.abspath(__file__)); TMP = os.environ.get('TMP_FORM', '/tmp'); SORTIE = os.path.join(ICI, '../../../public/img/projets/form')
bpy.ops.wm.open_mainfile(filepath=os.path.join(TMP, 'modele.blend')); O = bpy.data.objects
O['cabine'].location = O['traits_cabine'].location = (16, 1.2, -.75 - 7.8 / 5.2); bpy.context.view_layer.update()
VOLUMES = ['corps', 'terrain', 'venelle', 'bois', 'livres', 'cabine', 'arbres', 'gens']
VUES = {  # vers l'observateur, abscisse et ordonnée du papier, plan de coupe (point, côté enlevé)
    'plan': (Vector((0, 0, 1)), lambda p: (p.x, -p.y), Vector((0, 0, 1.2))),
    'coupe': (Vector((0, -1, 0)), lambda p: (p.x, -p.z), Vector((0, 4.62, 0))),
    'travers': (Vector((1, 0, 0)), lambda p: (p.y, -p.z), Vector((25.6, 0, 0))),
    'ouest': (Vector((0, -1, 0)), lambda p: (p.x, -p.z), Vector((0, -3.2, 0))),
}
def boucles(aretes):
    """chaîne les arêtes tranchées en contours fermés"""
    V = {}
    for e in aretes:
        for v in e.verts: V.setdefault(v, []).append(e)
    reste, C = set(aretes), []
    while reste:
        e = reste.pop(); a, v = e.verts; c = [a, v]
        while v is not a:
            f = next((f for f in V[v] if f in reste), None)
            if not f: break
            reste.discard(f); v = f.other_vert(v); c.append(v)
        if len(c) > 3: C.append([p.co.copy() for p in c[:-1]])
    return C
def aligne(a, b, c):
    u, v = (b[0] - a[0], b[1] - a[1]), (c[0] - b[0], c[1] - b[1]); return u[0] * v[0] + u[1] * v[1] > 0 and abs(u[0] * v[1] - u[1] * v[0]) < .012 * math.hypot(*u) * math.hypot(*v)
def chainer(S):
    """segments 2D en centimètres -> chemins SVG relatifs, bout à bout quand c'est possible"""
    B = {}; S = list({(min(s), max(s)): s for s in S}.values())      # arêtes superposées : une seule suffit
    for s in S:
        for k in (0, 1): B.setdefault(s[k], []).append(s)
    vu, d = set(), []
    for s in S:
        if id(s) in vu: continue
        vu.add(id(s)); c = [*s]
        for sens in (1, 0):
            while True:
                bout = c[-1] if sens else c[0]; n = next((x for x in B[bout] if id(x) not in vu), None)
                if not n: break
                vu.add(id(n)); q = n[1] if n[0] == bout else n[0]; c.append(q) if sens else c.insert(0, q)
        t = f'M{c[0][0]} {c[0][1]}'; av = c[0]; m = [c[0]]
        for i, p in enumerate(c[1:], 1):
            if i < len(c) - 1 and aligne(m[-1], p, c[i + 1]): continue
            t += f'l{p[0] - av[0]} {p[1] - av[1]}'; av = p; m.append(p)
        d.append(t)
    return ''.join(d)
def dessiner(nom, cadre, lignes_eau=False):
    dirv, papier, plan = VUES[nom]; cm = lambda p: tuple(round(c * 100) for c in papier(p)); T, tris, tranche, ombre = {}, [], {}, []; sommets = []
    for n in VOLUMES:
        bm = bmesh.new(); bm.from_mesh(O[n].data); bm.transform(O[n].matrix_world)
        if n == 'gens':                                                                            # une personne entière, ou pas du tout
            uv = bm.loops.layers.uv.active; base = {}
            loin = [f for f in bm.faces if (Vector((*(c * 100 for c in f.loops[0][uv].uv), 0)) - plan).dot(dirv) > 0 and nom != 'plan']
            bmesh.ops.delete(bm, geom=loin, context='FACES'); bm.normal_update()
            sil = [e for e in bm.edges if len(e.link_faces) == 2 and (e.link_faces[0].normal.dot(dirv) > 0) != (e.link_faces[1].normal.dot(dirv) > 0)]
            T['gens'] = [(e.verts[0].co.copy(), e.verts[1].co.copy()) for e in sil]
        else:
            g = bmesh.ops.bisect_plane(bm, geom=[*bm.verts, *bm.edges, *bm.faces], dist=1e-5, plane_co=plan, plane_no=dirv, clear_outer=True)
            cut = [e for e in g['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
            if cut: tranche[n] = boucles(cut); bmesh.ops.triangle_fill(bm, edges=cut, use_beauty=False, use_dissolve=False)
        bmesh.ops.triangulate(bm, faces=bm.faces); k = len(sommets); bm.verts.index_update(); sommets += [v.co.copy() for v in bm.verts]; tris += [tuple(v.index + k for v in f.verts) for f in bm.faces]; bm.free()
    bvh = BVHTree.FromPolygons(sommets, tris, all_triangles=True)
    for o in O:
        if o.name.startswith('traits_') and o.name not in ('traits_portrait', 'traits_lettres'): T[o.name[7:]] = [tuple(o.matrix_world @ o.data.vertices[i].co for i in e.vertices) for e in o.data.edges]
    bord = lambda p: abs(p.y + 20) < .01 or abs(p.y - 32) < .01 or abs(p.x + 22) < .01 or abs(p.x - 56) < .01
    if nom == 'plan':
        T['site'] = [s for s in T['site'] if not (bord(s[0]) and bord(s[1]))]
        for a, b in list(T['site']):                                                              # les courbes de niveau filent hors du plateau
            for p in (a, b):
                for y, s in ((-20, -1), (32, 1)):
                    if abs(p.y - y) < .01: T['site'].append((p.copy(), p + Vector((0, 40 * s, 0))))
    if lignes_eau: T['eau'] = [(Vector((x(y), y, -5.32)), Vector((x(y + .5), y + .5, -5.32))) for k in range(46) for x in [lambda y, k=k: 31.6 + k + .5 * math.sin(y * .13 + 2.4) + .16 * math.sin(y * .9 + k)] for y in [-52 + .5 * j for j in range(208)]]
    vus = {}
    for n, S in T.items():
        R = []
        for a, b in S:
            da, db = (a - plan).dot(dirv), (b - plan).dot(dirv)
            if n != 'gens':
                if da > 1e-4 and db > 1e-4: continue
                if da > 1e-4: a = b + (a - b) * (db / (db - da))
                elif db > 1e-4: b = a + (b - a) * (da / (da - db))
            u, v = cm(a), cm(b); lo = math.dist(u, v)
            if lo < 2: continue
            N = max(1, min(400, round(lo / 12))); deb = None; pas = [a.lerp(b, (i + .5) / N) for i in range(N)]
            voit = [bvh.ray_cast(p + dirv * .012, dirv)[0] is None for p in pas] + [False]
            for i, ok in enumerate(voit):
                if ok and deb is None: deb = i
                elif not ok and deb is not None:
                    s = (cm(a.lerp(b, deb / N)), cm(a.lerp(b, i / N))); deb = None
                    if s[0] != s[1]: R.append(s)
        vus[n] = R
    x0, y0, x1, y1 = cadre; vb = f'{x0 * 100:.0f} {-y1 * 100:.0f} {(x1 - x0) * 100:.0f} {(y1 - y0) * 100:.0f}'
    pocher = lambda ns: ''.join('M' + 'L'.join(f'{x} {y}' for x, y in map(cm, c)) + 'Z' for n in ns for c in tranche.get(n, []))
    print(nom, {k: len(v) for k, v in vus.items()}, flush=True); return vb, {k: chainer(v) for k, v in vus.items()}, pocher
def ecrire(nom, vb, corps):
    f = os.path.join(SORTIE, nom + '.svg'); open(f, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="none" stroke="#1b1b19" stroke-linecap="round" stroke-linejoin="round">{corps}</svg>'); print(nom, os.path.getsize(f) // 1024, 'ko')
BLEU = '#1c2bdc'
trace = lambda d, e, extra='': f'<path d="{d}" stroke-width="{e}"{extra}/>' if d else ''
if __name__ == '__main__':
    t = time.time(); quoi = sys.argv[1] if len(sys.argv) > 1 else 'plan,coupe,travers,ouest'
    if 'plan' in quoi:
        vb, d, p = dessiner('plan', (-40, -45, 80, 45), True)
        ecrire('plan-site', vb, trace(d['site'], 2.6) + trace(d['eau'], 2) + trace(d['arbres'] if 'arbres' in d else '', 2.4))
        ecrire('plan-mobilier', vb, trace(d['3'], 2.6) + trace(d['2'], 3.8) + trace(d['cabine'], 3) + trace(d['gens'], 4))
        ecrire('plan-structure', vb, f'<path d="{p(["corps", "venelle"])}" fill="{BLEU}" stroke="none" fill-rule="evenodd"/>' + trace(d['corps'], 4.4) + f'<path d="{p(["corps"])}" stroke-width="7"/>')
    for n, c in (('coupe', (-40, -30, 80, 16)), ('travers', (-20, -30, 34, 16)), ('ouest', (-40, -30, 80, 16))):
        if n in quoi:
            vb, d, p = dessiner(n, c)
            sous = 'M-9000 840H9000V6000H-9000Z' + ('M-9000 0H-2199V842H-9000ZM5599 810H9000V842H5599Z' if n != 'travers' else 'M-9000 585H-1999V842H-9000ZM3199 585H9000V842H3199Z')
            ecrire(n, vb, f'<path d="{sous}{p(["terrain", "corps", "venelle"])}" fill="{BLEU}" stroke="none" fill-rule="nonzero"/><path d="{p(["bois", "livres"])}" fill="{BLEU}" stroke="none"/>' + trace(d['3'], 2) + trace(d['site'], 2) + trace(d['2'], 3) + trace(d['cabine'], 3) + trace(d['gens'], 3.4) + trace(d['corps'], 4))
    print(round(time.time() - t, 1), 's')
