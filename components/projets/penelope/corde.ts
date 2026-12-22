import { rvb } from './tissu'

type P = [number, number]
/** Fil souple : intégration de Verlet, longueur tenue par relâchement. */
export class Corde {
  x: Float32Array; y: Float32Array; px: Float32Array; py: Float32Array
  /** poids par point : un noeud ou une navette pèsent plus lourd */
  m: Float32Array
  libreA = false; libreB = false
  constructor(public a: P, public b: P, /** longueur au repos */ public L: number, readonly n = 22) {
    const f = () => new Float32Array(n)
    this.x = f(); this.y = f(); this.px = f(); this.py = f(); this.m = f().fill(1)
    for (let i = 0; i < n; i++) { const u = i / (n - 1); this.x[i] = this.px[i] = a[0] + (b[0] - a[0]) * u; this.y[i] = this.py[i] = a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 8 }
  }
  /** rend l'agitation, pour endormir la boucle */
  pas(dt: number, g: number, frein: number, doigt?: { x: number; y: number; vx: number; vy: number; r: number }) {
    const { x, y, px, py, n } = this, h = Math.min(dt, .024), s = this.L / (n - 1); let agite = 0
    for (let i = 0; i < n; i++) {
      let vx = (x[i] - px[i]) * frein, vy = (y[i] - py[i]) * frein
      if (doigt) { const d = Math.hypot(x[i] - doigt.x, y[i] - doigt.y); if (d < doigt.r) { const k = (1 - d / doigt.r) * .22; vx += Math.max(-26, Math.min(26, doigt.vx)) * k; vy += Math.max(-26, Math.min(26, doigt.vy)) * k } }
      px[i] = x[i]; py[i] = y[i]; x[i] += vx; y[i] += vy + g * h * h
      agite = Math.max(agite, Math.abs(vx) + Math.abs(vy))
    }
    for (let k = 0; k < 14; k++) {
      if (!this.libreA) { x[0] = this.a[0]; y[0] = this.a[1] }
      if (!this.libreB) { x[n - 1] = this.b[0]; y[n - 1] = this.b[1] }
      for (let i = 0; i < n - 1; i++) {
        const dx = x[i + 1] - x[i], dy = y[i + 1] - y[i], d = Math.hypot(dx, dy) || 1e-4, e = (d - s) / d
        if (e < 0 && k > 6) continue
        const wa = i === 0 && !this.libreA ? 0 : 1 / this.m[i], wb = i === n - 2 && !this.libreB ? 0 : 1 / this.m[i + 1], t = wa + wb || 1
        x[i] += dx * e * wa / t; y[i] += dy * e * wa / t; x[i + 1] -= dx * e * wb / t; y[i + 1] -= dy * e * wb / t
      }
    }
    return agite
  }
  poser(k: number) { for (let i = 0; i < k; i++) this.pas(1 / 60, 1500, .9) }
  /** points lissés, tous les trois pixels environ */
  trace(): P[] {
    const { x, y, n } = this, R: P[] = []
    for (let i = 0; i < n - 1; i++) {
      const a = Math.max(0, i - 1), d = Math.min(n - 1, i + 2), k = Math.max(1, Math.round(Math.hypot(x[i + 1] - x[i], y[i + 1] - y[i]) / 3))
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t, w0 = -t3 / 2 + t2 - t / 2, w1 = 1.5 * t3 - 2.5 * t2 + 1, w2 = -1.5 * t3 + 2 * t2 + t / 2, w3 = t3 / 2 - t2 / 2
        R.push([w0 * x[a] + w1 * x[i] + w2 * x[i + 1] + w3 * x[d], w0 * y[a] + w1 * y[i] + w2 * y[i + 1] + w3 * y[d]])
      }
    }
    R.push([x[n - 1], y[n - 1]]); return R
  }
}

const ton = (h: string, k: number, a = 1) => `rgb(${rvb(h).map(v => Math.round(255 * (k < 0 ? v * (1 + k) : v + (1 - v) * k))).join(' ')} / ${a})`

