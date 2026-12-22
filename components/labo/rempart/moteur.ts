import { BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DepthTexture, DoubleSide, DynamicDrawUsage, FrontSide, GLSL3, IcosahedronGeometry, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, LessEqualCompare, LinearFilter, Matrix4, Mesh, OrthographicCamera, PerspectiveCamera, RawShaderMaterial, Scene, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget, type IUniform } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Palier } from '@/lib/prefs'
import { ajuster, APRES, au, compter, decouper, dedans, DEMI, hasard, lotsVides, PAS, peupler, rive, sol, tracer, type Chemin, type Decoupe, type Lot, type Lots, type P, type Pierre, type Ville } from './plan'
import { arbreF, blocF, eauF, murF, ombreF, pieceV, pierreF, rubanF, rubanV, solF, solV, tableF, toitF } from './nuanceurs'

/** prises de l'ombre, côté de la carte d'ombre, pierres au plus, gabarit */
const BUDGET = { performance: [5, 1024, 4000, 1.35], equilibre: [9, 1536, 8000, 1.12], cinema: [14, 2048, 12000, 1] } as const
const DELAI = .05, CHUTE = .42, borner = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lisser = (a: number, b: number, x: number) => { const t = borner((x - a) / (b - a)); return t * t * (3 - 2 * t) }, melanger = (a: number, b: number, t: number) => a + (b - a) * t
const PALETTES: Record<Pierre, [string, string, string]> = { calcaire: ['#dac9a3', '#b9a988', '#a08c70'], granit: ['#8f9797', '#6f7a7e', '#a08d86'], brique: ['#a96f55', '#8d5a49', '#c7a082'] }

