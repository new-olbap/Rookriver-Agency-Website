import type { L } from '@/lib/i18n'
import type { Direction, IdFonction, TypeProjet } from './tarifs'

/** Textes de la page « Création de sites web ». Tous les noms, plats, dates et objets sont des exemples inventés pour l'essai. */
export const page = {
  titre: { fr: 'Création de site internet : vitrine, boutique', en: 'Website design: business sites and shops' },
  description: { fr: 'Création de site internet pour artisan, restaurant, PME ou portfolio : essayez un style avec votre nom, voyez le prix de départ, puis demandez un devis.', en: 'Portfolio, restaurant, trade or small company website: try a style with your own name, see where prices start, then ask for a quote.' },
} satisfies Record<string, L>

export const ouverture = {
  h1: { fr: 'Vous avez\nl’idée.\nOn la met\ndebout.', en: 'You have\nthe idea.\nWe make\nit stand.' },
  chapo: { fr: 'Nous créons des sites internet, du portfolio d’une page à la boutique complète, pour un particulier, un artisan, un restaurant ou une PME.', en: 'We design and build websites, from a one-page portfolio to a full online shop, for individuals, trades, restaurants and small companies.' },
  essayer: { fr: 'Essayer un style', en: 'Try a style' },
  estimer: { fr: 'Estimer mon site', en: 'Estimate my site' },
  scene: { fr: 'L’atelier de la tour, ouvert : un chariot de cuivre pose une page web bloc par bloc sur un écran.', en: 'The tower’s workshop, opened up: a copper trolley sets a web page onto a screen, block by block.' },
  prixAvant: { fr: 'Un site d’une page commence à', en: 'A one-page site starts at' },
  prixApres: { fr: 'et se construit en', en: 'and takes' },
} satisfies Record<string, L>

export const vase = {
  titre: { fr: 'Serrez la page :\nelle monte.', en: 'Squeeze the page:\nit rises.' },
  texte: { fr: 'Tirez le bord de cuivre. La place manque en largeur, alors le contenu gagne en hauteur. Les mots, les images et les boutons sont tous là : ils se rangent autrement.', en: 'Drag the copper edge. The page runs short of width, so it gains height. Every word, picture and button is still there, just arranged differently.' },
  poignee: { fr: 'Largeur de la page', en: 'Page width' },
  curseur: { fr: 'Serrer', en: 'Squeeze' },
  formes: { fr: ['Montre', 'Téléphone', 'Tablette', 'Ordinateur'], en: ['Watch', 'Phone', 'Tablet', 'Computer'] } as L<string[]>,
  site: {
    nom: { fr: 'Le Fournil d’exemple', en: 'The Example Bakery' },
    menu: { fr: ['Pains', 'Horaires'], en: ['Bread', 'Hours'] } as L<string[]>,
    titre: { fr: 'Le pain sort du four à sept heures.', en: 'The bread comes out at seven.' },
    texte: { fr: 'Farine de la région, levain de la maison, et une nuit entière pour lever.', en: 'Local flour, our own sourdough starter, and a full night to rise.' },
    bouton: { fr: 'Voir les horaires', en: 'See opening hours' }, cacher: { fr: 'Ranger les horaires', en: 'Hide opening hours' },
    pains: { fr: [['La miche', 'Deux jours sans durcir'], ['La baguette', 'À manger tout de suite'], ['La brioche', 'Le dimanche seulement']], en: [['The big loaf', 'Good for two days'], ['The baguette', 'Eat it right away'], ['The brioche', 'Sundays only']] } as L<string[][]>,
    horaires: { fr: ['Du mardi au samedi, 7 h à 19 h', 'Le dimanche, 7 h à 13 h', 'Fermé le lundi'], en: ['Tuesday to Saturday, 7am to 7pm', 'Sunday, 7am to 1pm', 'Closed on Monday'] } as L<string[]>,
  },
}

