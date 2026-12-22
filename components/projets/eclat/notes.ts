import type { L } from '@/lib/i18n'
import type { Taille } from './lentille'

export type Note = {
  nom: L; mot: L; quand: L; matieres: L; phrase: L
  /** relief au dos du pan qui porte cette note */
  taille: Taille
  /** concentration du parfum : elle fait la couleur de la lumière */
  dens: number
  /** compense la lumière absorbée, comme on ouvre un diaphragme */
  force: number
  /** frémissement du liquide : amplitude et vitesse */
  vie: number; vit: number
}

/** Un parfum se déroule dans le temps : la tête s'envole, le cœur tient l'après-midi, le fond reste sur l'écharpe. Ici, chaque note a son pan de verre, sa couleur et son allure. */
export const notes: Note[] = [
  {
    nom: { fr: 'Tête', en: 'Top' }, mot: { fr: 'VIENS', en: 'COME' }, quand: { fr: 'les dix premières minutes', en: 'the first ten minutes' },
    matieres: { fr: 'bergamote, poivre rose, zeste d’orange amère', en: 'bergamot, pink pepper, bitter orange zest' },
    phrase: { fr: 'Beaucoup de petits éclats pâles, très vifs. Ils s’éparpillent dès qu’on bouge.', en: 'Plenty of small, pale, restless shards. They scatter the moment you move.' },
    taille: { a: 2.1, larg: 2.75, bas: 2.4, haut: 6.5, nx: 10, ny: 13, m: 11, source: [-3, 12, -11], cible: [-5, 7.6, 4.4, 12] }, dens: .7, force: 15, vie: .004, vit: 2.4,
  },
  {
    nom: { fr: 'Cœur', en: 'Heart' }, mot: { fr: 'RESTE', en: 'STAY' }, quand: { fr: 'tout l’après-midi', en: 'the whole afternoon' },
    matieres: { fr: 'fleur d’oranger, safran, cire d’abeille', en: 'orange blossom, saffron, beeswax' },
    phrase: { fr: 'Des éclats plus larges, couleur de miel. Ils glissent au lieu de sauter.', en: 'Wider shards, the colour of honey. They glide instead of jumping.' },
    taille: { a: 2.45, larg: 2, bas: 2.4, haut: 6.5, nx: 6, ny: 10, m: 16, source: [3, 11, -11], cible: [-6.6, 5, 4.4, 12] }, dens: 1.8, force: 21, vie: .005, vit: 1,
  },
  {
    nom: { fr: 'Fond', en: 'Base' }, mot: { fr: 'ENCORE', en: 'AGAIN' }, quand: { fr: 'le lendemain, sur l’écharpe', en: 'the next day, on your scarf' },
    matieres: { fr: 'labdanum, benjoin, bois de santal', en: 'labdanum, benzoin, sandalwood' },
    phrase: { fr: 'De grandes plaques presque rouges, lentes et lourdes.', en: 'Large slabs of light, almost red, slow and heavy.' },
    taille: { a: 2.45, larg: 2, bas: 2.4, haut: 6.5, nx: 4, ny: 8, m: 22, source: [-1, 9, -11], cible: [-5.4, 7.2, 4.6, 12.2] }, dens: 4.3, force: 46, vie: .009, vit: .4,
  },
]

/** Au téléphone la table est moins large : on resserre le mot, et le verre est recalculé pour cette place-là. */
export const tailleSelon = (i: number, etroit: boolean): Taille => { const t = notes[i].taille; return etroit ? { ...t, cible: [-4.9, 5.9, t.cible[2], t.cible[3]] } : t }