/** Peint un fil retors : ombre portée, corps, torons en biais, lumière, fibres qui dépassent. `hauteur` écarte l'ombre. */
export function peindre(c: CanvasRenderingContext2D, pts: P[], l: number, teinte: string, o: { hauteur?: number; tors?: number; alpha?: number } = {}) {
  if (pts.length < 2) return
  const { hauteur = 7, tors = 0, alpha = 1 } = o
  const ligne = (dx = 0, dy = 0) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy)) }
  c.save(); c.globalAlpha = alpha; c.lineCap = c.lineJoin = 'round'
  if (hauteur) for (const [k, a] of [[2.1, .05], [1.5, .07], [1, .1]]) { ligne(hauteur * .5, hauteur); c.lineWidth = l * k; c.strokeStyle = `rgb(30 22 4 / ${a})`; c.stroke() }
  ligne(); c.lineWidth = l; c.strokeStyle = ton(teinte, -.42); c.stroke()
  ligne(-l * .05, -l * .07); c.lineWidth = l * .8; c.strokeStyle = ton(teinte, 0); c.stroke()
  // torons : des traits en biais régulièrement espacés le long du fil
  const sombre = new Path2D(), clair = new Path2D(), poil = new Path2D(), pas = l * .78; let s = -((tors % pas) + pas) % pas, reste = -s, k = 0
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy)
    if (!d) continue
    const ux = dx / d, uy = dy / d, nx = -uy, ny = ux; let p = reste
    for (; p < d; p += pas) {
      const x = ax + ux * p, y = ay + uy * p, q = l * .46, e = l * .52
      sombre.moveTo(x - nx * q - ux * e, y - ny * q - uy * e); sombre.quadraticCurveTo(x - nx * q * .2 - ux * e * .1, y - ny * q * .2 - uy * e * .1, x + nx * q + ux * e, y + ny * q + uy * e)
      const mx = x + ux * pas * .5, my = y + uy * pas * .5, q2 = l * .24
      clair.moveTo(mx - nx * q2 - ux * e * .5 - l * .08, my - ny * q2 - uy * e * .5 - l * .1); clair.lineTo(mx + nx * q2 * .7 + ux * e * .35 - l * .08, my + ny * q2 * .7 + uy * e * .35 - l * .1)
      if (++k % 5 === 0) { const v = k % 2 ? 1 : -1, g = ((k * 37) % 11) / 11; poil.moveTo(x + nx * v * l * .4, y + ny * v * l * .4); poil.quadraticCurveTo(x + nx * v * l * (.7 + g * .3) + ux * l * .3, y + ny * v * l * (.7 + g * .3) + uy * l * .3, x + nx * v * l * (.6 + g * .5) + ux * l * (.7 + g), y + ny * v * l * (.6 + g * .5) + uy * l * (.7 + g)) }
    }
    reste = p - d
  }
  c.lineCap = 'butt'; c.lineWidth = l * .2; c.strokeStyle = ton(teinte, -.6, .62); c.stroke(sombre)
  c.lineCap = 'round'; c.lineWidth = l * .19; c.strokeStyle = ton(teinte, .45, .55); c.stroke(clair)
  c.lineWidth = Math.max(.5, l * .07); c.strokeStyle = ton(teinte, .1, .55); c.stroke(poil)
  c.restore()
}

/** Noeud simple, serré autour d'un point. `k` : 1 serré, 0 défait. */
export function noeud(c: CanvasRenderingContext2D, x: number, y: number, l: number, teinte: string, k: number, angle: number) {
  const r = l * (1.05 + (1 - k) * 2.4), pts = (a: number, b: number): P[] => Array.from({ length: 26 }, (_, i) => { const t = a + (b - a) * i / 25, u = Math.sin(t) + 2 * Math.sin(2 * t), v = Math.cos(t) - 2 * Math.cos(2 * t); return [x + (u * Math.cos(angle) - v * Math.sin(angle)) * r * .5, y + (u * Math.sin(angle) + v * Math.cos(angle)) * r * .5] })
  // trois arcs qui passent chacun par-dessus le précédent
  for (let i = 0; i < 3; i++) peindre(c, pts(i * 2.0944 - .15, (i + 1) * 2.0944 + .15), l * .95, teinte, { hauteur: i ? 2 : 9, alpha: Math.min(1, k * 2.5) })
}

/** Points faufilés le long d'un chemin droit : le fil plonge, ressort, plonge. */
export function faufiler(c: CanvasRenderingContext2D, a: P, b: P, l: number, teinte: string, part: number) {
  const point = 13, vide = 6, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / (L || 1), uy = (b[1] - a[1]) / (L || 1)
  for (let s = 0; s < L * part; s += point + vide) {
    const e = Math.min(L, s + point)
    if (e - s < 4) break
    c.fillStyle = 'rgb(30 22 4 / .34)'
    for (const k of [s, e]) { c.beginPath(); c.arc(a[0] + ux * k, a[1] + uy * k, l * .52, 0, 7); c.fill() }
    peindre(c, [[a[0] + ux * s, a[1] + uy * s], [a[0] + ux * (s + e) / 2 - uy * .6, a[1] + uy * (s + e) / 2 - .6], [a[0] + ux * e, a[1] + uy * e]], l, teinte, { hauteur: 1.6 })
  }
}
