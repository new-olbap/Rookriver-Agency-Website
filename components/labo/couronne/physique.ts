/** Tout l'impact, en fonction du seul temps propre t : on peut donc ralentir, geler ou relire. Unités SI ici, centimètres en sortie pour la scène. */
const G = 9.81
export const MAX_POINTES = 48, POINTS_ONDE = 512, PORTEE = 40
/** masse volumique, tension de surface, viscosité cinématique */
export const liquides = {
  eau: { rho: 1000, sigma: .072, nu: 1e-6 },
  lait: { rho: 1030, sigma: .046, nu: 2e-6 },
  encre: { rho: 1050, sigma: .038, nu: 3e-6 },
  cuivre: { rho: 8000, sigma: 1.29, nu: .5e-6 },
} as const
export type Liquide = keyof typeof liquides

const borner = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const lisser = (a: number, b: number, x: number) => { const t = borner((x - a) / (b - a)); return t * t * (3 - 2 * t) }
/** hasard rejouable, de 0 à 1 */
const tirer = (graine: number, i: number, j: number) => { let h = Math.imul(graine | 0, 374761393) + Math.imul(i + 1, 668265263) + Math.imul(j + 7, 2147483647 / 3 | 0); h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 2246822519); return ((h ^ h >>> 13) >>> 0) / 4294967296 }

/** Bessel J0, ajustements polynomiaux classiques (Abramowitz et Stegun, 9.4.1 et 9.4.3) */
export function j0(x: number) {
  x = Math.abs(x)
  if (x < 3) { const y = (x / 3) ** 2; return 1 + y * (-2.2499997 + y * (1.2656208 + y * (-.3163866 + y * (.0444479 + y * (-.0039444 + y * .00021))))) }
  const y = 3 / x
  return (.79788456 + y * (-.00000077 + y * (-.0055274 + y * (-.00009512 + y * (.00137237 + y * (-.00054125 + y * .00013558)))))) / Math.sqrt(x)
    * Math.cos(x - .78539816 + y * (-.04166397 + y * (-.00003954 + y * (.00262573 + y * (-.00054125 + y * (-.00029333 + y * .00013558))))))
}

// Ondes : somme de Cauchy et Poisson sur 150 longueurs d'onde, en unités de diamètre de goutte.
const NK = 150, DK = 10 / NK
let table: Float32Array | null = null
const bessel = () => {
  if (!table) { table = new Float32Array(POINTS_ONDE * NK); for (let i = 0; i < POINTS_ONDE; i++) for (let k = 0; k < NK; k++) table[i * NK + k] = j0((k + .5) * DK * i * PORTEE / POINTS_ONDE) }
  return table
}

export type Regime = ReturnType<typeof regime>
export function regime(hauteur: number, tailleMm: number, liquide: Liquide) {
  const { rho, sigma, nu } = liquides[liquide], D = tailleMm / 1000, U = Math.sqrt(2 * G * hauteur)
  const We = rho * U * U * D / sigma, Oh = nu * rho / Math.sqrt(rho * sigma * D)
  // au-dessous du seuil d'éclaboussure (We·Oh^-0,4 vers 2100), une simple lèvre ronde, sans pointes ni gouttes
  const eclat = lisser(1500, 3600, We * Oh ** -.4)
  // le voile est freiné par la pesanteur et par la tension de surface qui tire sur son bord
  const frein = G + 2 * sigma / (rho * .055 * D * 2.2 * D), W = .46 * U * (We / 672) ** -.15, tMax = W / frein
  const R = (t: number) => .9 * Math.sqrt(D * U * Math.max(0, t))
  // rayon du bourrelet : la tension équilibre la décélération (nombre de Bond égal à 1)
  const bourrelet = (t: number) => .5 * Math.sqrt(sigma / (rho * (.225 * Math.sqrt(D * U) * Math.max(t, 1e-5) ** -1.5 + frein)))
  // Rayleigh-Plateau : un cordon de rayon a se casse tous les 9,02 a
  const tf = 1.1 * D / U, N = Math.round(borner(2 * Math.PI * R(tf) / (9.02 * bourrelet(tf)), 6, MAX_POINTES))
  // cavité : impulsion initiale à volume nul, calée sur la profondeur attendue
  const creux = .45 * (U * U / (G * D)) ** .25 * D, b = 1.15 * creux / D
  const om = new Float32Array(NK), am = new Float32Array(NK), dis = new Float32Array(NK)
  for (let i = 0; i < NK; i++) {
    const q = (i + .5) * DK, k = q / D, f = (q * b) ** 2, c = (q * .42) ** 2
    om[i] = Math.sqrt(G * k + sigma / rho * k ** 3); dis[i] = 2 * nu * k * k
    am[i] = (f * Math.exp(-f / 4) + .012 * c * Math.exp(-c / 4)) * q * DK / om[i]
  }
  const centre = (t: number) => { let s = 0; for (let i = 0; i < NK; i++) s -= am[i] * Math.sin(om[i] * t) * Math.exp(-dis[i] * t); return s }
  let fond = 0, tFond = 0, tRetour = 0
  for (let t = .001; t < .3; t += .001) { const h = centre(t); if (h < fond) { fond = h; tFond = t } else if (h > 0 && !tRetour) { tRetour = t; break } }
  const ech = creux / -fond
  const H = (t: number) => W * t - frein * t * t / 2, hMax = H(tMax)
  const levre = (t: number) => R(t) + .28 * Math.max(0, H(Math.min(t, tMax)))
  return { D, U, We, N, eclat, frein, W, tMax, R, H, hMax, levre, bourrelet, creux, b, om, am, dis, ech, tFond, tRetour, centre: (t: number) => centre(t) * ech }
}