export const metiers = {
  restaurant: {
    nom: { fr: 'un restaurant', en: 'a restaurant' }, exemple: { fr: 'Chez Odile', en: 'Odile’s' },
    accroche: { fr: 'On cuisine ce que le marché avait ce matin.', en: 'We cook what the market had this morning.' },
    phrase: { fr: 'Douze tables, une ardoise courte et du pain pétri ici. Quand il n’y a plus de lieu jaune, on l’efface.', en: 'Twelve tables, a short menu and bread kneaded here. When the pollock runs out, we wipe it off the board.' },
    titre: { fr: 'À l’ardoise aujourd’hui', en: 'On the board today' },
    items: { fr: [['Poireaux, œuf mollet', 'Noisettes grillées, vinaigre doux'], ['Lieu jaune, beurre d’algues', 'Pommes de terre écrasées'], ['Riz au lait', 'Caramel au sel']], en: [['Leeks, soft-boiled egg', 'Toasted hazelnuts, mild vinegar'], ['Pollock, seaweed butter', 'Crushed potatoes'], ['Rice pudding', 'Salted caramel']] },
    action: { fr: 'Réserver une table', en: 'Book a table' }, suite: { fr: 'Dans votre site, votre client choisirait ici son jour et sa table.', en: 'On your site, this is where a guest would pick a day and a table.' },
    infos: { fr: ['Du mardi au samedi', 'Midi et soir', '3, rue de l’Exemple'], en: ['Tuesday to Saturday', 'Lunch and dinner', '3 Example Street'] },
  },
  artisan: {
    nom: { fr: 'un atelier d’artisan', en: 'a craft workshop' }, exemple: { fr: 'Atelier Tenon', en: 'Tenon Workshop' },
    accroche: { fr: 'Une bonne chaise se répare.', en: 'A good chair can be mended.' },
    phrase: { fr: 'Menuisier, je fabrique et je remets d’aplomb des meubles en bois massif. Vous m’envoyez une photo, je vous dis ce qui est possible.', en: 'I’m a joiner. I make solid wood furniture and put old pieces back on their feet. Send me a photo and I’ll tell you what can be done.' },
    titre: { fr: 'Ce que je fais', en: 'What I do' },
    items: { fr: [['Réparer', 'Chaises, tables, commodes'], ['Fabriquer', 'Bibliothèques, bancs, lits'], ['Poser', 'Escaliers, portes, parquets']], en: [['Mending', 'Chairs, tables, chests'], ['Making', 'Bookcases, benches, beds'], ['Fitting', 'Stairs, doors, floors']] },
    action: { fr: 'Envoyer une photo', en: 'Send a photo' }, suite: { fr: 'Dans votre site, la photo du meuble arriverait ici, avec le numéro du client.', en: 'On your site, the photo would land here, with the client’s number.' },
    infos: { fr: ['Sur rendez-vous', 'Atelier ouvert le vendredi', 'Zone de l’Exemple, porte 4'], en: ['By appointment', 'Workshop open on Fridays', 'Example Yard, unit 4'] },
  },
  photographe: {
    nom: { fr: 'un studio de photo', en: 'a photo studio' }, exemple: { fr: 'Inès Vallon', en: 'Ines Vallon' },
    accroche: { fr: 'La lumière décide, moi j’attends.', en: 'The light decides. I wait.' },
    phrase: { fr: 'Paysages, portraits et quelques mariages par an. Je travaille avec un seul objectif et beaucoup de patience.', en: 'Landscapes, portraits and a few weddings a year. One lens, and plenty of patience.' },
    titre: { fr: 'Trois séries', en: 'Three series' },
    items: { fr: [['Dunes', 'Janvier, six heures du matin'], ['Mains', 'Portraits sans visage'], ['Dimanches', 'Mariages en petit comité']], en: [['Dunes', 'January, six in the morning'], ['Hands', 'Portraits without faces'], ['Sundays', 'Small weddings']] },
    action: { fr: 'Voir les dates libres', en: 'See free dates' }, suite: { fr: 'Dans votre site, vos dates libres s’afficheraient ici.', en: 'On your site, your free dates would show here.' },
    infos: { fr: ['Studio sur rendez-vous', 'Déplacements en France', 'Quai de l’Exemple'], en: ['Studio by appointment', 'Travels across the country', 'Example Wharf'] },
  },
  cabinet: {
    nom: { fr: 'un cabinet', en: 'a law practice' }, exemple: { fr: 'Moreau Avocats', en: 'Moreau Law' },
    accroche: { fr: 'On vous explique avant de vous défendre.', en: 'We explain first. Then we defend you.' },
    phrase: { fr: 'Un premier rendez-vous pour comprendre où vous en êtes, avec des mots clairs et une réponse écrite.', en: 'A first meeting to work out where you stand, in plain words, with a written answer.' },
    titre: { fr: 'Nous intervenons pour', en: 'We can help with' },
    items: { fr: [['Le travail', 'Contrat, licenciement, accord'], ['La famille', 'Séparation, garde, héritage'], ['Le logement', 'Bail, travaux, voisinage']], en: [['Work', 'Contracts, dismissal, settlement'], ['Family', 'Separation, custody, inheritance'], ['Housing', 'Leases, building work, neighbours']] },
    action: { fr: 'Prendre rendez-vous', en: 'Book a meeting' }, suite: { fr: 'Dans votre site, votre client verrait ici les créneaux libres de votre agenda.', en: 'On your site, clients would see the free slots in your diary here.' },
    infos: { fr: ['Du lundi au vendredi', '9 h à 18 h', '12, place de l’Exemple'], en: ['Monday to Friday', '9am to 6pm', '12 Example Square'] },
  },
  boutique: {
    nom: { fr: 'une boutique', en: 'a shop' }, exemple: { fr: 'Terre & Four', en: 'Clay & Kiln' },
    accroche: { fr: 'Des bols qui passent dix ans dans l’évier.', en: 'Bowls that survive ten years in the sink.' },
    phrase: { fr: 'Du grès tourné à la main, en petites fournées. Ce qui est en ligne est en rayon, prêt à partir.', en: 'Hand-thrown stoneware, fired in small batches. What you see online is on the shelf, ready to go.' },
    titre: { fr: 'Sortis du four', en: 'Fresh from the kiln' },
    items: { fr: [['Vase Dune', 'Trente centimètres, émail sable'], ['Bol du matin', 'Tient bien dans la main'], ['Pichet droit', 'Un litre, ne goutte pas']], en: [['Dune vase', 'Thirty centimetres, sand glaze'], ['Morning bowl', 'Sits well in the hand'], ['Straight jug', 'One litre, no drips']] },
    action: { fr: 'Ajouter au panier', en: 'Add to basket' }, suite: { fr: 'Dans votre site, le vase serait déjà dans le panier de votre client.', en: 'On your site, the vase would already be in your customer’s basket.' },
    infos: { fr: ['Boutique ouverte le samedi', 'Envoi sous emballage recyclé', '8, passage de l’Exemple'], en: ['Shop open on Saturdays', 'Sent in recycled packaging', '8 Example Passage'] },
  },
  association: {
    nom: { fr: 'une association', en: 'a community group' }, exemple: { fr: 'Le Carré vert', en: 'The Green Patch' },
    accroche: { fr: 'Un jardin pour toute la rue.', en: 'One garden for the whole street.' },
    phrase: { fr: 'On plante, on arrose, on partage la récolte. Pas besoin de s’y connaître, il y a toujours quelqu’un pour montrer.', en: 'We plant, we water, we share the harvest. No need to know how, someone will always show you.' },
    titre: { fr: 'Cette semaine', en: 'This week' },
    items: { fr: [['Mercredi', 'L’atelier des enfants'], ['Samedi', 'On plante les courges'], ['Dimanche', 'Grande tablée, apportez un plat']], en: [['Wednesday', 'Children’s workshop'], ['Saturday', 'Planting the squash'], ['Sunday', 'Long table lunch, bring a dish']] },
    action: { fr: 'Venir samedi', en: 'Come on Saturday' }, suite: { fr: 'Dans votre site, la personne laisserait ici son prénom, et vous sauriez combien vous serez.', en: 'On your site, people would leave a first name here, and you’d know how many to expect.' },
    infos: { fr: ['Ouvert tous les après-midi', 'Outils prêtés sur place', 'Derrière l’école de l’Exemple'], en: ['Open every afternoon', 'Tools to borrow', 'Behind Example School'] },
  },
  musicien: {
    nom: { fr: 'un projet de musique', en: 'a music project' }, exemple: { fr: 'Basile Nord', en: 'Basil North' },
    accroche: { fr: 'Un violoncelle, une pièce vide, aucune retouche.', en: 'One cello, one empty room, no edits.' },
    phrase: { fr: 'Le disque a été enregistré en une nuit dans une ancienne piscine. On entend les pas, et c’est très bien.', en: 'The record was made in one night in a disused swimming pool. You can hear footsteps, and that’s fine.' },
    titre: { fr: 'Prochains concerts', en: 'Coming up' },
    items: { fr: [['La piscine', 'Vendredi, au fond du grand bain'], ['La chapelle', 'Samedi, assis par terre'], ['La librairie', 'Dimanche, entre deux rayons']], en: [['The pool', 'Friday, in the deep end'], ['The chapel', 'Saturday, sit on the floor'], ['The bookshop', 'Sunday, between two shelves']] },
    action: { fr: 'Écouter le disque', en: 'Play the record' }, suite: { fr: 'Dans votre site, le premier morceau commencerait ici.', en: 'On your site, the first track would start here.' },
    infos: { fr: ['Disque et concerts', 'Pour jouer chez vous, écrivez', 'Studio de l’Exemple'], en: ['Records and concerts', 'Write to book a house show', 'Example Studios'] },
  },
  hotel: {
    nom: { fr: 'un hôtel', en: 'a hotel' }, exemple: { fr: 'Hôtel du Phare', en: 'The Lighthouse' },
    accroche: { fr: 'Toutes les chambres regardent la mer.', en: 'Every room looks at the sea.' },
    phrase: { fr: 'Neuf chambres, un escalier qui craque et le petit déjeuner servi jusqu’à onze heures.', en: 'Nine rooms, one creaky staircase and breakfast served until eleven.' },
    titre: { fr: 'Les chambres', en: 'The rooms' },
    items: { fr: [['La vigie', 'Tout en haut, deux fenêtres'], ['Le jardin', 'De plain-pied, au calme'], ['La cabine', 'Petite, et la moins chère']], en: [['The lookout', 'Top floor, two windows'], ['The garden', 'Ground floor, quiet'], ['The cabin', 'Small, and the cheapest']] },
    action: { fr: 'Voir les chambres libres', en: 'See free rooms' }, suite: { fr: 'Dans votre site, votre client choisirait ici ses deux dates.', en: 'On your site, guests would pick their two dates here.' },
    infos: { fr: ['Ouvert d’avril à octobre', 'Arrivée à partir de 15 h', 'Pointe de l’Exemple'], en: ['Open April to October', 'Check in from 3pm', 'Example Point'] },
  },
} satisfies Record<string, { nom: L; exemple: L; accroche: L; phrase: L; titre: L; items: L<string[][]>; action: L; suite: L; infos: L<string[]> }>
export type Metier = keyof typeof metiers

