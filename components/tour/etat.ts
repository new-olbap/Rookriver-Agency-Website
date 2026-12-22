import { Vector2, Vector3, Color, type IUniform, type Texture } from 'three'

/** État vivant de la scène, partagé par tous les matériaux. On le modifie à chaque image, sans passer par React. */
export const creerEtat = () => {
  const u = {
    uT: { value: 0 },
    uNiveau: { value: .35 },          // hauteur du lac
    uFront: { value: 99 },            // au-dessus de cette hauteur, la tour n'est pas encore coulée
    uCoupe: { value: -99 },           // sous cette hauteur, la matière s'efface et ne laisse que les triangles (page Coulisses)
    uChaud: { value: 0 },             // éclat du cuivre en fusion sur le front
    uTrouble: { value: .75 },         // opacité de l'eau profonde
    uMouille: { value: 0 },           // ruissellement général après la sortie de l'eau
    uAge: { value: .3 },              // vieillissement du cuivre, 0 neuf, 1 vert
    uNu: { value: new Color().setRGB(.95, .56, .437) }, uBrun: { value: new Color().setRGB(.36, .135, .085) }, uPoli: { value: 0 }, // métal nu, métal terni, brossage (négatif : miroir, positif : mat)
    uMiroir: { value: 0 },            // 1 pendant le rendu du reflet
    uNuit: { value: 0 },              // allume les fenêtres
    uDebit: { value: 1 },             // largeur de la rivière sur la tour, suit la vanne
    // éclaboussure : présence, puis cotes calculées par poserCouronne
    uEclat: { value: 0 }, uH: { value: 0 }, uR0: { value: 1 }, uFl: { value: 0 }, uE: { value: .05 }, uDoigt: { value: 0 }, uPerle: { value: 0 }, uVol: { value: 0 }, uForme: { value: 0 },
    uHaut: { value: new Color('#8fc3b1') }, uHorizon: { value: new Color('#cfe3da') }, uProfond: { value: new Color('#0e3a33') }, uLettres: { value: new Color('#081714') },
    uSoleil: { value: new Vector3(-.6, .5, .6).normalize() }, uFeu: { value: new Color('#ffe9d2') },
    uPatine: { value: null as Texture | null }, uRides: { value: null as Texture | null }, uGrain: { value: null as Texture | null },
    // texte de la page redessiné aux mêmes places : rouge = phrase dans l'eau, vert = mot debout dont le lac montre le reflet
    uPhrase: { value: null as Texture | null }, uPhraseForce: { value: 0 }, uTremble: { value: 1 }, uRes: { value: new Vector2(1, 1) },
    uMot: { value: 0 }, uHorizonY: { value: .34 }, // force du reflet du texte debout, et hauteur de l'horizon dans l'écran (0 en bas)
  } satisfies Record<string, IUniform>
  return { u, /** écartement au pied des étages A, B, C et de la couronne ; angle de la tour */
    ouverture: [0, 0, 0, 0] as [number, number, number, number], tour: 0,
    /** lumière derrière les meurtrières */ lueur: new Color('#ff9a45'),
    /** débit de la machinerie, 0 à 1 */ vanne: 1,
    /** null : le fichier tourne tout seul. Sinon la page le commande : angle en radians, tiroir et fiche de 0 à 1 */ archives: null as { angle: number; ouvre: number; leve: number } | null }
}
export type Etat = ReturnType<typeof creerEtat>
