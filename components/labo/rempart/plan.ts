// Du trait à la liste de pierres : calcul pur, sans carte graphique, testé par tests/labo-rempart.test.ts. Une unité vaut un mètre.
export type P = { x: number; z: number }
export type Pierre = 'calcaire' | 'granit' | 'brique'
export const DEMI = { x: 135, z: 95 }, EPAIS = 3.3, RAYON = 5, PAS = 16

/** hauteur d'un rang et longueur moyenne d'une pierre */
export const GABARITS: Record<Pierre, [number, number]> = { calcaire: [.88, 1.9], granit: [1.1, 2.3], brique: [.6, 1.3] }

export function hasard(a: number, b = 0, c = 0, d = 0) {
  let h = 0x2545f491; for (const k of [a, b, c, d]) { h = Math.imul(h ^ Math.floor(k), 0x5bd1e995); h ^= h >>> 15 }
  h = Math.imul(h ^ h >>> 13, 0x27d4eb2f); return ((h ^ h >>> 16) >>> 0) / 4294967296
}
const lisse = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const onde = (x: number, g: number) => { const i = Math.floor(x), f = lisse(0, 1, x - i); return hasard(i, g) * (1 - f) + hasard(i + 1, g) * f }

/* Le terrain. L'eau est à 0. Le même axe de rivière est écrit dans nuanceurs.ts. */
const axe = (x: number) => 22 - .38 * x + 13 * Math.sin(x * .03 + .9), pente = (x: number) => -.38 + .39 * Math.cos(x * .03 + .9)
/** distance à l'axe de la rivière ; l'eau s'arrête vers 9,3 m */
export const rive = (x: number, z: number) => Math.abs(z - axe(x)) / Math.hypot(1, pente(x))
/** le terrain sans son lit de rivière : c'est là que s'assoit le mur, ponts compris */
export function assise(x: number, z: number) {
  const h = 4 + 2 * Math.sin(x * .023 + .7) * Math.cos(z * .031 - .4) + 1.3 * Math.sin(x * .041 - z * .033 + 2) + 11 * Math.exp(-(((x + 104) / 40) ** 2) - ((z + 66) / 34) ** 2) + 7 * Math.exp(-(((x - 108) / 42) ** 2) - ((z - 78) / 30) ** 2)
  return 1.7 + (h - 1.7) * lisse(10, 48, rive(x, z))
}
export function sol(x: number, z: number) { const c = 1 - lisse(6.5, 12, rive(x, z)); return assise(x, z) * (1 - c) - 2.6 * c }

/* Le trait. */
export type Chemin = { x: Float64Array; z: Float64Array; n: number; pas: number; L: number; ferme: boolean; /** mètres retirés au début du trait quand la boucle est refermée */ depart: number }

export function douglasPeucker(p: P[], tol: number): P[] {
  if (p.length < 3) return p
  const garde = new Uint8Array(p.length), pile = [[0, p.length - 1]]; garde[0] = garde[p.length - 1] = 1
  while (pile.length) {
    const [a, b] = pile.pop()!, dx = p[b].x - p[a].x, dz = p[b].z - p[a].z, l2 = dx * dx + dz * dz
    let pire = tol, k = -1
    for (let i = a + 1; i < b; i++) {
      const t = l2 ? Math.min(1, Math.max(0, ((p[i].x - p[a].x) * dx + (p[i].z - p[a].z) * dz) / l2)) : 0, d = Math.hypot(p[i].x - p[a].x - t * dx, p[i].z - p[a].z - t * dz)
      if (d > pire) { pire = d; k = i }
    }
    if (k > 0) { garde[k] = 1; pile.push([a, k], [k, b]) }
  }
  return p.filter((_, i) => garde[i])
}
const longueur = (p: P[]) => p.reduce((l, q, i) => i ? l + Math.hypot(q.x - p[i - 1].x, q.z - p[i - 1].z) : 0, 0)

