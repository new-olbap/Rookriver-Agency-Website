import type { Direction, IdFonction } from '../../content/tarifs'

/** Élévation de la tour, aux cotes du modèle 3D (une unité = un mètre de maquette, y vers le bas, le sol à 0).
 *  Le même tracé sert à l'écran sans 3D et au plan en PDF. */
export type Role = 'gauche' | 'centre' | 'droite' | 'trait' | 'fin' | 'rivets' | 'hachure' | 'vitre' | 'riviere' | 'objet' | 'toile'
export type Trace = { d: string; r: Role }
export type Motif = 'fenetre' | 'roue' | 'fiches'
export type Piece = { traces: Trace[]; salle?: Trace[] }

const n = (x: number) => +x.toFixed(3), T8 = Math.tan(Math.PI / 8)
const M = (p: [number, number][], fermer = true) => 'M' + p.map(([x, y]) => `${n(x)} ${n(-y)}`).join('L') + (fermer ? 'Z' : '')
const cercle = (x: number, y: number, r: number) => `M${n(x - r)} ${n(-y)}A${r} ${r} 0 1 1 ${n(x + r)} ${n(-y)}A${r} ${r} 0 1 1 ${n(x - r)} ${n(-y)}Z`
const rect = (x: number, y: number, l: number, h: number) => M([[x, y], [x + l, y], [x + l, y + h], [x, y + h]])
const meurtriere = (x: number, y: number, l: number, h: number) => `M${n(x - l)} ${n(-y)}V${n(-y - h)}A${l} ${l} 0 0 1 ${n(x + l)} ${n(-y - h)}V${n(-y)}Z`

/** Trois pans visibles d'un octogone vu de face, le long d'un profil [rayon, hauteur]. */
const pans = (P: [number, number][]): Trace[] => {
  const bande = (a: number, b: number): [number, number][] => [...P.map(([r, y]): [number, number] => [r * a, y]), ...[...P].reverse().map(([r, y]): [number, number] => [r * b, y])]
  return [{ d: M(bande(-1, -T8)), r: 'gauche' }, { d: M(bande(-T8, T8)), r: 'centre' }, { d: M(bande(T8, 1)), r: 'droite' }]
}
/** L'eau descend en une seule courbe, d'un bord à l'autre. */
const eau = (y0: number, y1: number, phase: number, h: number, a0: number, a1: number): Trace => {
  const g: [number, number][] = [], d: [number, number][] = []
  for (let i = 0; i <= 14; i++) { const k = i / 14, y = y0 + (y1 - y0) * k, x = Math.sin((y - y0) / h * Math.PI + phase) * (a0 + (a1 - a0) * k), l = .17 + .05 * Math.abs(Math.cos((y - y0) / h * Math.PI + phase)); g.push([x - l, y]); d.unshift([x + l, y]) }
  return { d: M([...g, ...d]), r: 'riviere' }
}
/** Une façon de hachurer le pan à l'ombre par style : c'est ainsi qu'un plan au trait dit la matière. */
function hachures(dir: Direction, y0: number, y1: number, r: number): Trace {
  const a = r * T8 + .06, b = r - .06, L: string[] = [], seg = (x0: number, p: number, x1: number, q: number) => L.push(M([[x0, p], [x1, q]], false)), h = y1 - y0 - .2, bas = y0 + .1
  const horiz = (k: number) => { for (let i = 1; i < k; i++) seg(a, bas + h * i / k, b, bas + h * i / k) }, vert = (k: number) => { for (let i = 1; i < k; i++) seg(a + (b - a) * i / k, bas, a + (b - a) * i / k, bas + h) }
  const biais = (k: number, s: number) => { for (let i = 0; i < k; i++) { const p = bas + (h - .3) * i / k; seg(a, s > 0 ? p : p + .3, b, s > 0 ? p + .3 : p) } }
  if (dir === 'corporate') horiz(5)
  else if (dir === 'editorial') biais(16, 1)
  else if (dir === 'organique') for (let i = 1; i < 9; i++) seg(a + (b - a) * i / 9, bas + h, a + (b - a) * i / 9, bas + h * (1 - (.25 + .6 * Math.abs(Math.sin(i * 7.3 + y0)))))
  else if (dir === 'creatif') { biais(7, 1); biais(7, -1) }
  else if (dir === 'luxe') vert(9)
  else if (dir === 'futuriste') { horiz(8); vert(3) }
  else if (dir === 'immersif') { horiz(18) }
  else if (dir === 'surmesure') biais(5, -1)
  return { d: L.join('') || 'M0 0', r: 'hachure' }
}
/** Ce qu'on voit quand un étage s'ouvre : la roue des automatisations, les fiches de l'assistant. */
const mecanisme = (m: Motif, y: number, h: number): Trace[] => {
  const e = h / 1.3, R = .46 * e, cy = y + .62 * e
  if (m === 'roue') return [{ d: rect(-1.12, y + .02, 2.24, 1.22 * e), r: 'toile' }, { d: cercle(-.42, cy, R) + cercle(-.42, cy, R * .82) + cercle(-.42, cy, R * .16), r: 'fin' }, { d: Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return M([[-.42, cy], [-.42 + Math.cos(a) * R, cy + Math.sin(a) * R]], false) }).join(''), r: 'fin' }, { d: cercle(.38, cy - .1 * e, R * .55) + cercle(.38, cy - .1 * e, R * .12) + cercle(.8, cy + .25 * e, R * .32), r: 'fin' }]
  return [{ d: rect(-1.12, y + .02, 2.24, 1.22 * e), r: 'toile' }, { d: [-.95, -.3, .35].map(x => [0, 1, 2, 3].map(k => rect(x, y + (.1 + k * .27) * e, .6, .23 * e)).join('')).join(''), r: 'fin' }, { d: [-.95, -.3, .35].map(x => [0, 1, 2, 3].map(k => M([[x + .22, y + (.2 + k * .27) * e], [x + .38, y + (.2 + k * .27) * e]], false)).join('')).join(''), r: 'fin' }]
}

