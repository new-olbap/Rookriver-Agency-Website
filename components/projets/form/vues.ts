/** Tout ce qui change d'un dessin à l'autre : la caméra, les deux lames, la matière, l'heure. Un seul geste interpole le tout.
 *  Unités du modèle : 1 = 1 m, x vers la rivière, y vers l'est, z = altitude. Aucune dépendance, pour rester testable avec node --test. */
export type Vue = {
  /** point visé */
  x: number; y: number; z: number
  /** d'où l'on regarde, en degrés ; el = 90 donne un plan */
  az: number; el: number
  /** largeur et hauteur à montrer (m), ouverture verticale (degrés) : à 0,6 degré, la perspective devient géométral */
  l: number; h: number; fov: number
  /** 1 : la place en trop part à droite (paysage) ou en bas (portrait) */
  ancre: number
  /** altitude de la lame horizontale, position de la lame verticale */
  haut: number; lame: number
  /** 0 trait, 1 matière */
  platre: number
  /** 1 : le terrain file à l'infini ; 0 : plateau de maquette */
  site: number
  trait: number
  /** enfoncement des lettres dans le sol (m) */
  lettres: number
  brume: number; expo: number; heure: number
}
export type Cle = { t: number; v: Vue }

const LOG = new Set<keyof Vue>(['l', 'h', 'fov']) // des échelles : on interpole leur logarithme
const marche = (i: number) => -.75 * i, OEIL = 1.64

/** cadrage à hauteur d'œil : on donne l'œil, le point visé en découle */
const oeil = (x: number, y: number, z: number, az: number, el: number, fov: number): Partial<Vue> => {
  const a = az * Math.PI / 180, e = el * Math.PI / 180, d = .5
  return { x: x - Math.sin(a) * Math.cos(e) * d, y: y + Math.cos(a) * Math.cos(e) * d, z: z - Math.sin(e) * d, az, el, fov, l: .01, h: 2 * d * Math.tan(fov * Math.PI / 360) }
}
/** chaque clé n'écrit que ce qui change depuis la précédente */
const enchainer = (...K: [number, Partial<Vue>][]): Cle[] => { let v = {} as Vue; return K.map(([t, d]) => ({ t, v: (v = { ...v, ...d }) })) }

/** longueur de la séquence, en hauteurs d'écran x 100, et arrêts de chaque dessin */
export const DUREE = 800
export const HALTES = [0, 235, 425, 640]
/** ce que montre la visite quand on la parcourt sans mouvement : la rue, les gradins, la rivière, le retour */
export const LIEUX = [545, 625, 708, 778]
export const etapeA = (t: number) => t < 125 ? 0 : t < 335 ? 1 : t < 480 ? 2 : 3

/** mouvement réduit : l'arrêt le plus proche, sans voyage entre les deux */
export const arretA = (t: number) => etapeA(t) < 3 ? HALTES[etapeA(t)] : LIEUX.reduce((a, b) => Math.abs(b - t) < Math.abs(a - t) ? b : a)

/** la promenade est la même pour tous ; seule l'ouverture change avec le format */
const visite = (f: number, plonge = 0): [number, Partial<Vue>][] => [
  [545, { ...oeil(-7.2, 7.4, 1.7, -97, 2 + plonge, f - 6), site: 1, brume: 1, expo: 1.15 }],
  [568, { ...oeil(.6, 5.7, 1.66, -93, 3 + plonge, f - 2), expo: 1.3 }],
  [598, { ...oeil(6.2, 5, OEIL, -92, 9 + plonge, f), expo: 1.4 }],
  [625, oeil(9.6, 7.35, marche(1) + OEIL, -94, 7 + plonge, f)],
  [655, oeil(17.4, 7.3, marche(3) + OEIL, -100, 4 + plonge, f)],
  [685, oeil(25.4, 7.4, marche(5) + OEIL, -104, 2 + plonge, f)],
  [708, { ...oeil(30.4, 4.6, marche(6) + OEIL, -93, 0 + plonge, f), expo: 1.3 }],
  [728, oeil(32.5, 3.7, marche(6) + OEIL, -90, 0 + plonge, f)],
  [778, { ...oeil(32.9, 3.9, marche(6) + OEIL, 91, -7 + plonge, f + 2), expo: 1.5 }],
  [DUREE, {}],
]

