import type { L } from '../lib/i18n.ts'
import type { Choix } from '../lib/prix.ts'

/** Tout ce que dit la page « Professionnels ». Les scènes sont des exemples : aucun client, aucun résultat réel.
 *  Dans les messages, {nom} {n} {jour} {heure} {offre} {extra} {table} sont remplacés par ce que le visiteur a saisi. */
export const ids = ['independant', 'commerce', 'restaurant', 'immobilier', 'hotel', 'artisan', 'medical', 'consultant', 'coach', 'creative', 'ecommerce', 'startup'] as const
export type IdMetier = (typeof ids)[number]

export type Metier = {
  /** « J’ai … » */ un: L
  /** « Pour … » */ pour: L
  /** écrit sur la devanture */ enseigne: L
  /** couleurs du site d’exemple : fond, encre, accent */ teinte: [string, string, string]
  idee: L; fonctions: L<string[]>; autos: L<string[]>; ia: L; parcours: L
  prix: Pick<Choix, 'profil' | 'pages' | 'direction' | 'fonctions'>
  /** « Vous [geste] tant de fois par semaine » ; `part` : ce qu’une machine peut faire */
  temps: { geste: L; repetitions: number; minutes: number; part: number }
  simu: {
    accroche: L; bouton: L; offres: L<string[]>
    /** question posée avant les créneaux */ choisir: L; creneaux: L<string[]>
    n?: { nom: L; max: number; depart: number }
    extra: { nom: L; exemple: L; choix?: L<string[]> }; envoyer: L
    confirme: L; faits: L<string[]>; rappel: L; annule: L; avis: L; retour: L; reste: L
    /** tableau de bord : ce que comptent les barres, du lundi au samedi */ barres: { titre: L; valeurs: number[] }
  }
}

const matin: L<string[]> = { fr: ['9 h', '11 h', '14 h', '17 h'], en: ['9 am', '11 am', '2 pm', '5 pm'] }

