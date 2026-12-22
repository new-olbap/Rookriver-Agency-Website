import { champs as noms, contact } from '../../content/contact.ts'
import { mention } from '../../content/tarifs.ts'
import { FICHIERS, reponses, sujets, verifier, type Champ, type Sujet } from '../../lib/contact.ts'
import { deux, type Lang } from '../../lib/i18n.ts'
import { chiffrer, depuisAdresse, duree, fourchette, type Choix } from '../../lib/prix.ts'

export type Valeurs = Record<'nom' | 'sujet' | 'description' | 'budget' | 'date' | 'entreprise' | 'reponse' | 'telephone' | 'courriel', string>
export type Question = Exclude<keyof Valeurs, 'telephone'>
export type Fautes = Partial<Record<Champ | 'fichiers', string>>
export const vide: Valeurs = { nom: '', sujet: '', description: '', budget: '', date: '', entreprise: '', reponse: '', telephone: '', courriel: '' }
export const facultatifs: (keyof Valeurs)[] = ['budget', 'date', 'entreprise']

/** Les questions utiles selon la raison d'écrire. */
const suites: Record<Sujet, Question[]> = {
  question: ['description', 'reponse', 'courriel'],
  projet: ['description', 'budget', 'date', 'entreprise', 'reponse', 'courriel'],
  devis: ['description', 'budget', 'date', 'entreprise', 'reponse', 'courriel'],
  partenariat: ['entreprise', 'description', 'reponse', 'courriel'],
  support: ['entreprise', 'description', 'reponse', 'courriel'],
}
export const estSujet = (x: unknown): x is Sujet => typeof x === 'string' && Object.hasOwn(sujets, x)
/** On demande d'abord le sujet : lui seul dit combien de questions suivent. Qui veut un appel n'a pas d'e-mail à donner. */
export const parcours = ({ sujet, reponse }: Pick<Valeurs, 'sujet' | 'reponse'>): Question[] => ['sujet', 'nom', ...suites[estSujet(sujet) ? sujet : 'projet'].filter(q => q !== 'courriel' || reponse !== 'telephone')]
export const suivante = (v: Valeurs, faits: string[]) => parcours(v).find(q => !faits.includes(q)) ?? 'fin'

export type Depart = { sujet: string; choix: Choix | null; vu: string | null; acompte: keyof typeof contact.acompte | null }
/** Ce que l'adresse dit déjà : le sujet, une estimation, la page d'où l'on vient. `pages` : celles qui peuvent nous envoyer quelqu'un. */
export function lireDepart(q: URLSearchParams, pages: Record<string, string>): Depart {
  const sujet = q.get('sujet'), choix = depuisAdresse(q.toString()), acompte = q.get('acompte') ?? '', vu = q.get('depuis') ?? ''
  return { sujet: estSujet(sujet) ? sujet : choix ? 'devis' : '', choix, acompte: Object.hasOwn(contact.acompte, acompte) ? acompte as keyof typeof contact.acompte : null, vu: Object.hasOwn(pages, vu) ? pages[vu] : null }
}

const permis = { nom: 'Camille', sujet: 'projet', description: 'x'.repeat(20), courriel: 'a@exemple.fr' }
/** Chaque champ est vérifié seul : le schéma commun tait l'erreur de téléphone tant qu'un autre champ est faux. */
export function fautes(v: Valeurs, liste = Object.keys(vide) as (keyof Valeurs)[]): Fautes {
  const f: Fautes = {}
  for (const c of liste) {
    const r = verifier({ ...permis, ...((c === 'telephone' || c === 'courriel') && { reponse: v.reponse || undefined }), [c]: c === 'reponse' ? v[c] || undefined : v[c] })
    // le numéro manquant est la faute du téléphone, pas du moyen choisi
    if (!r.ok && r.champs[c]) f[c] = r.champs[c]
  }
  return f
}
export const fichiersBons = (F: { name: string; size: number }[]) => F.length <= FICHIERS.nombre && F.reduce((n, f) => n + f.size, 0) <= FICHIERS.octets && F.every(f => FICHIERS.types.includes(f.name.split('.').pop()!.toLowerCase()))

