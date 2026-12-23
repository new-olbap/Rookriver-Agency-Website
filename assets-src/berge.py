"""Construit Berge, la police du site : un axe EROS (0 = taillé à facettes, 100 = poli par l'eau) ajouté à Sporting Grotesque Bold.
Usage : python berge.py SportingGrotesque-Bold.otf ../public/fonts/berge.woff2 Berge 50 64
Source : Velvetyne (OFL 1.1, nom réservé « Sporting Grotesque », d'où le nom Berge). L'esperluette vient d'Anybody (OFL 1.1)."""
import sys, math
from fontTools.ttLib import TTFont, newTable
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.ttLib.tables._f_v_a_r import Axis, NamedInstance
from fontTools.ttLib.tables import ttProgram
from fontTools import subset
import array

src, out, family = sys.argv[1:4]
FACET = math.radians(float(sys.argv[4]) if len(sys.argv) > 4 else 34)   # rotation maximale d'une facette
R = float(sys.argv[5]) if len(sys.argv) > 5 else 16                     # rayon d'usure des angles vifs, en millièmes d'em
SOFT = math.radians(52)                                                 # angle sous lequel deux droites sont lues comme une courbe

TEXT = ''.join(map(chr, range(0x20, 0x7f))) + ''.join(map(chr, range(0xa0, 0x100))) + 'ŒœŸŽžŠšıĀāĒēĪīŌōŪūĂăĄąĆćČčĎďĘęĚěĞğİŁłŃńŇňŐőŘřŚśŞşŤťŮůŰűŹźŻż‘’‚“”„‹›–—…•·°€×−→←↑↓№™ﬁﬂ\u202f\u2009\u00a0'
font = TTFont(src)
opt = subset.Options(); opt.layout_features = ['kern']; opt.name_IDs = ['*']; opt.notdef_outline = True; opt.glyph_names = True
s = subset.Subsetter(opt); s.populate(text=TEXT); s.subset(font)
upm = font['head'].unitsPerEm; R = R * upm / 1000

add = lambda a, b: (a[0]+b[0], a[1]+b[1]); sub = lambda a, b: (a[0]-b[0], a[1]-b[1]); mul = lambda a, k: (a[0]*k, a[1]*k)
ln = lambda a: math.hypot(*a); unit = lambda a: mul(a, 1/(ln(a) or 1)); lerp = lambda a, b, t: (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t)
ang = lambda a, b: abs(math.atan2(a[0]*b[1]-a[1]*b[0], a[0]*b[0]+a[1]*b[1]))

def cubic(p, t):
    a, b, c = lerp(p[0], p[1], t), lerp(p[1], p[2], t), lerp(p[2], p[3], t); d, e = lerp(a, b, t), lerp(b, c, t); m = lerp(d, e, t)
    return (p[0], a, d, m), (m, e, c, p[3])
def tan0(p):
    for q in p[1:]:
        if ln(sub(q, p[0])) > 1e-6: return unit(sub(q, p[0]))
    return (0, 0)
def tan1(p):
    for q in p[-2::-1]:
        if ln(sub(p[-1], q)) > 1e-6: return unit(sub(p[-1], q))
    return (0, 0)

def segments(rec):
    """contours -> listes de segments ('l', p0, p1) ou ('c', p0, c1, c2, p1)"""
    cs, cur, p = [], [], None
    for op, a in rec:
        if op == 'moveTo': cur, p, start = [], a[0], a[0]
        elif op == 'lineTo':
            if ln(sub(a[0], p)) > .5: cur.append(('l', p, a[0])); p = a[0]
        elif op == 'curveTo': cur.append(('c', p, *a)); p = a[2]
        elif op == 'qCurveTo':
            pts = list(a)
            if pts[-1] is None:
                pts = pts[:-1]; p = lerp(pts[-1], pts[0], .5); start = p; pts.append(p)
            off = pts[:-1]
            for i, c in enumerate(off):
                e = pts[-1] if i == len(off)-1 else lerp(c, off[i+1], .5)
                cur.append(('c', p, lerp(p, c, 2/3), lerp(e, c, 2/3), e)); p = e
        elif op in ('closePath', 'endPath'):
            if ln(sub(p, start)) > .5: cur.append(('l', p, start))
            if cur: cs.append(cur)
    return cs

