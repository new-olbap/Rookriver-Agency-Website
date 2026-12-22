import { TOUR } from '@/content/marque'
import { hasard } from '@/lib/hasard'


const toile = (l: number, h: number, d: number) => { const c = document.createElement('canvas'); c.width = Math.ceil(l * d); c.height = Math.ceil(h * d); const g = c.getContext('2d')!; g.scale(d, d); return [c, g] as const }

/** Une bande de peupliers en contre-jour, dessinée une fois puis répétée sur toute la rive. */
export function rangee(l: number, h: number, d: number, o: { couleur: string; brume: string; ecart: number; haut: number; graine: number; lueur: string; tour?: number }) {
  const [c, g] = toile(l, h, d), r = hasard(o.graine)
  const teinte = g.createLinearGradient(0, h - o.haut, 0, h); teinte.addColorStop(0, o.couleur); teinte.addColorStop(1, o.brume)
  /** Un peuplier d'Italie : une silhouette pleine, puis des touffes dressées qui en déchirent le bord. */
  const arbre = (x: number, H: number, L: number, G: () => number) => {
    const large = (u: number) => L * Math.sin(Math.PI * Math.min(1, u) ** .58) ** .72, y = (u: number) => h - H * .085 - u * H * .9
    const touffe = (u: number, c: number, r: number) => { g.beginPath(); g.ellipse(x + c * large(u), y(u), H * r * (.5 + G() * .4), H * r * (1.5 + G()), c * .34 + (G() - .5) * .22, 0, 7); g.fill() }
    g.fillStyle = teinte; g.fillRect(x - H * .009, h - H * .2, H * .018, H * .2)
    g.beginPath(); for (let k = 0; k <= 60; k++) { const u = k < 30 ? k / 29 : (60 - k) / 30; g.lineTo(x + (k < 30 ? -1 : 1) * large(u) * .84, y(u)) } g.fill()
    for (let k = 0, n = 150 + H * .9; k < n; k++) { const u = G() ** .92; touffe(u, (G() < .5 ? -1 : 1) * (.74 + G() * .3), .0045 + G() * .007) }
    g.globalAlpha = .2; g.fillStyle = o.lueur // la lune est à droite : elle accroche ce bord
    for (let k = 0, n = 40 + H * .34; k < n; k++) touffe(G(), .34 + G() * .66, .003 + G() * .005)
    g.globalAlpha = .16; g.fillStyle = '#02100d'
    for (let k = 0, n = 30 + H * .3; k < n; k++) touffe(G(), -.9 + G() * 1.1, .004 + G() * .007)
    g.globalAlpha = 1
  }
  for (let x = o.ecart * .3; x < l; x += o.ecart * (.62 + r() * .8)) {
    const H = o.haut * (.66 + r() * .34), L = H * (.075 + r() * .03), g0 = (r() * 1e9) | 0
    if (r() < .14 || (o.tour && Math.abs(x - o.tour) < o.haut * .5)) continue
    for (const dx of [0, -l, l]) arbre(x + dx, H, L, hasard(g0)) // la bande se répète sans couture
  }
  if (o.tour) { // la tour qu'on vient de quitter, au loin
    const H = o.haut * .94, k = H / 80
    g.save(); g.translate(o.tour - 31 * k, h - 90 * k); g.scale(k, k); g.fillStyle = o.couleur; g.fill(new Path2D(TOUR)); g.fillStyle = '#ffd9a0'
    for (const [x, y, a, b] of [[28, 40, 5, 9], [22, 55, 3.4, 7], [36, 55, 3.4, 7]]) g.fillRect(x, y, a, b)
    g.restore()
  }
  g.fillStyle = teinte; g.beginPath(); g.moveTo(0, h)
  for (let x = 0; x <= l; x += 6) { const a = x / l * Math.PI * 2; g.lineTo(x, h - h * .012 - (Math.sin(a * 3) + Math.sin(a * 7 + 1) * .6 + 2) * h * .007 - (r() ** 6) * h * .03) }
  g.lineTo(l, h); g.fill()
  return c
}

/** Pieux d'amarrage tout près de l'oeil : ils passent vite et donnent la profondeur. */
export function pieu(h: number, d: number) {
  const l = h * .09, [c, g] = toile(l * 2, h, d)
  const bois = g.createLinearGradient(l * .5, 0, l * 1.5, 0); bois.addColorStop(0, '#04100e'); bois.addColorStop(.34, '#123029'); bois.addColorStop(.5, '#0a1f1b'); bois.addColorStop(1, '#030b0a')
  try { g.filter = `blur(${(h * .0026 * d).toFixed(1)}px)` } catch { /* Safari : net, tant pis */ }
  g.fillStyle = bois; g.fillRect(l * .5, h * .05, l, h)
  const metal = g.createLinearGradient(l * .5, 0, l * 1.5, 0); metal.addColorStop(0, '#3a1a0d'); metal.addColorStop(.32, '#e39a72'); metal.addColorStop(.5, '#8a4526'); metal.addColorStop(1, '#22100a')
  g.fillStyle = metal; g.beginPath(); g.moveTo(l * .44, h * .062); g.lineTo(l, h * .02); g.lineTo(l * 1.56, h * .062); g.lineTo(l * 1.56, h * .1); g.lineTo(l * .44, h * .1); g.fill()
  g.strokeStyle = '#b89a78'; g.lineWidth = l * .13
  for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(l * .45, h * (.3 + k * .012)); g.quadraticCurveTo(l, h * (.316 + k * .012), l * 1.55, h * (.3 + k * .012)); g.stroke() }
  return c
}
