import { delais, directions, fonctions, offres, projets, reglages, type Delai, type Direction, type IdFonction, type IdOffre, type Profil, type TypeProjet } from '../content/tarifs.ts'
import type { L, Lang } from './i18n'

export type Choix = { profil: Profil | null; projets: TypeProjet[]; pages: number; /** une automatisation = une tâche */ taches: number; direction: Direction; fonctions: IdFonction[]; budget: number | null; delai: Delai }
export const choixVide: Choix = { profil: null, projets: [], pages: 3, taches: 1, direction: 'minimaliste', fonctions: [], budget: null, delai: 'normal' }

export type F = [bas: number, haut: number]
/** Une ligne du devis. `cuivre` : payé une fois. `eau` : payé chaque mois. */
export type Ligne = { id: string; nom: L; cuivre: F; eau: F; compris?: boolean }
export type Devis = { lignes: Ligne[]; cuivre: F; eau: F; semaines: F; offre: IdOffre }

type Base = { nom: L; prix: F; page?: F; semaines: F; mois?: F; visuel: boolean }
type Fonct = { nom: L; prix: F; page?: F; semaines: F; mois?: F; rang: 1 | 2 | 3; compris?: TypeProjet[]; visuel?: boolean }
const P: Record<TypeProjet, Base> = projets, O: Record<IdFonction, Fonct> = fonctions
const zero: F = [0, 0]
export const TACHES_MAX = 10
const plus = (a: F, b: F): F => [a[0] + b[0], a[1] + b[1]], fois = (a: F, k: number): F => [a[0] * k, a[1] * k]
/** Arrondi lisible : à 5 € sous 100, à 10 € sous 1 000, à 50 € au-delà. Le bas descend, le haut monte. */
export const arrondir = ([a, b]: F): F => { const p = (n: number) => n < 100 ? 5 : n < 1000 ? 10 : 50; return [Math.floor(a / p(a) + 1e-9) * p(a), Math.ceil(b / p(b) - 1e-9) * p(b)] }

const pagesEnPlus = (n: number) => { const x = Math.max(0, Math.min(reglages.pagesMax, Math.round(n)) - 1), plein = Math.min(x, reglages.pagesPleinTarif - 1); return plein + (x - plein) * reglages.remisePage }
export const aDesPages = (c: Pick<Choix, 'projets'>) => c.projets.some(p => P[p].page)
/** Une fonction n'est proposée que si elle a un sens pour les projets choisis. */
export const possible = (id: IdFonction, ps: TypeProjet[]) => !ps.length || !O[id].visuel || ps.some(p => P[p].visuel && p !== 'identite')

/** Moteur de prix : seul endroit du site où un montant est calculé. */
export function chiffrer(c: Choix): Devis {
  const kd = delais[c.delai].k, supp = pagesEnPlus(c.pages), lignes: Ligne[] = []
  // le projet le plus long donne le rythme, les autres avancent en parallèle
  const tries = [...new Set(c.projets)].sort((a, b) => P[b].prix[1] - P[a].prix[1])
  // la première tâche compte en entier, les suivantes partagent le travail de départ, comme deux projets menés ensemble
  const n = Math.max(1, Math.min(TACHES_MAX, Math.round(c.taches))), taches = (id: string) => id === 'automatisation' ? n : 1, prises = (id: string) => 1 + (taches(id) - 1) * reglages.ensemble
  const nommer = (id: string, nom: L): L => taches(id) > 1 ? { fr: `${n} automatisations`, en: `${n} automations` } : nom
  let semaines = zero
  tries.forEach((id, i) => {
    const p = P[id], k = (p.visuel ? directions[c.direction].k : 1) * (i ? reglages.ensemble : 1) * kd
    lignes.push({ id, nom: nommer(id, p.nom), cuivre: fois(p.page ? plus(p.prix, fois(p.page, supp)) : p.prix, k * prises(id)), eau: fois(p.mois ?? zero, taches(id)) })
    semaines = plus(semaines, fois(p.semaines, (i ? .4 : 1) + (taches(id) - 1) * .4))
  })
  if (tries.some(p => P[p].page)) semaines = plus(semaines, fois([.12, .3], supp))
  for (const id of Object.keys(O) as IdFonction[]) {
    if (!c.fonctions.includes(id) || !possible(id, c.projets)) continue
    const f = O[id], compris = f.compris?.some(p => c.projets.includes(p))
    if (compris) { lignes.push({ id, nom: f.nom, cuivre: zero, eau: zero, compris }); continue }
    lignes.push({ id, nom: nommer(id, f.nom), cuivre: fois(f.page ? plus(f.prix, fois(f.page, supp)) : f.prix, kd * prises(id)), eau: fois(f.mois ?? zero, taches(id)) })
    semaines = plus(semaines, fois(f.semaines, .7 + (taches(id) - 1) * .4))
  }
  if (tries.some(p => p !== 'identite')) lignes.push({ id: 'hebergement', nom: { fr: 'Hébergement et nom de domaine', en: 'Hosting and domain name' }, cuivre: zero, eau: reglages.hebergement })
  const somme = (k: 'cuivre' | 'eau') => lignes.reduce((a, l) => plus(a, l[k]), zero), t = fois(semaines, delais[c.delai].t)
  return { lignes: lignes.map(l => ({ ...l, cuivre: arrondir(l.cuivre), eau: arrondir(l.eau) })), cuivre: arrondir(somme('cuivre')), eau: arrondir(somme('eau')), semaines: tries.length ? [Math.max(1, Math.round(t[0])), Math.max(1, Math.ceil(t[1]))] : zero, offre: conseiller(c) }
}

