/** Les lettres deviennent des champs de distance, leur bloc commun devient une surface. Rien ici ne touche au navigateur : tests/labo-initiales.test.ts s'en sert. */

/** côté des champs en pixels ; ils couvrent 2 unités de large, x de -1 à 1 et y de -0,5 à 1,5. Une lettre va de y = 0 à y = 1. */
export const N = 512
/** largeur du chanfrein, épaisseur du socle */
export const BISEAU = .014, SOCLE = .085
export type Champ = { /** distance signée, négative dedans, au net puis usée */ net: Float32Array; flou: Float32Array; /** demi-largeur */ demi: number; n: number }

/** Carré de la distance au plus proche pixel de départ (deux passes de paraboles). D porte la mise de départ. */
function etendre(D: Float64Array, n: number) {
  const f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1)
  const passe = (o: number, pas: number) => {
    for (let q = 0; q < n; q++) f[q] = D[o + q * pas]
    let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity
    for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r) } while (s <= z[k] && --k > -1); v[++k] = q; z[k] = s; z[k + 1] = Infinity }
    for (let q = k = 0; q < n; q++) { while (z[k + 1] < q) k++; D[o + q * pas] = (q - v[k]) ** 2 + f[v[k]] }
  }
  for (let x = 0; x < n; x++) passe(x, n)
  for (let y = 0; y < n; y++) passe(y * n, 1)
  return D
}

/** Trois moyennes glissantes de suite valent presque une gaussienne. */
function flouter(d: Float32Array, n: number, r: number) {
  const ligne = new Float32Array(n), borne = (q: number) => q < 0 ? 0 : q >= n ? n - 1 : q, s = d.slice()
  const passe = (o: number, pas: number) => {
    for (let q = 0; q < n; q++) ligne[q] = s[o + q * pas]
    let t = 0; for (let q = -r; q <= r; q++) t += ligne[borne(q)]
    for (let q = 0; q < n; q++) { s[o + q * pas] = t / (2 * r + 1); t += ligne[borne(q + r + 1)] - ligne[borne(q - r)] }
  }
  for (let i = 0; i < 3; i++) { for (let x = 0; x < n; x++) passe(x, n); for (let y = 0; y < n; y++) passe(y * n, 1) }
  return s
}

/** Le taux de couverture de chaque pixel (0 à 1, première ligne en bas) place le bord plus finement que la grille. */
export function champ(couverture: ArrayLike<number>, n = N): Champ {
  const dehors = new Float64Array(n * n), dedans = new Float64Array(n * n), d = new Float32Array(n * n), INF = 1e12
  for (let i = 0; i < n * n; i++) { const a = couverture[i]; dehors[i] = a >= 1 ? 0 : a <= 0 ? INF : Math.max(0, .5 - a) ** 2; dedans[i] = a <= 0 ? 0 : a >= 1 ? INF : Math.max(0, a - .5) ** 2 }
  etendre(dehors, n); etendre(dedans, n)
  let demi = 0
  for (let i = 0; i < n * n; i++) { d[i] = (Math.sqrt(dehors[i]) - Math.sqrt(dedans[i])) * 2 / n; if (d[i] < 0) demi = Math.max(demi, Math.abs((i % n + .5) * 2 / n - 1)) }
  return { net: flouter(d, n, Math.round(n / 256)), flou: flouter(d, n, Math.round(n * .021)), demi, n }
}
/** le bloc brut, avant la taille : un carré plein */
export function brut(n = N) { return champ(Float32Array.from({ length: n * n }, (_, i) => { const x = Math.abs((i % n + .5) * 2 / n - 1), y = (Math.floor(i / n) + .5) * 2 / n - .5; return +(x < .42 && y > 0 && y < 1) }), n) }

/** La matière commune : le plus grand des deux champs, arête cassée au ciseau ou roulée par l'eau ; le dernier terme garde aux traits usés de quoi tenir. Même formule dans le nuanceur. */
export function commun(a: number, b: number, usure: number) {
  const k = .18 * usure + 1e-4, h = Math.max(k - Math.abs(a - b), 0)
  return Math.max(Math.max(a, b) + h * h / (4 * k), (a + b + BISEAU) * Math.SQRT1_2) - .03 * usure
}
export const lire = (c: Champ, i: number, usure: number) => c.net[i] + (c.flou[i] - c.net[i]) * usure