export const metiers: Record<IdMetier, Metier> = {
  restaurant: {
    un: { fr: 'un restaurant', en: 'a restaurant' }, pour: { fr: 'un restaurant', en: 'a restaurant' }, enseigne: { fr: 'Restaurant', en: 'Restaurant' }, teinte: ['#f3e2d0', '#3a1408', '#a03d1c'],
    idee: { fr: 'La carte du jour en premier, la réservation à portée de pouce, le plan de la salle pour choisir sa table.', en: 'Today’s menu first, booking within reach of a thumb, and a floor plan to pick your own table.' },
    fonctions: { fr: ['Carte que vous changez depuis votre téléphone', 'Réservation table par table', 'Allergies demandées une fois, transmises en cuisine'], en: ['A menu you update from your phone', 'Booking table by table', 'Allergies asked once, passed on to the kitchen'] },
    autos: { fr: ['Rappel la veille, avec un bouton pour annuler', 'Table annulée remise en ligne aussitôt', 'Demande d’avis après le repas'], en: ['A reminder the day before, with a button to cancel', 'A cancelled table goes straight back online', 'A request for a review after the meal'] },
    ia: { fr: 'Un assistant répond aux questions qui coupent le service : parking, chaise haute, plats sans gluten. Il lit votre carte, il n’invente pas.', en: 'An assistant handles the questions that interrupt service: parking, high chairs, gluten-free dishes. It reads your menu and makes nothing up.' },
    parcours: { fr: 'Il a faim, il voit la carte, il prend la table près de la fenêtre. Personne ne vous appelle en plein service.', en: 'They’re hungry, they see the menu, they take the table by the window. Nobody has to ring you mid-service.' },
    prix: { profil: 'entreprise', pages: 4, direction: 'editorial', fonctions: ['reservation', 'cms', 'automatisation'] },
    temps: { geste: { fr: 'prenez une réservation au téléphone', en: 'take a booking over the phone' }, repetitions: 45, minutes: 3, part: .7 },
    simu: {
      accroche: { fr: 'Jeudi, il reste des tables.', en: 'There are still tables on Thursday.' }, bouton: { fr: 'Réserver une table', en: 'Book a table' }, offres: { fr: ['Entrées', 'Plats', 'Desserts'], en: ['Starters', 'Mains', 'Desserts'] },
      choisir: { fr: 'À quelle heure ?', en: 'What time?' }, creneaux: { fr: ['19 h', '20 h', '21 h', '22 h'], en: ['7 pm', '8 pm', '9 pm', '10 pm'] },
      n: { nom: { fr: 'Couverts', en: 'Guests' }, max: 6, depart: 2 }, extra: { nom: { fr: 'Une allergie ?', en: 'Any allergies?' }, exemple: { fr: 'Lait', en: 'Milk' }, choix: { fr: ['Aucune', 'Gluten', 'Lait', 'Fruits à coque'], en: ['None', 'Gluten', 'Milk', 'Nuts'] } },
      envoyer: { fr: 'Réserver', en: 'Book' },
      confirme: { fr: 'Bonsoir {nom}, votre table {table} est réservée {jour} à {heure}, pour {n}. À bientôt.', en: 'Good evening {nom}, table {table} is yours on {jour} at {heure}, for {n}. See you soon.' },
      faits: { fr: ['La table {table} est retirée du site pour {jour}, {heure}.', 'La réservation est écrite dans votre agenda : {nom}, {n} couverts.', 'La cuisine est prévenue. Allergie : {extra}.', 'La confirmation part chez {nom}.'], en: ['Table {table} comes off the site for {jour}, {heure}.', 'The booking goes into your calendar: {nom}, party of {n}.', 'The kitchen is told. Allergy: {extra}.', 'The confirmation goes out to {nom}.'] },
      rappel: { fr: 'Demain à {heure}, votre table vous attend. Toujours d’accord ?', en: 'Your table is ready for you tomorrow at {heure}. Still coming?' },
      annule: { fr: 'La table {table} est de nouveau libre. Elle repart sur le site dans la seconde.', en: 'Table {table} is free again. It goes back on the site straight away.' },
      avis: { fr: 'Merci d’être venu. Comment était le dîner ?', en: 'Thank you for coming. How was dinner?' }, retour: { fr: 'La table suivante peut être dressée : la salle est à jour.', en: 'The floor plan is up to date for the next sitting.' },
      reste: { fr: 'Cuisiner, accueillir, et répondre vous-même aux avis.', en: 'Cooking, welcoming people, and replying to reviews yourself.' },
      barres: { titre: { fr: 'Couverts réservés en ligne', en: 'Covers booked online' }, valeurs: [0, 14, 18, 22, 38, 44] },
    },
  },
  immobilier: {
    un: { fr: 'une agence immobilière', en: 'an estate agency' }, pour: { fr: 'une agence immobilière', en: 'an estate agency' }, enseigne: { fr: 'Agence immobilière', en: 'Estate agent' }, teinte: ['#e6eeea', '#0b2320', '#1f6355'],
    idee: { fr: 'Une carte du quartier plutôt qu’une liste. On cherche par temps de trajet, on visite les pièces, on prend rendez-vous sur place.', en: 'A neighbourhood map rather than a list. People search by travel time, walk through the rooms, then book a viewing.' },
    fonctions: { fr: ['Biens repris de votre logiciel, sans double saisie', 'Prise de visite selon l’agenda du négociateur', 'Alerte quand un bien correspond'], en: ['Listings pulled from your software, typed once', 'Viewings that follow each agent’s calendar', 'An alert when a property matches'] },
    autos: { fr: ['Dossier du visiteur prêt avant la visite', 'Rappel et adresse exacte la veille', 'Compte rendu demandé après la visite, envoyé au vendeur une fois relu'], en: ['The buyer’s file ready before the viewing', 'A reminder with the exact address the day before', 'Feedback collected afterwards, sent to the seller once you have read it'] },
    ia: { fr: 'Elle rédige un premier texte d’annonce à partir de la fiche du bien. Vous corrigez, vous publiez.', en: 'It drafts a first listing from the property sheet. You correct it, you publish it.' },
    parcours: { fr: 'Elle repère un appartement à 22 heures, choisit une visite jeudi, reçoit l’adresse la veille.', en: 'She spots a flat at 10 pm, picks a viewing on Thursday and gets the address the day before.' },
    prix: { profil: 'entreprise', pages: 7, direction: 'corporate', fonctions: ['reservation', 'automatisation', 'seo', 'cms'] },
    temps: { geste: { fr: 'calez une visite par téléphone', en: 'set up a viewing by phone' }, repetitions: 18, minutes: 9, part: .75 },
    simu: {
      accroche: { fr: 'Trois biens dans votre quartier.', en: 'Three homes in your area.' }, bouton: { fr: 'Demander une visite', en: 'Request a viewing' }, offres: { fr: ['Deux pièces, rue du Port', 'Maison avec cour', 'Dernier étage, terrasse'], en: ['One-bed flat, Port Street', 'House with a courtyard', 'Top floor with terrace'] },
      choisir: { fr: 'Quand voulez-vous visiter ?', en: 'When would you like to visit?' }, creneaux: matin, extra: { nom: { fr: 'Votre projet', en: 'Your plans' }, exemple: { fr: 'premier achat', en: 'first purchase' }, choix: { fr: ['premier achat', 'changement de logement', 'investissement'], en: ['first purchase', 'moving home', 'investment'] } }, envoyer: { fr: 'Demander cette visite', en: 'Request this viewing' },
      confirme: { fr: 'Bonjour {nom}, visite confirmée {jour} à {heure} : {offre}. L’adresse exacte arrive la veille.', en: 'Hello {nom}, your viewing is confirmed for {jour} at {heure}: {offre}. The exact address follows the day before.' },
      faits: { fr: ['La visite entre dans l’agenda du négociateur, trajet compris.', 'Une fiche est créée : {nom}, {extra}.', 'La fiche du bien est jointe au rendez-vous.', 'La confirmation part chez {nom}.'], en: ['The viewing goes into the agent’s calendar, travel time included.', 'A contact file is created: {nom}, {extra}.', 'The property sheet is attached to the appointment.', 'The confirmation goes out to {nom}.'] },
      rappel: { fr: 'Visite demain à {heure}. L’adresse et le code sont dans ce message. Vous venez toujours ?', en: 'Your viewing is tomorrow at {heure}. Address and door code are in this message. Still coming?' }, annule: { fr: 'Le créneau de {heure} est rendu. Le négociateur et le propriétaire sont prévenus.', en: 'The {heure} slot is released. The agent and the owner are told.' },
      avis: { fr: 'Qu’avez-vous pensé du bien ?', en: 'What did you think of the property?' }, retour: { fr: 'Un compte rendu est préparé pour le propriétaire. Il attend votre relecture.', en: 'A report for the owner is drafted and waiting for you to read it.' }, reste: { fr: 'Faire visiter, conseiller, négocier.', en: 'Showing homes, advising, negotiating.' },
      barres: { titre: { fr: 'Visites demandées en ligne', en: 'Viewings requested online' }, valeurs: [4, 6, 5, 7, 5, 9] },
    },
  },
  hotel: {
    un: { fr: 'un hôtel', en: 'a hotel' }, pour: { fr: 'un hôtel', en: 'a hotel' }, enseigne: { fr: 'Hôtel', en: 'Hotel' }, teinte: ['#f1e6da', '#2b1108', '#7c3c20'],
    idee: { fr: 'On choisit sa chambre par la fenêtre : la vue, la lumière du matin, le bruit de la rue. Puis on réserve chez vous, en direct.', en: 'Guests choose a room by its window: the view, the morning light, the street noise. Then they book with you, directly.' },
    fonctions: { fr: ['Réservation directe, reliée à votre planning', 'Demandes d’arrivée avant le séjour', 'Site en plusieurs langues'], en: ['Direct booking, linked to your planning', 'Arrival requests before the stay', 'A site in several languages'] },
    autos: { fr: ['Message d’arrivée avec l’heure, le code, le parking', 'Liste du ménage mise à jour à chaque départ', 'Facture envoyée après le départ'], en: ['An arrival message with time, door code and parking', 'The cleaning list updates at every check-out', 'The invoice is sent after departure'] },
    ia: { fr: 'Elle répond la nuit, dans la langue du voyageur, à partir de votre livret d’accueil. Une demande délicate attend la réception.', en: 'It answers at night, in the guest’s language, from your welcome booklet. Anything delicate waits for reception.' },
    parcours: { fr: 'Il compare trois hôtels, voit la vraie vue de la chambre, réserve chez vous, puis annonce son arrivée tardive.', en: 'He compares three hotels, sees the actual view from the room, books with you, then tells you he’ll be late.' },
    prix: { profil: 'entreprise', pages: 7, direction: 'luxe', fonctions: ['reservation', 'paiement', 'multilingue', 'automatisation'] },
    temps: { geste: { fr: 'répondez à une demande de chambre', en: 'answer a room enquiry' }, repetitions: 35, minutes: 6, part: .6 },
    simu: {
      accroche: { fr: 'Trois chambres sur la rivière.', en: 'Three rooms on the river.' }, bouton: { fr: 'Choisir une chambre', en: 'Choose a room' }, offres: { fr: ['Chambre sur l’eau', 'Chambre sur cour', 'Grande chambre d’angle'], en: ['River room', 'Courtyard room', 'Large corner room'] },
      choisir: { fr: 'Vers quelle heure arrivez-vous ?', en: 'Roughly when will you arrive?' }, creneaux: { fr: ['15 h', '17 h', '19 h', '22 h'], en: ['3 pm', '5 pm', '7 pm', '10 pm'] }, n: { nom: { fr: 'Nuits', en: 'Nights' }, max: 7, depart: 2 }, extra: { nom: { fr: 'Une demande ?', en: 'Any requests?' }, exemple: { fr: 'lit bébé', en: 'a cot' } }, envoyer: { fr: 'Réserver la chambre', en: 'Book the room' },
      confirme: { fr: 'Bonjour {nom}, {offre}, {n} nuits à partir de {jour}. Nous vous attendons vers {heure}.', en: 'Hello {nom}: {offre}, {n} nights from {jour}. We’ll expect you around {heure}.' },
      faits: { fr: ['La chambre est retirée du planning pour {n} nuits.', 'La demande « {extra} » s’ajoute à la liste de l’étage.', 'La fiche d’arrivée est prête à la réception.', 'La confirmation part chez {nom}.'], en: ['The room is blocked in the planning for {n} nights.', 'The request “{extra}” is added to housekeeping’s list.', 'The arrival sheet is ready at reception.', 'The confirmation goes out to {nom}.'] },
      rappel: { fr: 'À demain, vers {heure}. Le code de la porte et le plan du parking sont ici. Rien n’a changé ?', en: 'See you tomorrow, around {heure}. Here are the door code and the parking map. Any changes?' }, annule: { fr: 'La chambre revient au planning et repart à la vente. L’étage est prévenu.', en: 'The room returns to the planning and goes back on sale. Housekeeping is told.' },
      avis: { fr: 'Avez-vous bien dormi ?', en: 'Did you sleep well?' }, retour: { fr: 'La chambre passe dans la liste du ménage, la facture est envoyée.', en: 'The room joins the cleaning list and the invoice goes out.' }, reste: { fr: 'Accueillir, et régler ce qui sort de l’ordinaire.', en: 'Welcoming guests, and handling anything out of the ordinary.' },
      barres: { titre: { fr: 'Nuits réservées en direct', en: 'Nights booked directly' }, valeurs: [6, 5, 8, 9, 14, 12] },
    },
  },
  commerce: {
    un: { fr: 'un commerce', en: 'a shop' }, pour: { fr: 'un commerce', en: 'a shop' }, enseigne: { fr: 'Épicerie', en: 'Grocer' }, teinte: ['#eef4e9', '#12301f', '#1f6355'],
    idee: { fr: 'Votre étal, tel qu’il est ce matin. Le client met de côté, paie sur place ou en ligne, et passe prendre son panier.', en: 'Your stall as it is this morning. Customers set things aside, pay online or in the shop, and drop by for the basket.' },
    fonctions: { fr: ['Produits du jour modifiables au comptoir', 'Mise de côté avec heure de retrait', 'Horaires exacts, jours fériés compris'], en: ['Today’s stock, edited from the counter', 'Set aside with a pick-up time', 'Correct opening hours, bank holidays included'] },
    autos: { fr: ['Ticket de préparation à chaque commande', 'Message quand le panier est prêt', 'Alerte quand un produit va manquer'], en: ['A preparation ticket for each order', 'A message when the basket is ready', 'A warning before something runs out'] },
    ia: { fr: 'Elle transforme votre liste d’arrivage, même dictée, en fiches produit à relire.', en: 'It turns your delivery list, even a dictated one, into product entries for you to check.' },
    parcours: { fr: 'Elle regarde ce qui est arrivé, met de côté un panier, passe à 18 heures sans faire la queue.', en: 'She checks what came in, sets a basket aside and collects it at 6 pm without queueing.' },
    prix: { profil: 'entreprise', pages: 4, direction: 'organique', fonctions: ['paiement', 'cms', 'automatisation'] },
    temps: { geste: { fr: 'notez une commande au comptoir ou au téléphone', en: 'write down an order at the counter or by phone' }, repetitions: 30, minutes: 5, part: .7 },
    simu: {
      accroche: { fr: 'Arrivé ce matin.', en: 'In this morning.' }, bouton: { fr: 'Mettre un panier de côté', en: 'Set a basket aside' }, offres: { fr: ['Panier de légumes', 'Plateau de fromages', 'Panier du dimanche'], en: ['Vegetable box', 'Cheese board', 'Sunday basket'] },
      choisir: { fr: 'Quand passez-vous le prendre ?', en: 'When will you collect it?' }, creneaux: { fr: ['10 h', '12 h', '16 h', '18 h'], en: ['10 am', '12 noon', '4 pm', '6 pm'] }, n: { nom: { fr: 'Paniers', en: 'Baskets' }, max: 6, depart: 1 }, extra: { nom: { fr: 'Un mot pour le préparateur ?', en: 'A note for whoever packs it?' }, exemple: { fr: 'pas de coriandre', en: 'no coriander' } }, envoyer: { fr: 'Mettre de côté', en: 'Set it aside' },
      confirme: { fr: 'Bonjour {nom}, c’est noté : {offre}, à retirer {jour} à {heure}.', en: 'Hello {nom}, all noted: {offre}, ready to collect on {jour} at {heure}.' },
      faits: { fr: ['Un ticket s’imprime : {offre}, quantité {n}.', 'La note « {extra} » est écrite dessus.', 'Le stock affiché sur le site baisse d’autant.', 'La confirmation part chez {nom}.'], en: ['A ticket prints: {offre}, quantity {n}.', 'The note “{extra}” is written on it.', 'The stock shown on the site goes down to match.', 'The confirmation goes out to {nom}.'] },
      rappel: { fr: 'Votre panier sera prêt demain à {heure}. Vous passez toujours ?', en: 'Your basket will be ready tomorrow at {heure}. Still coming by?' }, annule: { fr: 'Le panier retourne en rayon et le stock du site remonte.', en: 'The basket goes back on the shelf and the stock online goes up again.' },
      avis: { fr: 'Tout était bon ?', en: 'Was everything good?' }, retour: { fr: 'La liste à recommander chez le fournisseur est préparée.', en: 'The list to reorder from your supplier is drafted.' }, reste: { fr: 'Choisir les produits, préparer, servir.', en: 'Choosing the produce, packing, serving.' },
      barres: { titre: { fr: 'Paniers mis de côté', en: 'Baskets set aside' }, valeurs: [5, 7, 6, 9, 13, 19] },
    },
  },
  artisan: {
    un: { fr: 'un atelier d’artisan', en: 'a trade business' }, pour: { fr: 'un artisan', en: 'a tradesperson' }, enseigne: { fr: 'Menuiserie', en: 'Joinery' }, teinte: ['#efe3d3', '#2b1108', '#8f3a17'],
    idee: { fr: 'Vos chantiers avant et après, classés par problème : une porte qui ferme mal, une terrasse à refaire. Le client reconnaît le sien.', en: 'Your jobs before and after, sorted by problem: a door that sticks, a deck to rebuild. People recognise their own.' },
    fonctions: { fr: ['Demande de devis avec photos', 'Zone d’intervention vérifiée avant l’envoi', 'Réalisations ajoutées depuis le chantier'], en: ['Quote requests with photos', 'Service area checked before sending', 'Finished jobs added from the site itself'] },
    autos: { fr: ['Demande triée : urgent, à visiter, hors zone', 'Visite proposée selon vos tournées', 'Relance d’un devis resté sans réponse'], en: ['Requests sorted: urgent, needs a visit, out of area', 'Visits suggested along your rounds', 'A nudge when a quote gets no reply'] },
    ia: { fr: 'Elle lit la demande et ses photos, et prépare les questions qui manquent. Le chiffrage reste le vôtre.', en: 'It reads the request and its photos, then drafts the missing questions. The costing stays yours.' },
    parcours: { fr: 'Il photographie sa porte, donne sa commune, choisit une visite. Vous arrivez avec les bonnes mesures à prendre.', en: 'He photographs the door, gives his postcode and picks a visit. You turn up knowing what to measure.' },
    prix: { profil: 'independant', pages: 4, direction: 'minimaliste', fonctions: ['seo', 'reservation', 'automatisation'] },
    temps: { geste: { fr: 'rappelez quelqu’un pour préciser un devis', en: 'call someone back to clarify a quote' }, repetitions: 12, minutes: 10, part: .6 },
    simu: {
      accroche: { fr: 'Montrez-nous ce qui coince.', en: 'Show us what’s stuck.' }, bouton: { fr: 'Demander un devis', en: 'Ask for a quote' }, offres: { fr: ['Porte ou fenêtre', 'Escalier', 'Meuble sur mesure'], en: ['Door or window', 'Staircase', 'Fitted furniture'] },
      choisir: { fr: 'Quand peut-on passer voir ?', en: 'When could we come and look?' }, creneaux: { fr: ['8 h', '10 h', '14 h', '17 h'], en: ['8 am', '10 am', '2 pm', '5 pm'] }, extra: { nom: { fr: 'En une phrase, le problème', en: 'The problem, in a sentence' }, exemple: { fr: 'la porte frotte par terre', en: 'the door scrapes the floor' } }, envoyer: { fr: 'Demander la visite', en: 'Request the visit' },
      confirme: { fr: 'Bonjour {nom}, nous passons {jour} à {heure} pour : {offre}. Le devis suivra par écrit.', en: 'Hello {nom}, we’ll come by on {jour} at {heure} about: {offre}. A written quote will follow.' },
      faits: { fr: ['La visite est posée dans votre tournée de {jour}.', 'Une fiche chantier s’ouvre : « {extra} ».', 'Un brouillon de devis est créé, sans prix.', 'La confirmation part chez {nom}.'], en: ['The visit goes into your round for {jour}.', 'A job file opens: “{extra}”.', 'A draft quote is created, with no price in it.', 'The confirmation goes out to {nom}.'] },
      rappel: { fr: 'Nous passons demain à {heure}. Pensez à dégager l’accès. C’est toujours bon ?', en: 'We’re coming tomorrow at {heure}. Please clear the way. Is that still all right?' }, annule: { fr: 'La visite sort de votre tournée. Le trajet est recalculé.', en: 'The visit leaves your round, and the route is worked out again.' },
      avis: { fr: 'Le travail vous convient-il ?', en: 'Are you happy with the work?' }, retour: { fr: 'Les photos du chantier attendent votre accord pour paraître sur le site.', en: 'Photos of the job are waiting for your go-ahead before they appear online.' }, reste: { fr: 'Mesurer, chiffrer, fabriquer.', en: 'Measuring, pricing, making.' },
      barres: { titre: { fr: 'Demandes de devis reçues', en: 'Quote requests received' }, valeurs: [4, 2, 3, 3, 2, 5] },
    },
  },
  consultant: {
    un: { fr: 'un cabinet de conseil', en: 'a consultancy' }, pour: { fr: 'un consultant', en: 'a consultant' }, enseigne: { fr: 'Conseil', en: 'Consulting' }, teinte: ['#e2eae6', '#0b2320', '#1f6355'],
    idee: { fr: 'Trois problèmes que vous savez résoudre, racontés comme des enquêtes. Le visiteur se dit « c’est exactement chez nous ».', en: 'Three problems you know how to solve, told like case files. The reader thinks: that’s us.' },
    fonctions: { fr: ['Articles que vous publiez seul', 'Premier échange réservé en ligne', 'Questions posées avant le rendez-vous'], en: ['Articles you publish on your own', 'First call booked online', 'Questions asked before the meeting'] },
    autos: { fr: ['Lien de visio et ordre du jour envoyés', 'Fiche société préparée avant l’appel', 'Compte rendu mis en page après'], en: ['Video link and agenda sent', 'A company brief ready before the call', 'Meeting notes laid out afterwards'] },
    ia: { fr: 'Elle retrouve dans vos anciens rapports le passage utile, avec le nom du document. Rien ne sort de vos dossiers.', en: 'It finds the useful passage in your past reports and names the document. Nothing leaves your files.' },
    parcours: { fr: 'Elle lit un cas, réserve trente minutes, répond à une question. Vous commencez l’appel au milieu du sujet.', en: 'She reads a case, books thirty minutes, answers one question. You start the call halfway in.' },
    prix: { profil: 'independant', pages: 5, direction: 'editorial', fonctions: ['reservation', 'cms', 'automatisation'] },
    temps: { geste: { fr: 'préparez ou calez un premier rendez-vous', en: 'arrange or prepare a first meeting' }, repetitions: 6, minutes: 25, part: .6 },
    simu: {
      accroche: { fr: 'Parlons de ce qui bloque.', en: 'Let’s talk about what’s in the way.' }, bouton: { fr: 'Réserver un premier échange', en: 'Book a first call' }, offres: { fr: ['Organiser une équipe', 'Revoir ses coûts', 'Changer d’outil'], en: ['Organising a team', 'Reviewing costs', 'Switching tools'] },
      choisir: { fr: 'Quel moment vous arrange ?', en: 'When suits you?' }, creneaux: matin, extra: { nom: { fr: 'Votre question, en une phrase', en: 'Your question, in a sentence' }, exemple: { fr: 'nos réunions durent trop', en: 'our meetings run too long' } }, envoyer: { fr: 'Réserver', en: 'Book' },
      confirme: { fr: 'Bonjour {nom}, nous nous parlons {jour} à {heure}. Le lien de l’appel est dans ce message.', en: 'Hello {nom}, we’ll speak on {jour} at {heure}. The call link is in this message.' },
      faits: { fr: ['Le rendez-vous entre dans votre agenda, avec son lien.', 'Le sujet est noté en tête : « {extra} ».', 'Votre rapport sur le thème « {offre} » est joint à la fiche.', 'La confirmation part chez {nom}.'], en: ['The meeting goes into your calendar, link included.', 'The topic sits at the top: “{extra}”.', 'Your past report on “{offre}” is attached to the file.', 'The confirmation goes out to {nom}.'] },
      rappel: { fr: 'Nous nous parlons demain à {heure}. Voici l’ordre du jour. Toujours possible ?', en: 'We’re speaking tomorrow at {heure}. Here’s the agenda. Does it still work?' }, annule: { fr: 'Le créneau est rendu et trois autres dates sont proposées à {nom}.', en: 'The slot is released and {nom} is offered three other dates.' },
      avis: { fr: 'Cet échange vous a-t-il été utile ?', en: 'Was the call useful?' }, retour: { fr: 'Le compte rendu est mis en page. Il attend votre relecture.', en: 'The notes are laid out and waiting for you to read them.' }, reste: { fr: 'Écouter, réfléchir, recommander.', en: 'Listening, thinking, recommending.' },
      barres: { titre: { fr: 'Premiers échanges réservés', en: 'First calls booked' }, valeurs: [2, 3, 1, 2, 2, 0] },
    },
  },
  coach: {
    un: { fr: 'une activité de coach', en: 'a coaching practice' }, pour: { fr: 'un coach', en: 'a coach' }, enseigne: { fr: 'Salle de coaching', en: 'Coaching room' }, teinte: ['#f4f8f6', '#081714', '#a5421c'],
    idee: { fr: 'Le programme de la semaine sur un seul écran. On voit qui anime, combien de places restent, et on s’inscrit.', en: 'The week’s programme on one screen. You see who leads, how many places are left, and you sign up.' },
    fonctions: { fr: ['Inscription à une séance ou à un cycle', 'Espace où chacun retrouve son programme', 'Paiement de la séance en ligne'], en: ['Sign up for one session or a course', 'A space where each person finds their plan', 'Sessions paid online'] },
    autos: { fr: ['Place annulée proposée à la liste d’attente', 'Programme envoyé après la séance', 'Petit mot après trois semaines d’absence'], en: ['A cancelled place offered to the waiting list', 'The plan sent after each session', 'A short note after three weeks away'] },
    ia: { fr: 'Elle met au propre vos notes dictées en fin de séance. Vous relisez avant l’envoi.', en: 'It tidies up the notes you dictate after a session. You read them before they go.' },
    parcours: { fr: 'Il voit une place à 17 heures, s’inscrit, reçoit ce qu’il faut apporter. Vous ne tenez plus la liste.', en: 'He sees a place at 5 pm, signs up and is told what to bring. You stop keeping the list.' },
    prix: { profil: 'independant', pages: 3, direction: 'creatif', fonctions: ['reservation', 'paiement', 'automatisation'] },
    temps: { geste: { fr: 'déplacez ou confirmez une séance par message', en: 'move or confirm a session by message' }, repetitions: 25, minutes: 5, part: .8 },
    simu: {
      accroche: { fr: 'On commence doucement.', en: 'We start gently.' }, bouton: { fr: 'Réserver une séance', en: 'Book a session' }, offres: { fr: ['Première séance', 'Séance à deux', 'Petit groupe'], en: ['First session', 'Session for two', 'Small group'] },
      choisir: { fr: 'Quelle séance ?', en: 'Which session?' }, creneaux: { fr: ['7 h', '12 h', '17 h', '19 h'], en: ['7 am', '12 noon', '5 pm', '7 pm'] }, extra: { nom: { fr: 'Votre objectif', en: 'Your goal' }, exemple: { fr: 'reprendre après une pause', en: 'getting back into it' } }, envoyer: { fr: 'Réserver ma place', en: 'Book my place' },
      confirme: { fr: 'Bonjour {nom}, votre place est gardée {jour} à {heure}. Venez en tenue, l’eau est sur place.', en: 'Hello {nom}, your place is held for {jour} at {heure}. Come dressed to move, there’s water here.' },
      faits: { fr: ['Une place de moins affichée {jour} à {heure}.', 'La fiche de {nom} s’ouvre. Objectif : {extra}.', 'La séance est ajoutée à votre agenda.', 'La confirmation part chez {nom}.'], en: ['One fewer place shown for {jour} at {heure}.', 'A file opens for {nom}. Goal: {extra}.', 'The session is added to your calendar.', 'The confirmation goes out to {nom}.'] },
      rappel: { fr: 'On se voit demain à {heure}. Vous venez toujours ?', en: 'See you tomorrow at {heure}. Still coming?' }, annule: { fr: 'La place est proposée à la première personne de la liste d’attente.', en: 'The place is offered to the first person on the waiting list.' },
      avis: { fr: 'Comment s’est passée la séance ?', en: 'How did the session go?' }, retour: { fr: 'Le programme de la prochaine fois est prêt, à relire avant l’envoi.', en: 'The plan for next time is ready for you to check.' }, reste: { fr: 'Animer la séance, et connaître les gens.', en: 'Running the session, and knowing the people.' },
      barres: { titre: { fr: 'Places réservées', en: 'Places booked' }, valeurs: [8, 11, 9, 10, 7, 12] },
    },
  },
  medical: {
    un: { fr: 'un cabinet médical', en: 'a medical practice' }, pour: { fr: 'un cabinet médical', en: 'a medical practice' }, enseigne: { fr: 'Cabinet médical', en: 'Medical practice' }, teinte: ['#f4f8f6', '#0b2320', '#1f6355'],
    idee: { fr: 'Un site calme, très lisible, en gros caractères. Qui consulte, quand, comment venir. Aucun conseil de santé.', en: 'A calm, very legible site in large type. Who sees patients, when, how to get there. No health advice.' },
    fonctions: { fr: ['Rendez-vous sans demander le motif', 'Accès, étage, ascenseur, stationnement', 'Absences et remplaçants à jour'], en: ['Appointments with no reason asked', 'Access, floor, lift and parking', 'Absences and locums kept up to date'] },
    autos: { fr: ['Rappel la veille, sans détail médical', 'Créneau annulé remis en ligne', 'Liste du jour prête à l’accueil'], en: ['A reminder the day before, with no medical detail', 'Cancelled slots put back online', 'The day’s list ready at the front desk'] },
    ia: { fr: 'Elle ne répond qu’aux questions pratiques : horaires, accès, papiers à apporter. Une question de santé est renvoyée vers le cabinet ou les urgences. Les données de santé sont gardées chez un hébergeur certifié pour cela.', en: 'It answers practical questions only: hours, access, what to bring. Health questions go to the practice or the emergency services. Health data is kept with a host certified to hold it.' },
    parcours: { fr: 'Elle choisit un praticien et une heure. On ne lui demande rien sur sa santé en ligne.', en: 'She picks a practitioner and a time. Nothing about her health is asked online.' },
    prix: { profil: 'entreprise', pages: 5, direction: 'minimaliste', fonctions: ['reservation', 'automatisation', 'maintenance'] },
    temps: { geste: { fr: 'décrochez pour donner ou déplacer un rendez-vous', en: 'pick up the phone to give or move an appointment' }, repetitions: 80, minutes: 3, part: .6 },
    simu: {
      accroche: { fr: 'Prendre rendez-vous, simplement.', en: 'Book an appointment, simply.' }, bouton: { fr: 'Prendre rendez-vous', en: 'Book an appointment' }, offres: { fr: ['Praticien A', 'Praticienne B', 'Remplaçant'], en: ['Practitioner A', 'Practitioner B', 'Locum'] },
      choisir: { fr: 'À quel moment ?', en: 'When?' }, creneaux: matin, extra: { nom: { fr: 'Déjà venu au cabinet ?', en: 'Been here before?' }, exemple: { fr: 'première visite', en: 'first visit' }, choix: { fr: ['première visite', 'déjà venu'], en: ['first visit', 'been before'] } }, envoyer: { fr: 'Confirmer le rendez-vous', en: 'Confirm the appointment' },
      confirme: { fr: 'Bonjour {nom}, rendez-vous {jour} à {heure}. Pensez à votre carte de santé.', en: 'Hello {nom}, your appointment is on {jour} at {heure}. Please bring your health card.' },
      faits: { fr: ['Le créneau de {heure} disparaît du site.', 'L’agenda du praticien est à jour : {nom}, {extra}.', 'Aucun motif n’est demandé ni enregistré.', 'La confirmation part chez {nom}.'], en: ['The {heure} slot disappears from the site.', 'The practitioner’s calendar is up to date: {nom}, {extra}.', 'No reason is asked for, and none is stored.', 'The confirmation goes out to {nom}.'] },
      rappel: { fr: 'Rendez-vous demain à {heure}. Pouvez-vous toujours venir ?', en: 'You have an appointment tomorrow at {heure}. Can you still come?' }, annule: { fr: 'Le créneau repart en ligne. Quelqu’un d’autre pourra le prendre.', en: 'The slot goes back online for someone else.' },
      avis: { fr: 'L’accueil et l’accès étaient-ils clairs ?', en: 'Were the welcome and the directions clear?' }, retour: { fr: 'La réponse reste au cabinet. Rien n’est publié.', en: 'The answer stays with the practice. Nothing is published.' }, reste: { fr: 'Soigner. Et décider de tout ce qui touche à la santé.', en: 'Care. And every decision that touches on health.' },
      barres: { titre: { fr: 'Rendez-vous pris en ligne', en: 'Appointments booked online' }, valeurs: [22, 18, 14, 20, 17, 6] },
    },
  },
  creative: {
    un: { fr: 'une agence créative', en: 'a creative agency' }, pour: { fr: 'une agence créative', en: 'a creative agency' }, enseigne: { fr: 'Agence créative', en: 'Creative agency' }, teinte: ['#1f6355', '#f4f8f6', '#f0b189'],
    idee: { fr: 'Un site qu’on a envie de toucher. Trois projets montrés à fond plutôt que quarante en vignettes.', en: 'A site people want to touch. Three projects shown in depth rather than forty thumbnails.' },
    fonctions: { fr: ['Études de cas composées bloc par bloc', 'Page de projet privée pour chaque client', 'Mouvement et 3D selon le sujet'], en: ['Case studies built block by block', 'A private project page for each client', 'Motion and 3D when the subject calls for it'] },
    autos: { fr: ['Demande transformée en dossier de cadrage', 'Relecture demandée au client à chaque version', 'Fichiers finaux rangés et livrés'], en: ['Enquiries turned into a scoping file', 'Client feedback requested at each version', 'Final files sorted and delivered'] },
    ia: { fr: 'Elle résume une heure de réunion en décisions, avec le nom de qui doit faire quoi. L’équipe relit.', en: 'It boils an hour’s meeting down to decisions, and who does what. The team checks it.' },
    parcours: { fr: 'Il ouvre un projet, y reste, demande une rencontre. Vous connaissez déjà son sujet et son délai.', en: 'He opens a project, stays a while, asks to meet. You already know his subject and his deadline.' },
    prix: { profil: 'entreprise', pages: 6, direction: 'creatif', fonctions: ['animations', 'cms', 'automatisation'] },
    temps: { geste: { fr: 'relancez un client pour une validation', en: 'chase a client for sign-off' }, repetitions: 14, minutes: 8, part: .7 },
    simu: {
      accroche: { fr: 'Venez avec une idée floue.', en: 'Come with a vague idea.' }, bouton: { fr: 'Proposer un projet', en: 'Pitch us a project' }, offres: { fr: ['Une identité', 'Une campagne', 'Un film court'], en: ['An identity', 'A campaign', 'A short film'] },
      choisir: { fr: 'Quand se rencontre-t-on ?', en: 'When shall we meet?' }, creneaux: matin, extra: { nom: { fr: 'Pour quand ?', en: 'When do you need it?' }, exemple: { fr: 'avant l’été', en: 'before summer' } }, envoyer: { fr: 'Demander la rencontre', en: 'Ask to meet' },
      confirme: { fr: 'Bonjour {nom}, rencontre {jour} à {heure}, au studio. Sujet : {offre}.', en: 'Hello {nom}, we’ll meet on {jour} at {heure}, at the studio. Subject: {offre}.' },
      faits: { fr: ['Un dossier s’ouvre : {offre}, {extra}.', 'La salle et deux agendas sont réservés.', 'Le questionnaire de cadrage est joint à l’invitation.', 'La confirmation part chez {nom}.'], en: ['A project file opens: {offre}, {extra}.', 'The room and two calendars are booked.', 'The scoping questionnaire is attached to the invite.', 'The confirmation goes out to {nom}.'] },
      rappel: { fr: 'Rencontre demain à {heure}. Apportez ce que vous aimez, même en vrac. C’est toujours bon ?', en: 'We’re meeting tomorrow at {heure}. Bring things you like, in any order. Still on?' }, annule: { fr: 'La salle et les deux agendas sont libérés. Une autre date est proposée.', en: 'The room and both calendars are released. Another date is offered.' },
      avis: { fr: 'Avez-vous eu ce que vous cherchiez ?', en: 'Did you get what you were after?' }, retour: { fr: 'Les fichiers finaux sont rangés. L’étude de cas attend l’accord du client.', en: 'Final files are filed away. The case study is waiting for the client’s consent.' }, reste: { fr: 'Avoir l’idée, et la défendre.', en: 'Having the idea, and standing up for it.' },
      barres: { titre: { fr: 'Projets proposés en ligne', en: 'Projects pitched online' }, valeurs: [3, 2, 4, 3, 1, 1] },
    },
  },
  ecommerce: {
    un: { fr: 'une boutique en ligne', en: 'an online shop' }, pour: { fr: 'une boutique en ligne', en: 'an online shop' }, enseigne: { fr: 'Expéditions', en: 'Dispatch' }, teinte: ['#e2eae6', '#081714', '#a03d1c'],
    idee: { fr: 'Le produit en grand, les questions réglées avant le panier : taille, délai, retour. Peu de pages, beaucoup de réponses.', en: 'The product, large, with the questions settled before the basket: size, delivery, returns. Few pages, plenty of answers.' },
    fonctions: { fr: ['Catalogue, panier, paiement', 'Suivi de colis sur votre propre site', 'Retour demandé en trois gestes'], en: ['Catalogue, basket, payment', 'Parcel tracking on your own site', 'Returns requested in three steps'] },
    autos: { fr: ['Étiquette et bon de préparation à chaque commande', 'Client prévenu en cas de retard', 'Stock commun avec la boutique physique'], en: ['A label and packing slip for each order', 'Customers told when something is late', 'One stock shared with your physical shop'] },
    ia: { fr: 'Elle répond à « où est mon colis ? » en lisant le suivi. Un remboursement passe toujours par une personne.', en: 'It answers “where’s my parcel?” by reading the tracking. A refund always goes through a person.' },
    parcours: { fr: 'Elle commande à minuit, choisit son point relais, suit son colis. L’étiquette est déjà imprimée quand vous arrivez.', en: 'She orders at midnight, picks a collection point, follows the parcel. The label is printed before you get in.' },
    prix: { profil: 'entreprise', pages: 6, direction: 'creatif', fonctions: ['automatisation', 'seo', 'comptes'] },
    temps: { geste: { fr: 'recopiez une commande vers le transporteur', en: 'copy an order over to the carrier' }, repetitions: 60, minutes: 4, part: .85 },
    simu: {
      accroche: { fr: 'Trois objets, faits pour durer.', en: 'Three objects, made to last.' }, bouton: { fr: 'Commander', en: 'Order' }, offres: { fr: ['Lampe d’atelier', 'Carafe en verre', 'Tabouret en frêne'], en: ['Workshop lamp', 'Glass carafe', 'Ash stool'] },
      choisir: { fr: 'Comment le recevoir ?', en: 'How would you like it?' }, creneaux: { fr: ['point relais', 'chez vous, matin', 'chez vous, soir', 'à l’entrepôt'], en: ['collection point', 'home, morning', 'home, evening', 'at the warehouse'] }, n: { nom: { fr: 'Quantité', en: 'Quantity' }, max: 6, depart: 1 }, extra: { nom: { fr: 'Un mot dans le colis ?', en: 'A note in the parcel?' }, exemple: { fr: 'joyeux anniversaire', en: 'happy birthday' } }, envoyer: { fr: 'Valider la commande', en: 'Place the order' },
      confirme: { fr: 'Bonjour {nom}, commande reçue : {offre}. Livraison {jour}, {heure}.', en: 'Hello {nom}, we have your order: {offre}. Delivery on {jour}, {heure}.' },
      faits: { fr: ['L’étiquette du transporteur est créée : {heure}.', 'Le bon de préparation sort : {offre}, quantité {n}.', 'Le stock baisse, en ligne et en boutique.', 'La confirmation part chez {nom}.'], en: ['The carrier’s label is created: {heure}.', 'The packing slip prints: {offre}, quantity {n}.', 'Stock goes down, online and in the shop.', 'The confirmation goes out to {nom}.'] },
      rappel: { fr: 'Votre colis arrive demain, {heure}. Cela vous va toujours ?', en: 'Your parcel arrives tomorrow, {heure}. Is that still all right?' }, annule: { fr: 'L’expédition est arrêtée, l’objet revient en stock. Le remboursement attend votre accord.', en: 'The dispatch is stopped and the item returns to stock. The refund is waiting for your approval.' },
      avis: { fr: 'L’objet vous plaît-il ?', en: 'Do you like it?' }, retour: { fr: 'La commande est rangée en comptabilité.', en: 'The order is filed with your accounts.' }, reste: { fr: 'Choisir les objets, emballer avec soin, traiter les cas à part.', en: 'Choosing the products, packing with care, handling the odd case.' },
      barres: { titre: { fr: 'Commandes', en: 'Orders' }, valeurs: [31, 26, 24, 28, 25, 19] },
    },
  },
  startup: {
    un: { fr: 'une startup', en: 'a startup' }, pour: { fr: 'une startup', en: 'a startup' }, enseigne: { fr: 'Startup', en: 'Startup' }, teinte: ['#0b2320', '#e2eae6', '#dd8f67'],
    idee: { fr: 'Le produit se manipule dès la page d’accueil, avec de fausses données. On comprend avant de donner son adresse.', en: 'The product works right on the home page, with sample data. People understand it before handing over an email.' },
    fonctions: { fr: ['Démonstration jouable sans compte', 'Prise de rendez-vous par taille d’équipe', 'Pages que votre équipe duplique seule'], en: ['A playable demo with no sign-up', 'Meetings routed by team size', 'Pages your team can duplicate alone'] },
    autos: { fr: ['Demande envoyée à la bonne personne', 'Fiche client créée dans votre CRM', 'Questions fréquentes rassemblées chaque semaine'], en: ['Requests sent to the right person', 'A contact created in your CRM', 'Frequent questions gathered every week'] },
    ia: { fr: 'Elle répond à partir de votre documentation et cite la page. Ce qu’elle ne trouve pas devient une liste de pages à écrire.', en: 'It answers from your docs and cites the page. What it can’t find becomes a list of pages to write.' },
    parcours: { fr: 'Il joue avec la démonstration, comprend, réserve. Vous savez sur quoi il a cliqué parce qu’il a accepté de le partager.', en: 'He plays with the demo, gets it, books. You know what he tried because he agreed to share it.' },
    prix: { profil: 'startup', pages: 5, direction: 'futuriste', fonctions: ['animations', 'reservation', 'automatisation'] },
    temps: { geste: { fr: 'recopiez une demande dans votre outil commercial', en: 'copy an enquiry into your sales tool' }, repetitions: 25, minutes: 6, part: .8 },
    simu: {
      accroche: { fr: 'Essayez avant de nous parler.', en: 'Try it before you talk to us.' }, bouton: { fr: 'Réserver une démonstration', en: 'Book a demo' }, offres: { fr: ['Équipe de 1 à 10', 'Équipe de 11 à 50', 'Plus de 50 personnes'], en: ['Team of 1 to 10', 'Team of 11 to 50', 'More than 50 people'] },
      choisir: { fr: 'Quel créneau ?', en: 'Which slot?' }, creneaux: matin, extra: { nom: { fr: 'Vous utilisez quoi aujourd’hui ?', en: 'What do you use today?' }, exemple: { fr: 'un tableur', en: 'a spreadsheet' } }, envoyer: { fr: 'Réserver la démonstration', en: 'Book the demo' },
      confirme: { fr: 'Bonjour {nom}, démonstration {jour} à {heure}. Nous partirons de votre cas : {extra}.', en: 'Hello {nom}, your demo is on {jour} at {heure}. We’ll start from your case: {extra}.' },
      faits: { fr: ['La demande va à la personne qui suit : {offre}.', 'La fiche est créée dans le CRM : {nom}, {extra}.', 'Un espace d’essai est préparé avec des données d’exemple.', 'La confirmation part chez {nom}.'], en: ['The request goes to whoever looks after: {offre}.', 'The contact is created in the CRM: {nom}, {extra}.', 'A trial space is set up with sample data.', 'The confirmation goes out to {nom}.'] },
      rappel: { fr: 'Démonstration demain à {heure}. Votre espace d’essai est déjà ouvert. Toujours partant ?', en: 'Your demo is tomorrow at {heure}. The trial space is already open. Still up for it?' }, annule: { fr: 'Le créneau est rendu. L’espace d’essai reste ouvert, avec un lien pour revenir.', en: 'The slot is released. The trial space stays open, with a link to come back.' },
      avis: { fr: 'La démonstration a-t-elle répondu à vos questions ?', en: 'Did the demo answer your questions?' }, retour: { fr: 'Les questions posées rejoignent la liste de la semaine.', en: 'The questions asked join this week’s list.' }, reste: { fr: 'Parler aux gens, et construire le produit.', en: 'Talking to people, and building the product.' },
      barres: { titre: { fr: 'Démonstrations réservées', en: 'Demos booked' }, valeurs: [5, 7, 6, 8, 3, 0] },
    },
  },
  independant: {
    un: { fr: 'mon activité en solo', en: 'a one-person business' }, pour: { fr: 'un indépendant', en: 'a freelancer' }, enseigne: { fr: 'À son compte', en: 'Self-employed' }, teinte: ['#f1e3cf', '#2b1108', '#7c3c20'],
    idee: { fr: 'Une seule page, tenue comme une bonne poignée de main : ce que vous faites, pour qui, combien, et quand vous êtes libre.', en: 'A single page, like a good handshake: what you do, who for, how much, and when you’re free.' },
    fonctions: { fr: ['Vos disponibilités réelles affichées', 'Demande avec budget et date', 'Travaux récents que vous ajoutez seul'], en: ['Your real availability on show', 'Enquiries with a budget and a date', 'Recent work you add yourself'] },
    autos: { fr: ['Réponse immédiate quand vous êtes concentré', 'Devis préparé à partir de la demande', 'Facture relancée poliment, à la date dite'], en: ['An instant reply while you’re concentrating', 'A quote drafted from the enquiry', 'Unpaid invoices chased politely, on the right day'] },
    ia: { fr: 'Elle prépare un brouillon de réponse dans votre ton. Vous relisez, vous envoyez, ou vous jetez.', en: 'It drafts a reply in your tone. You read it, send it, or bin it.' },
    parcours: { fr: 'Elle voit que vous êtes libre en mars, décrit son besoin, choisit un appel. Vous n’avez pas quitté votre travail.', en: 'She sees you’re free in March, describes the job, picks a call. You never left your work.' },
    prix: { profil: 'independant', pages: 1, direction: 'minimaliste', fonctions: ['reservation', 'automatisation'] },
    temps: { geste: { fr: 'répondez à une demande ou relancez un paiement', en: 'answer an enquiry or chase a payment' }, repetitions: 10, minutes: 12, part: .6 },
    simu: {
      accroche: { fr: 'Libre à partir de mars.', en: 'Free from March.' }, bouton: { fr: 'Décrire ma demande', en: 'Describe my project' }, offres: { fr: ['Une journée', 'Un projet complet', 'Une question'], en: ['One day', 'A full project', 'A question'] },
      choisir: { fr: 'Quand s’appelle-t-on ?', en: 'When shall we talk?' }, creneaux: matin, extra: { nom: { fr: 'Votre besoin, en une phrase', en: 'What you need, in a sentence' }, exemple: { fr: 'traduire un catalogue', en: 'translating a catalogue' } }, envoyer: { fr: 'Demander un appel', en: 'Request a call' },
      confirme: { fr: 'Bonjour {nom}, je vous appelle {jour} à {heure} au sujet de : {extra}.', en: 'Hello {nom}, I’ll call you on {jour} at {heure} about: {extra}.' },
      faits: { fr: ['L’appel est posé dans votre agenda, hors de vos heures de travail.', 'Une fiche est créée : {offre}, « {extra} ».', 'Un brouillon de devis vous attend, sans prix.', 'La confirmation part chez {nom}.'], en: ['The call goes into your calendar, outside your working hours.', 'A file is created: {offre}, “{extra}”.', 'A draft quote is waiting, with no price in it.', 'The confirmation goes out to {nom}.'] },
      rappel: { fr: 'Je vous appelle demain à {heure}. Ça marche toujours ?', en: 'I’ll call you tomorrow at {heure}. Still good?' }, annule: { fr: 'Le créneau est rendu et deux autres moments sont proposés.', en: 'The slot is released and two other times are offered.' },
      avis: { fr: 'Le travail vous a-t-il plu ?', en: 'Were you happy with the work?' }, retour: { fr: 'La facture est prête. Elle part quand vous le décidez.', en: 'The invoice is ready. It goes when you say so.' }, reste: { fr: 'Votre métier. C’est bien assez.', en: 'Your actual job. That’s plenty.' },
      barres: { titre: { fr: 'Demandes reçues', en: 'Enquiries received' }, valeurs: [2, 1, 3, 1, 2, 1] },
    },
  },
}

