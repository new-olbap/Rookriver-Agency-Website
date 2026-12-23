import { hasard } from '../../lib/hasard.ts'
import { borner } from '../../lib/mouvement.ts'

/** Le quartier vu du ciel. Une unité vaut l'épaisseur d'une margelle, le sol est à z = 0, les couronnes à z = H. */
export type Pt = [number, number]
export type Vue = { x: number; y: number; a: number; r: number; px: number; py: number; m: number }
export const FOCALE = 2, H = 7
/** mesures de assets-src/margelles.py : jupe de la couronne, demi-largeur de l'image */
export const JUPE = 1.6, IMAGE = 1.74
const BASE = 1.5, O = Math.PI / 4

/** Emplacements : les deux outils réels, les sept concepts, la place libre. Un plan pour l'écran large, un pour le téléphone.
 *  `cotes` : de quel côté de la tour le texte se pose (g ou d), là où ne passent ni le fleuve ni une autre tour. `libre` : zone du titre, sans arbres. */
export type Plan = { places: Pt[]; fleuve: Pt[]; libre: [number, number, number, number]; cotes: string }
export const PLANS: Record<'large' | 'haut', Plan> = {
  large: { cotes: 'gddgdgdggd', libre: [-23, -13, 5, -.2], places: [[9.4, -7.4], [17.4, -6.6], [14.4, 1.2], [18.6, 8.2], [9.4, 8.2], [4.2, .6], [.4, 9.2], [-6.2, 2.8], [-11.6, 8.6], [-16.8, 3.6]],
    fleuve: [[14.4, -40], [13.8, -20], [13.4, -9], [11.4, -3.4], [9.6, 1.2], [6.4, 4.4], [.6, 5], [-4.6, 6.4], [-7.2, 10], [-8.4, 15], [-14, 24], [-20, 40]] },
  haut: { cotes: 'gggggggggg', libre: [-14, -30, 14, -5.4], places: [[-7.4, -3], [.2, -2.6], [7.8, -3.2], [4.6, 5], [-4.2, 5.2], [-7.8, 12.8], [0, 12.6], [7.8, 12.4], [4.4, 17.6], [-5.3, 18]],
    fleuve: [[60, 3], [30, 1.8], [12, .8], [4, 1.2], [-4, 1], [-9.4, 1.9], [-10.8, 5.4], [-8.4, 8.7], [-2, 9], [5, 8.8], [12, 8.6], [30, 9.6], [60, 11]] },
}
const MURS = ['#b98a55', '#d6c440', '#54240a', '#b7bcc4', '#e7cfb6', '#c4c2bb', '#1b1c20', '#cbe4eb', '#2c2bd1']

export const poser = (v: Vue, X: number, Y: number, Z = 0) => {
  const s = FOCALE * v.m / (v.a - Z), c = Math.cos(v.r), n = Math.sin(v.r), dx = (X - v.x) * s, dy = (Y - v.y) * s
  return [v.px + dx * c - dy * n, v.py + dx * n + dy * c, s] as const
}

