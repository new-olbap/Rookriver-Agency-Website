import { fonctions, projets, reglages, type TypeProjet } from '../../content/tarifs.ts'
import { arrondir, devisProjet, duree, fourchette, type F } from '../../lib/prix.ts'
import type { Question } from '../../content/faq.ts'
import type { Lang } from '@/lib/i18n'

/** Remplace les jetons de prix et de durée d'une réponse par les valeurs du barème, arrondies comme partout ailleurs. */
export const lire = (t: string, lang: Lang) => t.replace(/\{(\w+)(\.duree)?\}/g, (tout, k: string, d) => {
  const f = (fonctions as Record<string, { prix: F; mois?: F }>)[k]
  return k === 'hebergement' ? fourchette(arrondir(reglages.hebergement), lang)
    : k === 'acompte' ? new Intl.NumberFormat(lang, { style: 'percent' }).format(reglages.acompte)
      : k in projets ? d ? duree(devisProjet(k as TypeProjet).semaines, lang) : fourchette(devisProjet(k as TypeProjet).cuivre, lang)
        : f ? fourchette(arrondir(f.prix[1] || !f.mois ? f.prix : f.mois), lang) : tout
})

/** Sans accent, sans majuscule, apostrophe droite : on cherche comme on tape. */
const nu = (x: string) => x.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'").replace(/œ/g, 'oe')
/** Mots qui ne disent pas ce qu'on cherche. */
const VIDES = /^(.{1,3}|avec|comment|dans|pour|quel(le)?s?|quand|peut|peux|puis|faire|avoir|etre|sont|vous|votre|with|does|will|what|when|have|that|this|your|from|about|work|could|would|should)$/
/** Les questions qui répondent le mieux : celles qui contiennent le plus de mots tapés, au féminin comme au pluriel. */
export function chercher(questions: Question[], phrase: string, lang: Lang) {
  const tous = nu(phrase).split(/[^a-z0-9]+/).filter(Boolean), forts = tous.filter(m => !VIDES.test(m))
  if (!tous.length) return questions
  const M = (forts.length ? forts : tous).map(m => new RegExp('\\b' + m.replace(/(?<=.{4})s$/, '').replace(/(?<=.{5})e$/, '')))
  const notes = questions.map(q => { const t = nu(`${q.q[lang]} ${lire(q.r[lang], lang)} ${q.mots[lang]}`); return M.filter(m => m.test(t)).length }), max = Math.max(...notes)
  return max ? questions.filter((_, i) => notes[i] === max) : []
}