/** referme le trait s'il se recoupe ou revient près de son départ */
function boucler(p: P[]): { p: P[]; ferme: boolean; depart: number } {
  const cumul = [0]; for (let i = 1; i < p.length; i++) cumul[i] = cumul[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z)
  let mieux = 90, r: { p: P[]; ferme: boolean; depart: number } | null = null
  for (let i = 0; i + 1 < p.length; i++) for (let j = i + 2; j + 1 < p.length; j++) {
    const a = p[i], b = p[i + 1], c = p[j], d = p[j + 1], ux = b.x - a.x, uz = b.z - a.z, vx = d.x - c.x, vz = d.z - c.z, k = ux * vz - uz * vx; if (!k) continue
    const t = ((c.x - a.x) * vz - (c.z - a.z) * vx) / k, u = ((c.x - a.x) * uz - (c.z - a.z) * ux) / k
    if (t < 0 || t > 1 || u < 0 || u > 1) continue
    const depart = cumul[i] + t * Math.hypot(ux, uz), l = cumul[j] + u * Math.hypot(vx, vz) - depart
    if (l > mieux) { mieux = l; const x = { x: a.x + t * ux, z: a.z + t * uz }; r = { p: [x, ...p.slice(i + 1, j + 1), x], ferme: true, depart } }
  }
  const L = cumul[p.length - 1], ecart = Math.hypot(p[0].x - p[p.length - 1].x, p[0].z - p[p.length - 1].z)
  if (L > 90 && L > 1.15 * mieux && ecart < Math.max(14, .08 * L)) return { p: [...p, p[0]], ferme: true, depart: 0 }
  return r ?? { p, ferme: false, depart: 0 }
}
export function tracer(brut: P[], fini: boolean): Chemin {
  const net = douglasPeucker(brut.filter((q, i) => !i || q.x !== brut[i - 1].x || q.z !== brut[i - 1].z), 1.1), b = fini ? boucler(net) : { p: net, ferme: false, depart: 0 }
  const L0 = longueur(b.p), n = Math.max(2, Math.round(L0) + 1), rx = new Float64Array(n), rz = new Float64Array(n)
  for (let i = 0, k = 0, s = 0; i < n; i++) {
    const but = i / (n - 1) * L0; let l = 0
    while (k < b.p.length - 2 && s + (l = Math.hypot(b.p[k + 1].x - b.p[k].x, b.p[k + 1].z - b.p[k].z)) < but) { s += l; k++ }
    const q = b.p[k], w = b.p[Math.min(k + 1, b.p.length - 1)]; l = Math.hypot(w.x - q.x, w.z - q.z) || 1
    const t = Math.min(1, (but - s) / l); rx[i] = q.x + (w.x - q.x) * t; rz[i] = q.z + (w.z - q.z) * t
  }
  // une moyenne pondérée sur 6 m arrondit les angles du trait sans les déplacer
  const x = new Float64Array(n), z = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    let w = 0
    for (let k = -6; k <= 6; k++) { const g = Math.exp(-k * k / 11), j = b.ferme ? (i + k + 2 * (n - 1)) % (n - 1) : Math.min(n - 1, Math.max(0, i + k)); x[i] += rx[j] * g; z[i] += rz[j] * g; w += g }
    x[i] /= w; z[i] /= w
  }
  let L = 0; for (let i = 1; i < n; i++) L += Math.hypot(x[i] - x[i - 1], z[i] - z[i - 1])
  return { x, z, n, L, pas: L / (n - 1), ferme: b.ferme, depart: b.depart }
}
export type Repere = P & { tx: number; tz: number }
export function au(c: Chemin, s: number): Repere {
  if (c.ferme) s = (s % c.L + c.L) % c.L
  const u = Math.min(c.n - 1.001, Math.max(0, s / c.pas)), i = Math.floor(u), f = u - i, a = c.ferme ? (i - 1 + c.n - 1) % (c.n - 1) : Math.max(0, i - 1), b = c.ferme ? (i + 2) % (c.n - 1) : Math.min(c.n - 1, i + 2)
  const tx = c.x[b] - c.x[a], tz = c.z[b] - c.z[a], l = Math.hypot(tx, tz) || 1
  return { x: c.x[i] + (c.x[i + 1] - c.x[i]) * f, z: c.z[i] + (c.z[i + 1] - c.z[i]) * f, tx: tx / l, tz: tz / l }
}

