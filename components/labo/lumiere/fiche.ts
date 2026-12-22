import type { Experience } from '../types'

export const fiche: Experience = {
  slug: 'lumiere', theme: 'chaux',
  nom: { fr: 'Lumière', en: 'Light' },
  phrase: { fr: 'Le soleil traverse l’eau, se plie et écrit un mot au fond du bassin.', en: 'Sunlight goes through water, bends and writes a word at the bottom of the pool.' },
  consigne: { fr: 'Écrivez un mot, puis agitez l’eau : le mot se défait et se reforme.', en: 'Write a word, then stir the water: the word falls apart and comes back together.' },
  dessous: { fr: 'Chaque vaguelette est une petite loupe. Ici, on fait le calcul à l’envers : on part du mot voulu et on cherche la forme de l’eau qui y conduit la lumière. Aucun pixel du mot n’est dessiné au fond, il n’y a que des rayons qui arrivent au même endroit.', en: 'Every ripple is a small lens. Here the calculation runs backwards: we start from the word we want and look for the shape of water that sends the light there. No pixel of the word is drawn on the floor, there are only rays landing in the same place.' },
  usage: { fr: 'Écrire un nom avec de la lumière : vitrine, ouverture d’un site, scénographie d’un stand.', en: 'Write a name with light: a shop window, a site opening, a stand design.' },
  params: [
    { cle: 'mot', nom: { fr: 'Le mot', en: 'The word' }, type: 'texte', max: 10, defaut: 'RIVER' },
    { cle: 'profondeur', nom: { fr: 'Profondeur de l’eau', en: 'Water depth' }, type: 'curseur', min: 0.2, max: 2, pas: 0.05, defaut: 1, unite: { fr: 'm', en: 'm' } },
    { cle: 'vent', nom: { fr: 'Vent', en: 'Wind' }, type: 'curseur', min: 0, max: 1, pas: 0.05, defaut: 0.12 },
    { cle: 'soleil', nom: { fr: 'Hauteur du soleil', en: 'Height of the sun' }, type: 'curseur', min: 25, max: 90, pas: 1, defaut: 72, unite: { fr: '°', en: '°' } },
    { cle: 'fond', nom: { fr: 'Fond du bassin', en: 'Pool floor' }, type: 'choix', options: [{ v: 'chaux', l: { fr: 'Chaux', en: 'Limewash' } }, { v: 'carreaux', l: { fr: 'Carreaux', en: 'Tiles' } }, { v: 'ardoise', l: { fr: 'Ardoise', en: 'Slate' } }], defaut: 'chaux' },
  ],
}
