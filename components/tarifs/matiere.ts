import type { Lang } from '@/lib/i18n'
import { lisser } from '@/lib/mouvement'
import { euros } from '@/lib/prix'
import type { Bloc } from './pile'

/** Matières calculées une fois, sans image à télécharger : cuivre martelé, pierre, reflets de l'eau sur le fond. */
const cache = new Map<string, HTMLCanvasElement>()
export const toile = (l: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(l)); c.height = Math.max(1, Math.round(h)); return c }
const hasard = (g: number) => () => (g = g * 16807 % 2147483647) / 2147483647

type Recette = [n: number, pixel: (x: number, y: number) => [number, number, number, number]]
/** Une matière, ligne par ligne : `preparer` souffle entre deux. */
function* lignes(nom: string, [n, pixel]: Recette) {
  const c = toile(n, n), x = c.getContext('2d')!, d = x.createImageData(n, n)
  for (let j = 0; j < n; j++, yield) for (let i = 0; i < n; i++) d.data.set(pixel(i, j), (j * n + i) * 4)
  x.putImageData(d, 0, 0); cache.set(nom, c)
}
/** Cellules irrégulières qui se raccordent aux bords : coups de marteau, ou mailles de lumière. */
function cellules(n: number, k: number, g: number) {
  const r = hasard(g), m = n / k, P = Array.from({ length: k * k }, () => [r(), r()])
  return (x: number, y: number) => {
    const ci = Math.floor(x / m), cj = Math.floor(y / m); let a = 1e9, b = 1e9, dx = 0, dy = 0
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
      const p = P[((j + k) % k) * k + (i + k) % k], u = x - (i + p[0]) * m, v = y - (j + p[1]) * m, d = u * u + v * v // au carré : une racine par case coûterait trois fois plus
      if (d < a) { b = a; a = d; dx = u; dy = v } else if (d < b) b = d
    }
    return { a: Math.sqrt(a) / m, b: Math.sqrt(b) / m, dx: dx / m, dy: dy / m }
  }
}
const RAMPE = [[70, 27, 14], [138, 68, 40], [196, 112, 76], [226, 152, 114], [250, 206, 178], [255, 238, 222]]
const ton = (t: number) => { const u = Math.min(.999, Math.max(0, t)) * (RAMPE.length - 1), i = Math.floor(u), f = u - i; return RAMPE[i].map((c, k) => c + (RAMPE[i + 1][k] - c) * f) }
function cuivre(): Recette {
  const n = 512, f = cellules(n, 30, 7), g = cellules(n, 5, 31), rr = hasard(3), w = Math.PI * 2 / n
  return [n, (x, y) => {
    const c = f(x, y), v = g(x + Math.sin(y * w * 3) * 22, y + Math.sin(x * w * 2) * 26), bol = lisser(.75, .1, c.a), lum = (-c.dx * .35 - c.dy * .8) * bol, crete = lisser(.22, 0, c.b - c.a) * .5
    const [r, ve, b] = ton(.57 + lum * .56 + (v.b - v.a - .3) * .22 + Math.sin(x * w * 2 + Math.sin(y * w) * 2) * .035 + (rr() - .5) * .05 + lisser(.2, .34, lum) * .16)
    const vert = lisser(.5, .95, v.a) * (.26 + crete * .3) // le vert-de-gris se loge entre les coups
    return [r + (128 - r) * vert, ve + (172 - ve) * vert, b + (152 - b) * vert, 255]
  }]
}
const pierre = (): Recette => { const n = 256, f = cellules(n, 40, 5), g = cellules(n, 5, 19), r = hasard(11); return [n, (x, y) => { const c = f(x, y), v = g(x, y), t = (r() - .5) * 22 + (c.a < .16 ? -26 : 0) + (v.a - .4) * 18; return [198 + t, 211 + t, 204 + t, 255] }] }
const lumiere = (): Recette => {
  const n = 320, f = cellules(n, 6, 23), g = cellules(n, 9, 41), w = Math.PI * 2 / n
  return [n, (x, y) => {
    const u = x + Math.sin(y * w * 2) * 13 + Math.sin(y * w * 5 + 1) * 5, v = y + Math.sin(x * w * 3) * 11 + Math.sin(x * w * 6 + 2) * 4 // sans cette torsion, la lumière ferait un carrelage
    const a = f(u, v), b = g(v, u), t = lisser(.34, 0, a.b - a.a) ** 3 * (.12 + a.a * .85) + lisser(.3, 0, b.b - b.a) ** 3 * .16
    return [222, 250, 238, 255 * Math.min(1, t)]
  }]
}
const recettes = { cuivre, pierre, lumiere }
/** La matière déjà prête, sinon calculée sur-le-champ. */
export const matiere = (nom: keyof typeof recettes) => { if (!cache.has(nom)) for (const _ of lignes(nom, recettes[nom]())); return cache.get(nom)! }
let pret: Promise<void> | undefined
/** Tout préparer par tranches de 20 ms : d'un bloc, la page se figerait une demi-seconde sur un téléphone lent. */
export const preparer = () => pret ??= (async () => {
  let t = performance.now()
  for (const [nom, r] of Object.entries(recettes)) if (!cache.has(nom)) for (const _ of lignes(nom, r())) if (performance.now() - t > 20) { await new Promise(r => setTimeout(r)); t = performance.now() }
})()