/* géométries : position en fractions de la pièce, biseau en mètres, pour que l'arête garde sa largeur quelle que soit la pierre */
type V = [number, number, number]
function assembler(tris: [V, V][][], oriente = true) {
  const p: number[] = [], b: number[] = []
  for (const t of tris) {
    const [u, v, w] = t.map(x => new Vector3(...x[0]).multiplyScalar(2).sub(new Vector3(...x[1]))), c = u.clone().add(v).add(w)
    if (oriente && v.clone().sub(u).cross(w.clone().sub(u)).dot(c) < 0) t.reverse()
    for (const x of t) { p.push(...x[0]); b.push(...x[1]) }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('biseau', new BufferAttribute(new Float32Array(b), 3)); return g
}
function pave(k: number, creux: number) {
  const S = [-1, 1], id = (s: number[]) => (s[0] + 1) * 2 + (s[1] + 1) + (s[2] + 1) / 2, tris: [V, V][][] = []
  const som = (s: number[], axe: number): [V, V] => [s.map(x => x / 2) as V, s.map((x, i) => x * (creux * (.35 * hasard(k, id(s), i) + (i === axe ? 0 : .65 + .9 * hasard(k, id(s), i, 1))))) as V]
  const carre = (a: [V, V], b: [V, V], c: [V, V], d: [V, V]) => tris.push([a, b, c], [a, c, d])
  for (let x = 0; x < 3; x++) {
    const y = (x + 1) % 3, z = (x + 2) % 3, coin = (a: number, b: number, c: number) => { const s = [0, 0, 0]; s[x] = a; s[y] = b; s[z] = c; return s }
    for (const a of S) carre(som(coin(a, -1, -1), x), som(coin(a, 1, -1), x), som(coin(a, 1, 1), x), som(coin(a, -1, 1), x))
    for (const a of S) for (const b of S) carre(som(coin(-1, a, b), y), som(coin(1, a, b), y), som(coin(1, a, b), z), som(coin(-1, a, b), z))
  }
  for (const a of S) for (const b of S) for (const c of S) tris.push([0, 1, 2].map(i => som([a, b, c], i)))
  return assembler(tris)
}
function maison() {
  const n: V = [0, 0, 0], h: V = [0, 1, 0], q = (x: number, y: number, z: number, b = n): [V, V] => [[x, y, z], b], t: [V, V][][] = []
  for (const c of [-.5, .5]) t.push([q(-.5, 0, c), q(.5, 0, c), q(.5, 1, c)], [q(-.5, 0, c), q(.5, 1, c), q(-.5, 1, c)], [q(c, 0, -.5), q(c, 0, .5), q(c, 1, .5)], [q(c, 0, -.5), q(c, 1, .5), q(c, 1, -.5)], [q(c, 1, -.5), q(c, 1, .5), q(c, 1, 0, h)])
  return assembler(t, false)
}
function toit() {
  const n: V = [0, 0, 0], q = (x: number, y: number, z: number): [V, V] => [[x, y, z], n], t: [V, V][][] = [], carre = (a: [V, V], b: [V, V], c: [V, V], d: [V, V]) => t.push([a, b, c], [a, c, d])
  for (const z of [-.5, .5]) { for (const y of [0, 1]) carre(q(-.5, y, 0), q(.5, y, 0), q(.5, y, z), q(-.5, y, z)); carre(q(-.5, 0, z), q(.5, 0, z), q(.5, 1, z), q(-.5, 1, z)); for (const x of [-.5, .5]) carre(q(x, 0, 0), q(x, 0, z), q(x, 1, z), q(x, 1, 0)) }
  return assembler(t, false)
}
function octogone() {
  const g = new CylinderGeometry(1, 1, 1, 8, 1, false, Math.PI / 8).toNonIndexed(); g.scale(1 / Math.cos(Math.PI / 8), 1, 1 / Math.cos(Math.PI / 8))
  g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.setAttribute('biseau', new BufferAttribute(new Float32Array(g.getAttribute('position').count * 3), 3)); return g
}
function arbre() {
  const boules = [[0, .62, 0, .42], [.24, .45, .1, .31], [-.2, .42, .2, .3], [-.04, .43, -.25, .3], [.05, .85, -.04, .2]].map(([x, y, z, r], k) => {
    const g = new IcosahedronGeometry(1, 2), p = g.getAttribute('position'), n = g.getAttribute('normal')
    for (let i = 0; i < p.count; i++) { const v = new Vector3().fromBufferAttribute(p, i), m = r * (.84 + .3 * hasard(v.x * 40, v.y * 40, v.z * 40, k)); n.setXYZ(i, v.x, v.y * .8 + .25, v.z); p.setXYZ(i, x + v.x * m, y + v.y * m * .85, z + v.z * m) }
    return g
  })
  const g = mergeGeometries([...boules, new CylinderGeometry(.035, .06, .4, 6).toNonIndexed().translate(0, .15, 0)])!
  boules.forEach(b => b.dispose()); g.setAttribute('biseau', g.getAttribute('normal')); g.deleteAttribute('normal'); g.deleteAttribute('uv'); return g
}
function terrain(pas: number) {
  const nx = Math.round(2 * DEMI.x / pas), nz = Math.round(2 * DEMI.z / pas), p: number[] = [], n: number[] = [], t: number[] = [], X = (i: number) => (i / nx * 2 - 1) * DEMI.x, Z = (j: number) => (j / nz * 2 - 1) * DEMI.z
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X(i), z = Z(j); p.push(x, sol(x, z), z); const v = new Vector3(sol(x - .5, z) - sol(x + .5, z), 1, sol(x, z - .5) - sol(x, z + .5)).normalize(); n.push(v.x, v.y, v.z) }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; t.push(a, b, a + 1, a + 1, b, b + 1) }
  // la tranche du plateau
  for (const [N, f, m] of [[nx, (i: number) => [X(i), DEMI.z], [0, 0, 1]], [nx, (i: number) => [X(i), -DEMI.z], [0, 0, -1]], [nz, (i: number) => [DEMI.x, Z(i)], [1, 0, 0]], [nz, (i: number) => [-DEMI.x, Z(i)], [-1, 0, 0]]] as [number, (i: number) => number[], number[]][])
    for (let i = 0; i <= N; i++) { const [x, z] = f(i), k = p.length / 3; p.push(x, sol(x, z), z, x, -7, z); n.push(...m, ...m); if (i < N) t.push(k, k + 1, k + 2, k + 2, k + 1, k + 3) }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); g.setIndex(t); return g
}
function nappe(x: number, z: number, y: number, bas: number | null) {
  const p = [-x, y, -z, -x, y, z, x, y, -z, x, y, -z, -x, y, z, x, y, z], n = Array.from({ length: 6 }, () => [0, 1, 0]).flat()
  if (bas !== null) for (const [a, b, c, d, m] of [[-x, z, x, z, [0, 0, 1]], [x, -z, -x, -z, [0, 0, -1]], [x, z, x, -z, [1, 0, 0]], [-x, -z, -x, z, [-1, 0, 0]]] as [number, number, number, number, number[]][]) { p.push(a, bas, b, c, bas, d, a, y, b, a, y, b, c, bas, d, c, y, d); for (let i = 0; i < 6; i++) n.push(...m) }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); return g
}

export type Vue = { l: number; h: number; /** pixels couverts à droite par le panneau */ panneau: number; tour: number; dx: number; dy: number }
export type Reglages = { hauteur: number; usure: number; heure: number; pierre: Pierre; palier: Palier; fixe: boolean }
export type Moteur = ReturnType<typeof creerMoteur>

