import { DataTexture, LinearFilter, RepeatWrapping, RGBAFormat } from 'three'

/** Mémoire du cuivre. Colonnes = angle autour de la tour, lignes = hauteur. L'eau posée ruisselle, sèche, et laisse du vert-de-gris. */
export class Patine {
  L = 128; H = 256
  vert = new Float32Array(this.L * this.H)
  eau = new Float32Array(this.L * this.H)
  private lit = Float32Array.from({ length: this.L * this.H }, () => Math.random())
  private px = new Uint8Array(this.L * this.H * 4)
  tex = new DataTexture(this.px, this.L, this.H, RGBAFormat)
  active = 0
  constructor() {
    this.tex.wrapS = RepeatWrapping; this.tex.magFilter = this.tex.minFilter = LinearFilter
    // relief microscopique étiré à la verticale : c'est lui qui dessine les filets d'eau
    for (let k = 0; k < 3; k++) for (let y = 1; y < this.H; y++) for (let x = 0; x < this.L; x++) { const i = y * this.L + x; this.lit[i] = this.lit[i] * .35 + this.lit[i - this.L] * .65 }
    this.envoyer()
  }
  /** u : angle de 0 à 1, v : hauteur de 0 à 1, r : rayon en cellules */
  mouiller(u: number, v: number, r = 4, force = .5) {
    const cx = u * this.L, cy = v * this.H
    for (let y = Math.max(0, Math.floor(cy - r * 1.4)); y < Math.min(this.H, cy + r * 1.4); y++) for (let k = Math.floor(cx - r); k < cx + r; k++) {
      const d = Math.hypot((k - cx) / r, (y - cy) / (r * 1.4)); if (d > 1) continue
      const i = y * this.L + ((k % this.L) + this.L) % this.L; this.eau[i] = Math.min(1.4, this.eau[i] + force * (1 - d))
    }
    this.active = 12
  }
  pas(dt: number) {
    if (this.active <= 0) return
    this.active -= dt
    const { L, H, eau, vert, lit } = this, chute = Math.min(.9, dt * 26), sec = Math.exp(-dt * .42)
    for (let y = 1; y < H; y++) for (let x = 0; x < L; x++) {
      const i = y * L + x, e = eau[i]; if (e < .003) { eau[i] = 0; continue }
      const f = e * chute * (e > .06 ? 1 : .12) * .8
      // l'eau choisit le plus creux de ses trois voisins du dessous
      let b = i - L; const g = y * L - L + (x + L - 1) % L, d = y * L - L + (x + 1) % L
      if (lit[g] < lit[b]) b = g; if (lit[d] < lit[b]) b = d
      eau[i] = (e - f) * sec; eau[b] = Math.min(1.4, eau[b] + f)
      vert[i] = Math.min(1, vert[i] + e * dt * .30)
    }
    this.envoyer()
  }
  envoyer() {
    for (let i = 0; i < this.vert.length; i++) { this.px[i * 4] = this.vert[i] * 255; this.px[i * 4 + 1] = Math.min(1, this.eau[i]) * 255; this.px[i * 4 + 3] = 255 }
    this.tex.needsUpdate = true
  }
  /** 64 x 128 cellules sur 8 bits : environ 11 ko une fois en texte */
  ecrire() {
    let s = ''
    for (let y = 0; y < this.H; y += 2) for (let x = 0; x < this.L; x += 2) s += String.fromCharCode(Math.round(this.vert[y * this.L + x] * 255))
    return btoa(s)
  }
  lire(b64: string) {
    const s = atob(b64); if (s.length !== this.L * this.H / 4) return
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.L; x++) this.vert[y * this.L + x] = s.charCodeAt((y >> 1) * this.L / 2 + (x >> 1)) / 255
    this.envoyer()
  }
  effacer() { this.vert.fill(0); this.eau.fill(0); this.envoyer() }
}
