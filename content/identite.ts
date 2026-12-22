import type { NomIcone } from '@/components/Icone'
import type { L } from '@/lib/i18n'

/** Textes de la page « Notre identité ». */
export const page = {
  titre: { fr: 'Notre identité : des droites et une courbe', en: 'Our brand: straight lines and one curve' },
  description: { fr: 'Le monogramme, la police, les couleurs et le mouvement de Rook & River, à manipuler. Et la vôtre : logo, lettres, couleurs, interface, mouvement et 3D.', en: 'The Rook & River monogram, typeface, colours and motion, all yours to play with. And yours: logo, lettering, colours, interface, motion and 3D.' },
} satisfies Record<string, L>

export const trait = {
  titre: { fr: 'Des droites pour la tour. Une seule courbe pour la rivière.', en: 'Straight lines for the tower. One single curve for the river.' },
  chapo: { fr: 'Toute notre marque tient dans cette règle. Elle dessine le logo, les lettres, les icônes et la façon dont les choses bougent. Ici, tout se manipule.', en: 'Our whole brand fits in that rule. It draws the logo, the letters, the icons and the way things move. Everything here is yours to handle.' },
  curseur: { fr: 'Du premier trait au logo fini', en: 'From the first line to the finished logo' },
  compte: { fr: '{n} droites sur {total}, {c} courbe sur une.', en: '{n} straight lines out of {total}, {c} curve out of one.' },
  retracer: { fr: 'Retracer', en: 'Draw it again' },
}

export const usure = {
  titre: { fr: 'Une police qui s’use', en: 'A typeface that wears down' },
  chapo: { fr: 'Elle s’appelle Berge. À zéro, chaque lettre est taillée à facettes. À cent, l’eau est passée et les angles ont fondu. Entre les deux, il y a toutes les positions.', en: 'It is called Berge, French for riverbank. At zero, every letter is cut in facets. At a hundred, the water has been through and the corners are gone. Every position in between exists.' },
  mot: { fr: 'Votre mot', en: 'Your word' },
  exemple: { fr: 'Rivage', en: 'Riverbed' },
  frotter: { fr: 'Frottez les lettres pour les user.', en: 'Rub the letters to wear them down.' },
  curseur: { fr: 'Usure de tout le mot', en: 'Wear on the whole word' },
  retailler: { fr: 'Retailler', en: 'Cut it fresh' },
  geste: { fr: 'Frotter', en: 'Rub' },
  vide: { fr: 'Écrivez un mot : il sera taillé ici.', en: 'Type a word and it gets cut here.' },
  emploi: { fr: 'Taillée pour ce qui tient : les titres, les prix, les noms. Usée pour ce que la main ou l’eau vient de toucher. Une seule graisse, jamais d’italique.', en: 'Cut for what holds: headings, prices, names. Worn for what a hand or the water has just touched. One weight, never an italic.' },
  licence: { fr: 'Berge est dérivée de Sporting Grotesque, dessinée par Lucas Le Bihan chez Velvetyne. L’esperluette vient d’Anybody, d’Etcetera Type Co. Les deux sont libres, sous licence SIL Open Font License 1.1, et Berge l’est donc aussi. Le texte courant est en Literata, sous la même licence.', en: 'Berge is derived from Sporting Grotesque, drawn by Lucas Le Bihan at Velvetyne. The ampersand comes from Anybody, by Etcetera Type Co. Both are free under the SIL Open Font License 1.1, and so is Berge. Running text is set in Literata, under the same licence.' },
  lire: { fr: 'Lire la licence', en: 'Read the licence' },
}

export const couleurs = [
  { nom: 'cuivre', hex: '#dd8f67', t: 0, l: { fr: 'Cuivre', en: 'Copper' }, dit: { fr: 'le métal nu', en: 'bare metal' } },
  { nom: 'bronze', hex: '#7c3c20', t: .16, l: { fr: 'Bronze', en: 'Bronze' }, dit: { fr: 'bruni par l’air', en: 'browned by air' } },
  { nom: 'encre', hex: '#081714', t: .32, l: { fr: 'Encre', en: 'Ink' }, dit: { fr: 'le texte', en: 'for text' } },
  { nom: 'nuit', hex: '#0b2320', t: .44, l: { fr: 'Nuit', en: 'Night' }, dit: { fr: 'l’eau profonde', en: 'deep water' } },
  { nom: 'oxyde', hex: '#1f6355', t: .58, l: { fr: 'Oxyde', en: 'Oxide' }, dit: { fr: 'le premier vert', en: 'the first green' } },
  { nom: 'vert', hex: '#8fc3b1', t: .74, l: { fr: 'Vert-de-gris', en: 'Verdigris' }, dit: { fr: 'la couleur de la maison', en: 'the house colour' } },
  { nom: 'chaux', hex: '#e2eae6', t: .88, l: { fr: 'Chaux', en: 'Lime' }, dit: { fr: 'la pierre claire', en: 'pale stone' } },
  { nom: 'ecume', hex: '#f4f8f6', t: .97, l: { fr: 'Écume', en: 'Foam' }, dit: { fr: 'le blanc', en: 'the white' } },
] as const

