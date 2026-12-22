/** Ligne d'eau : équation d'onde à une dimension sur n points. Partagée par les boutons, les séparations de sections et les jauges. */
export class Onde {
  h: Float32Array
  v: Float32Array
  constructor(public n: number, public tension = .22, public amorti = .982, public rappel = .006) {
    this.h = new Float32Array(n); this.v = new Float32Array(n)
  }
  /** pousse la surface autour de x (0 à 1) */
  toucher(x: number, force: number, largeur = .04) {
    for (let i = 0; i < this.n; i++) { const d = (i / (this.n - 1) - x) / largeur; this.v[i] += force * Math.exp(-d * d) }
  }
  /** avance d'un pas ; renvoie l'énergie restante, pour s'arrêter quand l'eau est calme */
  pas() {
    const { h, v, n } = this
    let e = 0
    for (let i = 0; i < n; i++) {
      const g = h[i ? i - 1 : 1], d = h[i < n - 1 ? i + 1 : n - 2]
      v[i] = (v[i] + ((g + d) / 2 - h[i]) * this.tension - h[i] * this.rappel) * this.amorti
    }
    for (let i = 0; i < n; i++) { h[i] += v[i]; e += Math.abs(v[i]) + Math.abs(h[i]) * .02 }
    return e / n
  }
}
