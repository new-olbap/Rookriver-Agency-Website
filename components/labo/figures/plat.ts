import { bord, COTE, type Doigt, type Forme } from './modes'
import type { Cadre } from './moteur'

const TEINTES = { sable: ['#e0b883', '#b98a52'], sel: ['#f1f7f5', '#b9cbc6'], cuivre: ['#e79a72', '#a85a38'] }
/** Sans carte graphique : la même figure, vue de dessus, posée grain par grain là où la plaque bouge le moins. */
export function dessinerPlat(toile: HTMLCanvasElement, onde: Float32Array, forme: Forme, grain: keyof typeof TEINTES, force: number, doigts: Doigt[], cadre: Cadre) {
  const l = toile.clientWidth, h = toile.clientHeight, e = Math.max(devicePixelRatio, 2000 / l), x = toile.getContext('2d')!
  toile.width = l * e; toile.height = h * e; x.scale(e, e)
  const css = getComputedStyle(toile), r = Math.min(cadre.droite - cadre.gauche, cadre.bas - cadre.haut) / 2; x.fillStyle = css.getPropertyValue('--fond'); x.fillRect(0, 0, l, h)
  x.translate((cadre.gauche + cadre.droite) / 2, (cadre.haut + cadre.bas) / 2)
  const faces = { carree: 4, ronde: 96, tour: 8 }[forme], k = r / Math.cos(Math.PI / faces); x.beginPath()
  for (let i = 0; i < faces; i++) { const a = (i + .5) * 2 * Math.PI / faces; x.lineTo(k * Math.cos(a), k * Math.sin(a)) } x.closePath()
  const g = x.createLinearGradient(-r, -r, r * .6, r); g.addColorStop(0, '#46544f'); g.addColorStop(.45, '#2b3835'); g.addColorStop(1, '#1b2725')
  x.shadowColor = '#000a'; x.shadowBlur = r * .12 * e; x.shadowOffsetX = x.shadowOffsetY = r * .07 * e; x.fillStyle = g; x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = '#8fa39c'; x.lineWidth = 1; x.stroke()
  const t = TEINTES[grain], d = Math.max(.9, r / 260)
  for (let i = 0, n = 0; n < 26000 && i < 900000; i++) {
    const a = Math.random() * 2 - 1, b = Math.random() * 2 - 1, o = 2 * (Math.floor((b + 1) / 2 * COTE) * COTE + Math.floor((a + 1) / 2 * COTE)); if (bord(forme, a, b) > -.01) continue
    if (Math.random() > Math.exp(-(onde[o] ** 2 + onde[o + 1] ** 2) * (12 + 60 * force)) + .002) continue
    n++; x.fillStyle = '#0a1412'; x.fillRect(a * r + d * .6, -b * r + d * .6, d, d); x.fillStyle = t[+(Math.random() < .35)]; x.fillRect(a * r, -b * r, d, d)
  }
  for (const [a, b, q] of [[0, 0, .05], ...doigts.map(d => [d.x, d.y, .035])]) { x.fillStyle = css.getPropertyValue('--accent'); x.beginPath(); x.arc(a * r, -b * r, q * r, 0, 7); x.fill() }
}
