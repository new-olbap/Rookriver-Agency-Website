import type { Lentille } from './lentille.ts'
import { VERRE } from './lentille.ts'
import type { Cadre } from './optique.ts'

/** La même lumière que la scène 3D, sans carte graphique : on suit chaque rayon en JavaScript et on compte où ils tombent. */
export type V3 = readonly [number, number, number]
/** dernier rayon suivi : sortie du verre (x, y) puis point touché sur la table (x, z) ; un seul tableau réutilisé, il en passe des dizaines de milliers par image */
export const R = new Float64Array(4)

/** Lampe `l`, point (x, y) au dos du flacon de demi-épaisseur `a`, pente (p, q). Rend la lumière transmise, 0 si le rayon se perd. */
export function suivreRayon(l: V3, a: number, x: number, y: number, p: number, q: number) {
  const ex = x - l[0], ey = y - l[1], ez = -a - l[2], d = Math.hypot(ex, ey, ez), m = Math.hypot(p, q, 1), c = (ex * p + ey * q + ez) / d / m
  if (c < .02) return 0
  const k = (Math.sqrt(1 - (1 - c * c) / VERRE / VERRE) - c / VERRE) / m, gx = ex / d / VERRE + k * p, gy = ey / d / VERRE + k * q, gz = ez / d / VERRE + k
  const rx = gx * VERRE, ry = gy * VERRE, r2 = 1 - rx * rx - ry * ry
  if (gz < .05 || r2 <= 0 || ry > -.01) return 0
  const fx = R[0] = x + gx * 2 * a / gz, fy = R[1] = y + gy * 2 * a / gz; if (fy < 0 || Math.abs(fx) > 2.7) return 0
  R[2] = fx - rx * fy / ry; R[3] = a - Math.sqrt(r2) * fy / ry
  return c
}

/** Dessine la tache dans un tampon de W x H pixels calé en haut sur la ligne `haut` du cadre. `teinte` : part de rouge, vert, bleu qui sort du parfum. */
export function peindre(px: Uint8ClampedArray, somme: Float32Array, W: number, H: number, haut: number, t: Lentille, l: V3, k: Cadre, teinte: V3) {
  const { points: P, taille: { a, m } } = t, v = m + 1; somme.fill(0); let n = 0
  for (let i = 0; i < P.length / 4; i++) {
    if (i % v === m || (i / v | 0) % v === m) continue // le bord d'une facette appartient à la suivante
    n++; const x = P[i * 4], y = P[i * 4 + 1], c = suivreRayon(l, a, x, y, P[i * 4 + 2], P[i * 4 + 3]); if (!c) continue
    const X = R[2], Z = R[3]; if (Z > 26) continue
    const u = l[1] / (l[1] - y), X0 = l[0] + (x - l[0]) * u, Z0 = l[2] + (-a - l[2]) * u // là où il serait tombé sans verre : le bleu s'en écarte un peu plus que le rouge
    for (let j = 0; j < 3; j++) {
      const s = 1 + (j - 1) * .009, z = Z0 + (Z - Z0) * s, e = k.f / (k.z - z), sx = k.w / 2 + k.cx + (X0 + (X - X0) * s) * e - .5, sy = k.h / 2 - k.cy + k.y * e - haut - .5
      const I = Math.floor(sx), J = Math.floor(sy); if (I < 0 || J < 0 || I >= W - 1 || J >= H - 1) continue
      const f = sx - I, g = sy - J, o = (J * W + I) * 3 + j, q = c * e * e * e * k.y / k.f // pixels par centimètre carré à cet endroit
      somme[o] += q * (1 - f) * (1 - g); somme[o + 3] += q * f * (1 - g); somme[o + W * 3] += q * (1 - f) * g; somme[o + W * 3 + 3] += q * f * g
    }
  }
  const [x0, x1, z0, z1] = t.taille.cible, gain = 1.9 * (x1 - x0) * (z1 - z0) / n
  const vu = (s: number, j: number) => { const e = somme[s] * gain; return 1 - Math.exp(-e * e / (e + .3) * teinte[j]) } // pied de courbe, comme sur une pellicule : les rayons isolés s'effacent
  for (let i = 0, o = 0, s = 0; i < W * H; i++, s += 3) { const r = vu(s, 0), v = vu(s + 1, 1), b = vu(s + 2, 2), a = Math.max(r, v, b, 1e-3) * 255; px[o++] = 65025 * r / a; px[o++] = 65025 * v / a; px[o++] = 65025 * b / a; px[o++] = a }
}
