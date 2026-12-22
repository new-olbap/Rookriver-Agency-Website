/** Le monde de VELOCITY : une vitesse (0 à 1), une heure, et tout le reste en découle. Sans three.js : partagé avec la vignette. */
import { borner, melanger } from '@/lib/mouvement'

/** valeurs fictives du concept */
export const VMAX = 500
/** la laque se lit sur la carrosserie : 0 km/h au nez, 500 à la queue. Même loi que la graduation gravée (assets-src/projets/velocity/voiture.py) */
export const NEZ = 3.2, LONGUEUR = 7

/** État vivant, lu à chaque image par la page et par la 3D. Hors de React : il change soixante fois par seconde. */
export const piste = {
  v: 0, cible: 0, elan: 0,
  /** distance parcourue, en mètres */
  s: 0,
  /** tour de caméra voulu et courant, en radians */
  az: 0, azCible: 0,
  h: 7.25, hCible: 7.25,
  /** avancement du défilement dans la scène, 0 à 1 */
  p: 0,
  /** hauteur de l'horizon à l'écran (0 en haut, 1 en bas), focale en pixels et cap de la caméra : la 3D les écrit, le décor HTML les suit */
  horizon: .56, focale: 2200, cap: 0,
  /** la carrosserie projetée à l'écran, en pixels : nez, queue (avec leur profondeur), limite de la laque et son aplomb au sol */
  nez: { x: 0, y: 0, w: 1 }, queue: { x: 0, y: 0, w: 1 }, front: { x: 0, y: 0 }, pied: { x: 0, y: 0 },
}
/** Un pas de conduite : la vitesse rejoint sa consigne comme une masse, pas comme un curseur. */
export function avancer(dt: number, fige: boolean) {
  if (fige) { piste.v = piste.cible; piste.h = piste.hCible; return }
  const d = piste.cible - piste.v
  piste.elan += (d * 9 - piste.elan * 6) * dt; piste.v = borner(piste.v + piste.elan * dt * 2); piste.h += (piste.hCible - piste.h) * (1 - Math.exp(-2.6 * dt)); piste.s += piste.v * 62 * dt
}

type Cle = { h: number; zen: string; mi: string; hor: string; sel: string; mont: string; astre: string; lum: number; nuit: number; haut: number; lettres: string }
/** Les couleurs viennent du ciel au-dessus d'un lac de sel ; entre deux heures, tout est interpolé. */
export const cles: Cle[] = [
  { h: 5.25, zen: '#14283a', mi: '#4c4f63', hor: '#d98f7f', sel: '#8d747a', mont: '#2b3340', astre: '#ffd9bd', lum: .35, nuit: .7, haut: 2, lettres: '#ffd9c9' },
  { h: 7.25, zen: '#e8a0a6', mi: '#f5bfb6', hor: '#ffe6d2', sel: '#f8ddd5', mont: '#d99ca0', astre: '#fff3dc', lum: 1.7, nuit: 0, haut: 11, lettres: '#d3260c' },
  { h: 12.5, zen: '#4fb0bd', mi: '#a9dcdc', hor: '#f4f8ef', sel: '#fbfbf6', mont: '#9cc3c2', astre: '#ffffff', lum: 2.9, nuit: 0, haut: 52, lettres: '#d3260c' },
  { h: 18.5, zen: '#cf5236', mi: '#f58a4c', hor: '#ffd98f', sel: '#f8bd92', mont: '#a8443a', astre: '#fff0c2', lum: 2.2, nuit: .05, haut: 9, lettres: '#5a0f12' },
  { h: 20.5, zen: '#1c2a3c', mi: '#8a4350', hor: '#f0885f', sel: '#8f5f5f', mont: '#33283a', astre: '#ffc79a', lum: .5, nuit: .75, haut: 1.5, lettres: '#ffe2cf' },
  { h: 23, zen: '#06131d', mi: '#0f2f3c', hor: '#346571', sel: '#2c4b54', mont: '#0a1c25', astre: '#e9fbf6', lum: .3, nuit: 1, haut: 26, lettres: '#ffb9a6' },
]
const rvb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const mix = (a: string, b: string, t: number) => '#' + rvb(a).map((x, i) => Math.round(melanger(x, rvb(b)[i], t)).toString(16).padStart(2, '0')).join('')

export function ambiance(h: number): Cle {
  const i = Math.max(0, cles.findLastIndex((c, k) => c.h <= h && k < cles.length - 1)), a = cles[i], b = cles[i + 1], t = borner((h - a.h) / (b.h - a.h)), u = t * t * (3 - 2 * t)
  return Object.fromEntries(Object.keys(a).map(k => { const x = a[k as keyof Cle], y = b[k as keyof Cle]; return [k, typeof x === 'string' ? mix(x, y as string, u) : melanger(x, y as number, k === 'h' ? t : u)] })) as Cle
}
/** le ciel et le sol sont-ils assez sombres pour un texte clair ? */
export const sombre = (a: Cle) => [...rvb(a.mi), ...rvb(a.sel)].reduce((s, x) => s + x) / 6 < 125
/** l'astre traverse le ciel de gauche à droite derrière la voiture ; la nuit, la lune prend le relais */
export const capAstre = (h: number) => h < 20.5 ? melanger(-.62, .62, (h - 5.25) / 15.25) : melanger(.62, -.2, borner((h - 20.5) / 2.5))