/** Quelle offre correspond : une règle lisible, pas un score. */
export function conseiller(c: Choix): IdOffre {
  if (c.projets.includes('application') || c.projets.length > 2) return 'surmesure'
  if (c.fonctions.includes('troisd') || c.projets.includes('experience') || c.direction === 'immersif') return 'immersion'
  if (c.projets.includes('boutique') || c.fonctions.length > 2 || directions[c.direction].k > 1.1 || c.pages > 6) return 'signature'
  return 'essentiel'
}

/** Pour tenir dans le budget : on reporte d'abord ce qui peut attendre, le plus cher en premier, puis on réduit : moins de tâches, moins de pages, sans urgence, le style le plus simple. `choix` reste l'objet reçu quand tout tient déjà. */
export function tenir(c: Choix): { choix: Choix; reportes: IdFonction[]; tient: boolean } {
  let choix = c; const reportes: IdFonction[] = []
  const ok = () => c.budget == null || chiffrer(choix).cuivre[0] <= c.budget
  const file = c.fonctions.filter(id => chiffrer(c).lignes.some(l => l.id === id && l.cuivre[1] > 0)).sort((a, b) => O[b].rang - O[a].rang || O[b].prix[1] - O[a].prix[1])
  while (!ok() && file.length) { const id = file.shift()!; reportes.push(id); choix = { ...choix, fonctions: choix.fonctions.filter(f => f !== id) } }
  const moins = (k: 'taches' | 'pages') => Array.from({ length: Math.max(0, c[k] - 1) }, (_, i) => ({ [k]: c[k] - 1 - i }))
  for (const p of [...moins('taches'), ...(aDesPages(c) ? moins('pages') : []), { delai: 'souple' as const }, { direction: 'minimaliste' as const }]) { if (ok()) break; choix = { ...choix, ...p } }
  return { choix, reportes, tient: ok() }
}

/** Prix d'appel d'une offre, d'un projet seul ou d'une fonction, toujours tiré du même moteur. */
export const devisOffre = (id: IdOffre) => { const e = offres[id].exemple; return e && chiffrer({ ...choixVide, ...e }) }
export const devisProjet = (id: TypeProjet, pages = 1) => chiffrer({ ...choixVide, projets: [id], pages })

const formats: Partial<Record<Lang, Intl.NumberFormat>> = {} // en créer un coûte bien plus que s'en servir
export const euros = (n: number, lang: Lang) => (formats[lang] ??= new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })).format(n)
export const fourchette = ([a, b]: F, lang: Lang) => a === b ? euros(a, lang) : lang === 'fr' ? `de ${euros(a, lang)} à\u00a0${euros(b, lang)}` : `${euros(a, lang)} to\u00a0${euros(b, lang)}`
export const duree = ([a, b]: F, lang: Lang) => { const s = (n: number) => lang === 'fr' ? `semaine${n > 1 ? 's' : ''}` : `week${n > 1 ? 's' : ''}`; return a === b ? `${a}\u00a0${s(a)}` : lang === 'fr' ? `${a}\u00a0à\u00a0${b}\u00a0${s(b)}` : `${a}\u00a0to\u00a0${b}\u00a0${s(b)}` }

/** L'estimation tient dans une adresse : on la partage, on la rouvre ailleurs, elle survit au ménage du navigateur. */
const cles = { p: Object.keys(projets), f: Object.keys(fonctions), d: Object.keys(directions), t: Object.keys(delais) }
export const versAdresse = (c: Choix) => new URLSearchParams({ ...(c.profil && { qui: c.profil }), quoi: c.projets.join('.'), pages: String(c.pages), ...(c.taches > 1 && { taches: String(c.taches) }), style: c.direction, avec: c.fonctions.join('.'), ...(c.budget && { budget: String(c.budget) }), rythme: c.delai }).toString()
export function depuisAdresse(q: string): Choix | null {
  const u = new URLSearchParams(q); if (!u.get('quoi')) return null
  const liste = (k: string, permis: string[]) => [...new Set((u.get(k) ?? '').split('.'))].filter(x => permis.includes(x)), un = (k: string, permis: string[], d: string) => permis.includes(u.get(k) ?? '') ? u.get(k)! : d
  const n = (k: string, d: number, max: number) => { const v = Math.round(Number(u.get(k))); return v > 0 ? Math.min(v, max) : d }
  const c = { profil: ['particulier', 'independant', 'association', 'entreprise', 'startup', 'autre'].includes(u.get('qui') ?? '') ? u.get('qui') as Profil : null, projets: liste('quoi', cles.p) as TypeProjet[], pages: n('pages', 3, reglages.pagesMax), taches: n('taches', 1, TACHES_MAX), direction: un('style', cles.d, 'minimaliste') as Direction, fonctions: liste('avec', cles.f) as IdFonction[], budget: n('budget', 0, 1e6) || null, delai: un('rythme', cles.t, 'normal') as Delai }
  return c.projets.length ? c : null
}
