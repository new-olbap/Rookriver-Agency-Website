import type { L } from '@/lib/i18n'
import type { TypeProjet } from './tarifs'
import type { Route } from './routes'

/** « \n » : retour à la ligne partout. « | » : au mobile seulement. « ~ » : sur grand écran seulement. */
export const accroche = {
  metiers: { fr: ['Sites web,', 'assistants IA,', 'automatisations,', 'identités.'], en: ['Websites,', 'AI assistants,', 'automation,', 'identities.'] },
  debout: { fr: 'On les|bâtit\nune fois.', en: 'We build\nthem|once.' },
  eau: { fr: 'Ensuite,~|ça coule|de source.', en: 'After that,~|they run|like water.' },
}

export const mots: { mot: string; titre: L; texte: L }[] = [
  { mot: 'ROOK', titre: { fr: 'Rook, c’est ce qui tient.', en: 'Rook is what holds.' }, texte: { fr: 'Le dessin, la structure, le code. Des murs droits, sur lesquels on peut s’appuyer.', en: 'Design, structure, code. Straight walls you can lean on.' } },
  { mot: 'RIVER', titre: { fr: 'River, c’est ce qui circule.', en: 'River is what flows.' }, texte: { fr: 'Les messages, les rendez-vous, les factures, les réponses. Ils arrivent au bon endroit sans que personne les porte.', en: 'Messages, bookings, invoices, answers. They reach the right place without anyone carrying them.' } },
]

type Phrase = { dit: L; titre: L; choses: L[]; projet?: TypeProjet; vers: { route: Route; nom: L }; /** adresse du configurateur déjà rempli */ quoi?: string }
/** On entre par le problème, pas par le nom du service. L'ordre est celui des étages de la tour, de bas en haut. */
export const besoin = {
  titre: { fr: 'Où est-ce que ça coince ?', en: 'Where does it get stuck?' } as L,
  aide: { fr: 'Choisissez la phrase que vous pourriez dire.', en: 'Pick the sentence you could have said.' } as L,
  phrases: [
    { dit: { fr: 'Je recopie des factures le dimanche.', en: 'I copy out invoices on Sundays.' }, titre: { fr: 'On installe la machine qui recopie à votre place.', en: 'We install the machine that does the copying for you.' },
      choses: [{ fr: 'Les factures partent et se rangent', en: 'Invoices go out and file themselves' }, { fr: 'Les rendez-vous se prennent et se rappellent', en: 'Appointments get booked and remembered' }, { fr: 'Les demandes arrivent chez la bonne personne', en: 'Requests reach the right person' }],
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
    { dit: { fr: 'Je ne sais pas par où commencer.', en: 'I don’t know where to start.' }, titre: { fr: 'Alors on commence par des questions. Il y en a sept, et aucune n’est technique.', en: 'Then we start with questions. There are seven, and none of them are technical.' },
      choses: [{ fr: 'Vous repartez avec une fourchette de prix', en: 'You leave with a price range' }, { fr: 'Sans compte, sans e-mail à donner', en: 'No account, no email to hand over' }, { fr: 'Vous pouvez l’enregistrer et revenir', en: 'You can save it and come back' }],
      vers: { route: 'configurateur', nom: { fr: 'Commencer par la première', en: 'Start with the first one' } } },
  ] satisfies Phrase[] as Phrase[],
}