/** Carte d’exemple du restaurant. `sans` : ce que le plat contient, dans l’ordre des choix d’allergie. */
export const carte: { nom: L; contient: number[] }[][] = [
  [{ nom: { fr: 'Poireaux, vinaigrette aux noisettes', en: 'Leeks, hazelnut dressing' }, contient: [3] }, { nom: { fr: 'Velouté de potimarron', en: 'Pumpkin soup' }, contient: [2] }],
  [{ nom: { fr: 'Truite, beurre blanc', en: 'Trout, butter sauce' }, contient: [2] }, { nom: { fr: 'Épaule d’agneau, haricots', en: 'Lamb shoulder, white beans' }, contient: [] }, { nom: { fr: 'Raviolis aux herbes', en: 'Herb ravioli' }, contient: [1, 2] }],
  [{ nom: { fr: 'Poire pochée', en: 'Poached pear' }, contient: [] }, { nom: { fr: 'Tarte aux noix', en: 'Walnut tart' }, contient: [1, 2, 3] }],
]
/** Places de chaque table de la salle d’exemple. */
export const tables = [2, 2, 2, 4, 4, 4, 6, 2]
export const jours: L<string[]> = { fr: ['jeudi', 'vendredi', 'samedi'], en: ['Thursday', 'Friday', 'Saturday'] }
export const semaine: L<string[]> = { fr: ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] }

