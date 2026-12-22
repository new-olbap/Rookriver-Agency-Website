/** Calcule un verre qui écrit : on donne un mot, on obtient l'inclinaison de chaque point du dos du flacon.
 *  1. Le mot se diffuse comme un parfum dans une pièce, jusqu'à disparaître (équation de la diffusion).
 *  2. On passe le film à l'envers : une lumière répartie également se rassemble dans les lettres (Gastner et Newman, 2004).
 *  3. Pour chaque point du verre, la loi de Descartes donne la pente qui envoie son rayon au bon endroit.
 *  Le mot n'est donc dessiné nulle part : il n'existe que dans des pentes. */

/** Un relief : demi-épaisseur du flacon, fenêtre taillée au dos, facettes, points par facette, lumière et zone écrite sur la table (cm). */
export type Taille = { a: number; larg: number; bas: number; haut: number; nx: number; ny: number; m: number; source: [number, number, number]; cible: [number, number, number, number] }
export type Lentille = { taille: Taille; /** position (x, y) au dos puis pentes (p, q), par sommet */ points: Float32Array; index: Uint32Array; /** pente moyenne de chaque facette */ facettes: Float32Array }

export const VERRE = 1.52
const pause = () => new Promise(f => setTimeout(f))

/** Déplace les points P (dans [0,1]²) d'une répartition uniforme vers la densité `encre` (W x H), par diffusion inversée. */
export async function rassembler(encre: Float32Array, W: number, H: number, P: Float32Array, photo?: (P: Float32Array, k: number, n: number) => void) {
  const base = (n: number) => {
    const c = new Float32Array(n * n), d = new Float32Array(n * n)
    for (let k = 0; k < n; k++) for (let x = 0; x < n; x++) { const a = Math.PI * k / n; c[k * n + x] = Math.cos(a * (x + .5)); d[k * n + x] = -a * Math.sin(a * (x + .5)) }
    return [c, d]
  }
  const [cx, dx] = base(W), [cy, dy] = base(H), A = new Float32Array(W * H), T = new Float32Array(W * H)
  for (let y = 0; y < H; y++) for (let m = 0; m < W; m++) { let v = 0; for (let x = 0; x < W; x++) v += encre[y * W + x] * cx[m * W + x]; T[y * W + m] = v * (m ? 2 : 1) / W }
  for (let n = 0; n < H; n++) for (let y = 0; y < H; y++) { const c = cy[n * H + y] * (n ? 2 : 1) / H; for (let m = 0; m < W; m++) A[n * W + m] += T[y * W + m] * c }

  const g = new Float32Array(W * H * 2), b0 = new Float32Array(W), b1 = new Float32Array(W), r = new Float32Array(W), rx = new Float32Array(W), ry = new Float32Array(W)
  /** champ de vitesse (gradient du logarithme de la densité) au temps t ; les hautes fréquences sont déjà éteintes quand t est grand */
  const champ = (t: number) => {
    const M = Math.min(W, Math.ceil(W / Math.PI * Math.sqrt(9 / t)) + 1), N = Math.min(H, Math.ceil(H / Math.PI * Math.sqrt(9 / t)) + 1)
    for (let y = 0; y < H; y++) {
      b0.fill(0, 0, M); b1.fill(0, 0, M); r.fill(0); rx.fill(0); ry.fill(0)
      for (let n = 0; n < N; n++) { const e = Math.exp(-((Math.PI * n / H) ** 2) * t), c = cy[n * H + y] * e, d = dy[n * H + y] * e; for (let m = 0; m < M; m++) { const a = A[n * W + m]; b0[m] += a * c; b1[m] += a * d } }
      for (let m = 0; m < M; m++) { const e = Math.exp(-((Math.PI * m / W) ** 2) * t), v = b0[m] * e, w = b1[m] * e, k = m * W; for (let x = 0; x < W; x++) { r[x] += v * cx[k + x]; rx[x] += v * dx[k + x]; ry[x] += w * cx[k + x] } }
      for (let x = 0, k = y * W * 2; x < W; x++) { const q = 1 / Math.max(r[x], 1e-3); g[k++] = rx[x] * q; g[k++] = ry[x] * q }
    }
  }
  const lire = (x: number, y: number, o: number) => {
    const X = Math.min(W - 1.001, Math.max(0, x - .5)), Y = Math.min(H - 1.001, Math.max(0, y - .5)), i = X | 0, j = Y | 0, u = X - i, v = Y - j, k = (j * W + i) * 2 + o
    return (g[k] * (1 - u) + g[k + 2] * u) * (1 - v) + (g[k + W * 2] * (1 - u) + g[k + W * 2 + 2] * u) * v
  }
  const n = P.length / 2, Q = new Float32Array(P.length)
  for (let i = 0; i < n; i++) { P[i * 2] *= W; P[i * 2 + 1] *= H }
  const borner = (v: number, h: number) => Math.min(h, Math.max(0, v))
  const pas = 52, t0 = .47 * Math.max(W, H) ** 2, raison = (.06 / t0) ** (1 / pas)
  let t = t0, vu = Date.now()
  for (let k = 0; k < pas; k++) {
    photo?.(P, k, pas)
    const t1 = t * raison, dt = t - t1
    champ(t); for (let i = 0; i < n; i++) { const x = P[i * 2], y = P[i * 2 + 1]; Q[i * 2] = borner(x + dt * .5 * lire(x, y, 0), W); Q[i * 2 + 1] = borner(y + dt * .5 * lire(x, y, 1), H) }
    champ(t - dt / 2); for (let i = 0; i < n; i++) { const x = Q[i * 2], y = Q[i * 2 + 1]; P[i * 2] = borner(P[i * 2] + dt * lire(x, y, 0), W); P[i * 2 + 1] = borner(P[i * 2 + 1] + dt * lire(x, y, 1), H) }
    t = t1
    if (Date.now() - vu > 10) { await pause(); vu = Date.now() } // laisse la page respirer
  }
  for (let i = 0; i < n; i++) { P[i * 2] /= W; P[i * 2 + 1] /= H }
  photo?.(P, pas, pas)
  return P
}

