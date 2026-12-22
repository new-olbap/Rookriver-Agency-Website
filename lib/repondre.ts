import { dossier } from '../content/assistant.ts'
import type { Lang } from './i18n'

/** Recherche locale, sans IA : retrouve la phrase du dossier qui répond, ou admet qu'elle n'y est pas. */
const VIDES = new Set('se sa son ses leur leurs ont ai as avons avez aussi tres bien le la les un une des du de d l et ou a à au aux en est sont ce cet cette ces je j tu il on nous vous ils mon ma mes votre vos notre nos que qu qui quoi quel quelle quels quelles combien comment quand pourquoi si ne pas plus pour par sur dans avec chez bonjour merci svp plait s y t m avez vous etes suis peut peux pouvez faire fait the a an of and or is are do does you your i my we our it to for on at in with can could would how what when where which much many please hello thanks there have has be this that will'.split(' '))
/** mots de tous les jours vers les mots du dossier */
const PROCHES: Record<string, string> = {
  prix: 'coute', tarif: 'coute', cout: 'coute', couter: 'coute', cher: 'coute', price: 'costs', cost: 'costs', ouvrez: 'ouvert', ouverture: 'ouvert', ouverts: 'ouvert', horaire: 'ouvert', horaires: 'ouvert', heure: 'ouvert', heures: 'ouvert', hours: 'open', opening: 'open', samedi: 'samedi', demain: 'ouvert', passer: 'ouvert', venir: 'ouvert', visit: 'open', come: 'open',
  pneu: 'crevaison', creve: 'crevaison', flat: 'puncture', tyre: 'puncture', tire: 'puncture', adresse: 'quai', situe: 'quai', ou: 'quai', address: 'quai', garer: 'park', voiture: 'park', park: 'park', parking: 'park', car: 'park', louer: 'loue', location: 'loue', loues: 'loue', rent: 'hired', rental: 'hired', hire: 'hired', garantie: 'garanties', garanti: 'garanties', warranty: 'guaranteed', guarantee: 'guaranteed', delai: 'prete', longtemps: 'prete', temps: 'prete', pret: 'prete', long: 'ready', soon: 'ready',
  electriques: 'electrique', ebike: 'electric', ebikes: 'electric', bikes: 'bike', velos: 'velo', batteries: 'batterie', depot: 'caution', deposit: 'deposit', groupes: 'groupe', gratuit: 'gratuit', gratuite: 'gratuit', quote: 'quotes', reparer: 'reparons', reparez: 'reparons', repare: 'reparons', repairs: 'repair', fix: 'repair',
}
export const mots = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(m => m && !VIDES.has(m)).map(m => PROCHES[m] ?? m)
const racine = (m: string) => m.length > 5 ? m.slice(0, 5) : m

export type Trouvaille = { piece: string; phrase: number; score: number }
/** Classe les phrases ; un mot rare dans le dossier pèse plus qu'un mot fréquent. */
export function chercher(question: string, lang: Lang): Trouvaille[] {
  const q = [...new Set(mots(question).map(racine))], tout = dossier.flatMap(d => d.phrases.map((p, i) => ({ piece: d.id, phrase: i, m: new Set([...mots(p[lang]), ...mots(d.titre[lang])].map(racine)), propre: new Set(mots(p[lang]).map(racine)) })))
  const poids = (m: string) => Math.log(1 + tout.length / (1 + tout.filter(t => t.m.has(m)).length))
  const max = q.reduce((n, m) => n + poids(m), 0) || 1
  return tout.map(t => ({ piece: t.piece, phrase: t.phrase, score: q.reduce((n, m) => n + (t.propre.has(m) ? poids(m) : t.m.has(m) ? poids(m) * .5 : 0), 0) / max })).sort((a, b) => b.score - a.score)
}
/** Une ou deux phrases du même document, ou rien si le dossier ne répond pas. */
export function repondre(question: string, lang: Lang): { piece: string; phrases: number[] } | null {
  const r = chercher(question, lang), p = r[0]
  if (!p || p.score < .34) return null
  return { piece: p.piece, phrases: r.filter(x => x.piece === p.piece && x.score > p.score * .82).slice(0, 2).map(x => x.phrase).sort() }
}