export const page = {
  titre: { fr: 'Site internet pour artisan, restaurant, PME', en: 'Websites for restaurants, trades and shops' },
  description: { fr: 'Restaurant, hôtel, artisan, cabinet, boutique en ligne : choisissez votre métier, jouez le client et voyez ce qui se fait sans vous. Prix estimé pour chacun.', en: 'Restaurant, hotel, trades, practice, online shop: pick your line of work, play the customer and see what gets done without you. Estimated price for each.' },
} satisfies Record<string, L>

export const rue = {
  h1: { fr: ['Un client entre.', 'Regardez ce qui se met en route.'], en: ['A customer walks in.', 'Watch what starts moving.'] },
  chapo: { fr: 'Sites, réservations, IA et automatisations pour artisans, restaurants et PME.', en: 'Websites, booking, AI and automation for trades, restaurants and small firms.' },
  equipe: { fr: 'Vous avez déjà une équipe ?', en: 'Already have a team?' },
  prix: { fr: ['Site compris, estimé ', ', puis ', ' par mois.'], en: ['Website included, estimated at ', ', then ', ' a month.'] },
  jai: { fr: 'J’ai', en: 'I run' },
  jouer: { fr: 'Jouer le client', en: 'Play the customer' },
  estimer: { fr: 'Estimer mon projet', en: 'Estimate my project' },
  avant: { fr: 'Devanture précédente', en: 'Previous shopfront' }, apres: { fr: 'Devanture suivante', en: 'Next shopfront' },
  label: { fr: 'La rue des douze métiers. Flèches gauche et droite pour passer de l’une à l’autre.', en: 'The street of twelve trades. Left and right arrows move from one to the next.' },
  geste: { fr: 'Glisser', en: 'Drag' },
} satisfies Record<string, L | L<string[]>>

