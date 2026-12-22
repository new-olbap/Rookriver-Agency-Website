import type { L } from '../lib/i18n.ts'
import type { Choix } from '../lib/prix.ts'

/** Tout ce que dit la page « Particuliers ». Les aperçus sont des exemples : aucune personne, aucune commande réelle. */
export const ids = ['travail', 'emploi', 'evenement', 'activite', 'vente', 'temps', 'idee'] as const
export type IdProjet = (typeof ids)[number]

/** Une variante du projet. `mots` : débuts de mots, sans accent, qui la font retrouver dans une phrase libre. */
export type Cas = { id: string; nom: L; texte: L; choix: Partial<Choix>; mots: string }
export type Projet = {
  reponse: L; alt: L; titre: L; fabrique: L; objet: L
  /** au-dessus de la liste des variantes */ precise: L
  cas: Cas[]; essai: L; fonctions: L<string[]>; preparer: L<string[]>; mots: string
}

export const projets: Record<IdProjet, Projet> = {
  travail: {
    reponse: { fr: 'Présenter mon travail', en: 'Show my work' },
    alt: { fr: 'Une tour d’échecs faite de tirages photo et de diapositives empilés', en: 'A chess rook built from stacked photo prints and slides' },
    titre: { fr: 'Votre travail,\nsorti du disque dur.', en: 'Your work,\noff the hard drive.' },
    objet: { fr: 'Un portfolio', en: 'A portfolio' },
    fabrique: { fr: 'Vos images en grand, une page pour dire qui vous êtes, un moyen simple de vous écrire. On choisit ensemble ce qu’on montre, et surtout ce qu’on laisse de côté.', en: 'Your pictures at a proper size, a page about you, an easy way to write to you. We choose together what goes in and, above all, what stays out.' },
    precise: { fr: 'Vous montrez plutôt…', en: 'Mostly, you want to show…' },
    cas: [
      { id: 'photo', nom: { fr: 'des photos', en: 'photographs' }, texte: { fr: 'Des séries qu’on feuillette, des images qui s’ouvrent vite même sur un téléphone.', en: 'Series people can leaf through, pictures that open fast even on a phone.' }, choix: { projets: ['portfolio'], pages: 3 }, mots: 'photo shoot tirage portrait' },
      { id: 'oeuvres', nom: { fr: 'des œuvres', en: 'artwork' }, texte: { fr: 'Chaque pièce a sa page : dimensions, matière, année, et si elle est encore disponible.', en: 'Each piece gets its own page: size, material, year, and whether it is still available.' }, choix: { projets: ['portfolio'], pages: 4, direction: 'creatif' }, mots: 'artist peint paint sculpt dessin draw illustrat oeuvre artwork expo exhibit ceram tatou tattoo' },
      { id: 'createur', nom: { fr: 'des vidéos, une chaîne', en: 'videos, a channel' }, texte: { fr: 'Vos vidéos, vos partenariats et votre adresse au même endroit, sans dépendre d’un réseau.', en: 'Your videos, your partnerships and your contact details in one place, whatever the platforms do.' }, choix: { projets: ['portfolio'], pages: 2, direction: 'creatif', fonctions: ['animations'] }, mots: 'video chaine channel youtube tiktok instagram influenc createur creatrice creator podcast musique music film' },
      { id: 'etudiant', nom: { fr: 'un projet étudiant', en: 'a student project' }, texte: { fr: 'Une page : le sujet, ce que vous avez fait, ce que vous avez appris. De quoi répondre à un jury en un lien.', en: 'One page: the brief, what you did, what you learned. One link to send the examiners.' }, choix: { projets: ['portfolio'], pages: 1 }, mots: 'etudiant student ecole school memoire dissertation diplome degree universit fac jury soutenance stage internship' },
      { id: 'blog', nom: { fr: 'des articles', en: 'writing' }, texte: { fr: 'Un blog que vous alimentez vous-même, sans nous appeler à chaque virgule.', en: 'A blog you update yourself, without ringing us about every comma.' }, choix: { projets: ['site'], pages: 2, fonctions: ['cms'] }, mots: 'blog article ecri writ recette recipe journal voyage travel' },
    ],
    essai: { fr: 'Ouvrez la boîte, puis prenez un tirage.', en: 'Open the box, then pick up a print.' },
    fonctions: { fr: ['Des images nettes et légères, préparées pour chaque écran', 'Une légende par image, lue aussi à voix haute par les lecteurs d’écran', 'Un formulaire pour vous écrire, sans afficher votre adresse', 'Une adresse à votre nom, à mettre sur une carte'], en: ['Sharp, light pictures, prepared for every screen', 'A caption for each picture, also spoken by screen readers', 'A form to write to you, without publishing your email', 'A web address in your name, to put on a card'] },
    preparer: { fr: ['Dix à vingt images, les meilleures seulement', 'Trois lignes sur vous', 'Un titre par image ou par série', 'Deux sites que vous aimez bien'], en: ['Ten to twenty pictures, only the best', 'Three lines about you', 'A title for each picture or series', 'Two websites you like'] },
    mots: 'portfolio book montrer presenter show travaux work travail',
  },
  emploi: {
    reponse: { fr: 'Chercher un emploi', en: 'Look for a job' },
    alt: { fr: 'Une tour d’échecs faite d’enveloppes et d’un CV plié en accordéon', en: 'A chess rook built from envelopes and a CV folded like an accordion' },
    titre: { fr: 'Un CV qu’on a\nenvie de déplier.', en: 'A CV people\nwant to unfold.' },
    objet: { fr: 'Un CV en ligne', en: 'An online CV' },
    fabrique: { fr: 'Une page à votre nom, qui dit l’essentiel en haut et le détail à qui le demande. Elle se lit sur un téléphone, elle s’imprime sur une feuille, et vous l’envoyez avec un seul lien.', en: 'A page in your name, with the essentials at the top and the detail for anyone who asks. It reads well on a phone, prints on one sheet, and you send it as a single link.' },
    precise: { fr: 'Votre situation', en: 'Where you are' },
    cas: [
      { id: 'cv', nom: { fr: 'un CV clair suffit', en: 'a clear CV will do' }, texte: { fr: 'Une seule page, bien rangée, qu’un recruteur peut imprimer.', en: 'A single tidy page that a recruiter can print.' }, choix: { projets: ['portfolio'], pages: 1 }, mots: 'cv resume curriculum recrut recruit candidat' },
      { id: 'preuves', nom: { fr: 'j’ai des choses à montrer', en: 'I have things to show' }, texte: { fr: 'Le CV, plus une page par réalisation : ce qu’on vous demandait, ce que vous avez fait.', en: 'The CV, plus a page for each piece of work: what was asked, what you did.' }, choix: { projets: ['portfolio'], pages: 4 }, mots: 'realisation preuve experience' },
      { id: 'metier', nom: { fr: 'je change de métier', en: 'I am changing careers' }, texte: { fr: 'Une page pour l’ancien métier, une pour le nouveau, et le fil entre les deux raconté simplement.', en: 'One page for the old job, one for the new, and the thread between them told plainly.' }, choix: { projets: ['portfolio'], pages: 2 }, mots: 'reconver changer changing career formation retrain' },
    ],
    essai: { fr: 'Mettez votre nom, dépliez la feuille, choisissez une annonce.', en: 'Add your name, unfold the sheet, pick a job advert.' },
    fonctions: { fr: ['Une impression propre, sur une seule feuille', 'Le détail d’une expérience s’ouvre quand on clique dessus', 'Une version par annonce, sans refaire tout le CV', 'Hors des moteurs de recherche, si vous préférez rester discret'], en: ['Prints cleanly, on a single sheet', 'Details of a job open when someone clicks', 'One version per advert, without rewriting the whole CV', 'Hidden from search engines, if you would rather be discreet'] },
    preparer: { fr: ['Votre CV actuel, même vieux', 'Une ou deux annonces qui vous plaisent', 'Une chose dont vous êtes fier, racontée en cinq lignes', 'Une photo, seulement si vous en voulez une'], en: ['Your current CV, however old', 'One or two adverts you like', 'Something you are proud of, told in five lines', 'A photo, only if you want one'] },
    mots: 'emploi job travailler embauche hire poste entretien interview chomage unemploy',
  },
  evenement: {
    reponse: { fr: 'Préparer un événement', en: 'Plan an event' },
    alt: { fr: 'Une tour d’échecs en pièce montée, avec des bougies pour créneaux', en: 'A chess rook made of tiered cake, with candles as battlements' },
    titre: { fr: 'Une invitation\nqui sait compter.', en: 'An invitation\nthat can count.' },
    objet: { fr: 'Un site d’invitation', en: 'An invitation site' },
    fabrique: { fr: 'Le lieu, l’heure, comment venir, quoi apporter. Vos invités répondent en deux gestes, et vous lisez la liste au lieu de la tenir. Après la fête, la même page garde les photos.', en: 'The place, the time, how to get there, what to bring. Your guests reply in two taps, and you read the list instead of keeping it. Afterwards, the same page holds the photos.' },
    precise: { fr: 'C’est pour…', en: 'It is for…' },
    cas: [
      { id: 'mariage', nom: { fr: 'un mariage', en: 'a wedding' }, texte: { fr: 'Le programme, le plan, les réponses, la liste des envies. Quatre pages au même dessin que vos faire-part.', en: 'The schedule, the map, the replies, the wish list. Four pages that match your printed invitations.' }, choix: { projets: ['site'], pages: 4, direction: 'organique' }, mots: 'mariage mari wedding marry fiancailles engagement pacs' },
      { id: 'fete', nom: { fr: 'une fête, un anniversaire', en: 'a party, a birthday' }, texte: { fr: 'Une page, une date, un bouton pour dire oui.', en: 'One page, one date, one button to say yes.' }, choix: { projets: ['site'], pages: 1 }, mots: 'anniversaire birthday fete party naissance baby bapteme christening invit' },
      { id: 'rencontre', nom: { fr: 'une rencontre, un spectacle', en: 'a meet-up, a show' }, texte: { fr: 'Le programme et les places qui restent. Chacun choisit son créneau.', en: 'The line-up and the seats left. Everyone picks a slot.' }, choix: { projets: ['site'], pages: 2, fonctions: ['reservation'] }, mots: 'spectacle show concert rencontre meet conference atelier workshop tournoi tournament festival' },
    ],
    essai: { fr: 'Décachetez l’enveloppe, changez la date, répondez à l’invitation.', en: 'Break the seal, change the date, reply to the invitation.' },
    fonctions: { fr: ['Les réponses rangées toutes seules : qui vient, avec qui', 'Le trajet qui s’ouvre dans l’application de cartes', 'La date qui s’ajoute à l’agenda des invités', 'Une page fermée au public, ouverte à qui a le lien'], en: ['Replies that file themselves: who is coming, and with whom', 'Directions that open in the maps app', 'A date that drops into your guests’ calendars', 'A page closed to the public, open to anyone with the link'] },
    preparer: { fr: ['La date et l’adresse', 'Le déroulé, même au crayon', 'Une image ou une couleur qui vous ressemble', 'Ce que vous devez savoir de chaque invité'], en: ['The date and the address', 'The running order, even in pencil', 'A picture or a colour that feels like you', 'What you need to know about each guest'] },
    mots: 'evenement event invite guest soiree celebration',
  },
  activite: {
    reponse: { fr: 'Lancer mon activité', en: 'Start my business' },
    alt: { fr: 'Une tour d’échecs faite d’une boîte à outils, de ciseaux à bois et de maillets', en: 'A chess rook built from a toolbox, chisels and mallets' },
    titre: { fr: 'L’enseigne,\navant la boutique.', en: 'The sign goes up\nbefore the shop.' },
    objet: { fr: 'Un site pour débuter', en: 'A starter site' },
    fabrique: { fr: 'Au début, il faut surtout qu’on vous trouve et qu’on puisse vous appeler. Trois pages y arrivent : ce que vous faites, combien ça coûte, comment vous joindre. Le reste viendra avec les clients.', en: 'At first, people mainly need to find you and reach you. Three pages can do that: what you do, what it costs, how to get in touch. The rest can wait for the customers.' },
    precise: { fr: 'Vous commencez par…', en: 'You are starting with…' },
    cas: [
      { id: 'metier', nom: { fr: 'un métier manuel', en: 'a trade' }, texte: { fr: 'Vos chantiers en photo, votre zone, une demande de devis qui arrive sur votre téléphone.', en: 'Photos of your jobs, the area you cover, quote requests that land on your phone.' }, choix: { projets: ['site'], pages: 3, fonctions: ['seo'] }, mots: 'artisan plomb plumb menuis carpent electric macon builder couture sew bijou jewel coiff hair repar repair' },
      { id: 'cours', nom: { fr: 'des cours, des rendez-vous', en: 'lessons, appointments' }, texte: { fr: 'Les gens choisissent un créneau libre, votre agenda se remplit sans échange de messages.', en: 'People pick a free slot, and your diary fills up without the back and forth.' }, choix: { projets: ['site'], pages: 3, fonctions: ['reservation'] }, mots: 'cours lesson prof teach coach massage yoga rendez appointment seance session' },
      { id: 'essai', nom: { fr: 'une idée à essayer', en: 'an idea to test' }, texte: { fr: 'Une page pour l’expliquer et compter ceux que ça intéresse. Vous investirez le reste si ça prend.', en: 'One page to explain it and count who is interested. Spend the rest if it catches on.' }, choix: { projets: ['site'], pages: 1 }, mots: 'tester test essayer lancer launch' },
    ],
    essai: { fr: 'Écrivez votre nom sur l’enseigne, puis envoyez-vous une demande.', en: 'Put your name on the sign, then send yourself an enquiry.' },
    fonctions: { fr: ['Votre nom, votre métier et votre ville, lisibles par les moteurs de recherche', 'Un bouton pour appeler, à portée de pouce', 'Chaque demande arrive avec les bonnes questions déjà posées', 'Des pages qu’on ajoute plus tard sans tout refaire'], en: ['Your name, trade and town, readable by search engines', 'A call button within reach of a thumb', 'Every enquiry arrives with the right questions already answered', 'Pages added later without starting again'] },
    preparer: { fr: ['Le nom de votre activité', 'Ce que vous faites, et ce que vous ne faites pas', 'Vos prix, ou au moins un ordre d’idée', 'Trois photos prises avec votre téléphone, à la lumière du jour'], en: ['The name of your business', 'What you do, and what you do not do', 'Your prices, or at least a rough idea', 'Three photos from your phone, taken in daylight'] },
    mots: 'activite business entrepr auto-entrepr micro-entrepr independant freelance metier trade client',
  },
  vente: {
    reponse: { fr: 'Vendre en ligne', en: 'Sell online' },
    alt: { fr: 'Une tour d’échecs faite de colis en carton noués de ficelle', en: 'A chess rook built from cardboard parcels tied with string' },
    titre: { fr: 'Trois objets\nsuffisent pour vendre.', en: 'Three things\nare enough to sell.' },
    objet: { fr: 'Une petite boutique', en: 'A small shop' },
    fabrique: { fr: 'De belles photos, un prix, un panier, un paiement. Vous recevez la commande, vous emballez, vous postez. Si vous vendez peu de choses, un site simple avec un bouton pour payer coûte bien moins qu’une vraie boutique, et on commence par là.', en: 'Good photos, a price, a basket, a payment. The order reaches you, you wrap it, you post it. If you only sell a few things, a simple site with a pay button costs far less than a full shop, and that is where to start.' },
    precise: { fr: 'Vous vendez…', en: 'You are selling…' },
    cas: [
      { id: 'quelques', nom: { fr: 'quelques pièces', en: 'a few pieces' }, texte: { fr: 'Un site et le paiement en ligne. Pas de catalogue, pas de comptes, rien d’inutile.', en: 'A site with online payment. No catalogue, no accounts, nothing you will not use.' }, choix: { projets: ['site'], pages: 2, fonctions: ['paiement'] }, mots: 'piece mains handmade savon soap bougie candle' },
      { id: 'boutique', nom: { fr: 'tout un catalogue', en: 'a full catalogue' }, texte: { fr: 'Des rayons, des stocks, des tailles, des frais de port. C’est un autre travail, et un autre prix.', en: 'Categories, stock, sizes, postage. It is a different job, at a different price.' }, choix: { projets: ['boutique'], pages: 1 }, mots: 'boutique shop catalogue stock vetement clothes magasin store' },
      { id: 'fichiers', nom: { fr: 'des fichiers à télécharger', en: 'files to download' }, texte: { fr: 'Un patron, un livre, une musique : on paie, le lien arrive par e-mail.', en: 'A pattern, a book, a track: people pay, the link arrives by email.' }, choix: { projets: ['site'], pages: 1, fonctions: ['paiement', 'automatisation'] }, mots: 'fichier file telecharg download ebook patron pattern pdf' },
    ],
    essai: { fr: 'Remplissez le panier et allez au bout de la commande.', en: 'Fill the basket and take the order all the way.' },
    fonctions: { fr: ['Le paiement passe par un prestataire bancaire, jamais par nous', 'Le nombre d’objets restants, toujours juste', 'L’e-mail de confirmation, écrit avec vos mots', 'La liste de ce qu’il faut poster aujourd’hui'], en: ['Payment goes through a payment provider, never through us', 'The number of items left, always right', 'A confirmation email in your own words', 'A list of what needs posting today'] },
    preparer: { fr: ['La liste de vos objets, avec les prix', 'Une photo par objet, sur un fond simple', 'Ce que coûte un envoi, pesé pour de vrai', 'Un statut qui vous permet de vendre (on ne peut pas le faire à votre place)'], en: ['A list of your items, with prices', 'One photo of each, on a plain background', 'What postage costs, actually weighed', 'A legal status that lets you sell (we cannot do that part for you)'] },
    mots: 'vendre vente sell sale achet buy commande order paiement payment panier basket',
  },
  temps: {
    reponse: { fr: 'Gagner du temps', en: 'Save some time' },
    alt: { fr: 'Une tour d’échecs faite de carnets, de tasses et de réveils', en: 'A chess rook built from notebooks, mugs and alarm clocks' },
    titre: { fr: 'Une semaine qui\nse range toute seule.', en: 'A week that\ntidies itself.' },
    objet: { fr: 'Une petite automatisation', en: 'A small automation' },
    fabrique: { fr: 'Pas de site, cette fois. Un outil qui fait à votre place une chose que vous refaites tout le temps : classer des factures, relancer, préparer la semaine. Vous gardez le dernier mot.', en: 'Not a website this time. A tool that does, on your behalf, something you keep doing over and over: filing bills, chasing replies, planning the week. You keep the last word.' },
    precise: { fr: 'Ce qui vous pèse…', en: 'What weighs on you…' },
    cas: [
      { id: 'organisation', nom: { fr: 'mon organisation', en: 'getting organised' }, texte: { fr: 'Une tâche répétée, une seule, qui se fait sans vous. On commence par celle qui vous agace le plus.', en: 'One repeated chore, just one, that gets done without you. We start with the one that annoys you most.' }, choix: { projets: ['automatisation'], pages: 1 }, mots: 'organis planning agenda calendar semaine week rappel reminder facture bill classer sort administrat' },
      { id: 'assistant', nom: { fr: 'chercher dans mes papiers', en: 'digging through my papers' }, texte: { fr: 'Un assistant personnel qui a lu vos documents : vous posez la question, il répond et montre la page.', en: 'A personal assistant that has read your documents: you ask, it answers and shows you the page.' }, choix: { projets: ['assistant'], pages: 1 }, mots: 'assistant ia chatgpt intelligence document papier paper chercher search' },
      { id: 'deux', nom: { fr: 'les deux', en: 'both' }, texte: { fr: 'L’assistant lit, l’automatisation range. Menés ensemble, ils partagent une partie du travail.', en: 'The assistant reads, the automation files. Built together, they share part of the work.' }, choix: { projets: ['assistant', 'automatisation'], pages: 1 }, mots: '' },
    ],
    essai: { fr: 'Ajoutez ce qui vous attend, puis laissez la semaine se ranger.', en: 'Add what is waiting for you, then let the week sort itself out.' },
    fonctions: { fr: ['Un essai sur vos vraies données avant de lui faire confiance', 'Un journal qui dit ce qui a été fait, et quand', 'Un bouton pour tout arrêter', 'Il demande avant d’envoyer quoi que ce soit en votre nom'], en: ['A trial on your real data before you trust it', 'A log of what was done, and when', 'A button that stops everything', 'It asks before sending anything in your name'] },
    preparer: { fr: ['La tâche que vous refaites chaque semaine', 'Comment vous la faites aujourd’hui, étape par étape', 'Les applications que vous utilisez déjà', 'Ce qui ne doit jamais partir tout seul'], en: ['The chore you repeat every week', 'How you do it today, step by step', 'The apps you already use', 'What must never be sent without you'] },
    mots: 'temps time automatis automat gagner save repet repeat tache task ranger tidy',
  },
  idee: {
    reponse: { fr: 'Une idée différente', en: 'Something else' },
    alt: { fr: 'Une tour d’échecs à peine dégrossie dans un bloc d’argile', en: 'A chess rook roughly shaped from a block of clay' },
    titre: { fr: 'Ça n’a pas de nom ?\nDessinez-le.', en: 'No name for it?\nDraw it.' },
    objet: { fr: 'Une première version', en: 'A first version' },
    fabrique: { fr: 'Un jeu pour vos petits-enfants, un arbre généalogique, une demande en mariage, un musée de timbres. On part de votre croquis, on pose dix questions, et on vous dit si c’est faisable avant de parler d’argent.', en: 'A game for your grandchildren, a family tree, a marriage proposal, a museum of stamps. We start from your sketch, ask ten questions, and tell you whether it can be done before we talk about money.' },
    precise: { fr: 'Ce serait plutôt…', en: 'It would be more like…' },
    cas: [
      { id: 'flou', nom: { fr: 'je ne sais pas encore', en: 'I do not know yet' }, texte: { fr: 'Le prix ci-dessous est celui d’une page simple. C’est un point de départ, pas une réponse.', en: 'The price below is for one simple page. It is a starting point, not an answer.' }, choix: { projets: ['site'], pages: 1 }, mots: '' },
      { id: 'cadeau', nom: { fr: 'un cadeau pour quelqu’un', en: 'a gift for someone' }, texte: { fr: 'Une page faite pour une seule personne : des photos, des voix, une surprise à la bonne date.', en: 'A page made for one person: photos, voices, a surprise on the right day.' }, choix: { projets: ['site'], pages: 1, fonctions: ['animations'] }, mots: 'cadeau gift present surprise offrir demande propos souvenir memory hommage tribute' },
      { id: 'jamais', nom: { fr: 'quelque chose de jamais vu', en: 'something never seen before' }, texte: { fr: 'De la 3D, un jeu, un lieu où l’on se promène. C’est le plus long et le plus cher de cette page, autant le savoir.', en: 'Real 3D, a game, a place to wander. It is the longest and most expensive item on this page, so better to know now.' }, choix: { projets: ['experience'], pages: 1 }, mots: 'jeu game 3d immersi musee museum genealog family arbre tree appli app' },
    ],
    essai: { fr: 'Dessinez. Le trait n’a pas besoin d’être beau.', en: 'Draw. It does not have to be pretty.' },
    fonctions: { fr: ['Une première version qu’on peut toucher, avant de tout construire', 'Des mots simples pour dire ce qui est difficile et ce qui ne l’est pas', 'Une réponse franche si l’idée existe déjà ailleurs', 'Votre croquis joint à la demande, si vous l’enregistrez'], en: ['A first version you can touch, before building it all', 'Plain words about what is hard and what is not', 'A straight answer if the idea already exists elsewhere', 'Your sketch attached to the request, if you save it'] },
    preparer: { fr: ['Un croquis, une photo ou trois phrases', 'Pour qui c’est', 'Ce que cette personne doit ressentir ou réussir', 'La date, s’il y en a une'], en: ['A sketch, a photo or three sentences', 'Who it is for', 'What that person should feel or manage to do', 'The date, if there is one'] },
    mots: 'idee idea autre other different bizarre weird',
  },
}

