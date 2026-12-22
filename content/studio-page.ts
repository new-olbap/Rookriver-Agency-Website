import type { L } from '@/lib/i18n'
import type { NomIcone } from '@/components/Icone'

/** Textes de la page « Le studio ». L'équipe, elle, se remplit dans content/studio.ts. */
export const page = {
  titre: { fr: 'Le studio : notre méthode et nos règles', en: 'The studio: how we work and our house rules' },
  description: { fr: 'Pourquoi ce nom, comment un projet se déroule, les règles que nous suivons et que vous pouvez vérifier sur ce site même.', en: 'Why the name, how a project unfolds, and the house rules we follow, which you can check on this very site.' },
} satisfies Record<string, L>

/** Le titre de la page, en trois morceaux posés sur la pierre, dans l'eau, puis à cheval sur la berge. */
export const nom = {
  rook: { fr: ['Rook,', 'la tour.'], en: ['Rook,', 'the tower.'] },
  river: { fr: ['River,', 'l’eau.'], en: ['River,', 'the water.'] },
  ensemble: { fr: ['En français, cela', 'fait un château d’eau.'], en: ['Put them together:', 'you get a water tower.'] },
  chapo: { fr: 'Un studio qui bâtit des sites, des assistants IA et des identités, et qui automatise le travail qui se répète. Pour une personne seule comme pour une entreprise.', en: 'A studio that builds websites, AI assistants and identities, and automates the work that keeps repeating. For one person or a whole company.' },
  court: { fr: 'Des sites, des assistants IA et des automatisations, pour les gens comme pour les entreprises.', en: 'Websites, AI assistants and automation, for people and for companies.' },
  prix: { fr: 'Voir les prix', en: 'See the prices' },
  /** affiché tant que content/studio.ts n'a pas de raison sociale */
  manque: { fr: 'Les noms, l’adresse et le numéro d’entreprise seront affichés avant la mise en ligne.', en: 'Names, address and company number will be shown before launch.' },
}

export const berge = {
  poignee: { fr: 'Position de la berge, entre la pierre et l’eau', en: 'Position of the riverbank, between stone and water' },
  geste: { fr: 'Poussez la berge', en: 'Push the bank' },
  curseur: { fr: 'Pousser', en: 'Push' },
  reglages: { fr: 'Placer la berge', en: 'Place the bank' },
  etats: [
    { b: .94, nom: { fr: 'Tout en pierre', en: 'All stone' }, dit: { fr: 'Tout est structure. C’est solide, et plus rien ne bouge.', en: 'Everything is structure. Solid, and nothing moves any more.' } },
    { b: .5, nom: { fr: 'La maison', en: 'The house' }, dit: { fr: 'Au milieu, c’est la maison : une moitié tient, l’autre circule.', en: 'In the middle is the house: one half holds, the other half flows.' } },
    { b: .06, nom: { fr: 'Tout en eau', en: 'All water' }, dit: { fr: 'Tout coule. C’est souple, et rien ne tient debout.', en: 'Everything flows. Supple, and nothing stands up.' } },
  ],
  paires: [
    {
      rook: { t: { fr: 'La tour va tout droit.', en: 'A rook moves in straight lines.' }, p: { fr: '« Rook » est le nom anglais de la tour aux échecs. C’est la part de structure : un plan, un budget, des pages qui ont chacune une raison d’être là. Ce qu’on trace au début sert jusqu’à la fin.', en: 'It is the chess piece that never cuts a corner. That is our structural half: a plan, a budget, and pages that each have a reason to exist. What we draw at the start still serves at the end.' } },
      river: { t: { fr: 'La rivière fait le tour.', en: 'A river finds its way.' }, p: { fr: '« River » veut dire rivière. C’est la part de mouvement : une demande arrive, la suite s’enchaîne sans qu’on la pousse. Et quand votre métier change, le lit se déplace avec lui.', en: 'That is our moving half: a request comes in and the rest follows without anyone pushing. When your trade changes, the riverbed shifts with it.' } },
    },
    {
      rook: { t: { fr: 'On écrit avant de dessiner.', en: 'We write before we draw.' }, p: { fr: 'Les pages, les mots et le prix sont posés noir sur blanc. Un désaccord sur une feuille se règle en une phrase. Sur un site fini, il faut tout démonter.', en: 'Pages, words and price go down in black and white. A disagreement on paper takes one sentence to settle. On a finished site, you take the whole thing apart.' } },
      river: { t: { fr: 'On montre avant d’avoir fini.', en: 'We show it before it is done.' }, p: { fr: 'Vous voyez le travail encore mou, quand une remarque le déplace sans rien casser. Un avis à mi-chemin vaut mieux qu’une surprise à l’arrivée.', en: 'You see the work while it is still soft, when a remark can move it without breaking anything. An opinion halfway beats a surprise at the end.' } },
    },
    {
      rook: { t: { fr: 'Un site doit tenir.', en: 'A site has to stand.' }, p: { fr: 'Il s’ouvre sur un vieux téléphone, se lit sans les images et se répare sans tout refaire. À choisir, nous prenons l’outil ordinaire que quelqu’un d’autre saura reprendre.', en: 'It opens on an old phone, reads without its pictures and can be repaired without starting again. Given the choice, we take the ordinary tool that somebody else could pick up.' } },
      river: { t: { fr: 'Le travail doit passer.', en: 'Work has to get through.' }, p: { fr: 'Recopier une adresse, relancer une facture, ranger un message : un geste qui se répète peut souvent se faire sans vous. La décision, elle, vous revient toujours.', en: 'Copying an address, chasing an invoice, filing a message: a gesture that repeats can often happen without you. The decision always comes back to you.' } },
    },
  ],
}

