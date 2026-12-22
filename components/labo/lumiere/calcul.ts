/** Le calcul à l'envers : du mot voulu à la forme de l'eau. Unités : mètres. x va vers la droite, y vers le bord du fond, z vers le haut. */
export const INDICE = 1.333, LARGE = 3.2, LONG = 2, NX = 512, NY = 256
/** la surface est calculée pour ce soleil et cette profondeur, et pour eux seuls */
export const REGLAGE = { profondeur: 1, soleil: 72 }
/** direction horizontale dans laquelle va la lumière : elle entre par la gauche, un peu à contre-jour */
export const AZIMUT = [.96, -.28] as const

type V3 = [number, number, number]
export const rayon = (soleil: number): V3 => { const a = soleil * Math.PI / 180; return [Math.cos(a) * AZIMUT[0], Math.cos(a) * AZIMUT[1], -Math.sin(a)] }
/** loi de Descartes ; la surface z = h(x, y) est donnée par ses deux pentes */
export function plier(s: V3, px: number, py: number, n = INDICE): V3 {
  const l = 1 / Math.hypot(px, py, 1), a = -px * l, b = -py * l, c = -(a * s[0] + b * s[1] + l * s[2]), k = c / n - Math.sqrt(1 - (1 - c * c) / (n * n))
  return [s[0] / n + k * a, s[1] / n + k * b, s[2] / n + k * l]
}
/** où tombe un rayon entré dans une eau plate, compté depuis son point d'entrée */
export const decalage = (soleil: number, profondeur: number) => { const r = plier(rayon(soleil), 0, 0); return [-r[0] / r[2] * profondeur, -r[1] / r[2] * profondeur] as const }

/** Transformée en cosinus rapide (Makhoul) sur n points, n puissance de 2. */
function cosinus(n: number) {
  const re = new Float64Array(n), im = new Float64Array(n), c = new Float64Array(n), s = new Float64Array(n), cq = new Float64Array(n), sq = new Float64Array(n), rev = new Uint16Array(n), bits = Math.log2(n)
  for (let i = 0; i < n; i++) { c[i] = Math.cos(2 * Math.PI * i / n); s[i] = Math.sin(2 * Math.PI * i / n); cq[i] = Math.cos(Math.PI * i / 2 / n); sq[i] = Math.sin(Math.PI * i / 2 / n); let r = 0; for (let b = 0; b < bits; b++) r |= (i >> b & 1) << bits - 1 - b; rev[i] = r }
  const fourier = (sens: number) => {
    for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t } }
    for (let m = 1; m < n; m *= 2) for (let k = 0, p = n / 2 / m; k < m; k++) { const wr = c[k * p], wi = sens * s[k * p]; for (let i = k; i < n; i += 2 * m) { const j = i + m, a = re[j] * wr - im[j] * wi, b = re[j] * wi + im[j] * wr; re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b } }
  }
  return {
    aller(t: Float64Array, o: number, pas: number) {
      for (let i = 0; i < n / 2; i++) { re[i] = t[o + 2 * i * pas]; re[n - 1 - i] = t[o + (2 * i + 1) * pas] }
      im.fill(0); fourier(-1)
      for (let i = 0; i < n; i++) t[o + i * pas] = re[i] * cq[i] + im[i] * sq[i]
    },
    retour(t: Float64Array, o: number, pas: number) {
      for (let i = 0; i < n; i++) { const a = t[o + i * pas], b = i ? t[o + (n - i) * pas] : 0; re[i] = (a * cq[i] + b * sq[i]) / n; im[i] = (a * sq[i] - b * cq[i]) / n }
      fourier(1)
      for (let i = 0; i < n / 2; i++) { t[o + 2 * i * pas] = re[i]; t[o + (2 * i + 1) * pas] = re[n - 1 - i] }
    },
  }
}
/** Résout Δu = f dans le rectangle, sans pente au bord ; f est remplacé par u, de moyenne nulle. */
export function poisson(nx: number, ny: number, dx: number, dy: number) {
  const X = cosinus(nx), Y = cosinus(ny), vx = Float64Array.from({ length: nx }, (_, i) => (2 * Math.cos(Math.PI * i / nx) - 2) / dx / dx), vy = Float64Array.from({ length: ny }, (_, j) => (2 * Math.cos(Math.PI * j / ny) - 2) / dy / dy)
  return (f: Float64Array) => {
    for (let j = 0; j < ny; j++) X.aller(f, j * nx, 1)
    for (let i = 0; i < nx; i++) Y.aller(f, i, nx)
    f[0] = 0; for (let k = 1; k < f.length; k++) f[k] /= vx[k % nx] + vy[k / nx | 0]
    for (let i = 0; i < nx; i++) Y.retour(f, i, nx)
    for (let j = 0; j < ny; j++) X.retour(f, j * nx, 1)
    return f
  }
}