def split(c):
    """coupe une cubique en facettes qui tournent chacune de moins de FACET"""
    pts = c[1:]
    turn, prev = 0, tan0(pts)
    for i in range(1, 25):
        q = cubic(pts, i/25)[1]; d = tan0(q); turn += ang(prev, d); prev = d
    n = max(1, math.ceil((turn + ang(prev, tan1(pts))) / FACET)); out = []
    for i in range(n, 1, -1):
        a, pts = cubic(pts, 1/i); out.append(a)
    return out + [pts]

def ctrl(p):
    """point de contrôle quadratique qui garde les tangentes de la facette"""
    a, b, u, v = p[0], p[3], tan0(p), tan1(p); den = u[0]*v[1]-u[1]*v[0]; w = sub(b, a)
    if abs(den) > 1e-3:
        k = (w[0]*v[1]-w[1]*v[0])/den
        if 0 < k < 2*ln(w): return add(a, mul(u, k))
    return lerp(a, b, .5)

def build(cs):
    P0, P1, on, ends = [], [], [], []
    for segs in cs:
        E = []                                         # éléments : (début, contrôle|None, fin, tangente début, tangente fin)
        for s in segs:
            if s[0] == 'l': d = unit(sub(s[2], s[1])); E.append((s[1], None, s[2], d, d))
            else: E += [(q[0], ctrl(q), q[3], tan0(q), tan1(q)) for q in split(s)]
        n = len(E)
        L = [ln(sub(e[2], e[0])) for e in E]
        cut = []                                       # rayon d'usure à la jonction i -> i+1
        for i in range(n):
            j = (i+1) % n; a = ang(E[i][4], E[j][3])
            if a < math.radians(6): cut.append((0, 0))
            elif E[i][1] is None and E[j][1] is None and a < SOFT: cut.append((L[i]*.5, L[j]*.5))
            else: r = min(R, L[i]*.42, L[j]*.42); cut.append((r, r))
        for i, (a, c, b, _, _) in enumerate(E):
            r0, r1 = cut[i-1][1], cut[i][0]; ell = L[i] or 1
            if c is None: s1, e1 = lerp(a, b, r0/ell), lerp(a, b, 1-r1/ell)
            else:                                      # découpe la quadratique aux deux bouts
                t0, t1 = min(.45, r0/ell), max(.55, 1-r1/ell)
                q = lambda t: lerp(lerp(a, c, t), lerp(c, b, t), t)
                s1, e1 = q(t0), q(t1); c = lerp(lerp(a, c, t0), lerp(c, b, t0), t1)
            P0.append(a); P1.append(s1); on.append(1)
            if c is not None: P0.append(lerp(a, b, .5)); P1.append(c); on.append(0)
            if r1 > 0:
                P0.append(b); P1.append(e1); on.append(1)
                P0.append(b); P1.append(b); on.append(0)
        ends.append(len(P0)-1)
    return P0, P1, on, ends

import json, os
AMP = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'esperluette.json')))
# signes maigres dans la source : on les engraisse d'autant de millièmes de chaque côté pour tenir à côté des lettres
MAIGRES = {**dict.fromkeys('%+=−×/–—~|()[]{}#<>÷¬_', 25), '@': 12, '¶': 0}
def engraisser(rec, d):
    out = []
    for segs in segments(rec):
        pts = [segs[0][1]] + [q for s in segs for q in s[2:]]; pts.pop(); n = len(pts); P = []
        for i, p in enumerate(pts):
            a = next(u for u in (unit(sub(p, pts[i-k])) for k in range(1, n)) if u != (0, 0)); b = next(u for u in (unit(sub(pts[(i+k) % n], p)) for k in range(1, n)) if u != (0, 0))
            m = unit(add((a[1], -a[0]), (b[1], -b[0]))); c = max(.35, m[0]*a[1] - m[1]*a[0]); P.append(add(p, mul(m, d/c)))
        k, S = 0, [('moveTo', [P[0]])]
        for s in segs: j = len(s) - 2; S.append(('lineTo' if j == 1 else 'curveTo', [P[(k+1+i) % n] for i in range(j)])); k += j
        out += S + [('closePath', [])]
    return [(o, [add(p, (d, 0)) for p in a]) for o, a in out]
