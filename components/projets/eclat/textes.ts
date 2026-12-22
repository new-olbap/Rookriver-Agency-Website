import type { L } from '@/lib/i18n'

/** Banc de lumière */
export const banc = {
  genre: { fr: 'Maison de parfum', en: 'Perfume house' },
  scene: { fr: 'Un flacon de verre taillé posé sur une table, devant un mur où est écrit ÉCLAT. Une lampe placée derrière lui projette des éclats de lumière ambrée sur la table.', en: 'A cut-glass bottle on a table, in front of a wall that reads ÉCLAT. A lamp behind it throws shards of amber light across the table.' },
  consigne: { fr: 'Un mot est taillé au dos du flacon. Déplacez la lampe jusqu’à pouvoir le lire.', en: 'A word is cut into the back of the bottle. Move the lamp until you can read it.' },
  lampe: { fr: 'Position de la lampe. Flèches gauche, droite, haut et bas.', en: 'Lamp position. Use the left, right, up and down arrow keys.' },
  notes: { fr: 'Les trois notes du parfum', en: 'The three notes of the perfume' },
  aLire: { fr: 'mot à trouver', en: 'word to find' },
  montrer: { fr: 'Montrez-moi le mot', en: 'Show me the word' },
  deJour: { fr: 'Voir de jour', en: 'See it by day' }, deNuit: { fr: 'Voir de nuit', en: 'See it by night' },
  votreMot: { fr: 'Votre mot', en: 'Your word' }, tailler: { fr: 'Tailler', en: 'Cut it' },
  enCours: { fr: 'On taille le verre…', en: 'Cutting the glass…' },
  taille: { fr: 'C’est taillé. La lampe est à la bonne place, déplacez-la pour briser le mot.', en: 'Cut. The lamp is in the right place; move it to shatter the word.' },
  refus: { fr: 'De deux à sept lettres, sans chiffre ni espace.', en: 'Two to seven letters, no digits or spaces.' },
  fixe: { fr: 'Votre appareil affiche une image fixe. Sur une machine plus récente, la lampe se déplace et le mot se cherche.', en: 'Your device shows a still image. On a more recent machine you can move the lamp and look for the word.' },
} satisfies Record<string, L>

/** « Un peu plus haut, à droite. » : ce qu'il reste à faire pour que le mot se forme, à partir de l'écart en centimètres. */
export function indication(dx: number, dy: number, fr: boolean) {
  const un = (d: number, seuil: number) => Math.abs(d) < seuil ? (fr ? 'un peu ' : 'a little ') : ''
  const v = Math.abs(dy) < .6 ? '' : un(dy, 1.8) + (dy > 0 ? (fr ? 'plus haut' : 'higher') : (fr ? 'plus bas' : 'lower'))
  const h = Math.abs(dx) < .6 ? '' : un(dx, 2.4) + (dx > 0 ? (fr ? 'à droite' : 'to the right') : (fr ? 'à gauche' : 'to the left'))
  const t = [v, h].filter(Boolean).join(', ') || (fr ? 'presque' : 'almost')
  return t[0].toUpperCase() + t.slice(1) + '.'
}

/** L'étude, sous le banc */
export const question = {
  titre: { fr: 'Comment montrer une odeur ?', en: 'How do you show a smell?' },
  a: { fr: 'On peut photographier un flacon. On peut filmer une fleur, une peau, un voile dans le vent. Rien de tout cela ne sent.', en: 'You can photograph a bottle. You can film a flower, some skin, a scarf in the wind. None of it smells of anything.' },
  b: { fr: 'Nous sommes partis de ce qu’un parfum fait. Il traverse l’air. Il change avec les heures. Il finit par dire quelque chose à qui s’approche.', en: 'We started from what a perfume does. It travels through air. It changes with the hours. Come closer, and it tells you something.' },
  c: { fr: 'La lumière fait la même chose. Tout le site tient donc en un geste : déplacer une lampe derrière le flacon, jusqu’à ce que la lumière parle.', en: 'Light does the same. So the whole site comes down to one gesture: move a lamp behind the bottle until the light speaks.' },
} satisfies Record<string, L>

export const methode = {
  titre: { fr: 'Le mot n’est écrit nulle part.', en: 'The word is not written anywhere.' },
  curseur: { fr: 'De la lumière unie au mot', en: 'From even light to the word' },
  etapes: [
    { fr: 'La lampe envoie {n} rayons dans le verre, répartis également. Laissés tranquilles, ils font une tache unie.', en: 'The lamp sends {n} rays into the glass, evenly spread. Left alone, they make a plain patch of light.' },
    { fr: 'On calcule comment le mot se dissiperait dans l’air, comme un parfum. Puis on passe le film à l’envers.', en: 'We work out how the word would fade into the air, the way a perfume does. Then we play the film backwards.' },
    { fr: 'Chaque rayon sait où tomber : on taille chaque facette pour l’y envoyer. Aucun n’a été ajouté.', en: 'Every ray now knows where to land, so we cut each facet to send it there. Not a single ray was added.' },
  ],
} satisfies { titre: L; curseur: L; etapes: L[] }

