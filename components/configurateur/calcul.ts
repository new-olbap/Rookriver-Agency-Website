import { delais, directions, fonctions, offres, profils, projets, type Direction, type IdFonction, type Profil, type TypeProjet } from '../../content/tarifs.ts'
import { metaux, P, R, T } from '../../content/configurateur.ts'
import { aDesPages, chiffrer, choixVide, depuisAdresse, duree, euros, fourchette, possible, versAdresse, type Choix, type Devis, type F, type Ligne } from '../../lib/prix.ts'
import type { Lang } from '../../lib/i18n'

/** Ce qu'on sait du visiteur. `fait` : les six questions auxquelles il a vraiment répondu. `atteint` : l'étape la plus haute visitée. */
export type Tour = { choix: Choix; fait: boolean[]; atteint: number; reportes: IdFonction[]; nom: string }
export const tourVide: Tour = { choix: choixVide, fait: Array(6).fill(false), atteint: 0, reportes: [], nom: '' }
export const etagesCoules = (t: Tour) => t.fait.filter((f, i) => f || i < t.atteint).length

/** Rien à dessiner : la question du style est sautée. */
export const saute = (i: number, c: Choix) => i === 2 && !visuel(c)
/** La première question encore sans réponse, ou -1. */
export const trou = (t: Tour) => t.fait.findIndex((f, i) => !f && !saute(i, t.choix))

const tousProjets = Object.keys(projets) as TypeProjet[], toutesFonctions = Object.keys(fonctions) as IdFonction[]
/** Les deux repères. Le bas : le moins que ce projet peut coûter. Le haut : un cas plausible, la taille et le style de l'offre Signature, avec les fonctions que nous conseillerions nous-mêmes. */
export function bornes(c: Choix, fait: boolean[]): F {
  const bas: Choix = { ...c, direction: fait[2] ? c.direction : 'minimaliste', pages: fait[3] ? c.pages : 1, fonctions: fait[3] ? c.fonctions : [], delai: fait[5] ? c.delai : 'souple' }
  const { pages, direction } = offres.signature.exemple
  const haut = (projets: TypeProjet[]): Choix => ({ ...c, projets, direction: fait[2] ? c.direction : direction, pages: fait[3] ? c.pages : pages, fonctions: fait[3] ? c.fonctions : suggerer({ choix: { ...choixVide, profil: c.profil, projets }, reportes: [] }).flatMap(x => x.ajout.fonctions ?? []), delai: fait[5] ? c.delai : 'rapide' })
  if (c.projets.length) return [chiffrer(bas).cuivre[0], chiffrer(haut(c.projets)).cuivre[1]]
  return [Math.min(...tousProjets.map(p => chiffrer({ ...bas, projets: [p] }).cuivre[0])), Math.max(...tousProjets.map(p => chiffrer(haut([p])).cuivre[1]))]
}

/** Une même échelle pour les prix et pour l'eau : 400 € au ras du lac, 60 000 € à la couronne. Logarithmique, car on compare des ordres de grandeur. */
const MIN = 400, MAX = 60000
export const hauteurPrix = (e: number) => .5 + 8.4 * Math.log(Math.min(MAX, Math.max(MIN, e)) / MIN) / Math.log(MAX / MIN)
export const prixHauteur = (y: number) => { const e = MIN * (MAX / MIN) ** Math.min(1, Math.max(0, (y - .5) / 8.4)), p = e < 1000 ? 50 : e < 5000 ? 100 : e < 20000 ? 500 : 1000; return Math.round(e / p) * p }

/** L'adresse partagée : l'estimation, plus ce qui a été mis de côté. Le nom n'y est jamais. */
export const adresseTour = (t: Tour) => versAdresse(t.choix) + (t.reportes.length ? `&tard=${t.reportes.join('.')}` : '')
export const reportesDe = (q: string, c: Choix) => { const l = (new URLSearchParams(q).get('tard') ?? '').split('.'); return toutesFonctions.filter(f => l.includes(f) && !c.fonctions.includes(f)) }

