/** Modes propres d'une plaque de métal libre sur ses bords (carrée, ronde ou octogonale), méthode de Ritz :
 *  on cherche les formes qui rendent l'énergie de flexion stationnaire parmi des produits de polynômes de Legendre.
 *  Longueur unité : la demi-largeur de la plaque. Les bords libres sont naturels, donc rien à imposer. */
export type Forme = 'carree' | 'ronde' | 'tour'
export type Doigt = { x: number; y: number; /** appui, de 0 à 1 */ s: number }
export type Modes = { n: number; w2: Float64Array; /** n grilles de COTE × COTE, chaque mode de moyenne quadratique 1 */ table: Float32Array }
export type Reponse = { re: Float32Array; im: Float32Array; /** proche de 0 entre deux résonances, 1 et plus dessus */ eclat: number }

export const COTE = 128
/** hertz par unité de pulsation : une plaque d'acier de 24 cm, épaisse d'un millimètre */
export const HERTZ = 16.343
const NU = .3, ORDRE = 10, PLAFOND = 132, AMORTI = .007, DEGRE = 10, T8 = Math.SQRT2 - 1

/** distance signée au bord, négative sur la plaque */
export function bord(f: Forme, x: number, y: number) {
  const a = Math.abs(x), b = Math.abs(y)
  return f === 'ronde' ? Math.hypot(a, b) - 1 : f === 'carree' ? Math.max(a, b) - 1 : Math.max(a, b, (a + b) * Math.SQRT1_2) - 1
}
const demiHauteur = (f: Forme, x: number) => f === 'carree' ? 1 : f === 'ronde' ? Math.sqrt(1 - x * x) : Math.min(1, 1 + T8 - x)

/** polynômes de Legendre normés et leurs deux dérivées, degrés 0 à 2·ORDRE-1 */
function legendre(x: number) {
  const n = 2 * ORDRE, p = [1, x], d = [0, 1], s = [0, 0]
  for (let k = 1; k < n - 1; k++) {
    p[k + 1] = ((2 * k + 1) * x * p[k] - k * p[k - 1]) / (k + 1)
    d[k + 1] = d[k - 1] + (2 * k + 1) * p[k]; s[k + 1] = s[k - 1] + (2 * k + 1) * d[k]
  }
  return [p, d, s].map(l => l.map((v, k) => v * Math.sqrt(k + .5)))
}
function gauss(n: number) {
  return Array.from({ length: n }, (_, i) => {
    let x = Math.cos(Math.PI * (i + .75) / (n + .5)), d = 1
    for (let t = 0; t < 8; t++) { let a = 1, b = x; for (let k = 1; k < n; k++) [a, b] = [b, ((2 * k + 1) * x * b - k * a) / (k + 1)]; d = n * (x * b - a) / (x * x - 1); x -= b / d }
    return [(x + 1) / 2, 1 / ((1 - x * x) * d * d)] // ramené sur [0, 1]
  })
}

