import type { L } from '@/lib/i18n'

/** Textes des planches qui suivent la traversée. */
export const P = {
  question: {
    titre: { fr: 'Qui sait lire un plan ?', en: 'Who can read a floor plan?' },
    chapo: {
      fr: 'Un architecte, oui. Celui qui l’engage, rarement. Alors, sur un site d’architecte, on saute les dessins pour regarder les photos, et l’idée du bâtiment se perd en route.',
      en: 'An architect can. The person hiring one, rarely. So on an architect’s website people skip the drawings, look at the photos, and miss the idea behind the building.',
    },
    pari: {
      fr: 'Notre pari : garder les dessins, tous, et ne jamais en changer sous les yeux du visiteur. Il regarde un plan, le plan se lève, une lame le coupe, il entre. À la fin il sait lire une coupe, et personne ne lui a rien expliqué.',
      en: 'Our bet: keep every drawing, and never swap one for another in front of the visitor. You look at a plan, the plan stands up, a blade cuts it, you walk in. By the end you can read a section, and nobody explained a thing.',
    },
  },
  decisions: {
    titre: { fr: 'Cinq décisions, en gradins', en: 'Five decisions, stepping down' },
    liste: [
      { dessin: 'suite', fr: ['Un seul bâtiment', 'Pas de mur de vignettes à l’arrivée. Un projet, montré quatre fois au même endroit. Comme le bâtiment ne bouge pas, on comprend chaque dessin grâce au précédent.'],
        en: ['One building', 'No wall of thumbnails on arrival. One project, shown four times in the same spot. Because the building stays put, each drawing is explained by the one before.'] },
      { dessin: 'lettre', fr: ['Des lettres pleines comme des murs', 'Plaster est taillée en blocs, sans courbe fermée. Dans le plan, FORM occupe le terrain comme quatre maisons voisines : la lame les tranche, le soleil leur donne une ombre. Jost, plus sage, tient les cotes et les textes.'],
        en: ['Letters as solid as walls', 'Plaster is cut from blocks, with no closed loops. On the plan, FORM sits on the site like four neighbouring houses: the blade slices them, the sun gives them shadows. Jost, quieter, handles dimensions and text.'] },
      { dessin: 'bleu', fr: ['Le bleu veut dire « coupé »', 'Un mur traversé par la lame est bleu. Le sol aussi, et le curseur qui la déplace. Rien d’autre. On a compris la règle avant d’arriver à la coupe.'],
        en: ['Blue means “cut”', 'A wall the blade goes through is blue. So is the ground, and so is the slider that moves the blade. Nothing else. You have learned the rule before you reach the section.'] },
      { dessin: 'traits', fr: ['Trois épaisseurs de trait', 'Fort pour le bâtiment, moyen pour ce qu’on touche, fin pour les livres et les lames du plancher. C’est la règle des dessins faits à la main, et elle tient à toutes les tailles d’écran.'],
        en: ['Three line weights', 'Heavy for the building, medium for what you touch, light for books and floorboards. It is the rule of hand drawing, and it holds at every screen size.'] },
      { dessin: 'oeil', fr: ['Une caméra sans coupure', 'Un plan n’a pas de perspective, un regard en a beaucoup. L’objectif passe de 0,6 à 56 degrés d’ouverture sans jamais s’arrêter. Tout suit le défilement : on ralentit, on revient, on recommence.'],
        en: ['A camera that never cuts', 'A plan has no perspective; a glance has plenty. The lens opens from 0.6 to 56 degrees without a break. Everything follows your scroll: slow down, go back, start again.'] },
    ] satisfies ({ dessin: string } & L<string[]>)[],
    traits: { fr: ['fort', 'moyen', 'fin'], en: ['heavy', 'medium', 'light'] } satisfies L<string[]>,
  },
  sol: {
    titre: { fr: 'Tous les projets, à la même échelle', en: 'Every project, at the same scale' },
    texte: {
      fr: 'Le reste du site n’est pas une galerie, c’est une ligne de sol. L’affût du guetteur paraît minuscule près de la halle, parce qu’il l’est. Approchez-vous : le dessin gagne des détails, comme lorsqu’on change de planche.',
      en: 'The rest of the site is not a gallery, it is a ground line. The lookout hut seems tiny next to the market hall because it is. Move closer and the drawing gains detail, as if you had pulled out a larger sheet.',
    },
    exemple: { fr: 'Bâtiments imaginés pour l’exemple.', en: 'Buildings made up for the example.' },
    echelle: { fr: 'Échelle du dessin', en: 'Drawing scale' },
    ligne: { fr: 'Ligne de sol, défile de gauche à droite', en: 'Ground line, scrolls sideways' },
    glisser: { fr: 'Longer', en: 'Walk along' },
    haut: { fr: 'de haut', en: 'tall' },
  },
  poche: {
    titre: { fr: 'Dans la main, le plan pivote', en: 'In your hand, the plan turns' },
    texte: {
      fr: 'Un bâtiment de 34 mètres ne tient pas en largeur sur un téléphone. On le tourne : la rue en haut, la rivière en bas. Descendre avec le pouce, c’est descendre les gradins.',
      en: 'A building 34 metres long does not fit across a phone. So we turn it: street at the top, river at the bottom. Moving your thumb down is walking down the steps.',
    },
    notes: [
      { fr: 'La coupe change de sens. Elle devient transversale, assez étroite pour remplir l’écran.', en: 'The section changes direction. It runs crosswise, narrow enough to fill the screen.' },
      { fr: 'Les réglages restent en bas, sous le pouce, avec des prises de 44 pixels.', en: 'Controls stay at the bottom, under the thumb, with 44-pixel handles.' },
      { fr: 'La lumière est chargée en version réduite et les étiquettes secondaires disparaissent.', en: 'Lighting loads in a smaller version and secondary labels drop out.' },
    ] satisfies L[],
    lame: { fr: 'Place de la coupe entre la rue et la rivière', en: 'Position of the cut, from street to river' },
    plafond: { fr: 'sous plafond', en: 'of headroom' },
    lieux: [[0, { fr: 'Rue', en: 'Street' }], [15, { fr: 'Gradins', en: 'Tiers' }], [29, { fr: 'Salle basse', en: 'Lower room' }], [37.6, { fr: 'Rivière', en: 'River' }]] satisfies [number, L][],
  },
  dessous: {
    titre: { fr: 'Sous le sol, la technique', en: 'Below ground, the engineering' },
    texte: {
      fr: 'La bibliothèque existe vraiment, en trois dimensions : 114 800 triangles, modélisés par du code dans Blender, des 4 358 livres du mur aux planches du ponton. Les traits ne sont pas une image : ce sont les arêtes du modèle.',
      en: 'The library exists in full, in three dimensions: 114,800 triangles modelled with code in Blender, from the 4,358 books on the wall to the planks of the jetty. The lines are not a picture. They are the edges of the model.',
    },
    liste: [
      { fr: ['Traits', 'Chaque arête est un rectangle qui garde son épaisseur en pixels, du plan à la visite.'], en: ['Lines', 'Each edge is a rectangle that keeps its width in pixels, from plan to visit.'] },
      { fr: ['Coupe', 'La carte graphique compte les faces devant et derrière la lame. Là où le compte n’est pas nul, on est dans la matière : elle remplit en bleu.'], en: ['Section', 'The graphics card counts faces in front of and behind the blade. Wherever the count is not zero, you are inside solid matter, and it fills with blue.'] },
      { fr: ['Lumière', 'Le ciel, les fenêtres et les lampes sont calculés d’avance et rangés dans deux petites images. Seule l’ombre du soleil est calculée en direct.'], en: ['Light', 'Sky, windows and lamps are computed beforehand and stored in two small images. Only the sun’s shadow is worked out live.'] },
      { fr: ['Sans 3D', 'Le plan est aussi un dessin vectoriel. Si l’appareil ne suit pas, il reste en place et trois images prennent la suite.'], en: ['Without 3D', 'The plan is also a vector drawing. If the device cannot keep up, it stays in place and three images take over.'] },
    ] satisfies L<string[]>[],
    poids: { fr: 'Poids mesuré', en: 'Measured weight' },
    colonnes: { fr: ['Ordinateur', 'Téléphone'], en: ['Computer', 'Phone'] } satisfies L<string[]>,
    pesees: [
      { l: { fr: 'Modèle et traits', en: 'Model and lines' }, ko: [374, 374] },
      { l: { fr: 'Lumière', en: 'Light' }, ko: [157, 75] },
      { l: { fr: 'Dessins vectoriels', en: 'Vector drawings' }, ko: [57, 57] },
      { l: { fr: 'Code et textes', en: 'Code and copy' }, ko: [70, 70] },
      { l: { fr: 'Deux polices', en: 'Two typefaces' }, ko: [35, 35] },
    ] as { l: L; ko: [number, number] }[],
    total: { fr: 'Total', en: 'Total' },
    ko: { fr: 'ko', en: 'KB' },
    note: { fr: 'Fichiers propres au projet, tels qu’ils voyagent : le modèle est rangé compressé, le serveur compresse les dessins. Le code est compté avant compression. Le moteur 3D, partagé avec le reste du site, n’est pas compté.', en: 'Files specific to this project, as they travel: the model is stored compressed, the server compresses the drawings. Code is counted before compression. The 3D engine, shared with the rest of the site, is not counted.' },
    emporter: { fr: 'Emporter le plan (SVG)', en: 'Take the plan with you (SVG)' },
    remonter: { fr: 'Remonter au plan', en: 'Back up to the plan' },
  },
}