export type Style = Exclude<Direction, 'surmesure'>
/** `couleur` : dominante de départ. `effet` : ce que le visiteur ressent, en une phrase. */
export const styles: Record<Style, { couleur: string; effet: L }> = {
  minimaliste: { couleur: '#e4572e', effet: { fr: 'Beaucoup de blanc, peu de mots. On regarde une chose à la fois.', en: 'Lots of white, few words. You look at one thing at a time.' } },
  corporate: { couleur: '#12507a', effet: { fr: 'Tout est à sa place et facile à trouver. On vous fait confiance vite.', en: 'Everything in its place and easy to find. People trust you quickly.' } },
  editorial: { couleur: '#c8261c', effet: { fr: 'Une une de journal. Pour ceux qui ont des choses à raconter.', en: 'A newspaper front page. For people with something to tell.' } },
  organique: { couleur: '#6b8e3d', effet: { fr: 'Des formes rondes qui respirent. L’ambiance d’un jardin.', en: 'Round shapes that breathe. It feels like a garden.' } },
  creatif: { couleur: '#ffb800', effet: { fr: 'Ça parle fort, ça penche, ça fond. On s’en souvient.', en: 'It’s loud, it leans, it melts. People remember it.' } },
  luxe: { couleur: '#8c2f45', effet: { fr: 'La lumière passe lentement sur une seule image. Rien ne presse.', en: 'Light moves slowly across a single image. No hurry.' } },
  futuriste: { couleur: '#2f45ff', effet: { fr: 'Des lettres faites de points et des traits qui se tracent.', en: 'Letters made of dots, and lines that draw themselves.' } },
  immersif: { couleur: '#c65a35', effet: { fr: 'On entre dans l’image. Elle bouge avec vous.', en: 'You step into the picture. It moves with you.' } },
}