/** valeurs et vecteurs propres d'une matrice symétrique, rotations de Jacobi ; vecteurs en lignes */
function* jacobi(a: Float64Array[], n: number): Generator<void, Float64Array[]> {
  const v = a.map((_, i) => Float64Array.from({ length: n }, (_, j) => +(i === j)))
  for (let tour = 0; tour < 14; tour++) {
    let hors = 0
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      const g = a[p][q]; if (Math.abs(g) < 1e-13 * Math.sqrt(Math.abs(a[p][p] * a[q][q])) + 1e-14) continue
      hors++
      const h = (a[q][q] - a[p][p]) / (2 * g), t = Math.sign(h || 1) / (Math.abs(h) + Math.sqrt(h * h + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c
      const P = a[p], Q = a[q], vp = v[p], vq = v[q]
      for (let k = 0; k < n; k++) { const x = P[k], y = Q[k]; P[k] = c * x - s * y; Q[k] = s * x + c * y; const z = vp[k], w = vq[k]; vp[k] = c * z - s * w; vq[k] = s * z + c * w }
      for (let k = 0; k < n; k++) { const r = a[k], x = r[p], y = r[q]; r[p] = c * x - s * y; r[q] = s * x + c * y }
    }
    if (!hors) break
    yield
  }
  return v
}

/** une famille de symétrie : parité en x, parité en y, et signe quand on échange x et y (0 : sans objet) */
type Famille = [number, number, number]
const FAMILLES: Famille[] = [[0, 0, 1], [0, 0, -1], [1, 1, 1], [1, 1, -1], [0, 1, 0]]

function* famille(f: Forme, [px, py, signe]: Famille, points: { x: number; y: number; p: number }[]) {
  // hors du carré, les produits de haut degré se ressemblent trop : on borne le degré total
  const base: [number, number][] = []
  for (let i = 0; i < ORDRE; i++) for (let j = 0; j < ORDRE; j++) if ((!signe || (signe > 0 ? j <= i : j < i)) && (f === 'carree' || i + j <= DEGRE)) base.push([2 * i + px, 2 * j + py])
  const n = base.length, m = points.length, B = base.map(() => new Float64Array(m)), A = base.map(() => new Float64Array(3 * m)), r1 = Math.sqrt(1 - NU * NU), r2 = Math.sqrt(2 * (1 - NU))
  points.forEach(({ x, y, p }, q) => {
    const X = legendre(x), Y = legendre(y), g = Math.sqrt(p)
    base.forEach(([i, j], k) => {
      const e = (a: number, b: number) => signe ? X[a][i] * Y[b][j] + signe * X[a][j] * Y[b][i] : X[a][i] * Y[b][j]
      const xx = e(2, 0), yy = e(0, 2)
      B[k][q] = g * e(0, 0); A[k][3 * q] = g * (xx + NU * yy); A[k][3 * q + 1] = g * r1 * yy; A[k][3 * q + 2] = g * r2 * e(1, 1)
    })
  })
  const produit = (M: Float64Array[]) => M.map((a, i) => { const l = new Float64Array(n); for (let j = 0; j <= i; j++) { const b = M[j]; let s = 0; for (let k = 0; k < a.length; k++) s += a[k] * b[k]; l[j] = s } return l })
  yield
  const L = produit(B); yield
  const K = produit(A); yield
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) K[j][i] = K[i][j]
  // Cholesky de la masse, puis K devient L⁻¹ K L⁻ᵀ
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = L[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j] }
  const descendre = (M: Float64Array[]) => { for (let i = 0; i < n; i++) { for (let k = 0; k < i; k++) { const l = L[i][k]; for (let j = 0; j < n; j++) M[i][j] -= l * M[k][j] } for (let j = 0; j < n; j++) M[i][j] /= L[i][i] } }
  const tourner = (M: Float64Array[]) => { for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const t = M[i][j]; M[i][j] = M[j][i]; M[j][i] = t } }
  descendre(K); tourner(K); descendre(K)
  const V = yield* jacobi(K, n), sortie: { w2: number; c: number[][] }[] = []
  for (let k = 0; k < n; k++) {
    const w2 = Math.max(0, K[k][k]); if (w2 > PLAFOND * PLAFOND) continue
    const v = V[k]; for (let i = n - 1; i >= 0; i--) { for (let j = i + 1; j < n; j++) v[i] -= L[j][i] * v[j]; v[i] /= L[i][i] }
    const c = Array.from({ length: 2 * ORDRE }, () => new Array<number>(2 * ORDRE).fill(0))
    base.forEach(([i, j], b) => { c[i][j] += v[b]; if (signe) c[j][i] += signe * v[b] })
    sortie.push({ w2: w2 < .01 ? 0 : w2, c })
    if (!signe) sortie.push({ w2: w2 < .01 ? 0 : w2, c: c.map((_, i) => c.map(l => l[i])) }) // la même, tournée d'un quart de tour
  }
  return sortie
}