/** Hauteur de la surface et sa pente, du centre vers le large : 4 nombres par point, en cm. */
export function onde(r: Regime, t: number, sortie: Float32Array, o = 0) {
  const J = bessel(), a = new Float32Array(NK), pas = PORTEE * r.D * 100 / POINTS_ONDE, vie = r.ech * 100 * (1 - lisser(.4, .55, t))
  if (t > 0) for (let k = 0; k < NK; k++) a[k] = -r.am[k] * Math.sin(r.om[k] * t) * Math.exp(-r.dis[k] * t) * vie
  for (let i = 0; i < POINTS_ONDE; i++) { let s = 0; const l = i * NK; if (t > 0) for (let k = 0; k < NK; k++) s += a[k] * J[l + k]; sortie[o + i * 4] = s * (1 - lisser(PORTEE * .8, PORTEE, i * PORTEE / POINTS_ONDE)) }
  for (let i = 0; i < POINTS_ONDE; i++) sortie[o + i * 4 + 1] = i ? (sortie[o + Math.min(POINTS_ONDE - 1, i + 1) * 4] - sortie[o + (i - 1) * 4]) / (2 * pas) : 0
}

/** ondulation lente du bord, la même que dans le nuanceur */
const ample = (a: number, g: number) => 1 + .07 * Math.sin(2 * a + g) + .05 * Math.sin(3 * a + 2.1 * g)

