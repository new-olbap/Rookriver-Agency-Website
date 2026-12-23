import type { L } from '@/lib/i18n'
import { statique } from '../lib/statique.ts'
import { muet, studio } from './studio.ts'

/** Pages légales. Les informations de l'entreprise viennent de content/studio.ts : un champ vide s'affiche « reste à graver ». */
const l = studio.legal
export const miseAJour = '2026-12-22'

/** `selon` : ce champ n'existe pas pour toutes les formes d'entreprise. */
type Champ = { nom: L; valeur: string; selon?: true; lien?: 'mailto:' | 'tel:' }
export const editeur: Champ[] = [
  { nom: { fr: 'Nom commercial', en: 'Trading name' }, valeur: studio.nom },
  { nom: { fr: 'Raison sociale', en: 'Registered name' }, valeur: l.raisonSociale },
  { nom: { fr: 'Forme juridique', en: 'Legal form' }, valeur: l.formeJuridique },
  { nom: { fr: 'Capital social', en: 'Share capital' }, valeur: l.capital, selon: true },
  { nom: { fr: 'Adresse du siège', en: 'Registered office' }, valeur: l.adresse },
  { nom: { fr: 'SIRET', en: 'SIRET number' }, valeur: l.siret },
  { nom: { fr: 'Immatriculation (RCS ou RNE)', en: 'Company register (RCS or RNE)' }, valeur: l.rcs, selon: true },
  { nom: { fr: 'TVA intracommunautaire', en: 'VAT number' }, valeur: l.tva, selon: true },
  { nom: { fr: 'Direction de la publication', en: 'Publication director' }, valeur: l.directeurPublication },
  { nom: { fr: 'E-mail', en: 'Email' }, valeur: studio.courriel, lien: 'mailto:' },
  { nom: { fr: 'Téléphone', en: 'Phone' }, valeur: studio.telephone, lien: 'tel:' },
]
/** Sur GitHub Pages, l'hébergeur est connu. Adresse relevée dans la déclaration de confidentialité de GitHub, qui ne publie aucun téléphone. */
export const hebergeur: Champ[] = statique ? [
  { nom: { fr: 'Nom', en: 'Name' }, valeur: 'GitHub, Inc. (GitHub Pages)' },
  { nom: { fr: 'Adresse', en: 'Address' }, valeur: '88 Colin P. Kelly Jr. St., San Francisco, CA 94107, USA' },
  { nom: { fr: 'Contact', en: 'Contact' }, valeur: 'support.github.com' },
] : [
  { nom: { fr: 'Nom', en: 'Name' }, valeur: l.hebergeurNom },
  { nom: { fr: 'Adresse', en: 'Address' }, valeur: l.hebergeurAdresse },
  { nom: { fr: 'Téléphone', en: 'Phone' }, valeur: l.hebergeurTelephone, lien: 'tel:' },
]
export const mediation: Champ[] = [{ nom: { fr: 'Médiateur de la consommation', en: 'Consumer mediator' }, valeur: l.mediateur }]
/** Ce qui manque encore pour que les pages légales soient complètes. Tant qu'il en reste, le site demande aux moteurs de recherche de ne pas l'afficher. */
export const manques = [...editeur, ...hebergeur, ...mediation].filter(c => !c.valeur && !c.selon)

