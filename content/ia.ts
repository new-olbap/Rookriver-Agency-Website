import type { L } from '@/lib/i18n'
import { muet } from './studio.ts'

export const page = {
  titre: { fr: 'Assistant IA sur mesure qui cite sa source', en: 'Custom AI assistants that cite their source' },
  description: { fr: 'Un assistant IA qui répond à partir de vos documents, montre la phrase exacte et dit quand il ne sait pas. Démonstration à essayer, prix et étapes.', en: 'An AI assistant that answers from your own documents, shows the exact sentence and says when it does not know. A demo to try, prices and steps.' },
} satisfies Record<string, L>

/** `reponse` est écrite à la main ; la phrase du dossier, elle, est retrouvée par lib/repondre.ts. */
export const questions: { dit: L; reponse?: L }[] = [
  { dit: { fr: 'Vous êtes ouverts le samedi ?', en: 'Are you open on Saturday?' }, reponse: { fr: 'Oui. Le samedi, l’atelier vous reçoit de 9 h à 12 h 30, puis de 14 h à 18 h 30.', en: 'Yes. On Saturdays the workshop is open from 9 am to 12:30 pm, then from 2 pm to 6:30 pm.' } },
  { dit: { fr: 'Ma batterie a gonflé, vous la réparez ?', en: 'My battery is swollen, can you repair it?' }, reponse: { fr: 'Non. Une batterie gonflée ne se répare pas chez nous : elle part au recyclage.', en: 'No. We don’t repair swollen batteries: they go to recycling.' } },
  { dit: { fr: 'Les réparations sont garanties ?', en: 'Are repairs guaranteed?' }, reponse: { fr: 'Oui, trois mois. L’usure normale des pneus et des patins n’est pas comprise.', en: 'Yes, for three months. Normal wear on tyres and brake pads isn’t included.' } },
  { dit: { fr: 'Vous vendez des trottinettes ?', en: 'Do you sell scooters?' } },
]

export const ouverture = {
  h1: { fr: 'Une réponse,\net sa source.', en: 'An answer,\nand its source.' },
  chapo: { fr: 'On construit des assistants IA qui ont lu vos documents. Ils répondent à vos clients ou à votre équipe, et montrent la phrase où ils ont trouvé.', en: 'We build AI assistants that have read your documents. They answer your customers or your team, and show the sentence they found it in.' },
  prixAvant: { fr: 'Construction :', en: 'Building it:' }, prixPuis: { fr: 'puis', en: 'then' }, mois: { fr: 'par mois.', en: 'a month.' }, delai: { fr: 'En ligne en', en: 'Live in' }, environ: { fr: 'environ.', en: 'or so.' },
  scene: { fr: 'Le premier étage de la tour, ouvert : un meuble à tiroirs qui tourne sous une lampe, une loupe et une échelle.', en: 'The first floor of the tower, open: a revolving cabinet of drawers under a lamp, with a magnifying glass and a ladder.' },
  poser: { fr: 'Posez une question à cet atelier de vélos', en: 'Ask this bike workshop a question' }, exemple: { fr: 'Combien coûte une révision ?', en: 'How much is a service?' },
  envoyer: { fr: 'Chercher', en: 'Search' }, cherche: { fr: 'Le meuble tourne…', en: 'The cabinet is turning…' },
  vide: { fr: 'Écrivez d’abord une question.', en: 'Type a question first.' },
  longue: { fr: 'Deux cents caractères au plus : la suite n’est pas lue.', en: 'Two hundred characters at most: the rest is not read.' },
  /** affiché avant l'envoi, seulement quand une vraie IA est branchée */
  envoi: { fr: 'Votre question part chez Anthropic, qui calcule la réponse. N’y mettez rien de personnel.', en: 'Your question goes to Anthropic, which works out the answer. Leave out anything personal.' },
  arreter: { fr: 'Arrêter la réponse', en: 'Stop the answer' },
  demo: { fr: 'Démonstration : recherche dans cinq documents d’exemple, sans intelligence artificielle. L’atelier est fictif. Les réponses aux quatre questions prêtes ont été écrites à la main ; pour les vôtres, la phrase trouvée est recopiée telle quelle.', en: 'Demo: a search through five sample documents, with no artificial intelligence. The workshop is fictional. Answers to the four ready-made questions were written by hand; for yours, the sentence found is copied as is.' },
  vraie: { fr: 'Réponse rédigée par une vraie IA, à partir de cinq documents d’exemple. L’atelier est fictif.', en: 'Answer written by a real AI, from five sample documents. The workshop is fictional.' },
  repli: { fr: 'L’IA n’a pas répondu. Voici ce que trouve la recherche simple, sans IA.', en: 'The AI did not answer. Here is what the plain search finds, without AI.' },
  coupe: { fr: 'La réponse a été coupée avant la fin. Reposez la question plus simplement.', en: 'The answer was cut short. Try asking more simply.' },
  saitpas: { fr: 'Je ne sais pas. Aucun des cinq documents n’en parle, et je préfère vous le dire que d’inventer.', en: 'I don’t know. None of the five documents mentions it, and I would rather say so than make something up.' },
  transmettre: { fr: 'Transmettre la question', en: 'Pass the question on' },
  transmis: { fr: 'Chez vous, la question arriverait ici, avec la conversation, sur la liste d’une vraie personne. Dans cette démonstration, rien n’est envoyé.', en: 'In your version, the question would land on a real person’s list, along with the conversation. In this demo, nothing is sent.' },
  source: { fr: 'Trouvé dans', en: 'Found in' }, lire: { fr: 'Ouvrir un tiroir', en: 'Open a drawer' },
  rien: { fr: 'Aucune phrase ne répond à cette question.', en: 'No sentence answers this question.' }, rienAide: { fr: 'Ouvrez un tiroir pour vérifier : le dossier entier est là.', en: 'Open a drawer to check: the whole file is here.' },
} satisfies Record<string, L>
export const onglets: Record<string, L> = { horaires: { fr: 'Horaires', en: 'Hours' }, tarifs: { fr: 'Tarifs', en: 'Prices' }, conditions: { fr: 'Conditions', en: 'Terms' }, electrique: { fr: 'Électriques', en: 'E-bikes' }, location: { fr: 'Location', en: 'Hire' } }