/* La découpe : tours, pans, ponts, porte. */
type Arche = { s: number; y: number; r: number }
export type Decoupe = { tours: number[]; pans: [number, number][]; arches: Arche[]; porte: number | null }
const K = 8, LARGE_PORTE = 7
export function decouper(c: Chemin, fini: boolean): Decoupe {
  const N = c.n - 1, k = Math.round(K / c.pas), boucle = (i: number) => c.ferme ? (i % N + N) % N : i
  const virage = (i: number) => {
    if (!c.ferme && (i < k || i + k > N)) return 0
    const a = boucle(i - k), b = boucle(i + k), ux = c.x[i] - c.x[a], uz = c.z[i] - c.z[a], vx = c.x[b] - c.x[i], vz = c.z[b] - c.z[i]
    return Math.abs(Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz))
  }
  const v = Array.from({ length: N + 1 }, (_, i) => virage(i)), coins: number[] = []
  for (let i = 0; i <= (c.ferme ? N - 1 : N); i++) {
    if (v[i] < .6) continue
    let max = true; for (let j = -k; j <= k && max; j++) { const q = boucle(i + j); if (q >= 0 && q <= N && (v[q] > v[i] || v[q] === v[i] && j < 0)) max = false }
    if (max && (!coins.length || (i - coins[coins.length - 1]) * c.pas >= 14)) coins.push(i)
  }
  let ancres = coins.map(i => i * c.pas)
  if (c.ferme) { if (!ancres.length || (ancres[0] > 14 && c.L - ancres[ancres.length - 1] > 14)) ancres = [0, ...ancres]; else if (ancres.length > 1 && ancres[0] + c.L - ancres[ancres.length - 1] < 14) ancres.pop() }
  else ancres = [0, ...ancres.filter(s => s > 14 && (!fini || c.L - s > 14)), ...fini ? [c.L] : []]
  const tours: number[] = [], bornes = c.ferme ? [...ancres, ancres[0] + c.L] : fini ? ancres : [...ancres, c.L + 45]
  for (let i = 0; i + 1 < bornes.length; i++) for (let s = bornes[i]; s === bornes[i] || bornes[i + 1] - s >= 18; s += 45) tours.push(s)
  if (!c.ferme && fini) tours.push(c.L)
  const pans = tours.slice(0, c.ferme ? undefined : -1).map((s, i): [number, number] => [s, tours[i + 1] ?? tours[0] + c.L])
  if (!fini) pans.push([tours[tours.length - 1], c.L])
  // une arche tous les 9 m environ, là où le mur passe au-dessus de l'eau ; une tour tombée dans la rivière sert de pile
  const arches: Arche[] = []
  for (const [a, b] of pans) for (let s = a + RAYON, d = -1; s <= b - (fini ? RAYON : 0) + 1; s++) {
    const p = au(c, s), mouille = s <= b - (fini ? RAYON : 0) && rive(p.x, p.z) < 9.9
    if (mouille && d < 0) d = s
    if (!mouille && d >= 0) { const l = s - d, n = Math.max(1, Math.round(l / 8.8)), r = Math.min(3.4, l / n / 2 - .8); if (r > 1) for (let i = 0; i < n; i++) arches.push({ s: d + (i + .5) * l / n, y: .3, r }); d = -1 }
  }
  let porte: number | null = null
  if (fini) for (const [a, b] of [...pans].sort((p, q) => q[1] - q[0] - p[1] + p[0])) {
    if (b - a < 2 * (RAYON + LARGE_PORTE) + 2) break
    const s = [.5, .35, .65].map(t => a + (b - a) * t).find(s => s - a > RAYON + LARGE_PORTE && b - s > RAYON + LARGE_PORTE && [-9, 0, 9].every(d => { const p = au(c, s + d); return rive(p.x, p.z) > 13 }))
    if (s !== undefined) { porte = s; break }
  }
  return { tours, pans, arches, porte }
}

/* Les pierres. Chaque instance : position 3, lacet, taille 3, roulis, instant (mètres), rang, rangs en plus, seuil d'usure, teinte ou matière, place 0-1, genre, hasard. */
export const GENRE = { corps: 0, crete: 1, noyau: 2, eboulis: 3, fixe: 4, maison: 5 } as const
export const MATIERE = { blocage: 0, fente: 1, bois: 2, cuivre: 3, claire: 4, tuile: 5, vert: 6 } as const
/** au-delà, l'instant se lit en centièmes de seconde après la fermeture du mur */
export const APRES = 1e5
export type Lot = number[]
export type Lots = { pierres: Lot[]; blocs: Lot; octos: Lot; murs: Lot; toits: Lot }
export const lotsVides = (): Lots => ({ pierres: [[], [], [], []], blocs: [], octos: [], murs: [], toits: [] })
export const nombre = (l: Lots) => l.pierres.reduce((n, p) => n + p.length / PAS, 0)

export type Reglage = { front: number; fini: boolean; /** rangs voulus ; le dernier est retaillé pour tomber pile à la hauteur demandée */ rangs: number; /** rangs à poser, plus nombreux pendant que le mur descend */ cap: number; h: number; l: number; pierre: Pierre }