export function creerMoteur(toile: HTMLCanvasElement, r0: Reglages, couleurs: { fond: string; encre: string }, dire: (longueur: number, pierres: number, tours: number) => void) {
  const rendu = new WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' }); rendu.autoClear = true; rendu.setClearColor(couleurs.fond)
  const scene = new Scene(), camera = new PerspectiveCamera(16, 1, 80, 2600), soleil = new OrthographicCamera(); scene.matrixWorldAutoUpdate = false
  let reg = r0, t = 0, brut: P[] = [], chemin: Chemin | null = null, decoupe: Decoupe | null = null, ville: Ville | null = null, lots: Lots = lotsVides()
  let mode: 'vide' | 'trait' | 'fini' = 'vide', fin = false, T: number[] = [], tFin = 1e9, front = 0, echelle = 1, h = 1, rangs = 8, cap = 8, avant = 0, dernierPlan = -1, dernierePeinture = -1, dernierCompte = -1
  let rase = -1, dureeRase = .8, stable = false, ombreAJour = -1, image = 0, toursVues = 0, dit = ''
  const etat = { usure: r0.usure, heure: r0.heure }

  // une seule toile peint l'occlusion au pied des murs (rouge), les rues (vert) et la lueur des fenêtres (bleu)
  const papier = document.createElement('canvas'); papier.width = DEMI.x * 8; papier.height = DEMI.z * 8
  const cx = papier.getContext('2d')!, peint = new CanvasTexture(papier); peint.flipY = false; peint.generateMipmaps = false; peint.minFilter = LinearFilter
  const cote = () => BUDGET[reg.palier][1]
  const carte = () => { const d = new DepthTexture(cote(), cote()); d.compareFunction = LessEqualCompare; d.minFilter = d.magFilter = LinearFilter; return new WebGLRenderTarget(cote(), cote(), { depthTexture: d }) }
  let cible = carte()

  const lin = (c: string) => new Color(c), u: Record<string, IUniform> = {
    uT: { value: 0 }, uH: { value: 1 }, uUsure: { value: r0.usure }, uRase: { value: 0 }, uDelai: { value: DELAI }, uRg: { value: new Vector3(8, 8, 1) }, uPal: { value: PALETTES[r0.pierre].map(lin) },
    uOmbre: { value: cible.depthTexture }, uVersSoleil: { value: new Matrix4() }, uDir: { value: new Vector3(0, 1, 0) }, uSoleil: { value: new Color() }, uCiel: { value: new Color() }, uRebond: { value: new Color() }, uContre: { value: new Color() }, uFond: { value: lin(couleurs.fond) }, uNuit: { value: 0 }, uExpo: { value: 1 }, uPrises: { value: 9 }, uPeint: { value: peint }, uDemi: { value: new Vector2(DEMI.x, DEMI.z) }, uTemps: { value: 0 }, uEncre: { value: lin(couleurs.encre) }, uFront: { value: 0 },
  }
  const matiere = (vertexShader: string, fragmentShader: string, plus = {}) => new RawShaderMaterial({ glslVersion: GLSL3, uniforms: u, vertexShader, fragmentShader, ...plus })
  const jeter: { dispose(): void }[] = [], porteurs: Mesh[] = [], paires = new Map<Mesh, [RawShaderMaterial, RawShaderMaterial]>()
  const poser = (g: BufferGeometry, m: RawShaderMaterial, o?: RawShaderMaterial) => { const x = new Mesh(g, m); x.frustumCulled = false; scene.add(x); jeter.push(g, m); if (o) { jeter.push(o); paires.set(x, [m, o]); porteurs.push(x) } return x }
  function lot(forme: BufferGeometry, FORME: number, f: string, max: number, side: typeof FrontSide | typeof DoubleSide = FrontSide) {
    const g = new InstancedBufferGeometry(); g.setAttribute('position', forme.getAttribute('position')); g.setAttribute('biseau', forme.getAttribute('biseau')); if (forme.index) g.setIndex(forme.index)
    const b = new InstancedInterleavedBuffer(new Float32Array(max * PAS), PAS); b.setUsage(DynamicDrawUsage)
    ;['iP', 'iT', 'iA', 'iB'].forEach((n, i) => g.setAttribute(n, new InterleavedBufferAttribute(b, 4, i * 4))); g.instanceCount = 0
    const mesh = poser(g, matiere(pieceV, f, { defines: { FORME }, side }), matiere(pieceV, ombreF, { defines: { FORME }, side: DoubleSide, colorWrite: false }))
    const remplir = (l: Lot, naissance?: (s: number, rang: number, g: number) => number) => {
      const n = Math.min(max, l.length / PAS), a = b.array as Float32Array; a.set(n * PAS === l.length ? l : l.slice(0, n * PAS))
      if (naissance) for (let i = 0; i < n * PAS; i += PAS) a[i + 8] = naissance(l[i + 8], l[i + 9], l[i + 15])
      g.instanceCount = n; mesh.visible = n > 0; b.clearUpdateRanges(); b.addUpdateRange(0, n * PAS); b.needsUpdate = true
    }
    return { remplir, mesh }
  }
  const lPierres = [0, 1, 2, 3].map(k => lot(pave(k, .1), 0, pierreF, 3800)), lBlocs = lot(pave(9, .03), 0, blocF, 1900), lOctos = lot(octogone(), 1, blocF, 160), lMurs = lot(maison(), 2, murF, 420, DoubleSide), lToits = lot(toit(), 3, toitF, 420, DoubleSide), lArbres = lot(arbre(), 4, arbreF, 130)
  poser(terrain(r0.palier === 'performance' ? 2 : 1.5), matiere(solV, solF), matiere(solV, ombreF, { colorWrite: false, side: DoubleSide }))
  // l'eau et la table reçoivent l'ombre sans en porter
  const muets = [poser(nappe(DEMI.x - .06, DEMI.z - .06, 0, -5), matiere(solV, eauF)), poser(nappe(2200, 2200, -7, null), matiere(solV, tableF))]
  const MAXR = 1400, rg = new BufferGeometry(), rp = new BufferAttribute(new Float32Array(MAXR * 6), 3), rs = new BufferAttribute(new Float32Array(MAXR * 2), 1), ri: number[] = []
  for (let i = 0; i < MAXR - 1; i++) ri.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3)
  rg.setAttribute('position', rp); rg.setAttribute('s', rs); rg.setIndex(ri); const ruban = poser(rg, matiere(rubanV, rubanF, { side: DoubleSide })); ruban.visible = false

  const foret: { x: number; z: number; e: number; g: number }[] = []
  for (let i = 0; i < 900 && foret.length < 125; i++) {
    const x = (hasard(i, 1, 5) * 2 - 1) * (DEMI.x - 5), z = (hasard(i, 2, 5) * 2 - 1) * (DEMI.z - 5), d = rive(x, z), bosquet = hasard(Math.floor(x / 22), Math.floor(z / 22), 3)
    if (d < 13.5 || bosquet < .62 && !(d < 21 && hasard(i, 3) < .3) || foret.some(a => Math.hypot(a.x - x, a.z - z) < 3.6)) continue
    foret.push({ x, z, e: .75 + .6 * hasard(i, 4), g: hasard(i, 6) })
  }

  /* le temps du chantier : T[k] dit quand le front du mur passe à 2k mètres */
  const instant = (s: number) => { const x = s / 2, i = Math.floor(x); return T.length ? i >= T.length - 1 ? T[T.length - 1] : melanger(T[i], T[i + 1], x - i) : 1e9 }
  const naissance = (s: number, rang: number, g: number) => reg.fixe ? -1e3 : s >= APRES ? tFin + (s - APRES) / 100 + rang * DELAI + g * .04 : instant(Math.max(0, s) + (chemin?.depart ?? 0)) + Math.max(0, rang) * DELAI + g * .05
  const etendre = (jusqua: number, vitesse: number) => { while (T.length * 2 < jusqua + 4) T.push(Math.max(t, T.length ? T[T.length - 1] + 2 / vitesse : t)) }
  const bati = () => { let a = 0, b = T.length; while (a < b) { const m = (a + b) >> 1; if (T[m] <= t - CHUTE) a = m + 1; else b = m } return a * 2 }
  const finChantier = () => mode === 'fini' ? Math.max(tFin + 3.2, T[T.length - 1] + 2) : 1e9

  function planter() {
    const c = ville?.contour ?? [], ferme = chemin?.ferme && mode === 'fini', l: Lot = [], pts = chemin && mode !== 'vide' ? Array.from({ length: Math.ceil(chemin.n / 3) }, (_, i) => ({ x: chemin!.x[i * 3], z: chemin!.z[i * 3] })) : []
    for (const a of foret) {
      if (pts.some(p => Math.hypot(p.x - a.x, p.z - a.z) < 8)) continue
      if (ferme && dedans(c, a.x, a.z) && (ville!.maisons.some(m => Math.hypot(m.x - a.x, m.z - a.z) < 6.5) || ville!.rues.some(r => Math.abs((a.x - r.x) * Math.sin(r.a) + (a.z - r.z) * Math.cos(r.a)) < 5) || ville!.place && Math.hypot(ville!.place.x - a.x, ville!.place.z - a.z) < 12)) continue
      const e = 4.6 * a.e; l.push(a.x, sol(a.x, a.z) - .3, a.z, a.g * 6.3, e * 1.05, e * 1.15, e, 0, -1e4, 0, 0, 9, a.g, 0, 6, a.g)
    }
    lArbres.remplir(l)
  }
  function planifier() {
    if (!chemin || !decoupe) return
    const p = ajuster(chemin, decoupe, { front, fini: mode === 'fini', pierre: reg.pierre, hauteur: reg.hauteur, avant }, BUDGET[reg.palier][2], echelle)
    lots = p.lots; echelle = p.echelle; h = p.h; rangs = p.rangs; cap = p.cap; u.uH.value = h
    lots.pierres.forEach((l, k) => lPierres[k].remplir(l, naissance))
    if (ville) for (const k of ['blocs', 'octos', 'murs', 'toits'] as const) lots[k] = [...lots[k], ...ville.lots[k]]
    lBlocs.remplir(lots.blocs, naissance); lOctos.remplir(lots.octos, naissance); lMurs.remplir(lots.murs, naissance); lToits.remplir(lots.toits, naissance)
    planter(); stable = false; dernierCompte = -1; ombreAJour = -1
  }
  function rubaner(c: Chemin | null) {
    ruban.visible = !!c && !reg.fixe; if (!c) return
    const n = Math.min(MAXR, c.n)
    for (let i = 0; i < n; i++) { const q = au(c, i * c.pas); for (const k of [0, 1]) { const x = q.x - q.tz * (k - .5) * .9, z = q.z + q.tx * (k - .5) * .9; rp.setXYZ(i * 2 + k, x, Math.max(0, sol(x, z)) + .35, z); rs.setX(i * 2 + k, i * c.pas + c.depart) } }
    rp.needsUpdate = rs.needsUpdate = true; rg.setDrawRange(0, (n - 1) * 6)
  }
  function peindre() {
    const k = 4, X = (x: number) => (x + DEMI.x) * k, Z = (z: number) => (z + DEMI.z) * k
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#000'; cx.fillRect(0, 0, papier.width, papier.height); cx.globalCompositeOperation = 'lighter'; cx.lineCap = cx.lineJoin = 'round'
    const v = (x: number) => Math.round(borner(x) * 255), boite = (b: { x: number; z: number; a: number; l: number; p: number }, plus: number, c: string) => { cx.setTransform(Math.cos(b.a), -Math.sin(b.a), Math.sin(b.a), Math.cos(b.a), X(b.x), Z(b.z)); cx.fillStyle = c; cx.beginPath(); cx.roundRect?.((-b.l / 2 - plus) * k, (-b.p / 2 - plus) * k, (b.l + 2 * plus) * k, (b.p + 2 * plus) * k, Math.max(0, plus * k)); cx.fill() }
    const lueur = (x: number, z: number, r: number, f: number) => { cx.setTransform(1, 0, 0, 1, X(x), Z(z)); const g = cx.createRadialGradient(0, 0, 0, 0, 0, r * k); for (const q of [0, .25, .5, .75, 1]) g.addColorStop(q, `rgb(0,0,${v(f * (1 - q) ** 2)})`); cx.fillStyle = g; cx.fillRect(-r * k, -r * k, 2 * r * k, 2 * r * k) }
    const rasee = 1 - u.uRase.value, c = chemin, a = mode === 'fini' ? reg.fixe ? 1 : lisser(tFin - .1, tFin + 1, t) * rasee : 0
    for (const f of foret) for (const r of [1, 1.8, 2.8]) { cx.setTransform(1, 0, 0, 1, X(f.x), Z(f.z)); cx.fillStyle = `rgb(${v(.09)},0,0)`; cx.beginPath(); cx.arc(0, 0, r * k * f.e, 0, 7); cx.fill() }
    if (c && a > 0 && decoupe?.porte != null) {
      const p = au(c, decoupe.porte)
      for (const s of c.ferme ? [ville && dedans(ville.contour, p.x - p.tz * 6, p.z + p.tx * 6) ? -1 : 1] : [-1, 1]) {
        // le chemin quitte la porte, puis longe la rive au lieu d'entrer dans l'eau
        let x = p.x, z = p.z, cap = Math.atan2(p.tx * s, -p.tz * s)
        for (let i = 0; i < 95; i++) { for (let k = 0; k < 24 && rive(x + Math.cos(cap) * 5, z + Math.sin(cap) * 5) < 15.5; k++) cap += .13; x += Math.cos(cap) * .8; z += Math.sin(cap) * .8; cx.setTransform(1, 0, 0, 1, X(x), Z(z)); cx.fillStyle = `rgb(0,${v(.17 * a * (1 - i / 95))},0)`; cx.beginPath(); cx.arc(0, 0, 2.2 * k, 0, 7); cx.fill() }
      }
      for (const s of [-1, 1]) lueur(p.x - p.tz * s * 5, p.z + p.tx * s * 5, 15, .9 * a)
    }
    if (ville && a > 0 && c?.ferme) {
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.beginPath(); ville.contour.forEach((p, i) => i ? cx.lineTo(X(p.x), Z(p.z)) : cx.moveTo(X(p.x), Z(p.z))); cx.fillStyle = `rgb(0,${v(.3 * a)},0)`; cx.fill()
      for (const r of ville.rues) for (const e of [-.5, 0]) boite(r, e, `rgb(0,${v(.3 * a)},0)`)
      if (ville.place) { const { x, z, r } = ville.place; cx.setTransform(1, 0, 0, 1, X(x), Z(z)); cx.rotate(-.3 + Math.PI / 8); for (const [q, f] of [[r, .5], [3.4, .3]]) { cx.beginPath(); for (let i = 0; i < 8; i++) cx.lineTo(Math.cos(i * Math.PI / 4) * q * k, Math.sin(i * Math.PI / 4) * q * k); cx.closePath(); cx.fillStyle = `rgb(${q < 4 ? v(.5 * a) : 0},${v(f * a)},0)`; cx.fill() } lueur(x, z, 17, .75 * a) }
      ville.maisons.forEach((m, i) => { for (const e of [.2, .9, 1.8]) boite(m, e, `rgb(${v(.16 * a)},0,0)`); if (i % 2) lueur(m.x, m.z, 8.5, .42 * a) })
    }
    if (c && mode !== 'vide') {
      const s1 = Math.min(c.L, (reg.fixe ? 1e9 : bati()) - c.depart), n = Math.min(c.n, Math.floor(s1 / c.pas)), f = .15 * rasee; cx.setTransform(1, 0, 0, 1, 0, 0)
      if (n > 2) for (const w of [4, 5.4, 7.5, 10.5, 15]) { cx.beginPath(); for (let i = 0; i < n; i += 2) cx.lineTo(X(c.x[i]), Z(c.z[i])); if (c.ferme && n >= c.n - 1) cx.closePath(); cx.strokeStyle = `rgb(${v(f)},0,0)`; cx.lineWidth = w * k; cx.lineCap = 'butt'; cx.stroke() }
      for (const s of decoupe?.tours ?? []) if (s < s1) { const p = au(c, s); cx.setTransform(1, 0, 0, 1, X(p.x), Z(p.z)); for (const r of [5.6, 6.8, 9]) { cx.beginPath(); cx.arc(0, 0, r * k, 0, 7); cx.fillStyle = `rgb(${v(f * .8)},0,0)`; cx.fill() } }
    }
    peint.needsUpdate = true
  }
  function eclairage() {
    const e = etat.heure, k = borner(Math.cos((e - 13) / 7.7 * Math.PI / 2)), el = Math.max(9, 60 * k ** 1.45) * Math.PI / 180, az = (e - 13) / 8 * 1.85, D = u.uDir.value.set(-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)) as Vector3
    const nuit = Math.max(lisser(17.9, 20.4, e), lisser(7.4, 6, e) * .75), rasant = 1 - lisser(8, 38, el * 57.3), force = 1 - .93 * Math.max(lisser(19.2, 20.7, e), lisser(6.6, 5.4, e) * .6), sol1 = new Color('#fff0d6').lerp(new Color('#ff9d55'), rasant).lerp(new Color('#8fb0ff'), lisser(20, 20.9, e))
    ;(u.uSoleil.value as Color).copy(sol1).multiplyScalar(2.9 * force)
    ;(u.uCiel.value as Color).set('#b7d3e6').lerp(new Color('#6f86bd'), nuit).multiplyScalar(melanger(1.05, .66, nuit))
    ;(u.uRebond.value as Color).set('#e8d9b8').lerp(new Color('#5b6a94'), nuit).multiplyScalar(melanger(.26, .12, nuit))
    ;(u.uContre.value as Color).set('#a9cfe0').lerp(new Color('#7f8fd0'), nuit).multiplyScalar(melanger(.3, .34, nuit))
    u.uNuit.value = nuit; u.uExpo.value = melanger(.435, .9, nuit)
    // la carte d'ombre serre le plateau vu du soleil
    soleil.up.set(0, 0, -1); soleil.position.copy(D).multiplyScalar(400); soleil.lookAt(0, 0, 0); soleil.updateMatrixWorld()
    const m = soleil.matrixWorldInverse, b = { x: 0, y: 0, a: 1e9, z: -1e9 }
    for (const x of [-DEMI.x, DEMI.x]) for (const y of [-7, 24]) for (const z of [-DEMI.z, DEMI.z]) { const p = new Vector3(x, y, z).applyMatrix4(m); b.x = Math.max(b.x, Math.abs(p.x)); b.y = Math.max(b.y, Math.abs(p.y)); b.a = Math.min(b.a, -p.z); b.z = Math.max(b.z, -p.z) }
    soleil.left = -b.x; soleil.right = b.x; soleil.top = b.y; soleil.bottom = -b.y; soleil.near = b.a - 5; soleil.far = b.z + 5; soleil.updateProjectionMatrix()
    ;(u.uVersSoleil.value as Matrix4).set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(soleil.projectionMatrix).multiply(soleil.matrixWorldInverse)
  }
  const ombrer = () => { muets.forEach(m => { m.visible = false }); const r = ruban.visible; ruban.visible = false; for (const m of porteurs) m.material = paires.get(m)![1]; rendu.setRenderTarget(cible); rendu.render(scene, soleil); rendu.setRenderTarget(null); for (const m of porteurs) m.material = paires.get(m)![0]; for (const m of muets) m.visible = true; ruban.visible = r }

  function cadrer(v: Vue) {
    const haut = v.h > v.l, bas = Math.max(0, 800 - v.h) /* écran bas : la carte se retire au-dessus du titre */, libre = v.l - v.panneau, ech = haut ? Math.max(v.l / 168, v.h / 330) : Math.min(libre / 186, v.panneau ? (v.h - 285 - bas * .4) / 117 : v.h / 121), fov = camera.fov * Math.PI / 180, dist = v.h / (2 * Math.tan(fov / 2) * ech), az = (haut ? -.95 : -.42) + v.tour + v.dx * .045, pl = (haut ? .84 : .74) + v.dy * .03, c = haut ? [6, 0] : [-2, -2]
    camera.aspect = v.l / v.h; camera.setViewOffset(v.l, v.h, v.panneau / 2, haut ? v.h * -.035 : v.panneau ? 34 + bas * .25 : v.h * .025, v.l, v.h); camera.near = dist - 330; camera.far = dist + 700
    camera.position.set(c[0] + Math.sin(az) * Math.cos(pl) * dist, 2 + Math.sin(pl) * dist, c[1] + Math.cos(az) * Math.cos(pl) * dist); camera.lookAt(c[0], 2, c[1]); camera.updateProjectionMatrix(); camera.updateMatrixWorld()
  }
  function conclure() {
    mode = 'fini'; fin = false; avant = 0; chemin = tracer(brut, true); decoupe = decouper(chemin, true); ville = peupler(chemin, decoupe.porte); front = 1e9
    const L = chemin.L + chemin.depart; etendre(L + 70, Math.max(110, (L - bati()) / 1.35)); tFin = Math.max(instant(L), t) + (reg.fixe ? 0 : .35); u.uRg.value.set(1, 1, 1); planifier(); u.uRg.value.set(rangs, rangs, 1); rubaner(chemin)
  }
  function repartir(duree: number) { fin = false; if (mode !== 'vide' && !reg.fixe) { rase = t; dureeRase = duree } else vider(); ruban.visible = false }
  function vider() { rase = -1; u.uRase.value = 0; mode = 'vide'; chemin = null; decoupe = null; ville = null; lots = lotsVides(); T = []; tFin = 1e9; front = 0; avant = 0; toursVues = 0; echelle = BUDGET[reg.palier][3]; for (const l of [...lPierres, lBlocs, lOctos, lMurs, lToits]) l.remplir([]); planter(); stable = false; ombreAJour = -1; dernierCompte = -1 }

  let enTrait = false
  const api = {
    /** le trait du visiteur ; rien n'est touché avant 8 m */
    commencer: (p: P) => { brut = [p]; enTrait = false },
    ajouter(p: P) {
      const d = brut[brut.length - 1]; if (!d || Math.hypot(p.x - d.x, p.z - d.z) < .9 || brut.length > 2500) return
      const l = brut.reduce((s, q, i) => i ? s + Math.hypot(q.x - brut[i - 1].x, q.z - brut[i - 1].z) : 0, 0); if (l > 900) return
      brut.push(p); if (!enTrait && l > 8) { const b = brut; enTrait = true; repartir(.35); brut = b }
      if (enTrait) rubaner(tracer(brut, false)); if (enTrait && ruban.visible) u.uFront.value = mode === 'trait' ? front : 0
    },
    finir() { if (enTrait) fin = true; const f = enTrait; enTrait = false; return f },
    annuler() { if (enTrait) fin = true; enTrait = false },
    exemple(e: P[]) { repartir(.45); enTrait = false; brut = e; fin = true },
    raser() { enTrait = false; brut = []; repartir(.9) },
    regler(n: Reglages) {
      const v = reg; reg = n
      if (n.palier !== v.palier) { cible.dispose(); cible.depthTexture?.dispose(); cible = carte(); u.uOmbre.value = cible.depthTexture; u.uPrises.value = BUDGET[n.palier][0]; echelle = BUDGET[n.palier][3] }
      if (n.pierre !== v.pierre) { u.uPal.value = PALETTES[n.pierre].map(lin); echelle = BUDGET[n.palier][3]; if (mode === 'fini' && chemin) { T = []; etendre(chemin.L + chemin.depart + 70, chemin.L / .5); tFin = Math.min(tFin, t - 1) } }
      if (n.fixe !== v.fixe && mode === 'fini') tFin = t - 5
      if (mode !== 'vide' && (n.palier !== v.palier || n.pierre !== v.pierre || n.fixe !== v.fixe || n.hauteur !== v.hauteur)) {
        const q = u.uRg.value as Vector3, ici = melanger(q.x, q.y, q.z) * h, monte = n.hauteur !== v.hauteur && !n.fixe && mode === 'fini'
        avant = monte ? ici : 0; planifier(); q.set(monte ? ici / h : rangs, rangs, monte ? 0 : 1)
      }
      stable = false; ombreAJour = -1
    },
    /** avance le chantier ; rend vrai si l'image a changé */
    pas(dt: number) {
      t += dt; const q = u.uRg.value as Vector3; let bouge = false
      if (reg.fixe) { etat.usure = reg.usure; etat.heure = reg.heure; q.z = 1; if (rase >= 0) vider(); bouge = true }
      for (const [k, v] of [['usure', 5], ['heure', 5]] as const) { const d = reg[k] - etat[k]; if (d) { etat[k] = Math.abs(d) < .002 ? reg[k] : etat[k] + d * (1 - Math.exp(-v * dt)); bouge = true; dernierCompte = -1 } }
      if (rase >= 0) { u.uRase.value = borner((t - rase) / dureeRase); bouge = true; if (u.uRase.value >= 1) vider() }
      else if (fin && brut.length > 1) { conclure(); bouge = true }
      else if (enTrait && t - dernierPlan > .1) {
        dernierPlan = t; const c = tracer(brut, false)
        if (c.L > 20 && c.L - 13 > front + 1.5) { mode = 'trait'; chemin = c; front = c.L - 13; decoupe = decouper(c, false); etendre(front, 120); planifier(); q.set(rangs, rangs, 1) }
      }
      if (q.z < 1) { q.z = Math.min(1, q.z + dt * 1.7); bouge = true; if (q.z === 1 && cap > Math.ceil(rangs)) { avant = 0; planifier() } }
      const chantier = mode !== 'vide' && t < finChantier() && !reg.fixe; u.uT.value = t; u.uUsure.value = etat.usure; u.uTemps.value = reg.fixe ? 3 : t
      if (chantier && rase < 0) u.uFront.value = mode === 'fini' && t > instant(1e6) ? 1e9 : bati()
      if (chantier || bouge || !stable) { if (dernierePeinture < 0 || t - dernierePeinture > .14 || reg.fixe || !chantier) { peindre(); dernierePeinture = t } if (!chantier && !bouge) stable = true; ombreAJour = -1 }
      if (t - dernierCompte > .12 || dernierCompte < 0) {
        const posee = (s: number, rang: number) => naissance(s, rang, 0) + CHUTE < t, n = mode === 'vide' || rase >= 0 ? 0 : compter(lots, rangs, etat.usure, posee), L = n && chemin ? reg.fixe ? chemin.L : Math.min(chemin.L, Math.max(0, bati() - chemin.depart)) : 0, tours = decoupe && n ? decoupe.tours.filter(s => s <= L + 1).length : 0, d = `${Math.round(L)} ${n} ${tours}`
        dernierCompte = chantier ? t : 1e9; if (d !== dit) { dit = d; dire(L, n, tours) }
      }
      return bouge || chantier || !stable
    },
    dessiner(v: Vue, def: number) {
      const l = Math.round(v.l * def), H = Math.round(v.h * def); if (toile.width !== l || toile.height !== H) rendu.setSize(l, H, false)
      if (ombreAJour < 0) { const cadence = mode === 'fini' && !stable && !reg.fixe ? reg.palier === 'cinema' ? 2 : 3 : 1; if (image++ % cadence === 0) { eclairage(); ombrer(); if (stable || reg.fixe) ombreAJour = 1 } }
      cadrer(v); rendu.render(scene, camera)
    },
    /** où le pointeur touche le terrain */
    viser(v: Vue, x: number, y: number): P | null {
      cadrer(v); const o = camera.position, d = new Vector3(x / v.l * 2 - 1, 1 - y / v.h * 2, .5).unproject(camera).sub(o).normalize(); let k = (2 - o.y) / d.y
      for (let i = 0; i < 6; i++) k = (Math.max(0, sol(o.x + d.x * k, o.z + d.z * k)) - o.y) / d.y
      return { x: borner(o.x + d.x * k, 8 - DEMI.x, DEMI.x - 8), z: borner(o.z + d.z * k, 8 - DEMI.z, DEMI.z - 8) }
    },
    async image(v: Vue, def: number) {
      const l = Math.max(2400, Math.round(v.l * def)), k = Math.min(l, rendu.capabilities.maxTextureSize) / v.l; api.dessiner({ ...v, panneau: 0, dx: 0, dy: 0 }, k)
      const b = new Promise<Blob | null>(f => toile.toBlob(f, 'image/png')); api.dessiner(v, def); return b
    },
    detruire() { jeter.forEach(x => x.dispose()); cible.dispose(); cible.depthTexture?.dispose(); peint.dispose(); rendu.dispose() },
  }
  scene.updateMatrixWorld(true); u.uPrises.value = BUDGET[r0.palier][0]; vider(); eclairage()
  return api
}
