/** Une goutte sur une tôle presque droite. Repère : y vers le haut, une unité vaut le petit côté du cadre. */
export type Relief = { h: Float32Array; l: number; ht: number; dx: number; dy: number }
/** m : masse, 1 pour une grosse goutte ; compte : part de son eau que le métal retient en mémoire */
export type Goutte = { x: number; y: number; vx: number; vy: number; m: number; compte: number }
/** nombres par trait mouillé : x0 y0 x1 y1 largeur eau eau-retenue */
export const TRAIT = 7

/** Hasard rejouable (mulberry32) : la même graine donne la même pluie. */
export const hasard = (a: number) => () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }

/** pente du relief au point (x, y), lue sur trois mailles pour que la goutte sente toute sa largeur */
export function pente(r: Relief, x: number, y: number): [number, number] {
  const i = Math.min(r.l - 3, Math.max(2, Math.round(x / r.dx - .5))), j = Math.min(r.ht - 3, Math.max(2, Math.round(y / r.dy - .5))), k = j * r.l + i
  return [(r.h[k + 1] - r.h[k - 1] + r.h[k + 2] - r.h[k - 2]) / (6 * r.dx), (r.h[k + r.l] - r.h[k - r.l] + r.h[k + 2 * r.l] - r.h[k - 2 * r.l]) / (6 * r.dy)]
}

/** Un pas : poids, relief, frottement, seuil d'accrochage. Rend faux quand la goutte est sèche ou sortie. */
export function glisser(g: Goutte, r: Relief, dt: number, depot: number[]) {
  const [gx, gy] = pente(r, g.x, g.y), ax = -5 * gx, ay = -1 - 5 * gy, force = Math.hypot(ax, ay), rm = Math.sqrt(g.m)
  // une petite goutte tient au métal tant que la force ne dépasse pas son accroche
  const mob = Math.max(0, force - .22 / rm) / force * .62 * rm, k = Math.min(1, dt * 16)
  g.vx += (ax * mob - g.vx) * k; g.vy += (ay * mob - g.vy) * k
  const x = g.x + g.vx * dt, y = g.y + g.vy * dt, long = Math.hypot(x - g.x, y - g.y), large = .003 + .0052 * rm
  const eau = (.34 * long + .055 * g.m * dt) / Math.max(long, large)
  depot.push(g.x, g.y, x, y, large, eau, eau * g.compte)
  g.x = x; g.y = y; g.m -= .5 * long + .1 * dt
  return g.m > .12 && y > -.02 && x > -.02 && x < r.l * r.dx + .02
}
/** Suit une goutte jusqu'au bout. */
export function couler(g: Goutte, r: Relief, depot: number[], max = 260) { for (let i = 0; i < max && glisser(g, r, .022, depot); i++); }

/** Un trait de pointe, creusé en V dans le relief que lisent les gouttes. */
export function creuser(r: Relief, s: number[], large: number, prof: number) {
  const [x0, y0, x1, y1] = s, ex = x1 - x0, ey = y1 - y0, l2 = ex * ex + ey * ey || 1e-9
  const i0 = Math.max(0, Math.floor((Math.min(x0, x1) - large) / r.dx)), i1 = Math.min(r.l - 1, Math.ceil((Math.max(x0, x1) + large) / r.dx))
  const j0 = Math.max(0, Math.floor((Math.min(y0, y1) - large) / r.dy)), j1 = Math.min(r.ht - 1, Math.ceil((Math.max(y0, y1) + large) / r.dy))
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = (i + .5) * r.dx - x0, y = (j + .5) * r.dy - y0, t = Math.min(1, Math.max(0, (x * ex + y * ey) / l2)), d = Math.hypot(x - ex * t, y - ey * t)
    if (d < large) r.h[j * r.l + i] -= prof * (1 - d / large)
  }
}