export function batir(c: Chemin, d: Decoupe, o: Reglage): Lots {
  const L = lotsVides(), { h, l } = o, R = Math.ceil(o.rangs), bout = c.ferme || o.fini ? Infinity : o.front
  const pierre = (...v: number[]) => { L.pierres[Math.floor(hasard(v[15] * 1e6, 7) * 4)].push(...v) }
  const breche = (s: number, g: number) => .08 + .92 * lisse(.42, .8, onde(s / 15, g) * .65 + onde(s / 6, g + 1) * .35)
  /** la pierre s'en va quand l'usure dépasse ce seuil : d'abord le haut des brèches, puis dessous, et quelques trous isolés */
  const usure = (r: number, n: number, b: number, g: number) => g < .035 ? .2 + g * 22 : Math.max(.03, (1 - (r + .1 + g * .8) / n) / b)
  const irregulier = o.pierre === 'granit' ? .5 : o.pierre === 'brique' ? .08 : .3

  function pan(id: number, a: number, b: number, extra: number, large: number, arches: Arche[], lieu: (s: number) => Repere, apres: number) {
    const fin = Math.min(b, bout); if (fin - a < .6) return
    const instant = (s: number) => apres ? APRES + apres + Math.abs(s - (a + b) / 2) * 2 : s, base0 = apres ? (() => { const p = lieu((a + b) / 2); return assise(p.x, p.z) })() : null, base = (p: P) => base0 ?? assise(p.x, p.z)
    const ep = (y: number) => large + 1.1 * Math.exp(-Math.max(0, y) / 1.5) + .045 * Math.max(0, 9 - y)
    for (let r = -7; r < o.cap + extra; r++) {
      let x = a - hasard(id, r, 1) * l, i = 0
      while (x < fin) {
        const g = hasard(id, r, ++i, 2), long = l * (1 + (g - .5) * 2 * irregulier), x0 = Math.max(a, x), x1 = Math.min(fin, x + long); x += long
        if (x1 - x0 < .25 || x > fin && bout < b) continue
        const p = lieu((x0 + x1) / 2), y0 = base(p), bas = y0 + r * h
        if (bas + h < sol(p.x, p.z) + .06) continue
        // l'ouverture mange les pierres qu'elle croise
        let morceaux: [number, number][] = [[x0, x1]]
        for (const v of arches) {
          const y = bas + h / 2 - v.y, m = y < 0 ? v.r : y < v.r + .55 ? Math.sqrt((v.r + .55) ** 2 - y * y) : 0
          if (m) morceaux = morceaux.flatMap(([u, w]): [number, number][] => w <= v.s - m || u >= v.s + m ? [[u, w]] : [[u, v.s - m], [v.s + m, w]].filter(([e, f]) => f - e > .2) as [number, number][])
        }
        for (const [u, w] of morceaux) {
          const s = (u + w) / 2, q = lieu(s), e = (hasard(id, r, i, 3) - .5) * (o.pierre === 'granit' ? .3 : .14), g2 = hasard(id, r, i, 4 + (u > x0 ? 1 : 0))
          pierre(q.x - q.tz * e, bas + h / 2, q.z + q.tx * e, Math.atan2(-q.tz, q.tx) + (g2 - .5) * .025, w - u - .07, h - .06, ep(r * h), 0, instant(s), r, extra, r < 0 ? 9 : usure(r, R + extra, breche(s, 3), g2), hasard(id, r, i, 6), s / c.L, GENRE.corps, g2)
          if (r > 1 && g2 < .3 && usure(r, R + extra, breche(s, 3), g2) < 1) {
            const cote = g2 < .15 ? 1 : -1, loin = cote * (large / 2 + .9 + hasard(id, r, i, 7) ** 2 * 5), ex = q.x - q.tz * loin, ez = q.z + q.tx * loin, t = .6 + .35 * g
            if (rive(ex, ez) > 12) pierre(ex, sol(ex, ez) + h * .2, ez, g * 9, (w - u) * t, h * t, h * 1.3 * t, (g - .5) * 1.1, 0, 0, 0, usure(r, R + extra, breche(s, 3), g2) + .02, g, s / c.L, GENRE.eboulis, g2)
          }
        }
      }
    }
    for (const v of arches) if (v.s > a && v.s < fin - v.r) {
      const n = Math.round(Math.PI * (v.r + .4) / .95) | 1, q = lieu(v.s)
      for (let i = 0; i < n; i++) {
        const t = (i + .5) / n * Math.PI, ry = v.r + .42, dx = Math.cos(t) * ry, p = lieu(v.s + dx)
        pierre(p.x, v.y + Math.sin(t) * ry, p.z, Math.atan2(-q.tz, q.tx), Math.PI * ry / n - .03, .9, ep(3) + .3, t - Math.PI / 2, instant(v.s), (v.y - base(q)) / h + 4 * Math.sin(t), 0, 9, .15 + hasard(id, i, 8) * .3, v.s / c.L, GENRE.fixe, hasard(id, i, 9))
      }
    }
    // le blocage : ce qu'on découvre dans les joints et là où des pierres manquent
    for (let s = a; s < fin - .3; s += 2.4) {
      const w = Math.min(2.4, fin - s), m = s + w / 2, p = lieu(m), y0 = base(p), v = arches.find(v => Math.abs(v.s - m) < v.r + w / 2), lacet = Math.atan2(-p.tz, p.tx)
      L.blocs.push(p.x, y0, p.z, lacet, w + .1, v ? y0 - (v.y + v.r + .3) : y0 - sol(p.x, p.z) + .5, large - .35, 0, instant(m), 0, extra, breche(m, 3), MATIERE.blocage, m / c.L, GENRE.noyau, hasard(id, s, 11))
    }
    // la crête : chemin de ronde, parapets, merlons, archères ; ce qui est posé dessus tombe avant ce qui le porte
    const creneau = 3, nb = Math.max(1, Math.round((b - a) / creneau)), tete = R + extra + 1, sort = apres ? .55 : .3
    for (let i = 0; i < nb; i++) {
      const m = a + (i + .5) * (b - a) / nb, w = (b - a) / nb; if (m + w / 2 > fin + .1) break
      const p = lieu(m), y0 = base(p), lacet = Math.atan2(-p.tz, p.tx), haut = Math.min(.5 / (R + extra) / breche(m, 3) + .04, .3 + hasard(id, i, 12) * .9)
      const mettre = (dn: number, y: number, lx: number, ly: number, lz: number, ds: number, rang: number, k: number) => pierre(p.x + p.tx * ds - p.tz * dn, y0 + y + ly / 2, p.z + p.tz * ds + p.tx * dn, lacet, lx, ly, lz, 0, instant(m), rang, extra, haut * (1 - .1 * (rang - tete)), hasard(id, i, k + 20) * .7, m / c.L, GENRE.crete, hasard(id, i, k + 40))
      for (const k of [-1, 1]) mettre(0, 0, w / 2 - .06, .34, large + 2 * sort, k * w / 4, tete, 13 + k)
      for (const cote of [-1, 1]) {
        const dn = cote * (large / 2 + sort - .32)
        mettre(dn, .34, w - .06, .62, .6, 0, tete + 1, 16 + cote); mettre(dn, .96, w * .56, .95, .6, 0, tete + 2, 18 + cote); mettre(dn, 1.91, w * .62, .17, .76, 0, tete + 3, 20 + cote)
        if (i % 3 === 1) L.blocs.push(p.x - p.tz * cote * (large / 2 + .24), y0 - 1.75, p.z + p.tx * cote * (large / 2 + .24), lacet, .36, 1.35, .3, 0, instant(m) + (apres ? 90 : 12), tete, extra, haut * 1.6, MATIERE.fente, m / c.L, GENRE.crete, hasard(id, i, 19, cote))
      }
    }
  }

  function tour(s: number, id: number) {
    if (s + 4 > bout) return
    const p = au(c, s), y0 = assise(p.x, p.z), extra = Math.round((3.2 + (hasard(id, 1, 77) < .3 ? 1.8 : 0)) / h), yaw = Math.atan2(-p.tz, p.tx), b = .75 * breche(id * 31, 5)
    const ap = (y: number) => RAYON + .75 * Math.exp(-Math.max(0, y) / 1.6) + .025 * Math.max(0, 14 - y), faces = Array.from({ length: 8 }, (_, f) => { const a = yaw + f * Math.PI / 4; return { a, nx: Math.sin(a), nz: Math.cos(a) } })
    const plus_bas = Math.min(...faces.map(f => sol(p.x + f.nx * RAYON, p.z + f.nz * RAYON))), t8 = 2 * Math.tan(Math.PI / 8)
    for (let r = Math.floor((plus_bas - y0) / h); r < o.cap + extra; r++) {
      const R1 = ap(r * h), cote = R1 * t8, n = Math.max(2, Math.round(cote / l))
      for (const [f, { a, nx, nz }] of faces.entries()) {
        const x = p.x + nx * R1, z = p.z + nz * R1, bas = y0 + r * h; if (bas + h < sol(x, z)) continue
        const demi = (r + f) & 1
        for (let i = 0; i < n + demi; i++) {
          const u0 = Math.max(0, i - demi * .5) / n * cote, u1 = Math.min(n, i + 1 - demi * .5) / n * cote, g = hasard(id + 900, r, f * 9 + i, 2), e = R1 - .5 + (g - .5) * (o.pierre === 'granit' ? .2 : .1), k = (u0 + u1 - cote) / 2
          pierre(p.x + nx * e + nz * k, bas + h / 2, p.z + nz * e - nx * k, a, u1 - u0 - .06, h - .06, 1, 0, s, r, extra, r < 0 ? 9 : usure(r, R + extra, b, g), hasard(id + 900, r, f * 9 + i, 3), s / c.L, GENRE.corps, g)
        }
      }
    }
    L.octos.push(p.x, y0, p.z, yaw, RAYON + .1, y0 - plus_bas + .5, RAYON - .12, 0, s, 0, extra, b, MATIERE.blocage, s / c.L, GENRE.noyau, hasard(id, 5))
    const tete = R + extra + 1, R1 = ap(R * h)
    for (const [f, { a, nx, nz }] of faces.entries()) {
      const haut = Math.min(.5 / (R + extra) / b + .04, .3 + hasard(id, f, 31) * .8)
      const mettre = (e: number, y: number, part: number, ly: number, lz: number, rang: number, k: number) => pierre(p.x + nx * e, y0 + y + ly / 2, p.z + nz * e, a, (e + lz / 2) * t8 * part - .04, ly, lz, 0, s, rang, extra, haut * (1 - .1 * (rang - tete)), hasard(id, f, k + 20) * .7, s / c.L, GENRE.crete, hasard(id, f, k + 40))
      mettre(R1 - .1, 0, 1, .5, 1.3, tete, 1); mettre(R1 + .12, .5, 1, .7, .7, tete + 1, 2); mettre(R1 + .12, 1.2, .52, 1, .7, tete + 2, 3); mettre(R1 + .12, 2.2, .6, .18, .9, tete + 3, 4)
      if (f % 2 === 0) for (const y of [-2.4, -6.2]) L.blocs.push(p.x + nx * (R1 - .02), y0 + y, p.z + nz * (R1 - .02), a, .4, 1.7, .3, 0, s + 14, tete, extra, haut * 2, MATIERE.fente, s / c.L, GENRE.crete, hasard(id, f, 41, -y))
    }
    if (hasard(id, 2, 78) < .42) L.octos.push(p.x, y0 + 4, p.z, yaw, R1 - .25, 6, .12, 0, s + 20, tete + 5, extra, .5, MATIERE.tuile, s / c.L, GENRE.crete, hasard(id, 6))
  }

  d.tours.forEach(tour)
  d.pans.forEach(([a, b], i) => {
    const u = a + RAYON * .9, w = b - (o.fini ? RAYON * .9 : 0), m = d.porte, arches = d.arches.filter(v => v.s > u && v.s < w), lieu = (s: number) => au(c, s)
    if (m === null || m < a || m > b) return pan(i, u, w, 0, EPAIS, arches, lieu, 0)
    pan(i, u, m - LARGE_PORTE, 0, EPAIS, arches, lieu, 0); pan(i + 400, m + LARGE_PORTE, w, 0, EPAIS, arches, lieu, 0)
    // le châtelet : un pan droit, plus épais et plus haut, percé d'une voûte
    const p = au(c, m), y = assise(p.x, p.z), droit = (s: number) => ({ ...p, x: p.x + p.tx * (s - m), z: p.z + p.tz * (s - m) })
    pan(i + 800, m - LARGE_PORTE, m + LARGE_PORTE, Math.round(4.6 / h), 5.6, [{ s: m, y: y + 3, r: 2.2 }], droit, 1)
    L.blocs.push(p.x, y + 2.5, p.z, Math.atan2(-p.tz, p.tx), 4.6, 5.2, .5, 0, APRES + 40, 0, 0, 9, MATIERE.bois, m / c.L, GENRE.fixe, .5)
  })
  return L
}