export const simu = {
  titre: { fr: 'Vous êtes\nle client.', en: 'You are\nthe customer.' },
  chapo: { fr: 'À gauche, son téléphone : servez-vous-en. À droite, votre maison : regardez ce qui s’y passe pendant que vous n’y êtes pas.', en: 'On the left, their phone: use it. On the right, your place: watch what happens there while you’re away.' },
  chapoEtroit: { fr: 'Voici son téléphone : servez-vous-en. Glissez ensuite vers votre côté pour voir ce qui s’y passe pendant que vous n’y êtes pas.', en: 'Here’s their phone: use it. Then swipe to your side to see what happens there while you’re away.' },
  exemple: { fr: 'Exemple inventé. Rien n’est envoyé, rien n’est gardé.', en: 'An invented example. Nothing is sent, nothing is kept.' },
  changer: { fr: 'Changer de métier', en: 'Change trade' },
  client: { fr: 'Côté client', en: 'Their side' }, vous: { fr: 'Côté vous', en: 'Your side' }, chezVous: { fr: 'Chez vous', en: 'At your place' },
  etapes: { fr: ['Il regarde', 'Il choisit', 'Il se présente', 'C’est confirmé', 'La veille', 'Après', 'Le lendemain'], en: ['Browses', 'Chooses', 'Signs in', 'Confirmed', 'Day before', 'Afterwards', 'Next morning'] },
  lire: { fr: 'Lire toute la scène', en: 'Play the whole scene' }, pause: { fr: 'Pause', en: 'Pause' }, retour: { fr: 'Revenir en arrière', en: 'Go back' }, suite: { fr: 'Passer à la suite', en: 'Skip ahead' }, recommencer: { fr: 'Recommencer', en: 'Start again' },
  sans: { fr: 'fait sans vous', en: 'done without you' }, attend: { fr: 'vous attend', en: 'waiting for you' },
  une: { fr: '1 chose faite sans vous.', en: '1 thing done without you.' }, avant: { fr: 'Juste avant', en: 'Just before' },
  bilan: { fr: ['{a} choses faites sans vous, {b} qui vous attend.', '{a} choses faites sans vous, {b} qui vous attendent.', 'Rien à faire pour l’instant.'], en: ['{a} things done without you, {b} waiting for you.', '{a} things done without you, {b} waiting for you.', 'Nothing to do for now.'] },
  votre: { fr: 'Votre', en: 'Your' },
  /** états de la maison, un par étape */
  etat: { fr: ['Vous êtes fermé. Le site, lui, est ouvert.', 'Le site ne propose que ce qui est vraiment libre.', 'Il manque son nom. Personne ne l’attend au bout du fil.', 'Tout s’est enchaîné en quelques secondes.', 'La journée finit. Le rappel est parti tout seul.', 'Le client s’en va. La suite continue sans lui, et sans vous.', 'Vous ouvrez. Voici votre matinée.'], en: ['You’re closed. The site isn’t.', 'The site only offers what’s actually free.', 'All that’s missing is a name. Nobody’s waiting on the line.', 'It all followed on within seconds.', 'The day is ending. The reminder went out by itself.', 'The customer is leaving. The rest carries on without them, or you.', 'You open up. Here’s your morning.'] },
  faits: {
    visite: { fr: 'La page d’accueil s’adapte à l’heure : fermé, donc on propose de réserver.', en: 'The home page knows the time: you’re closed, so it offers to book.' },
    choix: { fr: 'Les places déjà prises sont lues dans votre agenda.', en: 'Taken slots are read from your own calendar.' },
    verifie: { fr: 'La demande est vérifiée avant de partir.', en: 'The request is checked before it goes.' },
    rappel: { fr: 'Le rappel part à 18 h, chez tous ceux qui viennent demain.', en: 'The reminder goes out at 6 pm to everyone due tomorrow.' },
    vient: { fr: 'La venue de {nom} est confirmée dans l’agenda.', en: 'Your calendar shows that {nom} is definitely coming.' },
    avis: { fr: 'La même demande d’avis part à tous, contents ou non.', en: 'Everyone gets the same request for feedback, happy or not.' },
    noteBonne: { fr: 'La note de {nom} est arrivée : {note} sur 5. À vous de répondre.', en: 'Feedback from {nom} is in: {note} out of 5. The reply is yours to write.' },
    noteBasse: { fr: 'Note de {nom} : {note} sur 5. Vous êtes prévenu tout de suite, pour rappeler.', en: 'Feedback from {nom}: {note} out of 5. You’re told at once, so you can call.' },
    noteMedicale: { fr: 'La réponse de {nom} ({note} sur 5) reste au cabinet.', en: 'The answer from {nom} ({note} out of 5) stays with the practice.' },
    relance: { fr: 'Un mot part chez {nom} : la porte reste ouverte, sans insister.', en: 'A short note goes to {nom}: the door stays open, no pressure.' },
    bord: { fr: 'Le tableau de bord est à jour.', en: 'The dashboard is up to date.' },
    reste: { fr: 'Ce qui reste pour vous : ', en: 'What’s left for you: ' },
  },
  tel: {
    jour: { fr: 'Quel jour ?', en: 'Which day?' }, offre: { fr: 'Que cherchez-vous ?', en: 'What are you after?' }, table: { fr: 'Choisissez votre table', en: 'Pick your table' }, tableN: { fr: 'Table {t}, {p} places', en: 'Table {t}, seats {p}' }, prise: { fr: 'prise', en: 'taken' },
    complet: { fr: 'Plus de table pour {n} à cette heure. Essayez une autre heure ou un autre jour.', en: 'No table for {n} at that time. Try another time or another day.' },
    carte: { fr: 'La carte', en: 'The menu' }, contient: { fr: 'contient', en: 'contains' },
    continuer: { fr: 'Continuer', en: 'Continue' }, nom: { fr: 'Votre nom', en: 'Your name' }, exempleNom: { fr: 'Camille', en: 'Camille' }, facultatif: { fr: '(facultatif)', en: '(optional)' }, changer: { fr: 'Changer', en: 'Change' },
    sante: { fr: 'N’écrivez ici aucune information de santé.', en: 'Please don’t write anything about your health here.' },
    messages: { fr: 'Messages', en: 'Messages' }, viens: { fr: 'Je viens', en: 'I’ll be there' }, annuler: { fr: 'J’annule', en: 'Cancel it' },
    oui: { fr: 'C’est noté, à demain.', en: 'Noted. See you tomorrow.' }, non: { fr: 'C’est annulé. Merci d’avoir prévenu.', en: 'It’s cancelled. Thanks for letting us know.' },
    veille: { fr: 'Avancer jusqu’à la veille', en: 'Skip to the day before' }, jourJ: { fr: 'Avancer après le rendez-vous', en: 'Skip to afterwards' }, plusTard: { fr: 'Avancer d’un jour', en: 'Skip one day' }, lendemain: { fr: 'Avancer au lendemain', en: 'Skip to the next morning' },
    noter: { fr: 'Votre note, de 1 à 5', en: 'Your rating, from 1 to 5' }, merci: { fr: 'Merci, c’est transmis.', en: 'Thank you, we’ve passed it on.' },
    revenir: { fr: 'Votre venue est annulée. Quand vous voudrez revenir, le site est ouvert.', en: 'Your visit is cancelled. Whenever you’d like to come back, the site is open.' },
    fin: { fr: 'Le client n’a plus rien à faire.', en: 'The customer has nothing left to do.' },
    autre: { fr: 'Rejouer, et annuler cette fois', en: 'Play it again, and cancel this time' }, autreOui: { fr: 'Rejouer, et venir cette fois', en: 'Play it again, and turn up this time' }, voir: { fr: 'Voir ce que cela coûte', en: 'See what it costs' },
  },
  erreurs: { creneau: { fr: 'Choisissez d’abord un moment.', en: 'Pick a time first.' }, table: { fr: 'Touchez une table libre sur le plan.', en: 'Tap a free table on the plan.' }, nom: { fr: 'Il manque votre nom, pour vous reconnaître à l’arrivée.', en: 'We need your name, so we know it’s you.' }, presence: { fr: 'Répondez au message : vous venez, ou vous annulez.', en: 'Answer the message: you’re coming, or you’re cancelling.' }, note: { fr: 'Choisissez une note.', en: 'Pick a rating.' } },
  bord: { exemple: { fr: 'Semaine d’exemple. En cuivre, ce que vous venez d’ajouter.', en: 'A sample week. In copper, what you just added.' }, annule: { fr: 'Semaine d’exemple. Votre annulation a rendu la place : le total ne bouge pas.', en: 'A sample week. Your cancellation freed the place, so the total is unchanged.' }, agenda: { fr: 'Votre agenda', en: 'Your calendar' }, salle: { fr: 'Votre salle', en: 'Your floor plan' }, libre: { fr: 'libre', en: 'free' }, pris: { fr: 'pris', en: 'taken' }, ici: { fr: 'le client', en: 'the customer' } },
}

