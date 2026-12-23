import type { Sujet } from '@/lib/contact'
import type { L } from '@/lib/i18n'
import { statique } from '../lib/statique.ts'
import { muet, studio } from './studio.ts'

/**
 * Textes de la page Contact. À relire par l'équipe : ce qui est écrit ici engage le studio
 * (qui lit, comment on répond, ce qu'on ne fait pas). N'ajoutez un délai que si vous le tenez.
 */
export const contact = {
  titre: { fr: 'C’est votre\ntour.', en: 'Your\nmove.' },
  intro: {
    fr: 'Répondez à votre rythme, votre lettre s’écrit toute seule.',
    en: 'Answer at your own pace and your letter writes itself.',
  },
  /**
   * Version sans serveur (GitHub Pages). Avec une adresse dans NEXT_PUBLIC_CONTACT_EMAIL, la lettre s'ouvre dans la messagerie du visiteur ; sans adresse, il ne peut que l'emporter.
   * `debut` s'affiche dès l'arrivée : personne ne le découvre après trois minutes d'écriture.
   */
  sansServeur: studio.courriel ? {
    debut: { fr: 'À la fin, elle s’ouvre dans votre messagerie et c’est vous qui l’envoyez.', en: 'At the end it opens in your own email app, and you send it yourself.' },
    t: { fr: 'Votre lettre est prête.', en: 'Your letter is ready.' },
    p: { fr: 'Elle s’ouvre dans votre messagerie, déjà écrite. Rien ne part tant que vous n’avez pas appuyé sur Envoyer.', en: 'It opens in your email app, already written. Nothing is sent until you press Send.' },
  } : {
    debut: { fr: 'Ce formulaire n’est pas encore relié à notre boîte : à la fin, vous pourrez emporter votre lettre.', en: 'This form is not connected to our inbox yet: at the end, you can take your letter with you.' },
    t: { fr: 'Votre lettre est prête.', en: 'Your letter is ready.' },
    p: { fr: 'Ce formulaire n’est pas encore relié à notre boîte : rien ne part d’ici. Emportez-la.', en: 'This form is not connected to our inbox yet, so nothing leaves from here. Take your letter with you.' },
  },
  /** la même version, tant qu'il reste une ligne à écrire */
  inachevee: { t: { fr: 'Votre lettre n’est pas finie.', en: 'Your letter isn’t finished yet.' }, p: { fr: 'À compléter', en: 'Still to fill in' } },
  /** la même version, sans JavaScript */
  sansJs: { fr: 'Cette lettre s’écrit avec JavaScript. Sans lui, elle ne peut être ni remplie ni copiée.', en: 'This letter needs JavaScript. Without it, it can be neither filled in nor copied.' },
  /** une messagerie peut couper un long message ouvert depuis un lien */
  longue: { fr: 'Elle est longue, votre messagerie peut la couper. Ouvrir la messagerie copie aussi la lettre entière : vous n’aurez qu’à la coller.', en: 'It is a long one, so your email app may cut it short. Opening the app also copies the whole letter: just paste it in.' },
  tout: { fr: 'Tout voir d’un coup', en: 'Show me everything at once' },
  parPas: { fr: 'Revenir aux questions une par une', en: 'Go back to one question at a time' },
  brouillon: { fr: 'Votre brouillon est resté sur cet appareil.', en: 'Your draft was kept on this device.' },
  brouillonJoints: { fr: 'Les fichiers, eux, ne peuvent pas être gardés : il faudra les joindre à nouveau.', en: 'Files cannot be kept, so you will need to attach them again.' },
  effacer: { fr: 'Tout effacer', en: 'Clear everything' },
  suivant: { fr: 'Suivant', en: 'Next' },
  passer: { fr: 'Passer', en: 'Skip' },
  revenir: { fr: 'Question précédente', en: 'Previous question' },
  modifier: { fr: 'modifier', en: 'edit' },
  lettre: { fr: 'Votre lettre', en: 'Your letter' },
  donnees: {
    fr: [muet ? 'Vos réponses restent sur cet appareil. Le détail est sur la page ' : 'Vos réponses nous servent à vous répondre. Le détail est sur la page ', 'Confidentialité', '.'],
    en: [muet ? 'Your answers stay on this device. The details are on the ' : 'We use your answers to reply to you. The details are on the ', 'Privacy', ' page.'],
  } as L<string[]>,
  envoyer: { fr: 'Envoyer ma lettre', en: 'Send my letter' },
  enCours: { fr: 'Votre lettre part…', en: 'Your letter is on its way…' },
  montant: { fr: 'Ou votre montant', en: 'Or your own figure' },
  joindre: { fr: 'Joindre un fichier', en: 'Attach a file' },
  joindreAide: { fr: 'Trois au plus, 4 Mo en tout : PDF, image, DOCX ou TXT.', en: 'Up to three, 4 MB in total: PDF, image, DOCX or TXT.' },
  retirer: { fr: 'Retirer', en: 'Remove' },
  copier: { fr: 'Copier ma lettre', en: 'Copy my letter' },
  copie: { fr: 'Lettre copiée', en: 'Letter copied' },
  copieRatee: { fr: 'Ce navigateur bloque la copie. Voici votre lettre, à copier à la main :', en: 'This browser blocks copying. Here is your letter, to copy by hand:' },
  aJoindre: { fr: 'Fichiers à joindre', en: 'Files to attach' },
  parCourriel: { fr: 'L’envoyer depuis ma messagerie', en: 'Send it from my own email' },
  encore: { fr: 'Réessayer', en: 'Try again' },
  estimation: { fr: 'Votre estimation est jointe', en: 'Your estimate is attached' },
  parMois: { fr: 'par mois', en: 'a month' },
  vu: { fr: 'Page vue avant d’écrire', en: 'Page seen before writing' },
  acompte: {
    recu: { fr: 'Vous revenez de la page de paiement. Si votre paiement a abouti, vous recevrez la confirmation de la banque ou du prestataire. D’ici, nous ne pouvons pas le vérifier. Un doute ? Écrivez-nous.', en: 'You are back from the payment page. If your payment went through, the bank or payment provider will send you a confirmation. We cannot check it from here. Not sure? Write to us.' },
    indisponible: { fr: 'Ce lien de paiement n’est pas valable, ou ne l’est plus. Aucun paiement n’a été lancé. Écrivez-nous et nous regarderons ensemble.', en: 'This payment link is not valid, or no longer is. No payment was started. Write to us and we will look into it together.' },
    annule: { fr: 'Vous avez quitté la page de paiement avant la fin. Si vous voyez malgré tout un débit, votre banque peut vous dire où il en est. Une question sur le devis ? Écrivez-nous.', en: 'You left the payment page before the end. If you still see a charge, your bank can tell you where it stands. A question about the quote? Write to us.' },
  },
} as const

