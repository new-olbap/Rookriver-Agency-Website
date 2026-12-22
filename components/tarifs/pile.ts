import { directions, fonctions, offres, projets, type Direction, type IdFonction, type IdOffre, type TypeProjet } from '../../content/tarifs.ts'
import { aDesPages, chiffrer, choixVide, conseiller, possible, type Choix, type F } from '../../lib/prix.ts'
import type { L } from '../../lib/i18n'

/** Un bloc du bassin. `p:` projet, `f:` option : « automatisation » existe dans les deux listes. */
export type Id = `p:${TypeProjet}` | `f:${IdFonction}` | 'pages' | 'style'
export type Bloc = { id: Id; nom: L; prix: F; plaques?: number }
/** Bloc posé : colonne et largeur en sixièmes du bassin, pied et hauteur en euros. Largeur × hauteur = prix haut : c'est ce volume qui déplace l'eau. */
export type Pose = Bloc & { col: number; l: number; y: number; h: number }
export const COLS = 6
/** Part de l'échelle déjà remplie d'eau à zéro euro, et air laissé au-dessus. */
export const REPOS = .26, AIR = .07

const court: Partial<Record<Id, L>> = {
  'p:site': { fr: 'Site web', en: 'Website' }, 'p:portfolio': { fr: 'Portfolio', en: 'Portfolio' }, 'p:boutique': { fr: 'Boutique', en: 'Shop' }, 'p:application': { fr: 'Application', en: 'Web app' },
  'p:assistant': { fr: 'Assistant IA', en: 'AI assistant' }, 'p:automatisation': { fr: 'Automatisation', en: 'Automation' }, 'p:identite': { fr: 'Identité', en: 'Identity' }, 'p:experience': { fr: 'Expérience', en: 'Experience' },
  'f:seo': { fr: 'Référencé', en: 'SEO' }, 'f:reservation': { fr: 'Réservation', en: 'Booking' }, 'f:paiement': { fr: 'Paiement', en: 'Payment' }, 'f:cms': { fr: 'Modifiable', en: 'Editable' }, 'f:multilingue': { fr: 'Langues', en: 'Languages' },
  'f:automatisation': { fr: 'Automatisation', en: 'Automation' }, 'f:comptes': { fr: 'Comptes', en: 'Accounts' }, 'f:tableau': { fr: 'Tableau de bord', en: 'Dashboard' }, 'f:ia': { fr: 'Assistant IA', en: 'AI assistant' }, 'f:animations': { fr: 'Animations', en: 'Motion' }, 'f:troisd': { fr: '3D', en: '3D' },
}

/** Taille les blocs d'une estimation. Le projet est coupé en trois (une page, les pages en plus, le style) pour qu'on puisse en retirer un morceau ; la somme reste la ligne de chiffrer(). */
export function tailler(c: Choix): Bloc[] {
  const ligne = (o: Partial<Choix>) => new Map(chiffrer({ ...c, ...o }).lignes.map(l => [l.id, l]))
  const tout = chiffrer(c), nu = ligne({ pages: 1, direction: 'minimaliste', fonctions: [] }), plat = ligne({ direction: 'minimaliste', fonctions: [] }), pages: F = [0, 0], style: F = [0, 0]
  const blocs: Bloc[] = []
  tout.lignes.forEach((l, i) => {
    if (i >= new Set(c.projets).size) { if (l.cuivre[1] > 0) blocs.push({ id: `f:${l.id as IdFonction}`, nom: court[`f:${l.id as IdFonction}`] ?? l.nom, prix: l.cuivre }); return }
    const a = nu.get(l.id)!.cuivre, b = plat.get(l.id)!.cuivre
    blocs.push({ id: `p:${l.id as TypeProjet}`, nom: court[`p:${l.id as TypeProjet}`] ?? l.nom, prix: a })
    for (const k of [0, 1]) { pages[k] += b[k] - a[k]; style[k] += l.cuivre[k] - b[k] }
  })
  if (pages[1] > 0) blocs.push({ id: 'pages', nom: { fr: `${c.pages - 1} page${c.pages > 2 ? 's' : ''} de plus`, en: `${c.pages - 1} more page${c.pages > 2 ? 's' : ''}` }, prix: pages, plaques: c.pages - 1 })
  if (style[1] > 0) blocs.push({ id: 'style', nom: { fr: `Style ${directions[c.direction].nom.fr.toLowerCase()}`, en: `${directions[c.direction].nom.en} style` }, prix: style })
  return blocs
}

