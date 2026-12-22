/** La journée d'exemple : qui est où, qui porte quoi, à quelle heure. Des données et des fonctions pures du temps, sans rien d'affiché. */
export type Mode = 'avant' | 'apres'
export type Qui = 'ines' | 'paule' | 'sami' | 'camille' | 'client' | 'livreur'
export type Objet = 'demande' | 'devis' | 'commande' | 'rappel' | 'facture'
export type Geste = 'repos' | 'parler' | 'attendre' | 'ecrire' | 'craie' | 'taper' | 'tendre' | 'telephoner' | 'message' | 'lire' | 'reparer' | 'devoiler' | 'pousser' | 'porter' | 'ranger' | 'cafe' | 'vanne' | 'content'
type L = { fr: string; en: string }

export const OUVRE = 8, FERME = 18
/** Repères d'espace, en unités du dessin (voir Decor.tsx). */
export const SOL = 850, ETAGE = 510
const PIED = 985, PALIER = 766
/** unités parcourues en une heure de journée : assez vite pour tenir, assez lent pour qu'on voie les gens marcher */
const PAS = 2600

/** [heure d'arrivée, x, étage, geste sur place, regard (1 : vers la droite)] */
type Etape = [number, number, 0 | 1, Geste, 1 | -1]
const DEHORS = -260, COMPTOIR = 548, VISITE = 556, BUREAU = 330, ETABLI = 1015, BANC = 24

const camille = (fin: Etape[]): Etape[] => [[7.9, DEHORS, 0, 'pousser', 1], [8.33, 335, 0, 'pousser', 1], [8.4, 395, 0, 'parler', 1], ...fin]
const retour: Etape[] = [[17.3, 395, 0, 'parler', 1], [17.64, 329, 0, 'pousser', -1], [17.98, DEHORS, 0, 'pousser', -1]]
const samiMatin: Etape[] = [[8, ETABLI, 0, 'cafe', 1], [8.76, 335, 0, 'pousser', 1], [9.07, 1135, 0, 'pousser', 1], [9.15, ETABLI, 0, 'lire', 1]]
const samiSoir: Etape[] = [[17, 1129, 0, 'pousser', -1], [17.33, 329, 0, 'pousser', -1], [17.62, ETABLI, 0, 'repos', 1]]
const livreur: Etape[] = [[13.7, 1960, 0, 'porter', -1], [14, 1612, 0, 'porter', -1], [14.07, 1612, 0, 'repos', -1], [14.35, 1960, 0, 'repos', 1]]
const client: Etape[] = [[8.8, DEHORS, 0, 'repos', 1], [9.1, 395, 0, 'attendre', 1], [9.85, DEHORS, 0, 'repos', -1]]