export const prenom = (nom: string) => nom.trim().split(/\s+/)[0].slice(0, 24)
const jour = (d: string, lang: Lang) => { const x = new Date(d + 'T12:00'); return isNaN(+x) ? d : new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(x) }

export type Phrase = { champ: Question; avant: string; mot: string; apres: string }
/** La lettre, phrase par phrase, dans l'ordre où on l'écrirait. Un mot vide est un blanc à remplir. */
export function phrases(v: Valeurs, lang: Lang): Phrase[] {
  const fr = lang === 'fr', p = (champ: Question, avant: string, mot: string, apres = '.'): Phrase => ({ champ, avant, mot, apres })
  const raison: Record<Sujet, [string, string]> = fr
    ? { projet: ['J’ai ', 'un projet'], devis: ['Je voudrais ', 'un devis'], question: ['Je vous laisse ', 'un message'], partenariat: ['Je voudrais ', 'travailler avec vous'], support: ['Je suis ', 'déjà client'] }
    : { projet: ['I have ', 'a project'], devis: ['I would like ', 'a quote'], question: ['I am leaving you ', 'a message'], partenariat: ['I would like ', 'to work with you'], support: ['I am ', 'already a client'] }
  const [avant, mot] = estSujet(v.sujet) ? raison[v.sujet] : [fr ? 'Je vous écris parce que ' : 'I am writing because ', '']
  const r = v.reponse, tel = v.telephone.trim()
  return [
    p('nom', fr ? 'Bonjour, je m’appelle ' : 'Hello, my name is ', v.nom.trim()),
    p('entreprise', fr ? 'Je travaille pour ' : 'I work for ', v.entreprise.trim()),
    p('sujet', avant, mot),
    p('description', '', v.description.trim(), ''),
    p('budget', fr ? 'Côté budget : ' : 'As for budget: ', v.budget.trim()),
    p('date', fr ? 'J’aimerais que ce soit prêt pour le ' : 'I would like it ready by ', v.date && jour(v.date, lang)),
    p('reponse', fr ? 'Répondez-moi ' : 'Please reply ', !r ? '' : r === 'telephone' ? `${fr ? 'par téléphone' : 'by phone'}${tel && (fr ? `, au ${tel}` : `, on ${tel}`)}` : reponses[r as 'visio'][lang].replace(/^./, c => c.toLowerCase())),
    p('courriel', fr ? 'Mon adresse : ' : 'My address: ', v.courriel.trim()),
  ]
}
export const texteLettre = (v: Valeurs, lang: Lang, joint = '') => [phrases(v, lang).filter(p => p.mot).map(p => p.avant + p.mot + p.apres).join('\n'), joint].filter(Boolean).join('\n\n')


/** Le résumé du configurateur, en texte, tel qu'il part avec la lettre. */
export function resumer(c: Choix, lang: Lang): string {
  const d = chiffrer(c), fr = lang === 'fr'
  const l = d.lignes.map(x => `${x.nom[lang]}${deux(lang)}${x.compris ? (fr ? 'compris' : 'included') : [x.cuivre[1] && fourchette(x.cuivre, lang), x.eau[1] && `${fourchette(x.eau, lang)} ${fr ? 'par mois' : 'a month'}`].filter(Boolean).join(' + ')}`)
  return [...l, `${fr ? 'Total, une fois' : 'Total, once'}${deux(lang)}${fourchette(d.cuivre, lang)}`, d.eau[1] ? `${fr ? 'Puis chaque mois' : 'Then each month'}${deux(lang)}${fourchette(d.eau, lang)}` : '', `${fr ? 'Durée' : 'Duration'}${deux(lang)}${duree(d.semaines, lang)}`, mention[lang]].filter(Boolean).join('\n')
}
export const nomChamp = (c: keyof typeof noms, lang: Lang) => noms[c][lang]