/** Socle, étages et couronne. `motifs` : un par étage. À l'écran un étage qui s'ouvre découvre sa salle ; sur le plan, elle est dessinée en coupe. */
export function elever({ direction, motifs = ['fenetre', 'fenetre', 'fenetre'], h = 1.7, coupe = false }: { direction: Direction; motifs?: Motif[]; h?: number; coupe?: boolean }): Piece[] {
  const k = motifs.length, haut = 2.2 + k * h, rayon = (y: number) => 1.5 - .08 * (y - 2.2) / (haut - 2.2)
  const socle: Piece = { traces: [
    { d: M([[-2.62, 0], [2.62, 0], [2.62, .3], [-2.62, .3]]), r: 'centre' },
    ...pans([[2.32, .3], [2.32, .5], [2.12, .52], [2.1, .74], [1.62, 2], [1.62, 2.2]]), hachures(direction, .74, 1.95, 1.78),
    { d: `M-.42 -.52V-1.28Q0 -1.72 .42 -1.28V-.52Z`, r: 'vitre' }, { d: 'M0 -.52V-1.5M-.42 -1H.42', r: 'fin' },
    eau(.2, 2.2, Math.PI, 2.2, 1.5, .95),
    { d: M([[-1.95, 2.2], [1.95, 2.2]], false) + M([[-1.95, 2.42], [1.95, 2.42]], false) + [-1.95, -1.3, -.65, 0, .65, 1.3, 1.95].map(x => M([[x, 2.2], [x, 2.42]], false)).join(''), r: 'fin' },
  ] }
  const etages = motifs.map((m, i): Piece => {
    const a = 2.2 + i * h, b = a + h, ra = rayon(a), rb = rayon(b), f = Math.min(1, h / 1.7), ouvert = m !== 'fenetre'
    return {
      salle: ouvert && !coupe ? mecanisme(m, a, 1.3) : undefined,
      traces: [
        ...pans([[ra, a], [rb, b]]), hachures(direction, a, b, (ra + rb) / 2),
        { d: M([[-ra * T8 + .1, a + .12], [ra * T8 - .1, a + .12], [rb * T8 - .1, b - .12], [-rb * T8 + .1, b - .12]]), r: 'fin' },
        { d: [-ra + .07, -ra * T8 + .05, ra * T8 - .05, ra - .07].map(x => M([[x, a + .1], [x * rb / ra, b - .1]], false)).join(''), r: 'rivets' },
        ...(ouvert && coupe ? mecanisme(m, a + .1 * f, 1.3 * (h - .2) / 1.5) : [{ d: meurtriere(0, a + .5 * f, .13, .62 * f) + meurtriere(-1.05, a + .5 * f, .07, .62 * f) + meurtriere(1.05, a + .5 * f, .07, .62 * f), r: 'vitre' } as Trace]),
        eau(a, b, i % 2 ? Math.PI : 0, h, .98, .98),
        { d: M([[-rb - .05, b - .05], [rb + .05, b - .05]], false) + M([[-rb - .05, b + .02], [rb + .05, b + .02]], false), r: 'trait' },
      ],
    }
  })
  const t = haut, c = t + 1.16, merlon = (x: number, l: number): Trace => ({ d: rect(x, c - .02, l, .72), r: x < -.6 ? 'gauche' : x > .3 ? 'droite' : 'centre' })
  const couronne: Piece = { traces: [
    ...pans([[1.42, t], [1.5, t + .12], [1.9, t + .56], [1.97, t + .6], [1.97, c]]),
    { d: [-1.55, -1.05, -.5, 0, .5, 1.05, 1.55].map(x => `M${n(x * .8)} ${n(-t - .1)}Q${n(x * .88)} ${n(-t - .44)} ${n(x + .2)} ${n(-t - .56)}`).join(''), r: 'fin' },
    { d: M([[-1.97, t + .72], [1.97, t + .72]], false), r: 'fin' }, { d: M([[-1.88, t + .82], [1.88, t + .82]], false), r: 'rivets' },
    merlon(-1.97, .5), merlon(-1.16, .52), merlon(-.3, .6), merlon(.64, .52), merlon(1.47, .5),
    { d: [-.9, 0, .9].map(x => meurtriere(x, c + .16, .06, .26)).join(''), r: 'vitre' },
    eau(t, t + .62, k % 2 ? Math.PI : 0, h, .98, .55),
  ] }
  return [socle, ...etages, couronne]
}
export const sommet = (etages: number, h = 1.7) => 2.2 + etages * h + 1.86