export const temps = {
  titre: { fr: 'Trois notes, trois épaisseurs.', en: 'Three notes, three thicknesses.' },
  intro: { fr: 'Un parfum s’épaissit avec les heures. Ici, chaque note est une plaque d’ambre. Là où deux plaques se croisent, la couleur s’additionne, comme les notes sur la peau.', en: 'A perfume thickens as the hours pass. Here each note is a sheet of amber. Where two sheets cross, their colour adds up, just as the notes do on skin.' },
} satisfies Record<string, L>

export const raisons = {
  lettre: { titre: { fr: 'Des lettres qu’un rayon peut fendre', en: 'Letters a ray can split' }, texte: { fr: 'Ysabeau est un caractère libre, un Garamond sans empattements. Sa graisse va du fil au bloc. Au plus épais, on peut ouvrir la lettre sans la perdre : la fente pointe toujours vers la lampe.', en: 'Ysabeau is a free typeface, a Garamond without serifs. Its weight runs from thread to block. At its heaviest you can slice the letter open without losing it, and the cut always points at the lamp.' }, mot: { fr: 'fendu', en: 'split' } },
  couleur: { titre: { fr: 'Une seule couleur, plus ou moins épaisse', en: 'One colour, thick or thin' }, texte: { fr: 'Il n’y a pas de palette, il y a une matière. Chaque teinte de cette page est de l’ambre dont on a réglé l’épaisseur. Le même calcul sert dans la feuille de style et dans le verre du flacon.', en: 'There is no palette, only a material. Every shade on this page is amber at a chosen thickness. The style sheet and the glass of the bottle share the same calculation.' },
    reperes: [{ d: 1.3, fr: 'papier', en: 'paper' }, { d: 4.5, fr: 'miel', en: 'honey' }, { d: 14, fr: 'braise', en: 'ember' }, { d: 26, fr: 'nuit', en: 'night' }] },
  geste: { titre: { fr: 'Rien ne bouge sans la lampe', en: 'Nothing moves without the lamp' }, texte: { fr: 'Aucun bloc n’arrive en glissant. Ce qui bouge, c’est la lumière, à trois allures : la tête saute, le cœur glisse, le fond traîne. Au repos, elle retombe toujours sur le mot.', en: 'No block slides in for show. What moves is the light, at three speeds: the top note darts, the heart glides, the base drags. At rest, it always settles back on the word.' } },
}

export const boutique = {
  titre: { fr: 'La lumière choisit le flacon.', en: 'Let the light choose the bottle.' },
  nom: { fr: 'ÉCLAT, eau de parfum', en: 'ÉCLAT, eau de parfum' },
  texte: { fr: 'Le mot que vous écrivez est taillé dans le verre. Personne ne le voit sur le flacon : il apparaît quand une lampe passe derrière.', en: 'The word you write is cut into the glass. Nobody can see it on the bottle: it appears when a lamp passes behind.' },
  demo: { fr: 'Boutique de démonstration. Les prix sont des exemples, rien n’est vendu.', en: 'Demonstration shop. Prices are examples and nothing is for sale.' },
  contenance: { fr: 'Contenance', en: 'Size' }, mot: { fr: 'Votre mot dans le verre', en: 'Your word in the glass' },
  aide: { fr: 'De deux à sept lettres.', en: 'Two to seven letters.' },
  ajouter: { fr: 'Ajouter au panier', en: 'Add to basket' }, ajoute: { fr: 'Ajouté au panier.', en: 'Added to basket.' },
  panier: { fr: 'Panier', en: 'Basket' }, fermer: { fr: 'Fermer', en: 'Close' }, vide: { fr: 'Votre panier est vide.', en: 'Your basket is empty.' },
  moins: { fr: 'Retirer un flacon', en: 'Remove one bottle' }, plus: { fr: 'Ajouter un flacon', en: 'Add one bottle' }, total: { fr: 'Total d’exemple', en: 'Example total' },
  finir: { fr: 'Terminer la démonstration', en: 'End the demonstration' }, fin: { fr: 'La démonstration s’arrête ici. Rien n’a été commandé ni enregistré.', en: 'The demonstration ends here. Nothing was ordered or saved.' },
  tableau: { fr: 'Le mot projeté par le flacon. Flèches pour déplacer la lampe.', en: 'The word thrown by the bottle. Arrow keys move the lamp.' },
  composition: { fr: 'Composition', en: 'What is in it' }, verre: { fr: 'Le verre', en: 'The glass' },
  verreTexte: { fr: 'Six pans, trois lisses et trois taillés. Un fond plein de près de deux centimètres, pour que le liquide semble suspendu. Le bouchon est tranché en biais, et l’accent du É y est entaillé.', en: 'Six sides, three smooth and three cut. A solid base almost two centimetres thick, so the liquid seems to hang. The cap is sliced at an angle and carries the accent of the É.' },
} satisfies Record<string, L>
/** prix d'exemple, en euros */
export const formats = [{ ml: 30, prix: 68, echelle: .76 }, { ml: 50, prix: 96, echelle: .87 }, { ml: 100, prix: 148, echelle: 1 }]

