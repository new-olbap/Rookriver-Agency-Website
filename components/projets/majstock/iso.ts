// Même caméra que assets-src/projets/majstock/depot.py : orthographique, tournée de 20°, plongée de 28°.
// Une projection sans fuite est affine : une image rendue par Blender et une étiquette en HTML s'emboîtent partout avec la même matrice.
export const CA = .93969, SA = .34202, SE = .46947, CE = .88295
export type V3 = [x: number, y: number, z: number]
const n = (v: number) => +v.toFixed(4)
/** point du dépôt vers l'écran, en unités (1em = 1 unité) */
export const ecran = ([x, y, z]: V3) => [n(x * CA - y * SA), n(-(x * SA * SE + y * CA * SE + z * CE))]
export const poser = (p: V3) => { const [a, b] = ecran(p); return `translate(${a}em,${b}em)` }
/** écrire sur une face avant, écrire au sol */
export const FACE = `matrix(${CA},${n(-SA * SE)},0,${CE},0,0)`, SOL = `matrix(${CA},${n(-SA * SE)},${SA},${n(CA * SE)},0,0)`

/** cadres de rendu : gauche, droite, bas, haut autour de l'origine de l'objet */
export const CADRES = {
  'carton-bas': [-.34, 1.24, -.14, 1.14], carton: [-.34, 1.24, -.14, 1.14], 'carton-haut': [-.34, 1.24, -.14, 1.3],
  tapis: [-1.5 * CA, 1.5 * CA, -.95, 1.15], rouleaux: [-1.5 * CA, 1.5 * CA, -.95, 1.15],
  'portique-fond': [-.95, 1.75, -.75, 2.6], portique: [-.95, 1.75, -.75, 2.6],
  travee: [-.5, 3.1, -.3, 2.75], 'travee-devant': [-.5, 3.1, -.3, 2.75], palette: [-.5, 2.5, -.2, .95],
  ouvert: [-1.1, 2.3, -.35, 2.3], 'ouvert-devant': [-1.1, 2.3, -.35, 2.3],
} as const
export type Objet = keyof typeof CADRES
/** les trois gabarits de carton : image et hauteur ; largeur .96, profondeur .7 */
export const GABARITS = [['carton', .68], ['carton-haut', .86], ['carton-bas', .52]] as const
export const gabarit = (i: number) => GABARITS[i % 3]