export const mentions = {
  titre: { fr: 'Gravé dans\nla pierre.', en: 'Set in\nstone.' } satisfies L,
  texte: { fr: 'Qui édite ce site, qui l’héberge, et ce que valent les prix qu’on y lit.', en: 'Who publishes this site, who hosts it, and what the prices on it are worth.' } satisfies L,
  description: { fr: 'Mentions légales de Rook & River : éditeur, hébergeur, médiation, propriété des contenus et crédits.', en: 'Legal notice for Rook & River: publisher, host, mediation, ownership of content and credits.' } satisfies L,
  vide: { fr: 'Reste à graver', en: 'Still to be carved' } satisfies L,
  selon: { fr: 'Reste à graver, selon le statut', en: 'Still to be carved, depending on the legal form' } satisfies L,
  chantier: { fr: 'Cette page n’est pas complète : il y manque {n} informations.', en: 'This page is not complete: {n} pieces of information are missing.' } satisfies L,
  editeur: { fr: 'L’éditeur', en: 'The publisher' } satisfies L,
  hebergeur: { fr: 'L’hébergeur', en: 'The host' } satisfies L,
  blocs: [
    { id: 'mediation', nom: { fr: 'En cas de désaccord', en: 'If we disagree' }, p: [
      { fr: 'Dites-le-nous d’abord : la plupart des problèmes se règlent en un message.', en: 'Tell us first: most problems are settled in one message.' },
      { fr: 'Si vous êtes un particulier et que notre réponse ne suffit pas, vous pouvez saisir gratuitement un médiateur de la consommation (articles L611-1 et suivants du Code de la consommation).', en: 'If you are a consumer and our answer is not enough, you can refer the matter to a consumer mediator free of charge (articles L611-1 onwards of the French Consumer Code).' }] },
    { id: 'prix', nom: { fr: 'Les prix', en: 'The prices' }, p: [
      { fr: 'Les montants affichés sur ce site, y compris ceux du configurateur, sont des estimations. Ils ne sont pas une offre. Seul un devis signé fixe le prix, le délai et le contenu.', en: 'The amounts shown on this site, including those from the configurator, are estimates. They are not an offer. Only a signed quote sets the price, the schedule and the content.' },
      { fr: 'Aucun paiement n’est encaissé depuis ce site sans un lien envoyé par le studio.', en: 'No payment is taken on this site without a link sent by the studio.' }] },
    { id: 'contenus', nom: { fr: 'Ce qui est à qui', en: 'What belongs to whom' }, p: [
      { fr: 'Les textes, les images, les modèles 3D, les sons et le code de ce site ont été faits pour Rook & River.' + (muet ? '' : ' Pour en reprendre un morceau, demandez-nous : on dit souvent oui.'), en: 'The words, images, 3D models, sounds and code of this site were made for Rook & River.' + (muet ? '' : ' To reuse a piece of it, ask us: we often say yes.') },
      { fr: 'Les projets marqués « Concept studio » sont inventés. Les marques, les personnes et les chiffres qu’on y voit n’existent pas. Les projets marqués « Projet réel » existent, et leurs données de démonstration sont fictives.', en: 'Projects marked “Studio concept” are made up. The brands, people and figures in them do not exist. Projects marked “Real project” do exist, and their demo data is fictitious.' }] },
    { id: 'credits', nom: { fr: 'Merci à', en: 'Thanks to' }, p: [
      { fr: 'Nos titres sont composés en Berge, une police que nous avons tirée de Sporting Grotesque, de Lucas Le Bihan (Velvetyne). Son esperluette vient d’Anybody, d’Etcetera Type Co. Les textes sont en Literata, de TypeTogether. Toutes sont sous licence libre SIL Open Font License 1.1.', en: 'Our headings are set in Berge, a typeface we derived from Sporting Grotesque by Lucas Le Bihan (Velvetyne). Its ampersand comes from Anybody by Etcetera Type Co. The text is set in Literata by TypeTogether. All are under the free SIL Open Font License 1.1.' },
      { fr: 'La tour, les couronnes et les scènes ont été modélisées ici, dans Blender. Les sons sont calculés par votre navigateur. Aucune photo de banque d’images.', en: 'The tower, the crowns and the scenes were modelled here, in Blender. The sounds are computed by your browser. No stock photography.' }] },
    { id: 'acces', nom: { fr: 'Un obstacle ?', en: 'Something in the way?' }, p: [
      { fr: 'Ce site se parcourt au clavier, sans animation et sans 3D si vous le préférez.' + (muet ? '' : ' Si quelque chose vous arrête quand même, écrivez-nous : nous le corrigerons et nous vous enverrons l’information autrement.'), en: 'You can browse this site with a keyboard, without motion and without 3D if you prefer.' + (muet ? '' : ' If something still stops you, write to us: we will fix it and send you the information another way.') }] },
  ],
}

