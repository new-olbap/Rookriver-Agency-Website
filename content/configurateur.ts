import type { L } from '../lib/i18n'
import type { Choix } from '../lib/prix'
import { muet, studio } from './studio.ts'
import type { Direction, IdFonction } from './tarifs'

/** Textes du configurateur. Les montants, les noms de projets et de fonctions viennent de content/tarifs.ts. */
export const etapes = ['vous', 'projets', 'style', 'fonctions', 'budget', 'rythme', 'resultat'] as const

export const questions: { nom: L; titre: L; aide: L }[] = [
  { nom: { fr: 'Vous', en: 'You' }, titre: { fr: 'Pour qui bâtit-on ?', en: 'Who are we building for?' }, aide: { fr: 'Six questions au plus, et vous repartez avec une estimation écrite. Rien n’est envoyé tant que vous ne le demandez pas.', en: 'Six questions at most, and you leave with a written estimate. Nothing is sent until you ask us to.' } },
  { nom: { fr: 'Projets', en: 'Projects' }, titre: { fr: 'Que construit-on ?', en: 'What are we building?' }, aide: { fr: 'Prenez-en un ou plusieurs. Menés ensemble, ils partagent le travail de départ, et cela se voit sur le prix.', en: 'Pick one or several. Done together they share the groundwork, and the price shows it.' } },
  { nom: { fr: 'Style', en: 'Style' }, titre: { fr: 'Dans quel style ?', en: 'In what style?' }, aide: { fr: 'Chaque style demande plus ou moins de temps de dessin. Touchez-en un : la tour change de métal, l’exemple change d’allure.', en: 'Each style takes more or less design time. Touch one: the tower changes metal, the sample changes its look.' } },
  { nom: { fr: 'Fonctions', en: 'Features' }, titre: { fr: 'Que doit-elle savoir faire ?', en: 'What should it do?' }, aide: { fr: 'Rien n’est obligatoire. Ce qui est rangé en bas s’ajoute très bien plus tard.', en: 'None of this is compulsory. Whatever sits at the bottom can easily be added later.' } },
  { nom: { fr: 'Budget', en: 'Budget' }, titre: { fr: 'Quel est votre budget ?', en: 'What is your budget?' }, aide: { fr: 'Rien à payer ici. Ce montant nous aide à choisir avec vous, il ne change pas l’estimation.', en: 'Nothing to pay here. The amount helps us choose with you, it does not change the estimate.' } },
  { nom: { fr: 'Rythme', en: 'Pace' }, titre: { fr: 'C’est pour quand ?', en: 'When do you need it?' }, aide: { fr: 'Aller vite mobilise plus de monde en même temps. Prendre son temps coûte un peu moins.', en: 'Going fast ties up more people at once. Taking your time costs a little less.' } },
  { nom: { fr: 'Résultat', en: 'Result' }, titre: { fr: 'Votre tour est montée.', en: 'Your tower is up.' }, aide: { fr: '', en: '' } },
]

/** Métal de la tour pour chaque style. nu et brun : couleur du métal propre et terni (linéaire). poli : négatif = miroir. age : vert-de-gris. */
type Metal = { nom: L; nu: [number, number, number]; brun: [number, number, number]; poli: number; age: number; lueur: string }
export const metaux: Record<Direction, Metal> = {
  minimaliste: { nom: { fr: 'aluminium brossé', en: 'brushed aluminium' }, nu: [.83, .85, .84], brun: [.42, .45, .45], poli: .16, age: 0, lueur: '#fff1d8' },
  corporate: { nom: { fr: 'acier bleui', en: 'blued steel' }, nu: [.42, .50, .58], brun: [.10, .14, .19], poli: .04, age: 0, lueur: '#ffe0b0' },
  editorial: { nom: { fr: 'bronze noirci', en: 'blackened bronze' }, nu: [.40, .29, .22], brun: [.05, .042, .036], poli: .12, age: .05, lueur: '#ffb45e' },
  organique: { nom: { fr: 'cuivre laissé à la pluie', en: 'copper left in the rain' }, nu: [.90, .52, .40], brun: [.30, .13, .09], poli: .1, age: 1, lueur: '#ffc06a' },
  creatif: { nom: { fr: 'cuivre rouge brossé', en: 'brushed red copper' }, nu: [1, .40, .27], brun: [.52, .10, .07], poli: .1, age: 0, lueur: '#ffd34d' },
  luxe: { nom: { fr: 'laiton poli', en: 'polished brass' }, nu: [1, .77, .36], brun: [.46, .26, .06], poli: -.16, age: 0, lueur: '#ffb648' },
  futuriste: { nom: { fr: 'chrome miroir', en: 'mirror chrome' }, nu: [.92, .95, .98], brun: [.34, .40, .47], poli: -.22, age: 0, lueur: '#7be3ff' },
  surmesure: { nom: { fr: 'cuivre de la maison, à travailler avec vous', en: 'our own copper, to be worked with you' }, nu: [.95, .56, .437], brun: [.36, .135, .085], poli: 0, age: .3, lueur: '#ff9a45' },
  immersif: { nom: { fr: 'acier trempé bleu nuit', en: 'midnight tempered steel' }, nu: [.16, .42, .44], brun: [.02, .07, .09], poli: -.12, age: 0, lueur: '#ff8a3c' },
}

