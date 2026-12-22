import type { L } from '@/lib/i18n'

/** La page 404 et son jeu. */
export const cour = {
  sec: { fr: 'Cette page\nest à sec.', en: 'This page\nhas run dry.' },
  texte: { fr: 'Elle n’existe pas, ou plus.', en: 'It does not exist, or not any more.' },
  jeu: { fr: 'La tour, elle, peut encore ramener l’eau : comme aux échecs, elle file tout droit jusqu’à la première pierre. Menez-la à la source.', en: 'The rook can still bring the water back: as in chess, it runs straight ahead until the first stone. Take it to the spring.' },
  revenue: { fr: 'L’eau est\nrevenue.', en: 'The water\nis back.' },
  groupe: { fr: 'Déplacer la tour', en: 'Move the rook' },
  sens: [{ fr: 'Vers le haut', en: 'Up' }, { fr: 'Vers la droite', en: 'Right' }, { fr: 'Vers le bas', en: 'Down' }, { fr: 'Vers la gauche', en: 'Left' }],
  annuler: { fr: 'Annuler le coup', en: 'Undo' }, indice: { fr: 'Un indice', en: 'A hint' }, autre: { fr: 'Une autre cour', en: 'Another court' },
  aide: { fr: 'Flèches du clavier, ou clic sur le bassin.', en: 'Arrow keys, or a click on the pool.' },
  doigt: { fr: 'Glissez le doigt, ou touchez une flèche.', en: 'Swipe, or tap an arrow.' },
  mur: { fr: 'La tour ne peut pas avancer par là.', en: 'The rook cannot move that way.' },
  source: { fr: 'La source est en', en: 'The spring is on' },
  impasse: { fr: 'D’ici, l’eau ne passera plus. Annulez un coup.', en: 'The water cannot get through from here. Undo a move.' },
  maison: { fr: 'Rentrer à l’accueil', en: 'Back to the home page' },
  sinon: { fr: 'Ou repartez par ici :', en: 'Or start again from here:' }, chercher: { fr: 'Chercher une page', en: 'Search the site' },
} satisfies Record<string, L | L[]>
export const position = { fr: (ou: string, n: number) => `Tour en ${ou}, coup ${n}.`, en: (ou: string, n: number) => `Rook on ${ou}, move ${n}.` }
export const essayez = { fr: (s: string) => `Essayez ${s.toLowerCase()}.`, en: (s: string) => `Try ${s.toLowerCase()}.` }
export const bilan = {
  fr: (n: number, m: number) => n === m ? `En ${n} coups : on ne peut pas faire mieux. La page, en revanche, n’existe toujours pas.` : `En ${n} coups. Il existe un chemin en ${m}. La page, en revanche, n’existe toujours pas.`,
  en: (n: number, m: number) => n === m ? `In ${n} moves: it cannot be done in fewer. The page, however, still does not exist.` : `In ${n} moves. There is a way in ${m}. The page, however, still does not exist.`,
}
