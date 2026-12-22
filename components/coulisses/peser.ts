export const cles = ['page', 'code', 'polices', 'images', 'modeles'] as const
export type Cle = (typeof cles)[number]
export type Pese = { lots: { cle: Cle; ko: number; n: number }[]; total: number; garde: number; ailleurs: number; elements: number }
type Mesure = Pick<PerformanceResourceTiming, 'name' | 'encodedBodySize' | 'transferSize'> & { entryType?: string }

const lot = (chemin: string, entree?: string): Cle => entree === 'navigation' ? 'page' : /\.(glb|bin)$/.test(chemin) || /\/img\/tour\/|\/models\//.test(chemin) ? 'modeles' : /\.(woff2?|otf|ttf)$/.test(chemin) ? 'polices' : /\.(webp|avif|png|jpe?g|svg|ico)$/.test(chemin) || /\/_next\/image/.test(chemin) ? 'images' : /\.(js|css|mjs)$/.test(chemin) ? 'code' : 'page'

/** Range par nature ce que le navigateur a reçu. Rien n'est arrondi à notre avantage : les fichiers gardés en cache sont comptés, puis signalés à part. */
export function trier(mesures: Mesure[], hote: string, elements: number): Pese {
  const poids: Record<Cle, [number, number]> = { page: [0, 0], code: [0, 0], polices: [0, 0], images: [0, 0], modeles: [0, 0] }
  let garde = 0, ailleurs = 0
  for (const m of mesures) {
    if (!/^https?:/.test(m.name)) continue
    const u = new URL(m.name)
    if (u.host !== hote) { ailleurs++; continue }
    const p = poids[lot(u.pathname, m.entryType)]
    p[0] += m.encodedBodySize; p[1]++
    if (m.encodedBodySize && !m.transferSize) garde += m.encodedBodySize
  }
  const ko = (o: number) => Math.round(o / 1024)
  return { lots: cles.map(cle => ({ cle, ko: ko(poids[cle][0]), n: poids[cle][1] })).sort((a, b) => b.ko - a.ko), total: ko(cles.reduce((t, c) => t + poids[c][0], 0)), garde: ko(garde), ailleurs, elements }
}