/** Six vecteurs par impact pour le nuanceur, et seize nombres par pointe. x et z sont remplis par la scène. */
export function decrire(r: Regime, t: number, graine: number, u: Float32Array, o: number, doigts: Float32Array, od: number) {
  const { D, U, N, eclat, tMax } = r, c = 100, phase = tirer(graine, 0, 99) * 6.283
  const h = r.H(t), a = r.bourrelet(t), debout = t > 0 && h > -3 * a, levre = r.levre(t)
  let rayon = Math.max(2.4 * r.b * D, levre + 4 * a), haut = Math.max(0, h) * 1.15 + 3 * a
  doigts.fill(0, od, od + MAX_POINTES * 16)
  const voir = (x: number, y: number, q: number) => { if (q > 0) { rayon = Math.max(rayon, x + q); haut = Math.max(haut, y + q) } }

  if (t > 0) {
    const loin = 2.4 * r.levre(tMax), td = .16 * tMax, g2 = G + .38 * (r.frein - G), vr = (r.levre(td + 1e-5) - r.levre(td)) / 1e-5, vz = r.W - r.frein * td, ta = Math.sqrt(1 / (r.We / (U * U * D))) // racine de sigma/rho
    for (let i = 0; i < N; i++) {
      const p = (j: number) => tirer(graine, i, j), ecart = (p(0) - .5) * .5, am = ample((i + ecart) / N * 6.2832, phase), elan = .84 + .6 * p(1) * p(1) + .1 * p(2)
      const rupture = td + (9 + 9 * p(3)) * r.bourrelet(.4 * tMax) ** 1.5 / ta, rupture2 = rupture + (7 + 7 * p(4)) * r.bourrelet(tMax) ** 1.5 / ta
      // la pointe garde l'élan du bourrelet au moment où elle s'en détache : c'est ce qui l'étire
      const bout = (s: number): [number, number] => {
        const zr = r.H(s) * am, rr = r.levre(s), d = Math.max(0, s - td), A = r.bourrelet(s)
        let dz = Math.max(.6 * A, (r.H(Math.min(s, td)) + vz * elan * d - g2 * d * d / 2) * am - zr), dr = .5 * Math.max(0, r.levre(Math.min(s, td)) + vr * elan * d - rr)
        const k = Math.min(1, 16 * A / Math.hypot(dz, dr)) * (1 - .55 * lisser(0, .35 * tMax, s - rupture)) * eclat; dz = dz * k + .4 * A * (1 - eclat); dr *= k
        return [rr + dr, zr + dz]
      }
      const larguer = (s: number, q: number): [number, number, number] => {
        if (t < s || eclat < .3) return [0, 0, 0]
        const [x, y] = bout(s), [x2, y2] = bout(s - 2e-4), d = t - s, X = x + (x - x2) / 2e-4 * d, Y = y + (y - y2) / 2e-4 * d - G * d * d / 2
        return Y < -2 * q ? [0, 0, 0] : [X, Y, q * eclat]
      }
      const [x, y] = bout(t), q1 = r.bourrelet(rupture) * (1.35 + .55 * p(5)), g1 = larguer(rupture, q1), g2_ = p(6) < .75 && rupture2 < 1.6 * tMax ? larguer(rupture2, r.bourrelet(rupture2) * (.8 + .5 * p(7))) : [0, 0, 0]
      // première gerbe : des gouttelettes parties dès le contact, presque à la vitesse de la goutte
      const v3 = U * (.35 + .3 * p(8)), e3 = .55 + .55 * p(9), d3 = t - .4 * D / U, x3 = .55 * D + v3 * Math.cos(e3) * d3, y3 = v3 * Math.sin(e3) * d3 - G * d3 * d3 / 2, q3 = d3 > 0 && y3 > -.001 && x3 < loin && p(10) < .7 ? (.016 + .022 * p(11)) * D * eclat * (1 - lisser(.8 * loin, loin, x3)) : 0
      voir(x, y, 2 * a); voir(g1[0], g1[1], g1[2]); voir(g2_[0], g2_[1], g2_[2]); voir(x3, y3, q3)
      const gros = t < rupture ? a * .85 + (q1 * .95 - a * .85) * lisser(td, rupture, t) : a * .8
      doigts.set([ecart, x * c, y * c, .5 + .5 * p(14), a * c * (.85 + .3 * p(12)), gros * c, g1[0] * c, g1[1] * c, g1[2] * c, g2_[0] * c, g2_[1] * c, g2_[2] * c, x3 * c, y3 * c, q3 * c, p(13) - .5], od + i * 16)
    }
  }

  // le jet central : la cavité se referme, l'eau n'a plus que le haut pour sortir
  const Hj = 2.3 * r.creux, vj = Math.sqrt(2 * G * Hj), tj = r.tRetour * .93, s = t - tj, tp = .62 * vj / G
  const libre = vj * s - G * s * s / 2, s1 = Math.max(0, s - tp), zj = libre * (1 - .5 * lisser(0, .5 * vj / G, s1)), jet = s > 0 && zj > -.4 * D
  const pese = lisser(0, .02, s), perle = s > tp && libre > -.6 * D
  if (jet) haut = Math.max(haut, zj + r.creux * .6 + D)
  if (perle) haut = Math.max(haut, libre + D)
  const y0 = D / 2 - U * t, tombe = y0 > -1.2 * D
  if (tombe) haut = Math.max(haut, y0 + D)
  const calme = 2.4 * r.b * D * c
  u.set([rayon * c + .05, haut * c + .1], o + 2)
  u.set([r.R(t) * c, levre * c, h * c, .035 * D * c * (1 - .3 * borner(t / tMax)), a * c, N, debout ? 1 : 0, phase], o + 4)
  u.set([zj * c, .42 * D * pese * c, .15 * D * pese * c, jet ? 1 : 0], o + 12)
  // la goutte qui tombe vibre un peu : elle n'est jamais tout à fait ronde
  u.set(tombe ? [y0 * c, D / 2 * c, 1 + .06 * Math.sin(t * 700 + phase), 1] : perle ? [libre * c, .27 * D * c, 1 + .05 * Math.sin(s * 300), 1] : [0, 0, 1, 0], o + 16)
  u.set([1 - .8 * lisser(0, 2 * tMax, t), t, -r.creux * c - .3, calme], o + 20)
}
