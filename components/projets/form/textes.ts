import type { L } from '@/lib/i18n'

type P = [number, number, number]

/** Étiquettes accrochées au modèle, par dessin (0 plan, 1 coupe, 2 maquette, 3 visite). `suitLame` : reste dans le plan de coupe. `grand` : seulement sur grand écran. */
export const REPERES: { etape: number; p: P; portrait?: P; l: L; cote?: boolean; suitLame?: boolean; grand?: boolean }[] = [
  { etape: 0, p: [-9.6, 9.4, 0], portrait: [2.6, 1.9, 0], l: { fr: 'Rue', en: 'Street' }, grand: true },
  { etape: 0, p: [3.6, 1.7, 0], l: { fr: 'Accueil', en: 'Front desk' } },
  { etape: 0, p: [14.9, 11.3, 0], portrait: [13.05, 11.4, 0], l: { fr: 'Niches', en: 'Reading nooks' } },
  { etape: 0, p: [12, 1.2, 0], portrait: [10.6, 2.2, 0], l: { fr: 'Ascenseur incliné', en: 'Inclined lift' } },
  { etape: 0, p: [30.4, 10.7, 0], l: { fr: 'Salon de thé', en: 'Tea room' }, grand: true },
  { etape: 0, p: [41.8, 9.6, 0], l: { fr: 'Rivière', en: 'River' }, grand: true },
  { etape: 0, p: [17.2, 14.9, 0], l: { fr: '34,40', en: '34.40' }, cote: true, grand: true },
  { etape: 0, p: [-1.9, 11.4, 0], l: { fr: '14,00', en: '14.00' }, cote: true, grand: true },
  { etape: 1, p: [-9, 0, 0], portrait: [0, -1.2, 0], suitLame: true, l: { fr: 'Rue, ± 0,00', en: 'Street, ± 0.00' }, grand: true },
  { etape: 1, p: [42.6, 0, -4.6], suitLame: true, l: { fr: 'Rivière, − 5,32', en: 'River, − 5.32' }, grand: true },
  { etape: 1, p: [3.05, 0, 1.6], suitLame: true, l: { fr: '3,20', en: '3.20' }, cote: true, grand: true },
  { etape: 1, p: [33.1, 0, -.6], suitLame: true, l: { fr: '7,70', en: '7.70' }, cote: true, grand: true },
  { etape: 1, p: [21.4, 0, 6.4], suitLame: true, l: { fr: 'Six lanterneaux tournés vers le nord', en: 'Six rooflights facing north' }, grand: true },
  { etape: 2, p: [19.5, 5, 5.3], l: { fr: 'Le toit reste de niveau', en: 'The roof stays level' } },
  { etape: 2, p: [37.6, 4, -4.4], l: { fr: 'Les marches entrent dans l’eau', en: 'The steps walk into the water' }, grand: true },
]

/** Lignes de cote tracées dans la scène, en mètres. */
export const COTES: { etape: number; a: P; b: P }[] = [
  { etape: 0, a: [0, 14.9, 0], b: [34.4, 14.9, 0] }, { etape: 0, a: [-1.9, 0, 0], b: [-1.9, 14, 0] },
  { etape: 1, a: [3.05, 3.6, 0], b: [3.05, 3.6, 3.2] }, { etape: 1, a: [33.1, 3.6, -4.5], b: [33.1, 3.6, 3.2] },
]

export const T = {
  genre: { fr: 'Site d’une agence d’architecture', en: 'Website for an architecture practice' },
  amorce: { fr: 'Ceci est un plan. Descendez : il se lève, on le coupe, on y entre.', en: 'This is a plan. Scroll down: it stands up, gets sliced, and lets you in.' },
  dessins: { fr: ['Plan', 'Coupe', 'Maquette', 'Visite'], en: ['Plan', 'Section', 'Model', 'Visit'] },
  etapes: [
    { fr: ['La coupe', 'Une lame traverse la bibliothèque. Ce qu’elle touche devient bleu, le reste attend derrière.', 'Le toit reste de niveau, le sol descend vers la rivière : 3,20 m sous plafond à la porte, 7,70 m au bord de l’eau.'],
      en: ['The section', 'A blade runs through the library. Whatever it touches turns blue, the rest waits behind it.', 'The roof stays level while the floor steps down to the river: 3.20 m of headroom at the door, 7.70 m by the water.'] },
    { fr: ['La maquette', 'La lame se retire. Le trait prend l’épaisseur du plâtre et l’ombre d’un soleil d’équinoxe.', 'Tournez le plateau, changez l’heure. À la nuit tombée, les lampes s’allument.'],
      en: ['The model', 'The blade withdraws. Lines gain the thickness of plaster and the shadow of an equinox sun.', 'Turn the board, change the hour. After dark, the lamps come on.'] },
    { fr: ['La visite', 'En descendant, on voit l’eau. Au bout, on se retourne : tous les livres étaient derrière nous.', ''],
      en: ['The visit', 'On the way down, you see the water. At the end you turn around: the books were behind you all along.', ''] },
  ] satisfies L<string[]>[],
  reglette: [
    { fr: ['Hauteur de la lame', 'Lever la lame'], en: ['Height of the blade', 'Raise the blade'] },
    { fr: ['Place de la coupe', 'Pousser la lame'], en: ['Position of the cut', 'Push the blade'] },
    { fr: ['Heure solaire', 'Tourner'], en: ['Solar time', 'Turn'] },
    { fr: ['Niveau du sol', 'Regarder'], en: ['Floor level', 'Look around'] },
  ] satisfies L<string[]>[],
  scene: {
    fr: 'Bibliothèque en pente, modèle en trois dimensions. Flèches gauche et droite : bouger la lame, tourner la maquette ou regarder autour de soi.',
    en: 'Library on a slope, three-dimensional model. Left and right arrows: move the blade, turn the model or look around.',
  },
  lieux: { fr: ['Rue', 'Gradins', 'Rivière', 'Retour'], en: ['Street', 'Tiers', 'River', 'Return'] },
  changer: { fr: 'Changer de dessin', en: 'Change drawing' },
} satisfies Record<string, unknown>