export type Metier = 'repondre' | 'ranger' | 'resumer' | 'trier' | 'preparer' | 'matin'
export const metiers: { id: Metier; nom: L; dit: L }[] = [
  { id: 'repondre', nom: { fr: 'Répondre aux clients', en: 'Answer customers' }, dit: { fr: 'Il suit la conversation, et passe la main quand il le faut.', en: 'It follows the conversation, and hands over when it should.' } },
  { id: 'ranger', nom: { fr: 'Ranger l’information', en: 'File information' }, dit: { fr: 'Un message en vrac entre. Une fiche propre sort.', en: 'A messy message goes in. A tidy record comes out.' } },
  { id: 'resumer', nom: { fr: 'Résumer un document', en: 'Sum up a document' }, dit: { fr: 'Tirez le curseur : les phrases secondaires se retirent.', en: 'Pull the slider: the minor sentences step back.' } },
  { id: 'trier', nom: { fr: 'Trier des demandes', en: 'Sort requests' }, dit: { fr: 'Changez ce qui compte pour vous, l’ordre se refait.', en: 'Change what matters to you and the order follows.' } },
  { id: 'preparer', nom: { fr: 'Préparer une réponse', en: 'Draft a reply' }, dit: { fr: 'Il écrit le brouillon. Vous relisez, vous envoyez.', en: 'It writes the draft. You check it, you send it.' } },
  { id: 'matin', nom: { fr: 'Le travail du matin', en: 'The morning list' }, dit: { fr: 'Ce qui est fait depuis hier soir, et ce qui vous attend.', en: 'What got done overnight, and what is waiting for you.' } },
]
export const meuble = {
  titre: { fr: 'Six métiers,\nun seul meuble.', en: 'Six jobs,\none cabinet.' },
  chapo: { fr: 'Faites-le tourner. Chaque face est un poste de travail où l’assistant fait une chose, et une seule. Vous pouvez tout toucher.', en: 'Give it a turn. Each side is a desk where the assistant does one thing only. You can touch everything.' },
  scenario: { fr: 'Scénario d’exemple, sans IA', en: 'Sample scenario, no AI' }, choisir: { fr: 'Choisir un métier', en: 'Choose a job' },
  avant: { fr: 'Face précédente :', en: 'Previous side:' }, apres: { fr: 'Face suivante :', en: 'Next side:' }, tourner: { fr: 'Tourner', en: 'Turn' },
} satisfies Record<string, L>

/** `piece` et `phrase` désignent la source dans content/assistant.ts ; sans elles, l'assistant passe la main. */
export const conversation: { dit: L; reponse: L; piece?: string; phrase?: number }[] = [
  { dit: { fr: 'Une révision complète, c’est combien ?', en: 'How much is a full service?' }, reponse: { fr: '95 €. Le démontage des roues et de la transmission est compris.', en: '€95. That includes taking apart the wheels and drivetrain.' }, piece: 'tarifs', phrase: 1 },
  { dit: { fr: 'Et c’est prêt quand ?', en: 'And when will it be ready?' }, reponse: { fr: 'En cinq jours ouvrés, puisque vous parlez d’une révision complète.', en: 'Within five working days, since you’re asking about a full service.' }, piece: 'conditions', phrase: 0 },
  { dit: { fr: 'Je peux vous le laisser quelques jours après ?', en: 'Can I leave it with you for a few days afterwards?' }, reponse: { fr: 'Oui, quinze jours sans frais. Ensuite, le gardiennage coûte 2 € par jour.', en: 'Yes, fifteen days at no charge. After that, storage is €2 a day.' }, piece: 'conditions', phrase: 3 },
  { dit: { fr: 'Vous avez rayé mon cadre la dernière fois.', en: 'You scratched my frame last time.' }, reponse: { fr: 'Je ne peux pas en juger moi-même. Je passe votre message à l’atelier, avec notre conversation, pour qu’une personne vous réponde.', en: 'I can’t judge that myself. I’m passing your message to the workshop, along with this conversation, so a person can reply.' } },
]
export const repondreT = {
  aide: { fr: 'Vous êtes le client. Choisissez la suite.', en: 'You are the customer. Choose what comes next.' }, bonjour: { fr: 'Bonjour, ici l’assistant de l’atelier. Je ne suis pas une personne, mais je peux en prévenir une.', en: 'Hello, this is the workshop’s assistant. I’m not a person, but I can fetch one.' },
  main: { fr: 'Passé à une personne', en: 'Handed to a person' }, source: { fr: 'Source :', en: 'Source:' }, fin: { fr: 'La conversation est finie. L’atelier en garde la trace.', en: 'The conversation is over. The workshop keeps a record of it.' }, encore: { fr: 'Recommencer', en: 'Start again' },
} satisfies Record<string, L>