/** Une option posée sur un site d'une page : sa ligne du barème. */
export const option = (f: IdFonction) => chiffrer({ ...choixVide, projets: ['site'], pages: 1, fonctions: [f] }).lignes[1]

/** Haut de l'échelle graduée : fixe pour les quatre offres, elle ne double que si le niveau la dépasse. */
export const echelle = (haut: number) => { let e = 12000; while (haut > e * .97) e *= 2; return e }

/** `min` : largeur la plus étroite permise (3 au téléphone, pour que le nom tienne). `plus` : de quoi élargir un bloc trop haut. */
export const gabarit = (haut: number, min = 2, plus = 0) => { const l = Math.min(COLS, (haut > 6000 ? 5 : [2, 3].find(u => u >= min && haut * COLS / u <= 3000) ?? 4) + plus); return { l, h: haut * COLS / l } }
const sommets = (pile: Pose[]) => { const s = Array<number>(COLS).fill(0); for (const p of pile) for (let i = p.col; i < p.col + p.l; i++) s[i] = Math.max(s[i], p.y + p.h); return s }

/** Chaque bloc descend jusqu'à toucher le fond ou un autre bloc. */
export function retomber(pile: Pose[]): Pose[] {
  const pose: Pose[] = []
  for (const p of [...pile].sort((a, b) => a.y - b.y)) pose.push({ ...p, y: Math.max(...sommets(pose).slice(p.col, p.col + p.l)) })
  return pose
}

/** Haut de l'eau au-dessus du fond, en euros : le zéro de l'échelle a déjà de l'eau sous lui. */
export const profondeur = (blocs: Bloc[]) => { const haut = blocs.reduce((s, b) => s + b.prix[1], 0); return haut + REPOS * echelle(haut) }
const sommet = (pile: Pose[]) => Math.max(0, ...sommets(pile))
function poserSur(pile: Pose[], b: Bloc, eau: number, souhait?: number, min = 2, plus = 0): Pose[] {
  const g = gabarit(b.prix[1], min, plus), s = sommets(pile)
  const note = (col: number) => { const d = s.slice(col, col + g.l), y = Math.max(...d); return y + g.h + d.reduce((v, x) => v + y - x, 0) * .3 + (souhait === undefined ? 0 : y + g.h > eau ? 1e6 : Math.abs(col - souhait) * 1e4) }
  let col = 0
  for (let i = 1; i <= COLS - g.l; i++) if (note(i) < note(col)) col = i
  return [...pile, { ...b, ...g, col, y: Math.max(...s.slice(col, col + g.l)) }]
}

/** Met la pile à jour en dérangeant le moins possible ce qui est déjà posé. `souhait` : le bloc lâché à la main garde sa place s'il y reste sous l'eau.
 *  Un bloc qui dépasse ne déplacerait pas tout son volume, et le niveau mentirait : on glisse alors les blocs du dessus, puis on retasse tout, et en dernier recours on élargit les blocs. */
export function ranger(avant: Pose[], blocs: Bloc[], souhait?: { id: Id; col: number }, min = 2): Pose[] {
  const vieux = new Map(avant.map(p => [p.id, p])), eau = profondeur(blocs), gros = [...blocs].sort((a, b) => b.prix[1] - a.prix[1])
  let pile = retomber(blocs.flatMap(b => { const p = vieux.get(b.id), g = gabarit(b.prix[1], min); return p && b.id !== souhait?.id ? [{ ...b, ...g, y: p.y, col: Math.min(p.col, COLS - g.l) }] : [] }))
  for (const b of gros.filter(b => !pile.some(p => p.id === b.id))) pile = poserSur(pile, b, eau, b.id === souhait?.id ? souhait.col : undefined, min)
  if (sommet(pile) <= eau) return pile
  const essais = [1, 2, 3, 4].map(n => { const garde = [...pile].sort((a, b) => a.y + a.h - b.y - b.h).slice(0, -n), ids = new Set(garde.map(p => p.id)); return gros.filter(b => !ids.has(b.id)).reduce((p, b) => poserSur(p, b, eau, undefined, min), retomber(garde)) })
  const h = (b: Bloc) => gabarit(b.prix[1], min)
  for (const tri of [gros, [...gros].sort((a, b) => h(b).l - h(a).l || h(b).h - h(a).h), [...gros].sort((a, b) => h(b).h - h(a).h)]) for (const plus of [0, 1, 2, 3, 4]) essais.push(tri.reduce<Pose[]>((p, b) => poserSur(p, b, eau, undefined, min, plus), []))
  return essais.find(p => sommet(p) <= eau)! // des blocs larges comme le bassin tiennent toujours
}