/** Au plus profond de chaque rang : négatif s'il porte de la matière. */
export function profil(c: Champ, usure = 0) {
  const p = new Float32Array(c.n).fill(9)
  for (let i = 0; i < p.length * c.n; i++) { const v = lire(c, i, usure), j = Math.floor(i / c.n); if (v < p[j]) p[j] = v }
  return p
}
/** De combien le bloc usé descend pour reposer sur le socle. */
export function descente(pa: ArrayLike<number>, pb: ArrayLike<number>, usure: number) {
  const n = pa.length; for (let j = 0; j < n; j++) if (commun(pa[j], pb[j], usure) < 0) return Math.min(.25, Math.max(0, (j + .5) * 2 / n - .5))
  return 0
}
/** Part de la hauteur où une lettre a de la matière et pas l'autre : [ce qui manque à cause de a, à cause de b]. */
export function trous(a: Champ, b: Champ): [number, number] {
  const pa = profil(a), pb = profil(b), h = a.n / 2; let x = 0, y = 0
  for (let j = 0; j < pa.length; j++) { if (pb[j] < -.004 && pa[j] >= 0) x++; if (pa[j] < -.004 && pb[j] >= 0) y++ }
  return [x / h, y / h]
}
/** Part du volume qui ne tient ni au socle ni au reste. */
export function flottant(a: Champ, b: Champ) {
  const m = 64, pas = a.n / m, S = new Uint8Array(m ** 3), pile: number[] = []; let plein = 0, tenu = 0
  const v = (c: Champ, i: number, j: number) => c.net[Math.floor((j + .5) * pas) * c.n + Math.floor((i + .5) * pas)]
  for (let j = 0; j < m; j++) for (let k = 0; k < m; k++) if (v(b, k, j) < 0) for (let i = 0; i < m; i++) if (v(a, i, j) < 0) { const q = (j * m + k) * m + i; S[q] = 1; plein++; if (j <= m / 4 + 1) { S[q] = 2; pile.push(q) } }
  while (pile.length) { const q = pile.pop()!; tenu++; for (const d of [1, -1, m, -m, m * m, -m * m]) if (S[q + d] === 1) { S[q + d] = 2; pile.push(q + d) } }
  return plein ? 1 - tenu / plein : 0
}

/** Cubes à facettes sans table : dans chaque cube, les arêtes traversées sont reliées face par face, puis chaque boucle est remplie.
 *  Deux cubes voisins relient leur face commune de la même façon, donc le maillage est toujours fermé. */
