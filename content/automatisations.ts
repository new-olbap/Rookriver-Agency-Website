import type { L } from '@/lib/i18n'

/** Textes de la page Automatisations. La logique des bassins est dans components/automatisations/traiter.ts. */
export const page: { titre: L; description: L } = {
  titre: { fr: 'Automatisation de vos tâches répétées', en: 'Automation for your repeated tasks' },
  description: { fr: 'Ranger une demande, répondre, caler un rendez-vous, relancer une facture. Essayez une automatisation en direct, puis calculez le temps qu’elle vous rendrait.', en: 'Filing an enquiry, replying, booking a visit, chasing an invoice. Try a live automation, then work out the time it would give you back.' },
}

export const ouverture = {
  porter: { fr: ['Vous portez', 'l’eau au seau.'], en: ['You carry water', 'by the bucket.'] } as L<string[]>,
  ouvrir: { fr: ['Ouvrons', 'la vanne.'], en: ['Let’s open', 'the valve.'] } as L<string[]>,
  chapo: { fr: 'Une automatisation, c’est une tâche répétée qui se fait sans vous : ranger une demande, préparer une réponse, relancer une facture. Pour les indépendants, les commerces et les PME, sans refaire leur site.', en: 'An automation is a repeated task that gets done without you: filing an enquiry, drafting a reply, chasing an invoice. For freelancers, shops and small companies, without rebuilding their website.' },
  court: { fr: 'Une tâche répétée qui se fait sans vous. Pour les indépendants, commerces et équipes. Dès', en: 'A repeated task that gets done without you. For freelancers, shops and teams. From' },
  prix: { fr: ['Pour une tâche, comptez', ', payés une fois. Puis', 'par mois.'], en: ['For one task, allow', ', paid once. Then', 'a month.'] } as L<string[]>,
  essayer: { fr: 'Envoyer une demande d’essai', en: 'Send a test enquiry' },
  estimer: { fr: 'Estimer la mienne', en: 'Estimate mine' },
  vanne: { fr: 'Vanne', en: 'Valve' },
  tournez: { fr: 'Tournez la vanne', en: 'Turn the valve' },
  fermee: { fr: 'Fermée : quelqu’un porte.', en: 'Closed: someone has to carry.' },
  entre: { fr: 'Ça commence à couler.', en: 'It is starting to flow.' },
  ouverte: { fr: 'Ouverte : il se repose.', en: 'Open: he can rest.' },
  aide: { fr: 'Faites tourner la roue, touchez-la, ou utilisez les flèches du clavier.', en: 'Turn the wheel, tap it, or use the arrow keys.' },
  scene: { fr: 'La tour en cuivre, ouverte à son premier étage : une roue à aubes, des engrenages et une chaîne à godets.', en: 'The copper tower, open at its first floor: a water wheel, gears and a chain of buckets.' },
}