/** Mémoire locale : le même format que l'adresse partagée, donc vérifié par le même code. */
export const ecrire = (t: Tour) => JSON.stringify({ q: versAdresse(t.choix), fait: t.fait, atteint: t.atteint, reportes: t.reportes, nom: t.nom })
export function relire(brut: string | null): Tour | null {
  try {
    const o = JSON.parse(brut ?? ''); if (typeof o?.q !== 'string') return null
    // une tour sans projet choisi est valable ici, alors que l'adresse partagée l'exige
    const vide = /(^|&)quoi=(&|$)/.test(o.q), c = depuisAdresse(vide ? o.q.replace('quoi=', 'quoi=site') : o.q); if (!c) return null
    const fait = tourVide.fait.map((_, i) => o.fait?.[i] === true)
    return { choix: vide ? { ...c, projets: [] } : c, fait: vide ? fait.map((f, i) => i !== 1 && f) : fait, atteint: Math.min(6, Math.max(0, Number(o.atteint) || 0)), reportes: toutesFonctions.filter(f => o.reportes?.includes?.(f)), nom: String(o.nom ?? '').slice(0, 80) }
  } catch { return null }
}

export const liste = (x: string[], lang: Lang) => new Intl.ListFormat(lang === 'fr' ? 'fr' : 'en-GB', { type: 'conjunction' }).format(x)
/** « Un site » devient « un site » au milieu d'une phrase ; « AI » et « 3D » ne bougent pas. */
export const mini = (s: string) => /^\p{Lu}(\p{Ll}|\s|$)/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s
export const visuel = (c: Choix) => !c.projets.length || c.projets.some(p => projets[p].visuel)
export const pages = (n: number, lang: Lang) => `${n} ${T.page[lang][n > 1 ? 1 : 0]}`
export const nomComplet = (nom: string) => ['Rook & River', nom.trim()].filter(Boolean).join(' & ')
export const nomStyle = (d: Direction, lang: Lang) => d === 'surmesure' ? (lang === 'fr' ? 'à trouver ensemble' : 'to be found together') : mini(directions[d].nom[lang])

export function resumer(c: Choix, d: Devis, lang: Lang) {
  const fr = lang === 'fr', P = c.projets.map(p => mini(d.lignes.find(l => l.id === p)!.nom[lang]) + ('page' in projets[p] ? ` (${pages(c.pages, lang)})` : ''))
  const extra = d.lignes.slice(new Set(c.projets).size).filter(l => l.id in fonctions && !l.compris).map(l => mini(l.nom[lang]))
  const qui = c.profil && c.profil !== 'autre' ? (fr ? `Vous êtes ${mini(profils[c.profil].fr)}. ` : `You are ${mini(profils[c.profil].en)}. `) : ''
  const style = !visuel(c) ? '' : fr ? `, dans un style ${nomStyle(c.direction, lang)}` : c.direction === 'surmesure' ? ', in a style to be found together' : `, in ${/^[aeiou]/.test(nomStyle(c.direction, lang)) ? 'an' : 'a'} ${nomStyle(c.direction, lang)} style`
  return qui + (fr ? `Nous construirions ${liste(P, lang)}${style}.` : `We would build ${liste(P, lang)}${style}.`)
    + (extra.length ? (fr ? ` En plus\u00a0: ${liste(extra, lang)}.` : ` On top of that: ${liste(extra, lang)}.`) : '')
}
export function hypotheses(t: Tour, lang: Lang) {
  const { choix: c, fait } = t, h = R.h
  return [visuel(c) && !fait[2] && h.style[lang], !fait[3] && aDesPages(c) && h.fonctions[lang], !fait[5] && h.rythme[lang], visuel(c) && h.contenu[lang], (c.fonctions.includes('ia') || c.projets.includes('assistant')) && h.ia[lang], (c.fonctions.includes('automatisation') || c.projets.includes('automatisation')) && h.taches[lang], c.fonctions.includes('multilingue') && h.langues[lang], c.budget && h.budget[lang].replace('{b}', euros(c.budget, lang))].filter(x => typeof x === 'string')
}

const parProfil: Record<Profil, Direction> = { particulier: 'editorial', independant: 'organique', association: 'creatif', entreprise: 'corporate', startup: 'futuriste', autre: 'minimaliste' }
/** Le style à essayer en premier quand le visiteur n'en a pas choisi : un point de départ, pas un verdict. */
export const styleConseille = (c: Choix): Direction => c.projets.includes('experience') ? 'immersif' : c.projets.includes('portfolio') ? 'editorial' : c.projets.includes('boutique') || !c.profil ? 'minimaliste' : parProfil[c.profil]