export const dossier = {
  titre: { fr: 'Pour {m}, nous construirions ceci.', en: 'For {m}, we’d build this.' },
  noms: { idee: { fr: 'L’idée du site', en: 'The idea' }, parcours: { fr: 'Le chemin du client', en: 'The customer’s path' }, fonctions: { fr: 'Ce que le site sait faire', en: 'What the site can do' }, autos: { fr: 'Ce qui coule tout seul', en: 'What runs by itself' }, ia: { fr: 'Et l’IA, là-dedans ?', en: 'And where does AI fit in?' } },
  temps: { titre: { fr: 'Ce qui vous revient', en: 'What comes back to you' }, phrase: { fr: ['Si vous ', ' ', ' fois par semaine, à ', ' minutes chaque fois, et que la machine en prend ', ' % :'], en: ['If you ', ' ', ' times a week, at ', ' minutes each time, and the machine takes on ', '%:'] }, semaine: { fr: 'par semaine', en: 'a week' }, an: { fr: 'soit {h} heures par an, sur 45 semaines travaillées.', en: 'or {h} hours a year, over 45 working weeks.' }, note: { fr: 'Les trois nombres sont des hypothèses. Mettez les vôtres. C’est un calcul, pas une promesse.', en: 'All three numbers are guesses. Put in your own. This is arithmetic, not a promise.' }, fois: { fr: 'Nombre de fois par semaine', en: 'Times a week' }, minutes: { fr: 'Minutes à chaque fois', en: 'Minutes each time' }, part: { fr: 'Part faite par la machine, en pour cent', en: 'Share done by the machine, in per cent' }, lien: { fr: 'Faire le calcul en euros', en: 'Work it out in euros' } },
  prix: { titre: { fr: 'Ce que cela coûte', en: 'What it costs' }, une: { fr: 'une fois, pour construire', en: 'once, to build it' }, mois: { fr: 'chaque mois, pour que l’eau coule', en: 'each month, to keep it running' }, duree: { fr: 'Durée estimée : {d}.', en: 'Estimated time: {d}.' }, compte: { fr: 'Compté ici : un site de {p}, ', en: 'Counted here: a {p} site, ' }, boutique: { fr: 'Compté ici : une boutique en ligne de {p}, ', en: 'Counted here: a {p} online shop, ' }, pages: { fr: ['une page', '{n} pages'], en: ['one-page', '{n}-page'] }, bouton: { fr: 'Estimer pour {m}', en: 'Estimate for {m}' }, seule: { fr: 'Vous avez déjà un site ? Une automatisation seule est estimée {a}, puis {b} par mois.', en: 'Already have a website? An automation on its own is estimated at {a}, then {b} a month.' }, chiffrer: { fr: 'La chiffrer', en: 'Price it' } },
}