export type Etape = { verbe: L; nous: L; vous: L }
export const descente = {
  titre: { fr: 'Un projet entre par le haut', en: 'A project comes in at the top' },
  chapo: { fr: 'L’eau traverse la tour étage par étage. À chacun, voici ce que nous faisons, et ce que vous avez sous les yeux.', en: 'The water crosses the tower floor by floor. On each one, here is what we do, and what you have in front of you.' },
  voyez: { fr: 'Ce que vous voyez', en: 'What you see' },
  etapes: [
    { verbe: { fr: 'Écouter', en: 'Listen' }, nous: { fr: 'Nous posons des questions simples, et nous notons vos réponses avec vos mots. Si votre idée est encore floue, c’est le bon moment pour en parler.', en: 'We ask simple questions and write the answers down in your words. If the idea is still vague, this is the right time to talk about it.' }, vous: { fr: 'Une page de notes. Vous la corrigez, elle devient la base du devis.', en: 'One page of notes. You correct it, and it becomes the basis of the quote.' } },
    { verbe: { fr: 'Dessiner', en: 'Draw' }, nous: { fr: 'D’abord le plan, en traits, pour décider de l’ordre des choses. Ensuite une vraie page, avec ses couleurs et son texte définitif.', en: 'First the plan, in plain lines, to settle what goes where. Then one real page, with its colours and its final words.' }, vous: { fr: 'Le plan et la page, côte à côte. Rien ne se construit avant votre accord.', en: 'The plan and the page, side by side. Nothing gets built until you agree.' } },
    { verbe: { fr: 'Bâtir', en: 'Build' }, nous: { fr: 'Les pages se montent l’une après l’autre, puis se vérifient au téléphone, au clavier et sur une connexion lente.', en: 'The pages go up one after another, then get checked on a phone, with a keyboard and on a slow connection.' }, vous: { fr: 'Une adresse privée où le site grandit. Vous y passez quand vous voulez.', en: 'A private address where the site is growing. Drop by whenever you like.' } },
    { verbe: { fr: 'Ouvrir la vanne', en: 'Open the valve' }, nous: { fr: 'Le site passe à votre adresse, les automatisations démarrent. Nous restons à côté pendant que l’eau arrive.', en: 'The site moves to your address and the automations start. We stand by while the water comes in.' }, vous: { fr: 'Votre site en ligne, et la liste des accès. À quel nom : c’est écrit dans le devis.', en: 'Your site online, and the list of accounts. Whose name they are in is written in the quote.' } },
    { verbe: { fr: 'Rester', en: 'Stay' }, nous: { fr: 'Un site vit : il faut des mises à jour, des retouches, parfois une réparation. Ce que nous suivons, et pour combien, est écrit dans le devis.', en: 'A site is alive: it needs updates, touch-ups, sometimes a repair. What we look after, and for how much, is written in the quote.' }, vous: { fr: 'Une adresse pour demander. Et si vous préférez continuer sans nous, vous avez déjà la liste des accès.', en: 'One address for requests. And if you would rather carry on without us, you already have the list of accounts.' } },
  ] satisfies Etape[],
  notes: { fr: ['Qui doit vous trouver ?', 'Qu’est-ce que vous refaites tous les jours ?', 'Que refusez-vous absolument ?', 'Combien pouvez-vous y mettre ?'], en: ['Who needs to find you?', 'What do you redo every single day?', 'What do you absolutely refuse?', 'How much can you put into it?'] },
  notesTitre: { fr: 'Les quatre premières questions', en: 'The first four questions' },
  plan: { fr: 'Dessin d’exemple : à gauche le plan en traits, à droite la page finie.', en: 'Example drawing: the line plan on the left, the finished page on the right.' },
  chantier: { fr: 'Dessin d’exemple : une page en cours de montage dans une fenêtre de navigateur.', en: 'Example drawing: a page being assembled in a browser window.' },
  ouvrir: { fr: 'Ouvrir la vanne', en: 'Open the valve' },
  refermer: { fr: 'Refermer la vanne', en: 'Close the valve' },
  fermee: { fr: 'Pour l’instant, l’étage du dessous est à sec.', en: 'For now, the floor below is dry.' },
  ouverte: { fr: 'L’eau passe. Elle arrive en bas.', en: 'The water is through, and on its way down.' },
}

