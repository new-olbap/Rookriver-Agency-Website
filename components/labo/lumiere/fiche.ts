import type { Experience } from '../types'

export const fiche: Experience = {
  slug: 'lumiere', theme: 'chaux',
  nom: { fr: 'Lumière', en: 'Light' },
  phrase: { fr: 'Le soleil traverse l’eau, se plie et écrit un mot au fond du bassin.', en: 'Sunlight goes through water, bends and writes a word at the bottom of the pool.' },
  consigne: { fr: 'Écrivez un mot, puis agitez l’eau : le mot se défait et se reforme.', en: 'Write a word, then stir the water: the word falls apart and comes back together.' },
  dessous: { fr: 'Chaque vaguelette est une petite loupe. Ici, on fait le calcul à l’envers : on part du mot voulu et on cherche la forme de l’eau qui y conduit la lumière, pour un mètre de fond et un soleil à 72°. Des dizaines de milliers de rayons traversent ensuite cette surface, et les vagues que vous y ajoutez. Aucun pixel du mot n’est dessiné au fond, il n’y a que des rayons qui arrivent au même endroit. Trois libertés, tout de même : une vraie eau ne garderait pas cette forme, nous la tenons en place ; vous la voyez deux fois moins bosselée que la lumière ne la traverse, pour que le mot reste lisible ; et les couleurs s’écartent deux fois plus que dans une vraie piscine.', en: 'Every ripple is a small lens. Here the calculation runs backwards: we start from the word we want and look for the shape of water that sends the light there, for one metre of depth and a sun at 72°. Tens of thousands of rays then cross that surface, along with any waves you add. No pixel of the word is drawn on the floor, there are only rays landing in the same place. We did take three liberties: real water would not keep this shape, so we hold it still; you see it half as bumpy as the light finds it, so the word stays readable; and the colours spread twice as far as they would in a real pool.' },
  usage: { fr: 'Écrire un nom avec de la lumière : vitrine, ouverture d’un site, scénographie d’un stand.', en: 'Write a name with light: a shop window, a site opening, a stand design.' },
  params: [
    { cle: 'mot', nom: { fr: 'Le mot', en: 'The word' }, type: 'texte', max: 10, defaut: 'RIVER', idees: ['RIVER', 'ROOK', 'AQUA', 'OASIS', 'MIRAGE', 'LUNA', 'SOLO', 'ORIGAMI'] },
    { cle: 'agiter', nom: { fr: 'Agiter l’eau', en: 'Stir the water' }, type: 'action' },
    { cle: 'profondeur', nom: { fr: 'Profondeur de l’eau', en: 'Water depth' }, type: 'curseur', min: 0.2, max: 1.6, pas: 0.05, defaut: 1, hasard: [.85, 1.15], unite: { fr: 'm', en: 'm' } },
    { cle: 'vent', nom: { fr: 'Vent', en: 'Wind' }, type: 'curseur', min: 0, max: 1, pas: 0.05, defaut: 0.12, hasard: [0, .35] },
    { cle: 'soleil', nom: { fr: 'Hauteur du soleil', en: 'Height of the sun' }, type: 'curseur', min: 40, max: 90, pas: 1, defaut: 72, hasard: [66, 78], unite: { fr: '°', en: '°' } },
    { cle: 'fond', nom: { fr: 'Fond du bassin', en: 'Pool floor' }, type: 'choix', options: [{ v: 'chaux', l: { fr: 'Chaux', en: 'Limewash' } }, { v: 'carreaux', l: { fr: 'Carreaux', en: 'Tiles' } }, { v: 'ardoise', l: { fr: 'Ardoise', en: 'Slate' } }], defaut: 'chaux' },
  ],
}
