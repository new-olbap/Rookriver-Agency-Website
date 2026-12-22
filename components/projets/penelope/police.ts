import localFont from 'next/font/local'

/** Grenze : un romain croisé avec la textura, l'écriture gothique que les copistes nommaient « tissu ». Les coins sont coupés comme des fils. */
export const penelopeTitre = localFont({
  preload: false, src: [{ path: '../../../public/fonts/projets/penelope/grenze-600.woff2', weight: '600' }, { path: '../../../public/fonts/projets/penelope/grenze-900.woff2', weight: '900' }],
  variable: '--penelope-titre', display: 'swap', adjustFontFallback: 'Times New Roman',
})
/** Atkinson Hyperlegible Next : dessinée pour qu'on ne confonde jamais deux caractères. C'est ce qu'il faut pour relire un devis. */
export const penelopeTexte = localFont({ preload: false, src: '../../../public/fonts/projets/penelope/atkinson.woff2', variable: '--penelope-texte', weight: '200 800', display: 'swap', adjustFontFallback: 'Arial' })