export type Traitement = { id: string; nom: L; donnees: L; base: L; duree: L }
export const confidentialite = {
  titre: { fr: 'Ici, vos traces\ns’effacent.', en: 'Here, your tracks\nwash away.' } satisfies L,
  texte: { fr: 'Pas de cookie, pas de publicité, pas de mesure d’audience. Tant que vous n’envoyez rien, nous ne savons pas qui vous êtes.', en: 'No cookies, no ads, no audience tracking. Until you send something, we do not know who you are.' } satisfies L,
  /** remplace le texte ci-dessus dès qu'une mesure d'audience est branchée (NEXT_PUBLIC_MESURE_SCRIPT) */
  texteMesure: { fr: 'Pas de cookie, pas de publicité. Nous comptons les pages lues, sans vous reconnaître ni vous suivre ailleurs.', en: 'No cookies, no ads. We count the pages that get read, without recognising you or following you elsewhere.' } satisfies L,
  mesure: { fr: 'La mesure d’audience', en: 'Audience measurement' } satisfies L,
  mesureTexte: { fr: 'Nous comptons la page lue, le site d’où vous venez, le type d’appareil et le pays. Ni cookie, ni identifiant : impossible de savoir que c’est vous. C’est notre intérêt légitime de savoir ce qui est lu (article 6.1.f du RGPD). Ces comptes sont effacés après vingt-cinq mois au plus.', en: 'We count the page read, the site you came from, the type of device and the country. No cookie, no identifier: there is no way to know it is you. Knowing what gets read is our legitimate interest (article 6.1.f of the GDPR). These counts are erased after twenty-five months at most.' } satisfies L,
  geste: { fr: 'Marchez sur la plage. La rivière fait le reste.', en: 'Walk on the beach. The river does the rest.' } satisfies L,
  description: { fr: 'Ce que Rook & River fait de vos données : ce que vous nous envoyez, ce qui reste sur votre appareil, combien de temps, et vos droits.', en: 'What Rook & River does with your data: what you send us, what stays on your device, for how long, and your rights.' } satisfies L,
  appareil: {
    nom: { fr: 'Sur votre appareil, en ce moment', en: 'On your device, right now' },
    texte: { fr: 'Le site garde trois petites notes dans votre navigateur, pour vous éviter de tout recommencer. Elles y restent jusqu’à ce que vous les effaciez. Le brouillon et l’estimation ne partent que si vous nous les envoyez ; les réglages, jamais. Voici ce qu’elles contiennent à cet instant.', en: 'The site keeps three small notes in your browser, so you never have to start over. They stay there until you erase them. The draft and the estimate only leave if you send them to us; the settings never do. Here is what they hold at this moment.' },
    notes: [
      { cle: 'rr-prefs', nom: { fr: 'Vos réglages', en: 'Your settings' }, quoi: { fr: 'Qualité d’image, lumière, mouvement, son, et le nombre de vos visites, pour raccourcir l’ouverture quand vous revenez.', en: 'Picture quality, light, motion, sound, and how many times you came, to shorten the opening when you return.' } },
      { cle: 'rr-tour', nom: { fr: 'Votre estimation', en: 'Your estimate' }, quoi: { fr: 'Vos réponses au configurateur et le nom que vous y écrivez, pour les reprendre plus tard.', en: 'Your answers in the configurator and the name you type there, so you can pick up later.' } },
      { cle: 'rr-contact', nom: { fr: 'Votre brouillon', en: 'Your draft' }, quoi: statique ? { fr: 'Le message que vous écrivez, sans les pièces jointes. Il reste ici jusqu’à ce que vous l’effaciez.', en: 'The message you are writing, without attachments. It stays here until you erase it.' } : { fr: 'Le message que vous n’avez pas encore envoyé, sans les pièces jointes. Il disparaît une fois le message parti.', en: 'The message you have not sent yet, without attachments. It disappears once the message is gone.' } },
    ],
    rien: { fr: 'Rien pour le moment', en: 'Nothing for now' }, garde: { fr: 'Présente, {n} octets', en: 'Present, {n} bytes' }, voir: { fr: 'Lire la note', en: 'Read the note' },
  },
  envoi: { fr: 'Quand vous nous écrivez', en: 'When you write to us' } satisfies L,
  entetes: { donnees: { fr: 'Ce que nous recevons', en: 'What we receive' }, base: { fr: 'De quel droit', en: 'On what grounds' }, duree: { fr: 'Combien de temps', en: 'For how long' } } satisfies Record<string, L>,
  traitements: [
    { id: 'devis', nom: { fr: 'Vous demandez un devis', en: 'You ask for a quote' }, donnees: { fr: 'Votre nom, votre e-mail et votre message. Le reste est facultatif : entreprise, téléphone, budget, date, façon de vous répondre, fichiers, estimation. S’y ajoutent la langue du site, l’heure de l’envoi et, si vous venez d’un de nos projets ou du labo, le nom de cette page.', en: 'Your name, your email and your message. The rest is optional: company, phone, budget, date, how to reply, files, estimate. We also get the language of the site, the time you sent it and, if you came from one of our projects or the labs, the name of that page.' }, base: { fr: 'Vous nous demandez de préparer un contrat (article 6.1.b du RGPD).', en: 'You are asking us to prepare a contract (article 6.1.b of the GDPR).' }, duree: { fr: 'Trois ans après notre dernier échange. Si nous travaillons ensemble, le devis et les factures sont gardés dix ans, comme la loi le demande.', en: 'Three years after our last exchange. If we work together, the quote and invoices are kept for ten years, as French law requires.' } },
    { id: 'question', nom: { fr: 'Vous nous écrivez pour autre chose', en: 'You write about something else' }, donnees: { fr: 'Les mêmes informations, selon ce que vous remplissez.', en: 'The same information, depending on what you fill in.' }, base: { fr: 'Notre intérêt légitime : vous répondre (article 6.1.f du RGPD).', en: 'Our legitimate interest: answering you (article 6.1.f of the GDPR).' }, duree: { fr: 'Un an après notre réponse.', en: 'One year after our reply.' } },
    { id: 'abus', nom: { fr: 'Le formulaire se protège', en: 'The form protects itself' }, donnees: { fr: 'Votre adresse IP, pour refuser les envois en rafale. Le temps passé sur le formulaire, pour reconnaître les robots.', en: 'Your IP address, to refuse bursts of messages. The time spent on the form, to spot bots.' }, base: { fr: 'Notre intérêt légitime : écarter les robots (article 6.1.f du RGPD).', en: 'Our legitimate interest: keeping bots out (article 6.1.f of the GDPR).' }, duree: { fr: 'Adresse IP : dix minutes après votre dernier envoi, dans la mémoire vive du serveur. Le formulaire ne l’écrit nulle part. Le temps passé n’est pas gardé.', en: 'IP address: ten minutes after your last message, in the server’s working memory. The form never writes it down. The time spent is not kept.' } },
  ] satisfies Traitement[] as Traitement[],
  recoit: { fr: 'Qui le reçoit', en: 'Who receives it' } satisfies L,
  recoitTexte: { fr: 'Le studio, et les services qui transportent ou gardent le message : {liste}. Nous ne vendons et ne prêtons vos données à personne.', en: 'The studio, and the services that carry or store the message: {liste}. We do not sell or lend your data to anyone.' } satisfies L,
  recoitPersonne: { fr: 'Pour l’instant, personne : aucun service d’envoi n’est branché, et le formulaire vous le dit au lieu de faire semblant.', en: 'For now, nobody: no delivery service is connected, and the form tells you so instead of pretending.' } satisfies L,
  /** version sans serveur, avec une adresse e-mail publique */
  recoitMessagerie: { fr: 'Le studio, dans sa boîte e-mail. Le site n’envoie rien lui-même : la lettre part de votre messagerie. Nous ne vendons et ne prêtons vos données à personne.', en: 'The studio, in its own inbox. The site sends nothing itself: the letter leaves from your email app. We do not sell or lend your data to anyone.' } satisfies L,
  ia: { fr: 'L’assistant de démonstration', en: 'The demo assistant' } satisfies L,
  iaActif: { fr: 'Ce que vous écrivez à l’assistant est transmis à Anthropic, aux États-Unis, qui calcule la réponse selon ses propres conditions. Nous n’en gardons rien. Votre adresse IP sert à limiter les rafales, comme pour le formulaire. N’y mettez pas d’information personnelle.', en: 'What you write to the assistant is sent to Anthropic, in the United States, which computes the answer under its own terms. We keep none of it. Your IP address is used to limit bursts, as with the form. Please do not enter personal information.' } satisfies L,
  iaInactif: { fr: 'Aujourd’hui, il cherche dans cinq documents d’exemple, dans votre navigateur et sans IA. Rien de ce que vous lui écrivez ne part.', en: 'Today it searches five sample documents, inside your browser and without AI. Nothing you write to it leaves.' } satisfies L,
  /** affiché seulement quand le paiement est activé */
  acompte: { fr: 'Si vous payez un acompte', en: 'If you pay a deposit' } satisfies L,
  acompteTexte: { fr: 'Le lien que nous vous envoyons ouvre une page de Stripe. Nous donnons à Stripe la référence du devis et le montant. Vous tapez votre carte chez Stripe, selon ses propres conditions : nous ne la voyons jamais.', en: 'The link we send you opens a Stripe page. We give Stripe the quote reference and the amount. You type your card details on Stripe, under its own terms: we never see them.' } satisfies L,
  hebergement: { fr: 'L’hébergeur', en: 'The host' } satisfies L,
  hebergementTexte: { fr: 'Comme tout serveur, celui qui livre ces pages note les connexions pour rester en sécurité : adresse IP, heure, adresse de la page. Un lien du configurateur contient vos choix, jamais votre nom. Le nom de l’hébergeur est dans les mentions légales.', en: 'Like any server, the one delivering these pages logs connections to stay secure: IP address, time, page address. A configurator link holds your choices, never your name. The host is named in the legal notice.' } satisfies L,
  /** version GitHub Pages */
  hebergementGithub: { fr: 'Ces pages sont livrées par GitHub Pages, aux États-Unis. GitHub garde l’adresse IP de chaque visiteur pour sa sécurité, selon sa propre politique :', en: 'These pages are delivered by GitHub Pages, in the United States. GitHub keeps each visitor’s IP address for its own security, under its own policy:' } satisfies L,
  droits: { fr: 'Vos droits', en: 'Your rights' } satisfies L,
  droitsTexte: { fr: 'Vous pouvez demander à voir vos données, à les corriger, à les effacer, à en limiter l’usage, à les récupérer, ou vous opposer à leur traitement. ' + (muet ? 'Ce site ne nous a transmis aucune donnée sur vous. Ce qui est sur votre appareil s’efface avec « Effacer mes traces ».' : 'Écrivez-nous : nous répondons en un mois au plus.') + ' Aucune décision n’est prise automatiquement à votre sujet.', en: 'You can ask to see your data, correct it, erase it, limit its use, take it with you, or object to its processing. ' + (muet ? 'This site has sent us no data about you. What is on your device can be erased with “Erase my traces”.' : 'Write to us: we answer within one month at most.') + ' No decision about you is ever automatic.' } satisfies L,
  cnil: { fr: 'Pas satisfait de notre réponse ? Vous pouvez saisir la CNIL.', en: 'Not happy with our answer? You can turn to the CNIL, the French data protection authority.' } satisfies L,
  ecrire: { fr: 'Demander mes données', en: 'Ask for my data' } satisfies L,
  relire: { fr: 'Les durées et les destinataires décrits ici sont des propositions tant que l’entreprise n’est pas identifiée.', en: 'The durations and recipients described here are proposals until the company is identified.' } satisfies L,
  jour: { fr: 'Mis à jour le', en: 'Updated on' } satisfies L,
}