export const canal = {
  titre: { fr: 'Une demande arrive.\nVous n’y touchez pas.', en: 'An enquiry comes in.\nYou don’t touch it.' },
  chapo: { fr: 'Voici une vraie automatisation, en petit. Écrivez une demande, puis regardez ce que chaque bassin en fait. Tout se passe dans votre navigateur : aucun message n’est envoyé, rien n’est gardé.', en: 'Here is a real automation, in miniature. Write an enquiry, send it down, and watch what each pool does with it. Everything happens in your browser: no message is sent, nothing is kept.' },
  lettre: { fr: 'La demande', en: 'The enquiry' },
  exemple: { fr: 'C’est un exemple. Changez ce que vous voulez.', en: 'This is an example. Change anything you like.' },
  champs: {
    nom: { fr: 'Nom', en: 'Name' }, message: { fr: 'Message', en: 'Message' }, budget: { fr: 'Budget', en: 'Budget' }, date: { fr: 'Date souhaitée', en: 'Preferred date' },
  },
  facultatif: { fr: 'facultatif', en: 'optional' },
  modeles: { fr: 'Essayer avec', en: 'Try it with' },
  lancer: { fr: 'Lancer la demande', en: 'Send it down' },
  pause: { fr: 'Arrêter l’eau', en: 'Stop the water' },
  reprendre: { fr: 'Rouvrir l’eau', en: 'Let it run' },
  pas: { fr: 'Bassin suivant', en: 'Next pool' },
  rejouer: { fr: 'Rejouer', en: 'Play again' },
  corriger: { fr: 'Changer la demande', en: 'Change the enquiry' },
  dIci: { fr: 'Rejouer à partir d’ici', en: 'Play again from here' },
  vitesse: { fr: 'Vitesse', en: 'Speed' },
  vitesses: { fr: ['Lente', 'Normale', 'Rapide'], en: ['Slow', 'Normal', 'Fast'] } as L<string[]>,
  capot: { fr: 'Voir sous le capot', en: 'Look under the bonnet' },
  capotTitre: { fr: 'Ce que ce bassin transmet au suivant', en: 'What this pool hands to the next one' },
  piste: { fr: 'Le canal et ses huit bassins, à faire défiler', en: 'The canal and its eight pools, scrollable' },
  vide: { fr: 'Le premier bassin n’a rien reçu. Écrivez un message, même court.', en: 'The first pool received nothing. Write a message, even a short one.' },
  rien: { fr: 'Rien n’est encore arrivé dans ce bassin. Lancez la demande pour le remplir.', en: 'Nothing has reached this pool yet. Send the enquiry down to fill it.' },
  entre: { fr: 'Ce qui entre', en: 'What goes in' }, sorti: { fr: 'Ce qui sort', en: 'What comes out' }, regle: { fr: 'La règle', en: 'The rule' },
  change: { fr: 'Réglage changé.', en: 'Setting changed.' },
  fini: { fr: 'La demande est traitée.', en: 'The enquiry is dealt with.' },
  finTexte: { fr: 'Il vous reste à relire la réponse et à cliquer sur « envoyer ». Ici, rien n’est parti : c’était un essai.', en: 'All that is left is to read the reply and press “send”. Here, nothing has gone out: it was a test.' },
  finHumain: { fr: 'La machine n’a pas compris ce que voulait cette personne. Elle ne devine pas : elle vous passe le message.', en: 'The machine could not tell what this person wanted. It does not guess: it hands you the message.' },
  finChiffres: { fr: 'Calculer mon temps rendu', en: 'Work out my time back' },
  sansjs: { fr: 'L’essai a besoin de JavaScript. Voici ce que fait chaque bassin, dans l’ordre.', en: 'The trial needs JavaScript. Here is what each pool does, in order.' },
}

export type Demande = { nom: string; message: string; budget: string; date: string }
/** Numéros et adresses réservés aux exemples : ils n’appartiennent à personne. */
export const modeles: { nom: L; demande: L<Demande> }[] = [
  { nom: { fr: 'une demande de prix', en: 'a price request' }, demande: {
    fr: { nom: 'Claire Martin', message: 'Bonjour, je refais ma terrasse, 24 m² en bois. Pouvez-vous passer voir et me donner un prix ? J’aimerais que ce soit fini pour le 20 juin. Je suis au 06 39 98 12 34 ou claire@example.com.', budget: '3 500 €', date: '' },
    en: { nom: 'Claire Martin', message: 'Hello, I am redoing my deck, 24 m² in timber. Could you come and have a look and give me a price? I would like it finished by 20 June. I am on 07700 900123 or claire@example.com.', budget: '€3,500', date: '' } } },
  { nom: { fr: 'une urgence', en: 'an emergency' }, demande: {
    fr: { nom: 'Karim', message: 'Urgent, la chaudière est en panne depuis ce matin et on a un bébé. Il faudrait passer demain. Appelez-moi au 06 39 98 56 78.', budget: '', date: '' },
    en: { nom: 'Karim', message: 'Urgent, the boiler broke down this morning and we have a baby. Someone needs to come tomorrow. Call me on 07700 900456.', budget: '', date: '' } } },
  { nom: { fr: 'un message flou', en: 'a vague message' }, demande: {
    fr: { nom: '', message: 'Bonjour, je vous écris suite à notre discussion de l’autre jour. Dites-moi. Merci !', budget: '', date: '' },
    en: { nom: '', message: 'Hi, just writing after our chat the other day. Let me know. Thanks!', budget: '', date: '' } } },
]