export const dirigeant = {
  titre: { fr: 'Qui rame, et quand.', en: 'Who’s rowing, and when.' },
  chapo: { fr: 'Un projet a deux rives. Voici ce qui vous revient, et ce qui nous revient.', en: 'A project has two banks. Here’s what falls to you, and what falls to us.' },
  vous: { fr: 'Vous', en: 'You' }, nous: { fr: 'Nous', en: 'Us' },
  /** `rive` : de quel côté penche le travail, 0 chez vous, 1 chez nous */
  phases: [
    { nom: { fr: 'Raconter', en: 'Tell' }, vous: { fr: 'Vous racontez une journée ordinaire, et ce qui vous y agace.', en: 'You describe an ordinary day, and what annoys you about it.' }, nous: { fr: 'Nous écoutons, puis nous écrivons ce que nous avons compris.', en: 'We listen, then write down what we understood.' }, rive: .3 },
    { nom: { fr: 'Dessiner', en: 'Draw' }, vous: { fr: 'Vous regardez une maquette qui fonctionne et vous dites oui ou non.', en: 'You try a working mock-up and say yes or no.' }, nous: { fr: 'Nous dessinons, nous corrigeons, nous proposons les textes.', en: 'We design, revise, and suggest the wording.' }, rive: .66 },
    { nom: { fr: 'Construire', en: 'Build' }, vous: { fr: 'Presque rien. Quelques photos, un mot de passe à créer.', en: 'Hardly anything. A few photos, a password to set up.' }, nous: { fr: 'Nous codons, nous branchons vos outils, nous testons sur de vrais téléphones.', en: 'We write the code, connect your tools and test on real phones.' }, rive: .9 },
    { nom: { fr: 'Ouvrir', en: 'Open' }, vous: { fr: 'Vous essayez avec un ou deux clients que vous connaissez bien.', en: 'You try it with one or two customers you know well.' }, nous: { fr: 'Nous mettons en ligne. Le devis dit combien de temps nous restons à côté.', en: 'We put it live. The quote says how long we stay close by.' }, rive: .5 },
    { nom: { fr: 'Vivre avec', en: 'Live with it' }, vous: { fr: 'Vous changez un prix, une photo, un horaire. Sans nous, si vous avez pris l’option.', en: 'You change a price, a photo, your hours. Without us, if you took that option.' }, nous: { fr: 'Nous entretenons, si vous le demandez.', en: 'We maintain it, if you ask us to.' }, rive: .36 },
  ],
  questions: [
    { q: { fr: 'Combien de temps cela me prend ?', en: 'How much of my time does it take?' }, r: { fr: ['Surtout au début et à la fin. Entre les deux, on vous demande de regarder et de trancher.', 'Ce qui retarde un projet, ce sont presque toujours les textes et les photos qu’on attend. On le dit avant, et le devis écrit les dates où nous aurons besoin de vous.'], en: ['Mostly at the start and at the end. In between, we ask you to look and decide.', 'What delays a project is nearly always copy and photos nobody has sent. We say so up front, and the quote sets out the dates when we’ll need you.'] } },
    { q: { fr: 'Et si on arrête ?', en: 'What if we stop?' }, r: { fr: ['Un site se débranche moins bien qu’il ne se branche. Autant en parler avant de signer.', 'À qui appartiennent le nom de domaine, le code et les données, sous quel format on vous les rend, avec quel préavis : tout cela est écrit dans le devis. Si une ligne n’est pas claire, faites-la réécrire.'], en: ['A site is harder to unplug than to plug in. Better to discuss it before signing.', 'Who owns the domain, the code and the data, what format you get them back in, how much notice is needed: it’s all written in the quote. If a line isn’t clear, have it rewritten.'] } },
    { q: { fr: 'Avec quoi cela se branche ?', en: 'What does it connect to?' }, r: { fr: ['Votre agenda, votre messagerie, vos tableurs, votre fichier clients, votre comptabilité, votre caisse, votre moyen de paiement.', 'La règle est simple. Si le logiciel a une porte prévue pour les autres logiciels (on appelle cela une API), nous l’utilisons. S’il n’en a pas, nous vous le disons avant le devis, et nous cherchons un détour ou un remplaçant.'], en: ['Your calendar, your email, your spreadsheets, your customer list, your accounts, your till, your payment provider.', 'The rule is simple. If the software has a door meant for other software (it’s called an API), we use it. If it doesn’t, we tell you before quoting, and look for a way round or a replacement.'] } },
  ] as { q: L; r: L<string[]> }[],
}

