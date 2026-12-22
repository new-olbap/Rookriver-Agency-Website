import type { Experience } from '../types'

export const fiche: Experience = {
  slug: 'initiales', theme: 'vert',
  nom: { fr: 'Initiales', en: 'Initials' },
  phrase: { fr: 'Un seul bloc, deux lettres : la vôtre de face, l’autre de côté.', en: 'One block, two letters: yours from the front, the other from the side.' },
  consigne: { fr: 'Tapez deux lettres, puis tournez le bloc jusqu’à ce que l’une devienne l’autre.', en: 'Type two letters, then turn the block until one becomes the other.' },
  dessous: { fr: 'Chaque lettre est poussée à travers le bloc, l’une de face, l’autre de côté. On garde uniquement la matière commune aux deux. Une lampe devant et une à droite, et les deux ombres s’écrivent sur les murs. Certaines paires sont impossibles : l’expérience le dit au lieu de tricher.', en: 'Each letter is pushed through the block, one from the front, the other from the side. Only the matter common to both is kept. One lamp in front, one to the right, and both shadows are written on the walls. Some pairs are impossible: the experiment says so instead of cheating.' },
  usage: { fr: 'Fabriquer un objet unique à partir d’un nom : trophée, cadeau, bijou, enseigne. Le fichier s’imprime en 3D.', en: 'Make a one-off object from a name: a trophy, a gift, a jewel, a sign. The file can be 3D printed.' },
  params: [
    { cle: 'a', nom: { fr: 'De face', en: 'From the front' }, type: 'texte', max: 1, defaut: 'R', idees: [...'ABDEHKMNRS'] },
    { cle: 'b', nom: { fr: 'De côté', en: 'From the side' }, type: 'texte', max: 1, defaut: '&', idees: [...'BCGHNPRSZ&'] },
    { cle: 'matiere', nom: { fr: 'Matière', en: 'Material' }, type: 'choix', options: [{ v: 'pierre', l: { fr: 'Pierre', en: 'Stone' } }, { v: 'cuivre', l: { fr: 'Cuivre', en: 'Copper' } }, { v: 'eau', l: { fr: 'Eau', en: 'Water' } }], defaut: 'pierre' },
    { cle: 'usure', nom: { fr: 'Érosion', en: 'Erosion' }, type: 'curseur', min: 0, max: 1, pas: 0.05, defaut: 0.1 },
    { cle: 'angle', nom: { fr: 'Quart de tour', en: 'Quarter turn' }, type: 'curseur', min: 0, max: 90, pas: 1, defaut: 38, unite: { fr: '°', en: '°' } },
  ],
}
