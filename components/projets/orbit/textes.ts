import type { L, Lang } from '@/lib/i18n'
import { IDS, SERIES, SEUIL, type Id, type Mesure } from './calcul'

export const nomsMois: L<string[]> = {
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}
export const majuscule = (s: string) => s[0].toUpperCase() + s.slice(1)

type Fiche = {
  nom: L
  /** sur un petit écran */
  bref: L
  /** comme sujet d'une phrase, puis le pronom qui le reprend */
  sujet: L
  pronom: { fr: 'il' | 'elle' | 'ils' | 'elles'; en: 'it' | 'they' }
  decimales: number
  /** ce qui entoure le nombre */
  unite: L<[string, string]>
  /** unité de l'écart quand un pourcentage n'aurait pas de sens */
  absolu?: { unite: L; decimales: number }
}
const rien: L<[string, string]> = { fr: ['', ''], en: ['', ''] }, semaine: L<[string, string]> = { fr: ['', ' par semaine'], en: ['', ' a week'] }, euros: L<[string, string]> = { fr: ['', ' €'], en: ['€', ''] }, eurosSemaine: L<[string, string]> = { fr: ['', ' € par semaine'], en: ['€', ' a week'] }
export const fiches: Record<Id, Fiche> = {
  ventes: { nom: { fr: 'Ventes', en: 'Sales' }, bref: { fr: 'Ventes', en: 'Sales' }, sujet: { fr: 'les ventes', en: 'sales' }, pronom: { fr: 'elles', en: 'they' }, decimales: 0, unite: eurosSemaine },
  livraison: { nom: { fr: 'Délai de livraison', en: 'Delivery time' }, bref: { fr: 'Livraison', en: 'Delivery' }, sujet: { fr: 'le délai de livraison', en: 'delivery time' }, pronom: { fr: 'il', en: 'it' }, decimales: 1, unite: { fr: ['', ' jours'], en: ['', ' days'] } },
  support: { nom: { fr: 'Demandes au support', en: 'Support requests' }, bref: { fr: 'Support', en: 'Support' }, sujet: { fr: 'les demandes au support', en: 'support requests' }, pronom: { fr: 'elles', en: 'they' }, decimales: 0, unite: semaine },
  retours: { nom: { fr: 'Colis retournés', en: 'Returned parcels' }, bref: { fr: 'Retours', en: 'Returns' }, sujet: { fr: 'les colis retournés', en: 'returned parcels' }, pronom: { fr: 'ils', en: 'they' }, decimales: 0, unite: semaine },
  visites: { nom: { fr: 'Visites du site', en: 'Site visits' }, bref: { fr: 'Visites', en: 'Visits' }, sujet: { fr: 'les visites du site', en: 'site visits' }, pronom: { fr: 'elles', en: 'they' }, decimales: 0, unite: semaine },
  panier: { nom: { fr: 'Panier moyen', en: 'Average basket' }, bref: { fr: 'Panier', en: 'Basket' }, sujet: { fr: 'le panier moyen', en: 'the average basket' }, pronom: { fr: 'il', en: 'it' }, decimales: 0, unite: euros },
  publicite: { nom: { fr: 'Budget publicité', en: 'Ad budget' }, bref: { fr: 'Publicité', en: 'Ads' }, sujet: { fr: 'le budget publicité', en: 'the ad budget' }, pronom: { fr: 'il', en: 'it' }, decimales: 0, unite: eurosSemaine },
  ruptures: { nom: { fr: 'Articles en rupture', en: 'Items out of stock' }, bref: { fr: 'Ruptures', en: 'Stock-outs' }, sujet: { fr: 'les articles en rupture', en: 'items out of stock' }, pronom: { fr: 'ils', en: 'they' }, decimales: 0, unite: rien },
  remise: { nom: { fr: 'Remise moyenne', en: 'Average discount' }, bref: { fr: 'Remise', en: 'Discount' }, sujet: { fr: 'la remise moyenne', en: 'the average discount' }, pronom: { fr: 'elle', en: 'it' }, decimales: 1, unite: { fr: ['', ' %'], en: ['', '%'] }, absolu: { unite: { fr: ' pt', en: ' pt' }, decimales: 0 } },
  temperature: { nom: { fr: 'Température', en: 'Temperature' }, bref: { fr: 'Température', en: 'Weather' }, sujet: { fr: 'la température', en: 'the temperature' }, pronom: { fr: 'elle', en: 'it' }, decimales: 1, unite: { fr: ['', ' °C'], en: ['', ' °C'] }, absolu: { unite: { fr: ' °C', en: ' °C' }, decimales: 1 } },
  note: { nom: { fr: 'Note des clients', en: 'Customer rating' }, bref: { fr: 'Note', en: 'Rating' }, sujet: { fr: 'la note des clients', en: 'the customer rating' }, pronom: { fr: 'elle', en: 'it' }, decimales: 1, unite: { fr: ['', ' sur 5'], en: ['', ' out of 5'] }, absolu: { unite: { fr: '', en: '' }, decimales: 1 } },
  chargement: { nom: { fr: 'Temps de chargement', en: 'Loading time' }, bref: { fr: 'Chargement', en: 'Loading' }, sujet: { fr: 'le temps de chargement', en: 'loading time' }, pronom: { fr: 'il', en: 'it' }, decimales: 1, unite: { fr: ['', ' s'], en: ['', ' s'] } },
}