cmap = font.getBestCmap(); gras = {cmap[ord(c)]: d for c, d in MAIGRES.items() if ord(c) in cmap}
gs, order = font.getGlyphSet(), font.getGlyphOrder()
# un second f, au crochet plus court, pris devant les lettres hautes : serré comme il l'est sur le site, le f d'origine heurtait le point du i, le l, le « ? »
HAUTES = 'bfhijkltmnpruvwy256890?!)]"\'’”»:îïíìâäáàêëûüúùôöóò'
order.append('f.court'); font['hmtx']['f.court'] = font['hmtx']['f']
court = lambda p: (293 + (p[0] - 293) * .72, p[1]) if p[0] > 293 and p[1] > 556 else p
glyf, variations = {}, {}
for name in order:
    pen = DecomposingRecordingPen(gs); gs[name.split('.court')[0]].draw(pen); g = Glyph()
    if name == 'f.court': pen.value = [(o, [court(p) for p in a]) for o, a in pen.value]
    if gras.get(name): pen.value = engraisser(pen.value, gras[name]); font['hmtx'][name] = (font['hmtx'][name][0] + 2*gras[name], 0)
    if name == 'ampersand': pen.value = [(o, [tuple(p) if p else p for p in a]) for o, a in AMP['rec']]; font['hmtx'][name] = (AMP['adv'], 0)
    cs = segments(pen.value)
    if cs:
        P0, P1, on, ends = build(cs); r = lambda P: [(round(x), round(y)) for x, y in P]
        A, B = r(P0), r(P1)
        g.numberOfContours, g.coordinates, g.flags, g.endPtsOfContours = len(ends), GlyphCoordinates(A), array.array('B', on), ends
        g.program = ttProgram.Program(); g.program.fromBytecode(b'')
        variations[name] = [TupleVariation({'EROS': (0, 1, 1)}, [sub(b, a) for a, b in zip(A, B)] + [(0, 0)]*4)]
    else: g.numberOfContours = 0; variations[name] = []
    glyf[name] = g

# espaces insécables (la source n'en a pas) et trait d'union insécable
for code, nom, large in ((0xa0, 'uni00A0', 300), (0x202f, 'uni202F', 190), (0x2011, 'uni2011', None)):
    order.append(nom); glyf[nom] = glyf['hyphen'] if large is None else Glyph(); variations[nom] = variations['hyphen'] if large is None else []
    if large: glyf[nom].numberOfContours = 0
    font['hmtx'][nom] = (large or font['hmtx']['hyphen'][0], 0)
    for t in font['cmap'].tables:
        if t.isUnicode(): t.cmap[code] = nom

for t in ('CFF ', 'VORG', 'DSIG', 'cvt ', 'fpgm', 'prep', 'gasp', 'hdmx', 'LTSH', 'VDMX', 'FFTM', 'loca', 'glyf', 'STAT', 'fvar', 'gvar', 'avar', 'HVAR', 'MVAR'):
    if t in font: del font[t]
font.sfntVersion = '\0\1\0\0'
font['loca'] = newTable('loca'); t = font['glyf'] = newTable('glyf'); t.glyphOrder = order; t.glyphs = glyf
m = font['maxp']; m.tableVersion = 0x00010000
for k in 'maxZones maxTwilightPoints maxStorage maxFunctionDefs maxInstructionDefs maxStackElements maxSizeOfInstructions maxComponentElements maxComponentDepth maxPoints maxContours maxCompositePoints maxCompositeContours'.split(): setattr(m, k, 1 if k == 'maxZones' else 0)
for n in order:
    glyf[n].recalcBounds(t); adv, _ = font['hmtx'][n]; font['hmtx'][n] = (adv, getattr(glyf[n], 'xMin', 0) if glyf[n].numberOfContours else 0)