/** Un mur en pierres de taille, vu en coupe. */
export function mur(x: CanvasRenderingContext2D, x0: number, y0: number, l: number, h: number, assise: number, dec = 0) {
  if (l <= 0 || h <= 0) return
  x.save(); x.beginPath(); x.rect(x0, y0, l, h); x.clip()
  x.fillStyle = x.createPattern(matiere('pierre'), 'repeat')!; x.fillRect(x0, y0, l, h)
  const r = hasard(Math.round(l * 13 + h) + 1)
  for (let j = 0, y = y0; y < y0 + h; y += assise, j++) for (let i = -1, a = x0 - (j % 2 ? assise * 1.1 : 0) + dec; a < x0 + l; i++, a += assise * 2.2) {
    x.fillStyle = `rgb(${r() > .5 ? '255 255 255' : '20 60 50'} / ${.03 + r() * .07})`; x.fillRect(a, y, assise * 2.2, assise)
    x.fillStyle = 'rgb(8 23 20 / .3)'; x.fillRect(a, y, assise * 2.2, 1.2); x.fillRect(a, y, 1.2, assise)
    x.fillStyle = 'rgb(255 255 255 / .42)'; x.fillRect(a + 1.2, y + 1.2, assise * 2.2 - 1.2, 1); x.fillRect(a + 1.2, y + 1.2, 1, assise - 1.2)
  }
  x.restore()
}

const chemin = (x: CanvasRenderingContext2D, l: number, h: number, c: number, m = 0) => { x.beginPath(); x.moveTo(c + m, m); x.lineTo(l - c - m, m); x.lineTo(l - m, c + m); x.lineTo(l - m, h - c - m); x.lineTo(l - c - m, h - m); x.lineTo(c + m, h - m); x.lineTo(m, h - c - m); x.lineTo(m, c + m); x.closePath() }

