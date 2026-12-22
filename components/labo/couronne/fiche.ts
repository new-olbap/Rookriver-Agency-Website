import type { Experience } from '../types'

export const fiche: Experience = {
  slug: 'couronne', theme: 'nuit',
  nom: { fr: 'Couronne', en: 'Crown' },
  phrase: { fr: 'Une goutte frappe l’eau et, pendant un vingtième de seconde, une couronne se dresse.', en: 'A drop hits the water and, for a twentieth of a second, a crown stands up.' },
  consigne: { fr: 'Touchez l’eau pour lâcher une goutte. Retenez le temps pour voir la couronne tenir debout.', en: 'Touch the water to release a drop. Hold time back to watch the crown stand.' },
  dessous: { fr: 'L’eau chassée par l’impact monte en un voile très fin. Sa tension de surface tire sur le bord du voile, qui devient un bourrelet, puis se casse en pointes régulières : leur nombre est calculé pour chaque liquide, chaque taille et chaque vitesse de goutte. Chaque pointe lâche une goutte, qui suit sa chute libre. Les ondes sont la somme de 150 longueurs d’onde, chacune à sa vraie vitesse. C’est la même couronne que celle de notre tour, mais personne ne l’a taillée.', en: 'The water pushed away by the impact rises as a very thin sheet. Surface tension pulls on its edge, which thickens into a rim, then breaks into evenly spaced points: how many is worked out for each liquid, drop size and speed. Each point lets go of a drop, which then falls freely. The ripples add up 150 wavelengths, each travelling at its true speed. It is the same crown as the one on our tower, only nobody carved it.' },
  usage: { fr: 'Montrer un produit liquide au ralenti sans tournage : une boisson, un parfum, une peinture, un soin.', en: 'Show a liquid product in slow motion without a shoot: a drink, a perfume, a paint, a skincare product.' },
  params: [
    { cle: 'hauteur', nom: { fr: 'Hauteur de chute', en: 'Drop height' }, type: 'curseur', min: 0.1, max: 1.2, pas: 0.05, defaut: 0.55, unite: { fr: 'm', en: 'm' } },
    { cle: 'taille', nom: { fr: 'Taille de la goutte', en: 'Drop size' }, type: 'curseur', min: 2, max: 8, pas: 0.5, defaut: 4.5, unite: { fr: 'mm', en: 'mm' } },
    { cle: 'liquide', nom: { fr: 'Liquide', en: 'Liquid' }, type: 'choix', options: [{ v: 'eau', l: { fr: 'Eau', en: 'Water' } }, { v: 'lait', l: { fr: 'Lait', en: 'Milk' } }, { v: 'encre', l: { fr: 'Encre', en: 'Ink' } }, { v: 'cuivre', l: { fr: 'Cuivre fondu', en: 'Molten copper' } }], defaut: 'eau' },
    { cle: 'temps', nom: { fr: 'Vitesse du temps', en: 'Speed of time' }, type: 'curseur', min: 0, max: 10, pas: 0.5, defaut: 2, unite: { fr: '% du réel', en: '% of real time' } },
    { cle: 'goutte', nom: { fr: 'Lâcher une goutte', en: 'Release a drop' }, type: 'action' },
    { cle: 'tour', nom: { fr: 'Tourner autour', en: 'Walk around' }, type: 'curseur', min: 0, max: 360, pas: 5, defaut: 0, unite: { fr: '°', en: '°' } },
    { cle: 'plongee', nom: { fr: 'Hauteur du regard', en: 'Camera angle' }, type: 'curseur', min: 4, max: 42, pas: 1, defaut: 9, unite: { fr: '°', en: '°' } },
  ],
}
