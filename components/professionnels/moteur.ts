import { ids, jours, metiers, simu, tables, type IdMetier } from '../../content/professionnels.ts'
import type { L, Lang } from '../../lib/i18n.ts'

/** Tout ce que le visiteur a répondu. Le reste de la scène s’en déduit : revenir en arrière ne coûte rien. */
export type Rep = { offre: number; n: number; jour: number; creneau: number | null; table: number | null; nom: string; extra: string; presence: '' | 'oui' | 'non'; note: number }
export type Champ = 'creneau' | 'table' | 'nom' | 'presence' | 'note'
export type Fait = { cle: string; texte: string; vous?: boolean }
export const DERNIERE = 6

export const depart = (m: IdMetier): Rep => ({ offre: 0, n: metiers[m].simu.n?.depart ?? 1, jour: 0, creneau: null, table: null, nom: '', extra: '', presence: '', note: 0 })

/** Créneaux et tables déjà pris : un exemple fixe, toujours le même, avec assez de places libres pour jouer. */
export const pris = (jour: number, creneau: number) => (jour * 3 + creneau * 2) % 5 === 1
export const tablePrise = (jour: number, creneau: number, t: number) => (t * 5 + jour * 3 + creneau * 4) % 7 < 3
export const tableConvient = (r: Rep, t: number) => r.creneau != null && tables[t] >= r.n && !tablePrise(r.jour, r.creneau, t)
export const resteTable = (r: Rep) => tables.some((_, t) => tableConvient(r, t))

/** Ce qui manque pour quitter une étape. */
export function manque(m: IdMetier, etape: number, r: Rep): Champ | null {
  if (etape === 1) { if (r.creneau == null) return 'creneau'; if (m === 'restaurant' && (r.table == null || !tableConvient(r, r.table))) return 'table' }
  if (etape === 2 && !r.nom.trim()) return 'nom'
  if (etape === 4 && !r.presence) return 'presence'
  if (etape === 5 && r.presence === 'oui' && !r.note) return 'note'
  return null
}
/** Complète une étape avec les réponses d’exemple, pour la lecture automatique et les sauts. */
export function completer(m: IdMetier, etape: number, r: Rep, lang: Lang): Rep {
  const s = { ...r }, S = metiers[m].simu
  if (etape === 1) {
    if (m === 'restaurant') {
      if (s.table != null && !tableConvient(s, s.table)) s.table = null
      if (s.creneau == null || !resteTable(s)) for (let k = 0; k < 12; k++) { s.jour = (r.jour + Math.floor(k / 4)) % 3; s.creneau = (k + 1) % 4; if (resteTable(s)) break }
      s.table ??= tables.findIndex((_, t) => tableConvient(s, t))
    } else s.creneau ??= [0, 1, 2, 3].find(c => !pris(s.jour, c))!
  }
  if (etape === 2) { s.nom = s.nom.trim() || simu.tel.exempleNom[lang]; s.extra ||= S.extra.exemple[lang] }
  if (etape === 4) s.presence ||= 'oui'
  if (etape === 5 && s.presence === 'oui') s.note ||= 5
  return s
}

export function remplir(t: L, m: IdMetier, r: Rep, lang: Lang) {
  const S = metiers[m].simu, rien = S.extra.choix?.[lang][0] ?? { fr: 'rien à signaler', en: 'nothing to add' }[lang]
  const v: Record<string, string | number> = { nom: r.nom.trim(), n: r.n, jour: jours[lang][r.jour], heure: S.creneaux[lang][r.creneau ?? 0], offre: S.offres[lang][r.offre].toLocaleLowerCase(lang), extra: (r.extra.trim() || rien).toLocaleLowerCase(lang), table: (r.table ?? 0) + 1, note: r.note }
  const s = t[lang].replace(/\{(\w+)\}/g, (tout, k) => String(v[k] ?? tout))
  return s[0].toLocaleUpperCase(lang) + s.slice(1)
}

/** Ce qui s’est fait dans la maison, étape par étape. */
export function journal(m: IdMetier, etape: number, r: Rep, lang: Lang): Fait[][] {
  const S = metiers[m].simu, F = simu.faits, d = (cle: string, t: L, vous?: boolean): Fait => ({ cle, texte: remplir(t, m, r, lang), vous }), non = r.presence === 'non'
  const tout = [
    [d('visite', F.visite)], [d('choix', F.choix)], [d('verifie', F.verifie)],
    S.faits[lang].map((x, i) => d('fait' + i, { fr: x, en: x })),
    [d('rappel', F.rappel), ...(r.presence ? [non ? d('annule', S.annule) : d('vient', F.vient)] : [])],
    non ? [d('relance', F.relance)] : [d('avis', F.avis), ...(r.note ? [m === 'medical' ? d('note', F.noteMedicale) : r.note > 3 ? d('note', F.noteBonne, true) : d('note', F.noteBasse, true)] : [])],
    [...(non ? [] : [d('retour', S.retour)]), d('bord', F.bord)],
  ]
  return tout.slice(0, etape + 1)
}

/** L’heure de la scène : jour en toutes lettres, heures et minutes. */
export function moment(m: IdMetier, etape: number, r: Rep, lang: Lang): { jour: string; h: number; min: number } {
  const S = { fr: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] }[lang], j = 3 + r.jour, fin = m === 'hotel' ? j + r.n : j
  const [jour, h, min] = etape < 4 ? [1, 21, 40 + etape] : etape === 4 ? [j - 1, 18, 0] : etape === 5 ? [fin % 7, m === 'restaurant' ? 23 : m === 'hotel' ? 11 : 20, 30] : [(fin + 1) % 7, 8, 0]
  return { jour: S[jour], h, min }
}
export const heure = (h: number, min: number, lang: Lang) => lang === 'fr' ? `${h}\u00a0h${min ? '\u00a0' + String(min).padStart(2, '0') : ''}` : `${h % 12 || 12}${min ? ':' + String(min).padStart(2, '0') : ''}\u00a0${h < 12 ? 'am' : 'pm'}`

/** Les barres du tableau de bord, avec ce que le visiteur vient d’ajouter. */
export const barres = (m: IdMetier, r: Rep) => metiers[m].simu.barres.valeurs.map((v, i) => ({ base: v, plus: i === r.jour + 3 && r.presence !== 'non' ? (m === 'restaurant' || m === 'hotel' || m === 'commerce' ? r.n : 1) : 0 }))

export const lireMetier = (q: string): IdMetier => { const m = new URLSearchParams(q).get('metier') as IdMetier; return ids.includes(m) ? m : 'restaurant' }
/** 2,66 → « 2 h 40 », « 2 hr 40 min » */
export const dureeHeures = (h: number, lang: Lang) => { const m = Math.round(h * 12) * 5, H = Math.floor(m / 60), r = m % 60; return !H ? `${r}\u00a0min` : lang === 'fr' ? `${H}\u00a0h${r ? '\u00a0' + String(r).padStart(2, '0') : ''}` : `${H}\u00a0hr${r ? `\u00a0${r}\u00a0min` : ''}` }