const coque = (x: number, y: number, k: number): Trace => ({ d: `M${n(x - .8 * k)} ${n(-y - .3 * k)}Q${n(x - .6 * k)} ${n(-y + .06)} ${n(x)} ${n(-y + .06)}T${n(x + .8 * k)} ${n(-y - .3 * k)}Z`, r: 'objet' })
/** Ce que chaque fonction pose autour de la tour. L'eau est à 0,35. */
export const objets: Partial<Record<IdFonction, Trace[]>> = {
  seo: [{ d: [[-2.1, .16], [-1.3, .02], [-.5, -.1], [.3, -.2]].map(([x, y], i) => M([[x - .1 - i * .02, y], [x + .1 + i * .02, y], [x, y + .3 + i * .05]])).join(''), r: 'objet' }],
  reservation: [coque(3.55, .3, .9), { d: 'M3.4 -.55V-1.75L4.1 -.75Z', r: 'objet' }],
  paiement: [{ d: rect(2.3, .52, 1.25, .1), r: 'objet' }, { d: M([[2.75, .52], [2.75, .1]], false) + M([[3.4, .85], [3.4, .1]], false), r: 'trait' }],
  cms: [{ d: M([[-2.75, .35], [-1.62, 3.3]], false) + M([[-2.5, .35], [-1.42, 3.2]], false) + Array.from({ length: 9 }, (_, i) => { const k = (i + 1) / 10; return M([[-2.75 + 1.13 * k, .35 + 2.95 * k], [-2.5 + 1.08 * k, .35 + 2.85 * k]], false) }).join(''), r: 'trait' }],
  multilingue: [{ d: 'M-1.45 -5.2Q-2.3 -3 -3.7 -1.7V-.2', r: 'fin' }, { d: [.16, .34, .52, .7, .88].map(k => { const x = (1 - k) ** 2 * -1.45 + 2 * k * (1 - k) * -2.3 + k * k * -3.7, y = (1 - k) ** 2 * 5.2 + 2 * k * (1 - k) * 3 + k * k * 1.7; return M([[x - .16, y + .1], [x + .16, y + .16], [x - .06, y - .36]]) }).join(''), r: 'objet' }],
  maintenance: [{ d: M([[1.6, 5.5], [1.6, 4.5]], false) + M([[2.35, 5.5], [2.35, 4.5]], false) + M([[1.4, 5.5], [2.45, 5.5]], false), r: 'fin' }, { d: rect(1.5, 4.05, .95, .45), r: 'objet' }],
  comptes: [coque(-3, .26, .42), coque(-3.65, .2, .42), coque(-2.45, .1, .42)],
  tableau: [{ d: rect(2.9, 0, .2, 2.6), r: 'objet' }, { d: Array.from({ length: 11 }, (_, i) => M([[2.9, .4 + i * .2], [i % 5 ? 3 : 3.1, .4 + i * .2]], false)).join(''), r: 'trait' }],
  animations: [{ d: [[.4, 9.6, .9], [1.1, 9.85, .7], [-.5, 9.9, .8], [-1.2, 9.65, .7], [.2, 10.1, .55]].map(([x, y, k]) => `M${n(x - .3 * k)} ${n(-y - .12 * k)}Q${n(x - .12 * k)} ${n(-y - .16 * k)} ${n(x)} ${n(-y)}Q${n(x + .12 * k)} ${n(-y - .16 * k)} ${n(x + .3 * k)} ${n(-y - .12 * k)}`).join(''), r: 'trait' }],
  troisd: [{ d: 'M-1.9 .05A1.9 .34 0 0 0 1.9 .05M1.9 .05L1.62 .1M1.9 .05L1.86 .32', r: 'trait' }],
}