export const mots = {
  categories: {
    prix: { fr: 'Demande de prix', en: 'Price request' }, panne: { fr: 'Problème à régler', en: 'Something to fix' }, rdv: { fr: 'Rendez-vous', en: 'Appointment' },
    facture: { fr: 'Facture', en: 'Invoice' }, autre: { fr: 'À lire par quelqu’un', en: 'Needs a human' },
  },
  montant: { fr: 'Montant', en: 'Amount' }, date: { fr: 'Pour le', en: 'By' }, telephone: { fr: 'Téléphone', en: 'Phone' }, email: { fr: 'E-mail', en: 'Email' }, urgence: { fr: 'Urgence', en: 'Urgent' },
  oui: { fr: 'oui', en: 'yes' }, non: { fr: 'non', en: 'no' }, absent: { fr: 'pas trouvé', en: 'not found' },
  sansNom: { fr: 'Sans nom', en: 'No name given' },
  prioritaire: { fr: 'Prioritaire', en: 'Priority' }, normal: { fr: 'Dans l’ordre d’arrivée', en: 'In order of arrival' },
  suivi: { fr: 'Suivi par', en: 'Handled by' }, source: { fr: 'Vient de', en: 'Came from' }, aCompleter: { fr: 'à compléter', en: 'to complete' },
  brouillon: { fr: 'Brouillon, à relire', en: 'Draft, for you to read' },
  exemples: { fr: 'Chiffres d’exemple, plus votre demande', en: 'Example figures, plus your enquiry' },
  previenOui: { fr: 'Vous êtes prévenu tout de suite.', en: 'You are told straight away.' }, previenNon: { fr: 'Pas d’alerte : c’est dans le résumé du soir.', en: 'No alert: it goes in the evening summary.' },
  gagne: { fr: 'gagnées, estimation', en: 'saved, estimated' },
}

export type Reglages = { source: 'site' | 'courriel' | 'reseaux'; manque: 'demander' | 'laisser'; seuil: number; suivi: 'vous' | 'accueil' | 'atelier'; ton: 'chaleureux' | 'direct' | 'soutenu'; creneau: number; alerte: 'toujours' | 'priorite' | 'jamais'; main: number }
export const reglagesDepart: Reglages = { source: 'site', manque: 'demander', seuil: 2000, suivi: 'vous', ton: 'chaleureux', creneau: 30, alerte: 'priorite', main: 12 }

