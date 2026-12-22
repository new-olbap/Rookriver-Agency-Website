import type { Experience } from '../types'

export const fiche: Experience = {
  slug: 'figures', theme: 'nuit',
  nom: { fr: 'Figures', en: 'Figures' },
  phrase: { fr: 'Du sable sur une plaque qui chante : le son dessine.', en: 'Sand on a singing plate: sound draws.' },
  consigne: { fr: 'Changez la note. Touchez la plaque pour la retenir du doigt : le dessin se réorganise.', en: 'Change the note. Touch the plate to hold it with a finger: the drawing rearranges.' },
  dessous: { fr: 'Une plaque qui vibre bouge partout, sauf le long de certaines lignes. Le sable saute là où ça bouge et se dépose là où c’est calme. À chaque note, ses lignes. Ernst Chladni a montré ces dessins en 1787, avec un archet et une plaque de métal.', en: 'A vibrating plate moves everywhere, except along certain lines. Sand jumps where it moves and settles where it is still. Every note has its own lines. Ernst Chladni showed these drawings in 1787, with a violin bow and a metal plate.' },
  usage: { fr: 'Donner un visage à un son : l’identité d’un festival, une pochette, un logo qui bouge avec la musique.', en: 'Give a sound a face: a festival identity, an album cover, a logo that moves with the music.' },
  params: [
    { cle: 'note', nom: { fr: 'Note', en: 'Note' }, type: 'curseur', min: 80, max: 1800, pas: 1, defaut: 420, unite: { fr: 'Hz', en: 'Hz' } },
    { cle: 'force', nom: { fr: 'Coup d’archet', en: 'Bow pressure' }, type: 'curseur', min: 0.1, max: 1, pas: 0.05, defaut: 0.6 },
    { cle: 'plaque', nom: { fr: 'Plaque', en: 'Plate' }, type: 'choix', options: [{ v: 'carree', l: { fr: 'Carrée', en: 'Square' } }, { v: 'ronde', l: { fr: 'Ronde', en: 'Round' } }, { v: 'tour', l: { fr: 'Octogone', en: 'Octagon' } }], defaut: 'carree' },
    { cle: 'grain', nom: { fr: 'Grain', en: 'Grain' }, type: 'choix', options: [{ v: 'sable', l: { fr: 'Sable', en: 'Sand' } }, { v: 'sel', l: { fr: 'Sel', en: 'Salt' } }, { v: 'cuivre', l: { fr: 'Limaille de cuivre', en: 'Copper filings' } }], defaut: 'sable' },
    { cle: 'ecoute', nom: { fr: 'Son', en: 'Sound' }, type: 'choix', options: [{ v: 'muet', l: { fr: 'Muet', en: 'Muted' } }, { v: 'note', l: { fr: 'Entendre la note', en: 'Hear the note' } }], defaut: 'muet' },
    { cle: 'souffler', nom: { fr: 'Remettre du sable', en: 'Scatter fresh sand' }, type: 'action' },
  ],
}