/** Compte les pierres vraiment en place : ni tombées par usure, ni au-dessus du mur, ni encore en l'air. */
export function compter(l: Lots, rangs: number, usure: number, posee: (instant: number, rang: number) => boolean = () => true) {
  let n = 0
  for (const p of l.pierres) for (let i = 0; i < p.length; i += PAS) if (p[i + 14] !== GENRE.eboulis && usure < p[i + 11] && (p[i + 14] !== GENRE.corps || p[i + 9] < rangs + p[i + 10]) && posee(p[i + 8], p[i + 9])) n++
  return n
}
/** Grossit le gabarit jusqu'à tenir le nombre de pierres permis. */
export function ajuster(c: Chemin, d: Decoupe, o: Omit<Reglage, 'h' | 'l' | 'rangs' | 'cap'> & { hauteur: number; avant?: number }, budget: number, echelle: number) {
  for (;;) {
    const [h, l] = GABARITS[o.pierre].map(v => v * echelle), rangs = Math.max(2, o.hauteur / h), cap = Math.ceil(Math.max(rangs, (o.avant ?? 0) / h)), lots = batir(c, d, { ...o, h, l, rangs, cap })
    if (nombre(lots) <= budget || echelle > 4) return { lots, echelle, h, rangs, cap }
    echelle *= 1.15
  }
}

