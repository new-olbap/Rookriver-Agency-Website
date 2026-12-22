/** Surface d'eau vue du dessus : équation d'onde à deux dimensions sur une grille. Les bords absorbent, l'eau continue au-delà de l'écran. */
export class Onde2D {
  h: Float32Array<ArrayBuffer>
  private v: Float32Array
  private frein: Float32Array
  l: number
  m: number
  constructor(l: number, m: number) {
    const n = l * m
    this.l = l; this.m = m
    this.h = new Float32Array(n); this.v = new Float32Array(n)
    this.frein = Float32Array.from({ length: n }, (_, i) => { const x = i % l, y = i / l | 0, d = Math.min(x, y, l - 1 - x, m - 1 - y); return .9925 - .12 * Math.max(0, 1 - d / 10) ** 2 })
  }
  /** pousse la surface autour d'un point, en cases */
  toucher(x: number, y: number, force: number, rayon = 2.4) {
    const k = Math.ceil(rayon * 3), { l, m } = this, cx = Math.round(x), cy = Math.round(y)
    for (let j = Math.max(1, cy - k); j <= Math.min(m - 2, cy + k); j++) for (let i = Math.max(1, cx - k); i <= Math.min(l - 2, cx + k); i++) this.v[j * l + i] += force * Math.exp(-((i - x) ** 2 + (j - y) ** 2) / (rayon * rayon))
  }
  pas() {
    const { h, v, frein, l, m } = this
    for (let j = 1; j < m - 1; j++) for (let i = j * l + 1, f = i + l - 2; i < f; i++) v[i] = (v[i] + (h[i - 1] + h[i + 1] + h[i - l] + h[i + l] - 4 * h[i]) * .2) * frein[i]
    for (let i = 0; i < h.length; i++) h[i] += v[i]
  }
  lire(x: number, y: number) { const i = Math.round(x), j = Math.round(y); return i < 0 || j < 0 || i >= this.l || j >= this.m ? 0 : this.h[j * this.l + i] }
}