export const patine = {
  titre: { fr: 'Du cuivre, de l’eau, du temps', en: 'Copper, water, time' },
  chapo: { fr: 'Nos couleurs viennent d’une plaque de cuivre laissée dehors. Avancez le temps : elles apparaissent dans l’ordre. Passez un doigt mouillé dessus, elle vieillit plus vite.', en: 'Our colours come from a sheet of copper left outdoors. Move time forward and they turn up in order. Run a wet finger over it and it ages faster.' },
  curseur: { fr: 'Le temps passe', en: 'Time goes by' },
  moments: { fr: ['Métal neuf', 'Quelques mois à l’air', 'Des années de pluie', 'Une vie dehors'], en: ['New metal', 'A few months of air', 'Years of rain', 'A lifetime outdoors'] },
  scene: { fr: 'Plaque de cuivre qui verdit', en: 'A sheet of copper turning green' },
  geste: { fr: 'Mouiller', en: 'Wet it' },
  copier: { fr: 'Copier', en: 'Copy' },
  copie: { fr: 'copié', en: 'copied' },
  rate: { fr: 'Copie refusée par le navigateur. La valeur est', en: 'The browser refused to copy. The value is' },
  attendre: { fr: 'pas encore formé', en: 'not formed yet' },
}

export const lois = {
  titre: { fr: 'Deux façons de bouger', en: 'Two ways to move' },
  lancer: { fr: 'Lancer les deux', en: 'Send them both' },
  retour: { fr: 'Les faire revenir', en: 'Bring them back' },
  tour: { nom: { fr: 'La tour', en: 'The tower' }, dit: { fr: 'Elle part tard, file tout droit et s’arrête net. Pour une porte, un tiroir, un choix qu’on valide.', en: 'It leaves late, goes straight and stops dead. For a door, a drawer, a choice being made.' } },
  riviere: { nom: { fr: 'La rivière', en: 'The river' }, dit: { fr: 'Elle est déjà partie, puis elle ralentit très longtemps. Pour ce qui suit la main, et ce qui se découvre.', en: 'It has already gone, then slows down for a long while. For what follows your hand, and what gets uncovered.' } },
  note: { fr: 'Les marques sont des photos prises à intervalles réguliers. Serrées, la pièce va lentement. Espacées, elle file.', en: 'The marks are snapshots taken at regular intervals. Close together, the piece is slow. Far apart, it is racing.' },
}

export const coin = {
  titre: { fr: 'Un coin coupé, jusqu’à ce qu’on le touche', en: 'A cut corner, until someone touches it' },
  dit: { fr: 'Nos boutons, nos images et nos fiches ont un angle taillé droit. Quand une main s’approche, il s’arrondit.', en: 'Our buttons, pictures and cards have one corner cut straight. When a hand comes near, it rounds off.' },
  passer: { fr: 'Passer la main sur le coin', en: 'Run a hand over the corner' },
}

export const icones = {
  titre: { fr: 'La même règle, en tout petit', en: 'The same rule, only smaller' },
  chapo: { fr: 'Des droites, et une seule courbe quand il en faut une. Choisissez une icône : la courbe est en cuivre.', en: 'Straight lines, and a single curve when one is needed. Pick an icon: the curve is in copper.' },
  avec: { fr: 'Une courbe, le reste est droit.', en: 'One curve, the rest is straight.' },
  sans: { fr: 'Rien que des droites. Celle-ci n’a pas besoin d’eau.', en: 'Nothing but straight lines. This one needs no water.' },
  copier: { fr: 'Copier le SVG', en: 'Copy the SVG' },
  copie: { fr: 'Le code est dans votre presse-papiers.', en: 'The code is on your clipboard.' },
  rate: { fr: 'Votre navigateur a refusé la copie.', en: 'Your browser refused to copy.' },
}