export const gens: Record<Mode, Record<Qui, Etape[]>> = {
  avant: {
    ines: [[8, COMPTOIR, 0, 'repos', -1], [8.3, COMPTOIR, 0, 'parler', -1], [8.42, COMPTOIR, 0, 'ecrire', -1], [9, VISITE, 1, 'tendre', -1], [9.08, VISITE, 1, 'attendre', -1], [9.35, VISITE, 1, 'tendre', -1], [9.8, COMPTOIR, 0, 'telephoner', -1], [10.25, 962, 0, 'tendre', 1], [10.55, COMPTOIR, 0, 'repos', -1], [12, COMPTOIR, 0, 'cafe', -1], [13, COMPTOIR, 0, 'repos', -1], [16, COMPTOIR, 0, 'parler', 1], [16.2, COMPTOIR, 0, 'ecrire', -1], [16.33, COMPTOIR, 0, 'telephoner', -1], [17.02, VISITE, 1, 'tendre', -1], [17.5, COMPTOIR, 0, 'tendre', -1], [18, VISITE, 1, 'tendre', -1]],
    paule: [[8, BUREAU, 1, 'lire', 1], [9.05, BUREAU, 1, 'taper', 1], [9.3, BUREAU, 1, 'tendre', 1], [9.42, BUREAU, 1, 'lire', 1], [11.6, BUREAU, 1, 'taper', 1], [11.8, BUREAU, 1, 'lire', 1], [12, BUREAU, 1, 'cafe', 1], [13, BUREAU, 1, 'lire', 1], [16.75, BUREAU, 1, 'taper', 1], [17, BUREAU, 1, 'tendre', 1], [17.1, BUREAU, 1, 'lire', 1], [17.95, BUREAU, 1, 'tendre', 1]],
    sami: [...samiMatin, [10.22, ETABLI, 0, 'tendre', -1], [10.36, 930, 0, 'craie', -1], [10.55, ETABLI, 0, 'reparer', 1], [10.75, ETABLI, 0, 'ecrire', 1], [11.05, 1520, 0, 'ranger', 1], [11.55, VISITE, 1, 'tendre', -1], [11.98, ETABLI, 0, 'cafe', 1], [13, ETABLI, 0, 'lire', 1], [14.03, 1568, 0, 'tendre', 1], [14.2, 1520, 0, 'ecrire', 1], [14.55, ETABLI, 0, 'reparer', 1], [16, ETABLI, 0, 'content', 1], [16.18, 652, 0, 'parler', -1], [16.42, ETABLI, 0, 'repos', 1], ...samiSoir],
    camille: camille([[8.95, DEHORS, 0, 'repos', -1], [9.75, BANC, 0, 'telephoner', 1], [10.22, DEHORS, 0, 'repos', -1], [16.4, BANC, 0, 'telephoner', 1], [16.65, BANC, 0, 'message', 1], ...retour]),
    client, livreur,
  },
  apres: {
    ines: [[8, COMPTOIR, 0, 'repos', -1], [8.3, COMPTOIR, 0, 'parler', -1], [8.42, COMPTOIR, 0, 'ecrire', -1], [8.6, COMPTOIR, 0, 'parler', -1], [9.35, COMPTOIR, 0, 'tendre', -1], [9.5, COMPTOIR, 0, 'repos', -1], [10.2, 476, 0, 'ranger', -1], [12, COMPTOIR, 0, 'cafe', -1], [13, COMPTOIR, 0, 'repos', -1], [14.4, 476, 0, 'ranger', -1], [16.2, COMPTOIR, 0, 'repos', -1], [17.25, COMPTOIR, 0, 'parler', -1], [17.7, COMPTOIR, 0, 'repos', -1]],
    paule: [[8, BUREAU, 1, 'lire', 1], [8.84, BUREAU, 1, 'vanne', 1], [8.97, BUREAU, 1, 'lire', 1], [12, BUREAU, 1, 'cafe', 1], [13, BUREAU, 1, 'lire', 1], [14.5, 1296, 0, 'devoiler', 1], [16.22, BUREAU, 1, 'lire', 1], [16.36, BUREAU, 1, 'vanne', 1], [16.5, BUREAU, 1, 'lire', 1], [17.85, DEHORS, 0, 'repos', -1]],
    sami: [...samiMatin, [9.43, ETABLI, 0, 'vanne', -1], [9.58, ETABLI, 0, 'reparer', 1], [12, ETABLI, 0, 'cafe', 1], [13, ETABLI, 0, 'lire', 1], [14.03, 1568, 0, 'tendre', 1], [14.16, 1520, 0, 'message', 1], [14.42, ETABLI, 0, 'reparer', 1], [15.95, ETABLI, 0, 'vanne', -1], [16.15, ETABLI, 0, 'content', 1], [16.3, ETABLI, 0, 'repos', 1], ...samiSoir],
    camille: camille([[8.86, BANC, 0, 'message', 1], [9.6, DEHORS, 0, 'repos', -1], [16.15, BANC, 0, 'message', 1], ...retour]),
    client, livreur,
  },
}

export type Place = { x: number; y: number; sens: 1 | -1; geste: Geste; /** distance parcourue, pour le cycle de marche */ d: number; /** 0 arrêté, 1 en marche */ allure: number; /** pente du sol sous les pieds */ pente: number }

/** Itinéraire entre deux étapes : tout droit, ou par l'escalier. */
function itineraire(a: Etape, b: Etape): [number, number][] {
  const y = (e: Etape) => e[2] ? ETAGE : SOL
  const P: [number, number][] = [[a[1], y(a)]]
  if (a[2] !== b[2]) P.push(...(b[2] ? [[PIED, SOL], [PALIER, ETAGE]] : [[PALIER, ETAGE], [PIED, SOL]]) as [number, number][])
  P.push([b[1], y(b)])
  return P
}
const long = (P: [number, number][]) => P.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0)
/** heure de départ vers l'étape i : la plus tardive possible */
export const depart = (E: Etape[], i: number) => Math.max(E[i - 1][0], E[i][0] - long(itineraire(E[i - 1], E[i])) / PAS)