/** Flou presque gaussien : trois moyennes glissantes dans chaque sens, bords prolongés. */
export function flou(a: Float64Array, nx: number, ny: number, rx: number, ry: number) {
  const passe = (n: number, autres: number, pas: number, saut: number, r: number) => {
    if (r < 1) return
    const l = new Float64Array(n)
    for (let k = 0; k < autres; k++) {
      const o = k * saut; for (let i = 0; i < n; i++) l[i] = a[o + i * pas]
      let s = 0; for (let i = -r; i <= r; i++) s += l[Math.min(n - 1, Math.max(0, i))]
      for (let i = 0; i < n; i++) { a[o + i * pas] = s / (2 * r + 1); s += l[Math.min(n - 1, i + r + 1)] - l[Math.max(0, i - r)] }
    }
  }
  for (let t = 0; t < 3; t++) { passe(nx, ny, 1, nx, rx); passe(ny, nx, nx, 1, ry) }
  return a
}
/** De 0 (rien) à 1 (plein trait) vers la lumière voulue au fond, de moyenne 1. Le mot reçoit `rapport` fois plus que ce qui l'entoure,
 *  et cette lumière est prise tout près de lui (`portee`, en mètres) : l'eau n'a besoin que de faibles pentes. */
export function viser(masque: ArrayLike<number>, rapport = 10, portee = .15, nx = NX, ny = NY, lx = LARGE, ly = LONG) {
  const b = Float64Array.from(masque, x => 1 + (rapport - 1) * x), l = flou(b.slice(), nx, ny, Math.round(portee * nx / lx), Math.round(portee * ny / ly))
  let m = 0; for (let i = 0; i < b.length; i++) m += (b[i] /= l[i]) / b.length
  return b.map(x => x / m)
}

/** Cherche la surface qui transporte une lumière uniforme vers `cible`. Environ une demi-seconde de calcul : à lancer hors du fil principal.
 *  D'abord sur une grille deux fois plus lâche, puis sur la vraie pour les bords des lettres.
 *  1. équation de Monge-Ampère : le rayon entré en x doit arriver en x + ∇φ, avec det(1 + D²φ) = 1 / cible(x + ∇φ). Chaque étape est une équation de Poisson.
 *  2. Descartes à l'envers donne la pente exacte en chaque point ; une dernière équation de Poisson en fait une hauteur. */
export function lentille(cible: Float64Array, nx = NX, ny = NY, lx = LARGE, ly = LONG, etapes = [24, 6]): Float32Array<ArrayBuffer> {
  let depart: Float64Array | null = null
  if (etapes.length > 1) { // grille deux fois plus lâche : moyenne à l'aller, interpolation au retour
    const mx = nx / 2, my = ny / 2, c = new Float64Array(mx * my); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) c[(i >> 1) + (j >> 1) * mx] += cible[i + j * nx] / 4
    const p = transport(c, mx, my, lx, ly, etapes[0], null); depart = new Float64Array(nx * ny)
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = i >> 1, b = j >> 1, a2 = Math.min(mx - 1, Math.max(0, i % 2 ? a + 1 : a - 1)), b2 = Math.min(my - 1, Math.max(0, j % 2 ? b + 1 : b - 1)); depart[i + j * nx] = .5625 * p[a + b * mx] + .1875 * (p[a2 + b * mx] + p[a + b2 * mx]) + .0625 * p[a2 + b2 * mx] }
  }
  const phi = transport(cible, nx, ny, lx, ly, etapes[etapes.length - 1], depart)
  return dresser(phi, nx, ny, lx, ly)
}

function transport(cible: Float64Array, nx: number, ny: number, lx: number, ly: number, etapes: number, depart: Float64Array | null): Float64Array {
  const dx = lx / nx, dy = ly / ny, N = nx * ny, resoudre = poisson(nx, ny, dx, dy), phi = depart ?? new Float64Array(N), f = new Float64Array(N)
  const v = (a: Float64Array, i: number, j: number) => a[(i < 0 ? 0 : i >= nx ? nx - 1 : i) + nx * (j < 0 ? 0 : j >= ny ? ny - 1 : j)]
  const lire = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; return (v(cible, i, j) * (1 - a) + v(cible, i + 1, j) * a) * (1 - b) + (v(cible, i, j + 1) * (1 - a) + v(cible, i + 1, j + 1) * a) * b }
  for (let e = 0; e < etapes; e++) {
    let m = 0
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
      const c = phi[k], g = v(phi, i - 1, j), d = v(phi, i + 1, j), b = v(phi, i, j - 1), h = v(phi, i, j + 1)
      const a = 1 + (g + d - 2 * c) / dx / dx, q = 1 + (b + h - 2 * c) / dy / dy, xy = (v(phi, i + 1, j + 1) - v(phi, i - 1, j + 1) - v(phi, i + 1, j - 1) + v(phi, i - 1, j - 1)) / 4 / dx / dy
      m += f[k] = Math.sqrt(a * a + q * q + 2 * xy * xy + 2 / lire(i + (d - g) / 2 / dx / dx, j + (h - b) / 2 / dy / dy)) - 2
    }
    m /= N; for (let k = 0; k < N; k++) f[k] -= m
    resoudre(f); phi.set(f)
  }
  return phi
}