const formats: Record<string, Intl.NumberFormat> = {} // en créer un coûte bien plus que s'en servir
/** Nombre écrit selon la langue, avec un vrai signe moins et des espaces que la police contient. */
export const nombre = (v: number, lang: Lang, decimales = 0, signe = false) => {
  const zero = Math.abs(v) < .5 / 10 ** decimales
  const signDisplay = signe && !zero ? 'always' : 'auto'
  return (formats[lang + decimales + signDisplay] ??= new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { minimumFractionDigits: decimales, maximumFractionDigits: decimales, signDisplay })).format(zero ? 0 : v).replace(/\u202f/g, '\u00a0').replace('-', '−')
}
export const valeur = (id: Id, v: number, lang: Lang) => { const f = fiches[id], [a, b] = f.unite[lang]; return a + nombre(v, lang, f.decimales) + b.replace(' ', '\u00a0') }
/** valeur courte, sans « par semaine » : tableau, courbes, anneaux */
export const court = (id: Id, v: number, lang: Lang) => valeur(id, v, lang).replace(/\s(par semaine|a week|sur 5|out of 5)$/, '')
export const ecart = (m: Mesure, lang: Lang) => {
  const a = fiches[m.id].absolu, d = m.apres - m.avant
  return a ? nombre(d, lang, a.decimales, true) + a.unite[lang].replace(' ', '\u00a0') + (m.id === 'remise' && Math.abs(d) >= 1.5 ? 's' : '') : nombre(m.ecart * 100, lang, 0, true) + (lang === 'fr' ? '\u00a0%' : '%')
}

const sens = (m: Mesure) => (m.ecart > .03 ? 1 : m.ecart < -.03 ? -1 : 0)

/** La question s'écrit toute seule à partir du sujet, du mois et du sens du mouvement. */
export function question(m: Mesure, mois: number, lang: Lang) {
  const s = sens(m), M = nomsMois[lang][mois], f = fiches[m.id], ventes = m.id === 'ventes'
  if (lang === 'en') {
    if (ventes) return s ? `Why did ${M} ${s > 0 ? 'rise' : 'drop'}?` : `Why was ${M} flat?`
    return s ? `Why did ${f.sujet.en} go ${s > 0 ? 'up' : 'down'} in ${M}?` : `Why did ${f.sujet.en} hold steady in ${M}?`
  }
  const p = ventes ? 'il' : f.pronom.fr, aux = p.endsWith('s') ? `ont-${p}` : `a-t-${p}`
  const verbe = s ? `${aux} ${s < 0 ? 'baissé' : ventes ? 'monté' : 'augmenté'}` : `n’${aux} pas bougé`
  return ventes ? `Pourquoi ${M} ${verbe}\u00a0?` : `Pourquoi ${f.sujet.fr} ${verbe} en\u00a0${M}\u00a0?`
}

/** Ce qui s'est passé, avec les valeurs exactes. */
export function constat(m: Mesure, lang: Lang) {
  const f = fiches[m.id], a = nombre(m.avant, lang, f.decimales), b = nombre(m.apres, lang, f.decimales), [av, ap] = f.unite[lang], fin = ap.replace(' ', '\u00a0'), S = majuscule(f.sujet[lang])
  if (lang === 'en') return a === b ? `${S} held steady at ${av}${b}${fin}.` : `${S} went from ${av}${a} to ${av}${b}${fin}.`
  const p = f.pronom.fr, pl = p.endsWith('s'), e = p.startsWith('elle') ? 'e' : ''
  return a === b ? `${S} ${pl ? 'n’ont' : 'n’a'} pas bougé\u00a0: ${b}${fin}.` : `${S} ${pl ? 'sont' : 'est'} passé${e}${pl ? 's' : ''} de ${a} à ${b}${fin}.`
}

/** Ce que ce mouvement dit du sujet, et ce qu'il ne dit pas. */
export function lecture(m: Mesure, sujet: Id, lang: Lang) {
  const f = fiches[m.id], q = fiches[sujet], d = m.decalage, fort = Math.abs(m.r) >= SEUIL
  if (lang === 'en') {
    if (!fort) return 'Too weak a link to conclude: chance alone could explain it.'
    const it = f.pronom.en, s = it === 'it' ? 'goes' : 'go', t = q.pronom.en === 'it' ? 'goes' : 'go', n = Math.abs(d) === 1 ? 'one week' : 'two weeks'
    return `When ${it} ${s} up, ${q.sujet.en} ${t} ${m.r < 0 ? 'down' : 'up too'}. ${d === 0 ? 'Both move in the same week.' : d < 0 ? `${majuscule(it)} moved ${n} earlier.` : `${majuscule(it)} moved ${n} later, so probably a consequence.`}`
  }
  if (!fort) return 'Lien trop faible pour conclure\u00a0: le hasard suffit à l’expliquer.'
  const p = f.pronom.fr, pl = p.endsWith('s'), ql = q.pronom.fr.endsWith('s'), n = Math.abs(d) === 1 ? 'une semaine' : 'deux semaines'
  return `Quand ${p} monte${pl ? 'nt' : ''}, ${q.sujet.fr} ${m.r < 0 ? 'baisse' : 'monte'}${ql ? 'nt' : ''}${m.r < 0 ? '' : ' aussi'}. ${d === 0 ? 'Les deux bougent la même semaine.' : `${majuscule(p)} ${pl ? 'ont' : 'a'} bougé ${n} ${d < 0 ? 'avant.' : 'après\u00a0: sans doute une conséquence.'}`}`
}

/** Toutes les valeurs, semaine par semaine, pour un tableur. */
export const csv = (lang: Lang) => [(lang === 'fr' ? 'semaine;' : 'week;') + IDS.map(id => fiches[id].nom[lang]).join(';'), ...SERIES.ventes.map((_, i) => [new Date(Date.UTC(2024, 9, 28 + 7 * i)).toISOString().slice(0, 10), ...IDS.map(id => String(SERIES[id][i]).replace('.', lang === 'fr' ? ',' : '.'))].join(';'))].join('\r\n')