export type Preuve = 'suivi' | 'prix' | 'mouvement' | 'projets' | 'clavier'
export const regles = {
  titre: { fr: 'Des règles qui se vérifient ici', en: 'Rules you can check right here' },
  chapo: { fr: 'Une conviction que personne ne peut vérifier ne vaut pas grand-chose. Chacune des nôtres a son bouton.', en: 'A conviction nobody can check is not worth much. Each of ours comes with a button.' },
  liste: [
    { id: 'suivi', t: { fr: 'Ce site ne vous suit pas.', en: 'This site does not follow you.' }, geste: { fr: 'Compter les cookies', en: 'Count the cookies' }, refaire: { fr: 'Recompter', en: 'Count again' } },
    { id: 'prix', t: { fr: 'Les prix sont écrits.', en: 'Prices are written down.' }, geste: { fr: 'Montrer un prix', en: 'Show a price' }, refaire: { fr: 'En montrer un autre', en: 'Show another one' } },
    { id: 'projets', t: { fr: 'Un projet inventé est annoncé comme tel.', en: 'An invented project says so.' }, geste: { fr: 'Trier nos projets', en: 'Sort our projects' }, refaire: { fr: 'Remélanger', en: 'Shuffle them again' } },
    { id: 'mouvement', t: { fr: 'Rien ne bouge si vous préférez que rien ne bouge.', en: 'Nothing moves if you would rather it did not.' }, geste: { fr: 'Couper le mouvement', en: 'Stop the motion' }, refaire: { fr: 'Remettre le mouvement', en: 'Bring the motion back' } },
    { id: 'clavier', t: { fr: 'Tout s’atteint sans souris.', en: 'You can reach everything without a mouse.' }, geste: { fr: 'Ouvrir la barre de recherche', en: 'Open the search bar' }, refaire: { fr: 'Rouvrir la barre de recherche', en: 'Open the search bar again' } },
  ] satisfies { id: Preuve; t: L; geste: L; refaire: L }[],
  cookies: { fr: ['cookie lisible par cette page', 'cookies lisibles par cette page'], en: ['cookie this page can read', 'cookies this page can read'] },
  tiers: { fr: ['fichier chargé depuis un autre site', 'fichiers chargés depuis un autre site'], en: ['file loaded from another site', 'files loaded from another site'] },
  appareil: { fr: ['ligne gardée sur votre appareil, jamais envoyée', 'lignes gardées sur votre appareil, jamais envoyées'], en: ['line kept on your device, never sent', 'lines kept on your device, never sent'] },
  voirPrix: { fr: 'Tous les tarifs', en: 'All prices' },
  voirProjets: { fr: 'Voir les projets', en: 'See the projects' },
  immobile: { fr: 'Plus rien ne bouge, sur tout le site. Votre choix est gardé sur cet appareil.', en: 'Nothing moves any more, anywhere on the site. Your choice is kept on this device.' },
  mobile: { fr: 'Le mouvement est revenu.', en: 'The motion is back.' },
  touches: { fr: 'Au clavier, c’est Ctrl et K, ou ⌘ et K sur Mac. Échap referme.', en: 'On a keyboard, press Ctrl and K, or ⌘ and K on a Mac. Escape closes it.' },
}