function dresser(phi: Float64Array, nx: number, ny: number, lx: number, ly: number): Float32Array<ArrayBuffer> {
  const dx = lx / nx, dy = ly / ny, N = nx * ny, resoudre = poisson(nx, ny, dx, dy), v = (a: Float64Array, i: number, j: number) => a[(i < 0 ? 0 : i >= nx ? nx - 1 : i) + nx * (j < 0 ? 0 : j >= ny ? ny - 1 : j)]
  const s = rayon(REGLAGE.soleil), [ox, oy] = decalage(REGLAGE.soleil, REGLAGE.profondeur), px = new Float64Array(N), py = new Float64Array(N), h = new Float64Array(N)
  for (let tour = 0; tour < 2; tour++) {
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
      const x = (v(phi, i + 1, j) - v(phi, i - 1, j)) / 2 / dx + ox, y = (v(phi, i, j + 1) - v(phi, i, j - 1)) / 2 / dy + oy, z = -REGLAGE.profondeur - h[k], l = INDICE / Math.hypot(x, y, z), w = z * l - s[2]
      px[k] = -(x * l - s[0]) / w; py[k] = -(y * l - s[1]) / w
    }
    // la divergence s'écrit sur les faces des mailles ; rien ne traverse le bord
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) h[k] = ((i < nx - 1 ? (px[k] + px[k + 1]) / 2 : 0) - (i ? (px[k] + px[k - 1]) / 2 : 0)) / dx + ((j < ny - 1 ? (py[k] + py[k + nx]) / 2 : 0) - (j ? (py[k] + py[k - nx]) / 2 : 0)) / dy
    resoudre(h)
  }
  return Float32Array.from(h)
}

/** Lance quatre rayons par maille à travers la surface et compte ce qui arrive au fond (même grille que la surface, décalée comme dans une eau plate ; 1 = lumière d'une eau plate). Sert au contrôle et à la version sans carte graphique. */
export function eclairer(h: ArrayLike<number>, o: { nx?: number; ny?: number; lx?: number; ly?: number; profondeur?: number; soleil?: number; finesse?: number; vague?: (x: number, y: number) => readonly [number, number, number]; recentrer?: boolean } = {}) {
  const { nx = NX, ny = NY, lx = LARGE, ly = LONG, profondeur = 1, soleil = 72, finesse = 2, vague, recentrer = true } = o, dx = lx / nx, dy = ly / ny, s = rayon(soleil), d = recentrer ? decalage(soleil, profondeur) : [0, 0], fond = new Float32Array(nx * ny)
  const v = (i: number, j: number) => h[(i < 0 ? 0 : i >= nx ? nx - 1 : i) + nx * (j < 0 ? 0 : j >= ny ? ny - 1 : j)]
  const pente = (i: number, j: number) => [(v(i + 1, j) - v(i - 1, j)) / 2 / dx, (v(i, j + 1) - v(i, j - 1)) / 2 / dy, v(i, j)]
  for (let j = 0; j < ny * finesse; j++) for (let i = 0; i < nx * finesse; i++) {
    const x = (i + .5) / finesse - .5, y = (j + .5) / finesse - .5, a = Math.floor(x), b = Math.floor(y), u = x - a, w = y - b, p = pente(a, b), q = pente(a + 1, b), r = pente(a, b + 1), t = pente(a + 1, b + 1), m = [0, 1, 2].map(c => (p[c] * (1 - u) + q[c] * u) * (1 - w) + (r[c] * (1 - u) + t[c] * u) * w)
    if (vague) vague((x + .5) * dx, (y + .5) * dy).forEach((z, c) => { m[c] += z })
    const e = plier(s, m[0], m[1]), l = -(profondeur + m[2]) / e[2], X = x + (e[0] * l - d[0]) / dx, Y = y + (e[1] * l - d[1]) / dy, I = Math.floor(X), J = Math.floor(Y), A = X - I, B = Y - J
    for (const [k, n, z] of [[I, J, (1 - A) * (1 - B)], [I + 1, J, A * (1 - B)], [I, J + 1, (1 - A) * B], [I + 1, J + 1, A * B]]) if (k >= 0 && k < nx && n >= 0 && n < ny) fond[k + n * nx] += z / finesse / finesse
  }
  return fond
}

export function correlation(a: ArrayLike<number>, b: ArrayLike<number>) {
  const n = a.length; let ma = 0, mb = 0, ab = 0, aa = 0, bb = 0
  for (let i = 0; i < n; i++) { ma += a[i] / n; mb += b[i] / n }
  for (let i = 0; i < n; i++) { const x = a[i] - ma, y = b[i] - mb; ab += x * y; aa += x * x; bb += y * y }
  return ab / Math.sqrt(aa * bb)
}
