import { fonctions, projets, reglages, type TypeProjet } from '../../content/tarifs.ts'
import { devisProjet, duree, fourchette } from '../../lib/prix.ts'
import type { Lang } from '@/lib/i18n'

/** Remplace les jetons de prix et de durée d'une réponse par les valeurs du barème. */
export const lire = (t: string, lang: Lang) => t.replace(/\{(\w+)(\.duree)?\}/g, (tout, k: string, d) =>
  k === 'hebergement' ? fourchette(reglages.hebergement, lang) : k === 'maintenance' ? fourchette(fonctions.maintenance.mois, lang)
    : k === 'acompte' ? new Intl.NumberFormat(lang, { style: 'percent' }).format(reglages.acompte)
      : k in projets ? d ? duree(devisProjet(k as TypeProjet).semaines, lang) : fourchette(devisProjet(k as TypeProjet).cuivre, lang) : tout)