export const voix = {
  titre: { fr: 'Écrire comme on parle', en: 'Write the way you talk' },
  chapo: { fr: 'Pas comme ceci. Touchez une phrase, nous la réécrivons.', en: 'Not like this. Tap a sentence and we rewrite it.' },
  corriger: { fr: 'Réécrire', en: 'Rewrite' },
  revenir: { fr: 'Revoir l’original', en: 'See the original' },
  fini: { fr: 'Tout est relu. On comprend du premier coup, et on sait quoi faire ensuite.', en: 'All proofread. You get it first time, and you know what to do next.' },
  phrases: [
    { non: { fr: 'Nous libérons le potentiel digital de votre marque.', en: 'We unlock your brand’s digital potential.' }, oui: { fr: 'Nous construisons votre site. Voici ce qu’il coûte.', en: 'We build your website. Here is what it costs.' } },
    { non: { fr: 'Une solution innovante, pensée pour les leaders de demain.', en: 'An innovative solution built for tomorrow’s leaders.' }, oui: { fr: 'Un formulaire qui range les demandes tout seul.', en: 'A form that files requests by itself.' } },
    { non: { fr: 'Une erreur est survenue. Veuillez réessayer ultérieurement.', en: 'An error has occurred. Please try again later.' }, oui: { fr: 'Votre message n’est pas parti. Il est gardé ici, vous pouvez le renvoyer.', en: 'Your message did not go. It is saved here, so you can send it again.' } },
    { non: { fr: 'En savoir plus', en: 'Learn more' }, oui: { fr: 'Voir les prix', en: 'See the prices' } },
  ] satisfies { non: L; oui: L }[],
}

export const logos = {
  titre: { fr: 'Prenez le logo', en: 'Take the logo' },
  chapo: { fr: 'Choisissez un fond, nous vous disons quelle version prendre.', en: 'Pick a background and we will tell you which version to use.' },
  fond: { fr: 'Fond', en: 'Background' },
  conseil: { sombre: { fr: 'Sur ce fond, prenez la version sombre.', en: 'On this background, use the dark version.' }, clair: { fr: 'Sur ce fond, prenez la version claire.', en: 'On this background, use the light version.' } },
  fichiers: [
    { f: 'monogramme-sombre', l: { fr: 'Monogramme, version sombre', en: 'Monogram, dark version' } },
    { f: 'monogramme-clair', l: { fr: 'Monogramme, version claire', en: 'Monogram, light version' } },
    { f: 'nom-sombre', l: { fr: 'Nom complet, version sombre', en: 'Full name, dark version' } },
    { f: 'nom-clair', l: { fr: 'Nom complet, version claire', en: 'Full name, light version' } },
  ] satisfies { f: string; l: L }[],
  regles: [
    { fr: 'Laissez autour du logo un vide au moins aussi large qu’un créneau de la tour.', en: 'Leave a gap around the logo at least as wide as one battlement of the tower.' },
    { fr: 'Le monogramme ne descend pas sous 16 pixels de haut, le nom complet sous 20.', en: 'Never go below 16 pixels high for the monogram, or 20 for the full name.' },
    { fr: 'Ne séparez pas la tour de sa rivière, ne les penchez pas, ne changez pas leurs couleurs.', en: 'Do not part the tower from its river, tilt them or change their colours.' },
    { fr: 'Parlez de nous librement. N’utilisez pas le logo pour signer un travail qui n’est pas le nôtre.', en: 'Talk about us freely. Do not use the logo to sign work that is not ours.' },
  ] satisfies L[],
}