export function place(E: Etape[], t: number): Place {
  let i = 0
  while (i + 1 < E.length && E[i + 1][0] <= t) i++
  const e = E[i], suivante = E[i + 1], immobile = { x: e[1], y: e[2] ? ETAGE : SOL, sens: e[4], geste: e[3], d: 0, allure: 0, pente: 0 }
  if (!suivante) return immobile
  const P = itineraire(e, suivante), total = long(P), h0 = depart(E, i + 1)
  if (t <= h0 || total < 1) return immobile
  let reste = (t - h0) / (suivante[0] - h0) * total
  const d = reste, allure = Math.min(1, d / 26, (total - d) / 26)
  for (let k = 1; k < P.length; k++) {
    const [ax, ay] = P[k - 1], [bx, by] = P[k], l = Math.hypot(bx - ax, by - ay)
    if (reste <= l || k === P.length - 1) {
      const u = l ? Math.min(1, reste / l) : 1, sens = bx === ax ? e[4] : Math.sign(bx - ax) as 1 | -1
      return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, sens, geste: suivante[3] === 'pousser' ? 'pousser' : suivante[3] === 'porter' ? 'porter' : 'repos', d, allure, pente: bx === ax ? 0 : (by - ay) / Math.abs(bx - ax) }
    }
    reste -= l
  }
  return immobile
}

/** Moments où quelqu'un réécrit ce qui l'était déjà. La première écriture n'est pas comptée. */
export const recopies: [number, number][] = [[9.05, 9.3], [10.36, 10.5], [10.75, 10.87], [11.6, 11.8], [14.2, 14.35], [16.2, 16.3], [16.75, 17]]
/** Après : les seuls gestes qui restent, relire puis ouvrir. */
export const vannes: [number, number][] = [[8.86, 8.95], [9.45, 9.55], [15.97, 16.07], [16.38, 16.47]]
const part = (t: number, [a, b]: [number, number]) => Math.min(1, Math.max(0, (t - a) / (b - a)))
export const faites = (L: [number, number][], t: number) => L.reduce((s, m) => s + part(t, m), 0)

/** Avant : où se trouve chaque papier. Une main (initiale d'une personne), un endroit [x, y, angle], ou nulle part. */
type Lieu = Qui | [number, number, number] | null
const B1: Lieu = [402, 428, 4], B2: Lieu = [418, 427, -6], CP: Lieu = [488, 740, 3]
export const papiers: Record<Objet, [number, Lieu][]> = {
  demande: [[0, null], [8.44, CP], [8.6, 'ines'], [9.02, B1], [9.36, [430, 424, -3]]],
  devis: [[0, null], [9.12, B2], [9.34, 'ines'], [9.8, CP], [10.08, 'ines'], [10.26, 'sami'], [10.38, [986, 640, 5]]],
  commande: [[0, null], [10.77, 'sami'], [11.57, B1], [11.84, [436, 418, 5]]],
  rappel: [[0, null], [16.21, CP], [17, [470, 738, -9]]],
  facture: [[0, null], [16.8, B2], [17.03, 'ines'], [17.52, 'camille'], [17.6, 'ines'], [18, B1]],
}

