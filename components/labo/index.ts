import type { Experience } from './types'
import { fiche as couronne } from './couronne/fiche'
import { fiche as patine } from './patine/fiche'
import { fiche as rempart } from './rempart/fiche'
import { fiche as figures } from './figures/fiche'
import { fiche as initiales } from './initiales/fiche'
import { fiche as lumiere } from './lumiere/fiche'

/** Ordre d'affichage au labo. */
export const experiences: Experience[] = [couronne, patine, rempart, figures, initiales, lumiere]