/** Ce que nous livrons, montré sur le nom du visiteur. Les prix viennent de content/tarifs.ts. */
export const votre = {
  titre: { fr: 'Et la vôtre ?', en: 'And yours?' },
  chapo: { fr: 'Une identité, c’est un poinçon : taillé une fois, il marque tout ce que vous touchez. Écrivez un nom, choisissez un ton, puis frappez chaque objet.', en: 'A brand is a punch: cut once, it marks everything you touch. Type a name, pick a tone, then strike each object.' },
  nom: { fr: 'Votre nom', en: 'Your name' }, exemple: { fr: 'Garance', en: 'Marlow' },
  ton: { fr: 'Le ton', en: 'The tone' },
  tons: { pose: { fr: 'Posé', en: 'Calm' }, franc: { fr: 'Franc', en: 'Blunt' }, joueur: { fr: 'Joueur', en: 'Playful' } },
  frapper: { fr: 'Frapper', en: 'Strike' },
  compte: { fr: 'Objets marqués : {n} sur {total}', en: 'Objects marked: {n} of {total}' },
  objets: {
    logo: { sur: { fr: 'la carte de visite', en: 'the business card' }, nom: { fr: 'Un logo', en: 'A logo' }, dit: { fr: 'Lisible sur un timbre comme sur une façade. Version claire, version sombre.', en: 'Readable on a stamp and on a shopfront. A light version and a dark one.' } },
    lettres: { sur: { fr: 'l’affiche', en: 'the poster' }, nom: { fr: 'Des lettres', en: 'Lettering' }, dit: { fr: 'Une police choisie ou dessinée pour vous, et comment s’en servir.', en: 'A typeface chosen or drawn for you, and how to use it.' } },
    couleurs: { sur: { fr: 'le nuancier', en: 'the swatches' }, nom: { fr: 'Des couleurs', en: 'Colours' }, dit: { fr: 'Peu nombreuses, lisibles partout, avec leurs références.', en: 'Just a few, readable anywhere, with their codes.' } },
    interface: { sur: { fr: 'le téléphone', en: 'the phone' }, nom: { fr: 'Une interface', en: 'An interface' }, dit: { fr: 'Les écrans et les boutons, essayés avant d’être construits.', en: 'Screens and buttons, tried out before they are built.' } },
    mouvement: { sur: { fr: 'l’écran', en: 'the screen' }, nom: { fr: 'Un mouvement', en: 'Motion' }, dit: { fr: 'La façon dont votre marque arrive, répond et s’en va.', en: 'The way your brand arrives, answers and leaves.' } },
    boite: { sur: { fr: 'la boîte', en: 'the box' }, nom: { fr: 'Un objet en 3D', en: 'A 3D object' }, dit: { fr: 'Votre produit qu’on fait tourner, avant même qu’il existe.', en: 'Your product, turning in your hand before it even exists.' } },
  },
  compris: { fr: 'Dans toute identité', en: 'In every identity' },
  site: { fr: 'Dans tout site web', en: 'In every website' },
  plus: { fr: 'Avec un site, {prix} en plus', en: 'With a website, {prix} more' },
  appli: { bonjour: { fr: 'Bonjour.', en: 'Hello.' }, bouton: { fr: 'Réserver', en: 'Book' } },
  fin: { fr: 'Ce croquis a pris une seconde. La vraie prend {duree}, et commence par vous écouter.', en: 'This sketch took a second. The real one takes {duree}, and starts by listening to you.' },
  bouton: { fr: 'Estimer mon identité', en: 'Estimate my identity' },
}

/** Ce qu'un lecteur d'écran dit de chaque icône : le nom du fichier n'a ni accent ni anglais. */
export const nomsDits: Record<NomIcone, L> = {
  site: { fr: 'site', en: 'website' },
  ia: { fr: 'assistant IA', en: 'AI assistant' },
  auto: { fr: 'automatisation', en: 'automation' },
  identite: { fr: 'identité', en: 'brand' },
  panier: { fr: 'panier', en: 'basket' },
  agenda: { fr: 'agenda', en: 'calendar' },
  message: { fr: 'message', en: 'message' },
  document: { fr: 'document', en: 'document' },
  loupe: { fr: 'loupe', en: 'magnifier' },
  lecture: { fr: 'lecture', en: 'play' },
  pause: { fr: 'pause', en: 'pause' },
  rejouer: { fr: 'rejouer', en: 'replay' },
  son: { fr: 'son', en: 'sound' },
  muet: { fr: 'muet', en: 'muted' },
  menu: { fr: 'menu', en: 'menu' },
  fermer: { fr: 'fermer', en: 'close' },
  plus: { fr: 'plus', en: 'plus' },
  moins: { fr: 'moins', en: 'minus' },
  coche: { fr: 'coche', en: 'tick' },
  gauche: { fr: 'gauche', en: 'left' },
  droite: { fr: 'droite', en: 'right' },
  bas: { fr: 'bas', en: 'down' },
  haut: { fr: 'haut', en: 'up' },
  plein: { fr: 'plein écran', en: 'full screen' },
  image: { fr: 'image', en: 'picture' },
  telecharger: { fr: 'télécharger', en: 'download' },
  copier: { fr: 'copier', en: 'copy' },
  personne: { fr: 'personne', en: 'person' },
  equipe: { fr: 'équipe', en: 'team' },
  horloge: { fr: 'horloge', en: 'clock' },
  piece: { fr: 'pièce', en: 'coin' },
  telephone: { fr: 'téléphone', en: 'phone' },
  jour: { fr: 'jour', en: 'day' },
  nuit: { fr: 'nuit', en: 'night' },
  reglages: { fr: 'réglages', en: 'settings' },
  jointe: { fr: 'pièce jointe', en: 'attachment' },
  bouclier: { fr: 'bouclier', en: 'shield' },
  deplacer: { fr: 'déplacer', en: 'move' },
}
