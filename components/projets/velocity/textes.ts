const fr = {
  vitesse: 'Vitesse, en kilomètres par heure',
  vues: { piste: 'Conduire', laque: 'Laque', jantes: 'Jantes', verre: 'Verrière', feux: 'Feux', heure: 'Heure' },
  piste: {
    label: 'La piste de sel : conduire et configurer la voiture', description: 'Une voiture de record basse et très longue, posée sur un lac de sel. Sa peinture change de couleur du nez vers la queue à mesure qu’elle accélère.',
    curseur: 'Tourner', tirer: 'Tirer', quoi: 'Voiture de record électrique. Son compteur est peint sur la carrosserie.',
    geste: 'Tirez la peinture vers la queue : la voiture accélère. Les flèches du clavier et la molette, sur la règle, font pareil.',
    gesteSans3D: 'Déplacez la règle, en bas : la voiture accélère et sa peinture recule. Les flèches du clavier font pareil.', sans3D: 'La 3D est arrêtée sur cet appareil : ce choix ne se voit que dans la fiche, plus bas.',
    configurer: 'Choisir sa voiture', onglets: 'Pièce à régler',
    conduite: ['Elle irait à', 'd’ici sans recharger. Valeur calculée pour une voiture qui n’existe pas.'],
  },
  question: {
    titre: 'Une voiture électrique accélère sans bruit. À quoi voit-⁠on qu’elle va vite ?', reponse: 'À sa peinture.',
    texte: ['Nous avons cherché un compteur que tout le monde peut lire, même au bord de la piste. Il fait sept mètres de long.', 'Le nez marque zéro, la queue cinq cents. Entre les deux, le vent pousse une seconde couche de laque. Là où elle s’arrête, on lit la vitesse sur la graduation gravée dans la tôle.'],
    legende: 'La même règle pilote la page entière. Déplacez-la : les lettres, le ciel et la voiture suivent.',
  },
  lettres: { titre: 'Des lettres qui s’aplatissent', mot: 'VITE', texte: 'Une seule police, Anybody. À l’arrêt elle est haute et serrée. À pleine vitesse elle devient trois fois plus large, comme un paysage vu par la vitre. Elle ne change jamais toute seule : c’est toujours la voiture qui l’étire.' },
  ciels: { titre: 'Des couleurs prises au ciel', texte: 'Un lac de sel n’a pas de couleur à lui. Il rend celle du ciel. Nous avons composé six moments, et tout le reste en découle : le sol, les reflets, le titre. Choisissez-en un, puis remontez voir la voiture.', actuel: 'Heure choisie' },
  rampes: { titre: 'Des reflets au lieu d’effets', texte: 'Au-dessus de la piste, une rampe de lumière tous les dix-huit mètres. À l’arrêt, la carrosserie en montre deux ou trois. En roulant, elles se rejoignent. On sent la vitesse sans secousse, sans flou ajouté, sans rien qui clignote.' },
  nuit: { phrase: 'La nuit, elle éclaire ce qu’elle va dire.', label: 'La voiture traverse la nuit' },
  bord: { titre: 'Celui qui conduit ne voit pas sa peinture', texte: 'Il lui faut donc un écran, le seul de la voiture. Il montre la route, la vitesse, et ce qu’il reste de chemin. Rien d’autre ne tient sur cette bande de verre, et c’est voulu.', reste: 'à cette allure', vide: 'avant la recharge', label: 'Écran de bord, piloté par la règle' },
  fiche: {
    titre: 'Votre voiture', intro: 'La fiche se remplit avec vos choix. Le bouton la copie en texte, pour l’envoyer à quelqu’un.', copier: 'Copier la fiche', copie: 'Fiche copiée', echec: 'La copie est bloquée par le navigateur',
    lignes: { laque: 'Laque', jantes: 'Jantes', verre: 'Verrière', feux: 'Feux avant', heure: 'Lumière', vitesse: 'Vitesse' },
    courbe: 'Autonomie selon la vitesse', note: 'Voiture fictive, valeurs d’exemple : batterie de 140 kWh, 1 450 kg. Les lois sont vraies : l’air coûte le carré de la vitesse.', a: 'à',
  },
  poche: {
    titre: 'Sur téléphone, la piste se dresse', texte: 'De profil, une voiture de sept mètres devient minuscule sur un écran étroit. Nous l’avons donc tournée : le nez sous le pouce, la queue vers l’horizon. On accélère en poussant la peinture vers le haut.', essai: 'Poussez la laque dans le téléphone.',
    titreMobile: 'Sur grand écran, elle s’étire', texteMobile: 'Vous tenez la version téléphone : le nez sous le pouce, la queue vers l’horizon. Sur un ordinateur, la voiture passe de profil et occupe toute la largeur. On tire alors la peinture à la souris, le long de la carrosserie.', essaiMobile: 'Voici ce que voit un grand écran.', label: 'Vitesse, dans le téléphone',
  },
  capot: {
    titre: 'Sous le capot', intro: 'Ce que cette page charge et calcule. Modèle, police et images pèsent ensemble 532 ko, relevés fichier par fichier, sans compter le code.',
    lignes: [
      ['La voiture', 'Modélisée par le studio dans Blender, en Python : des sections lissées, puis les passages de roue, les joints et les vis. 300 ko une fois compressée. Les jantes sont un seul secteur, répété autour du moyeu.'],
      ['La laque', 'Pas d’image. Une formule décide, pour chaque point de la tôle, si le vent y a déjà poussé la seconde couche. Le bord garde une légère surépaisseur qui accroche la lumière.'],
      ['Le ciel', 'Une seule fonction pour tout : la carrosserie, les jantes, la verrière et l’eau sur le sel reflètent le même ciel au même instant. Aucune photo d’environnement à télécharger.'],
      ['Le sel', 'Dessiné une fois par la carte graphique au chargement. Le reflet est la scène rendue une seconde fois, vue de dessous. Il coûte cher : si la machine peine, la définition baisse, puis le reflet de la voiture disparaît.'],
      ['La police', 'Anybody, un fichier variable de 57 ko pour toutes les largeurs et toutes les graisses.'],
      ['Sans 3D', 'La voiture reste, en une seule image que la page teinte à vos couleurs. La règle, les lettres et la peinture fonctionnent toujours. Si vous préférez moins de mouvement, la vitesse change sans défilement.'],
    ],
  },
}
const en: typeof fr = {
  vitesse: 'Speed, in kilometres per hour',
  vues: { piste: 'Drive', laque: 'Paint', jantes: 'Wheels', verre: 'Canopy', feux: 'Lights', heure: 'Time' },
  piste: {
    label: 'The salt track: drive and configure the car', description: 'A low, very long record car standing on a salt lake. Its paint changes colour from nose to tail as it picks up speed.',
    curseur: 'Turn', tirer: 'Pull', quoi: 'An electric record car. Its speedometer is painted on the bodywork.',
    geste: 'Pull the paint towards the tail and the car speeds up. Arrow keys do the same, and so does the wheel over the ruler.',
    gesteSans3D: 'Move the ruler below: the car speeds up and its paint slides back. Arrow keys do the same.', sans3D: '3D is off on this device, so this choice only shows on the sheet further down.',
    configurer: 'Build your car', onglets: 'Part to adjust',
    conduite: ['It would travel', 'from here on one charge. Worked out for a car that doesn’t exist.'],
  },
  question: {
    titre: 'An electric car speeds up in silence. So how do you see it’s going fast?', reponse: 'By its paint.',
    texte: ['We wanted a speedometer anyone could read, even from the side of the track. This one is seven metres long.', 'The nose reads zero, the tail five hundred. In between, the wind pushes a second coat of lacquer. Where it stops, you read the speed off the scale engraved in the metal.'],
    legende: 'One ruler drives the whole page. Move it: letters, sky and car all follow.',
  },
  lettres: { titre: 'Letters that flatten out', mot: 'FAST', texte: 'A single typeface, Anybody. Standing still, it is tall and tight. Flat out, it grows three times wider, like a landscape through a side window. It never moves on its own: the car is always what stretches it.' },
  ciels: { titre: 'Colours borrowed from the sky', texte: 'A salt lake has no colour of its own. It gives back the sky’s. We composed six moments and let everything else follow: ground, reflections, title. Pick one, then scroll back up to the car.', actuel: 'Chosen time' },
  rampes: { titre: 'Reflections, not effects', texte: 'Above the track hangs a bar of light every eighteen metres. At rest the bodywork shows two or three. On the move they join up. You feel the speed with no shaking, no added blur and nothing that flashes.' },
  nuit: { phrase: 'At night, it lights up its next words.', label: 'The car crosses the night' },
  bord: { titre: 'The driver can’t see the paint', texte: 'So the car has one screen, and only one. It shows the road, the speed, and how far you can still go. Nothing else fits on this strip of glass, which is the point.', reste: 'at this pace', vide: 'until the next charge', label: 'Dashboard screen, driven by the ruler' },
  fiche: {
    titre: 'Your car', intro: 'This sheet fills in with your choices. The button copies it as text, ready to send to someone.', copier: 'Copy the sheet', copie: 'Sheet copied', echec: 'Your browser blocked the copy',
    lignes: { laque: 'Paint', jantes: 'Wheels', verre: 'Canopy', feux: 'Headlights', heure: 'Light', vitesse: 'Speed' },
    courbe: 'Range against speed', note: 'Fictional car, example figures: 140 kWh battery, 1,450 kg. The physics is real: air resistance grows with the square of speed.', a: 'at',
  },
  poche: {
    titre: 'On a phone, the track stands up', texte: 'Side on, a seven-metre car shrinks to nothing on a narrow screen. So we turned it: nose under your thumb, tail towards the horizon. You speed up by pushing the paint upwards.', essai: 'Push the paint inside the phone.',
    titreMobile: 'On a big screen, it stretches out', texteMobile: 'You are holding the phone version: nose under your thumb, tail towards the horizon. On a computer the car turns side on and fills the full width, and you pull the paint along the bodywork with the mouse.', essaiMobile: 'This is what a large screen sees.', label: 'Speed, inside the phone',
  },
  capot: {
    titre: 'Under the bonnet', intro: 'What this page loads and works out. Model, typeface and images weigh 532 KB together, counted file by file, code not included.',
    lignes: [
      ['The car', 'Modelled by the studio in Blender, in Python: smoothed sections first, then wheel arches, seams and screws. 300 KB once compressed. Each wheel is a single slice, repeated around the hub.'],
      ['The paint', 'No image. A formula decides, for every point of the metal, whether the wind has already pushed the second coat there. Its edge stays slightly raised and catches the light.'],
      ['The sky', 'One function for everything: bodywork, wheels, canopy and the water on the salt all reflect the same sky at the same moment. No environment photo to download.'],
      ['The salt', 'Drawn once by the graphics card on load. The reflection is the scene rendered a second time, seen from below. It is expensive: when a machine struggles, the resolution drops first, then the car’s reflection goes.'],
      ['The typeface', 'Anybody, one 57 KB variable file covering every width and every weight.'],
      ['Without 3D', 'The car stays, as a single image the page tints to your colours. The ruler, the letters and the paint still work. If you prefer less motion, speed changes without anything scrolling past.'],
    ],
  },
}
export const textes = { fr, en }