/** Se calcule par petits morceaux : la page garde la main entre deux. */
export function* calculer(f: Forme): Generator<void, Modes> {
  const G = gauss(20), points: { x: number; y: number; p: number }[] = []
  const poser = (x: number, p: number) => { const h = demiHauteur(f, x); for (const [v, q] of G) points.push({ x, y: v * h, p: 4 * p * q * h }) }
  if (f === 'carree') for (const [u, p] of G) poser(u, p)
  if (f === 'ronde') for (const [u, p] of G) poser(Math.sin(u * Math.PI / 2), p * Math.PI / 2 * Math.cos(u * Math.PI / 2))
  if (f === 'tour') for (const [u, p] of G) { poser(u * T8, p * T8); poser(T8 + u * (1 - T8), p * (1 - T8)) }
  const aire = points.reduce((s, q) => s + q.p, 0), tous: { w2: number; c: number[][] }[] = []
  for (const g of FAMILLES) { tous.push(...yield* famille(f, g, points)); yield }
  tous.sort((a, b) => a.w2 - b.w2)
  const n = tous.length, NN = COTE * COTE, table = new Float32Array(n * NN), P = Array.from({ length: COTE }, (_, i) => legendre((2 * i + 1) / COTE - 1)[0]), norme = Math.sqrt(aire)
  // hors de la plaque, on répète la valeur du bord : la carte graphique interpole sans trou
  const source = new Int32Array(NN)
  for (let k = 0; k < NN; k++) {
    let i = k % COTE, j = Math.floor(k / COTE); const x = (2 * i + 1) / COTE - 1, y = (2 * j + 1) / COTE - 1
    for (let e = 1; bord(f, x * e, y * e) > -.4 / COTE && e > .5; e -= .004) { i = Math.round((x * e + 1) * COTE / 2 - .5); j = Math.round((y * e + 1) * COTE / 2 - .5) }
    source[k] = j * COTE + i; if (k % 2048 === 2047) yield
  }
  for (let k = 0; k < n; k++) {
    const c = tous[k].c, l = new Float32Array(NN)
    for (let i = 0; i < COTE; i++) {
      const q = c.map((_, b) => { let s = 0; for (let a = 0; a < c.length; a++) s += c[a][b] * P[i][a]; return s * norme })
      for (let j = 0; j < COTE; j++) { let s = 0; for (let b = 0; b < q.length; b++) s += q[b] * P[j][b]; l[j * COTE + i] = s }
    }
    for (let i = 0; i < NN; i++) table[k * NN + i] = l[source[i]]
    if (k % 4 === 3) yield
  }
  return { n, w2: Float64Array.from(tous, t => t.w2), table }
}

