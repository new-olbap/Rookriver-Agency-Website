import type { ComponentType, Ref } from 'react'
import type { L, Lang } from '@/lib/i18n'

/** Réglages déclarés par chaque expérience ; l'atelier fabrique les commandes, accessibles au clavier et au doigt. */
export type Param =
  | { cle: string; nom: L; type: 'curseur'; min: number; max: number; pas: number; defaut: number; unite?: L; /** bornes du bouton au hasard, quand les extrêmes gâchent l'image */ hasard?: [number, number] }
  | { cle: string; nom: L; type: 'choix'; options: { v: string; l: L }[]; defaut: string }
  | { cle: string; nom: L; type: 'texte'; max: number; defaut: string; /** ce que propose le bouton au hasard */ idees: readonly string[] }
  | { cle: string; nom: L; type: 'couleur'; defaut: string }
  /** déclenche poignee.action(cle) ; tactile : proposé seulement sur un écran qu'on touche */
  | { cle: string; nom: L; type: 'action'; tactile?: boolean }
export type Valeurs = Record<string, number | string>

export type Poignee = {
  /** image nette de l'état courant, au moins 2000 px de large quand c'est possible */
  image: () => Promise<Blob | null>
  /** répond aux paramètres de type 'action' ; la phrase rendue est dite au visiteur */
  action?: (cle: string) => void | Promise<L>
  /** autre fichier proposé au téléchargement, par exemple un STL */
  fichier?: { nom: L; extension: string; creer: () => Promise<Blob> }
  /** sans carte graphique : la phrase qui remplace la consigne et, s'ils ne servent plus tous, les réglages et outils qui servent encore */
  fige?: { mot: L; garde?: string[] }
}
/** `changer` : la scène règle elle-même un paramètre de sa fiche (un clavier, une poignée posée dans l'image) */
export type PropsExperience = { valeurs: Valeurs; lang: Lang; actif: boolean; changer: (cle: string, v: number | string) => void; ref: Ref<Poignee> }

export type Experience = {
  slug: string
  nom: L
  /** une phrase concrète : ce qu'on voit et ce qu'on y fait ; elle ouvre l'explication sous la scène */
  phrase: L
  /** le geste à faire, à l'impératif */
  consigne: L
  /** ce qui se passe vraiment, pour les curieux : la physique ou les maths, en français simple */
  dessous: L
  /** à quoi ça pourrait servir dans un vrai projet */
  usage: L
  theme: 'nuit' | 'chaux' | 'vert' | 'cuivre'
  params: Param[]
}
export type Composant = ComponentType<PropsExperience>