export const PAYSAGE = enchainer(
  [0, { x: 14.5, y: 1.1, z: 0, az: 0, el: 90, l: 60, h: 29.8, fov: .6, ancre: 1, haut: 1.2, lame: -70, platre: 0, site: 1, trait: 1, lettres: 0, brume: 0, expo: 1, heure: 8 }],
  [30, {}],
  [95, { x: 13, y: -1, z: -2, az: 24, el: 46, l: 66, h: 42, ancre: 0 }],
  [140, { x: 15, y: -2, z: -2.5, az: 10, el: 22, l: 62, h: 38, haut: 8, lame: -15 }],
  [190, { x: 17.4, y: 3.6, z: -3.2, az: 0, el: 0, l: 58, h: 34, lame: 3.6 }],
  [270, { y: 6, lame: 6, fov: 28, platre: .55 }],
  [335, { x: 17, y: 0, z: -2.5, az: 22, el: 24, l: 72, h: 46, fov: 20, haut: 30, lame: -16, platre: .9, site: .35, trait: .6, lettres: 1.9, heure: 9.5 }],
  [390, { x: 17, y: -1, az: 36, el: 33, l: 82, h: 52, fov: 18, platre: 1, site: 0, trait: .45, heure: 11 }],
  [460, { az: 48, el: 30, heure: 14.6 }],
  [505, { x: 3, y: 5, z: .8, az: -58, el: 17, l: .01, h: 13, fov: 36, trait: .5, site: .5 }],
  ...visite(56),
)

/** Portrait : le plan pivote (la rue en haut, la rivière en bas) et la coupe devient transversale. On descend avec le pouce, comme dans le bâtiment. */
export const PORTRAIT = enchainer(
  [0, { x: -4.6, y: 7, z: 0, az: 90, el: 90, l: 19, h: 34, fov: .6, ancre: 1, haut: 1.2, lame: 80, platre: 0, site: 1, trait: 1, lettres: 0, brume: 0, expo: 1, heure: 8 }],
  [20, {}],
  [75, { x: 14 }],
  [115, { x: 20, y: 6, z: -2, az: 68, el: 40, l: 25, h: 40, ancre: 0 }],
  [150, { x: 28, y: 7, z: -4, az: 82, el: 16, l: 21, h: 36, haut: 8, lame: 42 }],
  [190, { x: 30.6, z: -5.2, az: 90, el: 0, l: 17.4, h: 32, lame: 30.6 }],
  [270, { x: 21.2, lame: 21.2, fov: 34, platre: .55 }],
  [335, { x: 16, y: 3, z: -22, az: 70, el: 28, l: 34, h: 58, fov: 24, haut: 30, lame: 44, platre: .9, site: .35, trait: .6, lettres: 1.9, heure: 9.5 }],
  [390, { x: 13, y: 5, z: -26, az: 58, el: 37, l: 42, h: 66, fov: 20, platre: 1, site: 0, trait: .45, heure: 11 }],
  [460, { az: 42, el: 32, heure: 14.6 }],
  [505, { x: 3, y: 5, z: .8, az: -58, el: 17, l: .01, h: 15, fov: 44, trait: .5, site: .5 }],
  ...visite(74, 9), // le texte occupe le bas : on regarde un peu plus vers le sol
)

/** Interpolation cubique monotone : vitesse continue d'une clé à l'autre, sans jamais dépasser une valeur. */
export function vueA(K: Cle[], t: number): Vue {
  const n = K.length - 1, i = Math.min(n - 1, Math.max(0, K.findLastIndex(k => t >= k.t)))
  const k = (j: number) => K[Math.min(n, Math.max(0, j))], pas = k(i + 1).t - k(i).t, u = Math.min(1, Math.max(0, (t - k(i).t) / pas)), r = {} as Vue
  for (const c of Object.keys(K[0].v) as (keyof Vue)[]) {
    const y = (j: number) => LOG.has(c) ? Math.log(k(j).v[c]) : k(j).v[c]
    const d = (j: number) => (y(j + 1) - y(j)) / (k(j + 1).t - k(j).t || 1)
    const m = (j: number) => { const p = d(j - 1), q = d(j); return p * q > 0 ? 2 * p * q / (p + q) : 0 }
    const x = (1 + 2 * u) * (1 - u) ** 2 * y(i) + u * (1 - u) ** 2 * m(i) * pas + u * u * (3 - 2 * u) * y(i + 1) + u * u * (u - 1) * m(i + 1) * pas
    r[c] = LOG.has(c) ? Math.exp(x) : x
  }
  return r
}

/** Direction du soleil à l'équinoxe, à 47° nord, en heure solaire : [vers la rivière (sud), vers l'est, vers le haut]. */
export function soleil(heure: number): [number, number, number] {
  const a = (heure - 12) * Math.PI / 12, lat = 47 * Math.PI / 180
  return [Math.sin(lat) * Math.cos(a), -Math.sin(a), Math.cos(lat) * Math.cos(a)]
}