export const page = {
  titre: { fr: 'Portfolio étudiant, CV et site de mariage', en: 'Student portfolio, online CV, wedding site' },
  description: { fr: 'Étudiant, artiste, futurs mariés : dites votre projet, la page montre ce qu’on fabriquerait, un aperçu à essayer, un ordre de prix et ce qu’il faut préparer.', en: 'Student, artist or getting married? Tell us your project: the page shows what we would build, a preview to try, a rough price and what to prepare.' },
  h1: { fr: 'Un petit projet\nfait une vraie tour.', en: 'A small project\nmakes a real tower.' },
  chapo: { fr: 'Portfolio d’étudiant, CV, faire-part, petite boutique : nous fabriquons aussi pour vous, pas seulement pour les entreprises. Le plus simple commence à {prix}.', en: 'Student portfolio, CV, wedding invitation, small shop: we build for you too, not only for companies. The simplest starts at {prix}.' },
  question: { fr: 'Quel est votre projet ?', en: 'What is your project?' },
  resume: { fr: '{objet}{pages}, {prix}, en {duree}.', en: '{objet}{pages}, {prix}, in {duree}.' },
  /** collé au prix : une page, plusieurs */ pages: { fr: [' d’une page', ' de {n} pages'], en: [' (one page)', ' ({n} pages)'] },
  voir: { fr: 'Essayer l’aperçu', en: 'Try the preview' },
  mots: { fr: 'Ou dites-le avec vos mots', en: 'Or say it in your own words' },
  exemple: { fr: 'un site pour notre mariage', en: 'a website for our wedding' },
  trouver: { fr: 'Trouver ma tour', en: 'Find my tower' },
  trouve: { fr: 'On a compris « {reponse} », {cas}.', en: 'We understood “{reponse}”, {cas}.' },
  vide: { fr: 'Écrivez quelques mots, par exemple « {exemple} ».', en: 'Write a few words, for example “{exemple}”.' },
  perdu: { fr: 'Nous ne reconnaissons pas ce projet dans la liste. Ce n’est pas mauvais signe.', en: 'We cannot match that to the list. That is not a bad sign.' },
  perduVers: { fr: 'Voir « une idée différente »', en: 'See “something else”' },
  exempleSeul: { fr: 'Exemple à manipuler. Rien n’est envoyé, rien n’est enregistré.', en: 'An example to play with. Nothing is sent, nothing is stored.' },
  fonctions: { fr: 'Ce qu’on n’oublierait pas', en: 'What we would not forget' },
  prix: { fr: 'À payer une fois', en: 'Paid once' },
  changer: { fr: 'Changer vos textes et vos photos vous-même : en option, {prix}.', en: 'Changing your words and pictures yourself: optional, {prix}.' },
  mois: { fr: 'Puis {prix} par mois, pour garder le tout en marche.', en: 'Then {prix} a month, to keep it all running.' },
  duree: { fr: 'Temps de travail', en: 'Working time' },
  dureeAide: { fr: 'L’attente de vos textes et de vos images s’y ajoute.', en: 'Waiting for your words and pictures comes on top.' },
  preparer: { fr: 'À préparer', en: 'To get ready' },
  preparerRien: { fr: 'Rien de coché ? C’est normal, on peut commencer avec une simple conversation.', en: 'Nothing ticked? That is fine, a conversation is enough to start.' },
  preparerPart: { fr: '{n} sur {t}. Le reste se prépare ensemble.', en: '{n} of {t}. We can get the rest ready together.' },
  preparerTout: { fr: 'Tout est prêt. C’est ce qui raccourcit le plus un projet.', en: 'All ready. Nothing shortens a project more.' },
  configurer: { fr: 'Continuer avec ce projet', en: 'Carry on with this project' },
  configurerAide: { fr: 'Déjà rempli, et tout se change.', en: 'Already filled in, and you can change it all.' },
}