export const couleurs: { hex: string; nom: L }[] = [
  { hex: '#d9412b', nom: { fr: 'Tomate', en: 'Tomato' } }, { hex: '#f2b134', nom: { fr: 'Moutarde', en: 'Mustard' } }, { hex: '#2e7d5b', nom: { fr: 'Sapin', en: 'Pine' } },
  { hex: '#1f6f9f', nom: { fr: 'Marine', en: 'Navy' } }, { hex: '#8a3b63', nom: { fr: 'Prune', en: 'Plum' } }, { hex: '#4a5a60', nom: { fr: 'Ardoise', en: 'Slate' } },
]

export const constructeur = {
  titre: { fr: 'Essayez avec votre nom.', en: 'Try it with your name.' },
  phrase: { fr: ['Mon activité s’appelle', 'et c’est'], en: ['My business is called', 'and it’s'] } as L<string[]>,
  nom: { fr: 'Nom de votre activité', en: 'Name of your business' }, metier: { fr: 'Votre métier', en: 'What you do' },
  vide: { fr: 'Pas encore de nom ? L’essai utilise un nom d’exemple.', en: 'No name yet? We’re using an example.' },
  long: { fr: 'Vingt-huit caractères au plus pour cet essai. Votre vrai site n’aura pas cette limite.', en: 'Twenty-eight characters at most for this trial. Your real site won’t have that limit.' },
  garde: { fr: 'Les textes et les dessins sont des exemples. Rien n’est envoyé.', en: 'Text and drawings are examples. Nothing is sent.' },
  choisir: { fr: 'Choisissez un style', en: 'Choose a style' }, reglages: { fr: 'Réglages', en: 'Settings' },
  couleur: { fr: 'Couleur dominante', en: 'Main colour' }, origine: { fr: 'Celle du style', en: 'The style’s own' }, votre: { fr: 'La vôtre', en: 'Your own' },
  lettres: { fr: 'Lettres des titres', en: 'Heading letters' }, lettresOrigine: { fr: 'Celles du style', en: 'The style’s own' },
  lettresNoms: { minimaliste: { fr: 'Nettes', en: 'Clean' }, corporate: { fr: 'Solides', en: 'Sturdy' }, editorial: { fr: 'Hautes', en: 'Tall' }, organique: { fr: 'Rondes', en: 'Round' }, creatif: { fr: 'Fondues', en: 'Melting' }, luxe: { fr: 'Fines', en: 'Fine' }, futuriste: { fr: 'En points', en: 'Dotted' }, immersif: { fr: 'Larges', en: 'Wide' } } as Record<Style, L>,
  densite: { fr: 'Espace', en: 'Spacing' }, aere: { fr: 'Aéré', en: 'Airy' }, serre: { fr: 'Serré', en: 'Tight' },
  anim: { fr: 'Animation', en: 'Motion' }, anims: { fr: ['Aucune', 'Discrète', 'Franche'], en: ['None', 'Subtle', 'Bold'] } as L<string[]>,
  format: { fr: 'Écran', en: 'Screen' }, formats: { fr: ['Ordinateur', 'Téléphone'], en: ['Computer', 'Phone'] } as L<string[]>,
  comparer: { fr: 'Comparer deux styles', en: 'Compare two styles' }, finir: { fr: 'Arrêter la comparaison', en: 'Stop comparing' },
  gauche: { fr: 'À gauche', en: 'Left' }, droite: { fr: 'À droite', en: 'Right' },
  aide: { fr: 'Choisissez un côté, puis un style.', en: 'Pick a side, then a style.' },
  couture: { fr: 'Couture entre les deux styles', en: 'Seam between the two styles' }, glisser: { fr: 'Glisser', en: 'Drag' },
  apercu: { fr: 'Aperçu du site', en: 'Site preview' }, annonce: { fr: 'Le site est maintenant en style', en: 'The site is now in this style:' },
  menu: { fr: ['Découvrir', 'Nous trouver'], en: ['Discover', 'Find us'] } as L<string[]>,
  partir: { fr: 'Partir de ce style', en: 'Start from this style' }, fermer: { fr: 'Revenir au site', en: 'Back to the site' },
  prix: { fr: 'Un site de trois pages dans ce style', en: 'A three-page site in this style' },
  sansjs: { fr: 'L’essai a besoin de JavaScript. Voici les huit styles que nous proposons.', en: 'The trial needs JavaScript. Here are the eight styles we offer.' },
} 

