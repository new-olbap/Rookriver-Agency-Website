/** Les deux cadrages de table.py : position, point visé, focale (capteur de 36 mm sur le grand côté), largeur / hauteur. */
export const CADRES = {
  l: { p: [0, -1.72, 1.12], c: [0, .15, .135], f: 40, r: 1.6 },
  h: { p: [0, -1.75, 1.55], c: [0, .05, .1], f: 42, r: .6 },
} as const
export type Nom = keyof typeof CADRES
const PIED = .08 // la bougie, au centre du cadran

function repere(n: Nom) {
  const { p, c, f, r } = CADRES[n], y = c[1] - p[1], z = c[2] - p[2], l = Math.hypot(y, z), g = f / 36
  return { p, d: [y / l, z / l], gx: r >= 1 ? g : g / r, gy: r >= 1 ? g * r : g }
}
/** point de la pièce (mètres) -> image, de 0 à 1 depuis le coin haut gauche */
export function projeter(n: Nom, x: number, y: number, z = 0): [number, number] {
  const { p, d, gx, gy } = repere(n), dy = y - p[1], dz = z - p[2], loin = dy * d[0] + dz * d[1]
  return [.5 + x / loin * gx, .5 - (dz * d[0] - dy * d[1]) / loin * gy]
}
/** point de l'image -> heure que montrerait l'ombre de la bougie si elle passait par là ; 15 degrés par heure, 13 h devant */
export function heureSous(n: Nom, u: number, v: number) {
  const { p, d, gx, gy } = repere(n), a = (u - .5) / gx, b = (.5 - v) / gy, ry = d[0] - b * d[1], rz = d[1] + b * d[0]
  if (rz > -.05) return null // au-dessus de l'horizon
  const t = -p[2] / rz, x = a * t, y = p[1] + ry * t - PIED, h = 13 + Math.atan2(-x, -y) * 12 / Math.PI
  return Math.hypot(x, y) < .05 ? null : h < 4 ? h + 24 : h
}

type V3 = [number, number, number]
/** À chaque heure, la couleur des quatre lumières et du ciel (valeurs linéaires). Entre deux lignes, on mélange. */
const JOURNEE: [h: number, soleil: V3, est: V3, ouest: V3, haut: V3, bas: V3, pose: number][] = [
  [4, [0, 0, 0], [.014, .02, .046], [.014, .02, .046], [.004, .007, .026], [.012, .02, .06], 2.5],
  [5.3, [0, 0, 0], [.06, .08, .18], [.04, .06, .15], [.02, .04, .15], [.16, .13, .24], 2.3],
  [6.3, [0, 0, 0], [.26, .2, .27], [.1, .14, .29], [.1, .18, .42], [.95, .44, .32], 1.75],
  [6.7, [5.4, 2.1, .95], [.3, .24, .28], [.12, .17, .32], [.16, .26, .5], [1.25, .6, .38], 1.55],
  [7.5, [4.6, 2.5, 1.35], [.36, .31, .33], [.16, .24, .4], [.3, .46, .72], [1.3, .84, .6], 1.25],
  [9.5, [3.4, 2.65, 1.9], [.3, .34, .4], [.22, .29, .42], [.4, .62, .9], [1.15, 1.05, .95], 1.08],
  [13, [2.9, 2.6, 2.2], [.3, .35, .43], [.3, .35, .43], [.42, .7, 1.05], [1.05, 1.12, 1.15], 1],
  [16.5, [3.3, 2.5, 1.7], [.23, .3, .42], [.32, .34, .37], [.42, .62, .88], [1.25, 1.05, .84], 1.08],
  [18.4, [4.6, 2.1, .95], [.14, .19, .34], [.36, .26, .26], [.32, .36, .6], [1.5, .72, .42], 1.35],
  [19.4, [4.6, 1.5, .55], [.08, .11, .24], [.26, .15, .19], [.15, .17, .4], [1.2, .4, .3], 1.6],
  [19.75, [0, 0, 0], [.06, .085, .2], [.18, .11, .17], [.09, .11, .32], [.75, .25, .28], 1.75],
  [20.7, [0, 0, 0], [.03, .042, .11], [.04, .042, .11], [.02, .035, .14], [.12, .075, .2], 2],
  [22, [0, 0, 0], [.017, .024, .06], [.017, .024, .06], [.005, .009, .04], [.02, .024, .085], 2.1],
  [28, [0, 0, 0], [.014, .02, .046], [.014, .02, .046], [.004, .007, .026], [.012, .02, .06], 2.5],
]
export function lumieres(h: number) {
  const i = Math.max(1, JOURNEE.findIndex(k => k[0] >= h)), a = JOURNEE[i - 1], b = JOURNEE[i], t = (h - a[0]) / (b[0] - a[0])
  const m = (k: 1 | 2 | 3 | 4 | 5) => a[k].map((x, j) => x + (b[k][j] - x) * t)
  return { soleil: m(1), est: m(2), ouest: m(3), haut: m(4), bas: m(5), pose: a[6] + (b[6] - a[6]) * t }
}

/** Le soleil est rendu toutes les vingt minutes, de 6 h 20 à 19 h 40. */
export const SOLEILS = Array.from({ length: 41 }, (_, i) => 380 + i * 20)
/** ordre de chargement : d'abord la journée à grands traits, puis les intervalles */
export const ORDRE = [8, 4, 2, 1].flatMap((pas, k) => SOLEILS.map((_, i) => i).filter(i => i % pas === 0 && (!k || i % (pas * 2))))
