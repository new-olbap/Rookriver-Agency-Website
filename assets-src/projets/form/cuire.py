"""Cuit la lumière du ciel et des lampes, puis exporte la maquette. Étapes séparées pour ne jamais dépasser deux minutes :
cuire.py preparer | ciel-corps | ciel-terrain | lampes-corps | lampes-terrain | sommets | jour-corps | jour-sommets | nettoyer | exporter"""
import bpy, math, os, signal, sys, time
import numpy as np
signal.alarm(118); TMP = os.environ.get('TMP_FORM', '/tmp'); B = os.path.join(TMP, 'cuisson.blend'); f = lambda n: os.path.join(TMP, n); t0 = time.time(); quoi = sys.argv[1]
CARTES = {'corps': 2048, 'terrain': 1024}; SOMMETS = ['bois', 'livres', 'arbres', 'gens', 'venelle', 'cabine', 'lampes']; LETTRES = ['lettres', 'lettres_portrait']
bpy.ops.wm.open_mainfile(filepath=f('modele.blend') if quoi == 'preparer' else B); S = bpy.context.scene; O = bpy.data.objects
def seul(*n):
    for o in O: o.select_set(o.name in n)
    bpy.context.view_layer.objects.active = O[n[0]]
def monde(v):
    w = S.world or bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = v
def lampes(v): O['lampes'].data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = v
def cycles(spp): S.render.engine = 'CYCLES'; c = S.cycles; c.samples, c.use_denoising, c.max_bounces, c.diffuse_bounces = spp, False, 5, 4; S.render.bake.use_pass_direct = S.render.bake.use_pass_indirect = True; S.render.bake.use_pass_color = False
def fenetres():
    """le jour qui entre : une source plate dans chaque ouverture, tournée vers l'intérieur. Bien moins de bruit que d'attendre que le ciel trouve le trou."""
    from mathutils import Vector
    X = [.4, 7.2, 11.1, 15.0, 18.9, 22.8, 26.7]; z = lambda i: -.75 * i; d = dict(sud=(-1, 0, 0), nord=(1, 0, 0), ouest=(0, 1, 0), est=(0, -1, 0), haut=(0, 0, -1))
    F = [('sud', (33.98, 5, -.65), 9.1, 7.6, 1.25), ('nord', (.45, 5, 1.25), 5.1, 2.4, 1), ('ouest', (3.95, .42, 1.5), 3.8, 1.2, 1), ('est', (2.35, 13.58, 1.5), 1.2, 1.2, 1), ('est', (30.6, 13.58, -2.9), 5.1, 1.35, 1), ('sud', (33.98, 11.8, -2.9), 2.3, 1.35, 1)]
    for i in range(1, 7):
        F += [('haut', (X[i] + 1.95, 5, 3.18), 8, 1.0, 2.2), ('ouest', (X[i] + 1.95, .42, z(i) + 1.5), 1.2, 1.1, 1), ('haut', ((X[i] + 1.95 if i < 6 else X[i] + 3.6), 11.75, 3.15), 1.0, 1.0, 2.2)]
        if i < 6: F.append(('est', (X[i] + 1.95, 13.58, z(i) + 1.6), 1.2, 1.3, 1))
    for v, p, l, h, k in F:
        a = bpy.data.lights.new('f', 'AREA'); a.shape, a.size, a.size_y, a.energy = 'RECTANGLE', l, h, k * l * h * 4; o = bpy.data.objects.new('f', a); S.collection.objects.link(o); o.location = p
        e = Vector(d[v]); q = Vector((0, 0, 1)) if v != 'haut' else Vector((1, 0, 0)); x = q.cross(-e); from mathutils import Matrix; o.rotation_euler = Matrix((x, q, -e)).transposed().to_euler()
def carte(n, nom, spp, k):
    """lumière reçue, sans couleur, dans une image flottante"""
    im = bpy.data.images.new(nom, k, k, float_buffer=True, alpha=False); nt = O[n].data.materials[0].node_tree; x = nt.nodes.new('ShaderNodeTexImage'); x.image = im; nt.nodes.active = x
    seul(n); cycles(spp); S.render.bake.margin = 6; bpy.ops.object.bake(type='DIFFUSE'); np.save(f(nom + '.npy'), np.array(im.pixels[:], dtype=np.float32).reshape(k, k, -1)[..., 0]); print(nom, round(time.time() - t0, 1), 's', flush=True)
if quoi == 'preparer':
    for n in [*CARTES, *SOMMETS, *LETTRES, 'eau']:
        m = bpy.data.materials.new(n); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (.8, .8, .8, 1); p.inputs['Roughness'].default_value = 1; p.inputs['Emission Color'].default_value = (1, 1, 1, 1); O[n].data.materials.clear(); O[n].data.materials.append(m)
    for n in CARTES:
        seul(n); O[n].data.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=.0022, area_weight=0, margin_method='FRACTION'); bpy.ops.object.mode_set(mode='OBJECT')
    for o in O:
        if o.name.startswith('traits') or o.name in LETTRES: o.hide_render = True
    O['cabine'].location = (4.3, 1.2, 0); bpy.ops.wm.save_as_mainfile(filepath=B)