/** `calcul` : ce qu'on demande au moteur de prix. `mois` : le prix affiché est mensuel. */
export type Service = { id: string; nom: L; phrase: L; calcul: { projets: TypeProjet[]; pages?: number; fonctions?: IdFonction[]; direction?: Direction }; mois?: boolean }
export const services = {
  titre: { fr: 'Ce qui sort de l’atelier.', en: 'What leaves the workshop.' },
  texte: { fr: 'Ouvrez une ligne : chaque exemple marche.', en: 'Open a line: every example works.' },
  des: { fr: 'à partir de', en: 'from' }, parMois: { fr: 'par mois', en: 'a month' },
  liste: [
    { id: 'portfolio', nom: { fr: 'Portfolio', en: 'Portfolio' }, phrase: { fr: 'Vous montrez votre travail, on le regarde en grand. Pour chercher un emploi, une école, un client ou une galerie.', en: 'You show your work, people see it large. For finding a job, a school, a client or a gallery.' }, calcul: { projets: ['portfolio'] } },
    { id: 'vitrine', nom: { fr: 'Site vitrine', en: 'Business site' }, phrase: { fr: 'On vous trouve, on comprend ce que vous faites et on sait quand passer. Le prix est celui d’un site de quatre pages.', en: 'People find you, understand what you do and know when to come by. The price is for a four-page site.' }, calcul: { projets: ['site'], pages: 4 } },
    { id: 'unique', nom: { fr: 'Page unique', en: 'Landing page' }, phrase: { fr: 'Une seule page, une seule chose à faire : s’inscrire, réserver, télécharger. Utile pour un lancement ou un événement.', en: 'One page, one thing to do: sign up, book, download. Useful for a launch or an event.' }, calcul: { projets: ['site'], pages: 1 } },
    { id: 'boutique', nom: { fr: 'Boutique en ligne', en: 'Online shop' }, phrase: { fr: 'Le catalogue, le panier et le paiement. Vous voyez ce qui part et ce qui reste en stock.', en: 'Catalogue, basket and payment. You can see what’s selling and what’s left in stock.' }, calcul: { projets: ['boutique'] } },
    { id: 'reservation', nom: { fr: 'Réservation', en: 'Booking' }, phrase: { fr: 'Vos clients choisissent un créneau à minuit s’ils veulent. Votre agenda suit et le téléphone sonne moins.', en: 'Clients can pick a slot at midnight if they like. Your diary keeps up and the phone rings less.' }, calcul: { projets: ['site'], fonctions: ['reservation'] } },
    { id: 'application', nom: { fr: 'Application web', en: 'Web application' }, phrase: { fr: 'Un outil fait pour votre métier, qui s’ouvre dans le navigateur. Ici, un carreleur prépare sa commande.', en: 'A tool made for your trade that opens in the browser. Here, a tiler works out an order.' }, calcul: { projets: ['application'] } },
    { id: 'tableau', nom: { fr: 'Tableau de bord', en: 'Dashboard' }, phrase: { fr: 'Vos chiffres rangés dans l’ordre qui vous aide à décider. Le prix comprend un site d’une page qui l’accueille.', en: 'Your figures in the order that helps you decide. The price includes a one-page site to host it.' }, calcul: { projets: ['site'], fonctions: ['tableau'] } },
    { id: 'troisd', nom: { fr: 'Expérience 3D', en: '3D experience' }, phrase: { fr: 'Un objet qu’on fait tourner, un lieu qu’on visite. Pour montrer ce qu’une photo n’arrive pas à dire.', en: 'An object to turn, a place to walk through. For showing what a photo can’t.' }, calcul: { projets: ['experience'] } },
    { id: 'refonte', nom: { fr: 'Refonte', en: 'Redesign' }, phrase: { fr: 'On garde vos textes, vos adresses et ce que vos habitués connaissent. Le reste est refait. Le prix est celui d’un site de quatre pages.', en: 'We keep your words, your addresses and what regulars know. The rest is rebuilt. The price is for a four-page site.' }, calcul: { projets: ['site'], pages: 4 } },
    { id: 'maintenance', nom: { fr: 'Maintenance', en: 'Maintenance' }, phrase: { fr: 'Un site vit sur Internet, où tout change. On fait les mises à jour, les sauvegardes et les petites retouches.', en: 'A site lives on the internet, where things keep changing. We handle updates, backups and small edits.' }, calcul: { projets: [], fonctions: ['maintenance'] }, mois: true },
  ] as Service[],
}