export const mobile = {
  titre: { fr: 'Dans la main, la lampe suit le pouce.', en: 'In your hand, the lamp follows your thumb.' },
  points: [
    { fr: 'La lampe se tient au-dessus du doigt, pour que la main ne cache pas la lumière.', en: 'The lamp floats above your finger, so your hand never hides the light.' },
    { fr: 'La table est plus étroite : le mot est recalculé pour cette largeur, pas rétréci.', en: 'The table is narrower, so the word is recalculated for that width rather than shrunk.' },
    { fr: 'Les trois notes et votre mot tiennent sur une rangée, à portée du pouce.', en: 'The three notes and your word sit on one row, within reach of the thumb.' },
    { fr: 'La fiche produit se passe de carte graphique : une version légère calcule la lumière. C’est elle qui tourne dans ce téléphone, posez le doigt dessus.', en: 'The product page needs no graphics card: a light version works out the light. It is the one running in this phone, so put a finger on it.' },
  ],
  ecran: { fr: 'Écran de téléphone, démonstration', en: 'Phone screen, demonstration' },
} satisfies { titre: L; points: L[]; ecran: L }

export const capot = {
  titre: { fr: 'Sous le capot', en: 'Under the bonnet' },
  intro: { fr: 'La coupe ci-dessous est tracée par le même calcul que la page : chaque trait est un vrai rayon, dévié deux fois par le verre.', en: 'The section below is drawn by the same calculation as the page: each line is a real ray, bent twice by the glass.' },
  coupe: { fr: 'Coupe du flacon : la lampe à gauche, le verre au milieu, les rayons qui tombent sur la table à droite.', en: 'Section of the bottle: lamp on the left, glass in the middle, rays landing on the table on the right.' },
}
/** poids mesurés sur les fichiers, code compressé en gzip */
export const faits: L<{ t: string; d: string }[]> = {
  fr: [
    { t: 'Le flacon', d: 'Modélisé en code dans Blender : arêtes chanfreinées, nom gravé dans le pied, bouchon moleté et tranché. 74 ko une fois compressé.' },
    { t: 'La lumière', d: 'Aucune image de lumière n’est chargée. Le relief de chaque mot se calcule dans votre navigateur, puis la carte graphique suit 18 720 rayons en trois couleurs, à chaque image.' },
    { t: 'Le verre', d: 'Pour chaque point de l’écran, un programme suit le regard à travers le verre, le liquide et le tube, en neuf étapes au plus. Les reflets montrent la vraie page : vous pouvez y retrouver les lettres du titre.' },
    { t: 'Le poids', d: 'Code du projet 27 ko, police 45 ko, modèle 74 ko, photos du flacon 107 ko. Le moteur 3D, commun au site, s’ajoute une seule fois.' },
    { t: 'Sans carte graphique', d: 'Le banc du haut devient une image fixe. La fiche et le téléphone gardent leur lampe : 37 570 rayons calculés par le processeur, posés autour d’une photo du flacon.' },
    { t: 'Au clavier', d: 'Les flèches déplacent la lampe, et une phrase dit dans quelle direction chercher. Si vous préférez moins de mouvement, le mot est lisible dès le départ.' },
    { t: 'Ce qui reste imparfait', d: 'Un mot de sept lettres se lit moins bien qu’un mot de quatre, car le verre a un nombre fini de facettes. Et la fiche montre le flacon toujours de face.' },
  ],
  en: [
    { t: 'The bottle', d: 'Modelled in code with Blender: bevelled edges, a name engraved in the base, a knurled cap sliced at an angle. 74 KB once compressed.' },
    { t: 'The light', d: 'No picture of light is ever loaded. Your browser works out the relief for each word, then the graphics card follows 18,720 rays in three colours, on every frame.' },
    { t: 'The glass', d: 'For each point on screen, a program follows your gaze through glass, liquid and tube, in nine steps at most. Reflections show the actual page: look closely and you will find the letters of the title.' },
    { t: 'The weight', d: 'Project code 27 KB, typeface 45 KB, model 74 KB, photos of the bottle 107 KB. The 3D engine is shared across the site and loads only once.' },
    { t: 'Without a graphics card', d: 'The bench at the top becomes a still image. The product page and the phone keep their lamp: 37,570 rays worked out by the processor, set around a photo of the bottle.' },
    { t: 'By keyboard', d: 'Arrow keys move the lamp, and a sentence tells you which way to look. If you prefer less motion, the word is readable from the start.' },
    { t: 'What is still imperfect', d: 'A seven-letter word reads less clearly than a four-letter one, because the glass has only so many facets. And the product page always shows the bottle from the front.' },
  ],
}
