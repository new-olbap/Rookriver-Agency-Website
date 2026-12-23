import type { L } from '@/lib/i18n'
import type { Choix } from '@/lib/prix'
import type { TypeProjet } from './tarifs'
import type { Route } from './routes'

/** « \n » : retour à la ligne partout. « | » : au mobile seulement. « ~ » : sur grand écran seulement. */
export const accroche = {
  /** juste au-dessus du titre : c'est ce que « les » désigne */
  quoi: { fr: ['Sites internet, assistants IA,', 'automatisations, identités.'], en: ['Websites, AI assistants,', 'automation, brand identities.'] },
  debout: { fr: 'On les|bâtit\nune fois.', en: 'We build\nthem|once.' },
  eau: { fr: 'Ensuite,~|ça coule|de source.', en: 'After that,~|they run|like water.' },
  /** entre crochets : des liens, dans l'ordre de « vers » */
  pour: { fr: 'Pour [une personne], [un commerce] ou [une grande équipe].', en: 'For [one person], [a shop] or [a large team].' },
  vers: [['particuliers', ''], ['professionnels', ''], ['professionnels', '#equipe']] as [Route, string][],
  prix: { fr: 'À partir de {prix}, prix estimé.', en: 'From {prix}, estimated price.' },
}

export const mots: { mot: string; titre: L; texte: L }[] = [
  { mot: 'ROOK', titre: { fr: 'Rook, c’est ce qui tient.', en: 'Rook is what holds.' }, texte: { fr: 'Le dessin, la structure, le code. Des murs droits, sur lesquels on peut s’appuyer.', en: 'Design, structure, code. Straight walls you can lean on.' } },
  { mot: 'RIVER', titre: { fr: 'River, c’est ce qui circule.', en: 'River is what flows.' }, texte: { fr: 'Les messages, les rendez-vous, les factures, les réponses. Ils arrivent au bon endroit sans que personne les porte.', en: 'Messages, bookings, invoices, answers. They reach the right place without anyone carrying them.' } },
]

type Phrase = { dit: L; titre: L; choses: L[]; projet?: TypeProjet; vers: { route: Route; nom: L }; /** adresse du configurateur déjà rempli */ quoi?: string }
/** On entre par le problème, pas par le nom du service. L'ordre est celui des étages de la tour, de bas en haut. */
export const besoin = {
  titre: { fr: 'Où est-ce que ça coince ?', en: 'Where does it get stuck?' } as L,
  aide: { fr: 'Choisissez la phrase que vous pourriez dire.', en: 'Pick the sentence you could have said.' } as L,
  phrases: [
    { dit: { fr: 'Je réponds trop tard, et le client part ailleurs.', en: 'I reply too late, and the customer goes elsewhere.' }, titre: { fr: 'On installe la machine qui lit la demande, la range et prépare la réponse.', en: 'We install the machine that reads the request, files it and drafts the reply.' },
      choses: [{ fr: 'Les factures partent et se rangent', en: 'Invoices go out and file themselves' }, { fr: 'Les rendez-vous se prennent et se rappellent', en: 'Appointments get booked, and reminders go out' }, { fr: 'Les devis sans réponse sont relancés', en: 'Quotes left unanswered get a reminder' }],
      projet: 'automatisation', vers: { route: 'automatisations', nom: { fr: 'Voir la machine tourner', en: 'See the machine run' } } },
    { dit: { fr: 'Je réponds dix fois par jour à la même question.', en: 'I answer the same question ten times a day.' }, titre: { fr: 'On forme un assistant qui a lu vos documents, et qui montre la page.', en: 'We build an assistant that has read your documents and shows you the page.' },
      choses: [{ fr: 'Il répond à vos clients, même la nuit', en: 'It answers your customers, even at night' }, { fr: 'Il résume et range ce que vous recevez', en: 'It sums up and files what you receive' }, { fr: 'Il dit quand il ne sait pas', en: 'It says so when it does not know' }],
      projet: 'assistant', vers: { route: 'ia', nom: { fr: 'Lui poser une question', en: 'Ask it something' } } },
    { dit: { fr: 'Mon site a dix ans. Ou il n’existe pas.', en: 'My website is ten years old. Or there isn’t one.' }, titre: { fr: 'On le bâtit, à votre nom et à votre image.', en: 'We build it, in your name and in your image.' },
      choses: [{ fr: 'Vitrine, portfolio, boutique, application', en: 'Showcase, portfolio, shop, web app' }, { fr: 'Réservation, paiement, espace client', en: 'Booking, payment, customer area' }, { fr: 'De la 3D quand elle sert à quelque chose', en: '3D when it serves a purpose' }],
      projet: 'site', vers: { route: 'sites', nom: { fr: 'Essayer un style sur mon activité', en: 'Try a style on my business' } } },
    { dit: { fr: 'Personne ne retient mon nom.', en: 'Nobody remembers my name.' }, titre: { fr: 'On dessine un signe qu’on reconnaît de loin, même petit, même sans le nom.', en: 'We draw a mark people know from afar, even small, even without the name.' },
      choses: [{ fr: 'Logo et monogramme', en: 'Logo and monogram' }, { fr: 'Lettres, couleurs, icônes', en: 'Lettering, colours, icons' }, { fr: 'Un mode d’emploi pour s’en servir', en: 'A guide so you can use it' }],
      projet: 'identite', vers: { route: 'identite', nom: { fr: 'Voir comment la nôtre est faite', en: 'See how ours is made' } } },
    { dit: { fr: 'Je ne sais pas par où commencer.', en: 'I don’t know where to start.' }, titre: { fr: 'Alors on commence par des questions. Il y en a six, et aucune n’est technique.', en: 'Then we start with questions. There are six, and none of them are technical.' },
      choses: [{ fr: 'Vous repartez avec une fourchette de prix', en: 'You leave with a price range' }, { fr: 'Sans compte, sans e-mail à donner', en: 'No account, no email to hand over' }, { fr: 'Vous pouvez l’enregistrer et revenir', en: 'You can save it and come back' }],
      vers: { route: 'configurateur', nom: { fr: 'Commencer par la première', en: 'Start with the first one' } } },
  ] satisfies Phrase[] as Phrase[],
}