export const demos = {
  exemple: { fr: 'Données d’exemple', en: 'Example data' },
  portfolio: { fr: ['Dunes', 'La table', 'L’escalier', 'Les vases'], en: ['Dunes', 'The table', 'The staircase', 'The vases'] } as L<string[]>,
  voir: { fr: 'Agrandir', en: 'Enlarge' },
  heure: { fr: 'Quelle heure est-il ?', en: 'What time is it?' }, ouvert: { fr: 'Ouvert. On ferme à 19 h.', en: 'Open. We close at 7pm.' }, bientot: { fr: 'Ça ferme dans moins d’une heure.', en: 'Closing in less than an hour.' }, ferme: { fr: 'Fermé. On ouvre à 9 h.', en: 'Closed. We open at 9am.' },
  email: { fr: 'Votre e-mail', en: 'Your email' }, inscrire: { fr: 'Me prévenir', en: 'Let me know' }, accrocheUnique: { fr: 'La fête du quai, samedi, dès que la nuit tombe.', en: 'The quayside party, Saturday, from nightfall.' },
  emailVide: { fr: 'Il manque votre e-mail.', en: 'Your email is missing.' }, emailFaux: { fr: 'Il manque quelque chose dans cette adresse : elle s’écrit nom@domaine.fr.', en: 'Something is missing in that address: it should look like name@domain.com.' },
  emailBon: { fr: 'C’est noté pour l’exemple. Votre adresse n’a pas quitté cette page.', en: 'Noted, for the example. Your address never left this page.' }, recommencer: { fr: 'Recommencer', en: 'Start again' },
  objets: { fr: ['Vase Dune', 'Bol du matin', 'Pichet droit'], en: ['Dune vase', 'Morning bowl', 'Straight jug'] } as L<string[]>,
  ajouter: { fr: 'Ajouter', en: 'Add' }, retirer: { fr: 'Retirer', en: 'Remove' }, panierVide: { fr: 'Votre panier est vide. Prenez un bol.', en: 'Your basket is empty. Take a bowl.' }, panier: { fr: 'Panier', en: 'Basket' }, total: { fr: 'Total d’exemple', en: 'Example total' }, epuise: { fr: 'Plus en stock', en: 'Out of stock' },
  jours: { fr: ['Mardi', 'Mercredi', 'Jeudi'], en: ['Tuesday', 'Wednesday', 'Thursday'] } as L<string[]>, pris: { fr: 'déjà pris', en: 'taken' }, choisir: { fr: 'Choisissez un créneau libre.', en: 'Pick a free slot.' }, retenu: { fr: 'C’est retenu pour l’exemple :', en: 'Held, for the example:' }, annuler: { fr: 'Annuler', en: 'Cancel' }, a: { fr: 'à', en: 'at' },
  longueur: { fr: 'Longueur', en: 'Length' }, largeur: { fr: 'Largeur', en: 'Width' }, carreaux: { fr: 'carreaux de 30 cm à commander, chutes comprises', en: '30 cm tiles to order, offcuts included' }, metre: { fr: 'm', en: 'm' },
  colonnes: { fr: ['Produit', 'Vendus', 'En stock'], en: ['Product', 'Sold', 'In stock'] } as L<string[]>, trier: { fr: 'Trier par', en: 'Sort by' },
  tourner: { fr: 'Faites tourner la tour', en: 'Turn the tower' }, glisser: { fr: 'Tourner', en: 'Turn' }, tour3d: { fr: 'Tour en trois dimensions, angle', en: 'Three-dimensional tower, angle' },
  avant: { fr: 'Avant', en: 'Before' }, apres: { fr: 'Après', en: 'After' }, refonte: { fr: 'Passer de l’ancien site au nouveau', en: 'Move from the old site to the new one' },
  ancien: { fr: ['Bienvenue sur notre site !!', 'Cliquez ici pour entrer', 'Site optimisé pour un écran de 800 par 600'], en: ['Welcome to our website!!', 'Click here to enter', 'Best viewed on an 800 by 600 screen'] } as L<string[]>,
  mois: { fr: 'Mois écoulés depuis la mise en ligne', en: 'Months since launch' }, avec: { fr: 'Avec la maintenance', en: 'With maintenance' },
  etats: { fr: ['Mises à jour en attente', 'Dernière sauvegarde', 'Corrections à faire'], en: ['Updates waiting', 'Last backup', 'Edits to make'] } as L<string[]>,
  jour: { fr: 'cette nuit', en: 'last night' }, ilya: { fr: ['il y a', 'mois'], en: ['', 'months ago'] } as L<string[]>, zero: { fr: 'aucune', en: 'none' }, lancement: { fr: 'le jour du lancement', en: 'launch day' },
}