export const champs = { nom: { fr: 'Nom', en: 'Name' }, demande: { fr: 'Demande', en: 'Request' }, quand: { fr: 'Quand', en: 'When' }, adresse: { fr: 'Adresse', en: 'Address' }, tel: { fr: 'Téléphone', en: 'Phone' } } satisfies Record<string, L>
export type Champ = keyof typeof champs
export type Bout = string | [Champ, string]
export const vracs: { nom: L; bouts: L<Bout[]> }[] = [
  { nom: { fr: 'Un message vocal', en: 'A voicemail' }, bouts: {
    fr: ['Oui bonjour, euh, c’est ', ['nom', 'Madame Vasseur'], ', je vous appelle parce que j’ai ', ['demande', 'un lave-vaisselle qui fuit'], ', enfin je crois que c’est lui, bref. Ce serait bien ', ['quand', 'jeudi après 17 h'], ' si vous pouvez. J’habite ', ['adresse', 'au 8 rue des Tilleuls'], ', le portail est ouvert. Vous me rappelez au ', ['tel', '06 39 98 04 12'], ' ? Merci, au revoir.'],
    en: ['Oh hello, um, this is ', ['nom', 'Mrs Vasseur'], ', I’m calling because I’ve got ', ['demande', 'a leaking dishwasher'], ', well I think that’s what it is, anyway. ', ['quand', 'Thursday after 5 pm'], ' would be good if you can. I live at ', ['adresse', '8 Linden Road'], ', the gate is open. Could you ring me back on ', ['tel', '07700 900 412'], '? Thanks, bye.'] } },
  { nom: { fr: 'Un e-mail pressé', en: 'A hurried email' }, bouts: {
    fr: ['Bonjour ! On cherche une salle pour ', ['demande', 'un anniversaire, 14 personnes'], ', plutôt ', ['quand', 'le samedi 14 juin au soir'], ', on n’est pas compliqués, il y aura deux enfants et un gâteau qu’on apporte. Dites-moi vite si c’est possible, sinon on fera ça chez mon frère. ', ['nom', 'Inès'], ', envoyé depuis mon téléphone.'],
    en: ['Hi! We’re looking for a room for ', ['demande', 'a birthday, 14 people'], ', ideally ', ['quand', 'Saturday 14 June, evening'], ', we’re easy-going, there’ll be two children and a cake we’re bringing. Let me know soon if you can, otherwise we’ll do it at my brother’s. ', ['nom', 'Inès'], ', sent from my phone.'] } },
]
export const rangerT = {
  ranger: { fr: 'Ranger ce message', en: 'File this message' }, defaire: { fr: 'Remettre en vrac', en: 'Undo' }, absent: { fr: 'Pas dans le message. L’assistant le demandera.', en: 'Not in the message. The assistant will ask.' }, attente: { fr: 'vide', en: 'empty' },
  fini: { fr: 'Rangé. Le message d’origine est gardé avec la fiche.', en: 'Filed. The original message is kept with the record.' }, choix: { fr: 'Message à ranger', en: 'Message to file' },
} satisfies Record<string, L>