export const argent = {
  titre: { fr: 'Parlons d’argent.\nEt faisons-le baisser.', en: 'Let’s talk money.\nThen bring it down.' },
  texte: { fr: 'Voici ce qui fait baisser le prix, et ce qui aide à rester en bas de la fourchette. Le calcul est celui de notre configurateur.', en: 'Here is what brings the price down, and what helps you stay at the low end. The sums are the same as in our configurator.' },
  pages: { fr: 'Moins de pages', en: 'Fewer pages' },
  pagesAide: { fr: 'Une bonne page vaut mieux que cinq pages à moitié vides. Les autres peuvent venir plus tard.', en: 'One good page beats five half-empty ones. The others can come later.' },
  pagesSans: { fr: 'Ici, il n’y a pas de pages à compter. Pour payer moins, commencez par une seule tâche.', en: 'There are no pages to count here. To pay less, start with a single chore.' },
  nPages: { fr: ['page', 'pages'], en: ['page', 'pages'] },
  moins: { fr: 'Enlever une page', en: 'Remove a page' }, plus: { fr: 'Ajouter une page', en: 'Add a page' },
  prets: { fr: 'Vos textes et vos images sont prêts', en: 'Your words and pictures are ready' },
  pretsAide: { fr: 'Cela ne change pas la fourchette, cela aide à rester en bas : nous passons moins d’heures à les chercher avec vous.', en: 'This does not change the range, it helps you stay near the bottom of it: we spend fewer hours finding them with you.' },
  souple: { fr: 'Rien ne presse', en: 'There is no rush' },
  soupleAide: { fr: 'Nous travaillons sur votre projet entre deux autres. C’est moins cher, et plus long.', en: 'We work on yours between two others. It costs less, and takes longer.' },
  attendre: { fr: 'Plus tard : {nom}', en: 'Later: {nom}' },
  total: { fr: 'Votre fourchette', en: 'Your range' },
  avant: { fr: 'Au départ : {prix}', en: 'At the start: {prix}' },
  egal: { fr: 'Pas encore de changement. Tirez sur un des leviers.', en: 'No change yet. Pull one of the levers.' },
  plancher: { fr: 'On ne peut pas descendre plus bas sans changer de projet. Pour encore moins, un outil gratuit fera peut-être l’affaire, et ce n’est pas une honte.', en: 'It cannot go lower without becoming a different project. For less than this, a free tool may do the job, and there is no shame in that.' },
  bas: { fr: 'tout est prêt', en: 'all ready' }, haut: { fr: 'tout reste à faire', en: 'all still to do' },
  repere: { fr: 'Repère : ce que vous avez préparé vous place vers {ou} de la fourchette.', en: 'Marker: what you have prepared puts you towards {ou} of the range.' },
  ou: { fr: ['le milieu', 'le bas'], en: ['the middle', 'the bottom'] },
  premiere: { fr: 'La première page', en: 'The first page' }, base: { fr: 'Le projet lui-même', en: 'The project itself' }, suivantes: { fr: 'Page {n}', en: 'Page {n}' },
  tour: { fr: 'De quoi votre prix est fait : plus un bloc est haut, plus il coûte.', en: 'What your price is made of: the taller the block, the more it costs.' },
}

