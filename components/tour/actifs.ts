/** Fichiers de la scène principale. À part, pour les télécharger sans charger three.js. */
export const MODELE = '/models/tour.glb', MODELE_SALLES = '/models/salles.glb'
export const textures = (fines: boolean) => ['n', 'm'].map(x => `/models/tour_${x}${fines ? '' : '_1k'}.webp`)
export const actifsTour = (fines: boolean) => [MODELE, MODELE_SALLES, ...textures(fines)]

/** Télécharge en comptant les octets reçus. Les chargeurs de three.js retrouvent ensuite les fichiers dans le cache du navigateur. */
export async function precharger(urls: string[], suivi: (part: number) => void) {
  const parts = urls.map(() => 0)
  await Promise.all(urls.map(async (url, i) => {
    const maj = (p: number) => { parts[i] = Math.min(1, p); suivi(parts.reduce((a, b) => a + b, 0) / urls.length) }
    const r = await fetch(url), total = Number(r.headers.get('content-length')) || 0
    if (!r.body) await r.arrayBuffer()
    else for (let n = 0, lecteur = r.body.getReader(); ;) { const { done, value } = await lecteur.read(); if (done) break; n += value.length; if (total) maj(n / total) }
    maj(1)
  }))
}