/** Compte rendu inventé. Le résumé est calculé, voir components/ia/calcul.ts. */
export const longTexte: { titre: L; phrases: L<string[]> } = {
  titre: { fr: 'Compte rendu de l’association du four à pain', en: 'Minutes of the bread oven society' },
  phrases: {
    fr: ['La réunion a commencé à 18 h 10 dans la petite salle, car la grande était prise par la chorale.', 'Onze adhérents étaient présents.', 'Le toit du four fuit depuis l’hiver, et la réparation du toit ne peut plus attendre.', 'Jeanne a montré des photos, puis un seau.', 'Deux devis ont été reçus pour la réparation du toit : 2 400 € et 3 150 €.', 'Une discussion a suivi sur la couleur des tuiles, sans conclusion.', 'Le devis de 3 150 € pour le toit, gouttières comprises, est adopté par neuf voix contre deux.', 'Quelqu’un a rappelé que le café était offert par la boulangerie.', 'Les travaux du toit commenceront le 2 mai et dureront deux semaines.', 'Paul prête son jardin pour entreposer les échelles.', 'Pendant les travaux du toit, le four sera fermé.', 'Un adhérent a demandé s’il fallait repeindre la porte, ce sera vu plus tard.', 'La séance a été levée à 19 h 40, et les chaises ont été rangées.'],
    en: ['The meeting started at 6:10 pm in the small room, because the choir had taken the large one.', 'Eleven members were present.', 'The oven roof has been leaking since winter, and the roof repair can no longer wait.', 'Jeanne passed round some photos, then a bucket.', 'Two quotes came in for the roof repair: €2,400 and €3,150.', 'A discussion followed about the colour of the tiles, without a conclusion.', 'The €3,150 quote for the roof, gutters included, was adopted by nine votes to two.', 'Someone pointed out that the coffee was a gift from the bakery.', 'The roof work will start on 2 May and take two weeks.', 'Paul is lending his garden to store the ladders.', 'During the roof work, the oven will be closed.', 'One member asked whether the door needed repainting; this will be looked at later.', 'The meeting closed at 7:40 pm, and the chairs were put away.'],
  },
}
export const resumerT = {
  curseur: { fr: 'Ce qu’on garde', en: 'How much to keep' }, tout: { fr: 'Tout le texte', en: 'The full text' }, court: { fr: 'L’essentiel', en: 'The essentials' }, fermer: { fr: 'Refermer les blancs', en: 'Close the gaps' }, sur: { fr: 'phrases sur', en: 'sentences out of' }, sec: { fr: 'secondes de lecture environ', en: 'seconds to read, roughly' },
  honnete: { fr: 'Ici, un petit calcul garde les phrases dont les mots reviennent le plus. Aucune n’est réécrite. Une vraie IA reformule, et peut se tromper : on garde donc toujours l’original à côté.', en: 'Here, a small calculation keeps the sentences whose words come up most. None are rewritten. A real AI rephrases, and can get it wrong: so the original always stays alongside.' },
} satisfies Record<string, L>

export const criteres = { urgence: { fr: 'L’urgence', en: 'Urgency' }, montant: { fr: 'Le montant', en: 'Value' }, fidele: { fr: 'Les clients fidèles', en: 'Loyal customers' }, attente: { fr: 'L’attente', en: 'Waiting time' } } satisfies Record<string, L>
export type Critere = keyof typeof criteres
/** valeurs de 0 à 1 ; `pourquoi` dit la raison quand ce critère fait passer le message devant */
export const demandes: { id: string; dit: L; valeurs: Record<Critere, number>; pourquoi: Record<Critere, L> }[] = [
  { id: 'chauffage', dit: { fr: 'Plus de chauffage depuis ce matin, et j’ai un bébé.', en: 'No heating since this morning, and I have a baby.' }, valeurs: { urgence: 1, montant: .1, fidele: 0, attente: .05 }, pourquoi: { urgence: { fr: 'panne en cours', en: 'breakdown right now' }, montant: { fr: 'dépannage', en: 'call-out' }, fidele: { fr: 'nouveau client', en: 'new customer' }, attente: { fr: 'attend depuis 1 h', en: 'waiting for 1 hour' } } },
  { id: 'bains', dit: { fr: 'Pouvez-vous chiffrer une salle de bains complète ?', en: 'Can you quote for a complete bathroom?' }, valeurs: { urgence: .1, montant: 1, fidele: 0, attente: .5 }, pourquoi: { urgence: { fr: 'rien d’urgent', en: 'nothing urgent' }, montant: { fr: 'gros chantier', en: 'large job' }, fidele: { fr: 'nouveau client', en: 'new customer' }, attente: { fr: 'attend depuis hier', en: 'waiting since yesterday' } } },
  { id: 'facture', dit: { fr: 'Il y a une erreur sur ma facture de mars.', en: 'There is a mistake on my March invoice.' }, valeurs: { urgence: .35, montant: .15, fidele: .7, attente: 1 }, pourquoi: { urgence: { fr: 'à corriger', en: 'needs correcting' }, montant: { fr: 'petite somme', en: 'small amount' }, fidele: { fr: 'client depuis six ans', en: 'customer for six years' }, attente: { fr: 'attend depuis trois jours', en: 'waiting for three days' } } },
  { id: 'robinet', dit: { fr: 'Un robinet à changer, sans presse, en juin.', en: 'A tap to replace, no rush, some time in June.' }, valeurs: { urgence: 0, montant: .05, fidele: 0, attente: .15 }, pourquoi: { urgence: { fr: 'sans presse', en: 'no rush' }, montant: { fr: 'petite intervention', en: 'small job' }, fidele: { fr: 'nouveau client', en: 'new customer' }, attente: { fr: 'attend depuis 4 h', en: 'waiting for 4 hours' } } },
  { id: 'entretien', dit: { fr: 'L’entretien des trois chaudières, comme chaque année.', en: 'Servicing for the three boilers, same as every year.' }, valeurs: { urgence: .2, montant: .45, fidele: 1, attente: .3 }, pourquoi: { urgence: { fr: 'à prévoir', en: 'to schedule' }, montant: { fr: 'trois appareils', en: 'three units' }, fidele: { fr: 'client depuis neuf ans', en: 'customer for nine years' }, attente: { fr: 'attend depuis ce matin', en: 'waiting since this morning' } } },
]
export const trierT = {
  poids: { fr: ['Ignorer', 'Compter', 'D’abord'], en: ['Ignore', 'Count', 'First'] } as L<string[]>,
  boite: { fr: 'La boîte d’un chauffagiste, ce matin', en: 'A heating engineer’s inbox, this morning' }, compte: { fr: 'Ce qui compte', en: 'What counts' }, rien: { fr: 'Rien ne compte : ordre d’arrivée.', en: 'Nothing counts: order of arrival.' }, premier: { fr: 'En tête :', en: 'At the top:' },
}

