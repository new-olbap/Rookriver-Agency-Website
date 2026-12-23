/** Place les gouttes autour de la question. Le rayon est une donnée, on n'y touche jamais ; l'angle est libre, il sert à ce que rien ne se chevauche. */
export type Goutte = { ro: number; r: number; l: number; h: number; a: number }
export type Place = { a: number; cote: number; muet: boolean }
export type Cadre = { x: number; y: number; l: number; h: number; cx: number; cy: number; soleil: number; textes: Boite[]; cotes: number[] }
export type Boite = [x0: number, y0: number, x1: number, y1: number]
export const JEU = 8
const TOUR = 2 * Math.PI, PAS = TOUR / 48, MARGE = 5

/** boîte d'une goutte et de son étiquette, posée à droite (1), à gauche (-1), au-dessus (2) ou en dessous (-2) */
export const boite = (g: Goutte, { a, cote, muet }: Place, f: Cadre): Boite => {
  const x = f.cx + g.ro * Math.cos(a), y = f.cy + g.ro * Math.sin(a), cotes = Math.abs(cote) < 2, l = muet || !cotes ? 0 : g.l + JEU, h = muet || cotes ? 0 : g.h + 3, w = muet ? g.r : Math.max(g.r, cotes ? 0 : g.l / 2), v = muet ? g.r : Math.max(g.r, cotes ? g.h / 2 : 0)
  return [x - w - (cote < 0 ? l : 0), y - v - (cote > 0 ? h : 0), x + w + (cote > 0 ? l : 0), y + v + (cote < 0 ? h : 0)]
}
const recouvre = (a: Boite, b: Boite) => {
  const l = Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + MARGE, h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + MARGE
  return l > 0 && h > 0 ? 1 + l * h / 900 : 0
}
/** ce qu'une boîte a de gênant : elle sort du cadre, mord sur la question, sur un texte ou sur une autre */
const gene = (b: Boite, f: Cadre, autres: Boite[]) => {
  const dehors = Math.max(0, f.x - b[0]) + Math.max(0, f.y - b[1]) + Math.max(0, b[2] - f.x - f.l) + Math.max(0, b[3] - f.y - f.h)
  const dx = Math.max(b[0] - f.cx, 0, f.cx - b[2]), dy = Math.max(b[1] - f.cy, 0, f.cy - b[3]), dedans = f.soleil + 4 - Math.hypot(dx, dy)
  let c = (dehors > .5 ? 1 + dehors / 20 : 0) + (dedans > 0 ? 1 + dedans / 20 : 0)
  for (const t of f.textes) c += recouvre(b, t)
  for (const o of autres) c += recouvre(b, o)
  return c
}

/** G est rangé du lien le plus fort au plus faible : les plus forts choisissent d'abord, et gardent leur étiquette s'il n'y a pas la place pour tous. */
export function placer(G: Goutte[], f: Cadre): Place[] {
  const P: Place[] = [], B: Boite[] = []
  for (let tour = 0, avant = ''; tour < 4; tour++) {
    G.forEach((g, i) => {
      const autres = B.filter((_, j) => j !== i); let mieux = Infinity
      const serre = (a: number) => P.reduce((c, q, j) => j === i ? c : c + Math.max(0, .5 - Math.abs(a - q.a - TOUR * Math.round((a - q.a) / TOUR))), 0) // on préfère répartir autour du centre
      for (let k = 0; k <= 24; k++) for (const sens of k ? [k, -k] : [0]) for (const cote of f.cotes) {
        const p = { a: g.a + sens * PAS, cote, muet: false }, cout = k * .02 + (Math.abs(cote) < 2 && cote * Math.cos(p.a) < -.15 ? .3 : 0) + serre(p.a) * .6
        if (cout >= mieux) continue
        const b = boite(g, p, f), c = cout + 10 * gene(b, f, autres)
        if (c < mieux) { mieux = c; P[i] = p; B[i] = b }
      }
    })
    const etat = P.map(p => `${p.a} ${p.cote}`).join(); if (etat === avant) break // plus rien ne bouge : le tour suivant referait le même calcul
    avant = etat
  }
  // le plus fort est servi le premier : si sa place est prise, il va au plus près où son nom tient ; sinon la goutte reste seule, là où elle ne couvre le nom de personne
  const gardees: Boite[] = [], noms: Boite[] = []
  G.forEach((g, i) => {
    if (gene(B[i], f, gardees)) {
      const { a, cote } = P[i], angles = Array.from({ length: 49 }, (_, k) => a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * PAS)
      const seule = (p: Place) => { const b = boite(g, p, f); return 10 * gene(b, f, noms) + gene(b, f, B.slice(i + 1)) }
      P[i] = angles.flatMap(a => f.cotes.map(cote => ({ a, cote, muet: false }))).find(p => !gene(boite(g, p, f), f, gardees))
        ?? angles.map(a => ({ a, cote, muet: true })).reduce((x, y) => seule(y) < seule(x) ? y : x)
      B[i] = boite(g, P[i], f)
    }
    gardees.push(B[i]); if (!P[i].muet) noms.push(B[i])
  })
  return P
}
