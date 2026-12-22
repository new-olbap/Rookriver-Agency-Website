import localFont from 'next/font/local'

/** Une seule police pour tout le projet : sa largeur va de 50 à 150, c'est elle qui dit la vitesse. */
export const anybody = localFont({ preload: false, src: '../../../public/fonts/projets/velocity/anybody.woff2', variable: '--anybody', display: 'swap', weight: '100 900', declarations: [{ prop: 'font-stretch', value: '50% 150%' }] })
/** Largeur du mot VELOCITY en cadratins, chasse additionnée lettre à lettre, selon la largeur de la police (graisse 800). Trois masters : linéaire entre eux. */
export const largeurNom = (wdth: number) => wdth < 100 ? 2.293 + (wdth - 50) / 50 * 2.739 : 5.032 + (wdth - 100) / 50 * 2.740
/** hauteur des capitales, en cadratins */
export const CAPITALE = .675
