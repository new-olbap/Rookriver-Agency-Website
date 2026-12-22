import type { Lang } from '@/lib/i18n'

const deux = (n: number) => String(n).padStart(2, '0')

/** Tous les textes de l'étude, sauf la phrase de Lou (lou.tsx). */
export const textes = {
  fr: {
    ouverture: {
      nom: 'INDIVIDUAL',
      // un mot par lettre : l'initiale de chacun reforme INDIVIDUAL
      mots: ['Idées', 'nouées,', 'dépliées :', 'ici,', 'vous', 'irez', 'd’', 'une', 'à', 'l’autre.'],
      fictif: 'Personnage fictif',
      accroche: 'Le portfolio d’une étudiante. Pour {n} pages de ce soin, comptez {prix}.',
      photos: 'Des photos ? Voyez les tirages.',
      appoint: 'Aucune image, aucune 3D : une page, une phrase, une police et un point.',
    },
    phrase: {
      titre: 'Lou, en une seule phrase',
      point: 'Longueur de la phrase', tirer: 'Tirer', vues: 'Combien de temps avez-vous ?',
      recruteur: ['Recruteur', ', 30 secondes'], temps: ['J’ai le temps', ''], libre: ['Au plus court', ''],
      duree: (s: number, court = false) => (s < 60 ? `${s} ${court ? 's' : s > 1 ? 'secondes' : 'seconde'}` : `${Math.floor(s / 60)} min${s % 60 ? ' ' + deux(s % 60) : ''}`),
      valeur: (n: number, d: string) => `1 phrase, ${n} mots, ${d}`,
      legende: [['(…)', 's’ouvre dans la phrase'], ['souligné', 'mène à une autre idée'], ['●', 'se tire pour allonger le texte']],
    },
    cases: {
      titre: 'Un CV range les gens dans des cases',
      sens: 'Individu veut dire : qu’on ne peut pas diviser.',
      raison: 'Dans les cases, des faits. Dans la phrase, une raison.',
      cases: [['Formation', 'Master de {6:cartographie}'], ['Expérience', '{0:Trois étés}, {1:guichet} d’un {2:camping}'], ['Langues', 'Français, anglais, {3:portugais}'], ['Projets', 'Horaire du {4:bus} de nuit'], ['Outils', 'HTML, CSS, SVG'], ['Loisirs', 'La marche {5:à pied}']],
      phrase: '{0:Trois étés} au {1:guichet} d’un {2:camping}, à expliquer en {3:portugais} où passe le dernier {4:bus}, et comment rentrer {5:à pied} quand on l’a raté : voilà où j’ai appris la {6:cartographie}',
    },
    prenom: {
      titre: 'La police s’appelle Anybody : n’importe qui. Réglée lettre par lettre, elle devient quelqu’un.',
      texte: 'Tapez votre prénom à votre rythme. Le temps que vous mettez avant chaque lettre décide de sa largeur : personne n’écrit « Lou » comme Lou.',
      champ: 'Votre prénom', rejouer: 'Rejouer mon rythme',
      note: 'Exemple de départ : Lou. Rien n’est envoyé ni gardé, tout se calcule dans cette page.',
    },
    raisons: {
      question: 'La question : comment se présenter sans se découper ?',
      choix: [
        ['Une seule phrase', 'Une phrase se lit dans l’ordre : chaque fait amène le suivant. Celle-ci a la longueur qu’on veut, et à chaque longueur elle reste juste.'],
        ['Une seule police', 'Anybody va du filet d’encre à la lettre d’affiche dans un seul fichier. Serrée, elle chuchote ; élargie, elle fait le dessin. On n’a pas eu besoin d’autre illustration.'],
        ['Une seule encre', 'Un stylo bleu violet sur une feuille réglée : ce qu’une étudiante a déjà dans son sac. La même encre écrit, souligne, relie et sert de bouton.'],
        ['Un seul point', 'Le rouge est rare exprès. Il dit où agir : le point final se tire, et rallonge la phrase. Le surligneur du recruteur est le même rouge, dilué.'],
        ['Un seul geste', 'Ce qu’on ouvre s’élargit, le reste se serre. Un mot chassé de sa ligne sort à droite et rentre à gauche, une ligne plus bas : c’est le trajet de l’œil qui lit.'],
      ],
    },
    supports: {
      titre: 'Une phrase, trois lecteurs.',
      texte: 'Un pouce, une imprimante, une oreille. Ouvrez une parenthèse dans le téléphone : la feuille se recompose au même instant.',
      pouce: ['Pour le pouce', 'À 390 px, taille réelle. La marge se réduit à un fil, les traits d’encre passent dedans, les trois longueurs restent sous le pouce.', 'Vous la tenez déjà : la marge s’est réduite à un fil, les traits d’encre passent dedans, et les trois longueurs restent sous votre pouce.'],
      imprimante: ['Pour l’imprimante', 'La feuille A4 est toujours pleine : plus la phrase est courte, plus elle est écrite gros. L’impression sort la version que vous avez ouverte, et rien d’autre de cette page.'],
      imprimer: 'Imprimer cette version',
      oreille: ['Pour l’oreille', 'Voici ce qu’un lecteur d’écran annonce, relevé dans la page : le texte, puis la nature et l’état de chaque commande.'],
      ecouter: 'Écouter cette version', arreter: 'Arrêter', muet: 'Aucune voix de synthèse n’est installée sur cet appareil.',
      bande: 'La phrase telle qu’un lecteur d’écran l’annonce', telephone: 'Aperçu de la version téléphone', passer: 'Passer l’aperçu du téléphone',
      roles: { ferme: 'bouton réduit', ouvert: 'bouton développé', lien: 'lien', curseur: 'potentiomètre' },
      pied: 'Lou est un personnage fictif. INDIVIDUAL est un projet concept de l’agence Rook & River ; cette adresse électronique est un exemple.',
    },
    poids: {
      titre: (k: string) => `Tout le projet pèse ${k}. Le voici, dessiné à l’échelle.`,
      mots: { police: 'POLICE', js: 'JS', html: 'HTML', css: 'CSS' },
      pese: 'Chaque mot a la largeur de ses octets : la police, le mouvement, les phrases, la mise en page. Pesé après compression, hors site de l’agence (menu, pied de page, React). Zéro image, zéro vidéo, zéro 3D, une seule police à télécharger.',
      direct: 'Et la page entière, site de l’agence compris, relevée à l’instant dans votre navigateur :',
      mesure: (n: number, o: string) => `${n} requêtes, ${o}.`,
      capot: 'Sous le capot',
      faits: [
        ['Le texte reste du texte', 'Pour faire couler la phrase, le navigateur donne la place de chaque mot avant et après. Un calque transparent joue le trajet, puis disparaît. Dessous, la phrase est intacte : on la sélectionne, on la copie, on la traduit.'],
        ['Fermé, mais trouvable', 'Cherchez « Braga » dans la page (Ctrl+F) : là où le navigateur le permet, la parenthèse qui contient le mot s’ouvre toute seule.'],
        ['Tout au clavier', 'Les parenthèses sont des boutons, les idées liées sont des liens, le point final est un curseur : les flèches allongent la phrase d’une parenthèse, Fin l’ouvre en entier.'],
        ['Rien n’est obligatoire', 'Sans JavaScript, la phrase arrive tout ouverte. Avec les animations réduites, chaque état s’affiche directement.'],
      ],
    },
  },
  en: {
    ouverture: {
      nom: 'INDIVIDUAL',
      mots: ['I’m', 'not', 'divided:', 'I', 'vary,', 'I', 'digress.', 'Unfold', 'a', 'line.'],
      fictif: 'Fictional character',
      accroche: 'A student’s portfolio. For {n} pages made with this care, allow {prix}.',
      photos: 'Photographs? See the prints.',
      appoint: 'No images, no 3D: one page, one sentence, one typeface and one full stop.',
    },
    phrase: {
      titre: 'Lou, in a single sentence',
      point: 'Length of the sentence', tirer: 'Pull', vues: 'How much time do you have?',
      recruteur: ['Recruiter', ', 30 seconds'], temps: ['I have time', ''], libre: ['Shortest', ' version'],
      duree: (s: number, court = false) => (s < 60 ? `${s} ${court ? 's' : s > 1 ? 'seconds' : 'second'}` : `${Math.floor(s / 60)} min${s % 60 ? ' ' + deux(s % 60) : ''}`),
      valeur: (n: number, d: string) => `1 sentence, ${n} words, ${d}`,
      legende: [['(…)', 'opens inside the sentence'], ['underlined', 'leads to another idea'], ['●', 'can be pulled to make the text longer']],
    },
    cases: {
      titre: 'A CV sorts people into boxes',
      sens: 'Individual means: cannot be divided.',
      raison: 'In the boxes, facts. In the sentence, a reason.',
      cases: [['Education', 'Master’s in {6:cartography}'], ['Experience', '{0:Three summers}, {1:front desk} of a {2:campsite}'], ['Languages', 'French, English, {3:Portuguese}'], ['Projects', 'Night {4:bus} timetable'], ['Tools', 'HTML, CSS, SVG'], ['Interests', 'Going places {5:on foot}']],
      phrase: '{0:Three summers} at the {1:front desk} of a {2:campsite}, explaining in {3:Portuguese} where the last {4:bus} stops, and how to get home {5:on foot} if you miss it: that is where I learned {6:cartography}',
    },
    prenom: {
      titre: 'The typeface is called Anybody. Set letter by letter, it becomes somebody.',
      texte: 'Type your first name at your own pace. The time you take before each letter decides how wide it gets: nobody types “Lou” the way Lou does.',
      champ: 'Your first name', rejouer: 'Replay my rhythm',
      note: 'Lou is only there as an example. Nothing is sent or stored: it all happens in this page.',
    },
    raisons: {
      question: 'The question: how do you introduce yourself without cutting yourself up?',
      choix: [
        ['One sentence', 'A sentence is read in order: each fact leads to the next. This one can be as long as you like, and it holds together at every length.'],
        ['One typeface', 'Anybody goes from a hairline to a poster letter in a single file. Narrow, it whispers; wide, it does the drawing. We never needed another illustration.'],
        ['One ink', 'A blue-violet pen on ruled paper: things a student already has in her bag. The same ink writes, underlines, connects and makes the buttons.'],
        ['One full stop', 'Red is rare on purpose. It shows you where to act: pull the full stop and the sentence gets longer. The recruiter’s highlighter is the same red, watered down.'],
        ['One gesture', 'What you open gets wider, the rest closes up. A word pushed off its line leaves on the right and comes back on the left, one line down: the path a reader’s eye takes.'],
      ],
    },
    supports: {
      titre: 'One sentence, three readers.',
      texte: 'A thumb, a printer, an ear. Open a parenthesis on the phone and the sheet of paper resets itself at the same moment.',
      pouce: ['For the thumb', 'At 390 px, actual size. The margin shrinks to a thread, the ink lines run inside it, and the three lengths stay within reach.', 'You are already holding it: the margin has shrunk to a thread, the ink lines run inside it, and the three lengths stay under your thumb.'],
      imprimante: ['For the printer', 'The A4 sheet is always full: the shorter the sentence, the bigger it is set. Printing gives you the version you have opened, and nothing else from this page.'],
      imprimer: 'Print this version',
      oreille: ['For the ear', 'This is what a screen reader announces, read straight from the page: the text, then the type and state of each control.'],
      ecouter: 'Listen to this version', arreter: 'Stop', muet: 'No speech voice is installed on this device.',
      bande: 'The sentence as a screen reader announces it', telephone: 'Preview of the phone version', passer: 'Skip the phone preview',
      roles: { ferme: 'button collapsed', ouvert: 'button expanded', lien: 'link', curseur: 'slider' },
      pied: 'Lou is a fictional character. INDIVIDUAL is a concept project by Rook & River; this email address is an example.',
    },
    poids: {
      titre: (k: string) => `The whole project weighs ${k}. Here it is, drawn to scale.`,
      mots: { police: 'FONT', js: 'JS', html: 'HTML', css: 'CSS' },
      pese: 'Each word is as wide as its bytes: the typeface, the movement, the sentences, the layout. Weighed after compression, without the agency site around it (menu, footer, React). No images, no video, no 3D, one font to download.',
      direct: 'And the full page, agency site included, measured in your browser just now:',
      mesure: (n: number, o: string) => `${n} requests, ${o}.`,
      capot: 'Under the bonnet',
      faits: [
        ['The text is still text', 'To make the sentence flow, the browser reports where each word sits before and after. A see-through layer plays the journey, then goes away. Underneath, the sentence is untouched: select it, copy it, translate it.'],
        ['Closed, yet findable', 'Search the page for “Braga” (Ctrl+F): where the browser allows it, the parenthesis holding that word opens by itself.'],
        ['All from the keyboard', 'Parentheses are buttons, linked ideas are links, the full stop is a slider: arrow keys add one parenthesis at a time, End opens them all.'],
        ['Nothing is compulsory', 'Without JavaScript, the sentence arrives fully open. With reduced motion, each state simply appears.'],
      ],
    },
  },
} satisfies Record<Lang, object>