/** Les questions. `aide` commence par « Facultatif » quand on peut passer. */
export const questions: Record<'nom' | 'sujet' | 'budget' | 'date' | 'entreprise' | 'reponse' | 'courriel' | 'fin', { q: L; aide: L }> = {
  nom: { q: { fr: 'Comment vous appelez-vous ?', en: 'What is your name?' }, aide: { fr: 'Votre prénom suffit.', en: 'First name is fine.' } },
  sujet: { q: { fr: 'Qu’est-ce qui vous amène ?', en: 'What brings you here?' }, aide: { fr: 'Pour laisser un message, quatre questions suffisent ensuite.', en: 'To leave a message, only four short questions follow.' } },
  budget: { q: { fr: 'Avez-vous un budget en tête ?', en: 'Do you have a budget in mind?' }, aide: { fr: 'Facultatif. Voici trois repères tirés de nos offres. Vous pouvez aussi écrire le vôtre.', en: 'Optional. Here are three reference points from our packages. You can also write your own.' } },
  date: { q: { fr: 'Y a-t-il une date à tenir ?', en: 'Is there a date to meet?' }, aide: { fr: 'Facultatif. Une ouverture, un mariage, un salon.', en: 'Optional. An opening, a wedding, a trade show.' } },
  entreprise: { q: { fr: 'Pour qui travaillez-vous ?', en: 'Who do you work for?' }, aide: { fr: 'Facultatif. Votre entreprise, votre association, votre école.', en: 'Optional. Your company, your charity, your school.' } },
  reponse: { q: { fr: 'Comment voulez-vous qu’on vous réponde ?', en: 'How should we get back to you?' }, aide: { fr: 'On s’en tient à votre choix.', en: 'We will stick to what you choose.' } },
  courriel: { q: { fr: 'À quelle adresse vous écrire ?', en: 'What is your email address?' }, aide: muet ? { fr: 'Elle figurera dans votre lettre.', en: 'It will appear in your letter.' } : { fr: 'Relisez-la bien : c’est là que partira notre réponse.', en: 'Do check it: this is where our reply will go.' } },
  fin: { q: statique ? { fr: 'Relisez votre lettre.', en: 'Read your letter over.' } : { fr: 'Relisez, puis envoyez.', en: 'Read it over, then send it.' }, aide: { fr: 'Un passage ne va pas ? Touchez-le dans la lettre pour le changer.', en: 'Something off? Tap it in the letter to change it.' } },
}
export const descriptions: Record<Sujet, { q: L; aide: L }> = {
  projet: { q: { fr: 'Quelle est votre idée ?', en: 'Tell us your idea.' }, aide: { fr: 'Ce que c’est, à qui ça sert. Même en désordre.', en: 'What it is and who it is for. Messy is fine.' } },
  devis: { q: { fr: 'Qu’est-ce qu’on doit chiffrer ?', en: 'What should we price?' }, aide: { fr: 'Ce que vous avez déjà, et ce qu’il vous faut.', en: 'What you already have, and what you need.' } },
  question: { q: { fr: 'Que voulez-vous nous dire ?', en: 'What would you like to tell us?' }, aide: { fr: 'Une question, un souci, une envie. Rien n’est trop simple.', en: 'A question, a problem, an idea. Nothing is too simple.' } },
  partenariat: { q: { fr: 'Que pourrait-on faire ensemble ?', en: 'What could we do together?' }, aide: { fr: 'Votre métier, et ce que vous cherchez chez nous.', en: 'What you do, and what you are looking for from us.' } },
  support: { q: { fr: 'De quoi avez-vous besoin ?', en: 'What do you need?' }, aide: { fr: 'Ce que vous faisiez, ce que vous avez vu à l’écran.', en: 'What you were doing, what you saw on screen.' } },
}
export const champs = {
  sujet: { fr: 'Le sujet', en: 'Subject' }, nom: { fr: 'Votre nom', en: 'Your name' }, courriel: { fr: 'Votre e-mail (facultatif pour un appel)', en: 'Your email (optional for a call)' },
  entreprise: { fr: 'Votre entreprise (facultatif)', en: 'Your company (optional)' }, description: { fr: 'Votre message', en: 'Your message' },
  budget: { fr: 'Votre budget (facultatif)', en: 'Your budget (optional)' }, date: { fr: 'Date souhaitée (facultatif)', en: 'Preferred date (optional)' },
  reponse: { fr: 'Comment vous répondre', en: 'How to reply' }, telephone: { fr: 'Votre téléphone', en: 'Your phone number' }, telephoneSi: { fr: 'Téléphone (pour un appel)', en: 'Phone number (for a call)' },
  fichiers: { fr: 'Pièces jointes (facultatif)', en: 'Attachments (optional)' },
} satisfies Record<string, L>
export const sansBudget: L = { fr: 'Je ne sais pas encore', en: 'I don’t know yet' }