export const preparer = {
  recu: { fr: 'Bonjour, le vase est arrivé fêlé. C’était un cadeau pour samedi, je suis très déçue. Claire', en: 'Hello, the vase arrived cracked. It was a present for Saturday and I’m very disappointed. Claire' } as L,
  recuDe: { fr: 'Reçu à 8 h 12', en: 'Received at 8:12 am' } as L, brouillon: { fr: 'Le brouillon, à corriger comme vous voulez', en: 'The draft, yours to change' } as L, ton: { fr: 'Le ton', en: 'Tone' } as L,
  tons: { fr: ['Direct', 'Cordial', 'Chaleureux'], en: ['Direct', 'Friendly', 'Warm'] } as L<string[]>,
  textes: {
    fr: ['Bonjour,\n\nNous vous renvoyons un vase aujourd’hui. Il arrive vendredi. Vous pouvez garder l’autre.\n\nL’atelier', 'Bonjour Claire,\n\nNous sommes désolés pour ce vase. Un nouveau part aujourd’hui, mieux emballé, et arrive vendredi, donc avant samedi. Vous n’avez rien à nous renvoyer.\n\nBonne journée,\nL’atelier', 'Bonjour Claire,\n\nUn cadeau qui arrive cassé, c’est vraiment décevant, et nous en sommes désolés. Un nouveau vase part aujourd’hui, emballé par nos soins, et il sera chez vous vendredi. L’autre peut finir en pot à crayons, vous n’avez rien à renvoyer.\n\nTrès bel anniversaire samedi,\nL’atelier'],
    en: ['Hello,\n\nWe are sending a new vase today. It arrives on Friday. Please keep the other one.\n\nThe workshop', 'Hello Claire,\n\nWe’re sorry about the vase. A new one leaves today, better packed, and arrives on Friday, so before Saturday. There is nothing to send back.\n\nBest wishes,\nThe workshop', 'Hello Claire,\n\nA present that turns up broken is a real let-down, and we’re so sorry. A new vase leaves today, packed by hand, and will be with you on Friday. The other one might make a decent pencil pot; there’s nothing to send back.\n\nHappy birthday for Saturday,\nThe workshop'],
  } as L<string[]>,
  verifier: { fr: 'À vérifier avant d’envoyer :', en: 'Check before sending:' } as L,
  points: { fr: [['La livraison vendredi', 'délai lu dans vos conditions d’envoi'], ['Le remplacement', 'permis par votre règle « casse au transport »']], en: [['Delivery on Friday', 'taken from your shipping terms'], ['The replacement', 'allowed by your “damaged in transit” rule']] } as L<string[][]>,
  piege: { fr: 'Relisez bien : personne n’a parlé d’anniversaire. L’assistant l’a supposé, à vous de l’enlever.', en: 'Read carefully: nobody mentioned a birthday. The assistant assumed it, so take it out.' } as L,
  envoyer: { fr: 'C’est moi qui envoie', en: 'I’ll send it myself' } as L, vide: { fr: 'La réponse est vide. Écrivez au moins une phrase.', en: 'The reply is empty. Write at least one sentence.' } as L,
  parti: { fr: 'Relu et validé par vous. Ici, rien n’est parti : dans votre outil, c’est ce geste, et lui seul, qui envoie.', en: 'Checked and approved by you. Nothing was sent here: in your tool, this gesture, and only this one, sends the message.' } as L,
  reprendre: { fr: 'Reprendre le brouillon', en: 'Back to the draft' } as L, mienne: { fr: 'Retrouver ma version', en: 'Restore my version' } as L,
}

