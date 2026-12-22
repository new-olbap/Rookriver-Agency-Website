import type { Experience } from './types'
import { fiche as couronne } from './couronne/fiche.ts'
import { fiche as patine } from './patine/fiche.ts'
import { fiche as rempart } from './rempart/fiche.ts'
import { fiche as figures } from './figures/fiche.ts'
import { fiche as initiales } from './initiales/fiche.ts'
import { fiche as lumiere } from './lumiere/fiche.ts'

/** Ordre d'affichage au labo. */
export const experiences: Experience[] = [couronne, patine, rempart, figures, initiales, lumiere]