/** Ce que chaque fonction ajoute à la tour, à l'écran comme sur le plan. */
export const effets: Record<IdFonction, L> = {
  seo: { fr: 'Des balises mènent jusqu’à vous.', en: 'Buoys now lead the way to you.' },
  reservation: { fr: 'Une barque arrive à l’heure dite.', en: 'A boat turns up right on time.' },
  paiement: { fr: 'Un ponton : on règle en arrivant.', en: 'A jetty: people pay as they land.' },
  cms: { fr: 'Une échelle, pour changer une vitre vous-même.', en: 'A ladder, so you can swap a pane yourself.' },
  multilingue: { fr: 'Un fanion par langue.', en: 'One pennant per language.' },
  maintenance: { fr: 'Une nacelle passe, le métal reste propre.', en: 'A cradle does the rounds, the metal stays clean.' },
  automatisation: { fr: 'L’étage s’ouvre : la roue tourne toute seule.', en: 'A floor opens: the wheel turns by itself.' },
  comptes: { fr: 'Chacun amarre sa propre barque.', en: 'Everyone moors their own boat.' },
  tableau: { fr: 'Une échelle de crue, pour lire le niveau d’un coup d’œil.', en: 'A flood gauge, to read the level at a glance.' },
  ia: { fr: 'L’étage s’ouvre : quelqu’un range et retrouve vos fiches.', en: 'A floor opens: someone files and finds your cards.' },
  animations: { fr: 'Des oiseaux tournent autour.', en: 'Birds circle around it.' },
  troisd: { fr: 'En 3D, la tour tourne sur elle-même.', en: 'In 3D, the tower turns on itself.' },
}

export const rangs: Record<1 | 2 | 3, L> = {
  1: { fr: 'Indispensable, souvent', en: 'Usually essential' },
  2: { fr: 'Utile', en: 'Useful' },
  3: { fr: 'Peut attendre', en: 'Can wait' },
}

/** Page d'exemple habillée par chaque style. L'enseigne n'existe pas, et c'est écrit à côté. */
export const exemple = {
  enseigne: { fr: 'Le Fournil du Quai', en: 'Quayside Bakery' },
  titre: { fr: 'Le pain sort à sept heures.', en: 'Bread is out at seven.' },
  horaires: { fr: 'Du mardi au dimanche, jusqu’à midi.', en: 'Tuesday to Sunday, until noon.' },
  voir: { fr: 'Voir les horaires', en: 'See opening hours' },
  cacher: { fr: 'Cacher les horaires', en: 'Hide opening hours' },
  legende: { fr: 'Exemple : cette boulangerie n’existe pas.', en: 'Sample: this bakery does not exist.' },
}

/** Points de départ depuis la page Créations : ?depuis=<slug>. */
export const departs: Record<string, Pick<Choix, 'projets' | 'pages' | 'direction' | 'fonctions'>> = {
  majstock: { projets: ['automatisation'], pages: 1, direction: 'minimaliste', fonctions: [] },
  penelope: { projets: ['assistant', 'automatisation'], pages: 1, direction: 'minimaliste', fonctions: [] },
  eclat: { projets: ['boutique', 'identite'], pages: 5, direction: 'luxe', fonctions: ['paiement', 'troisd'] },
  orbit: { projets: ['application'], pages: 3, direction: 'futuriste', fonctions: ['tableau', 'comptes'] },
  'maison-aube': { projets: ['site'], pages: 5, direction: 'editorial', fonctions: ['reservation', 'cms'] },
  form: { projets: ['portfolio'], pages: 6, direction: 'minimaliste', fonctions: ['troisd'] },
  velocity: { projets: ['experience'], pages: 3, direction: 'futuriste', fonctions: ['troisd', 'animations'] },
  flow: { projets: ['automatisation'], pages: 3, direction: 'minimaliste', fonctions: ['tableau'] },
  individual: { projets: ['portfolio'], pages: 4, direction: 'editorial', fonctions: [] },
}