export const toile = (l: number, h = l) => { const c = document.createElement('canvas'); c.width = l; c.height = h; return [c, c.getContext('2d')!] as const }
/** Dallage qui se répète sans couture tous les 8 x 8. */
export function dallage() {
  const [c, g] = toile(1024), r = hasard(4); g.scale(128, 128); g.fillStyle = '#e0e8e4'; g.fillRect(0, 0, 8, 8)
  for (let y = 0; y < 8; y += .5) for (let x = r() * -.8, fin = x + 8; x < fin;) {
    const l = Math.min(fin - x, .55 + r() * .75), k = r(), t = fin - x - l < .4 ? fin - x : l
    for (const d of [0, 8]) {
      g.fillStyle = k < .5 ? `rgb(255 255 255 / ${k * .7})` : `rgb(10 48 38 / ${(k - .5) * .1})`; g.fillRect(x + d, y, t, .5)
      g.strokeStyle = 'rgb(24 58 49 / .15)'; g.lineWidth = .012; g.strokeRect(x + d, y, t, .5); g.strokeStyle = 'rgb(255 255 255 / .55)'; g.lineWidth = .01; g.beginPath(); g.moveTo(x + d + .02, y + .02); g.lineTo(x + d + t - .02, y + .02); g.stroke()
    }
    x += t
  }
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgb(30 74 62 / ${r() * .09})`; g.beginPath(); g.ellipse(r() * 8, r() * 8, r() * .03, r() * .02, r() * 3, 0, 7); g.fill() }
  return c
}
/** Un arbre vu de dessus : des touffes éclairées par la gauche. */
export function arbre(graine: number, [a, b, c]: string[]) {
  const [k, g] = toile(256), r = hasard(graine); g.translate(128, 128)
  for (const [n, R, coul, dx] of [[90, 104, a, 0], [110, 88, b, -8], [70, 62, c, -18]] as const) { g.fillStyle = coul; for (let i = 0; i < n; i++) { const t = r() * 7, d = Math.sqrt(r()) * R, q = 8 + r() * 15; g.globalAlpha = .5 + r() * .5; g.beginPath(); g.ellipse(Math.cos(t) * d + dx, Math.sin(t) * d + dx * .8, q, q * (.6 + r() * .4), r() * 3, 0, 7); g.fill() } }
  return k
}
/** L'ombre d'un feuillage : pleine au centre, sans bord. */
export function ombre() { const [k, g] = toile(128), o = g.createRadialGradient(64, 64, 26, 64, 64, 64); o.addColorStop(0, 'rgb(14 44 37 / .3)'); o.addColorStop(1, 'rgb(14 44 37 / 0)'); g.fillStyle = o; g.fillRect(0, 0, 128, 128); return k }
/** L'ombre d'une tour, du pied au sommet. Calculée point par point : des traits empilés laissaient voir des anneaux de près. */
const BORD = 2.1, COTE = BORD * 2 + H * .36
function ombreTour() {
  const [k, g] = toile(128), I = g.createImageData(128, 128)
  for (let i = 0; i < 16384; i++) {
    const x = (i % 128 + .5) / 128 * COTE - BORD, y = (Math.floor(i / 128) + .5) / 128 * COTE - BORD, u = borner((x * .36 + y * .29) / (.36 ** 2 + .29 ** 2), 0, H)
    I.data.set([14, 44, 37, 61 * borner((BORD - Math.hypot(x - u * .36, y - u * .29)) / .85)], i * 4)
  }
  g.putImageData(I, 0, 0); return k
}
/** Courbe lissée qui passe par tous les points, avec sa normale et sa longueur cumulée. */
function courbe(P: Pt[]) {
  const S: { x: number; y: number; nx: number; ny: number; l: number }[] = []
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < 26; k++) {
    const t = k / 26, [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]], e = (j: 0 | 1) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)
    S.push({ x: e(0), y: e(1), nx: 0, ny: 0, l: 0 })
  }
  S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], L = Math.hypot(b.x - a.x, b.y - a.y); p.nx = -(b.y - a.y) / L; p.ny = (b.x - a.x) / L; if (i) p.l = S[i - 1].l + Math.hypot(p.x - a.x, p.y - a.y) })
  return S
}

export type Carte = ReturnType<typeof carte>
export function carte(plan: Plan) {
  const S = courbe(plan.fleuve), r = hasard(12), ligne = (d: number) => { const p = new Path2D(); S.forEach(q => p.lineTo(q.x + q.nx * d, q.y + q.ny * d)); return p }
  const arbres: { x: number; y: number; t: number; k: number; h: number }[] = []
  for (let i = 0; i < 1600 && arbres.length < 80; i++) {
    const q = S[Math.floor(r() * S.length)], d = (r() < .5 ? -1 : 1) * (2.5 + r() ** 2 * 6), x = q.x + q.nx * d, y = q.y + q.ny * d, t = .55 + r() * .5
    if (x > plan.libre[0] && y > plan.libre[1] && x < plan.libre[2] && y < plan.libre[3]) continue
    if (plan.places.some(([X, Y], i) => { const u = plan.cotes[i] === 'g' ? X - x : x - X; return u > 0 && u < 9.4 && Math.abs(y - Y) < 2.9 })) continue
    if (S.some(p => Math.hypot(p.x - x, p.y - y) < 1.9 + t * .5) || plan.places.some(p => Math.hypot(p[0] - x, p[1] - y) < 2.7) || arbres.some(p => Math.hypot(p.x - x, p.y - y) < (p.t + t) * .8)) continue
    arbres.push({ x, y, t, k: Math.floor(r() * 3), h: 1.4 + r() * 1.2 })
  }
  return { plan, S, lit: ligne(0), filets: [-1.15, -.8, -.42, -.1, .3, .66, 1.05].map(ligne), arbres, sol: dallage(), ombre: ombre(), ombreTour: ombreTour(), feuillages: [arbre(1, ['#1d4a3f', '#3a7a68', '#7fb5a3']), arbre(2, ['#28453a', '#4d7f66', '#a4c9a2']), arbre(3, ['#173c33', '#2f6656', '#69a592'])] }
}

const sommet = (X: number, Y: number, k: number, a = BASE): Pt => [X + Math.cos((k + .5) * O) * a / Math.cos(O / 2), Y + Math.sin((k + .5) * O) * a / Math.cos(O / 2)]
/** Tout ce qui est sous les couronnes : le sol, le fleuve, les arbres, les ombres et le corps des tours. `fantome` : hauteur de la tour à venir, tracée à la craie. */
export function peindre(g: CanvasRenderingContext2D, C: Carte, v: Vue, t: number, l: number, h: number, d: number, fantome: number) {
  const s = FOCALE * v.m / v.a, c = Math.cos(v.r) * s * d, n = Math.sin(v.r) * s * d, monde = [c, n, -n, c, v.px * d - v.x * c + v.y * n, v.py * d - v.x * n - v.y * c] as const
  g.setTransform(...monde)
  const p = g.createPattern(C.sol, 'repeat')!; p.setTransform(new DOMMatrix().scale(1 / 128)); g.fillStyle = p
  const R = Math.hypot(l, h) / s * .75; g.fillRect(v.x - R * 1.4, v.y - R * 1.4, R * 2.8, R * 2.8)
  // le fleuve : quai, ombre du quai, eau, courant
  g.lineJoin = g.lineCap = 'round'; for (const [w, k] of [[4.5, 'rgb(20 54 45 / .16)'], [4.1, '#b9c9c2'], [4.02, '#f3f7f5'], [3.44, '#7f978d'], [3.3, '#16423a']] as const) { g.lineWidth = w; g.strokeStyle = k; g.stroke(C.lit) }
  g.save(); g.translate(.13, .1); g.lineWidth = 2.96; g.strokeStyle = '#3d8471'; g.stroke(C.lit); g.translate(.06, .05); g.lineWidth = 2.1; g.strokeStyle = '#4b9680'; g.stroke(C.lit); g.restore()
  C.filets.forEach((f, i) => { g.lineWidth = .035 + (i % 3) * .016; g.strokeStyle = `rgb(228 246 238 / ${.3 + (i % 2) * .2})`; g.setLineDash([.9 + i % 3 * .7, 1.3 + i % 4 * .6, .3, 1.7]); g.lineDashOffset = -t * (.75 + (i % 3) * .22) - i * 2; g.stroke(f) }); g.setLineDash([])
  // trois péniches descendent le courant
  const L = C.S[C.S.length - 1].l
  for (let b = 0; b < 3; b++) {
    const e = (t * .42 + b * L / 3 + 9) % L, i = C.S.findIndex(q => q.l > e), q = C.S[Math.max(1, i)], u = C.S[Math.max(0, i - 1)], a = Math.atan2(q.y - u.y, q.x - u.x), f = (e - u.l) / Math.max(1e-6, q.l - u.l)
    g.save(); g.translate(u.x + (q.x - u.x) * f, u.y + (q.y - u.y) * f); g.rotate(a); g.fillStyle = 'rgb(8 36 30 / .4)'; g.beginPath(); g.ellipse(.1, .12, 1, .34, 0, 0, 7); g.fill()
    g.strokeStyle = 'rgb(236 250 243 / .5)'; g.lineWidth = .03; g.beginPath(); g.moveTo(-2.1, -.62); g.lineTo(.96, 0); g.lineTo(-2.1, .62); g.stroke()
    g.beginPath(); g.moveTo(-.9, -.27); g.lineTo(.5, -.27); g.quadraticCurveTo(.9, -.2, 1.04, 0); g.quadraticCurveTo(.9, .2, .5, .27); g.lineTo(-.9, .27); g.fillStyle = ['#0e2b26', '#7c3c20', '#1f6355'][b]; g.fill(); g.fillStyle = ['#dd8f67', '#e2eae6', '#e6c98e'][b]; g.fillRect(-.42, -.18, .82, .36); g.fillStyle = '#f4f8f6'; g.fillRect(-.82, -.17, .3, .34); g.restore()
  }
  // ombres au sol : le soleil est en haut à gauche
  const vide = C.plan.places.length - 1 // la dernière place est la place libre
  C.plan.places.forEach(([x, y], i) => { if (i < vide) g.drawImage(C.ombreTour, x - BORD, y - BORD, COTE, COTE) })
  for (const a of C.arbres) g.drawImage(C.ombre, a.x + a.h * .36 - a.t * 1.3, a.y + a.h * .29 - a.t * 1.3, a.t * 2.6, a.t * 2.6)
  g.setTransform(d, 0, 0, d, 0, 0)
  for (const a of C.arbres) { const [x, y, k] = poser(v, a.x, a.y, a.h), w = a.t * 1.2 * k; if (x > -w && x < l + w && y > -w && y < h + w) g.drawImage(C.feuillages[a.k], x - w, y - w, w * 2, w * 2) }
  // le corps des tours : seules les faces tournées vers nous, la plus lointaine d'abord
  C.plan.places.map((q, i) => [Math.hypot(q[0] - v.x, q[1] - v.y), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => {
    const [X, Y] = C.plan.places[i], libre = i === vide, haut = libre ? H * fantome : H - .45
    if (libre) {
      g.strokeStyle = '#7c3c20'; g.lineWidth = Math.max(1.4, s * .035); g.setLineDash([s * .16, s * .11]); const B = [0, 1, 2, 3, 4, 5, 6, 7].map(k => sommet(X, Y, k)), trace = (z: number, a = BASE) => { g.beginPath(); for (let k = 0; k < 8; k++) g.lineTo(...(poser(v, ...sommet(X, Y, k, a), z).slice(0, 2) as Pt)); g.closePath(); g.stroke() }
      trace(0); trace(0, 1.04); if (fantome > .01) { trace(haut); trace(haut, 1.04); g.beginPath(); for (const b of B) { g.moveTo(...(poser(v, ...b).slice(0, 2) as Pt)); g.lineTo(...(poser(v, ...b, haut).slice(0, 2) as Pt)) } g.stroke() } g.setLineDash([]); return
    }
    for (let k = 0; k < 8; k++) {
      const a = k * O, nx = Math.cos(a), ny = Math.sin(a); if ((v.x - X) * nx + (v.y - Y) * ny < BASE) continue
      const [p1, p2] = [sommet(X, Y, k - 1), sommet(X, Y, k)], q = (p: Pt, z: number) => poser(v, ...p, z), jour = Math.max(0, -nx * .78 - ny * .63), [b1, b2, h2, h1] = [q(p1, 0), q(p2, 0), q(p2, haut), q(p1, haut)]
      const face = () => { g.beginPath(); g.moveTo(b1[0], b1[1]); g.lineTo(b2[0], b2[1]); g.lineTo(h2[0], h2[1]); g.lineTo(h1[0], h1[1]); g.closePath(); g.fill() }
      g.fillStyle = MURS[i % MURS.length]; face(); const o = g.createLinearGradient((b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2, (h1[0] + h2[0]) / 2, (h1[1] + h2[1]) / 2), N = .56 - jour * .5; o.addColorStop(0, `rgb(6 26 21 / ${N + .22})`); o.addColorStop(.5, `rgb(6 26 21 / ${N * .7})`); o.addColorStop(1, `rgb(6 26 21 / ${N * .45})`); g.fillStyle = o; face()
      g.strokeStyle = 'rgb(4 20 16 / .26)'; g.lineWidth = Math.max(.6, s * .012); g.beginPath(); for (let z = .5; z < haut; z += .5) { const [m, w] = [q(p1, z), q(p2, z)]; g.moveTo(m[0], m[1]); g.lineTo(w[0], w[1]) } g.moveTo(b1[0], b1[1]); g.lineTo(h1[0], h1[1]); g.stroke()
      const entre = (u: number): Pt => [p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u]
      for (const z of [1.9, 4.1]) { const w = [q(entre(.4), z), q(entre(.6), z), q(entre(.6), z + .95), q(entre(.4), z + .95)]; g.fillStyle = (i + k + (z > 2 ? 1 : 0)) % 3 ? '#0a1f1b' : '#ffd9a0'; g.beginPath(); w.forEach(e => g.lineTo(e[0], e[1])); g.fill() }
    }
  })
}