export const matin = {
  heure: { fr: 'Mardi, 7 h 30', en: 'Tuesday, 7:30 am' } as L, fait: { fr: 'Fait cette nuit', en: 'Done overnight' } as L, attend: { fr: 'Attend votre décision', en: 'Waiting for your decision' } as L,
  faits: { fr: ['Sept questions sur les horaires, répondues avec la source.', 'Deux rendez-vous placés mercredi, dans les trous de l’agenda.', 'Trois longs e-mails résumés en deux lignes chacun.', 'Une facture reçue, rangée au bon endroit.'], en: ['Seven questions about opening hours, answered with the source.', 'Two appointments booked on Wednesday, in the gaps in your diary.', 'Three long emails summed up in two lines each.', 'One invoice received, filed in the right place.'] } as L<string[]>,
  decisions: [
    { id: 'remise', dit: { fr: 'Une cliente fidèle demande 10 % de remise.', en: 'A loyal customer is asking for 10% off.' }, choix: { fr: ['Accorder', 'Refuser'], en: ['Agree', 'Decline'] }, suite: { fr: ['Accordée. La réponse est prête à relire.', 'Refusée. Un mot poli est prêt à relire.'], en: ['Agreed. The reply is ready to check.', 'Declined. A polite note is ready to check.'] } },
    { id: 'annule', dit: { fr: 'Un client annule deux jours après la date limite.', en: 'A customer is cancelling two days after the deadline.' }, choix: { fr: ['Faire une exception', 'Garder la règle'], en: ['Make an exception', 'Keep the rule'] }, suite: { fr: ['Exception notée, avec votre raison à compléter.', 'Règle gardée. L’article est cité dans la réponse.'], en: ['Exception noted, with your reason to fill in.', 'Rule kept. The clause is quoted in the reply.'] } },
    { id: 'prix', dit: { fr: 'Un fournisseur passe de 3,80 € à 4,20 € la pièce.', en: 'A supplier is going from €3.80 to €4.20 a unit.' }, choix: { fr: ['Accepter', 'Discuter'], en: ['Accept', 'Negotiate'] }, suite: { fr: ['Accepté. Le nouveau prix est à reporter dans vos fiches.', 'Un message de négociation est prêt à relire.'], en: ['Accepted. The new price needs updating in your records.', 'A message to negotiate is ready to check.'] } },
  ] as { id: string; dit: L; choix: L<string[]>; suite: L<string[]> }[],
  fini: { fr: 'Plus rien n’attend. Trois décisions, toutes prises par vous.', en: 'Nothing left waiting. Three decisions, all made by you.' } as L, reste: { fr: ['décision vous attend', 'décisions vous attendent'], en: ['decision waiting for you', 'decisions waiting for you'] } as L<string[]>, changer: { fr: 'Changer d’avis', en: 'Change my mind' } as L,
}

export const nuit = {
  titre: { fr: 'Vos clients écrivent à 23 h.\nL’assistant a déjà lu le dossier.', en: 'Your customers write at 11 pm.\nThe assistant has already read the file.' } as L,
  chapo: { fr: 'Une nuit dans une rue imaginaire. À chaque message, une fenêtre s’allume.', en: 'One night in an imaginary street. With each message, a window lights up.' } as L,
  /** heure décimale, au-delà de 24 après minuit */
  maisons: [
    { h: 19.7, lieu: { fr: 'Atelier de vélos', en: 'Bike workshop' }, dit: { fr: 'Vous êtes ouverts samedi ?', en: 'Are you open on Saturday?' }, fait: { fr: 'Répond tout de suite', en: 'Answers straight away' }, detail: { fr: 'Oui, jusqu’à 18 h 30. Source : Horaires et accès.', en: 'Yes, until 6:30 pm. Source: Opening hours.' } },
    { h: 21.1, lieu: { fr: 'Gîte', en: 'Guest house' }, dit: { fr: 'On peut venir avec le chien ?', en: 'Can we bring the dog?' }, fait: { fr: 'Répond tout de suite', en: 'Answers straight away' }, detail: { fr: 'Oui, un par chambre. Source : Règlement du gîte.', en: 'Yes, one per room. Source: House rules.' } },
    { h: 23.2, lieu: { fr: 'Plombier', en: 'Plumber' }, dit: { fr: 'Ça coule sous l’évier, beaucoup.', en: 'There’s a leak under the sink, a bad one.' }, fait: { fr: 'Prévient quelqu’un', en: 'Alerts someone' }, detail: { fr: 'C’est urgent : la personne de garde reçoit le message aussitôt.', en: 'It’s urgent: whoever is on call gets the message at once.' } },
    { h: 25.5, lieu: { fr: 'Boutique', en: 'Shop' }, dit: { fr: 'Où est mon colis ?', en: 'Where is my parcel?' }, fait: { fr: 'Répond tout de suite', en: 'Answers straight away' }, detail: { fr: 'En route, livraison jeudi. Source : suivi du transporteur.', en: 'On its way, due Thursday. Source: courier tracking.' } },
    { h: 27.8, lieu: { fr: 'Traiteur', en: 'Caterer' }, dit: { fr: 'Un buffet pour soixante, le 12 ?', en: 'A buffet for sixty, on the 12th?' }, fait: { fr: 'Prépare un brouillon', en: 'Prepares a draft' }, detail: { fr: 'La date et le nombre sont notés. Le devis attend votre relecture.', en: 'Date and headcount noted. The quote is waiting for you to check it.' } },
    { h: 30.35, lieu: { fr: 'Salle de sport', en: 'Gym' }, dit: { fr: 'Je veux être remboursé.', en: 'I want my money back.' }, fait: { fr: 'Ne décide pas', en: 'Doesn’t decide' }, detail: { fr: 'Le message passe en haut de la liste du matin, avec le contrat.', en: 'The message goes to the top of the morning list, with the contract.' } },
  ] as { h: number; lieu: L; dit: L; fait: L; detail: L }[],
  matin: { fr: '7 h 30.\nVous arrivez.', en: '7:30 am.\nYou walk in.' } as L,
  bilan: { fr: 'Six messages. Trois ont reçu leur réponse, un a réveillé la bonne personne, deux vous attendent avec tout ce qu’il faut pour décider.', en: 'Six messages. Three have their answer, one woke the right person, two are waiting for you with everything you need to decide.' } as L,
  exemple: { fr: 'Rue, commerces et messages inventés pour l’exemple.', en: 'Street, businesses and messages made up for the example.' } as L,
}