type Choix = { cle: keyof Reglages; nom: L; options: { v: string | number; nom: L }[] } | { cle: 'seuil' | 'main'; nom: L; min: number; max: number; pas: number; unite: 'euros' | 'minutes' }
export const bassins: { nom: L; but: L; regle: L; reglage: Choix }[] = [
  { nom: { fr: 'Reçoit la demande', en: 'Receives the enquiry' }, but: { fr: 'Attrape le message dès qu’il arrive, même la nuit.', en: 'Catches the message the moment it arrives, even at night.' },
    regle: { fr: 'Dès qu’un message arrive, noter qui, quand et d’où.', en: 'As soon as a message arrives, note who, when and where from.' },
    reglage: { cle: 'source', nom: { fr: 'Le message arrive par', en: 'The message comes through' }, options: [{ v: 'site', nom: { fr: 'le site', en: 'the website' } }, { v: 'courriel', nom: { fr: 'un e-mail', en: 'email' } }, { v: 'reseaux', nom: { fr: 'les réseaux sociaux', en: 'social media' } }] } },
  { nom: { fr: 'Repère l’important', en: 'Finds what matters' }, but: { fr: 'Trouve dans le texte le montant, la date, le téléphone, l’e-mail et l’urgence.', en: 'Picks the amount, date, phone number, email and urgency out of the text.' },
    regle: { fr: 'Chercher un nombre suivi de €, une date, un numéro, une adresse, et des mots comme « urgent ».', en: 'Look for a number next to €, a date, a phone number, an address, and words such as “urgent”.' },
    reglage: { cle: 'manque', nom: { fr: 'S’il manque une information', en: 'If something is missing' }, options: [{ v: 'demander', nom: { fr: 'la demander dans la réponse', en: 'ask for it in the reply' } }, { v: 'laisser', nom: { fr: 'laisser la case vide', en: 'leave the box empty' } }] } },
  { nom: { fr: 'Trie', en: 'Sorts' }, but: { fr: 'Décide de quoi il s’agit, et si ça presse.', en: 'Decides what it is about, and whether it is pressing.' },
    regle: { fr: 'Compter les mots de chaque sujet. Aucun mot connu : passer la main à quelqu’un. C’est prioritaire si le texte dit urgent, si la date est dans moins de trois jours, ou au-dessus du montant choisi.', en: 'Count the words for each subject. No known word: hand over to a person. It is a priority if the text says urgent, if the date is under three days away, or above the amount you set.' },
    reglage: { cle: 'seuil', nom: { fr: 'Prioritaire à partir de', en: 'Priority from' }, min: 500, max: 10000, pas: 500, unite: 'euros' } },
  { nom: { fr: 'Crée la fiche client', en: 'Creates the client file' }, but: { fr: 'Remplit la fiche, sans rien recopier.', en: 'Fills in the file, with no copying out.' },
    regle: { fr: 'Une personne, une fiche. Chaque information trouvée va dans sa case.', en: 'One person, one file. Everything found goes in its own box.' },
    reglage: { cle: 'suivi', nom: { fr: 'Confier la fiche à', en: 'Give the file to' }, options: [{ v: 'vous', nom: { fr: 'vous', en: 'you' } }, { v: 'accueil', nom: { fr: 'l’accueil', en: 'the front desk' } }, { v: 'atelier', nom: { fr: 'l’atelier', en: 'the workshop' } }] } },
  { nom: { fr: 'Prépare la réponse', en: 'Drafts the reply' }, but: { fr: 'Écrit un brouillon. C’est vous qui l’envoyez.', en: 'Writes a draft. You are the one who sends it.' },
    regle: { fr: 'Partir du modèle qui correspond au tri, y glisser les informations trouvées, ne jamais envoyer sans accord.', en: 'Start from the template that matches the subject, add what was found, never send without approval.' },
    reglage: { cle: 'ton', nom: { fr: 'Le ton', en: 'Tone' }, options: [{ v: 'chaleureux', nom: { fr: 'chaleureux', en: 'warm' } }, { v: 'direct', nom: { fr: 'direct', en: 'direct' } }, { v: 'soutenu', nom: { fr: 'soutenu', en: 'formal' } }] } },
  { nom: { fr: 'Propose un rendez-vous', en: 'Offers a time' }, but: { fr: 'Cherche trois créneaux libres avant la date demandée.', en: 'Looks for three free slots before the date requested.' },
    regle: { fr: 'Trois créneaux, un jour ouvré après l’autre, avant la date demandée. Tout de suite si c’est prioritaire.', en: 'Three slots, one working day after another, before the date requested. Soonest if it is a priority.' },
    reglage: { cle: 'creneau', nom: { fr: 'Un rendez-vous dure', en: 'An appointment lasts' }, options: [{ v: 15, nom: { fr: '15 minutes', en: '15 minutes' } }, { v: 30, nom: { fr: '30 minutes', en: '30 minutes' } }, { v: 60, nom: { fr: '1 heure', en: '1 hour' } }] } },
  { nom: { fr: 'Met à jour le tableau', en: 'Updates the board' }, but: { fr: 'Ajoute la demande au compte du mois, et vous prévient s’il le faut.', en: 'Adds the enquiry to this month’s count, and tells you if it needs to.' },
    regle: { fr: 'Ajouter un à la bonne colonne, puis prévenir selon le réglage.', en: 'Add one to the right row, then alert according to the setting.' },
    reglage: { cle: 'alerte', nom: { fr: 'Me prévenir', en: 'Alert me' }, options: [{ v: 'toujours', nom: { fr: 'à chaque demande', en: 'every time' } }, { v: 'priorite', nom: { fr: 'si c’est prioritaire', en: 'if it is a priority' } }, { v: 'jamais', nom: { fr: 'jamais', en: 'never' } }] } },
  { nom: { fr: 'Compte le temps gagné', en: 'Counts the time saved' }, but: { fr: 'Compare avec ce que cela vous prend à la main.', en: 'Compares with how long it takes you by hand.' },
    regle: { fr: 'Le temps à la main, moins deux minutes pour relire et envoyer. S’il faut répondre soi-même, on n’en compte que le tiers.', en: 'The time it takes by hand, minus two minutes to read and send. If you have to answer yourself, only a third is counted.' },
    reglage: { cle: 'main', nom: { fr: 'À la main, cela me prend', en: 'By hand, it takes me' }, min: 3, max: 40, pas: 1, unite: 'minutes' } },
]