nm = font['name']; keep = {r.nameID: r.toUnicode() for r in nm.names if r.nameID in (0, 9, 13, 14)}; nm.names = []
for i, v in {**keep, 1: family, 2: 'Regular', 3: f'{family}-EROS', 4: family, 6: family.replace(' ', ''), 10: f'Dérivée de {src.split("/")[-1]} (Velvetyne), axe EROS ajouté pour Rook & River. OFL 1.1.'}.items(): nm.setName(v, i, 3, 1, 0x409)
fv = font['fvar'] = newTable('fvar'); ax = Axis(); ax.axisTag, ax.minValue, ax.defaultValue, ax.maxValue, ax.axisNameID = 'EROS', 0, 0, 100, nm.addName('Erosion'); fv.axes = [ax]; fv.instances = []
gv = font['gvar'] = newTable('gvar'); gv.version, gv.reserved, gv.variations = 1, 0, variations
font['post'].formatType = 3
# « ccmp » et non « liga » : les navigateurs coupent les ligatures dès qu'un texte a un interlettrage
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
addOpenTypeFeaturesFromString(font, "languagesystem DFLT dflt; languagesystem latn dflt; lookup court { sub f by f.court; } court; feature ccmp { sub f' lookup court [%s]; } ccmp;" % ' '.join(cmap[ord(c)] for c in HAUTES), tables=['GSUB'])
# l'interlettrage du site descend à -0,055 em : voici, en millièmes d'em, de quoi écarter les couples qui se touchaient dans les grands titres. Les barres de « tt » et de « tf », elles, se rejoignent et ne gênent pas.
from fontTools.otlLib.builder import buildPairPosGlyphs, buildValue
CRENAGE = {65: 'f?', 50: 'xt kt yt kf yf gt gy', 45: '+4 −4 –4 f:', 40: 'LA TY TV K, kw ky vy xy yw ax', 38: '44', 30: 'rt rf Py g? k? y? k. k, k: k;', 26: '77', 20: 'tw ty ît f”', 15: '84 ff ft gg t? Ex KB', 10: '34 54', 5: 'fv fw fy', -85: 'Tê'}
paires = {}
for v, L in CRENAGE.items():
    for a, b in L.split():
        for d in ('f', 'f.court') if b == 'f' else (cmap[ord(b)],): paires['f.court' if a == 'f' and b in HAUTES else cmap[ord(a)], d] = (buildValue({'XAdvance': v}), None)
crene = next(l for l in font['GPOS'].table.LookupList.Lookup if l.LookupType == 2)
crene.SubTable[:0] = buildPairPosGlyphs(paires, font.getReverseGlyphMap(rebuild=True)); crene.SubTableCount = len(crene.SubTable)
font.flavor = 'woff2'; font.save(out)

# deux tirages fixes : la version usée sous l'eau de l'accueil, et le fichier que le devis PDF embarque
from fontTools.varLib import instancer
dossier = os.path.dirname(os.path.abspath(out))
usee = instancer.instantiateVariableFont(TTFont(out), {'EROS': 100}); usee['name'].setName('Berge usee', 1, 3, 1, 0x409); usee.flavor = 'woff2'; usee.save(os.path.join(dossier, 'berge-usee.woff2'))
pdf = instancer.instantiateVariableFont(TTFont(out), {'EROS': 0}); pdf.flavor = None; os.makedirs(os.path.join(dossier, 'pdf'), exist_ok=True); pdf.save(os.path.join(dossier, 'pdf', 'berge.ttf'))
print(out, os.path.getsize(out)//1024, 'ko', len(order), 'glyphes')