/** Mélange les facettes sans les envoyer trop loin : chacune garde une pente que l'on saurait tailler. */
function melange(nx: number, ny: number, dx: number, dy: number) {
  const o = Array.from({ length: nx * ny }, (_, i) => i)
  let g = 7
  const alea = (n: number) => { g = g * 48271 % 2147483647; return g % n }
  const pres = (a: number, b: number) => Math.abs(a % nx - b % nx) <= dx && Math.abs((a / nx | 0) - (b / nx | 0)) <= dy
  for (let k = 0; k < o.length * 40; k++) { const a = alea(o.length), b = alea(o.length); if (pres(a, o[b]) && pres(b, o[a])) [o[a], o[b]] = [o[b], o[a]] }
  return o
}

/** Pente (p, q) du verre au point (x, y) du dos pour que la lumière venue de `s` tombe en (tx, tz) sur la table. */
export function pente(x: number, y: number, a: number, s: readonly number[], tx: number, tz: number): [number, number] {
  let fx = x, fy = y * .5, gx = 0, gy = 0, gz = 1
  for (let i = 0; i < 24; i++) { // on cherche par où le rayon sort de la face avant ; l'amortissement évite l'oscillation près du flacon
    const ox = tx - fx, oy = -fy, oz = tz - a, d = Math.hypot(ox, oy, oz), l = d * VERRE, w = d / (d + 1.6 * a)
    gx = ox / l; gy = oy / l; gz = Math.sqrt(1 - gx * gx - gy * gy)
    fx += (x + gx * 2 * a / gz - fx) * w; fy += (y + gy * 2 * a / gz - fy) * w
  }
  const ix = x - s[0], iy = y - s[1], iz = -a - s[2], l = Math.hypot(ix, iy, iz), nz = VERRE * gz - iz / l
  return [(VERRE * gx - ix / l) / nz, (VERRE * gy - iy / l) / nz]
}

export async function tailler(encre: Float32Array, W: number, H: number, taille: Taille, photo?: Parameters<typeof rassembler>[4]): Promise<Lentille> {
  const { a, larg, bas, haut, nx, ny, m, source, cible: [x0, x1, z0, z1] } = taille, N = nx * ny, v = m + 1
  const ordre = melange(nx, ny, Math.max(1, Math.round(nx * .2)), Math.max(1, Math.round(ny * .2)))
  const P = new Float32Array(N * v * v * 2), points = new Float32Array(N * v * v * 4), index = new Uint32Array(N * m * m * 6), facettes = new Float32Array(N * 2)
  let k = 0, q = 0
  for (let f = 0; f < N; f++) {
    const c = ordre[f], b = f * v * v
    for (let j = 0; j < v; j++) for (let i = 0; i < v; i++, k++) {
      P[k * 2] = (c % nx + i / m) / nx; P[k * 2 + 1] = ((c / nx | 0) + j / m) / ny
      points[k * 4] = ((f % nx + i / m) / nx - .5) * larg; points[k * 4 + 1] = bas + ((f / nx | 0) + j / m) / ny * (haut - bas)
      if (i < m && j < m) { const s = b + j * v + i; index.set([s, s + 1, s + v, s + 1, s + v + 1, s + v], q); q += 6 }
    }
  }
  await rassembler(encre, W, H, P, photo)
  for (let i = 0; i < k; i++) {
    const [p, r] = pente(points[i * 4], points[i * 4 + 1], a, source, x0 + P[i * 2] * (x1 - x0), z0 + P[i * 2 + 1] * (z1 - z0))
    points[i * 4 + 2] = p; points[i * 4 + 3] = r
    const f = i / (v * v) | 0; facettes[f * 2] += p / (v * v); facettes[f * 2 + 1] += r / (v * v)
  }
  return { taille, points, index, facettes }
}