export const pose = (c: Choix, id: Id) => id === 'pages' ? c.pages > 1 : id === 'style' ? c.direction !== 'minimaliste' : id[0] === 'p' ? c.projets.includes(id.slice(2) as TypeProjet) : c.fonctions.includes(id.slice(2) as IdFonction)
export type Refus = 'projet' | 'visuel' | 'compris'
/** Pourquoi une option ne peut pas être posée. */
export function refus(c: Choix, id: Id): Refus | null {
  if (id[0] !== 'f') return null
  const f = id.slice(2) as IdFonction, dans: readonly TypeProjet[] = 'compris' in fonctions[f] ? (fonctions[f] as { compris: TypeProjet[] }).compris : []
  return !c.projets.length ? 'projet' : !possible(f, c.projets) ? 'visuel' : dans.some(p => c.projets.includes(p)) ? 'compris' : null
}
/** Pose ou retire un bloc. Les options qui n'ont plus de projet pour les porter sortent avec lui. */
export function basculer(c: Choix, id: Id): Choix {
  if (id === 'pages') return { ...c, pages: c.pages > 1 ? 1 : 3 }
  if (id === 'style') return { ...c, direction: 'minimaliste' as Direction }
  const inverse = <T,>(l: T[], x: T) => l.includes(x) ? l.filter(y => y !== x) : [...l, x]
  if (id[0] === 'f') return refus(c, id) ? c : { ...c, fonctions: inverse(c.fonctions, id.slice(2) as IdFonction) }
  const n = { ...c, projets: inverse(c.projets, id.slice(2) as TypeProjet) }
  return { ...n, pages: aDesPages(n) ? n.pages : 1, fonctions: n.fonctions.filter(f => !refus(n, `f:${f}`)) }
}

/** Point de départ versé dans le bassin. « Sur mesure » n'a pas de prix : on en donne un exemple, annoncé comme tel. */
export const depart = (id: IdOffre): Choix => ({ ...choixVide, ...(offres[id].exemple ?? { projets: ['application', 'assistant'], pages: 1, fonctions: ['maintenance'] }) }) as Choix

/** Les trois questions : ce qu'il faut, la taille, ce qui compte. */
export const besoins = { ...Object.fromEntries(Object.keys(projets).map(p => [p, [p]])), plusieurs: ['site', 'assistant', 'automatisation'] } as Record<TypeProjet | 'plusieurs', TypeProjet[]>
export const envies = {
  clair: { direction: 'minimaliste', fonctions: [] },
  unique: { direction: 'luxe', fonctions: ['seo', 'animations'] },
  marquant: { direction: 'immersif', fonctions: ['animations', 'troisd'] },
} satisfies Record<string, Pick<Choix, 'direction' | 'fonctions'>>
export type Raison = 'seul' | 'application' | 'plusieurs' | 'experience' | 'immersif' | 'boutique' | 'unique' | 'pages' | 'simple'
export function trouver(besoin: keyof typeof besoins, pages: number, envie: keyof typeof envies): { choix: Choix; offre: IdOffre | null; raison: Raison } {
  const ps = besoins[besoin], dessine = ps.some(p => projets[p].visuel && p !== 'identite')
  const choix: Choix = { ...choixVide, projets: ps, pages: aDesPages({ projets: ps }) ? pages : 1, ...(dessine && envies[envie]) }
  choix.fonctions = choix.fonctions.filter(f => !refus(choix, `f:${f}`))
  if (!dessine) return { choix, offre: null, raison: 'seul' }
  const offre = conseiller(choix)
  const raison: Raison = offre === 'surmesure' ? ps.includes('application') ? 'application' : 'plusieurs' : offre === 'immersion' ? ps.includes('experience') ? 'experience' : 'immersif' : offre === 'essentiel' ? 'simple' : ps.includes('boutique') ? 'boutique' : envie === 'unique' ? 'unique' : 'pages'
  return { choix, offre, raison }
}