export const equipePage = { titre: { fr: 'Les gens de la maison', en: 'The people in the house' } }

export const ambitions = {
  titre: { fr: 'Ce qui n’est pas encore bâti', en: 'What is not built yet' },
  chapo: { fr: 'Voici ce que nous aimerions devenir. Ce sont des souhaits, pas des promesses, et rien de ceci n’entre dans un devis.', en: 'Here is what we would like to become. These are wishes, not promises, and none of it goes into a quote.' },
  liste: [
    { fr: 'Remplacer nos concepts, un par un, par de vrais projets que nous aurons le droit de raconter.', en: 'Replace our concepts, one by one, with real projects we are allowed to tell you about.' },
    { fr: 'Faire des sites qu’on répare au bout de dix ans, au lieu de les jeter au bout de trois.', en: 'Make sites that get repaired after ten years, instead of thrown away after three.' },
  ] satisfies L[],
  /** {reels} et {concepts} sont comptés dans content/projets.ts */
  aujourdhui: { fr: 'Aujourd’hui : {reels} outils réels terminés, {concepts} concepts annoncés comme tels, et ce site.', en: 'Today: {reels} real, finished tools, {concepts} concepts labelled as such, and this site.' },
}

export const choix = {
  titre: { fr: 'Et chez vous, qu’est-ce qui manque ?', en: 'And what is missing at your place?' },
  aide: { fr: 'Placez la berge une dernière fois, chez vous cette fois.', en: 'Place the bank one last time. Yours, this time.' },
  nom: { fr: 'Ce qui vous manque, du solide au courant', en: 'What you are missing, from solid ground to flow' },
  solide: { fr: 'Du solide', en: 'Solid ground' },
  courant: { fr: 'Du courant', en: 'Flow' },
  reponses: [
    { projets: ['site'], icone: 'site', t: { fr: 'On vous cherche et on ne vous trouve pas, ou mal. Commencez par le site.', en: 'People look for you and cannot find you, or find an old page. Start with the site.' } },
    { projets: ['site', 'automatisation'], icone: 'panier', t: { fr: 'Il vous faut une adresse, et de l’aide derrière. Le site reçoit, l’automatisation range.', en: 'You need an address, and some help behind it. The site receives, the automation files.' } },
    { projets: ['automatisation'], icone: 'auto', t: { fr: 'Les demandes arrivent, c’est la suite qui vous noie. Commencez par une seule tâche.', en: 'Requests do come in. It is what follows that swamps you. Start with a single task.' } },
  ] as { projets: ('site' | 'automatisation')[]; icone: NomIcone; t: L }[],
  estimer: { fr: 'Partir de cette base', en: 'Start from here' },
  prixUneFois: { fr: 'à la construction', en: 'to build' },
  prixMois: { fr: 'par mois', en: 'a month' },
}