/** Après : le réseau, en unités du dessin, dans le plan des gens. Le sous-sol commence à 928. */
export const VANNE_PAULE = [384, 372] as const, VANNE_SAMI = [966, 716] as const
const BORNE: [number, number][] = [[966, 958], [84, 958], [84, 772], [50, 730]]
export const conduites: Record<'montee' | 'devis' | 'commande' | 'rappel', { points: [number, number][]; /** rang du point où se trouve la vanne */ vanne?: number }> = {
  montee: { points: [[500, 736], [500, 934], [270, 934], [270, 100], [326, 100]] },
  devis: { vanne: 1, points: [[384, 160], [384, 372], [384, 478], [292, 478], [292, 958], ...BORNE.slice(1)] },
  commande: { vanne: 5, points: [[384, 160], [384, 246], [676, 246], [676, 330], [966, 330], [966, 716], [966, 958], [2300, 958]] },
  rappel: { points: [[966, 716], ...BORNE] },
}
/** Chaque information suit une conduite et attend à la vanne. [heure, avancée] : 0 le départ, 1 la vanne (ou l'arrivée s'il n'y en a pas), 2 l'arrivée. */
export const trajets: Record<Objet, { par: keyof typeof conduites; etapes: [number, number][] }> = {
  demande: { par: 'montee', etapes: [[8.5, 0], [8.82, 1]] },
  devis: { par: 'devis', etapes: [[8.8, 0], [8.87, 1], [8.93, 1], [9.14, 2]] },
  commande: { par: 'commande', etapes: [[9.3, 0], [9.43, 1], [9.53, 1], [9.76, 2]] },
  rappel: { par: 'rappel', etapes: [[15.96, 0], [16.05, 0], [16.3, 1]] },
  facture: { par: 'devis', etapes: [[16.26, 0], [16.36, 1], [16.45, 1], [16.68, 2]] },
}
const surLigne = (P: [number, number][], u: number): [number, number] => {
  let reste = u * long(P)
  for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (reste <= l || i === P.length - 1) { const v = Math.min(1, reste / l); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * v, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * v] } reste -= l }
  return P[0]
}
export function dansLaConduite(o: Objet, t: number): [number, number] {
  const { par, etapes } = trajets[o], { points, vanne } = conduites[par], s = interpoler(etapes, t)
  if (!vanne) return surLigne(points, s)
  return s <= 1 ? surLigne(points.slice(0, vanne + 1), s) : surLigne(points.slice(vanne), s - 1)
}
export const interpoler = (E: [number, number][], t: number) => {
  if (t <= E[0][0]) return E[0][1]
  for (let i = 1; i < E.length; i++) if (t < E[i][0]) return E[i - 1][1] + (E[i][1] - E[i - 1][1]) * (t - E[i - 1][0]) / (E[i][0] - E[i - 1][0])
  return E[E.length - 1][1]
}
/** L'heure où l'objet se voit le mieux : on y saute quand on le choisit dans la liste. */
export const reperes: Record<Mode, Record<Objet, number>> = {
  avant: { demande: 8.52, devis: 9.95, commande: 10.85, rappel: 16.4, facture: 17.5 },
  apres: { demande: 8.62, devis: 8.89, commande: 9.47, rappel: 16.12, facture: 16.4 },
}

