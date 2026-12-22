import { mots, type Demande, type Reglages } from '../../content/automatisations.ts'
import type { L, Lang } from '@/lib/i18n'

export type Categorie = keyof typeof mots.categories
export type Infos = { montant: number | null; date: Date | null; telephone: string | null; email: string | null; urgence: string | null }
export type Resultat = {
  recu: { nom: string; quand: Date; source: Reglages['source'] }
  infos: Infos
  tri: { categorie: Categorie; vus: string[]; prioritaire: boolean }
  fiche: { nom: string; suivi: Reglages['suivi'] }
  courriel: string
  creneaux: Date[]
  tableau: { comptes: Record<Categorie, number>; prevenu: boolean }
  temps: number
}

const MOIS: L<string[]> = { fr: ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'], en: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'] }
const JOURS: L<string[]> = { fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], en: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] }
/** Vocabulaire de chaque sujet, sans accents. L’ordre départage les ex aequo : ce qui casse passe avant ce qui se vend. */
const SUJETS: [Categorie, RegExp][] = [
  ['panne', /\b(en panne|pannes?|casse[es]*|fuites?|problemes?|marche (?:pas|plus)|fonctionne (?:pas|plus)|reclamation|decue?s?|rembourse\w*|abime[es]*|broken|broke down|leak\w*|problems?|not working|faulty|refund|complaint|damaged)\b/g],
  ['facture', /\b(factures?|facturation|reglement|virement|invoices?|payment|bank transfer)\b/g],
  ['prix', /\b(prix|devis|tarifs?|combien|cout\w*|estimation|budget|price|quote|cost|how much|estimate)\b/g],
  ['rdv', /\b(rendez-?vous|rdv|passer|visite|disponibles?|creneaux?|reserv\w+|appointment|visit|available|come and|book\w*|meet\w*|slot)\b/g],
]
const URGENT = /\b(urgent\w*|urgences?|au plus vite|rapidement|tout de suite|des que possible|aujourd'?hui|asap|emergency|as soon as possible|right away|today)\b/
const JOUR = 864e5
// shortcut: seulement les fériés à date fixe, un vrai agenda connaîtra les autres (Pâques, ponts)
const FERIES = ['1/1', '1/5', '8/5', '14/7', '15/8', '1/11', '11/11', '25/12', '26/12']

/** Minuscules, sans accents ni apostrophe typographique ; les positions de caractères sont conservées. */
const plat = (t: string) => [...t.normalize('NFC')].map(c => c === '’' ? "'" : c.normalize('NFD')[0]).join('').toLowerCase()
const midi = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)

export function lireMontant(texte: string): number | null {
  const n = '(\\d{1,3}(?:[ \\u00a0\\u202f.,]\\d{3})+|\\d+)(?:[.,](\\d{1,2}))?'
  const m = texte.match(new RegExp(`(?:€|£|eur)\\s*${n}\\s*(k)?(?![\\d])`, 'i')) ?? texte.match(new RegExp(`(?<![\\d.,])${n}\\s*(k)?\\s*(?:€|£|euros?\\b|eur\\b|pounds?\\b|balles\\b)`, 'i'))
  if (!m) return null
  const v = (+m[1].replace(/\D/g, '') + (m[2] ? +`.${m[2]}` : 0)) * (m[3] ? 1000 : 1)
  return v > 0 ? v : null
}