export const T = {
  h1: { fr: 'Montez\nvotre tour.', en: 'Build your\ntower.' },
  application: { fr: 'Configurateur de projet', en: 'Project configurator' },
  etages: { fr: 'Étapes du configurateur', en: 'Configurator steps' },
  fait: { fr: 'répondu', en: 'answered' }, afaire: { fr: 'sans réponse', en: 'not answered' },
  tour: { fr: 'Votre tour en construction', en: 'Your tower under construction' },
  suivant: { fr: 'Suivant', en: 'Next' }, passer: { fr: 'Passer cette question', en: 'Skip this question' },
  retour: { fr: 'Revenir', en: 'Back' }, voir: { fr: 'Voir le résultat', en: 'See the result' },
  auMoins: { fr: 'au moins', en: 'at least' }, auPlus: { fr: 'au plus', en: 'at most' }, jusqua: { fr: 'en général jusqu’à', en: 'usually up to' }, votreBudget: { fr: 'votre budget', en: 'your budget' },
  tourner: { fr: 'Tourner', en: 'Turn' }, verser: { fr: 'Glisser', en: 'Drag' },
  // pourquoi les repères sont écartés
  ecartDepart: { fr: 'Le prix se précise à chaque réponse.', en: 'Each answer makes the price clearer.' },
  ecart: { fr: 'L’écart tient à ce qu’on ne sait pas encore : {quoi}.', en: 'The gap comes from what we don’t know yet: {quoi}.' },
  ecartFin: { fr: 'L’écart qui reste, ce sont les détails. Le devis le referme.', en: 'The gap that remains is in the details. The quote closes it.' },
  inconnus: { fr: ['', 'le projet', 'le style', 'les pages et les fonctions', '', 'le rythme'], en: ['', 'the project', 'the style', 'the pages and features', '', 'the pace'] },
  vocal: { fr: 'Estimation actuelle : {f}.', en: 'Current estimate: {f}.' },
  // reprise
  reprise: { fr: 'Votre tour vous attendait. {reste}', en: 'Your tower was waiting for you. {reste}' },
  reste: { fr: ['Elle est terminée.', 'Il reste une question.', 'Il reste deux questions.', 'Il reste trois questions.', 'Il reste quatre questions.', 'Il reste cinq questions.', 'Il reste six questions.'], en: ['It is finished.', 'One question left.', 'Two questions left.', 'Three questions left.', 'Four questions left.', 'Five questions left.', 'Six questions left.'] },
  duProjet: { fr: 'Vous partez de {nom}. Le projet, le style et les fonctions sont déjà remplis. Changez ce que vous voulez.', en: 'You are starting from {nom}. Project, style and features are already filled in. Change anything you like.' },
  duLien: { fr: 'Ces réponses viennent du lien que vous avez ouvert. Changez ce que vous voulez.', en: 'These answers come from the link you opened. Change anything you like.' },
  zero: { fr: 'Repartir de zéro', en: 'Start from scratch' }, mienne: { fr: 'Retrouver la mienne', en: 'Go back to mine' }, garder: { fr: 'D’accord', en: 'Fine' },
  // pages
  pages: { fr: 'Combien de pages ?', en: 'How many pages?' }, page: { fr: ['page', 'pages'], en: ['page', 'pages'] },
  pagesAide: { fr: 'Accueil, services, contact : trois pages suffisent souvent. Les premières coûtent plus que les suivantes.', en: 'Home, services, contact: three is often enough. The first ones cost more than the rest.' },
  taches: { fr: 'Combien de tâches à automatiser ?', en: 'How many tasks to automate?' }, tache: { fr: ['tâche', 'tâches'], en: ['task', 'tasks'] },
  tachesAide: { fr: 'Une automatisation, c’est une seule tâche : ranger les factures, ou relancer les devis.', en: 'One automation is one task: filing invoices, or chasing quotes.' },
  touchez: { fr: 'Touchez une fonction pour voir ce qu’elle fait, ce qu’elle coûte et ce qu’elle change sur la tour.', en: 'Touch a feature to see what it does, what it costs and what it changes on the tower.' },
  dejaCompris: { fr: 'Déjà compris dans votre projet', en: 'Already part of your project' },
  parMois: { fr: 'par mois', en: 'a month' },
  styleInutile: { fr: 'Ce que vous avez choisi n’a pas d’écran à dessiner : le style ne changera pas le prix.', en: 'What you picked has no screen to design: style will not change the price.' },
  // budget
  somme: { fr: 'Votre budget, en euros', en: 'Your budget, in euros' }, curseur: { fr: 'Augmenter ou baisser le budget', en: 'Raise or lower the budget' },
  budgetVide: { fr: 'Pas encore de montant. Vous pouvez aussi passer.', en: 'No amount yet. You can also skip this.' },
  sansProjet: { fr: 'C’est noté. Dites-nous ce qu’on construit et nous pourrons comparer.', en: 'Noted. Tell us what we are building and we can compare.' },
  large: { fr: 'L’eau passe au-dessus du repère haut. Tout ce que vous avez choisi tient.', en: 'The water is above the upper marker. Everything you picked fits.' },
  entre: { fr: 'L’eau est entre les deux repères. Tout tient, en choisissant les détails avec soin.', en: 'The water sits between the two markers. It all fits, if we choose the details carefully.' },
  reporter: { fr: 'Il manque un peu d’eau pour tout faire d’un coup. Rien d’embêtant : on commence par l’essentiel, et ceci vient plus tard : {quoi}.', en: 'There isn’t quite enough water to do everything at once. That’s fine: start with the essentials and leave this for later: {quoi}.' },
  reporterBouton: { fr: 'Garder ça pour plus tard', en: 'Keep that for later' },
  reduire: { fr: 'Avec {b}, on peut commencer plus petit : {quoi}. Comptez {prix}. Le reste pourra s’ajouter plus tard.', en: 'With {b}, we can start smaller: {quoi}. Expect {prix}. The rest can be added later.' },
  reduireBouton: { fr: 'Prendre cette version', en: 'Take this version' },
  sansOptions: { fr: 'sans les options', en: 'no extras' }, sansUrgence: { fr: 'sans urgence', en: 'no rush' }, styleSimple: { fr: 'dans un style simple', en: 'in a simple style' },
  tropCourt: { fr: 'Même au plus simple, ce projet demande {prix}. On peut revoir ce qu’on construit, ou le bâtir en plusieurs fois.', en: 'Even at its simplest, this project needs {prix}. We can rethink what we build, or build it in stages.' },
  revoir: { fr: 'Revoir les projets', en: 'Rethink the projects' },
  // rythme
  semaines: { fr: 'environ {d}', en: 'about {d}' }, moins: { fr: '{n} % de moins', en: '{n}% less' }, plus: { fr: '{n} % de plus', en: '{n}% more' }, pareil: { fr: 'prix habituel', en: 'usual price' },
  noscript: { fr: 'Le configurateur a besoin de JavaScript. Sans lui, les prix de départ sont juste en dessous' + (muet ? '.' : ', et vous pouvez nous écrire.'), en: 'The configurator needs JavaScript. Without it, starting prices are right below' + (muet ? '.' : ', and you can write to us.') },
}