/** La flotte : les projets amarrés au bord du canal. */
export const flotte = {
  titre: { fr: 'Montez\nà bord.', en: 'Come\naboard.' },
  texte: { fr: 'Deux outils réels, terminés. Puis sept concepts que personne ne nous a commandés, pour montrer jusqu’où on peut aller.', en: 'Two real tools, finished. Then seven concepts nobody asked us for, to show how far we can go.' },
  toutes: { fr: 'Voir toutes les créations', en: 'See all our work' },
  monter: { fr: 'Monter', en: 'Board' },
  libre: { fr: 'Ce quai\nest libre.', en: 'This berth\nis free.' },
  libreTexte: { fr: 'Il attend votre projet. Six questions suffisent pour savoir ce qu’il coûterait.', en: 'It is waiting for your project. Six questions are enough to know what it would cost.' },
  amarrer: { fr: 'Amarrer mon projet', en: 'Moor my project' },
} satisfies Record<string, L>

/** Les deux portes : les réponses mènent droit au bon endroit des pages Particuliers et Professionnels. */
export const portes = {
  titre: { fr: ['Deux\nportes,', 'la même\neau.'], en: ['Two\ngates,', 'one\nriver.'] },
  cotes: [
    { route: 'particuliers', cle: 'projet', titre: { fr: 'Pour moi', en: 'For myself' }, texte: { fr: 'Un petit projet se traite comme un grand. Il est seulement plus court.', en: 'A small project gets the same care as a big one. It is just shorter.' }, liste: [
      ['travail', { fr: 'Présenter mon travail', en: 'Show my work' }], ['emploi', { fr: 'Chercher un emploi', en: 'Look for a job' }], ['evenement', { fr: 'Préparer un événement', en: 'Plan an event' }], ['activite', { fr: 'Lancer mon activité', en: 'Start my business' }], ['vente', { fr: 'Vendre en ligne', en: 'Sell online' }], ['temps', { fr: 'Gagner du temps', en: 'Save time' }], ['idee', { fr: 'Une idée différente', en: 'Something else entirely' }],
    ] },
    { route: 'professionnels', cle: 'metier', titre: { fr: 'Pour mon activité', en: 'For my business' }, texte: { fr: 'Choisissez votre métier : on vous montre une journée où l’eau coule toute seule.', en: 'Pick your trade: we show you a day when the water runs by itself.' }, liste: [
      ['restaurant', { fr: 'Restaurant', en: 'Restaurant' }], ['immobilier', { fr: 'Agence immobilière', en: 'Estate agency' }], ['hotel', { fr: 'Hôtel', en: 'Hotel' }], ['commerce', { fr: 'Commerce', en: 'Shop' }], ['artisan', { fr: 'Artisan', en: 'Tradesperson' }], ['consultant', { fr: 'Consultant', en: 'Consultant' }], ['coach', { fr: 'Coach', en: 'Coach' }], ['medical', { fr: 'Cabinet médical', en: 'Medical practice' }], ['creative', { fr: 'Agence créative', en: 'Creative agency' }], ['ecommerce', { fr: 'E-commerce', en: 'Online retail' }], ['startup', { fr: 'Startup', en: 'Startup' }], ['independant', { fr: 'Indépendant', en: 'Freelancer' }],
    ] },
  ],
} satisfies { titre: Record<'fr' | 'en', [string, string]>; cotes: { route: Route; cle: string; titre: L; texte: L; liste: [string, L][] }[] }