/** Date écrite en toutes lettres, en chiffres, ou relative à aujourd'hui ; toujours à venir. */
export function lireDate(texte: string, lang: Lang, ici: Date): Date | null {
  const t = plat(texte), futur = (mois: number, jour: number, an?: number) => {
    const d = new Date(an ?? ici.getFullYear(), mois, jour, 12)
    if (d.getMonth() !== mois || d.getDate() !== jour) return null // 31 février
    if (an == null && d < midi(ici)) d.setFullYear(d.getFullYear() + 1)
    return d
  }
  const iso = t.match(/\b(\d{4})-(\d\d)-(\d\d)\b/); if (iso) return futur(+iso[2] - 1, +iso[3], +iso[1])
  const noms = MOIS[lang].join('|')
  const m = t.match(new RegExp(`\\b(\\d{1,2})(?:er|st|nd|rd|th)?\\s+(?:of\\s+)?(${noms})(?:\\s+(20\\d\\d))?\\b`)); if (m) return futur(MOIS[lang].indexOf(m[2]), +m[1], m[3] ? +m[3] : undefined)
  const inv = lang === 'en' && t.match(new RegExp(`\\b(${noms})\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b`)); if (inv) return futur(MOIS.en.indexOf(inv[1]), +inv[2])
  const c = t.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(20\d\d|\d\d))?\b/); if (c) return futur(+c[2] - 1, +c[1], c[3] ? +c[3] % 2000 + 2000 : undefined)
  const dans = (n: number) => new Date(+midi(ici) + n * JOUR)
  if (/\b(apres-demain|day after tomorrow)\b/.test(t)) return dans(2)
  if (/\b(demain|tomorrow)\b/.test(t)) return dans(1)
  if (/\b(aujourd'hui|ce soir|today|tonight)\b/.test(t)) return dans(0)
  const j = JOURS[lang].findIndex(x => new RegExp(`\\b${x}\\b`).test(t))
  return j < 0 ? null : dans((j - ici.getDay() + 7) % 7 || 7)
}

export function extraire(d: Demande, lang: Lang, ici: Date): Infos {
  let t = d.message
  const email = t.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)?.[0] ?? null
  const telephone = t.match(/(?<![\d/-])(?:\+\d{1,3}[ .-]?)?\(?0?\d(?:[ .\-()\u00a0]*\d){7,11}(?![\d/-])/g)?.find(x => { const n = x.replace(/\D/g, '').length; return n > 8 && n < 14 })?.trim() ?? null
  if (telephone) t = t.replace(telephone, ' ') // ses chiffres ne doivent pas passer pour un montant
  const champ = d.budget.trim(), nombre = champ && lireMontant(/€|£|eur|pound/i.test(champ) ? champ : champ + ' €')
  return { montant: nombre || lireMontant(t), date: (d.date && lireDate(d.date, lang, ici)) || lireDate(t, lang, ici), telephone, email, urgence: plat(t).match(URGENT)?.[0] ?? null }
}

export function trier(message: string): { categorie: Categorie; vus: string[] } {
  const t = plat(message)
  let categorie: Categorie = 'autre', vus: string[] = []
  for (const [c, r] of SUJETS) { const v = [...new Set(t.match(r))]; if (v.length > vus.length) { categorie = c; vus = v } }
  return { categorie, vus }
}

/** Trois débuts de rendez-vous, un par jour ouvré, au plus tard à la date demandée si elle le permet. */
export function creneaux(ici: Date, limite: Date | null, minutes: number, presse: boolean): Date[] {
  const heures = [[9, 0], [11, 30], [14, 0]], R: Date[] = [], d = midi(ici)
  if (!presse) d.setDate(d.getDate() + 1) // le temps de lire la réponse
  for (let i = 0; R.length < 3 && i < 20; i++) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() % 6 === 0 || FERIES.includes(`${d.getDate()}/${d.getMonth() + 1}`)) continue
    const [h, m] = heures[R.length], c = new Date(d); c.setHours(h, m, 0, 0)
    if (R.length && limite && +c > +limite + JOUR / 2) { const p = new Date(R[R.length - 1]); p.setMinutes(p.getMinutes() + Math.max(60, minutes * 2)); R.push(p) } // plus de jours : plus tard le même jour
    else R.push(c)
  }
  return R
}

export const jour = (d: Date, lang: Lang, court = false) => new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', court ? { weekday: 'short', day: 'numeric', month: 'short' } : { weekday: 'long', day: 'numeric', month: 'long' }).format(d)
export const heure = (d: Date, lang: Lang) => lang === 'fr' ? `${d.getHours()}\u00a0h\u00a0${String(d.getMinutes()).padStart(2, '0')}` : `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`

