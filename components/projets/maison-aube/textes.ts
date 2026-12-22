import type { L } from '@/lib/i18n'
import type { Moment, Service } from './temps'

/** Ce que dit la maison, de l'heure indiquée jusqu'à la suivante. */
const VOIX: [number, L][] = [
  [4, { fr: 'Chut. Le pain lève encore.', en: 'Hush. The dough is still rising.' }],
  [6.25, { fr: 'Entrez doucement. Le café passe, la rue dort.', en: 'Come in quietly. Coffee’s on, the street’s asleep.' }],
  [7.75, { fr: 'Bonjour. Le pain sort du four, attention aux doigts.', en: 'Good morning. Bread’s just out, mind your fingers.' }],
  [10, { fr: 'Reprenez du beurre, personne ne regarde.', en: 'Have more butter. Nobody’s looking.' }],
  [11.75, { fr: 'À table ! Asseyez-\u2060vous, ça arrive chaud.', en: 'Lunch! Sit down, it’s coming out hot.' }],
  [14.75, { fr: 'Un café ? La cuisine souffle un peu.', en: 'Coffee? The kitchen is catching its breath.' }],
  [17, { fr: 'Le soleil tourne. Prenez la chaise de gauche.', en: 'The sun is moving round. Take the left-hand chair.' }],
  [18.9, { fr: 'On allume la lampe. Le vin est ouvert.', en: 'Lamp’s on. The wine is open.' }],
  [21.5, { fr: 'Restez encore. La bougie n’est pas finie.', en: 'Stay a while. There’s candle left.' }],
  [23.5, { fr: 'La maison dort. Fermez doucement en partant.', en: 'The house is asleep. Close the door softly.' }],
]
export const voix = (h: number) => VOIX.findLast(v => v[0] <= h)![1]

export const moments: { id: Moment; h: number; nom: L; couleur: L }[] = [
  { id: 'aube', h: 6 + 2 / 3, nom: { fr: 'L’aube', en: 'Dawn' }, couleur: { fr: 'bleu d’avant le soleil', en: 'blue before sunrise' } },
  { id: 'matin', h: 8.5, nom: { fr: 'Le matin', en: 'Morning' }, couleur: { fr: 'pêche', en: 'peach' } },
  { id: 'midi', h: 13, nom: { fr: 'Midi', en: 'Midday' }, couleur: { fr: 'abricot', en: 'apricot' } },
  { id: 'soir', h: 19, nom: { fr: 'Le soir', en: 'Evening' }, couleur: { fr: 'lie-de-vin', en: 'wine lees' } },
  { id: 'nuit', h: 22.5, nom: { fr: 'La nuit', en: 'Night' }, couleur: { fr: 'bleu de minuit', en: 'midnight blue' } },
]

export const table = {
  genre: { fr: 'Concept studio, restaurant', en: 'Studio concept, restaurant' },
  tourner: { fr: 'Tourner', en: 'Turn' },
  heure: { fr: 'Heure de la journée', en: 'Time of day' },
  chezVous: { fr: 'C’est l’heure chez vous. Attrapez l’ombre pour la changer.', en: 'That’s your time right now. Grab the shadow to change it.' },
  revenir: { fr: 'Revenir à maintenant', en: 'Back to right now' },
  lampe: { fr: 'Lampe', en: 'Lamp' }, bougie: { fr: 'Bougie', en: 'Candle' },
  reserver: { fr: ['Réserver', 'cette lumière'], en: ['Book', 'this light'] },
  scene: { fr: 'Une table dressée devant une fenêtre : pain, citrons, carafe, verres de vin, lampe et bougie. Un cadran solaire est brodé sur la nappe, et l’ombre de la bougie y donne l’heure.', en: 'A table laid in front of a window: bread, lemons, a carafe, wine glasses, a lamp and a candle. A sundial is embroidered on the cloth, and the candle’s shadow tells the time on it.' },
}

export const question = {
  titre: { fr: 'Un restaurant n’a pas la même tête à huit heures et à vingt et une heures.', en: 'A restaurant doesn’t look the same at eight in the morning and nine at night.' },
  suite: { fr: 'Son site, si. Même photo, même carte en PDF, même ton du matin au soir. On vient voir ce qu’on mange ce soir, et on tombe sur le brunch.', en: 'Its website does. Same photo, same PDF menu, same tone from morning to night. You’re after tonight’s dinner and you land on brunch.' },
  pari: { fr: 'Notre parti pris : le site n’a qu’un réglage, l’heure. Elle décide de la lumière, de la carte, de la couleur des pages et de la façon de parler. Tournez-la, tout le reste suit.', en: 'So we gave the site a single control: the time. It sets the light, the menu, the colour of the pages and the way it talks. Turn it and everything else follows.' },
}