export const limites = {
  titre: { fr: '« Je ne sais pas »\nest une bonne\nréponse.', en: '“I don’t know”\nis a good\nanswer.' } as L,
  chapo: { fr: 'Une IA se trompe parfois, avec beaucoup d’aplomb. On peut faire en sorte que ça se voie, et que ça n’aille pas plus loin.', en: 'An AI sometimes gets things wrong, and very confidently. What we can do is make mistakes visible, and stop them going any further.' } as L,
  seule: { fr: 'Ce qu’elle ferait toute seule', en: 'What it would do on its own' } as L, tenue: { fr: 'Comment on la tient', en: 'How we keep it in check' } as L,
  regles: [
    { non: { fr: 'Inventer un prix.', en: 'Make up a price.' }, oui: { fr: 'Elle répond à partir de vos documents et montre la phrase. Pas de phrase, pas de réponse.', en: 'It answers from your documents and shows the sentence. No sentence, no answer.' } },
    { non: { fr: 'Écrire à vos clients dans votre dos.', en: 'Write to your customers behind your back.' }, oui: { fr: 'Vous choisissez ce qui part seul et ce qui attend votre relecture. Au départ, on conseille de tout relire.', en: 'You choose what goes out alone and what waits for you. To begin with, we suggest you check everything.' } },
    { non: { fr: 'Trancher un litige, une embauche, un soin.', en: 'Settle a dispute, a hire, a treatment.' }, oui: { fr: 'Elle rassemble le dossier et s’arrête là. Une personne décide.', en: 'It gathers the file and stops there. A person decides.' } },
    { non: { fr: 'Se faire passer pour vous.', en: 'Pretend to be you.' }, oui: { fr: 'Elle se présente comme un assistant dès la première phrase, et sait passer la main.', en: 'It introduces itself as an assistant in the first sentence, and knows how to hand over.' } },
  ] as { non: L; oui: L }[],
  trajet: { fr: 'Et les données ? Voici leur trajet.', en: 'And the data? Here is where it goes.' } as L,
  /** `dehors` : l'étape où quelque chose sort de chez le client */
  etapes: [
    { lieu: { fr: 'Sur votre site', en: 'On your site' }, fait: { fr: 'Un client pose sa question.', en: 'A customer asks a question.' } },
    { lieu: { fr: 'Dans vos documents', en: 'In your documents' }, fait: { fr: 'L’assistant cherche les passages utiles.', en: 'The assistant looks for the useful passages.' } },
    { lieu: { fr: 'Chez un fournisseur d’IA', en: 'At an AI provider' }, fait: { fr: 'La question et ces passages y partent. La réponse s’y écrit.', en: 'The question and those passages go there. The answer is written there.' }, dehors: true },
    { lieu: { fr: 'Sur votre site', en: 'On your site' }, fait: { fr: 'La réponse revient, avec sa source.', en: 'The answer comes back, with its source.' } },
  ] as { lieu: L; fait: L; dehors?: true }[],
  ensemble: { fr: 'À décider ensemble, avant la première ligne de code', en: 'To decide together, before the first line of code' } as L,
  questions: { fr: ['Quels documents a-t-il le droit de lire, et lesquels jamais ?', 'Où sont gardées les conversations, et combien de temps ?', 'Quel fournisseur de modèle, dans quel pays, avec quel contrat ?', 'Qui peut relire les échanges dans votre équipe ?', 'Comment un client demande-t-il qu’on efface les siens ?'], en: ['Which documents may it read, and which ones never?', 'Where are conversations kept, and for how long?', 'Which model provider, in which country, under what contract?', 'Who on your team can read the exchanges?', 'How does a customer ask for theirs to be erased?'] } as L<string[]>,
  ecrit: { fr: 'Les réponses sont écrites dans le devis. En santé ou en droit, faites-les relire par votre conseil.', en: 'The answers are written into the quote. In health or law, have your adviser check them.' } as L,
  temoin: { fr: 'Celle-ci existe.\nElle prépare, puis elle s’arrête.', en: 'This one exists.\nIt prepares, then it stops.' } as L,
}