function ecrire(nom: string, i: Infos, tri: Resultat['tri'], r: Reglages, lang: Lang) {
  const p = nom.split(/\s+/)[0], fr = lang === 'fr', c = tri.categorie
  const bonjour = r.ton === 'soutenu' ? (fr ? (nom ? `Bonjour ${nom},` : 'Madame, Monsieur,') : (nom ? `Dear ${nom},` : 'Dear Sir or Madam,')) : r.ton === 'direct' ? (fr ? 'Bonjour,' : 'Hello,') : fr ? `Bonjour${p && ` ${p}`}, merci pour votre message\u00a0!` : `Hi${p && ` ${p}`}, thank you for your message!`
  const coeur: Record<Categorie, L> = {
    prix: { fr: `Nous avons bien noté votre demande de prix${i.date ? `, pour le ${jour(i.date, lang)}` : ''}. Pour chiffrer juste, le plus simple est de se voir.`, en: `We have your price request${i.date ? `, for ${jour(i.date, lang)}` : ''}. To give you a fair figure, the easiest thing is to meet.` },
    panne: { fr: `Nous avons bien compris qu’il y a un problème${tri.prioritaire ? ', et qu’il est urgent' : ''}. Voici quand quelqu’un peut venir.`, en: `We understand something is wrong${tri.prioritaire ? ', and that it is urgent' : ''}. Here is when someone can come.` },
    rdv: { fr: 'Voici trois moments possibles pour nous voir.', en: 'Here are three times we could meet.' },
    facture: { fr: 'Votre message sur la facture est entre les mains de la bonne personne. Voici quand en parler.', en: 'Your message about the invoice is with the right person. Here is when we could talk.' },
    autre: { fr: 'Nous l’avons bien reçu. Quelqu’un le lit et vous répond personnellement.', en: 'We have received it. Someone will read it and reply to you in person.' },
  }
  const manque = r.manque === 'demander' && c !== 'autre' && (!i.telephone && !i.email ? { fr: ' À quel numéro peut-on vous joindre\u00a0?', en: ' What number can we reach you on?' } : c === 'prix' && !i.montant ? { fr: ' Avez-vous un budget en tête\u00a0?', en: ' Do you have a budget in mind?' } : null)
  const fin = r.ton === 'soutenu' ? (fr ? 'Veuillez agréer nos salutations distinguées.' : 'Yours sincerely,') : r.ton === 'direct' ? (fr ? 'Cordialement.' : 'Regards.') : fr ? 'À très vite\u00a0!' : 'Speak soon!'
  return `${bonjour}\n${coeur[c][lang]}${manque ? manque[lang] : ''}\n${fin}`
}

/** Compte du mois avant votre demande : chiffres d'exemple, annoncés comme tels à l'écran. */
const AVANT: Record<Categorie, number> = { prix: 11, rdv: 7, panne: 3, facture: 5, autre: 2 }
export const RELECTURE = 2

/** Toute la chaîne, d'un seul tenant : une demande et des réglages entrent, ce que montre chaque bassin sort. */
export function traiter(d: Demande, r: Reglages, lang: Lang, ici = new Date()): Resultat {
  const nom = d.nom.trim(), infos = extraire(d, lang, ici), t = trier(d.message)
  const prioritaire = !!infos.urgence || (infos.montant ?? 0) >= r.seuil || (!!infos.date && +infos.date - +ici < 3 * JOUR)
  const tri = { ...t, prioritaire }
  return {
    recu: { nom, quand: ici, source: r.source }, infos, tri, fiche: { nom, suivi: r.suivi }, courriel: ecrire(nom, infos, tri, r, lang),
    creneaux: t.categorie === 'autre' ? [] : creneaux(ici, infos.date, r.creneau, prioritaire),
    tableau: { comptes: { ...AVANT, [t.categorie]: AVANT[t.categorie] + 1 }, prevenu: r.alerte === 'toujours' || (r.alerte === 'priorite' && prioritaire) || t.categorie === 'autre' },
    // une réponse à écrire soi-même garde les deux tiers du travail
    temps: t.categorie === 'autre' ? Math.round(r.main / 3) : Math.max(0, r.main - RELECTURE),
  }
}