/** valeur d'un mode en un point, interpolée comme le fera la carte graphique */
export function lire(m: Modes, k: number, x: number, y: number) {
  const u = Math.min(COTE - 1.001, Math.max(0, (x + 1) * COTE / 2 - .5)), v = Math.min(COTE - 1.001, Math.max(0, (y + 1) * COTE / 2 - .5)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = k * COTE * COTE + j * COTE + i, t = m.table
  return (t[o] * (1 - a) + t[o + 1] * a) * (1 - b) + (t[o + COTE] * (1 - a) + t[o + COTE + 1] * a) * b
}

/** l'archet frotte le bord ; la vis tient le centre */
const ARCHET: Record<Forme, [number, number]> = { carree: [.985, .41], ronde: [.9, .39], tour: [.985, .23] }

/** Réponse de la plaque à une note. Chaque point tenu exerce la force qui l'empêche de bouger : un petit système linéaire, une ligne par doigt. */
export function repondre(m: Modes, forme: Forme, hz: number, doigts: Doigt[]): Reponse {
  const w = hz / HERTZ, tenus = [{ x: 0, y: 0, s: 1 }, ...doigts.filter(d => d.s > .01)], N = tenus.length, [ax, ay] = ARCHET[forme]
  const phi = tenus.map(d => Float64Array.from({ length: m.n }, (_, k) => lire(m, k, d.x, d.y))), phiA = Float64Array.from({ length: m.n }, (_, k) => lire(m, k, ax, ay))
  // 1 / (w0² (1 + i amorti) - w²), adimensionné par w²
  const gr = new Float64Array(m.n), gi = new Float64Array(m.n)
  for (let k = 0; k < m.n; k++) { const a = m.w2[k] / (w * w) - 1, b = AMORTI * (m.w2[k] / (w * w) + .02), d = a * a + b * b; gr[k] = a / d; gi[k] = -b / d }
  const somme = (p: Float64Array, q: Float64Array): [number, number] => { let r = 0, i = 0; for (let k = 0; k < m.n; k++) { const x = p[k] * q[k]; r += x * gr[k]; i += x * gi[k] } return [r, i] }
  // élimination de Gauss complexe avec pivot ; un doigt à peine posé est un ressort mou
  const M = phi.map((p, i) => [...phi.map((q, j) => { const v = somme(p, q); if (i === j) v[0] += 3 * (1 / tenus[i].s - 1); return v }), somme(p, phiA)])
  for (let c = 0; c < N; c++) {
    let piv = c; for (let r = c + 1; r < N; r++) if (Math.hypot(...M[r][c]) > Math.hypot(...M[piv][c])) piv = r
    const garde = M[c]; M[c] = M[piv]; M[piv] = garde
    const [pr, pi] = M[c][c], d = pr * pr + pi * pi + 1e-12
    for (let r = 0; r < N; r++) if (r !== c) { const [xr, xi] = M[r][c], fr = (xr * pr + xi * pi) / d, fi = (xi * pr - xr * pi) / d; for (let k = c; k <= N; k++) { const [yr, yi] = M[c][k]; M[r][k] = [M[r][k][0] - fr * yr + fi * yi, M[r][k][1] - fr * yi - fi * yr] } }
  }
  const F = M.map((l, i) => { const [pr, pi] = l[i], d = pr * pr + pi * pi + 1e-12, [xr, xi] = l[N]; return [(xr * pr + xi * pi) / d, (xi * pr - xr * pi) / d] })
  const re = new Float32Array(m.n), im = new Float32Array(m.n); let e = 0
  for (let k = 0; k < m.n; k++) { let r = phiA[k], i = 0; for (let j = 0; j < N; j++) { r -= F[j][0] * phi[j][k]; i -= F[j][1] * phi[j][k] } re[k] = r * gr[k] - i * gi[k]; im[k] = r * gi[k] + i * gr[k]; e += re[k] ** 2 + im[k] ** 2 }
  const moyenne = Math.sqrt(e) || 1
  for (let k = 0; k < m.n; k++) { re[k] /= moyenne; im[k] /= moyenne }
  return { re, im, eclat: moyenne * AMORTI }
}

/** Somme des modes en chaque point : partie réelle et partie imaginaire du mouvement, en moyenne quadratique 1. */
export function champ(m: Modes, r: Reponse, sortie: Float32Array) {
  const NN = COTE * COTE; sortie.fill(0)
  for (let k = 0; k < m.n; k++) {
    const a = r.re[k], b = r.im[k]; if (Math.abs(a) + Math.abs(b) < .002) continue
    for (let i = 0, o = k * NN; i < NN; i++) { const v = m.table[o + i]; sortie[2 * i] += a * v; sortie[2 * i + 1] += b * v }
  }
}

const NOTES = { fr: ['do', 'do♯', 'ré', 'ré♯', 'mi', 'fa', 'fa♯', 'sol', 'sol♯', 'la', 'la♯', 'si'], en: ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] }
/** 440 Hz : la3 en français, A4 en anglais */
export function nommer(hz: number, lang: 'fr' | 'en') { const n = Math.round(69 + 12 * Math.log2(hz / 440)); return NOTES[lang][n % 12] + (Math.floor(n / 12) - (lang === 'fr' ? 2 : 1)) }