export const R = {
  vide: { fr: 'Il manque la pièce principale.', en: 'The main piece is missing.' },
  videTexte: { fr: 'Sans savoir ce qu’on construit, nous ne pouvons rien estimer d’honnête. Une seule réponse suffit, le reste peut attendre.', en: 'Without knowing what we are building, there is nothing honest to estimate. One answer is enough, the rest can wait.' },
  videBouton: { fr: 'Choisir un projet', en: 'Pick a project' },
  nom: { fr: 'Votre nom, ou celui du projet', en: 'Your name, or the project’s' }, nomAide: { fr: 'Il rejoint le nôtre, ici et sur le plan.', en: 'It joins ours, here and on the drawing.' },
  uneFois: { fr: 'à payer une fois', en: 'paid once' }, chaqueMois: { fr: 'puis chaque mois', en: 'then every month' }, travail: { fr: 'de travail', en: 'of work' },
  detail: { fr: 'Étage par étage', en: 'Floor by floor' }, colService: { fr: 'Service', en: 'Service' }, colFois: { fr: 'Une fois', en: 'Once' }, colMois: { fr: 'Par mois', en: 'Monthly' }, total: { fr: 'Total', en: 'Total' }, compris: { fr: 'compris', en: 'included' },
  style: { fr: 'Style {s}, {m}.', en: '{s} style, {m}.' },
  allure: { fr: 'L’allure', en: 'The look' },
  allureConseil: { fr: 'Vous n’avez pas choisi de style. Nous commencerions par celui-ci : {s}.', en: 'You haven’t picked a style. We would start with this one: {s}.' },
  prendre: { fr: 'Prendre ce style', en: 'Use this style' }, autres: { fr: 'Voir les autres styles', en: 'See the other styles' },
  conseils: { fr: 'Ce que nous ajouterions', en: 'What we would add' },
  conseilsNote: { fr: 'Rien de tout cela n’est compté dans votre estimation.', en: 'None of this is counted in your estimate.' },
  conseilsBudget: { fr: 'Rien de plus : le reste dépasserait le budget que vous avez donné.', en: 'Nothing more: anything else would go over the budget you gave.' },
  ajouter: { fr: 'Ajouter', en: 'Add' }, ajoute: { fr: 'Ajouté. Nouveau total : {prix}.', en: 'Added. New total: {prix}.' },
  raisons: {
    argent: { fr: 'Des paiements ou des comptes passent par là : les mises à jour n’attendent pas.', en: 'Payments or accounts go through it: updates cannot wait.' },
    site: { fr: 'C’est souvent là qu’on verra votre identité en premier.', en: 'It is often where people will see your identity first.' },
    seo: { fr: 'Sans lui, on vous trouve surtout en tapant votre nom.', en: 'Without it, people mostly find you by typing your name.' },
    reservation: { fr: 'Si vous travaillez sur rendez-vous, vos clients réservent pendant que vous travaillez.', en: 'If you work by appointment, clients book while you are busy working.' },
    identite: { fr: 'Pas encore de logo ni de couleurs ? C’est par là que nous commencerions.', en: 'No logo or colours yet? That is where we would start.' },
    cms: { fr: 'Il y aura toujours un texte ou une photo à changer.', en: 'There will always be a text or a photo to change.' },
    automatisation: { fr: 'Chaque commande ou chaque demande se range toute seule.', en: 'Every order or request files itself.' },
    tableau: { fr: 'Pour voir ce que l’outil a fait pendant votre absence.', en: 'To see what the tool did while you were away.' },
    animations: { fr: 'Le style que vous avez choisi vit surtout par le mouvement.', en: 'The style you chose lives mostly through motion.' },
    langues: { fr: 'Utile si une partie de vos visiteurs lit une autre langue.', en: 'Useful if some of your visitors read another language.' },
    entretien: { fr: 'Quelqu’un garde un œil dessus, et ce n’est pas vous.', en: 'Someone keeps an eye on it, and that someone is not you.' },
  },
  dedans: { fr: 'Ce qui est dedans', en: 'What’s in it' },
  dedansListe: {
    fr: ['Les échanges du départ, pour comprendre ce que vous voulez et pour qui.', 'Le dessin et la construction de ce qui est listé au-dessus.', 'La version pour téléphone, pensée à part.', 'La mise en ligne.'],
    en: ['The early conversations, to understand what you want and who it is for.', 'Designing and building everything listed above.', 'The phone version, designed in its own right.', 'Putting it online.'],
  },
  dedansNote: { fr: 'Le nombre d’allers-retours et le suivi après la mise en ligne sont écrits dans le devis.', en: 'The number of revision rounds and any follow-up after launch are written in the quote.' },
  plusTard: { fr: 'Ce qui peut attendre', en: 'What can wait' }, plusTardVide: { fr: 'Rien : vous êtes déjà à l’essentiel.', en: 'Nothing: you are already down to the essentials.' },
  uneSeule: { fr: 'avec une seule page : {prix} en tout', en: 'with a single page: {prix} in all' }, pageEnMoins: { fr: 'Une page de moins', en: 'One page fewer' },
  remettre: { fr: 'Remettre', en: 'Put back' }, repousser: { fr: 'Repousser', en: 'Leave for later' }, misDeCote: { fr: 'mis de côté', en: 'set aside' },
  hypotheses: { fr: 'Ce que nous avons supposé', en: 'What we assumed' },
  h: {
    style: { fr: 'Style non choisi : nous avons compté le temps de dessin le plus court.', en: 'No style chosen: we counted the shortest design time.' },
    fonctions: { fr: 'Pages et fonctions non précisées : nous avons compté trois pages et aucune fonction en plus.', en: 'Pages and features not specified: we counted three pages and no extra features.' },
    rythme: { fr: 'Rythme non précisé : nous avons compté les temps habituels.', en: 'Pace not specified: we counted our usual timings.' },
    contenu: { fr: 'Vous fournissez les textes et les photos, ou nous en parlons au moment du devis.', en: 'You supply the text and photos, or we discuss it when we quote.' },
    ia: { fr: 'La part mensuelle de l’assistant dépend du nombre de questions qu’on lui pose.', en: 'The assistant’s monthly cost depends on how many questions people ask it.' },
    taches: { fr: 'Une automatisation, c’est une seule tâche. Le nombre de personnes qui s’en servent et les logiciels à relier ne sont pas comptés ici : dites-les-nous, le devis les chiffre.', en: 'One automation is one task. The number of people using it and the software to connect are not counted here: tell us, and the quote will price them.' },
    langues: { fr: 'Une langue en plus. La traduction elle-même n’est pas comprise.', en: 'One extra language. The translation itself is not included.' },
    budget: { fr: 'Budget indiqué : {b}.', en: 'Budget given: {b}.' },
  },
  suite: { fr: 'La suite, si vous voulez', en: 'What happens next, if you like' },
  suiteListe: {
    fr: [muet ? 'Gardez cette estimation. Vous pourrez nous l’envoyer quand l’envoi sera branché sur ce site.' : 'Vous nous envoyez cette estimation, avec un mot si vous en avez envie.', 'Nous la lisons et nous vous posons les questions qui manquent.', 'Vous recevez un devis avec un prix, un calendrier et les conditions. C’est lui qui compte.', 'On commence quand vous dites oui.'],
    en: [muet ? 'Keep this estimate. You can send it to us once messaging is connected on this site.' : 'You send us this estimate, with a note if you feel like it.', 'We read it and ask whatever questions are missing.', 'You get a quote with a price, a schedule and the terms. That is the one that counts.', 'We start when you say yes.'],
  },
  emporter: { fr: 'Emportez-la.', en: 'Take it with you.' },
  garde: { fr: 'Elle est déjà gardée dans ce navigateur. Vous pouvez fermer la page.', en: 'It is already saved in this browser. You can close the page.' },
  gardeKo: { fr: 'Ce navigateur refuse de garder vos réponses. Copiez le lien pour les retrouver.', en: 'This browser won’t save your answers. Copy the link to find them again.' },
  pdf: { fr: 'Télécharger l’estimation (PDF)', en: 'Download the estimate (PDF)' }, pdfCours: { fr: 'Le PDF se prépare…', en: 'Preparing the PDF…' }, pdfFait: { fr: 'L’estimation est dans vos téléchargements.', en: 'The estimate is in your downloads.' }, pdfKo: { fr: 'Le PDF n’a pas pu être créé. Réessayez, ou copiez le brief.', en: 'We couldn’t create the PDF. Try again, or copy the brief.' },
  copier: { fr: 'Copier le brief', en: 'Copy the brief' }, copie: { fr: 'Le brief est copié. Collez-le où vous voulez.', en: 'Brief copied. Paste it wherever you like.' },
  lien: { fr: 'Partager un lien', en: 'Share a link' }, lienCopie: { fr: 'Le lien est copié. Il rouvre cette tour, sans votre nom.', en: 'Link copied. It reopens this tower, without your name.' },
  copieKo: { fr: 'Ce navigateur bloque la copie. Le texte est ici, à copier à la main :', en: 'This browser blocks copying. Here is the text to copy by hand:' },
  modifier: { fr: 'Changer une réponse', en: 'Change an answer' },
  demander: { fr: 'Demandez votre devis.', en: 'Ask for your quote.' },
  demanderTexte: { fr: 'Votre tour part avec votre message, pas besoin de tout réécrire.', en: 'Your tower goes with your message, no need to write it all again.' },
  /** version sans serveur */
  sansEnvoi: studio.courriel ? { fr: 'Écrivez-nous depuis votre messagerie, votre estimation est déjà dans le message.', en: 'Write to us from your own email app: your estimate is already in the message.' } : { fr: 'L’envoi n’est pas encore branché sur ce site. Votre estimation est prête : emportez-la.', en: 'Messaging isn’t connected on this site yet. Your estimate is ready: take it with you.' },
  courriel: { fr: 'Votre e-mail', en: 'Your email' }, message: { fr: 'Un mot sur votre projet', en: 'A word about your project' }, option: { fr: 'facultatif', en: 'optional' },
  envoyer: { fr: 'Envoyer ma demande', en: 'Send my request' }, envoi: { fr: 'Envoi en cours…', en: 'Sending…' },
  contact: { fr: 'Je préfère la page contact', en: 'I’d rather use the contact page' },
  corriger: { fr: 'Il y a un détail à corriger avant l’envoi.', en: 'There is something to fix before sending.' },
  vie: { fr: 'Votre nom et votre e-mail ne servent qu’à vous répondre.', en: 'Your name and email are only used to reply to you.' }, viePage: { fr: 'Voir la confidentialité', en: 'See the privacy page' },
  livre: { fr: 'C’est parti.', en: 'It’s on its way.' }, livreTexte: { fr: 'Votre demande est arrivée chez nous sous la référence {ref}. Gardez-la, elle nous sert à tous les deux.', en: 'Your request has reached us under reference {ref}. Keep it, it helps us both.' },
  ko: {
    non_configure: { fr: 'Votre demande n’est pas partie. L’envoi de messages n’est pas encore branché sur ce site.', en: 'Your request was not sent. Messaging isn’t connected on this site yet.' },
    echec: { fr: 'Votre demande n’est pas partie. La connexion ou notre messagerie a lâché en route.', en: 'Your request was not sent. The connection or our mail service gave way.' },
    coupe: { fr: 'L’envoi a pris trop de temps ou la connexion a coupé : nous ne savons pas si votre demande est arrivée. Vous pouvez la renvoyer.', en: 'Sending took too long or the connection dropped, so we cannot tell whether your request arrived. You can send it again.' },
    trop: { fr: 'Votre demande n’est pas partie. Il y a eu plusieurs envois de suite : réessayez dans dix minutes.', en: 'Your request was not sent. There were several attempts in a row: try again in ten minutes.' },
    refuse: { fr: 'Votre demande n’est pas partie. Le formulaire a été refusé par notre filtre contre les robots. Réessayez dans quelques secondes.', en: 'Your request was not sent. Our anti-robot filter turned it down. Try again in a few seconds.' },
  },
  garder: { fr: 'Rien n’est perdu : vos réponses et votre message sont encore là. Vous pouvez emporter le tout.', en: 'Nothing is lost: your answers and your message are still here. You can take it all with you.' },
  ecrire: { fr: 'Écrire à {c}', en: 'Write to {c}' },
}

