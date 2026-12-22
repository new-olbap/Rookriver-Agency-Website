import localFont from 'next/font/local'

/** Ysabeau : une seule famille, de 1 à 1000 de graisse. L'épaisseur de la lettre joue le même rôle que l'épaisseur de l'ambre. */
export const ysabeau = localFont({ preload: false, src: '../../../public/fonts/projets/eclat/ysabeau.woff2', variable: '--ysabeau', weight: '1 1000', display: 'swap', adjustFontFallback: 'Arial' })
