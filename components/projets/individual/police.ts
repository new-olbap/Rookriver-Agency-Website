import localFont from 'next/font/local'

/** Anybody (« n'importe qui ») : un seul fichier, deux axes, largeur et graisse. Toute la typographie du projet en sort. */
// Next nomme la famille d'après cette constante : elle doit être unique dans tout le site.
export const anybody = localFont({
  src: '../../../public/fonts/projets/individual/anybody.woff2',
  variable: '--police-individual', weight: '100 900', display: 'swap', preload: false, // sinon elle serait préchargée sur les pages des autres projets
  declarations: [{ prop: 'font-stretch', value: '50% 150%' }],
})
