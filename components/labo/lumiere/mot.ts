import { LARGE, LONG, NX, NY, REGLAGE, decalage, eclairer, flou } from './calcul.ts'

/** Le mot dans la grille du calcul, de 0 à 1 : dessiné deux fois trop grand, moyenné, puis à peine flou. Rangée 0 = bord proche. Rien si le mot est vide. */
export function dessinerMot(mot: string, famille: string) {
  if (!mot.trim()) return null
  const K = 2, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true })!; c.width = NX * K; c.height = NY * K
  x.font = `400 200px ${famille}`; x.fillStyle = '#fff'
  const m = x.measureText(mot), l = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
  if (!(l > 0 && h > 0)) return null
  // au plus 2,15 m de large et 56 cm de haut ; le décalage du soleil est retiré d'avance pour que le mot tombe au milieu du bassin
  const e = Math.min(2.15 / l, .56 / h), [ox, oy] = decalage(REGLAGE.soleil, REGLAGE.profondeur), px = c.width / LARGE, py = c.height / LONG
  x.setTransform(px * e, 0, 0, py * e, (LARGE / 2 - ox - .08) * px, (LONG / 2 + oy - .1) * py)
  x.fillText(mot, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
  const d = x.getImageData(0, 0, c.width, c.height).data, r = new Float64Array(NX * NY)
  for (let j = 0; j < NY * K; j++) for (let i = 0; i < NX * K; i++) r[(i / K | 0) + (NY - 1 - (j / K | 0)) * NX] += d[(i + j * NX * K) * 4 + 3] / 255 / K / K
  return flou(r, NX, NY, 1, 1)
}

const SOLS: Record<string, number[]> = { chaux: [196, 214, 200], carreaux: [104, 158, 138], ardoise: [74, 92, 92] }
/** Version sans carte graphique : le bassin vu d'aplomb, mêmes rayons, comptés par le processeur. */
export function peindrePlat(toile: HTMLCanvasElement, h: Float32Array, o: { vent: number; profondeur: number; soleil: number; fond: string }) {
  const force = .1 * o.vent ** 1.4, trains = Array.from({ length: 7 }, (_, i) => { const k = 5 * 1.37 ** i, a = 2.4 * i * i; return [k * Math.cos(a), k * Math.sin(a), i * 1.9] })
  const lumiere = eclairer(h, { recentrer: false, finesse: 3, profondeur: o.profondeur, soleil: o.soleil, vague: (x, y) => { let z = 0, p = 0, q = 0; for (const [a, b, f] of trains) { const k = Math.hypot(a, b), g = a * x + b * y + f; z += force / k * Math.sin(g); p += force * a / k * Math.cos(g); q += force * b / k * Math.cos(g) } return [p, q, z] } })
  const p = document.createElement('canvas'), x = p.getContext('2d')!, d = x.createImageData(NX, NY), s = SOLS[o.fond] ?? SOLS.chaux; p.width = NX; p.height = NY
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = (i + (NY - 1 - j) * NX) * 4, l = 1 - Math.exp(-.75 * lumiere[i + j * NX]); s.forEach((c, n) => { d.data[k + n] = Math.min(255, c * (.42 + .95 * l)) }); d.data[k + 3] = 255 }
  x.putImageData(d, 0, 0); toile.width = 2400; toile.height = 2400 * LONG / LARGE
  const y = toile.getContext('2d')!; y.imageSmoothingQuality = 'high'; y.drawImage(p, 0, 0, toile.width, toile.height)
}
