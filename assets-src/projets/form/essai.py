"""Rendus d'essai du modèle : essai.py vue1,vue2 [largeur] [échantillons]"""
import bpy, math, os, signal, sys, time
from mathutils import Vector
signal.alarm(118); TMP = os.environ.get('TMP_FORM', '/tmp'); bpy.ops.wm.open_mainfile(filepath=os.path.join(TMP, 'modele.blend')); S = bpy.context.scene
VUES = {  # position, cible, focale ou largeur orthographique, coupe avant
    'maquette': ((62, -92, 74), (15, 1, -2), 62, 0), 'nord': ((-46, -40, 34), (14, 3, -2), 40, 0), 'coupe': ((17, -60, -1.5), (17, 0, -1.5), -56, 64.6), 'plan': ((14, 0, 60), (14, .01, 0), -62, 58.8),
    'seuil': ((3.2, 5, 1.7), (30, 5, -2.6), 20, 0), 'escalier': ((9, 8.05, .9), (30, 4.4, -3.2), 20, 0), 'retour': ((33.2, 4.8, -2.8), (8, 5.6, .2), 20, 0), 'rive': ((47, -7, -3.6), (30, 6, -1.4), 28, 0), 'porte': ((-9, 1, 1.7), (4, 6, 1.4), 26, 0), 'gens': ((17.5, 5.2, -.9), (15.5, 8.6, -1.4), 40, 0)}
def mat(nom, c, r=.9, e=0):
    m = bpy.data.materials.new(nom); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*c, 1); p.inputs['Roughness'].default_value = r
    if e: p.inputs['Emission Color'].default_value = (1, 1, 1, 1); p.inputs['Emission Strength'].default_value = e
    return m
pl, ea = mat('platre', (.82, .81, .78)), mat('eau', (.5, .52, .55), .06)
for o in S.objects:
    if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(ea if o.name == 'eau' else pl); o.hide_render = o.name.startswith('traits') or o.name == 'lettres_portrait'
S.objects['cabine'].location = (16, 1.2, -.75 - 7.8 / 5.2)
S.render.engine = 'CYCLES'; c = S.cycles; c.samples = int(sys.argv[3]) if len(sys.argv) > 3 else 20; c.use_denoising = True; c.max_bounces = 5
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.86, .9, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
l = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); l.data.energy, l.data.angle = 3.2, .01; S.collection.objects.link(l); l.rotation_euler = Vector((-.75, .62, -.62)).to_track_quat('-Z', 'Y').to_euler()
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; S.view_settings.view_transform = 'AgX'
L = int(sys.argv[2]) if len(sys.argv) > 2 else 700
for v in sys.argv[1].split(','):
    t = time.time(); p, q, f, avant = VUES[v]; cam.location = p; cam.rotation_euler = (Vector(q) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    cam.data.type = 'ORTHO' if f < 0 else 'PERSP'; cam.data.clip_start = avant or .05; cam.data.clip_end = 900
    if f < 0: cam.data.ortho_scale = -f
    else: cam.data.lens = f
    S.render.resolution_x, S.render.resolution_y = L, int(L * .62); S.render.filepath = os.path.join(TMP, f'essai_{v}.png'); bpy.ops.render.render(write_still=True); print(v, round(time.time() - t, 1), 's', flush=True)