/** Section sous l'application, lisible sans JavaScript. */
export const S = {
  titre: { fr: 'D’où sortent\nces prix ?', en: 'Where do these\nprices come from?' },
  texte: { fr: 'D’un barème, le même pour tout le monde. Nous partons du projet seul, puis nous ajoutons les pages et les fonctions. Le style et l’urgence font varier le temps de travail, donc le total.', en: 'From one price list, the same for everyone. We start with the project alone, then add pages and features. Style and urgency change the hours of work, and so the total.' },
  depart: { fr: 'Prix de départ, pour une page ou un seul parcours, dans le style le plus simple', en: 'Starting prices, for one page or a single flow, in the simplest style' },
  colProjet: { fr: 'Projet', en: 'Project' }, colDuree: { fr: 'Durée', en: 'Time' },
  tarifs: { fr: 'Voir tous les tarifs', en: 'See all prices' }, ecrire: { fr: 'Nous écrire plutôt', en: 'Write to us instead' },
}

export const P = {
  plan: { fr: 'Estimation de votre projet', en: 'Your project estimate' }, titreFichier: { fr: 'rook-river-estimation', en: 'rook-river-estimate' },
  date: { fr: 'Établie le', en: 'Dated' }, feuille: { fr: 'Feuille', en: 'Sheet' }, sur: { fr: 'sur', en: 'of' }, echelle: { fr: 'Sans échelle : un étage par service', en: 'Not to scale: one floor per service' },
  reprendre: { fr: 'Rouvrir cette estimation en ligne', en: 'Reopen this estimate online' }, metal: { fr: 'Métal', en: 'Metal' }, resume: { fr: 'En clair', en: 'In plain words' }, services: { fr: 'Ce que fait chaque service', en: 'What each service does' },
}