export const deroulement = {
  titre: { fr: 'Qui fait quoi,\net quand.', en: 'Who does what,\nand when.' },
  vous: { fr: 'Vous', en: 'You' }, nous: { fr: 'Nous', en: 'Us' },
  duree: { fr: 'Pour un site de quatre pages, comptez', en: 'For a four-page site, allow' }, dureeFin: { fr: 'entre votre accord et la mise en ligne. La date exacte est écrite dans le devis.', en: 'between your go-ahead and launch. The exact date is written in the quote.' },
  etapes: [
    { quand: { fr: 'Avant tout', en: 'First of all' }, vous: { fr: 'Vous racontez votre projet, même en vrac.', en: 'You tell us about your project, even if it’s a jumble.' }, nous: { fr: 'On pose des questions et on vous dit franchement si un site est la bonne réponse.', en: 'We ask questions and tell you honestly whether a website is the right answer.' } },
    { quand: { fr: 'Avant de commencer', en: 'Before we start' }, vous: { fr: 'Vous lisez le devis à tête reposée, et vous signez, ou pas.', en: 'You read the quote in your own time, then sign it, or don’t.' }, nous: { fr: 'On y écrit le prix, la date, ce qui est compris ou non, et le niveau d’accessibilité visé.', en: 'We write down the price, the date, what’s included or not, and the level of accessibility to aim for.' } },
    { quand: { fr: 'Au début', en: 'At the start' }, vous: { fr: 'Vous envoyez vos textes et vos images, comme ils sont.', en: 'You send your words and pictures, as they are.' }, nous: { fr: 'On dessine la première page et on vous la montre.', en: 'We design the first page and show it to you.' } },
    { quand: { fr: 'Au milieu', en: 'Halfway' }, vous: { fr: 'Vous dites ce qui va et ce qui ne va pas.', en: 'You say what works and what doesn’t.' }, nous: { fr: 'On corrige, puis on construit le reste sur cette base.', en: 'We fix it, then build the rest from there.' } },
    { quand: { fr: 'À la fin', en: 'At the end' }, vous: { fr: 'Vous essayez tout, et vous le faites essayer à quelqu’un d’autre.', en: 'You try everything, and get someone else to try it too.' }, nous: { fr: 'On vérifie l’accessibilité (clavier, contrastes) et la sécurité (formulaires, accès), puis on ouvre le site au public.', en: 'We check accessibility (keyboard, contrast) and security (forms, logins), then open the site to the public.' } },
    { quand: { fr: 'Ensuite', en: 'Afterwards' }, vous: { fr: 'Vous vous servez du site. S’il vous manque quelque chose, vous écrivez.', en: 'You use the site. If something’s missing, you write to us.' }, nous: { fr: 'Si vous avez pris l’option, on vous montre comment le modifier. Si vous avez pris la maintenance, on s’en occupe.', en: 'If you took that option, we show you how to edit it. If you took maintenance, we look after it.' } },
  ] as { quand: L; vous: L; nous: L }[],
}