/** Ce qui s'affiche quand la lettre n'est pas partie. Seul `livre` dit qu'elle est arrivée. */
export const pannes = {
  non_configure: { t: { fr: 'Votre lettre n’est pas partie.', en: 'Your letter has not been sent.' }, p: { fr: 'Le formulaire n’est pas encore relié à une boîte de réception. C’est de notre côté, vous n’avez rien fait de travers. Votre lettre est gardée ici.', en: 'This form is not connected to an inbox yet. That is on our side, you did nothing wrong. Your letter is kept here.' } },
  echec: { t: { fr: 'Votre message n’est pas parti.', en: 'Your message did not go through.' }, p: { fr: 'Il est gardé ici, rien n’est perdu. Réessayez dans un instant.', en: 'It is kept here, nothing is lost. Try again in a moment.' } },
  trop: { t: { fr: 'Trop d’envois d’affilée.', en: 'Too many attempts in a row.' }, p: { fr: 'Celui-ci n’est pas parti. Attendez une dizaine de minutes, puis réessayez. Votre lettre est gardée ici.', en: 'This one was not sent. Wait about ten minutes, then try again. Your letter is kept here.' } },
  refuse: { t: { fr: 'Le site a refusé l’envoi.', en: 'The site refused to send it.' }, p: { fr: 'Notre filtre contre les robots s’est trompé, ou la page est ouverte depuis trop longtemps. Rechargez-la : votre lettre sera encore là, seuls les fichiers seront à remettre.', en: 'Our robot filter got it wrong, or the page has been open too long. Reload it: your letter will still be here, only files need attaching again.' } },
  hors_ligne: { t: { fr: 'Vous êtes hors ligne.', en: 'You are offline.' }, p: { fr: 'Rien n’est parti. Votre lettre est gardée ici. Réessayez quand la connexion revient.', en: 'Nothing was sent. Your letter is kept here. Try again once you are back online.' } },
  coupe: { t: { fr: 'Pas de réponse.', en: 'No answer.' }, p: { fr: 'L’envoi a pris trop de temps ou la connexion a coupé : nous ne savons pas si votre lettre est arrivée. Elle est gardée ici, vous pouvez la renvoyer.', en: 'Sending took too long or the connection dropped, so we cannot tell whether your letter arrived. It is kept here and you can send it again.' } },
} satisfies Record<string, { t: L; p: L }>
export const livre = {
  titre: { fr: 'C’est parti.', en: 'It’s arrived.' },
  texte: { fr: 'Votre lettre est arrivée au studio. Notez sa référence, elle nous aidera à la retrouver.', en: 'Your letter has reached the studio. Note its reference, it will help us find it.' },
  suite: { courriel: { fr: 'Nous vous répondrons par e-mail, à', en: 'We will reply by email, to' }, telephone: { fr: 'Nous vous appellerons au', en: 'We will call you on' }, visio: { fr: 'Nous vous proposerons un appel vidéo, par e-mail à', en: 'We will suggest a video call, by email to' } },
  sansFichiers: { fr: 'Vos fichiers, eux, ne sont pas partis : ce formulaire n’a pas pu les transmettre. Gardez-les, vous pourrez les joindre à notre premier échange.', en: 'Your files did not go with it: this form could not pass them on. Keep them, you can attach them to our first exchange.' },
  fichiersCourriel: { fr: 'Les envoyer par e-mail maintenant', en: 'Email them now' },
  relire: { fr: 'Relire ma lettre', en: 'Read my letter again' },
  autre: { fr: 'Écrire une autre lettre', en: 'Write another letter' },
}

