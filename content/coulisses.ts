import type { L } from '@/lib/i18n'

export const coulisses = {
  titrePage: { fr: 'Les coulisses du site', en: 'Behind the scenes of this site' },
  description: { fr: 'Comment ce site est fait : la tour en 3D, l’eau, le poids réel mesuré chez vous, et ce qui se passe quand quelque chose casse.', en: 'How this site is made: the 3D tower, the water, the real weight measured on your device, and what happens when something breaks.' },
  maree: {
    titre: { fr: 'À marée basse,\non voit les\nfondations.', en: 'At low tide,\nyou can see\nthe foundations.' },
    chapo: { fr: 'Cette tour n’est pas une vidéo. Votre appareil la dessine en ce moment, image par image. Descendez : l’eau se retire et montre ce qu’il y a dessous.', en: 'This tower is not a video. Your device is drawing it right now, frame by frame. Scroll down: the water pulls back and shows what lies beneath.' },
    fige: { fr: 'Ici, une image fixe a pris la place de la tour en 3D. En bas, ce que l’eau cache d’habitude.', en: 'Here, a still image has replaced the 3D tower. At the bottom, what the water usually hides.' },
    scene: { fr: 'La tour de cuivre sort de l’eau. Sous l’ancienne ligne d’eau, sa surface laisse place au dessin des triangles qui la composent.', en: 'The copper tower rises from the water. Below the old waterline, its surface gives way to the triangles it is made of.' },
    faits: [
      { t: { fr: 'triangles', en: 'triangles' }, p: { fr: 'Une tour en 3D, c’est ça : de petites facettes planes, posées bord à bord. Le métal, la pluie et la lumière viennent se poser dessus.', en: 'That is all a 3D tower is: small flat facets laid edge to edge. Metal, rain and light are then laid on top.' } },
      { t: { fr: 'ko', en: 'KB' }, p: { fr: 'Le fichier de la tour. Moins qu’une photo prise au téléphone, parce qu’on n’envoie que la forme.', en: 'The tower’s file. Less than a photo taken on a phone, because we only send the shape.' } },
      { t: { fr: 'vidéo', en: 'videos' }, p: { fr: 'En 3D, le cuivre verdit là où votre doigt passe. Une vidéo ne saurait pas que vous êtes là.', en: 'In 3D, the copper turns green where your finger passes. A video would not know you were there.' } },
    ],
  },
  vague: {
    titre: { fr: 'Chaque ligne d’eau\ntient dans ce fichier.', en: 'Every waterline\nfits in this file.' },
    chapo: { fr: 'Les boutons, les bords de page et les jauges partagent les mêmes lignes de code. Réglez-\u2060les : la surface change, et le code vous montre où.', en: 'Buttons, page edges and gauges share the same few lines of code. Adjust them: the surface changes, and the code shows you where.' },
    aide: { fr: 'Passez sur l’eau, ou touchez-la.', en: 'Move over the water, or touch it.' },
    reglages: {
      tension: { nom: { fr: 'Tension', en: 'Tension' }, dit: { fr: 'la vitesse des vagues', en: 'how fast waves travel' } },
      amorti: { nom: { fr: 'Amorti', en: 'Damping' }, dit: { fr: 'le temps qu’elles vivent', en: 'how long they live' } },
      rappel: { nom: { fr: 'Rappel', en: 'Pull' }, dit: { fr: 'la force qui remet l’eau à plat', en: 'the force that levels the water' } },
    },
    fichier: { fr: 'Le vrai fichier du site, sans retouche', en: 'The site’s real file, untouched' },
    remettre: { fr: 'Remettre les réglages du site', en: 'Back to the site’s settings' },
  },
  pesee: {
    titre: { fr: 'Pesée sur votre\nappareil.', en: 'Weighed on\nyour device.' },
    chapo: { fr: 'Ces chiffres ne sont écrits nulle part dans la page. Votre navigateur vient de les mesurer.', en: 'These figures are not written anywhere in the page. Your browser has just measured them.' },
    attente: { fr: 'La mesure se fait dans votre navigateur, avec JavaScript.', en: 'The measurement happens in your browser, with JavaScript.' },
    legende: { fr: 'Poids des fichiers reçus par cette page, en kilo-octets', en: 'Weight of the files received by this page, in kilobytes' },
    quoi: { fr: 'Fichiers', en: 'Files' }, poids: { fr: 'Poids', en: 'Weight' }, total: { fr: 'En tout', en: 'In all' },
    lots: { page: { fr: 'Textes de la page', en: 'Page text' }, code: { fr: 'Code et mise en forme', en: 'Code and styles' }, polices: { fr: 'Polices', en: 'Fonts' }, images: { fr: 'Images', en: 'Images' }, modeles: { fr: 'Tour en 3D', en: '3D tower' } },
    cache: { fr: ['Dont', 'déjà gardés par votre navigateur, donc pas retéléchargés.'], en: ['Of which', 'already kept by your browser, so not downloaded again.'] } as L<string[]>,
    faits: {
      ailleurs: { fr: 'fichier demandé à un autre site : ni traceur, ni publicité, ni police distante', en: 'files requested from another site: no tracker, no advert, no remote font' },
      ips: { fr: 'images par seconde en ce moment', en: 'frames per second right now' },
      elements: { fr: 'éléments dans la page', en: 'elements in the page' },
    },
  },
  essais: {
    titre: { fr: 'Essayez de\nla casser.', en: 'Try to\nbreak it.' },
    chapo: { fr: 'Un site se juge les mauvais jours. Coupez ce que vous voulez, puis remontez voir la tour.', en: 'A site is judged on its bad days. Switch off whatever you like, then go back up and look at the tower.' },
    cas: [
      { cle: 'webgl', q: { fr: 'Et si la carte graphique lâche ?', en: 'What if the graphics card gives up?' }, r: { fr: 'Une image fixe prend la place de la tour, à la même lumière. Le texte ne bouge pas d’un millimètre.', en: 'A still image takes the tower’s place, in the same light. The text does not move an inch.' }, b: [{ fr: 'Couper la 3D', en: 'Switch off 3D' }, { fr: 'Rallumer la 3D', en: 'Switch 3D back on' }] },
      { cle: 'mouvement', q: { fr: 'Et si tout ce mouvement vous gêne ?', en: 'What if all this movement bothers you?' }, r: { fr: 'Plus rien ne glisse, ne flotte ni ne défile tout seul. Si votre appareil demande déjà moins de mouvement, c’est fait d’avance.', en: 'Nothing slides, floats or scrolls by itself any more. If your device already asks for less motion, it is done for you.' }, b: [{ fr: 'Couper le mouvement', en: 'Switch off motion' }, { fr: 'Rendre le mouvement', en: 'Bring motion back' }] },
      { cle: 'qualite', q: { fr: 'Et sur une machine fatiguée ?', en: 'What about a tired machine?' }, r: { fr: 'Le site compte ses images par seconde. Quand elles baissent, il réduit la finesse tout seul, un cran après l’autre.', en: 'The site counts its frames per second. When they drop, it lowers the detail by itself, one notch at a time.' }, b: [{ fr: 'Passer en économie', en: 'Go easy on it' }, { fr: 'Remettre la qualité', en: 'Back to automatic' }] },
      { cle: 'clavier', q: { fr: 'Et sans souris ?', en: 'What about no mouse?' }, r: { fr: 'Appuyez sur la touche Tab : chaque lien, chaque bouton et chaque jeu s’atteint au clavier.', en: 'Press the Tab key: every link, every button and every game can be reached from the keyboard.' } },
      { cle: 'script', q: { fr: 'Et si le code ne charge pas ?', en: 'What if the code never loads?' }, r: { fr: 'Les textes, les prix et les liens sont déjà dans la page. Il manque les jeux et les calculs, pas l’essentiel. Abaissez le levier : la page des tarifs s’ouvre ici, sans une ligne de JavaScript.', en: 'The words, the prices and the links are already in the page. Games and calculators are missing, not the essentials. Pull the lever: the pricing page opens here, without a single line of JavaScript.' }, b: [{ fr: 'Couper le code', en: 'Switch off the code' }, { fr: 'Refermer l’essai', en: 'Close the test' }] },
    ] as { cle: string; q: L; r: L; b?: [L, L] }[],
    sans: { fr: 'Votre appareil ne dessine pas en 3D ici. L’image fixe reste, et la page tient.', en: 'Your device cannot draw 3D here. The still image stays, and the page holds.' },
    tab: { fr: 'Tab', en: 'Tab' },
    cadre: { fr: 'La page des tarifs, sans JavaScript', en: 'The pricing page, without JavaScript' },
    bilan: { fr: ['Tout est allumé.', 'Une coupure. La page tient.', 'Deux coupures. La page tient.', 'Trois coupures. La page tient.', 'Tout est coupé. La page tient.'], en: ['Everything is on.', 'One thing off. The page holds.', 'Two things off. The page holds.', 'Three things off. The page holds.', 'Everything is off. The page holds.'] } as L<string[]>,
    voir: { fr: 'Remonter voir la tour', en: 'Go up and see the tower' },
  },
  mains: {
    titre: { fr: 'De nous,\net des autres.', en: 'From us,\nand from others.' },
    images: { fr: 'images fabriquées ici, une par une. Aucune photo achetée.', en: 'images made here, one by one. Not a single stock photo.' },
    nous: { t: { fr: 'De nous', en: 'From us' }, l: [
      { fr: 'La tour, ses salles et les objets des projets, construits par des programmes dans Blender.', en: 'The tower, its rooms and the project objects, built by programs in Blender.' },
      { fr: 'Les sons, fabriqués par votre navigateur. Il n’y a aucun fichier audio.', en: 'The sounds, made by your browser. There is no audio file.' },
      { fr: 'La police des titres, taillée à facettes dans une police libre.', en: 'The headline typeface, cut into facets from an open one.' },
    ] as L[] },
    autres: { t: { fr: 'Des autres', en: 'From others' }, l: [
      { fr: 'Next.js et React pour les pages, three.js pour la 3D, Lenis pour le défilement. Le reste du mouvement est écrit ici.', en: 'Next.js and React for the pages, three.js for 3D, Lenis for scrolling. The rest of the motion is written here.' },
      { fr: 'Sporting Grotesque de Lucas Le Bihan, à l’origine de nos titres, et Literata pour les textes.', en: 'Sporting Grotesque by Lucas Le Bihan, the origin of our headlines, and Literata for the text.' },
      { fr: 'Les polices de chaque projet, toutes libres. Leurs auteurs sont cités dans le fichier de licence.', en: 'The typefaces of each project, all open. Their authors are credited in the licence file.' },
    ] as L[] },
    licence: { fr: 'Lire les licences des polices', en: 'Read the font licences' },
  },
  fin: {
    titre: { fr: 'À vous de\nla démonter.', en: 'Your turn to\ntake it apart.' },
    chapo: { fr: 'La page se soulève, étage par étage. Faites-la tourner.', en: 'The page lifts off, floor by floor. Turn it around.' },
    // indice de la fonderie (components/Fonderie.tsx)
    secret: { fr: 'Il reste une pièce que nous n’avons pas montrée. Elle s’ouvre au clavier, sur n’importe quelle page : tapez le nom du métal de la tour. Sur téléphone, cherchez-le dans le menu.', en: 'There is one more room we have not shown you. It opens from the keyboard, on any page: type the name of the metal the tower is made of. On a phone, search for it in the menu.' },
    demonter: { fr: 'Démonter cette page', en: 'Take this page apart' },
    contact: { fr: 'Demander la même chose', en: 'Ask for the same' },
  },
}
