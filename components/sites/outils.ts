export const LONG_MAX = 28

/** Encre lisible sur une couleur : la plus contrastée des deux. */
export function encreSur(hex: string) {
  const [r, v, b] = [1, 3, 5].map(i => { const x = parseInt(hex.slice(i, i + 2), 16) / 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4 })
  const L = .2126 * r + .7152 * v + .0722 * b
  return (L + .05) / .055 > 1.05 / (L + .05) ? '#101010' : '#ffffff'
}

/** Adresse d'exemple tirée du nom. « .example » est réservé aux exemples : elle n'appartient à personne. */
export const adresse = (nom: string) => (nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, '-').replace(/[’']/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'votre-site') + '.example'

/** Carreaux de 30 cm pour une pièce, avec un dixième de chutes. */
export const carreaux = (l: number, w: number) => Math.ceil(Math.ceil(l / .3 - 1e-9) * Math.ceil(w / .3 - 1e-9) * 1.1 - 1e-9)

/** Une adresse e-mail plausible : on refuse seulement ce qui ne peut pas marcher. */
export const courriel = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.trim())