/** Ce qui se passe après. La réponse montrée est un exemple, annoncé comme tel. */
export const apres = {
  titre: { fr: 'Puis\nle nôtre.', en: 'Then\nours.' },
  qui: {
    fr: 'Une personne du studio lit votre lettre en entier. Elle vous répond par le moyen que vous avez choisi. Nous n’affichons pas de délai ici : il dépend des lettres déjà reçues.',
    en: 'Someone at the studio reads your letter from start to finish. They reply the way you asked. We don’t post a response time here: it depends on the letters already waiting.',
  },
  exemple: { fr: 'Voici un exemple de réponse. Camille et son atelier sont inventés.', en: 'Here is a sample reply. Camille and her workshop are made up.' },
  /** {prix} est remplacé par la fourchette calculée dans lib/prix.ts */
  passages: [
    { note: { fr: 'On redit ce qu’on a compris.', en: 'We say back what we understood.' }, texte: { fr: 'Bonjour Camille. Vous ouvrez un atelier de céramique en mars, et vous voulez que les gens réservent leur place sans vous téléphoner.', en: 'Hello Camille. You are opening a pottery workshop in March, and you want people to book a place without phoning you.' } },
    { note: { fr: 'On demande ce qui manque.', en: 'We ask for what is missing.' }, texte: { fr: 'Deux questions avant d’aller plus loin. Combien de personnes par cours ? Et faut-il payer à la réservation, ou sur place ?', en: 'Two questions before we go further. How many people per class? And should they pay when booking, or on the day?' } },
    { note: { fr: 'On donne un ordre de prix.', en: 'We give you a price range.' }, texte: { fr: 'Pour un site de quatre pages avec réservation, comptez {prix}. Le devis dira le montant exact, et ce qu’il contient.', en: 'For a four-page site with booking, expect {prix}. The quote will give the exact amount, and what it covers.' } },
    { note: { fr: 'On dit si on n’est pas les bons.', en: 'We say so if we are not the right people.' }, texte: { fr: 'Et si un simple agenda en ligne vous suffit pour commencer, nous vous le dirons aussi.', en: 'And if a simple online calendar is enough to get you started, we will tell you that too.' } },
  ] as { note: L; texte: L }[],
}
export const refus = {
  titre: { fr: 'Ce que nous ne faisons pas', en: 'What we don’t do' },
  lignes: [
    { t: { fr: 'Vous abonner à une lettre d’information', en: 'Sign you up to a newsletter' }, p: { fr: 'Écrire ici n’abonne à rien.', en: 'Writing here does not subscribe you to anything.' } },
    { t: { fr: 'Vous appeler quand vous préférez l’écrit', en: 'Phone you when you prefer writing' }, p: { fr: 'Le téléphone n’est demandé que si vous le choisissez.', en: 'We only ask for a number if you choose the phone.' } },
    { t: { fr: 'Donner un prix ferme sans avoir lu', en: 'Name a firm price before reading' }, p: { fr: 'Une fourchette, oui. Le prix définitif est écrit dans le devis.', en: 'A range, yes. The final price is written in the quote.' } },
    { t: { fr: 'Commencer sans votre accord écrit', en: 'Start without your written go-ahead' }, p: { fr: 'Ce que vous acceptez est écrit dans le devis.', en: 'What you agree to is written in the quote.' } },
  ] as { t: L; p: L }[],
}
export const mots = {
  titre: { fr: 'Pas facile à raconter ?', en: 'Hard to put into words?' },
  texte: { fr: 'Complétez cette phrase, on la joindra à votre lettre avec un premier ordre de prix.', en: 'Finish this sentence and we will attach it to your letter, with a first price range.' },
  avant: { fr: 'Il me faudrait', en: 'I could do with' }, de: { fr: 'de', en: 'with' }, page: { fr: 'page', en: 'page' }, pages: { fr: 'pages', en: 'pages' },
  quoi: { fr: 'Type de projet', en: 'Type of project' }, combien: { fr: 'Nombre de pages', en: 'Number of pages' },
  joindre: { fr: 'Joindre à ma lettre', en: 'Attach to my letter' }, preciser: { fr: 'Préciser dans le configurateur', en: 'Refine it in the configurator' },
} satisfies Record<string, L>