export const questions = {
  titre: { fr: 'Ce qu’on n’ose\npas demander.', en: 'What people\ndon’t like to ask.' },
  liste: [
    { q: { fr: 'Je pourrai changer mes photos moi-même ?', en: 'Can I change my photos myself?' }, r: { fr: 'Oui, avec l’option « Modifier le site vous-même » : {cms} en plus, une seule fois. Pour un petit portfolio, c’est beaucoup. Si vous changez deux photos par an, envoyez-les-nous plutôt : le prix d’une retouche s’écrit dans le devis.', en: 'Yes, with the “Edit the site yourself” option: {cms} extra, paid once. For a small portfolio, that is a lot. If you change two photos a year, send them to us instead: the price of an edit goes in the quote.' } },
    { q: { fr: 'Je n’y connais rien.', en: 'I know nothing about this.' }, r: { fr: 'Vous n’avez rien à connaître. Vous parlez de votre projet comme à un ami, nous posons les questions. Si un mot technique nous échappe, arrêtez-nous : c’est à nous de trouver le mot simple.', en: 'You do not need to. Talk about your project as you would to a friend, and we will ask the questions. If we let a technical word slip, stop us: finding the plain word is our job.' } },
    { q: { fr: 'C’est trop petit pour vous ?', en: 'Is it too small for you?' }, r: { fr: 'Non. Le plus petit projet que nous chiffrons est un portfolio d’une seule page, {petit}. En dessous, un outil gratuit rend souvent le même service, et nous préférons vous le dire.', en: 'No. The smallest project we price is a one-page portfolio, {petit}. Below that, a free tool often does the same job, and we would rather tell you so.' } },
    { q: { fr: 'Et si je n’aime pas ?', en: 'What if I don’t like it?' }, r: { fr: 'Dites-le tôt : vous voyez le dessin avant que nous construisions, justement pour ça. Le nombre d’allers-retours, et ce que chacun garde si on s’arrête en route, sont écrits dans le devis. Cherchez ces deux lignes avant de signer.', en: 'Say so early: you see the design before we build, for exactly that reason. The number of rounds of changes, and what each side keeps if we stop halfway, are written in the quote. Look for those two lines before you sign.' } },
    { q: { fr: 'Je n’ai pas tout l’argent maintenant.', en: 'I don’t have all the money now.' }, r: { fr: 'Alors on ne fait pas tout maintenant. Une page d’abord, le reste quand vous voudrez : elle est construite pour qu’on ajoute sans démolir. Les dates de paiement, elles aussi, s’écrivent dans le devis.', en: 'Then we do not do it all now. One page first, the rest when you like: it is built so we can add without knocking down. Payment dates go in the quote too.' } },
    { q: { fr: 'Je pourrais le faire moi-même, non ?', en: 'Couldn’t I just do it myself?' }, r: { fr: 'Souvent, oui. Si vous avez du temps et que le résultat vous plaît, faites-le. Venez nous voir quand vous y aurez passé trois week-ends et que ce ne sera toujours pas ça.', en: 'Often, yes. If you have the time and you like the result, do it. Come and see us when you have spent three weekends on it and it still isn’t right.' } },
  ] as { q: L; r: L }[],
}