elif quoi.startswith('ciel'): monde(1); lampes(0); n = quoi[5:]; carte(n, 'ciel_' + n, 40 if n == 'corps' else 48, CARTES[n])
elif quoi.startswith('lampes'): monde(0); lampes(9); n = quoi[7:]; carte(n, 'lampes_' + n, 24 if n == 'corps' else 12, 1024)
elif quoi == 'jour-corps': monde(0); lampes(0); fenetres(); carte('corps', 'jour_corps', 48, 1024)
elif quoi == 'jour-sommets':
    S.render.bake.target = 'VERTEX_COLORS'; V = {}; monde(0); lampes(0); fenetres()
    for n in SOMMETS:
        me = O[n].data; a = me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = a; seul(n); cycles(64); bpy.ops.object.bake(type='DIFFUSE')
        v = np.empty(len(me.vertices) * 4, np.float32); me.color_attributes['jour'].data.foreach_get('color', v); V[n] = v.reshape(-1, 4)[:, 0]; print(n, V[n].max(), np.median(V[n]), round(time.time() - t0, 1), 's', flush=True)
    np.savez(f('jour.npz'), **V)
elif quoi == 'sommets':
    S.render.bake.target = 'VERTEX_COLORS'; V = {}
    for n in [*SOMMETS, *LETTRES]:
        for m in LETTRES: O[m].hide_render = m != n
        for e, (w, l) in {'ciel': (1, 0), 'lampe': (0, 9)}.items():
            me = O[n].data; a = me.color_attributes.new(e, 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = a; monde(w); lampes(l); seul(n); cycles(72 if w else 48); bpy.ops.object.bake(type='DIFFUSE')
            v = np.empty(len(me.vertices) * 4, np.float32); me.color_attributes[e].data.foreach_get('color', v); V[n + '_' + e] = v.reshape(-1, 4)[:, 0]
        print(n, round(time.time() - t0, 1), 's', flush=True)
    np.savez(f('sommets.npz'), **V)
elif quoi == 'nettoyer':
    """on photographie la carte bruitée à travers le débruiteur de Cycles, une image par surface : R = ciel, V = lampes, B = jour entrant, en racine carrée"""
    from PIL import Image
    def lisse(a, r):
        """moyenne gaussienne qui ignore le vide entre les îlots"""
        m = (a > 0).astype(np.float32); g = np.exp(-(np.arange(-3 * r, 3 * r + 1) / r) ** 2 / 2); a = np.minimum(a, 1.5)
        for x in (0, 1): a, m = (sum(w * np.roll(v, i - 3 * r, x) for i, w in enumerate(g)) for v in (a, m))
        return a / np.maximum(m, 1e-3)
    for o in list(O): bpy.data.objects.remove(o)
    monde(0); S.cycles.samples = 1; S.render.engine = 'CYCLES'; S.cycles.samples, S.cycles.use_denoising = 1, True; S.cycles.denoising_input_passes = 'RGB'; S.view_settings.view_transform = 'Raw'; S.render.image_settings.color_mode = 'RGB'
    bpy.ops.mesh.primitive_plane_add(size=1); p = bpy.context.object; bpy.ops.object.camera_add(location=(0, 0, 1)); S.camera = bpy.context.object; S.camera.data.type = 'ORTHO'; S.camera.data.ortho_scale = 1
    for n, k in CARTES.items():
        # dehors, le toit ne reçoit que du bruit de lampe : on ne garde les lampes que là où le jour entre
        a = np.zeros((k, k, 4), np.float32); l = lisse(np.load(f(f'lampes_{n}.npy')), 2 if n == 'corps' else 4); l = l if n == 'corps' else np.maximum(l - .04, 0); a[..., 0], a[..., 1], a[..., 3] = np.sqrt(lisse(np.load(f(f'ciel_{n}.npy')), 3 if n == 'corps' else 1)), np.sqrt(np.kron(l, np.ones((k // len(l),) * 2))), 1
        if n == 'corps': j = lisse(np.load(f('jour_corps.npy')), 2); j = np.kron(j, np.ones((2, 2))); a[..., 2] = np.sqrt(np.clip(j, 0, 1)); a[..., 1] *= np.clip(j / .05 - .3, 0, 1)
        im = bpy.data.images.new(n + '_x', k, k, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(a.ravel()); im.update()
        m = bpy.data.materials.new('e'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; t = N.new('ShaderNodeTexImage'); t.image, t.interpolation = im, 'Closest'; e = N.new('ShaderNodeEmission'); L.new(t.outputs[0], e.inputs[0]); L.new(e.outputs[0], N['Material Output'].inputs[0]); p.data.materials.clear(); p.data.materials.append(m)
        S.render.resolution_x = S.render.resolution_y = k; S.render.filepath = f(f'lumiere_{n}.png'); bpy.ops.render.render(write_still=True); q = Image.open(S.render.filepath).convert('RGB'); print(n, q.size, 'max', q.getextrema(), round(time.time() - t0, 1), 's', flush=True)
elif quoi == 'exporter':
    V = np.load(f('sommets.npz')); J = np.load(f('jour.npz'))
    O['cabine'].location = (0, 0, 0)
    for n in [*SOMMETS, *LETTRES]:
        me = O[n].data
        for a in list(me.color_attributes): me.color_attributes.remove(a)
        c = np.ones((len(me.vertices), 4), np.float32); c[:, 1:3] = 0; z = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', z)
        if n + '_ciel' in V: c[:, 0], c[:, 1] = np.sqrt(np.clip(V[n + '_ciel'], 0, 1)), np.sqrt(np.clip(V[n + '_lampe'], 0, 1))
        if n in J: c[:, 2] = np.sqrt(np.clip(J[n], 0, 1))
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', c.ravel()); me.color_attributes.active_color = a
    for o in O: o.hide_render = False; o.select_set(o.type == 'MESH'); o.data.materials.clear() if o.type == 'MESH' else None
    bpy.ops.export_scene.gltf(filepath=f('brute.glb'), export_format='GLB', use_selection=True, export_yup=False, export_materials='NONE', use_mesh_edges=True, export_vertex_color='ACTIVE', export_animations=False, export_apply=False, export_normals=False); print('glb', os.path.getsize(f('brute.glb')) // 1024, 'ko')
