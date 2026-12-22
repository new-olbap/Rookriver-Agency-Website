import localFont from 'next/font/local'

/** Kalnia parle : sa graisse va du filet (6 h) au plein (midi). Commissioner donne les faits. */
const kalnia = localFont({ src: '../../../public/fonts/projets/maison-aube/kalnia.woff2', variable: '--kalnia', weight: '100 700', display: 'swap', preload: false, adjustFontFallback: 'Times New Roman', declarations: [{ prop: 'font-stretch', value: '100% 125%' }] })
const commissioner = localFont({ src: '../../../public/fonts/projets/maison-aube/commissioner.woff2', variable: '--commissioner', weight: '100 900', display: 'swap', preload: false, adjustFontFallback: 'Arial' })
export const polices = `${kalnia.variable} ${commissioner.variable}`
