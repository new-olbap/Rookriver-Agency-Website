import type { L } from '../lib/i18n'
import type { envies, Raison } from '../components/tarifs/pile'
import type { IdFonction, IdOffre, TypeProjet } from './tarifs'

/** Textes de la page Tarifs. {x} est remplacé par un nombre ou un prix calculé : aucun montant n'est écrit ici. */
export const T = {
  titre: { fr: 'Tarifs', en: 'Pricing' },
  description: { fr: 'Le prix d’un site web, d’un assistant IA ou d’une automatisation, bloc par bloc : ce qui se paie une fois, ce qui revient chaque mois, et ce qui n’est pas compris.', en: 'What a website, an AI assistant or an automation costs, piece by piece: what you pay once, what comes back every month, and what is not included.' },
  h1: { fr: 'Rien ne monte\nen douce.', en: 'Nothing rises\non the sly.' },
  intro: { fr: 'Chaque chose a son prix, donc son poids. Posez un bloc dans le bassin : l’eau monte d’autant. Rien d’autre ne la fait bouger.', en: 'Each thing has a price, so each has a weight. Drop a block in the tank and the water rises by that much. Nothing else moves it.' },
  surSite: { fr: 'Votre bassin', en: 'Your tank' },
  uneFois: { fr: 'une fois', en: 'once' }, parMois: { fr: 'par mois', en: 'a month' }, travail: { fr: 'de travail', en: 'of work' },
  verserOffre: { fr: 'Verser une offre toute faite', en: 'Pour in a ready-made offer' }, vider: { fr: 'Vider', en: 'Empty it' },
  scene: { fr: 'Bassin en coupe. L’échelle est en euros. Le niveau de l’eau est le haut de la fourchette.', en: 'Cross-section of a tank. The scale is in euros. The water level is the top of the price range.' },
  glisser: { fr: 'Glisser', en: 'Drag' }, retirer: { fr: 'Retirer', en: 'Take out' },
  filet: { fr: 'Chaque mois, à part', en: 'Monthly, kept apart' },
  choisir: { fr: 'Prenez vos blocs.', en: 'Pick your blocks.' },
  choisirAide: { fr: 'Cochez, ou faites glisser jusque dans l’eau. Pour en retirer un, décochez-le ou sortez-le du bassin. Au doigt, gardez le bloc appuyé un instant avant de le tirer.', en: 'Tick one, or drag it into the water. To remove it, untick it or pull it out of the tank. On a touch screen, hold the block for a moment before you drag it.' },
  projets: { fr: 'Ce qu’on construit', en: 'What we build' }, options: { fr: 'Ce qu’on ajoute', en: 'What we add' }, reglages: { fr: 'La taille et le style', en: 'Size and style' },
  pages: { fr: 'Nombre de pages', en: 'Number of pages' }, moins: { fr: 'Une page de moins', en: 'One page fewer' }, plus: { fr: 'Une page de plus', en: 'One more page' }, sansPages: { fr: 'Aucun projet posé ne se compte en pages.', en: 'None of your projects is priced by the page.' },
  style: { fr: 'Style', en: 'Style' },
  styleAide: { fr: 'Un style plus travaillé demande plus d’heures de dessin.', en: 'A more elaborate style takes more hours of design.' },
  compris: { fr: 'déjà compris', en: 'already included' },
  detail: { fr: 'Ligne par ligne', en: 'Line by line' }, total: { fr: 'En tout', en: 'In all' }, chaque: { fr: 'chaque mois', en: 'every month' },
  arrondi: { fr: 'Le niveau de l’eau montre le haut de la fourchette. Chaque ligne est arrondie, le total aussi : ils peuvent différer de quelques dizaines d’euros.', en: 'The water level shows the top of the range. Each line is rounded and so is the total, so they can differ by a few tens of euros.' },
  vide: { fr: 'Le bassin est vide, l’eau est à zéro. Posez un premier projet, ou versez une offre.', en: 'The tank is empty and the water is at zero. Drop in a first project, or pour in an offer.' },
  dit: {
    pose: { fr: 'Bloc posé : {x}.', en: 'Block in: {x}.' }, retire: { fr: 'Bloc retiré : {x}.', en: 'Block out: {x}.' }, verse: { fr: 'Offre versée.', en: 'Offer poured in.' }, regle: { fr: 'Niveau mis à jour.', en: 'Level updated.' },
    refus: { projet: { fr: '{x} : il faut d’abord un projet pour la porter.', en: '{x}: it needs a project to sit on first.' }, visuel: { fr: '{x} : cette option va avec un site, une boutique ou une application.', en: '{x}: this one goes with a website, a shop or an app.' }, compris: { fr: '{x} : déjà compris dans votre projet, rien à ajouter.', en: '{x}: already part of your project, nothing to add.' } },
  },
  continuer: { fr: 'Continuer dans le configurateur', en: 'Carry on in the configurator' }, devis: { fr: 'Demander un devis', en: 'Ask for a quote' },

  regle: {
    cuivre: { fr: 'En cuivre,\nce qui se paie\nune fois.', en: 'In copper,\nwhat you pay\nonce.' }, eau: { fr: 'En eau, ce qui revient chaque mois.', en: 'In water, what comes back every month.' },
    cuivreTexte: { fr: 'C’est le travail : écouter, dessiner, écrire le code, vérifier, mettre en ligne. Une fois payé, il ne revient pas sur la facture. Voici où commence chaque bloc.', en: 'This is the work: listening, designing, writing the code, checking it, putting it online. Once paid for, it does not come back on a bill. Here is where each block starts.' },
    page: { fr: '{x} par page en plus', en: '{x} per extra page' },
    groupes: [
      { nom: { fr: 'Création', en: 'Design and build' }, projets: ['site', 'portfolio', 'boutique', 'application', 'identite', 'experience'], fonctions: [] },
      { nom: { fr: 'Automatisation', en: 'Automation' }, projets: ['automatisation'], fonctions: ['automatisation'] },
      { nom: { fr: 'Agents IA', en: 'AI agents' }, projets: ['assistant'], fonctions: ['ia'] },
      { nom: { fr: 'Options', en: 'Add-ons' }, projets: [], fonctions: ['seo', 'reservation', 'paiement', 'cms', 'multilingue', 'comptes', 'tableau', 'animations', 'troisd'] },
    ] as { nom: L; projets: TypeProjet[]; fonctions: IdFonction[] }[],
    seul: { fr: 'sans site autour', en: 'on its own' }, dansSite: { fr: 'ajouté à un site', en: 'added to a website' },
    eauTexte: { fr: 'C’est ce qui fait vivre la chose une fois en ligne. Une partie ne passe que par nous pour aller à d’autres, et nous préférons vous dire à qui.', en: 'This keeps the thing alive once it is online. Some of it is really for other people, and we would rather tell you who.' },
    filets: [
      { cle: 'hebergement', qui: { fr: 'À l’hébergeur', en: 'To the host' }, quoi: { fr: 'Hébergement et nom de domaine', en: 'Hosting and domain name' }, texte: { fr: 'La machine qui garde votre site allumé, et la location de votre adresse. Dès qu’il y a quelque chose en ligne.', en: 'The machine that keeps your site switched on, and the rental of your address. As soon as something is online.' } },
      { cle: 'ia', qui: { fr: 'Au modèle d’IA', en: 'To the AI model' }, quoi: { fr: 'Usage d’un assistant IA', en: 'Running an AI assistant' }, texte: { fr: 'Chaque réponse coûte quelques sous à la société qui fait tourner le modèle. Plus on lui parle, plus cela coûte.', en: 'Every answer costs a little at the company that runs the model. The more people talk to it, the more it costs.' } },
      { cle: 'automatisation', qui: { fr: 'À l’outil', en: 'To the tool' }, quoi: { fr: 'Usage d’une automatisation', en: 'Running an automation' }, texte: { fr: 'Le service qui surveille, range et envoie pendant que vous faites autre chose.', en: 'The service that watches, files and sends while you get on with something else.' } },
      { cle: 'maintenance', qui: { fr: 'À nous', en: 'To us' }, quoi: { fr: 'Maintenance, si vous la voulez', en: 'Maintenance, if you want it' }, texte: { fr: 'Mises à jour, sauvegardes, petites retouches. C’est un choix, jamais une condition pour avoir un site.', en: 'Updates, backups, small edits. It is a choice, never a condition for having a website.' } },
    ] as { cle: string; qui: L; quoi: L; texte: L }[],
    eauFin: { fr: 'Le devis écrit qui encaisse quoi, et à quel nom sont les comptes.', en: 'The quote says who is paid what, and whose name the accounts are in.' },
  },

  ecluses: {
    titre: { fr: 'Quatre\nprofondeurs.', en: 'Four\ndepths.' }, texte: { fr: 'La même eau, quatre fonds. Touchez un bassin : le fil descend jusqu’à son prix.', en: 'Same water, four floors. Touch a basin and the plumb line drops to its price.' },
    groupe: { fr: 'Choisir une offre', en: 'Choose an offer' }, sansFond: { fr: 'le fond se mesure ensemble', en: 'we measure this one together' },
    pour: { fr: 'Pour qui', en: 'Who it is for' }, dedans: { fr: 'Compris', en: 'Included' }, dehors: { fr: 'Pas compris, à ajouter si besoin', en: 'Not included, add if you need it' }, duree: { fr: 'Durée', en: 'Time' }, mois: { fr: 'Ensuite', en: 'Then' },
    verser: { fr: 'Verser dans le bassin', en: 'Pour it into the tank' }, verserExemple: { fr: 'Verser cet exemple', en: 'Pour in this example' },
    page: { fr: '{x} pages', en: '{x} pages' }, style: { fr: 'style {x}', en: '{x} style' }, base: { fr: 'lisible sur téléphone comme sur grand écran', en: 'works on a phone as well as a big screen' },
    qui: {
      essentiel: { fr: 'Un artisan, une association, un étudiant : on vous cherche par votre nom, et il faut qu’on tombe sur vous, pas sur un vieil annuaire.', en: 'A tradesperson, a charity, a student: people look you up by name, and they should find you, not an old directory.' },
      signature: { fr: 'Un restaurant, un cabinet, une marque : vos clients comparent, et votre site doit avoir votre allure à vous.', en: 'A restaurant, a practice, a brand: your customers compare, and your site should look like you and nobody else.' },
      immersion: { fr: 'Un lancement, un lieu, un objet qu’on veut faire tourner dans ses mains avant de venir le voir en vrai.', en: 'A launch, a place, an object people want to turn over in their hands before they come and see it.' },
      surmesure: { fr: 'Une entreprise qui a besoin de plusieurs outils branchés ensemble : une application, un assistant, des tâches qui se font seules.', en: 'A company that needs several tools wired together: an app, an assistant, tasks that run on their own.' },
    } satisfies Record<IdOffre, L>,
    calcul: { fr: 'Il n’y a pas de prix affiché, mais il y a une règle. On additionne les mêmes blocs que plus haut. Le plus gros projet compte en entier. Les suivants comptent à {k}, parce que le travail de départ est partagé. Le devis écrit le total.', en: 'There is no price tag, but there is a rule. We add up the same blocks as above. The biggest project counts in full. The others count at {k}, because the groundwork is shared. The quote gives the total.' },
    exemple: { fr: 'Un exemple : une application web, un assistant IA et la maintenance.', en: 'An example: a web app, an AI assistant and maintenance.' },
  },

  trouver: {
    titre: { fr: 'Dites-le en une phrase.', en: 'Say it in one sentence.' },
    a: { fr: 'Il me faut', en: 'I need' }, b: { fr: 'Pour la taille, je dirais', en: 'As for size, I would say' }, c: { fr: 'Et ce qui compte le plus, c’est', en: 'And what matters most is' },
    choix: { fr: 'choisir', en: 'choose' },
    plusieurs: { fr: 'plusieurs choses à la fois', en: 'several things at once' },
    tailles: { 1: { fr: 'une seule page', en: 'a single page' }, 3: { fr: 'deux ou trois pages', en: 'two or three pages' }, 6: { fr: 'une demi-douzaine de pages', en: 'half a dozen pages' }, 12: { fr: 'une douzaine de pages', en: 'a dozen pages' } } as Record<number, L>,
    envies: { clair: { fr: 'que ce soit simple et clair', en: 'that it is simple and clear' }, unique: { fr: 'que ça ne ressemble qu’à moi', en: 'that it looks like me and no one else' }, marquant: { fr: 'qu’on en reparle le lendemain', en: 'that people bring it up the next day' } } satisfies Record<keyof typeof envies, L>,
    manque: { fr: 'Complétez la phrase, la réponse s’écrit ici.', en: 'Finish the sentence and the answer appears here.' },
    offre: { fr: 'Partez de l’offre {x}.', en: 'Start from {x}.' }, bloc: { fr: 'Un bloc seul suffit.', en: 'A single block will do.' },
    raisons: {
      seul: { fr: 'Aucune des quatre offres n’est faite pour ça, et ce n’est pas grave : ce travail se commande tout seul.', en: 'None of the four offers is made for this, and that is fine: this work can be ordered on its own.' },
      application: { fr: 'Parce qu’une application se dessine autour de votre façon de travailler : aucune taille toute faite ne lui va.', en: 'Because an app is drawn around the way you work, and no ready-made size fits.' },
      plusieurs: { fr: 'Parce que plusieurs outils menés ensemble partagent le travail de départ, et que cela se calcule au cas par cas.', en: 'Because several tools built together share the groundwork, and that has to be worked out case by case.' },
      experience: { fr: 'Parce que ce genre d’objet repose sur le mouvement et la 3D, et que c’est là que part le temps.', en: 'Because this kind of thing lives on motion and 3D, and that is where the time goes.' },
      immersif: { fr: 'Parce que ce dont on reparle, c’est ce qu’on a touché : il faut de la 3D et du mouvement, donc des heures.', en: 'Because people talk about what they got to touch: that takes 3D and motion, so it takes hours.' },
      boutique: { fr: 'Parce qu’une boutique demande déjà un catalogue, un panier et un paiement : la plus petite offre serait trop courte.', en: 'Because a shop already needs a catalogue, a basket and payment: the smallest offer would fall short.' },
      unique: { fr: 'Parce qu’un site qui ne ressemble qu’à vous demande un dessin fait pour vous, et que c’est surtout cela qu’on paie ici.', en: 'Because a site that looks only like you needs design made for you, and that is mostly what you pay for here.' },
      pages: { fr: 'Parce qu’au-delà de six pages, il faut penser la circulation entre elles, pas seulement les remplir.', en: 'Because beyond six pages you have to think about how people move between them, not just fill them.' },
      simple: { fr: 'Parce que peu de pages et un style simple suffisent à dire qui vous êtes : payer plus ne servirait à rien.', en: 'Because a few pages and a simple style are enough to say who you are: paying more would be pointless.' },
    } satisfies Record<Raison, L>,
    verser: { fr: 'Verser cette réponse dans le bassin', en: 'Pour this answer into the tank' },
  },

  comparer: {
    titre: { fr: 'Côte à côte, avec vos ajouts.', en: 'Side by side, with your extras.' }, texte: { fr: 'Ajoutez une option à une offre : son prix bouge en haut de la colonne, et nulle part ailleurs.', en: 'Add an option to an offer: its price moves at the top of that column, and nowhere else.' },
    legende: { fr: 'Comparaison des quatre offres', en: 'Comparison of the four offers' }, differences: { fr: 'Ne montrer que les différences', en: 'Only show the differences' }, surligner: { fr: 'Surligner {x}', en: 'Highlight {x}' }, ligne: { fr: 'Ce qu’on compare', en: 'What we compare' },
    gauche: { fr: 'Offre de gauche', en: 'Left-hand offer' }, droite: { fr: 'Offre de droite', en: 'Right-hand offer' }, balayer: { fr: 'Balayez le tableau pour changer l’offre de droite.', en: 'Swipe the table to change the right-hand offer.' },
    groupes: { creation: { fr: 'Création', en: 'Design and build' }, options: { fr: 'Options', en: 'Add-ons' }, auto: { fr: 'Automatisation', en: 'Automation' }, ia: { fr: 'Agents IA', en: 'AI agents' }, maintenance: { fr: 'Maintenance', en: 'Maintenance' }, recurrent: { fr: 'Coûts récurrents', en: 'Recurring costs' } },
    projet: { fr: 'Projet', en: 'Project' }, pages: { fr: 'Pages', en: 'Pages' }, style: { fr: 'Style', en: 'Style' }, duree: { fr: 'Temps de travail', en: 'Working time' }, mois: { fr: 'Par mois, tout compté', en: 'Per month, all in' },
    libre: { fr: 'à définir', en: 'to be agreed' }, ajouter: { fr: 'Ajouter', en: 'Add' }, ajoute: { fr: 'Ajouté', en: 'Added' }, compris: { fr: 'Compris', en: 'Included' }, prixDevis: { fr: 'écrit dans le devis', en: 'set by the quote' },
    pareil: { fr: 'Rien ne diffère dans cette partie.', en: 'No difference in this part.' }, verser: { fr: 'Verser', en: 'Pour in' }, dit: { fr: '{o} : {x}.', en: '{o}: {x}.' },
  },

  bouge: {
    monte: { fr: 'Ça monte', en: 'It goes up' }, descend: { fr: 'Ça descend', en: 'It goes down' },
    plus: [
      { n: 'urgence', t: { fr: 'Vous êtes pressé', en: 'You are in a hurry' }, p: { fr: 'Aller vite occupe plus de monde en même temps, sur tout le projet.', en: 'Going fast ties up more people at once, across the whole project.' } },
      { n: 'style', t: { fr: 'Le style est très travaillé', en: 'The style is very elaborate' }, p: { fr: 'Jusqu’à ce supplément sur le dessin, pour le style le plus exigeant. Les options, elles, ne bougent pas.', en: 'Up to this much more on the design, for the most demanding style. Add-ons stay the same.' } },
    ] as { n: string; t: L; p: L }[],
    moins: [
      { n: 'souple', t: { fr: 'Rien ne presse', en: 'There is no rush' }, p: { fr: 'On travaille dans les creux de l’agenda, et le prix en tient compte.', en: 'We work in the gaps of the calendar, and you get the benefit.' } },
      { n: 'ensemble', t: { fr: 'Vous menez deux projets ensemble', en: 'You run two projects together' }, p: { fr: 'À partir du deuxième, le travail de départ est déjà fait.', en: 'From the second one on, the groundwork is already done.' } },
      { n: 'pages', t: { fr: 'Il y a beaucoup de pages', en: 'There are a lot of pages' }, p: { fr: 'Au-delà de {n} pages, la mise en page existe déjà : chaque page en plus coûte moins.', en: 'Beyond {n} pages, the layout already exists, so each extra page costs less.' } },
    ] as { n: string; t: L; p: L }[],
    fin: { fr: 'Et le plus simple : retirer un bloc. Une option peut attendre l’année prochaine.', en: 'And simplest of all: take a block out. An add-on can wait until next year.' },
  },

  payer: {
    titre: { fr: 'Comment on paie', en: 'How you pay' },
    acompte: { fr: 'à la commande', en: 'when you order' }, acompteTexte: { fr: 'Cet acompte lance le travail, une fois le devis signé.', en: 'This deposit starts the work, once the quote is signed.' },
    reste: { fr: 'aux dates écrites dans le devis', en: 'on the dates written in the quote' }, resteTexte: { fr: 'Combien de fois, et à quel moment : c’est fixé avant de commencer.', en: 'How many payments, and when: it is settled before we start.' },
    sur: { fr: 'Avec votre bassin actuel, l’acompte irait {x}.', en: 'With your tank as it stands, the deposit would be {x}.' },
    non: { fr: 'Vous ne pouvez rien payer depuis cette page, même par erreur. Aucun paiement n’est encaissé sur ce site sans un lien envoyé par le studio.', en: 'You cannot pay for anything from this page, even by accident. No payment is taken on this site without a link sent by the studio.' },
  },

  questions: {
    titre: { fr: 'Les questions\nqu’on n’ose pas\nposer.', en: 'The questions\npeople are shy\nto ask.' },
    liste: [
      { q: { fr: 'Pourquoi une fourchette, et pas un prix ?', en: 'Why a range and not a price?' }, r: { fr: 'Parce que « un site de six pages » peut vouloir dire deux choses très différentes. Tant que nous n’avons pas lu votre demande, un prix unique serait un chiffre au hasard. Le devis, lui, n’en contient qu’un.', en: 'Because “a six-page website” can mean two very different things. Until we have read your request, a single figure would be a guess. The quote contains just one.' } },
      { q: { fr: 'Le prix peut-il changer en cours de route ?', en: 'Can the price change along the way?' }, r: { fr: 'Le devis écrit ce qui est compris. Une demande en plus est un bloc en plus : elle se chiffre à part, et rien ne commence sans votre accord écrit.', en: 'The quote says what is included. An extra request is an extra block: it is priced separately, and nothing starts without your written go-ahead.' } },
      { q: { fr: 'Et si mon budget est plus petit que ça ?', en: 'What if my budget is smaller than that?' }, r: { fr: 'Dites-le tout de suite. On commence par ce qui sert vraiment, et on garde le reste pour plus tard. Le configurateur sait déjà ranger ce qui peut attendre.', en: 'Tell us straight away. We start with what is really useful and keep the rest for later. The configurator already knows how to sort what can wait.' } },
      { q: { fr: 'Que se passe-t-il si j’arrête de payer la part mensuelle ?', en: 'What happens if I stop the monthly part?' }, r: { fr: 'Sans hébergement, le site n’est plus en ligne : c’est vrai partout. Sans maintenance, il reste en ligne, mais plus personne ne le met à jour. Les conditions pour arrêter sont écrites dans le devis.', en: 'Without hosting, the site goes offline: that is true anywhere. Without maintenance, it stays online but nobody updates it. How to stop is written in the quote.' } },
      { q: { fr: 'Les taxes sont-elles dans ces prix ?', en: 'Is tax included in these prices?' }, r: { fr: 'Non. Les montants de cette page sont donnés hors taxes éventuelles. Le devis affiche le montant exact à payer.', en: 'No. The amounts on this page are before any applicable tax. The quote shows the exact amount to pay.' } },
      { q: { fr: 'Un particulier peut-il vraiment vous appeler ?', en: 'Can a private person really hire you?' }, r: { fr: 'Oui. Un portfolio d’une page commence {x}, et on le traite avec le même soin qu’une application.', en: 'Yes. A one-page portfolio runs {x}, and it gets the same care as an app.' } },
    ] as { q: L; r: L }[],
  },

  fin: {
    titre: { fr: 'Voilà où en est votre eau.', en: 'This is where your water stands.' }, vide: { fr: 'Votre bassin est vide.', en: 'Your tank is empty.' }, videTexte: { fr: 'Remontez y poser un bloc, ou racontez-nous simplement ce qu’il vous faut.', en: 'Go back up and drop a block in, or just tell us what you need.' },
    texte: { fr: 'Ce bassin vous suit : le configurateur et la demande de devis le reçoivent tel quel.', en: 'This tank follows you: the configurator and the quote request get it exactly as it is.' }, retour: { fr: 'Retourner au bassin', en: 'Back to the tank' },
  },
} as const