export const calcul = {
  titre: { fr: 'Ce que vous versez.\nCe qui vous revient.', en: 'What you pour in.\nWhat comes back.' },
  chapo: { fr: 'Décrivez une seule tâche, celle qui vous agace. Changez les mots et les nombres soulignés.', en: 'Describe a single task, the one that annoys you. Change the underlined words and numbers.' },
  /** la phrase à trous : les champs se glissent entre les morceaux */
  phrase: { fr: ['Je dois', '. Cela arrive', 'fois par semaine et prend', 'minutes à chaque fois. Nous sommes', 'à le faire, et une heure de travail coûte', '€. Une machine peut en faire', '%.'], en: ['My task is', '. It comes up', 'times a week and takes', 'minutes each time. There are', 'of us doing it, and an hour of work costs', '€. A machine can do', '% of it.'] } as L<string[]>,
  champs: { tache: { fr: 'Type de tâche', en: 'Type of task' }, repetitions: { fr: 'Fois par semaine et par personne', en: 'Times a week, per person' }, minutes: { fr: 'Minutes à chaque fois', en: 'Minutes each time' }, personnes: { fr: 'Nombre de personnes', en: 'Number of people' }, taux: { fr: 'Coût d’une heure de travail, en euros', en: 'Cost of an hour of work, in euros' }, part: { fr: 'Part que la machine peut faire, en pour cent', en: 'Share the machine can do, in per cent' } },
  verbes: { factures: { fr: 'saisir des factures', en: 'entering invoices' }, courriels: { fr: 'répondre aux mêmes questions', en: 'answering the same questions' }, rendezvous: { fr: 'caler des rendez-vous', en: 'scheduling appointments' }, relances: { fr: 'relancer des clients', en: 'following up with clients' }, rapports: { fr: 'préparer des rapports', en: 'preparing reports' }, copie: { fr: 'recopier d’un logiciel à l’autre', en: 'copying between two programs' } },
  hypotheses: { fr: 'Trois hypothèses', en: 'Three scenarios' },
  noms: { prudente: { fr: 'Prudente', en: 'Cautious' }, moyenne: { fr: 'Moyenne', en: 'Middling' }, ambitieuse: { fr: 'Ambitieuse', en: 'Hopeful' } },
  detail: { prudente: { fr: 'Prix en haut de la fourchette, et la machine en fait un tiers de moins que prévu.', en: 'Top of the price range, and the machine does a third less than expected.' }, moyenne: { fr: 'Prix au milieu de la fourchette, et la part que vous avez indiquée.', en: 'Middle of the price range, with the share you entered.' }, ambitieuse: { fr: 'Prix en bas de la fourchette, et la machine en fait un peu plus que prévu.', en: 'Bottom of the price range, and the machine does slightly more than expected.' } },
  verse: { fr: 'Versé', en: 'Poured in' }, rendu: { fr: 'Revenu', en: 'Come back' },
  verseAide: { fr: 'mise en place, puis chaque mois', en: 'setup, then every month' }, renduAide: { fr: 'valeur du temps rendu', en: 'value of the time returned' },
  mois: { fr: 'Mois', en: 'Month' }, glisser: { fr: 'Avancer dans les mois', en: 'Move through the months' },
  equilibre: { fr: 'Équilibre', en: 'Break-even' },
  figure: { fr: 'Deux vases communicants, même échelle en euros : à gauche ce que vous avez versé, à droite la valeur du temps revenu.', en: 'Two linked vessels on the same scale in euros: on the left what you have paid, on the right the value of the time returned.' },
  tableau: { fr: 'Voir les 24 mois en tableau', en: 'See all 24 months as a table' },
  parAn: { fr: 'rendues par an', en: 'back every year' },
  lignes: { semaine: { fr: 'Par semaine', en: 'Per week' }, mois: { fr: 'Par mois', en: 'Per month' }, an: { fr: 'Par an', en: 'Per year' }, valeur: { fr: 'Valeur de ce temps, par an', en: 'Value of that time, per year' }, cout: { fr: 'Coût la première année', en: 'First-year cost' }, roi: { fr: 'Retour la première année', en: 'First-year return' }, mort: { fr: 'Point d’équilibre', en: 'Break-even point' } },
  explique: { fr: 'Touchez une ligne pour voir le calcul.', en: 'Tap a line to see the working.' },
  promesse: { fr: 'Ce n’est pas une promesse. C’est votre tâche, vos nombres et des multiplications. Le vrai gain se mesure après quelques semaines d’usage.', en: 'This is not a promise. It is your task, your numbers and some multiplication. The real gain is measured after a few weeks of use.' },
}

