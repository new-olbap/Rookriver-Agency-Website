/** Chambre photographique : l'appareil ne penche pas, c'est l'objectif qui se décentre. Les verticales du flacon restent verticales, comme en photo de produit.
 *  Ces quelques lignes servent à la fois à la scène 3D et au HTML posé dessus (titre, poignée de la lampe). Unités : cm et pixels. */
export const Y0 = 17, Z0 = 40, Z_LAMPE = -11, Z_MUR = -16
/** en dessous de cette largeur, les commandes passent sous le flacon (même seuil dans Banc.module.css) */
export const SERRE = 1180

/** f : focale ; cx, cy : décentrement ; y, z : place de l'appareil */
export type Cadre = { w: number; h: number; f: number; cx: number; cy: number; y: number; z: number }
/** `plonge` (0 à 1) avance l'appareil jusqu'au contact du verre. */
export function cadrer(w: number, h: number, cx = 0, plonge = 0): Cadre {
  const debout = w < 860 && h > w, couche = h <= 480 && w < SERRE // téléphone couché : les commandes sont de chaque côté du flacon
  const [avant, marge] = debout ? [10.8, 246] : couche ? [12.6, 4] : w < SERRE ? [12.6, 96] : [13.5, 0]
  const f = Math.min(1.47 * h, 2.4 * w, debout ? 1.565 * (h - marge) : Infinity) // au téléphone, le flacon tient entre l'en-tête et les commandes, même barres du navigateur dépliées
  const q = plonge * plonge * (3 - 2 * plonge)
  return { w, h, f: f * (1 + q * .25), cx: cx * (1 - q), cy: (marge - h / 2 + f * Y0 / (Z0 - avant)) * (1 - q), y: Y0 + (4.4 - Y0) * q, z: Z0 + (9 - Z0) * q }
}
export const versEcran = (k: Cadre, x: number, y: number, z: number) => { const e = k.f / (k.z - z); return [k.w / 2 + k.cx + x * e, k.h / 2 - k.cy - (y - k.y) * e] }
export const versMonde = (k: Cadre, px: number, py: number, z: number) => { const e = (k.z - z) / k.f; return [(px - k.w / 2 - k.cx) * e, k.y + (k.h / 2 - k.cy - py) * e] }

/** Place des flacons détourés (photos.mjs) autour du pied du flacon, en fraction de la focale. */
export const DETOURES: Record<string, { x: number; y: number; l: number; width: number; height: number }> = {
  'nuit-0': { x: -.06762, y: -.3056, l: .13537, width: 398, height: 953 }, 'nuit-1': { x: -.06218, y: -.30662, l: .12551, width: 369, height: 968 }, 'nuit-2': { x: -.06456, y: -.3039, l: .12687, width: 373, height: 960 }, 'jour-0': { x: -.06762, y: -.3056, l: .13537, width: 398, height: 953 },
}