/** Taille et grave un bloc. Le nom gravé répète le texte de la page : s'il ne tient pas, on s'en passe. */
export function sculpter(b: Bloc, l: number, h: number, dpr: number, lang: Lang, affiche: string, texte: string) {
  const c = toile(l * dpr, h * dpr), x = c.getContext('2d')!, coin = Math.min(8, h * .16), g = [...b.id].reduce((s, k) => s * 31 + k.charCodeAt(0) | 0, 7), r = hasard(Math.abs(g) + 1)
  x.scale(dpr, dpr); chemin(x, l, h, coin); x.save(); x.clip()
  const dx = r() * 512, dy = r() * 512, k = .62
  x.save(); x.scale(k, k); x.translate(-dx, -dy); x.fillStyle = x.createPattern(matiere('cuivre'), 'repeat')!; x.fillRect(dx, dy, l / k, h / k); x.restore()
  // le style est un placage bruni, les options sont plus sombres que les projets
  const voile = b.id === 'style' ? 'rgb(120 78 24 / .34)' : b.id[0] === 'f' ? 'rgb(140 66 34 / .24)' : null
  if (voile) { x.fillStyle = voile; x.fillRect(0, 0, l, h) }
  const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgb(255 236 220 / .5)'); v.addColorStop(.22, 'rgb(255 220 196 / .08)'); v.addColorStop(.62, 'rgb(60 22 8 / .06)'); v.addColorStop(1, 'rgb(50 18 8 / .5)')
  x.fillStyle = v; x.fillRect(0, 0, l, h)
  const biais = x.createLinearGradient(l * .1, 0, l * .1 + h * .9 + l * .35, h); biais.addColorStop(0, 'rgb(255 240 226 / 0)'); biais.addColorStop(.42, 'rgb(255 240 226 / .34)'); biais.addColorStop(.55, 'rgb(255 240 226 / .05)'); biais.addColorStop(.7, 'rgb(255 240 226 / .18)'); biais.addColorStop(1, 'rgb(255 240 226 / 0)'); x.fillStyle = biais; x.fillRect(0, 0, l, h) // reflet du ciel sur le métal
  for (let i = 0; i < 3; i++) { const px = r() * l, py = h * (.85 + r() * .3), ra = (24 + r() * 50), t = x.createRadialGradient(px, py, 0, px, py, ra); t.addColorStop(0, 'rgb(120 178 156 / .5)'); t.addColorStop(1, 'rgb(120 178 156 / 0)'); x.fillStyle = t; x.fillRect(px - ra, py - ra, ra * 2, ra * 2) }
  // une dalle par page : le joint s'arrête aux bords, sinon il barrerait le nom gravé (sous 18 px, pas de nom)
  if (b.plaques) for (let i = 1, n = h < 18 ? l / 2 : Math.min(8, l * .04); i < b.plaques; i++) for (const px of [0, l - n]) { const y = h * i / b.plaques; x.fillStyle = 'rgb(40 14 5 / .75)'; x.fillRect(px, y - 1, n, 1.6); x.fillStyle = 'rgb(255 228 206 / .7)'; x.fillRect(px, y + .6, n, 1) }
  x.lineJoin = 'bevel'
  for (const [m, w, clair, sombre] of [[1.5, 3, 'rgb(255 236 222 / .85)', 'rgb(48 17 7 / .7)'], [5, 1.2, 'rgb(48 17 7 / .35)', 'rgb(255 226 204 / .4)']] as const) {
    x.lineWidth = w; x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(l, 0); x.lineTo(l - h * .5, h * .5); x.lineTo(h * .5, h * .5); x.lineTo(0, h); x.closePath(); x.clip(); chemin(x, l, h, coin, m); x.strokeStyle = clair; x.stroke(); x.restore()
    x.save(); x.beginPath(); x.moveTo(l, 0); x.lineTo(l, h); x.lineTo(0, h); x.lineTo(h * .5, h * .5); x.lineTo(l - h * .5, h * .5); x.closePath(); x.clip(); chemin(x, l, h, coin, m); x.strokeStyle = sombre; x.stroke(); x.restore()
  }
  if (b.id[0] === 'p' && h > 52 && l > 90) for (const [px, py] of [[15, 15], [l - 15, 15], [15, h - 15], [l - 15, h - 15]]) { x.beginPath(); x.arc(px, py, 3.6, 0, 7); x.fillStyle = '#8b4526'; x.fill(); x.beginPath(); x.arc(px - .9, py - 1.1, 2, 0, 7); x.fillStyle = '#ffd9bf'; x.fill() }
  x.restore()
  const nom = b.nom[lang], prix = h > 82 && l > 150; x.textAlign = 'center'; x.textBaseline = 'middle'
  let t = Math.min(36, h * (prix ? .3 : .46)); x.font = `400 ${t}px ${affiche}`
  let L = [nom], large = x.measureText(nom).width
  if (t * (l - 14) / large < 13 && nom.includes(' ')) { const i = nom.lastIndexOf(' '); L = [nom.slice(0, i), nom.slice(i + 1)]; large = Math.max(...L.map(m => x.measureText(m).width)); t = Math.min(t, h * .3) }
  t = Math.min(t, t * (l - 14 - Math.min(20, l * .06)) / large)
  const grave = (m: string, y: number) => { x.fillStyle = 'rgb(255 226 206 / .8)'; x.fillText(m, l / 2, y + 1.3); x.fillStyle = '#1f0a03'; x.fillText(m, l / 2, y) }
  if (t < 15) { x.font = `650 15px ${texte}`; const M = x.measureText(nom).width <= l - 8 ? [nom] : L; if (h >= M.length * 18 && M.every(m => x.measureText(m).width <= l - 8)) M.forEach((m, i) => grave(m, h / 2 + (i - (M.length - 1) / 2) * 16)) } // trop étroit pour l'affiche : la police de texte, ou rien
  else { x.font = `400 ${t}px ${affiche}`; const y = h / 2 - (prix ? t * .38 : 0) - (L.length - 1) * t * .5; L.forEach((m, i) => grave(m, y + i * t)); if (prix) { x.font = `600 ${Math.max(15, Math.min(17, h * .17))}px ${texte}`; grave(euros(b.prix[1], lang), y + t * L.length * .98) } }
  return c
}
