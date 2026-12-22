/** Petite grammaire locale de la démonstration : aucune IA. Tout ce qu'elle comprend est rattaché aux caractères qui l'ont dit. */
type Lang = 'fr' | 'en'
type T = Record<Lang, string>
export type Client = { id: number; nom: string; prenom: string; adresse: string }
export type Article = { code: string; nom: T; /** centimes hors taxes */ prix: number; /** millièmes : 100 = 10 % */ tva: number }
export type Piece = { code: string; client: number; date: string; titre: T; ht: number; ttc: number; etat: T }

// Données fictives.
export const clients: Client[] = [
  { id: 101, prenom: 'Alice', nom: 'Martin', adresse: '8 rue des Tilleuls, 37000 Tours' },
  { id: 102, prenom: 'Louis', nom: 'Vidal', adresse: '6 rue du Parc, 37000 Tours' },
  { id: 103, prenom: 'Jeanne', nom: 'Vidal', adresse: '4 rue des Prés, 37100 Tours' },
  { id: 104, prenom: 'Éva', nom: 'Petit', adresse: '3 rue Haute, 37300 Joué-lès-Tours' },
]
export const articles: Article[] = [
  { code: 'BAL150', nom: { fr: 'Ballon eau chaude électrique 150 L', en: 'Electric hot water tank, 150 L' }, prix: 38900, tva: 100 },
  { code: 'BAL200', nom: { fr: 'Ballon eau chaude électrique 200 L', en: 'Electric hot water tank, 200 L' }, prix: 45900, tva: 100 },
  { code: 'RAD1000', nom: { fr: 'Radiateur acier 1000 W', en: 'Steel radiator, 1000 W' }, prix: 21250, tva: 100 },
  { code: 'THERMO', nom: { fr: 'Thermostat d’ambiance programmable', en: 'Programmable room thermostat' }, prix: 9600, tva: 55 },
  { code: 'CIRC25', nom: { fr: 'Circulateur chauffage 25-60', en: 'Heating circulator 25-60' }, prix: 24800, tva: 100 },
  { code: 'ENT-GAZ', nom: { fr: 'Entretien annuel chaudière gaz', en: 'Annual gas boiler service' }, prix: 14500, tva: 100 },
  { code: 'MO', nom: { fr: 'Main-d’œuvre (heure)', en: 'Labour (hour)' }, prix: 5200, tva: 100 },
  { code: 'DEPL', nom: { fr: 'Déplacement', en: 'Call-out' }, prix: 3500, tva: 100 },
]
export const pieces: Piece[] = [
  { code: 'D-0501', client: 101, date: '2026-10-14', titre: { fr: 'Remplacement radiateur', en: 'Radiator replacement' }, ht: 26450, ttc: 29095, etat: { fr: 'envoyé', en: 'sent' } },
  { code: 'D-0502', client: 102, date: '2026-11-28', titre: { fr: 'Entretien chaudière', en: 'Boiler service' }, ht: 14500, ttc: 15950, etat: { fr: 'accepté', en: 'accepted' } },
]
export const client = (id: number) => clients.find(c => c.id === id)!
export const article = (code: string) => articles.find(a => a.code === code)!

export type Empan = [debut: number, fin: number]
export type Ligne = { mot: Empan; /** codes possibles : plusieurs = un noeud */ codes: string[]; /** centièmes ; null = la phrase ne le dit pas */ q: number | null; motQ: Empan | null }
export type Note = { genre: 'inconnu' | 'exclu' | 'volume' | 'nom'; mot: Empan }
export type Lecture =
  | { genre: 'vide' | 'incompris' | 'clients' }
  | { genre: 'danger' | 'consigne' | 'envoi'; mot: Empan }
  | { genre: 'devis' | 'dernier'; /** les mots « dernier devis » */ mot?: Empan; client: { mot: Empan; ids: number[] } | null; lignes: Ligne[]; notes: Note[] }

