import localFont from 'next/font/local'
/** Pochoir : ce qui est peint ou tamponné sur les caisses. */
export const pochoir = localFont({ preload: false, src: '../../../public/fonts/projets/majstock/pochoir.woff2', variable: '--pochoir', weight: '900', display: 'swap' })
/** Même famille sans les ponts : les titres. */
export const epaules = localFont({ preload: false, src: '../../../public/fonts/projets/majstock/epaules.woff2', variable: '--epaules', weight: '100 900', display: 'swap' })
/** Atkinson Hyperlegible Next : le zéro barré ne se confond pas avec la lettre O. */
export const lisible = localFont({ preload: false, src: '../../../public/fonts/projets/majstock/lisible.woff2', variable: '--lisible', weight: '200 800', display: 'swap' })