export const souvent = {
  titre: { fr: 'Ce que vos semaines avalent', en: 'What your weeks get swallowed by' },
  chapo: { fr: 'Neuf tâches qui reviennent dans presque tous les métiers, et ce qui se passe quand elles se font seules.', en: 'Nine tasks that come up in almost every trade, and what happens once they run themselves.' },
  taches: [
    { avant: { fr: 'Je réponds dix fois à la même question.', en: 'I answer the same question ten times.' }, apres: { fr: 'La réponse est prête. Vous relisez, vous envoyez.', en: 'The reply is ready. You read it, you send it.' }, sujet: { fr: 'E-mails', en: 'Email' } },
    { avant: { fr: 'Je cherche un créneau qui arrange tout le monde.', en: 'I hunt for a time that suits everyone.' }, apres: { fr: 'Le client choisit dans votre agenda, le rappel part la veille.', en: 'The client picks from your calendar, a reminder goes out the day before.' }, sujet: { fr: 'Rendez-vous', en: 'Appointments' } },
    { avant: { fr: 'J’oublie de rappeler ceux qui ont demandé un prix.', en: 'I forget to call back people who asked for a price.' }, apres: { fr: 'Trois jours sans réponse : on vous le rappelle, avec le dossier.', en: 'Three days with no answer: you get a nudge, with the file.' }, sujet: { fr: 'Prospects', en: 'Leads' } },
    { avant: { fr: 'Je relance les factures le dimanche soir.', en: 'I chase invoices on Sunday evenings.' }, apres: { fr: 'La relance polie part à la date prévue, et s’arrête au paiement.', en: 'A polite reminder goes out on time, and stops once you are paid.' }, sujet: { fr: 'Factures', en: 'Invoices' } },
    { avant: { fr: 'Je recopie les coordonnées dans mon fichier.', en: 'I copy contact details into my spreadsheet.' }, apres: { fr: 'La fiche se crée toute seule, sans doublon.', en: 'The file creates itself, with no duplicates.' }, sujet: { fr: 'Fichier clients', en: 'Client records' } },
    { avant: { fr: 'Je publie la même annonce à quatre endroits.', en: 'I post the same notice in four places.' }, apres: { fr: 'Vous l’écrivez une fois, elle paraît partout où vous l’avez décidé.', en: 'You write it once, it appears everywhere you chose.' }, sujet: { fr: 'Réseaux sociaux', en: 'Social media' } },
    { avant: { fr: 'Je vérifie que les deux stocks disent la même chose.', en: 'I check that both stock lists agree.' }, apres: { fr: 'Une vente d’un côté, le stock baisse de l’autre.', en: 'A sale on one side, stock goes down on the other.' }, sujet: { fr: 'Synchronisation', en: 'Syncing' } },
    { avant: { fr: 'Je renomme et je range des documents.', en: 'I rename and file documents.' }, apres: { fr: 'Chaque document rejoint son dossier, avec le bon nom.', en: 'Each document goes to its folder, with the right name.' }, sujet: { fr: 'Administratif', en: 'Paperwork' } },
    { avant: { fr: 'Je fais le facteur entre deux logiciels.', en: 'I play postman between two programs.' }, apres: { fr: 'Ils se parlent directement. Vous n’êtes plus au milieu.', en: 'They talk to each other. You are no longer in the middle.' }, sujet: { fr: 'Connexions', en: 'Connections' } },
  ] as { avant: L; apres: L; sujet: L }[],
  outil: { fr: 'Pour relier vos logiciels entre eux, nous utilisons surtout n8n : un tableau de tuyauterie où chaque étape se voit, se vérifie et se débranche.', en: 'To connect your programs, we mostly use n8n: a plumbing board where every step can be seen, checked and unplugged.' },
  temoin: { fr: 'Celui-ci existe.\nIl compare, vous validez.', en: 'This one exists.\nIt compares, you approve.' },
}