export const propriete = {
  titre: { fr: 'Ce qui est à vous à la fin.', en: 'What’s yours at the end.' },
  texte: { fr: 'Le site en ligne et la liste de ses accès. Pour le reste, quatre lignes à lire dans le devis, avant de signer.', en: 'The site online, and the list of its logins. For the rest, four lines to read in the quote, before you sign.' },
  pierres: [
    { nom: { fr: 'Vos textes', en: 'Your words' }, note: { fr: 'Ceux que vous envoyez restent à vous. Pour ceux que nous écrivons, le devis le dit.', en: 'The ones you send stay yours. For the ones we write, the quote says so.' } },
    { nom: { fr: 'Vos images', en: 'Your pictures' }, note: { fr: 'Même règle. Et si une image a été achetée pour vous, le devis dit où vous pouvez vous en servir.', en: 'Same rule. And if a picture was bought for you, the quote says where you may use it.' } },
    { nom: { fr: 'Votre adresse', en: 'Your address' }, note: { fr: 'Le nom de domaine. Demandez qu’il soit réservé à votre nom : c’est lui qui permet de déménager.', en: 'The domain name. Ask for it to be registered in your name: it’s what lets you move house.' } },
    { nom: { fr: 'Votre code', en: 'Your code' }, note: { fr: 'Le devis dit si les fichiers vous sont remis, et ce que vous pouvez en faire. C’est ce qui permet à quelqu’un d’autre de reprendre.', en: 'The quote says whether you receive the files, and what you may do with them. It’s what lets somebody else take over.' } },
  ] as { nom: L; note: L }[],
  essai: { fr: 'Et dessus, votre site.', en: 'And on top, your site.' },
  reprendre: { fr: 'Changer de style', en: 'Change the style' },
}
