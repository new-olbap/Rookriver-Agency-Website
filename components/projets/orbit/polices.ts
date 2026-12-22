import localFont from 'next/font/local'

/** Zalando Sans, une seule police variable : la graisse (200 à 900) et la chasse (75 à 125 %) portent l'information. */
export const police = localFont({
  preload: false, src: '../../../public/fonts/projets/orbit/zalando-sans.woff2',
  variable: '--orbit',
  display: 'swap',
  weight: '200 900',
  declarations: [{ prop: 'font-stretch', value: '75% 125%' }],
  adjustFontFallback: 'Arial',
})