export type Conseil = { id: string; etape: 1 | 3; ajout: Partial<Choix>; ligne: Ligne; raison: keyof typeof R.raisons }
/** Trois ajouts au plus, utiles à ce projet-ci, du plus utile au moins utile. Jamais ce qui est déjà choisi, mis de côté, compris ailleurs, ou qui ferait dépasser le budget donné. */
export function suggerer({ choix: c, reportes }: Pick<Tour, 'choix' | 'reportes'>): Conseil[] {
  const a = (...l: TypeProjet[]) => l.some(p => c.projets.includes(p)), qui = (...l: Profil[]) => l.some(p => p === c.profil), avec = (...l: IdFonction[]) => l.some(f => c.fonctions.includes(f))
  const f = (id: IdFonction, si: boolean, raison: Conseil['raison']) => si && !avec(id) && !reportes.includes(id) && possible(id, c.projets) && { id, etape: 3 as const, raison, ajout: { fonctions: [...c.fonctions, id] } }
  const p = (id: TypeProjet, si: boolean, raison: Conseil['raison']) => si && !a(id) && { id, etape: 1 as const, raison, ajout: { projets: [...c.projets, id] } }
  const idees = [
    p('site', a('identite') && c.projets.length === 1, 'site'),
    f('maintenance', a('boutique', 'application') || avec('paiement', 'comptes'), 'argent'),
    f('seo', a('site', 'boutique'), 'seo'),
    f('reservation', a('site') && !a('boutique') && qui('independant', 'entreprise'), 'reservation'),
    p('identite', a('site', 'boutique') && !qui('particulier'), 'identite'),
    f('automatisation', a('boutique', 'application') || avec('reservation'), 'automatisation'),
    f('tableau', a('automatisation', 'assistant'), 'tableau'),
    f('cms', a('site', 'portfolio', 'boutique'), 'cms'),
    f('animations', ['creatif', 'luxe', 'futuriste', 'immersif'].includes(c.direction), 'animations'),
    f('maintenance', c.projets.some(x => x !== 'identite'), 'entretien'),
    f('multilingue', qui('association', 'startup', 'entreprise'), 'langues'),
  ]
  const vus = new Set<string>()
  return idees.flatMap(x => {
    if (!x || vus.has(x.id)) return []
    const d = chiffrer({ ...c, ...x.ajout }), ligne = d.lignes.find(l => l.id === x.id)!
    if (ligne.compris || (c.budget != null && d.cuivre[0] > c.budget)) return []
    vus.add(x.id); return [{ ...x, ligne }]
  }).slice(0, 3)
}

/** Le brief en texte simple : copié, envoyé avec la demande, relu dans le PDF. */
export function brief(t: Tour, lang: Lang, lien: string, mentions: string[]) {
  const { choix: c } = t, d = chiffrer(c), fr = lang === 'fr', s = (x: { fr: string; en: string }) => x[lang], idees = suggerer(t)
  return [
    nomComplet(t.nom), '', resumer(c, d, lang), '',
    `${s(R.total)}${fr ? '\u00a0' : ''}: ${fourchette(d.cuivre, lang)} ${s(R.uneFois)}`,
    d.eau[1] > 0 && `${s(R.chaqueMois)[0].toUpperCase() + s(R.chaqueMois).slice(1)}${fr ? '\u00a0' : ''}: ${fourchette(d.eau, lang)}`,
    `${duree(d.semaines, lang)} ${s(R.travail)} (${mini(s(delais[c.delai].nom))})`,
    visuel(c) && s(R.style).replace('{s}', fr ? nomStyle(c.direction, lang) : s(directions[c.direction].nom)).replace('{m}', s(metaux[c.direction].nom)), '',
    ...d.lignes.map(l => `- ${s(l.nom)}${fr ? '\u00a0' : ''}: ${prixLigne(l, lang)}`),
    aDesPages(c) && `- ${pages(c.pages, lang)}`, '',
    t.reportes.length > 0 && `${s(R.plusTard)}${fr ? '\u00a0' : ''}: ${liste(t.reportes.map(f => mini(s(fonctions[f].nom))), lang)}`, t.reportes.length > 0 && '',
    ...(idees.length ? [s(R.conseils), ...idees.map(x => `- ${s(x.ligne.nom)}${fr ? '\u00a0' : ''}: ${prixLigne(x.ligne, lang)}`), ''] : []),
    s(R.hypotheses), ...hypotheses(t, lang).map(x => `- ${x}`), '', ...mentions, `${s(P.reprendre)}${fr ? '\u00a0' : ''}: ${lien}`,
  ].filter(x => typeof x === 'string').join('\n')
}
export const prixLigne = (l: Devis['lignes'][number], lang: Lang) => l.compris ? R.compris[lang] : [l.cuivre[1] > 0 && fourchette(l.cuivre, lang), l.eau[1] > 0 && `${fourchette(l.eau, lang)} ${T.parMois[lang]}`].filter(Boolean).join(', ')