export const equipe = {
  titre: { fr: 'Vous avez déjà\nune équipe.', en: 'You already have\na team.' },
  chapo: { fr: 'À dix ou à mille, nous ne remplaçons personne. Et votre questionnaire de sécurité, nous le remplissons avant d’écrire une ligne.', en: 'Whether you’re ten or a thousand, we don’t replace anyone. And we fill in your security questionnaire before writing a line.' },
  question: { fr: 'Chez vous, il y a', en: 'On your side, there’s' },
  aide: { fr: 'Touchez pour retirer ce que vous n’avez pas.', en: 'Tap to take away what you don’t have.' },
  roles: [
    { nom: { fr: 'un designer', en: 'a designer' }, avec: { fr: 'Nous partons de votre charte et de vos fichiers. Votre designer valide chaque écran.', en: 'We start from your guidelines and files. Your designer signs off every screen.' }, sans: { fr: 'Sans lui, nous dessinons, et nous laissons un mode d’emploi.', en: 'Without one, we do the design, and leave you instructions for using it.' } },
    { nom: { fr: 'des développeurs', en: 'developers' }, avec: { fr: 'Le code vit dans votre dépôt, avec vos règles de relecture. Nous livrons par petits morceaux qu’ils peuvent refuser.', en: 'The code lives in your repository, under your review rules. We deliver in small pieces they can turn down.' }, sans: { fr: 'Sans eux, nous écrivons et documentons le code pour qu’une autre équipe puisse le reprendre.', en: 'Without them, we write and document the code so another team could pick it up.' } },
    { nom: { fr: 'un service informatique', en: 'an IT department' }, avec: { fr: 'Il choisit l’hébergement, le pays et les accès. Nous suivons ses règles.', en: 'They choose the hosting, the country and who has access. We follow their rules.' }, sans: { fr: 'Sans lui, nous proposons un hébergement et nous expliquons qui a accès à quoi.', en: 'Without one, we suggest hosting and explain who can reach what.' } },
    { nom: { fr: 'un service juridique', en: 'a legal team' }, avec: { fr: 'Contrat, données personnelles, propriété du code : ils relisent tôt, pas la veille de l’ouverture.', en: 'Contract, personal data, code ownership: they read it early, not the night before launch.' }, sans: { fr: 'Sans lui, le devis dit simplement qui possède quoi. Pour un cas délicat, faites-le relire par un avocat.', en: 'Without one, the quote says plainly who owns what. For anything delicate, have a lawyer read it.' } },
  ],
  fin: { fr: 'Ouvrez la porte.', en: 'Open the door.' },
  geste: { fr: 'L’estimation pour {m} est prête, et tout s’y change. Votre maison est plus grande ? Racontez-nous plutôt qui y travaille.', en: 'The estimate for {m} is ready, and you can change any of it. Is your organisation bigger? Tell us who works there instead.' },
  bouton: { fr: 'Ouvrir l’estimation', en: 'Open the estimate' }, ecrire: { fr: 'Parler de mon équipe', en: 'Talk about my team' },
}
