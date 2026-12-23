import type { L } from '@/lib/i18n'
import { bride, tenue, usePrefs, type Palier } from '@/lib/prefs'

/** Une couleur du thème (#rrvvbb), en lumière linéaire. */
export const lineaire = (css: CSSStyleDeclaration, nom: string) => { const c = css.getPropertyValue(nom).trim(); return [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }) }

/** Points de toile par pixel du cadre : ceux de l'écran, sous le plafond du palier et sous son budget en millions de points. */
export const finesse = (c: HTMLElement, palier: Palier, [max, points]: readonly number[], ech: number) =>
  Math.max(.5, Math.min(palier === 'cinema' ? Math.max(1.5, devicePixelRatio) : devicePixelRatio, max, Math.sqrt(points * 1e6 / (c.clientWidth * c.clientHeight))) * ech)

/** Faux sans carte graphique : une image de ces expériences y prend d'une demi-seconde à 15 secondes et fige la page. « Équilibré » ou « Cinéma », choisis à la main, passent outre. */
export const useCarte = () => usePrefs(p => p.webgl && !(p.logiciel && !tenue(p.qualite)))

/** L'expérience montre une image fixe : la phrase qui remplace la consigne, et aucun réglage. */
export const FIGE: { mot: L; garde: string[] } = { mot: { fr: 'Cette expérience a besoin de la carte graphique. Voici une image qu’elle a produite.', en: 'This experiment needs the graphics card. Here is an image it produced.' }, garde: [] }

/** Plus de 24 ms par image pendant deux secondes : moins de points, jamais sous le plancher. Le visiteur qui a choisi sa qualité la garde entière. */
export function alleger(m: { ech: number; lent: number; duree: number }, dt: number, plancher = .5) {
  if (tenue(usePrefs.getState().qualite)) { m.ech = 1; return }
  m.duree += dt; m.lent += (dt - m.lent) * .05
  if (m.duree > 2) { if (m.lent > (bride() ? .048 : .024)) m.ech = Math.max(plancher, m.ech * .8); m.duree = 0 }
}