export const construction = {
  titre: { fr: 'On ne l’allume pas le premier jour.', en: 'We don’t switch it on the first day.' } as L,
  duree: { fr: 'Pour un assistant simple, comptez', en: 'For a simple assistant, allow' } as L, dureeFin: { fr: 'entre le devis signé et la mise en service. C’est une estimation, le devis fixe les dates.', en: 'between signing the quote and going live. This is an estimate; the quote sets the dates.' } as L,
  vous: { fr: 'De votre côté', en: 'Your part' } as L,
  fiches: [
    { titre: { fr: 'On lit vos documents.', en: 'We read your documents.' }, texte: { fr: 'Horaires, tarifs, conditions, réponses déjà envoyées. On repère ce qui manque et ce qui se contredit : l’assistant ne sera jamais plus clair que son dossier.', en: 'Hours, prices, terms, replies you’ve already sent. We spot what is missing and what contradicts itself: the assistant will never be clearer than its file.' }, vous: { fr: 'Rassembler ce que vous avez, même en désordre.', en: 'Gather what you have, even in a mess.' } },
    { titre: { fr: 'On lui pose des colles.', en: 'We try to catch it out.' }, texte: { fr: 'Les vraies questions de vos clients, les questions pièges, les questions sans réponse. On note chaque erreur et on corrige le dossier ou les consignes.', en: 'Your customers’ real questions, trick questions, questions with no answer. We write down each mistake and fix the file or the instructions.' }, vous: { fr: 'Dire si la réponse est celle que vous auriez faite.', en: 'Tell us whether you would have answered the same way.' } },
    { titre: { fr: 'On ouvre une petite porte.', en: 'We open a small door.' }, texte: { fr: 'D’abord pour votre équipe, ou sur une seule page du site. L’assistant prépare, vous validez. On élargit quand vous êtes tranquille.', en: 'First for your team, or on a single page of the site. The assistant prepares, you approve. We widen it once you’re comfortable.' }, vous: { fr: 'Choisir ce qui peut partir sans vous.', en: 'Choose what can go out without you.' } },
    { titre: { fr: 'On relit ses ratés.', en: 'We review what it missed.' }, texte: { fr: 'Les « je ne sais pas » sont la liste de ce qu’il faut ajouter au dossier. Les modèles changent aussi : on refait les essais avant d’en changer.', en: 'Every “I don’t know” tells you what to add to the file. Models change too: we run the tests again before switching.' }, vous: { fr: 'Prévenir quand un prix ou un horaire change.', en: 'Let us know when a price or an opening time changes.' } },
  ] as { titre: L; texte: L; vous: L }[],
}

export const cout = {
  titre: { fr: 'Le meuble\nse paie une fois.\nLa lampe,\nchaque mois.', en: 'You pay for\nthe cabinet once.\nThe lamp,\nevery month.' } as L,
  une: { fr: 'Une fois, en cuivre', en: 'Once, in copper' } as L, uneTexte: { fr: 'La lecture de vos documents, la construction, les essais et la mise en service.', en: 'Reading your documents, building it, testing it and putting it into service.' } as L,
  mois: { fr: 'Chaque mois, en eau', en: 'Every month, in water' } as L, parMois: { fr: 'par mois', en: 'a month' } as L,
  pourquoi: { fr: 'Pourquoi chaque mois ? Parce que l’IA ne vit pas chez vous. À chaque question, on interroge un modèle qui tourne chez un fournisseur, et il facture à l’usage : plus on lui parle, plus cela coûte. S’y ajoute l’hébergement.', en: 'Why every month? Because the AI doesn’t live with you. Each question goes to a model run by a provider, who bills by use: the more people talk to it, the more it costs. Hosting comes on top.' } as L,
  borne: { fr: 'Un plafond de dépense peut être posé dès le départ. Son montant est écrit dans le devis.', en: 'A spending cap can be set from the start. The amount is written into the quote.' } as L,
  arrondi: { fr: 'Le total mensuel est arrondi.', en: 'The monthly total is rounded.' } as L,
  usage: { fr: 'Usage du modèle', en: 'Model usage' } as L,
  fin: { fr: 'Notez la question qu’on vous pose le plus souvent.', en: 'Write down the question you get asked most.' } as L, finTexte: { fr: `Ce sera le premier essai de votre assistant. ${muet ? 'Gardez-la' : 'Envoyez-la-nous'} avec le document qui y répond, s’il existe.`, en: `It will be your assistant’s first test. ${muet ? 'Keep it' : 'Send it to us'} with the document that answers it, if there is one.` } as L,
  ecrire: muet ? { fr: 'Préparer ma lettre', en: 'Prepare my letter' } : { fr: 'Envoyer ma question', en: 'Send my question' } as L, estimer: { fr: 'Régler mon estimation', en: 'Adjust my estimate' } as L,
}