export const garder = {
  titre: { fr: 'Là, gardez\nle seau.', en: 'Here, keep\nthe bucket.' },
  chapo: { fr: 'Tout ne gagne pas à couler tout seul. Voici ce que nous vous conseillerons de continuer à faire vous-même.', en: 'Not everything is better left to run. Here is what we will advise you to go on doing yourself.' },
  pierres: [
    { titre: { fr: 'Répondre à quelqu’un de fâché', en: 'Answering someone who is upset' }, texte: { fr: 'Une excuse automatique se sent tout de suite. La machine peut vous alerter en premier. Les mots doivent venir de vous.', en: 'People spot an automatic apology straight away. The machine can alert you first. The words should be yours.' } },
    { titre: { fr: 'Décider pour une personne', en: 'Deciding about a person' }, texte: { fr: 'Embaucher, refuser, accorder un délai. Un outil peut réunir le dossier, pas trancher.', en: 'Hiring, refusing, granting more time. A tool can gather the file, not settle the matter.' } },
    { titre: { fr: 'Ce qui arrive deux fois par an', en: 'What happens twice a year' }, texte: { fr: 'Le mettre en place coûterait plus cher que le faire. Notez la marche à suivre sur une page, cela suffit.', en: 'Setting it up would cost more than doing it. Write the steps down on one page, that is enough.' } },
    { titre: { fr: 'Ce que personne ne sait expliquer', en: 'What nobody can explain' }, texte: { fr: 'Si la règle change selon l’humeur, une machine fera n’importe quoi, vite. On clarifie d’abord, on automatise ensuite, parfois jamais.', en: 'If the rule changes with the mood, a machine will do nonsense, fast. Clear it up first, automate later, sometimes never.' } },
  ] as { titre: L; texte: L }[],
}

export const methode = {
  titre: { fr: 'On ouvre par quarts de tour.', en: 'We open it a quarter turn at a time.' },
  duree: { fr: ['Pour une seule tâche, comptez', '. La durée exacte est écrite dans le devis.'], en: ['For a single task, allow', '. The exact time is written in the quote.'] } as L<string[]>,
  quarts: [
    { titre: { fr: 'Vous nous montrez', en: 'You show us' }, texte: { fr: 'Vous faites la tâche devant nous, comme d’habitude. On note chaque geste, chaque exception, et ce qui vous agace.', en: 'You do the task in front of us, as usual. We note every step, every exception, and what gets on your nerves.' } },
    { titre: { fr: 'On construit à côté', en: 'We build alongside' }, texte: { fr: 'L’automatisation tourne d’abord sur des copies. Vos clients ne reçoivent rien, vos fichiers ne bougent pas.', en: 'The automation first runs on copies. Your clients receive nothing, your files do not move.' } },
    { titre: { fr: 'Elle propose, vous validez', en: 'It suggests, you approve' }, texte: { fr: 'Elle prépare, vous dites oui ou non. On corrige les règles jusqu’à ce que vous n’ayez plus rien à reprendre.', en: 'It prepares, you say yes or no. We adjust the rules until there is nothing left for you to fix.' } },
    { titre: { fr: 'On ouvre en grand', en: 'We open it fully' }, texte: { fr: 'Elle travaille seule. Vous savez comment l’arrêter, et ce qui se passe en cas de panne est écrit dans le devis.', en: 'It works on its own. You know how to stop it, and what happens if it breaks is written in the quote.' } },
  ] as { titre: L; texte: L }[],
  avec: { fr: ['Vous avez compté', 'par an à récupérer sur une tâche.'], en: ['You counted', 'a year to win back on one task.'] } as L<string[]>,
  sans: { fr: 'Choisissez une seule tâche, celle qui revient le plus souvent. On commence par elle.', en: 'Pick a single task, the one that comes up most. We start there.' },
  attendre: { fr: 'D’après votre calcul, cette tâche peut attendre. Choisissez-en une qui revient plus souvent.', en: 'By your own numbers, this task can wait. Pick one that comes up more often.' },
  estimer: { fr: 'Estimer cette automatisation', en: 'Estimate this automation' },
  refaire: { fr: 'Refaire le calcul', en: 'Redo the numbers' },
}