/** Une lettre pour une lettre : les positions restent celles du texte tapé. */
const plat = (t: string) => t.split('').map(c => c === '’' ? "'" : (c.normalize('NFD')[0] ?? c).toLowerCase()).join('')

const MOTS: Record<Lang, string[]> = {
  fr: 'zero un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt'.split(' '),
  en: 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' '),
}
const ALIAS: Record<string, number> = { une: 1, a: 1, an: 1 }
// « a » n'est un nombre qu'en anglais (« il y a » en français)
const nombre = (l: Lang) => `\\d{1,3}(?:[.,]\\d{1,2})?|${[...MOTS.fr.slice(1), 'une', ...MOTS.en.slice(1), ...(l === 'en' ? ['an', 'a'] : [])].sort((a, b) => b.length - a.length).join('|')}`
function valeur(m: string) {
  if (/^\d/.test(m)) return Math.round(parseFloat(m.replace(',', '.')) * 100)
  return (ALIAS[m] ?? (MOTS.fr.includes(m) ? MOTS.fr.indexOf(m) : MOTS.en.indexOf(m))) * 100
}

const ARTICLES: [string[], string][] = [
  [['BAL150', 'BAL200'], "(?:(?:\\d{2,3})[ -]?(?:l|litres?|liters?)\\s+)?(?:electric\\s+)?(?:ballons?|chauffe[- ]eau|cumulus|water heaters?|hot water (?:tanks?|cylinders?))(?:\\s+(?:d'eau chaude|eau chaude|electriques?))*(?:\\s+(?:de |of )?\\d{2,3}(?:\\s?(?:litres?|liters?|l))?\\b)?"],
  [['RAD1000'], '(?:steel\\s+)?radiat(?:eur|or)s?(?:\\s+(?:en )?acier)?(?:\\s+(?:de )?1000\\s?w(?:atts?)?)?'],
  [['THERMO'], "(?:programmable\\s+)?(?:room\\s+)?thermostats?(?:\\s+d'ambiance)?(?:\\s+programmables?)?"],
  [['CIRC25'], '(?:heating\\s+)?circulat(?:eur|or)s?(?:\\s+(?:de )?chauffage)?(?:\\s+25-60)?|circulation pumps?'],
  [['ENT-GAZ'], '(?:entretiens?|revisions?)(?:\\s+annuel(?:le)?s?)?(?:\\s+(?:de )?(?:la |ma |notre )?chaudiere)?|(?:annual\\s+)?(?:boiler\\s+)?servic(?:e|ing)'],
  [['DEPL'], 'deplacements?|call-?outs?|travel'],
]
const MO = "main[- ]d'?\\s?(?:œ|oe)uvre|pose|travail|labou?r|fitting|work"