export type Plat = { nom: L; detail: L; prix: number }
const p = (fr: string, dfr: string, en: string, den: string, prix: number): Plat => ({ nom: { fr, en }, detail: { fr: dfr, en: den }, prix })
export const carte: Record<Service, { nom: L; de: number; a: number; h: number; mot: L; plats: Plat[] }> = {
  matin: {
    nom: { fr: 'Petit déjeuner', en: 'Breakfast' }, de: 7, a: 11.5, h: 8.5, mot: { fr: 'On parle bas, on beurre épais.', en: 'Low voices, thick butter.' },
    plats: [
      p('Tartine de seigle', 'beurre battu, sel gris', 'Rye toast', 'cultured butter, grey salt', 6),
      p('Œuf mollet', 'épinards, noisettes, pain grillé', 'Soft-boiled egg', 'spinach, hazelnuts, toast', 11),
      p('Fromage blanc', 'citron confit, miel de tilleul', 'Fresh curd cheese', 'candied lemon, linden honey', 8),
      p('Brioche tiède', 'confiture de pêches de vigne', 'Warm brioche', 'red peach jam', 7),
      p('Café filtre', 'la cafetière reste sur la table', 'Filter coffee', 'the pot stays on the table', 4),
    ],
  },
  midi: {
    nom: { fr: 'Déjeuner', en: 'Lunch' }, de: 12, a: 15, h: 13, mot: { fr: 'Trois plats, une heure, le soleil en face.', en: 'Three courses, one hour, sun straight ahead.' },
    plats: [
      p('Asperges blanches', 'beurre au citron, cerfeuil', 'White asparagus', 'lemon butter, chervil', 14),
      p('Soupe d’oignons nouveaux', 'pain d’hier, comté', 'Spring onion soup', 'yesterday’s bread, Comté', 10),
      p('Truite au four', 'purée de céleri, câpres', 'Baked trout', 'celeriac mash, capers', 23),
      p('Épaule d’agneau', 'petits pois, menthe, jus court', 'Lamb shoulder', 'peas, mint, short jus', 26),
      p('Tarte au citron', 'très acide, peu sucrée', 'Lemon tart', 'very sharp, barely sweet', 10),
    ],
  },
  soir: {
    nom: { fr: 'Dîner', en: 'Dinner' }, de: 19, a: 22, h: 20.25, mot: { fr: 'On baisse la lampe et on prend son temps.', en: 'We dim the lamp and take our time.' },
    plats: [
      p('Poireaux brûlés', 'jaune d’œuf coulant, pain noir', 'Charred leeks', 'runny yolk, black bread', 13),
      p('Maquereau fumé', 'betterave, raifort', 'Smoked mackerel', 'beetroot, horseradish', 17),
      p('Pigeon au vin rouge', 'lard, oignons grelots', 'Pigeon in red wine', 'bacon, pearl onions', 31),
      p('Brie de la veille', 'poire pochée, poivre', 'Day-old Brie', 'poached pear, pepper', 12),
      p('Chocolat noir', 'huile d’olive, gros sel', 'Dark chocolate', 'olive oil, coarse salt', 11),
    ],
  },
}
export const carteTextes = {
  titre: { fr: 'La carte est celle de l’heure', en: 'The menu is whatever time it is' },
  servi: { fr: 'Servi de', en: 'Served' }, a: { fr: 'à', en: 'to' },
  repos: { fr: 'À cette heure-ci, la cuisine se repose. Voici ce qui vient ensuite.', en: 'The kitchen is resting right now. Here’s what comes next.' },
  exemple: { fr: 'Carte et prix imaginés pour l’exemple.', en: 'Menu and prices made up for the example.' },
  choix: { fr: 'Changer de service', en: 'Change service' },
}

export const resa = {
  nombres: { fr: ['une personne', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'], en: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'] },
  titre: { fr: 'On réserve une lumière, pas seulement une table', en: 'You’re booking a light, not just a table' },
  chapo: { fr: 'Choisissez un créneau : la photo montre la table telle qu’elle sera à cette heure-là.', en: 'Pick a time and the picture shows your table as it will look at that hour.' },
  jour: { fr: 'Quel jour ?', en: 'Which day?' }, combien: { fr: 'Combien serez-vous ?', en: 'How many of you?' }, quand: { fr: 'À quelle heure ?', en: 'What time?' },
  moins: { fr: 'Un couvert de moins', en: 'One fewer guest' }, plus: { fr: 'Un couvert de plus', en: 'One more guest' },
  ferme: { fr: 'fermé', en: 'closed' }, complet: { fr: 'complet', en: 'full' },
  confirmer: { fr: 'Réserver, pour voir', en: 'Try the booking' },
  avis: { fr: 'Démonstration : jours et créneaux d’exemple, rien n’est envoyé.', en: 'Demo: sample days and times, nothing is sent.' },
  manque: { fr: 'Il manque l’heure. Choisissez un créneau.', en: 'One thing missing: pick a time.' },
  faite: { fr: 'C’est noté, pour de faux.', en: 'All booked. Well, pretend booked.' },
  rien: { fr: 'Rien n’a quitté votre écran. Sur le vrai site, la maison recevrait la demande et vous auriez une confirmation par e-mail.', en: 'Nothing left your screen. On the real site the restaurant would get the request and you’d receive a confirmation by email.' },
  changer: { fr: 'Changer la réservation', en: 'Change the booking' },
  photo: { fr: 'La table à l’heure choisie', en: 'The table at the chosen time' },
}