/** Sous-titres : [heure, x où regarder, texte] */
export const recit: Record<Mode, [number, number, L][]> = {
  avant: [
    [8, 700, { fr: 'Tout le monde arrive.', en: 'Everyone arrives.' }],
    [8.2, 360, { fr: 'Camille apporte son vélo : roue arrière voilée.', en: 'Camille brings in her bike. The back wheel is buckled.' }],
    [8.42, 470, { fr: 'Inès note la demande sur une feuille.', en: 'Inès writes the request on a sheet of paper.' }],
    [8.6, 700, { fr: 'Elle monte la feuille au bureau. Plus personne au comptoir.', en: 'She takes the sheet up to the office. Nobody is left at the counter.' }],
    [9.03, 420, { fr: 'Paule retape tout pour faire le devis. En bas, un client attend.', en: 'Paule retypes it all to make a quote. Downstairs, a customer is waiting.' }],
    [9.4, 640, { fr: 'Inès redescend avec le devis.', en: 'Inès comes back down with the quote.' }],
    [9.6, 440, { fr: 'Le client est reparti. Elle appelle Camille et lui lit le devis.', en: 'The customer has left. She calls Camille and reads her the quote.' }],
    [10.07, 800, { fr: 'Camille dit oui. Inès porte le devis à l’atelier.', en: 'Camille says yes. Inès carries the quote to the workshop.' }],
    [10.34, 960, { fr: 'Sami recopie la réparation sur l’ardoise.', en: 'Sami copies the job onto the slate.' }],
    [10.55, 1080, { fr: 'Il démonte la roue. Il lui manque trois rayons.', en: 'He takes the wheel off. Three spokes are missing.' }],
    [10.74, 1060, { fr: 'Il note la référence sur un bout de papier.', en: 'He jots the part number on a scrap of paper.' }],
    [10.92, 1440, { fr: 'Rien en réserve. Il monte le papier au bureau.', en: 'None in the storeroom. He takes the scrap up to the office.' }],
    [11.57, 440, { fr: 'Paule retape la référence pour le fournisseur.', en: 'Paule retypes the part number for the supplier.' }],
    [12, 700, { fr: 'Midi. Les papiers attendent aussi.', en: 'Noon. The papers wait too.' }],
    [13, 1060, { fr: 'Sans rayons, le vélo reste sur son pied.', en: 'No spokes, so the bike stays on its stand.' }],
    [13.9, 1540, { fr: 'Les rayons arrivent.', en: 'The spokes arrive.' }],
    [14.18, 1500, { fr: 'Sami recopie le bon de livraison dans le cahier de stock.', en: 'Sami copies the delivery note into the stock book.' }],
    [14.45, 1080, { fr: 'Il s’occupe enfin de la roue.', en: 'At last he gets to the wheel.' }],
    [16, 860, { fr: 'Le vélo est prêt. Sami va le dire à Inès.', en: 'The bike is ready. Sami goes to tell Inès.' }],
    [16.19, 480, { fr: 'Elle recopie le numéro sur un pense-bête, puis appelle.', en: 'She copies the number onto a sticky note, then calls.' }],
    [16.7, 420, { fr: 'Paule retape le devis pour en faire une facture.', en: 'Paule retypes the quote to turn it into an invoice.' }],
    [17.08, 620, { fr: 'La facture descend. Le vélo aussi.', en: 'The invoice comes down. So does the bike.' }],
    [17.45, 440, { fr: 'Camille signe et repart avec son vélo.', en: 'Camille signs and leaves with her bike.' }],
    [17.62, 640, { fr: 'Inès remonte la copie au bureau.', en: 'Inès takes the copy back up to the office.' }],
    [17.94, 640, { fr: 'La même roue a été écrite huit fois.', en: 'The same wheel has been written down eight times.' }],
  ],
  apres: [
    [8, 560, { fr: 'Le même jour, les mêmes gens, le même vélo.', en: 'Same day, same people, same bike.' }],
    [8.2, 360, { fr: 'Camille apporte son vélo : roue arrière voilée.', en: 'Camille brings in her bike. The back wheel is buckled.' }],
    [8.42, 470, { fr: 'Inès écrit la demande. Une seule fois.', en: 'Inès writes the request. Just once.' }],
    [8.6, 420, { fr: 'Sa note monte dans la citerne. Inès reste au comptoir.', en: 'Her note rises into the tank. Inès stays at the counter.' }],
    [8.81, 420, { fr: 'Le devis s’est rempli tout seul. Paule le relit, puis ouvre la vanne.', en: 'The quote has filled itself in. Paule reads it, then opens the valve.' }],
    [9, 300, { fr: 'Camille le reçoit sur le banc. Au comptoir, Inès sert un client.', en: 'Camille gets it on the bench. At the counter, Inès serves a customer.' }],
    [9.28, 980, { fr: 'Camille dit oui : la réparation s’affiche à l’atelier.', en: 'Camille says yes, and the job shows up in the workshop.' }],
    [9.42, 1000, { fr: 'Sami vérifie la commande de rayons, puis ouvre.', en: 'Sami checks the spoke order, then opens the valve.' }],
    [9.76, 1080, { fr: 'La commande est partie. Il démonte la roue.', en: 'The order is on its way. He takes the wheel off.' }],
    [10.6, 760, { fr: 'Personne n’a pris l’escalier.', en: 'Nobody has taken the stairs.' }],
    [12, 700, { fr: 'Midi. Aucun papier n’attend.', en: 'Noon. No paper is waiting.' }],
    [13, 1060, { fr: 'Les rayons ne viendront pas plus vite : c’est le même livreur.', en: 'The spokes won’t come any sooner. It is the same delivery driver.' }],
    [13.9, 1540, { fr: 'Les voilà. Un bip, et le stock est à jour.', en: 'Here they are. One beep and the stock is up to date.' }],
    [14.4, 1180, { fr: 'Sami répare la roue. Paule est descendue en dévoiler une autre.', en: 'Sami mends the wheel. Paule has come down to true another one.' }],
    [15.94, 1000, { fr: 'Le vélo est prêt : Sami ouvre la vanne, Camille est prévenue.', en: 'The bike is ready. Sami opens the valve and Camille is told.' }],
    [16.32, 420, { fr: 'Paule relit la facture, puis ouvre.', en: 'Paule reads the invoice, then opens the valve.' }],
    [16.6, 620, { fr: 'La facture part chez Camille et se range toute seule.', en: 'The invoice goes to Camille and files itself.' }],
    [17.05, 620, { fr: 'Paule rentre chez elle.', en: 'Paule goes home.' }],
    [17.4, 420, { fr: 'Camille repart avec son vélo.', en: 'Camille leaves with her bike.' }],
    [17.94, 640, { fr: 'La même roue a été écrite une fois.', en: 'The same wheel has been written down once.' }],
  ],
}
export const moment = (m: Mode, t: number) => { let i = 0; const R = recit[m]; while (i + 1 < R.length && R[i + 1][0] <= t + 1e-6) i++; return i }