/* La ville. */
export type Boite = P & { a: number; l: number; p: number }
export type Ville = { lots: Lots; maisons: Boite[]; rues: Boite[]; place: (P & { r: number }) | null; contour: P[] }
/** deux rectangles tournés se touchent-ils ? (axes séparateurs) */
export function touche(a: Boite, b: Boite) {
  const axes = [a.a, a.a + Math.PI / 2, b.a, b.a + Math.PI / 2], etendue = (r: Boite, t: number) => Math.abs(Math.cos(t - r.a)) * r.l / 2 + Math.abs(Math.sin(t - r.a)) * r.p / 2
  return axes.every(t => Math.abs((b.x - a.x) * Math.cos(t) - (b.z - a.z) * Math.sin(t)) < etendue(a, t) + etendue(b, t))
}
export function dedans(c: P[], x: number, z: number) {
  let r = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) if (c[i].z > z !== c[j].z > z && x < (c[j].x - c[i].x) * (z - c[i].z) / (c[j].z - c[i].z) + c[i].x) r = !r
  return r
}
export function peupler(c: Chemin, porte: number | null): Ville {
  const lots = lotsVides(), maisons: Boite[] = [], rues: Boite[] = [], contour: P[] = []; for (let i = 0; i < c.n; i += 2) contour.push({ x: c.x[i], z: c.z[i] })
  const v: Ville = { lots, maisons, rues, place: null, contour }; if (!c.ferme) return v
  const dist = (x: number, z: number) => { let d = 1e9; for (const p of contour) d = Math.min(d, (p.x - x) ** 2 + (p.z - z) ** 2); return Math.sqrt(d) }
  const aire = contour.reduce((s, p, i) => { const q = contour[(i + 1) % contour.length]; return s + p.x * q.z - q.x * p.z }, 0), sens = aire > 0 ? 1 : -1 // côté intérieur de la normale
  let mieux = 20
  for (let x = -DEMI.x; x < DEMI.x; x += 4) for (let z = -DEMI.z; z < DEMI.z; z += 4) if (rive(x, z) > 24 && dedans(contour, x, z)) { const d = Math.min(dist(x, z), rive(x, z) - 4); if (d > mieux) { mieux = d; v.place = { x, z, r: Math.min(13, d * .42) } } }
  const rue = (a: P, b: P, p: number) => rues.push({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, a: Math.atan2(a.z - b.z, b.x - a.x), l: Math.hypot(b.x - a.x, b.z - a.z), p })
  const o = porte === null ? null : au(c, porte), pl = v.place
  if (o && pl) {
    rue({ x: o.x - o.tz * sens * 3, z: o.z + o.tx * sens * 3 }, pl, 5)
    const a0 = Math.atan2(o.z - pl.z, o.x - pl.x)
    for (const k of [1.5, 3, 4.5]) { const a = a0 + k + (hasard(c.n, k * 2) - .5) * .4; let r = 6; const au_loin = (q: number) => ({ x: pl.x + Math.cos(a) * q, z: pl.z + Math.sin(a) * q }); for (; r < 120; r++) { const q = au_loin(r); if (!dedans(contour, q.x, q.z) || dist(q.x, q.z) < 6 || rive(q.x, q.z) < 14) break } if (r > 16) rue(pl, au_loin(r), 4) }
    // la grand-rue passe la rivière sur un tablier de bois
    const g = rues[0]; let d = -1
    for (let i = 0; i <= g.l; i++) { const x = g.x + Math.cos(g.a) * (i - g.l / 2), z = g.z - Math.sin(g.a) * (i - g.l / 2), eau = rive(x, z) < 11.5; if (eau && d < 0) d = i; if (!eau && d >= 0) { const m = (d + i) / 2 - g.l / 2; lots.blocs.push(g.x + Math.cos(g.a) * m, 1.55, g.z - Math.sin(g.a) * m, g.a, i - d + 1, .5, 4, 0, APRES + 60, 0, 0, 9, MATIERE.bois, 0, GENRE.maison, .3); d = -1 } }
  }
  const loinPorte = o ?? { x: c.x[0], z: c.z[0] }
  // des rangées de maisons dos à dos, parallèles au rempart ; ce qui reste entre elles fait les rues
  for (const [k, d] of [9.2, 16.6, 27.2, 34.6, 45.2, 52.6, 63, 70.4].entries()) for (let s = hasard(k, c.n) * 6; s < c.L;) {
    const p = au(c, s), g = hasard(k, s * 10, c.n), long = 4.6 + 3.6 * g, prof = 6 + hasard(k, s * 10, 5) * .8, x = p.x - p.tz * sens * d, z = p.z + p.tx * sens * d, a = Math.atan2(-p.tz, p.tx) + (hasard(k, s * 10, 6) - .5) * .06, b: Boite = { x, z, a, l: long, p: prof }
    if (dist(x, z) < d - .6 || !dedans(contour, x, z) || rive(x, z) < 13.6 || pl && Math.hypot(x - pl.x, z - pl.z) < pl.r + 3.4 || rues.some(r => touche(r, b)) || maisons.some(m => touche(m, { ...b, l: long + .25 }))) { s += .8; continue }
    maisons.push(b); s += long * .8
    const pignon = hasard(k, s * 10, 7) < .45, y = sol(x, z) - .4, haut = 3.2 + 2.9 * hasard(k, s * 10, 8) + .4, delai = APRES + 45 + Math.hypot(x - loinPorte.x, z - loinPorte.z) * .9, t = [x, y, z, a + (pignon ? Math.PI / 2 : 0), pignon ? prof : long, haut, pignon ? long : prof, 0, delai, 0, 0, 9, hasard(k, s * 10, 9), 0, GENRE.maison, hasard(k, s * 10, 10)]
    lots.murs.push(...t); lots.toits.push(...t)
    if (hasard(k, s * 10, 12) < .6) { const f = (g - .5) * .6 * t[4]; lots.blocs.push(x + Math.cos(t[3]) * f, y + haut + t[6] * .42 + .2, z - Math.sin(t[3]) * f, t[3], .7, 1.5, .7, 0, delai + 12, 0, 0, 9, MATIERE.claire, 0, GENRE.fixe, g) }
  }
  if (pl) {
    // le château d'eau de la marque, en réduction : huit pans de cuivre, huit créneaux
    const y = sol(pl.x, pl.z) - .3; let h = 0
    for (const [r0, r1, dh, m] of [[3.6, 3.4, 1.1, MATIERE.claire], [2.35, 2.1, 4.2, MATIERE.cuivre], [2.3, 2.3, .28, MATIERE.vert], [2.08, 1.95, 3.6, MATIERE.cuivre], [2.15, 2.15, .28, MATIERE.vert], [1.95, 2.9, 1.5, MATIERE.cuivre], [2.95, 2.95, 2.3, MATIERE.cuivre], [3.12, 3.12, .3, MATIERE.vert], [2.5, .2, 1.7, MATIERE.cuivre], [.22, .22, 1, MATIERE.vert]]) { lots.octos.push(pl.x, y + h + dh / 2, pl.z, .3, r0, dh, r1, 0, APRES + 60 + h * 6, 0, 0, 9, m, 0, GENRE.fixe, .5); h += dh }
    for (let f = 0; f < 8; f++) { const a = .3 + f * Math.PI / 4; lots.blocs.push(pl.x + Math.sin(a) * 2.85, y + 14.1, pl.z + Math.cos(a) * 2.85, a, 1.35, 1.3, .5, 0, APRES + 150, 0, 0, 9, MATIERE.cuivre, 0, GENRE.fixe, f / 8) }
  }
  return v
}

/** Trois enceintes toutes faites, tracées comme le ferait une main sûre. */
export const EXEMPLES: P[][] = [
  [[-64, -24], [-34, -52], [4, -62], [44, -54], [62, -20], [57, 32], [20, 52], [-6, 50], [-10, 15], [-66, 17], [-64, -24]],
  Array.from({ length: 11 }, (_, i) => { const a = -1.75 + i * Math.PI / 5, r = i % 2 ? 35 : 64; return [-8 + Math.cos(a) * r * 1.12, -20 + Math.sin(a) * r * .95] }),
  [[-112, -22], [-80, -52], [-42, -22], [-10, -50], [24, -36], [38, -4], [36, 42], [82, 56]],
].map(e => e.map(([x, z]) => ({ x, z })))