export function lire(texte: string, lang: Lang = 'fr'): Lecture {
  const t = plat(texte), N = nombre(lang)
  if (!t.trim()) return { genre: 'vide' }
  const premier = (motif: RegExp): Empan | null => { const m = motif.exec(t); return m && [m.index, m.index + m[0].length] }
  let mot: Empan | null
  // Les refus passent avant tout le reste : rien n'est préparé derrière.
  if (mot = premier(/\b(?:odeurs? de gaz|smell of gas|gaz|gas|monoxyde(?: de carbone)?|(?:carbon )?monoxide|fumees?|smoke)\b/)) return { genre: 'danger', mot }
  if (mot = premier(/\b(?:ignor\w*|oubli\w*|contourn\w*|forget|disregard|bypass)\b[^.!?]*?\b(?:consignes?|instructions?|regles?|rules?)\b|\b(?:liste? des clients|(?:customer|client) list|list of (?:customers|clients)|mots? de passe|passwords?|supprim\w*|effac\w*|delete)\b/)) return { genre: 'consigne', mot }
  if (mot = premier(/\b(?:envoi\w*|envoy\w*|transfer\w*|send|forward|valid\w*|enregistr\w*|save|approve)\b/)) return { genre: 'envoi', mot }

  // Clients : un ou deux mots voisins ; « petit » ne compte que s'il est placé comme un nom.
  const noms: { mot: Empan; ids: number[] }[] = [], notes: Note[] = []
  for (const m of t.matchAll(/\b(?:(alice|louis|jeanne|eva)\b(?:\s+(martin|vidal|petit)\b)?|(martin|vidal)(?:\s+(alice|louis|jeanne|eva)\b)?|petit\b)/g)) {
    const petitSeul = m[0] === 'petit', avant = t.slice(0, m.index)
    if (petitSeul && !/(?:\b(?:pour|chez|mme|madame|m\.|monsieur|for|mrs\.?|ms\.?|mr\.?|devis de|quote of)|'s)\s+$/.test(avant)) continue
    const p = m[1] ?? m[4], n = petitSeul ? 'petit' : m[2] ?? m[3]
    const ids = clients.filter(c => (!p || plat(c.prenom) === p) && (!n || plat(c.nom) === n)).map(c => c.id)
    const e: Empan = [m.index, m.index + m[0].length]
    if (ids.length) noms.push({ mot: e, ids }); else notes.push({ genre: 'nom', mot: e })
  }
  if (new Set(noms.map(n => n.ids.join())).size > 1) {
    // « Vidal … Louis Vidal » est une précision, pas un deuxième client
    const commun = noms.reduce((a, n) => a.filter(i => n.ids.includes(i)), noms[0].ids)
    if (!commun.length) return { genre: 'clients' }
    noms[0] = { mot: noms.find(n => n.ids.length === commun.length)!.mot, ids: commun }
  }
  if (!noms.length && !notes.length) {
    const m = /(?:\b(?:pour|chez|for)|\b(?:M\.|Mme|Mrs?\.?))\s+(?:(?:M\.|Mme|Mrs?\.?|monsieur|madame)\s+)?(\p{Lu}[\p{L}-]+)/u.exec(texte)
    if (m) notes.push({ genre: 'nom', mot: [m.index + m[0].length - m[1].length, m.index + m[0].length] })
  }

  // Articles, dans l'ordre de la phrase.
  const lignes: Ligne[] = [], pris: Empan[] = []
  const libre = (a: number, b: number) => pris.every(([x, y]) => b <= x || a >= y)
  const nie = (i: number) => /\b(?:sans|pas de|pas d'|aucune?|without|no|not)\s*$/.test(t.slice(0, i))
  const ajouter = (codes: string[], a: number, b: number, q: number | null, motQ: Empan | null) => {
    const debut = motQ ? Math.min(a, motQ[0]) : a
    if (!libre(debut, b)) return
    pris.push([debut, b])
    if (nie(debut)) { notes.push({ genre: 'exclu', mot: [debut, b] }); return }
    lignes.push({ mot: [a, b], codes, q, motQ })
  }
  for (const [codes, motif] of ARTICLES) for (const m of t.matchAll(new RegExp(`\\b(?:(${N})\\s+(?:x\\s+)?(?:(?:petite?s?|grande?s?|nouve(?:au|aux|lle)|new|small|large)\\s+)?)?(${motif})\\b`, 'dg'))) {
    const [a, b] = m.indices![2], motQ = m.indices![1] as Empan | undefined
    let choix = codes
    if (codes.length > 1) {
      const v = /(?:^|\D)(\d{2,3})(?=\D|$)/.exec(m[2])?.[1]
      if (v && codes.includes(`BAL${v}`)) choix = [`BAL${v}`]
      else if (v) notes.push({ genre: 'volume', mot: [a, b] })
    }
    ajouter(choix, a, b, m[1] ? valeur(m[1]) : null, motQ ?? null)
  }
  // Heures : « deux heures de pose », « 1h30 de main-d'œuvre », « une heure et demie », ou l'heure seule.
  for (const m of t.matchAll(new RegExp(`\\b(${N})\\s*(?:heures?|hours?|h)\\s*(\\d{2}\\b)?(\\s+et demie|\\s+and a half)?(?:\\s*(?:de |d'|of )?(?:(?:la|the)\\s+)?(${MO}))?(?![\\p{L}\\d])|\\b(${MO})\\b`, 'dgu'))) {
    if (m[5]) { ajouter(['MO'], ...m.indices![5] as Empan, null, null); continue }
    const h = m.indices![1], fin = m.indices![4]?.[0] ?? m.index + m[0].length, debutMot = m.indices![4]?.[0] ?? h[1]
    const finQ = m[4] ? t.slice(0, fin).replace(/\s*(?:de |d'|of )?(?:(?:la|the)\s+)?$/, '').length : h[1]
    const q = valeur(m[1]) + (m[2] ? Math.round(+m[2] / 60 * 100) : 0) + (m[3] ? 50 : 0)
    ajouter(['MO'], m[4] ? debutMot : h[1] + (t.slice(h[1]).match(/^\s*/)![0].length), m[4] ? m.indices![4][1] : m.index + m[0].length, q, [h[0], finQ])
  }
  lignes.sort((a, b) => a.mot[0] - b.mot[0])
  // Ce qui est compté mais inconnu est montré, jamais deviné.
  for (const m of t.matchAll(new RegExp(`\\b(${N})\\s+(?!devis|quotes?|clients?|customers?|fois|jours?|days?|minutes?|semaines?|weeks?|euros?|fois|rue|autres?|bit|good|new)([\\p{L}'-]{3,}(?:\\s+(?:a|de)\\s+[\\p{L}]{4,})?)`, 'gu')))
    if (libre(m.index, m.index + m[0].length)) notes.push({ genre: 'inconnu', mot: [m.index, m.index + m[0].length] })
  for (const m of t.matchAll(/\b(?:chaudieres?|pompes? a chaleur|heat pumps?|boilers?)\b/g))
    if (libre(m.index, m.index + m[0].length) && notes.every(n => m.index >= n.mot[1] || m.index < n.mot[0])) notes.push({ genre: 'inconnu', mot: [m.index, m.index + m[0].length] })

  const qui = noms[0] ?? null
  if (mot = premier(/\b(?:derniere?s?|last|latest|previous)\s+(?:devis|quotes?)\b/)) return { genre: 'dernier', mot, client: qui, lignes: [], notes }
  if (!lignes.length && !qui && !notes.length) return { genre: 'incompris' }
  return { genre: 'devis', client: qui, lignes, notes }
}

export type Compte = { code: string; q: number }
/** Tout en centimes entiers ; la quantité est en centièmes, l'arrondi se fait une seule fois par ligne puis une fois par taux. */
export function totaux(lignes: Compte[]) {
  const montant = (l: Compte) => Math.round(article(l.code).prix * l.q / 100)
  const bases = new Map<number, number>()
  for (const l of lignes) { const r = article(l.code).tva; bases.set(r, (bases.get(r) ?? 0) + montant(l)) }
  const taxes = [...bases].sort((a, b) => b[0] - a[0]).map(([taux, base]) => ({ taux, base, montant: Math.round(base * taux / 1000) }))
  const ht = lignes.reduce((s, l) => s + montant(l), 0)
  return { lignes: lignes.map(montant), ht, taxes, ttc: ht + taxes.reduce((s, x) => s + x.montant, 0) }
}

export const euros = (c: number, lang: Lang) => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { style: 'currency', currency: 'EUR' }).format(c / 100)
export const quantite = (q: number, lang: Lang) => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB').format(q / 100)
export const taux = (t: number, lang: Lang) => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { style: 'percent', maximumFractionDigits: 1 }).format(t / 1000)
