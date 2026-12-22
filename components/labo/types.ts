import type { ComponentType, Ref } from 'react'
import type { L, Lang } from '@/lib/i18n'

/** Réglages déclarés par chaque expérience ; l'atelier fabrique les commandes, accessibles au clavier et au doigt. */
export type Param =
  | { cle: string; nom: L; type: 'curseur'; min: number; max: number; pas: number; defaut: number; unite?: L }
  | { cle: string; nom: L; type: 'choix'; options: { v: string; l: L }[]; defaut: string }
  | { cle: string; nom: L; type: 'texte'; max: number; defaut: string }
  | { cle: string; nom: L; type: 'couleur'; defaut: string }
  /** déclenche poignee.action(cle) */
  | { cle: string; nom: L; type: 'action' }
export type Valeurs = Record<string, number | string>

export type Poignee = {
  /** image nette de l'état courant, au moins 2000 px de large quand c'est possible */
  image: () => Promise<Blob | null>
  /** répond aux paramètres de type 'action' */
  action?: (cle: string) => void
  /** autre fichier proposé au téléchargement, par exemple un STL */
  fichier?: { nom: L; extension: string; creer: () => Promise<Blob> }
}
/** `changer` : la scène règle elle-même un paramètre de sa fiche (un clavier, une poignée posée dans l'image) */
export type PropsExperience = { valeurs: Valeurs; lang: Lang; actif: boolean; changer: (cle: string, v: number | string) => void; ref: Ref<Poignee> }

export type Experience = {
  slug: string
  nom: L
  /** une phrase concrète : ce qu'on voit et ce qu'on y fait */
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
