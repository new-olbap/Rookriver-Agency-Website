import type { Experience } from '../types'

export const fiche: Experience = {
  slug: 'patine', theme: 'cuivre',
  nom: { fr: 'Patine', en: 'Patina' },
  phrase: { fr: 'Une plaque de cuivre neuve. Vous êtes la pluie, l’air et les années.', en: 'A brand new sheet of copper. You are the rain, the air and the years.' },
  consigne: { fr: 'Passez la main pour mouiller le métal, puis laissez filer les années.', en: 'Run your hand over the metal to wet it, then let the years go by.' },
  dessous: { fr: 'Le cuivre rougit, brunit, puis verdit là où l’eau reste. Chaque point de la plaque garde l’eau reçue et en passe un peu à ses voisins ; l’eau coule vers le bas et laisse des traînées. Le vert protège le métal dessous : c’est pourquoi les vieux toits durent des siècles.', en: 'Copper reddens, browns, then turns green wherever water lingers. Every point of the sheet remembers the water it received and shares a little with its neighbours; water runs down and leaves streaks. The green protects the metal beneath: that is why old roofs last for centuries.' },
  usage: { fr: 'Montrer comment un matériau vieillit avant de l’acheter : façade, cuir, bois, bijou, menuiserie.', en: 'Show how a material ages before someone buys it: cladding, leather, wood, jewellery, joinery.' },
  params: [
    { cle: 'annees', nom: { fr: 'Années', en: 'Years' }, type: 'curseur', min: 0, max: 80, pas: 1, defaut: 18, unite: { fr: 'ans', en: 'years' } },
    { cle: 'pluie', nom: { fr: 'Pluie', en: 'Rain' }, type: 'curseur', min: 0, max: 1, pas: 0.05, defaut: 0.45 },
    { cle: 'sel', nom: { fr: 'Air marin', en: 'Sea air' }, type: 'curseur', min: 0, max: 1, pas: 0.05, defaut: 0.2 },
    { cle: 'geste', nom: { fr: 'Votre geste', en: 'Your gesture' }, type: 'choix', options: [{ v: 'mouiller', l: { fr: 'Mouiller', en: 'Wet' } }, { v: 'polir', l: { fr: 'Polir', en: 'Polish' } }, { v: 'graver', l: { fr: 'Graver', en: 'Engrave' } }], defaut: 'mouiller' },
    { cle: 'passer', nom: { fr: 'Le faire pour moi', en: 'Do it for me' }, type: 'action' },
    { cle: 'incliner', nom: { fr: 'Incliner le téléphone', en: 'Tilt your phone' }, type: 'action', tactile: true },
    { cle: 'neuf', nom: { fr: 'Plaque neuve', en: 'New sheet' }, type: 'action' },
  ],
}