/** Les prix : trois exemples calculés par lib/prix.ts, jamais écrits à la main. */
export const prix = {
  cuivre: { fr: 'En cuivre, ce qui se paie une fois.', en: 'In copper, what you pay once.' },
  eau: { fr: 'En eau, ce qui revient chaque mois.', en: 'In water, what comes back every month.' },
  colonnes: { quoi: { fr: 'Par exemple', en: 'For example' }, cuivre: { fr: 'Une fois', en: 'Once' }, eau: { fr: 'Chaque mois', en: 'Every month' }, temps: { fr: 'Durée', en: 'Time' } },
  rien: { fr: 'rien', en: 'nothing' },
  partir: { fr: 'Partir de là', en: 'Start from here' },
  tout: { fr: 'Voir tous les prix', en: 'See all prices' },
  exemples: [
    { nom: { fr: 'Le portfolio d’une étudiante', en: 'A student’s portfolio' }, detail: { fr: 'Quatre pages, ses travaux, un moyen de la joindre.', en: 'Four pages, her work, a way to reach her.' }, choix: { profil: 'particulier', projets: ['portfolio'], pages: 4 } },
    { nom: { fr: 'Le site d’un restaurant', en: 'A restaurant’s website' }, detail: { fr: 'Cinq pages, la réservation, et un bon référencement.', en: 'Five pages, online booking, and solid SEO.' }, choix: { profil: 'entreprise', projets: ['site'], pages: 5, fonctions: ['reservation', 'seo'] } },
    { nom: { fr: 'L’assistant d’un artisan', en: 'A tradesperson’s assistant' }, detail: { fr: 'Il répond aux clients, puis range la demande dans le bon tableau.', en: 'It answers customers, then files the request in the right sheet.' }, choix: { profil: 'independant', projets: ['assistant', 'automatisation'] } },
  ],
} satisfies Record<string, unknown> & { exemples: { nom: L; detail: L; choix: Partial<Choix> }[] }

/** Le déroulement : quatre écluses. À chacune, ce que vous faites et ce que nous faisons. */
export const ecluses = {
  titre: { fr: 'Quatre écluses,\net vous y êtes.', en: 'Four locks,\nand you’re there.' },
  vous: { fr: 'Vous', en: 'You' }, nous: { fr: 'Nous', en: 'Us' },
  etapes: [
    { nom: { fr: 'Raconter', en: 'Tell' }, vous: { fr: 'Vous racontez, avec vos mots. Aucun dossier à préparer.', en: 'You tell us, in your own words. No brief to prepare.' }, nous: { fr: 'On pose des questions, puis on écrit un devis ligne par ligne.', en: 'We ask questions, then write a quote line by line.' } },
    { nom: { fr: 'Dessiner', en: 'Draw' }, vous: { fr: 'Vous choisissez une direction, et vous la discutez.', en: 'You choose a direction, and argue with it.' }, nous: { fr: 'On dessine, on montre tôt, on jette ce qui ne va pas.', en: 'We draw, show early, and throw away what doesn’t work.' } },
    { nom: { fr: 'Bâtir', en: 'Build' }, vous: { fr: 'Vous suivez le chantier sur une adresse privée, depuis votre téléphone.', en: 'You follow the work at a private address, from your phone.' }, nous: { fr: 'On code, on relie, on essaie sur de vrais appareils.', en: 'We code, connect, and test on real devices.' } },
    { nom: { fr: 'Ouvrir la vanne', en: 'Open the valve' }, vous: { fr: 'Vous vérifiez, puis vous dites oui. Rien ne sort sans vous.', en: 'You check, then you say yes. Nothing goes out without you.' }, nous: { fr: 'On met en ligne, et on vous apprend à vous en servir.', en: 'We put it online, and teach you how to use it.' } },
  ],
} satisfies Record<string, unknown>

/** La preuve : mesurée par le navigateur du visiteur, jamais écrite à la main. */
export const preuve = {
  titre: { fr: 'Vous êtes en train\nde l’essayer.', en: 'You are testing it\nright now.' },
  texte: { fr: 'Notre meilleure démonstration, c’est cette page. Voici ce que votre navigateur vient de mesurer, sur votre appareil, à l’instant.', en: 'This page is our best demonstration. Here is what your browser has just measured, on your device, this very second.' },
  attente: { fr: 'pas de mesure', en: 'no reading' },
  mesures: {
    affichage: { fr: 'Premier affichage', en: 'First paint' }, poids: { fr: 'Reçu depuis l’arrivée', en: 'Received so far' }, images: { fr: 'Images par seconde', en: 'Frames per second' },
    sauts: { fr: 'Sauts de mise en page', en: 'Layout shift' }, tiers: { fr: 'Appels à d’autres sites', en: 'Calls to other sites' }, cookies: { fr: 'Cookies posés', en: 'Cookies set' },
  },
  demonter: { fr: 'Démonter cette page', en: 'Take this page apart' }, coulisses: { fr: 'Comment c’est fait', en: 'How it is made' }, labo: { fr: 'Entrer au labo', en: 'Enter the lab' },
} satisfies Record<string, unknown>