export const fin = {
  titre: { fr: 'Elle vous attend\nsur la table.', en: 'It will wait for you\non the table.' },
  texte: { fr: 'Rien à décider ce soir. Ce lien rouvre la page sur « {reponse} », telle que vous la laissez. Envoyez-le à quelqu’un qui vous connaît bien et demandez-lui ce qu’il en pense.', en: 'Nothing to decide tonight. This link reopens the page on “{reponse}”, just as you leave it. Send it to someone who knows you well and ask what they think.' },
  copier: { fr: 'Copier le lien', en: 'Copy the link' },
  copie: { fr: 'Le lien est copié. Il n’y a plus qu’à le coller.', en: 'Link copied. Now paste it wherever you like.' },
  echec: { fr: 'Votre navigateur refuse la copie. Le voici, à copier à la main :', en: 'Your browser will not let us copy. Here it is, to copy by hand:' },
}

/** Textes des sept aperçus. */
export const essais = {
  portfolio: {
    boite: { fr: 'Ouvrir la boîte', en: 'Open the box' }, ranger: { fr: 'Refermer la boîte', en: 'Close the box' }, etale: { fr: 'Tout étaler', en: 'Spread them out' },
    nom: { fr: 'Sept tours sur une table', en: 'Seven towers on a table' }, sous: { fr: 'Série d’exemple, six tirages', en: 'Example series, six prints' },
    avant: { fr: 'Tirage précédent', en: 'Previous print' }, apres: { fr: 'Tirage suivant', en: 'Next print' }, prendre: { fr: 'Prendre le tirage « {t} »', en: 'Pick up the print “{t}”' },
    photos: [
      { img: 'evenement', t: { fr: 'Huit bougies', en: 'Eight candles' }, l: { fr: 'Sucre, cire et ruban. Lumière du matin.', en: 'Sugar, wax and ribbon. Morning light.' } },
      { img: 'activite', t: { fr: 'Le fagot', en: 'The bundle' }, l: { fr: 'Hêtre, noyer, acier, deux sangles de cuir.', en: 'Beech, walnut, steel, two leather straps.' } },
      { img: 'temps', t: { fr: 'Neuf heures dix', en: 'Ten past nine' }, l: { fr: 'Deux réveils qui ne sont pas d’accord sur grand-chose, sauf l’heure.', en: 'Two clocks that agree on very little, except the time.' } },
      { img: 'travail', t: { fr: 'Les diapositives', en: 'The slides' }, l: { fr: 'Vue de haut. Quatre-vingt-seize cadres, empilés à la main.', en: 'From above. Ninety-six mounts, stacked by hand.' } },
      { img: 'emploi', t: { fr: 'Le papier plié', en: 'Folded paper' }, l: { fr: 'Un CV devient une colonne, pli après pli.', en: 'A CV becomes a column, fold after fold.' } },
      { img: 'idee', t: { fr: 'Premier jour', en: 'Day one' }, l: { fr: 'De l’argile, avant qu’on sache ce que c’est.', en: 'Clay, before anyone knows what it is.' } },
    ] as { img: string; t: L; l: L }[],
  },
  cv: {
    nom: { fr: 'Votre nom', en: 'Your name' }, nomVide: { fr: 'Dominique Exemple', en: 'Sam Example' }, metier: { fr: 'Le poste que vous visez', en: 'The job you want' }, metierVide: { fr: 'Conseil et vente en librairie', en: 'Bookshop adviser' },
    deplier: { fr: 'Déplier la feuille', en: 'Unfold the sheet' }, replier: { fr: 'Replier la feuille', en: 'Fold it back up' }, imprimer: { fr: 'Imprimer ce CV', en: 'Print this CV' },
    annonce: { fr: 'L’annonce à laquelle vous répondez', en: 'The advert you are answering' }, annonces: { fr: ['Accueil du public', 'Gestion du stock', 'Toutes'], en: ['Front of house', 'Stock control', 'Any'] },
    resultat: { fr: '{n} lignes répondent à l’annonce, elles passent devant.', en: '{n} lines answer the advert, so they come first.' }, toutes: { fr: 'Le CV complet, dans l’ordre des dates.', en: 'The full CV, in date order.' },
    phrase: { fr: 'J’aime quand un client repart avec un livre qu’il n’était pas venu chercher.', en: 'I like it when someone leaves with a book they did not come in for.' }, parcours: { fr: 'Parcours', en: 'Experience' }, aussi: { fr: 'Et aussi', en: 'Also' }, exemple: { fr: 'Parcours d’exemple', en: 'Example experience' },
    lignes: [
      { an: '2022 – 2026', t: { fr: 'Vendeur en papeterie', en: 'Stationery shop assistant' }, d: { fr: 'Conseil en rayon, caisse, commandes des clients.', en: 'Advice on the shop floor, till, customer orders.' }, pour: 0 },
      { an: '2020 – 2022', t: { fr: 'Préparateur de commandes', en: 'Order picker' }, d: { fr: 'Réception, inventaire, rangement de la réserve.', en: 'Deliveries, stocktaking, keeping the storeroom in order.' }, pour: 1 },
      { an: '2019', t: { fr: 'Accueil d’un festival de livres', en: 'Book festival welcome desk' }, d: { fr: 'Trois jours, un plan, beaucoup de gens perdus.', en: 'Three days, one map, plenty of lost people.' }, pour: 0 },
      { an: '2018', t: { fr: 'Inventaire de bibliothèque', en: 'Library stocktake' }, d: { fr: 'Des étagères entières, vérifiées une par une.', en: 'Whole shelves, checked one by one.' }, pour: 1 },
    ] as { an: string; t: L; d: L; pour: number }[],
    langues: { fr: 'Anglais courant, permis B, lecteur du soir.', en: 'Fluent French, driving licence, reads at night.' },
  },
  invitation: {
    ouvrir: { fr: 'Décacheter l’enveloppe', en: 'Break the seal' }, noms: { fr: 'Vos prénoms', en: 'Your names' }, nomsVide: { fr: 'Alix et Camille', en: 'Alix and Charlie' }, date: { fr: 'Le jour', en: 'The day' },
    invite: { fr: 'vous attendent', en: 'would love you there' }, lieu: { fr: 'dans le grand pré, derrière la mairie, à partir de seize heures', en: 'in the big meadow behind the town hall, from four o’clock' },
    jours: { fr: ['jour', 'jours'], en: ['day', 'days'] }, heures: { fr: ['heure', 'heures'], en: ['hour', 'hours'] }, minutes: { fr: ['minute', 'minutes'], en: ['minute', 'minutes'] },
    passe: { fr: 'Cette date est déjà passée. Choisissez-en une autre.', en: 'That date has already gone. Pick another.' }, sansDate: { fr: 'Choisissez un jour pour lancer le compte à rebours.', en: 'Pick a day to start the countdown.' }, reste: { fr: 'avant la fête', en: 'until the party' },
    viens: { fr: 'Vous venez ?', en: 'Are you coming?' }, oui: { fr: 'Oui, avec joie', en: 'Yes, gladly' }, non: { fr: 'Non, hélas', en: 'Sadly not' }, combien: { fr: 'Combien serez-vous ?', en: 'How many of you?' }, repondre: { fr: 'Envoyer ma réponse', en: 'Send my reply' }, choisir: { fr: 'Dites d’abord si vous venez.', en: 'First tell us whether you are coming.' },
    merciOui: { fr: 'C’est noté : {n} de plus à table.', en: 'Noted: {n} more at the table.' }, merciNon: { fr: 'C’est noté. Vous nous manquerez.', en: 'Noted. You will be missed.' }, changer: { fr: 'Changer ma réponse', en: 'Change my reply' },
    cote: { fr: 'Ce que vous lisez, de votre côté', en: 'What you see, on your side' }, compte: { fr: '{oui} personnes viennent, {non} ne peuvent pas.', en: '{oui} people are coming, {non} cannot make it.' }, base: [18, 3],
  },
  vitrine: {
    nom: { fr: 'Le nom sur l’enseigne', en: 'The name on the sign' }, nomVide: { fr: 'Chez Lou', en: 'Lou’s Place' }, metier: { fr: 'Votre métier', en: 'Your trade' },
    metiers: [
      { n: { fr: 'Chaises', en: 'Chairs' }, a: { fr: 'Je répare les chaises qu’on allait jeter.', en: 'I mend the chairs you were about to throw out.' }, l: { fr: ['Rempaillage', 'Pied cassé', 'Vernis fatigué'], en: ['New rush seats', 'Broken legs', 'Tired varnish'] }, q: { fr: 'Elle a quoi, votre chaise ?', en: 'What is wrong with your chair?' }, c: 'oxyde' },
      { n: { fr: 'Piano', en: 'Piano' }, a: { fr: 'J’apprends le piano aux adultes qui n’osaient pas.', en: 'I teach piano to adults who never dared.' }, l: { fr: ['Premier cours', 'Une chanson en un mois', 'À quatre mains'], en: ['First lesson', 'One song in a month', 'Duets'] }, q: { fr: 'Quel morceau vous fait envie ?', en: 'Which piece do you dream of playing?' }, c: 'nuit' },
      { n: { fr: 'Cuisine', en: 'Cooking' }, a: { fr: 'Je cuisine pour vos fêtes, chez vous.', en: 'I cook for your parties, at your place.' }, l: { fr: ['Dîner pour dix', 'Grand buffet', 'Brunch du dimanche'], en: ['Dinner for ten', 'Big buffet', 'Sunday brunch'] }, q: { fr: 'Vous serez combien, et quand ?', en: 'How many of you, and when?' }, c: 'bronze' },
    ] as { n: L; a: L; l: L<string[]>; q: L; c: string }[],
    prenom: { fr: 'Prénom', en: 'First name' }, envoyer: { fr: 'Envoyer la demande', en: 'Send the enquiry' }, errPrenom: { fr: 'Il manque un prénom, pour savoir à qui répondre.', en: 'Add a first name, so there is someone to reply to.' }, errTexte: { fr: 'Dites-en un peu plus, une phrase suffit.', en: 'Say a little more, one sentence is enough.' },
    telephone: { fr: 'Sur votre téléphone', en: 'On your phone' }, attente: { fr: 'La demande arrivera ici.', en: 'The enquiry will land here.' }, recu: { fr: 'Nouvelle demande de {p}', en: 'New enquiry from {p}' }, instant: { fr: 'à l’instant', en: 'just now' }, autre: { fr: 'En envoyer une autre', en: 'Send another' },
  },
  boutique: {
    nom: { fr: 'Trois choses utiles', en: 'Three useful things' }, sous: { fr: 'Boutique et prix d’exemple', en: 'Example shop, example prices' }, ajouter: { fr: 'Ajouter {n}', en: 'Add {n}' }, enlever: { fr: 'Enlever {n}', en: 'Remove {n}' }, reste: { fr: 'il en reste {n}', en: '{n} left' }, fini: { fr: 'plus une seule en réserve', en: 'none left' },
    panier: { fr: 'Panier', en: 'Basket' }, vide: { fr: 'Le panier est vide. Touchez un objet pour l’y mettre.', en: 'The basket is empty. Tap an item to put it in.' }, total: { fr: 'Total', en: 'Total' }, payer: { fr: 'Passer la commande', en: 'Place the order' },
    merci: { fr: 'Commande d’exemple enregistrée. Rien n’a été payé.', en: 'Example order placed. Nothing was paid.' }, poster: { fr: 'De votre côté, la liste du jour dit : à poster, {liste}.', en: 'On your side, today’s list says: to post, {liste}.' }, encore: { fr: 'Rouvrir la boutique', en: 'Reopen the shop' },
    objets: [{ id: 'tasse', n: { fr: 'La tasse', en: 'The mug' }, p: 24, s: 2 }, { id: 'carnet', n: { fr: 'Le carnet', en: 'The notebook' }, p: 18, s: 5 }, { id: 'bougie', n: { fr: 'La bougie', en: 'The candle' }, p: 15, s: 3 }] as { id: string; n: L; p: number; s: number }[],
  },
  semaine: {
    vrac: { fr: 'En vrac', en: 'In a heap' }, vracVide: { fr: 'Plus rien en vrac.', en: 'Nothing left in the heap.' }, jours: { fr: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'], en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] }, libre: { fr: 'soirée libre', en: 'evening off' },
    ranger: { fr: 'Ranger ma semaine', en: 'Tidy my week' }, melanger: { fr: 'Tout remettre en vrac', en: 'Tip it all out' }, tache: { fr: 'Une chose à faire', en: 'Something to do' }, tacheVide: { fr: 'rappeler tante Hélène', en: 'ring Aunt Helen' }, minutes: { fr: 'Durée', en: 'How long' }, avant: { fr: 'Au plus tard', en: 'By' }, ajouter: { fr: 'Ajouter', en: 'Add' }, manque: { fr: 'Écrivez d’abord ce qu’il y a à faire.', en: 'Write down what needs doing first.' }, plein: { fr: 'La semaine est pleine. Enlevez une chose avant d’en ajouter une autre.', en: 'The week is full. Remove something before adding more.' }, enlever: { fr: 'Enlever « {t} »', en: 'Remove “{t}”' },
    range: { fr: 'Rangé : l’urgent d’abord, jamais plus d’une heure et demie par soir.', en: 'Tidied: urgent things first, never more than an hour and a half a night.' }, reste: { fr: '{n} ne rentre pas sans vous épuiser. On le garde pour la semaine prochaine.', en: '{n} will not fit without wearing you out. Keep it for next week.' }, restes: { fr: '{n} choses ne rentrent pas sans vous épuiser. On les garde pour la semaine prochaine.', en: '{n} things will not fit without wearing you out. Keep them for next week.' },
    taches: [{ t: { fr: 'Déclaration d’impôts', en: 'Tax return' }, m: 60, j: 2 }, { t: { fr: 'Appeler la mutuelle', en: 'Call the insurer' }, m: 20, j: 1 }, { t: { fr: 'Courses', en: 'Food shopping' }, m: 45, j: 4 }, { t: { fr: 'Réviser l’anglais', en: 'Practise French' }, m: 30, j: 3 }, { t: { fr: 'Photos à trier', en: 'Sort the photos' }, m: 45, j: 4 }, { t: { fr: 'Rendre les livres', en: 'Return library books' }, m: 15, j: 0 }] as { t: L; m: number; j: number }[],
  },
  dessin: {
    feuille: { fr: 'Feuille de dessin. Utilisez la souris ou le doigt ; au clavier, écrivez votre idée dans le champ dessous, elle s’inscrit sur la feuille.', en: 'Drawing sheet. Use a mouse or finger; with a keyboard, type your idea in the field below and it appears on the sheet.' }, invite: { fr: 'Une maison, un jeu, une flèche…', en: 'A house, a game, an arrow…' },
    couleurs: { fr: ['Encre', 'Cuivre', 'Vert'], en: ['Ink', 'Copper', 'Green'] }, annuler: { fr: 'Annuler le dernier trait', en: 'Undo last stroke' }, effacer: { fr: 'Feuille blanche', en: 'Clean sheet' }, garder: { fr: 'Garder mon dessin', en: 'Keep my drawing' }, mot: { fr: 'Quelques mots sous le dessin', en: 'A few words under the drawing' }, motVide: { fr: 'un musée pour mes timbres', en: 'a museum for my stamps' },
    vide: { fr: 'La feuille est encore blanche.', en: 'The sheet is still blank.' }, garde: { fr: 'L’image est dans vos téléchargements. Vous pourrez la joindre à votre demande.', en: 'The picture is in your downloads. You can attach it to your request.' }, traits: { fr: ['trait', 'traits'], en: ['stroke', 'strokes'] }, fichier: { fr: 'mon-idee', en: 'my-idea' },
  },
}
