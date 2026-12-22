import type { Experience } from '../types'

export const fiche: Experience = {
  slug: 'rempart', theme: 'chaux',
  nom: { fr: 'Rempart', en: 'Rampart' },
  phrase: { fr: 'Tracez une ligne : un mur la suit, avec ses tours, ses portes et ses créneaux.', en: 'Draw a line: a wall follows it, with its towers, gates and battlements.' },
  consigne: { fr: 'Dessinez au sol d’un seul geste. Le mur se bâtit derrière votre doigt.', en: 'Draw on the ground in a single stroke. The wall builds itself behind your finger.' },
  dessous: { fr: 'Votre trait est nettoyé, puis découpé là où il tourne : une tour tient chaque angle, et une autre vient tous les 45 m. Entre deux tours, les pierres sont posées par rangs, chacune un peu différente. Si le trait traverse la rivière, des arches portent le mur. Un tracé fermé devient une ville. Les nombres affichés comptent les pierres réellement en place.', en: 'Your stroke is cleaned up, then cut wherever it turns: a tower holds each corner, with another every 45 m. Between two towers, stones are laid in courses, each slightly different. If the stroke crosses the river, arches carry the wall. A closed outline becomes a town. The figures on screen count the stones actually in place.' },
  usage: { fr: 'Laisser un client dessiner son terrain, sa clôture ou sa terrasse, et voir le résultat et les quantités tout de suite.', en: 'Let a customer draw their plot, fence or terrace, and see the result and the quantities straight away.' },
  params: [
    { cle: 'hauteur', nom: { fr: 'Hauteur du mur', en: 'Wall height' }, type: 'curseur', min: 3, max: 14, pas: 0.5, defaut: 7, unite: { fr: 'm', en: 'm' } },
    { cle: 'ruine', nom: { fr: 'Usure', en: 'Wear' }, type: 'curseur', min: 0, max: 1, pas: 0.05, defaut: 0.15 },
    { cle: 'heure', nom: { fr: 'Heure du jour', en: 'Time of day' }, type: 'curseur', min: 6, max: 21, pas: 0.5, defaut: 17, unite: { fr: 'h', en: 'h' } },
    { cle: 'pierre', nom: { fr: 'Pierre', en: 'Stone' }, type: 'choix', options: [{ v: 'calcaire', l: { fr: 'Calcaire', en: 'Limestone' } }, { v: 'granit', l: { fr: 'Granit', en: 'Granite' } }, { v: 'brique', l: { fr: 'Brique', en: 'Brick' } }], defaut: 'calcaire' },
    { cle: 'effacer', nom: { fr: 'Tout raser', en: 'Tear it down' }, type: 'action' },
    { cle: 'exemple', nom: { fr: 'Bâtir un exemple', en: 'Build an example' }, type: 'action' },
  ],
}