export function mailler(a: Champ, b: Champ, usure = 0, rangs = 96) {
  const pas = 1 / rangs, bord = Math.max(a.demi, b.demi, (a.demi + b.demi) * Math.SQRT1_2) + .07, n = a.n, bas = descente(profil(a, usure), profil(b, usure), usure)
  const nx = Math.ceil(2 * bord / pas) + 4, nz = nx, ny = Math.ceil((1 + SOCLE) / pas) + 5, X = (i: number) => (i - (nx - 1) / 2) * pas, Y = (j: number) => -SOCLE + (j - 1.5) * pas
  const echantillon = (c: Champ, u: number, y: number) => {
    const p = Math.min(n - 1.001, Math.max(0, (u + 1) * n / 2 - .5)), q = Math.min(n - 1.001, Math.max(0, (y + .5) * n / 2 - .5)), i = Math.floor(p), j = Math.floor(q), f = p - i, g = q - j, o = j * n + i
    return (lire(c, o, usure) * (1 - f) + lire(c, o + 1, usure) * f) * (1 - g) + (lire(c, o + n, usure) * (1 - f) + lire(c, o + n + 1, usure) * f) * g
  }
  const A = new Float32Array(nx * ny), B = new Float32Array(nz * ny), F = new Float32Array(nx * ny * nz), au = (i: number, j: number, k: number) => (k * ny + j) * nx + i
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { A[j * nx + i] = echantillon(a, X(i), Y(j) + bas); B[j * nx + i] = echantillon(b, -X(i), Y(j) + bas) }
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = Math.abs(X(i)), z = Math.abs(X(k)), o = Math.max(x, z, (x + z) * Math.SQRT1_2) - bord, h = Math.abs(Y(j) + SOCLE / 2 - .003) - SOCLE / 2 - .003
    F[au(i, j, k)] = Math.min(commun(A[j * nx + i], B[j * nx + k], usure), Math.max(o, h, (o + h + .02) * Math.SQRT1_2))
  }
  const sommets: number[] = [], faces: number[] = [], connu = new Map<number, number>(), saut = [1, nx, nx * ny]
  // un sommet par arête de la grille traversée par la surface
  const sommet = (g: number, axe: number) => {
    const cle = g * 3 + axe, deja = connu.get(cle); if (deja !== undefined) return deja
    const t = Math.min(.98, Math.max(.02, F[g] / (F[g] - F[g + saut[axe]]))), i = [g % nx, Math.floor(g / nx) % ny, Math.floor(g / nx / ny)]; i[axe] += t
    sommets.push(X(i[0]), Y(i[1]), X(i[2])); connu.set(cle, sommets.length / 3 - 1); return sommets.length / 3 - 1
  }
  const suite = new Map<number, number>()
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const g = au(i, j, k); let s = 0; for (let c = 0; c < 8; c++) if (F[g + (c & 1) + (c >> 1 & 1) * nx + (c >> 2) * nx * ny] < 0) s++
    if (!s || s === 8) continue
    suite.clear(); let double = false
    for (let axe = 0; axe < 3; axe++) for (let cote = 0; cote < 2; cote++) {
      const u = cote ? (axe + 1) % 3 : (axe + 2) % 3, v = 3 - axe - u, o = g + cote * saut[axe]
      // les quatre coins, dans le sens direct vu de l'extérieur du cube
      const q = [o, o + saut[u], o + saut[u] + saut[v], o + saut[v]], dedans = q.map(x => F[x] < 0), ar = [sommetDe(0), sommetDe(1), sommetDe(2), sommetDe(3)]
      function sommetDe(e: number) { const p = q[e], r = q[(e + 1) % 4]; return dedans[e] === dedans[(e + 1) % 4] ? -1 : sommet(Math.min(p, r), e % 2 ? v : u) }
      let n = 0
      // face ambiguë : chaque coin plein reste seul, règle identique des deux côtés de la face
      for (let e = 0; e < 4; e++) if (ar[e] >= 0 && !dedans[e]) { let f = (e + 1) % 4; while (ar[f] < 0) f = (f + 1) % 4; suite.set(ar[e], ar[f]); n++ }
      if (n > 1) double = true
    }
    while (suite.size) {
      const boucle: number[] = []; let p = suite.keys().next().value as number
      while (suite.has(p)) { boucle.push(p); const x = suite.get(p)!; suite.delete(p); p = x }
      if (double && boucle.length > 3) {
        const c = sommets.length / 3; for (let d = 0; d < 3; d++) sommets.push(boucle.reduce((t, x) => t + sommets[x * 3 + d], 0) / boucle.length)
        boucle.forEach((x, m) => faces.push(c, x, boucle[(m + 1) % boucle.length]))
      } else for (let m = 1; m < boucle.length - 1; m++) faces.push(boucle[0], boucle[m], boucle[m + 1])
    }
  }
  return { sommets, faces }
}

/** STL binaire en millimètres, posé à plat : la hauteur devient l'axe z des imprimantes. */
export function stl({ sommets, faces }: ReturnType<typeof mailler>, hauteur = 50) {
  let bas = Infinity, haut = -Infinity; for (let i = 1; i < sommets.length; i += 3) { bas = Math.min(bas, sommets[i]); haut = Math.max(haut, sommets[i]) }
  const e = hauteur / (haut - bas), t = faces.length / 3, d = new DataView(new ArrayBuffer(84 + t * 50)), S = (i: number) => [sommets[i * 3] * e, -sommets[i * 3 + 2] * e, (sommets[i * 3 + 1] - bas) * e]
  new TextEncoder().encode('Rook & River, initiales, mm').forEach((c, i) => d.setUint8(i, c)); d.setUint32(80, t, true)
  for (let f = 0; f < t; f++) {
    const [p, q, r] = [S(faces[f * 3]), S(faces[f * 3 + 1]), S(faces[f * 3 + 2])], u = q.map((x, i) => x - p[i]), v = r.map((x, i) => x - p[i])
    const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m) || 1
    ;[...m.map(x => x / l), ...p, ...q, ...r].forEach((x, i) => d.setFloat32(84 + f * 50 + i * 4, x, true))
  }
  return d.buffer
}