export const raisons = {
  titre: { fr: 'Pourquoi une bougie, une nappe et deux polices', en: 'Why a candle, a tablecloth and two typefaces' },
  cadran: {
    titre: { fr: 'L’heure est posée sur la table', en: 'The time is lying on the table' },
    texte: { fr: 'La Terre tourne de 15 degrés par heure. On a brodé un repère tous les 15 degrés autour d’une bougie : son ombre fait l’aiguille. Pas besoin d’expliquer le réglage, on a tous déjà vu une ombre tourner.', en: 'The Earth turns 15 degrees an hour. We embroidered a mark every 15 degrees around a candle, and its shadow became the hand. No instructions needed: everyone has watched a shadow move.' },
    aveu: { fr: 'Un vrai cadran couché espace ses heures inégalement. Le nôtre triche : notre soleil tourne à vitesse constante, pour que l’ombre tombe pile sur le chiffre.', en: 'A real horizontal sundial spaces its hours unevenly. Ours cheats: our sun turns at a constant speed so the shadow lands right on the number.' },
  },
  lettre: {
    titre: { fr: 'Une lettre qui baisse la voix', en: 'A letter that can lower its voice' },
    texte: { fr: 'Kalnia peut être fine comme un fil ou pleine comme une enseigne. À 6 h elle chuchote, à 13 h elle parle fort, à 22 h elle redescend. Commissioner, sans effets, tient les prix et les horaires.', en: 'Kalnia can be thin as thread or solid as a shop sign. At 6 it whispers, at 13:00 it speaks up, by 22:00 it has quietened down. Commissioner, plain and steady, handles prices and times.' },
    mot: { fr: 'Bonjour', en: 'Good day' },
  },
  couleur: {
    titre: { fr: 'Cinq couleurs, prises à la fenêtre', en: 'Five colours, taken from the window' },
    texte: { fr: 'Pêche, abricot, lie-de-vin et deux bleus. Aucune n’est là pour faire joli : chacune veut dire une heure. Touchez-en une, la page entière y va.', en: 'Peach, apricot, wine lees and two blues. None is decoration: each one means a time of day. Touch one and the whole page goes there.' },
  },
  mouvement: {
    titre: { fr: 'Rien ne saute, tout tourne', en: 'Nothing jumps, everything turns' },
    texte: { fr: 'De 9 h à 21 h, le site ne change pas de décor : il passe par midi. Les ombres font le tour de la table, la lampe s’allume en chemin. Si vous avez demandé moins de mouvement, il arrive directement à l’heure.', en: 'From 9:00 to 21:00 the site doesn’t swap scenes, it goes through noon. Shadows travel round the table and the lamp comes on along the way. If you’ve asked for less motion, it goes straight to the hour.' },
  },
}

export const poche = {
  titre: { fr: 'Debout sur le trottoir, l’heure d’abord', en: 'Standing on the pavement, time comes first' },
  texte: { fr: 'Sur un téléphone, on cherche un restaurant pour tout de suite. La table est photographiée à nouveau, de plus haut, pour tenir debout. La carte du moment suit, puis le bouton. Le réglage de l’heure tombe sous le pouce.', en: 'On a phone, people want somewhere to eat right now. So the table was shot again, from higher up, to fit a tall screen. The current menu comes next, then the button. The time control sits under your thumb.' },
  essai: { fr: 'Ces deux écrans ne sont pas des images : glissez l’heure du premier.', en: 'Neither screen is a picture: slide the time on the first one.' },
  ouvert: { fr: 'Ouvert', en: 'Open' }, ferme: { fr: 'Fermé', en: 'Closed' }, jusqua: { fr: 'jusqu’à', en: 'until' }, ouvre: { fr: 'ouvre à', en: 'opens at' },
  reserver: { fr: 'Réserver', en: 'Book' }, carte: { fr: 'La carte de', en: 'The menu at' },
}

export const capot = {
  titre: { fr: 'Sous la nappe', en: 'Under the tablecloth' },
  chapo: { fr: 'Il n’y a pas de photo à 8 h 40 ni à 19 h 10. Il y a une photo par source de lumière, et votre écran les additionne. Éteignez-en une pour voir.', en: 'There is no picture for 8:40 or for 19:10. There is one picture per light source, and your screen adds them up. Switch one off and see.' },
  sources: [
    { id: 'soleil', nom: { fr: 'Le soleil', en: 'The sun' } }, { id: 'ciel', nom: { fr: 'Le ciel', en: 'The sky' } }, { id: 'lampe', nom: { fr: 'La lampe', en: 'The lamp' } }, { id: 'bougie', nom: { fr: 'La bougie', en: 'The candle' } },
  ] as { id: string; nom: L }[],
  somme: { fr: 'Les quatre lumières, additionnées par le navigateur', en: 'The four lights, added up by the browser' },
}
