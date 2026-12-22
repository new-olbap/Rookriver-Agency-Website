import { relire } from './adresse.ts'
import type { Experience } from './types'
import { fiche as couronne } from './couronne/fiche.ts'
import { fiche as patine } from './patine/fiche.ts'
import { fiche as rempart } from './rempart/fiche.ts'
import { fiche as figures } from './figures/fiche.ts'
import { fiche as initiales } from './initiales/fiche.ts'
import { fiche as lumiere } from './lumiere/fiche.ts'

/** Ordre d'affichage au labo. */
export const experiences: Experience[] = [couronne, patine, rempart, figures, initiales, lumiere]

/** Ce que l'adresse demande : une expérience, et ses réglages. */
export const demandee = (q: URLSearchParams) => { const x = experiences.find(e => e.slug === q.get('experience')) ?? experiences[0]; return { depart: x.slug, reglages: relire(x, q) } }
