import fontkit from '@pdf-lib/fontkit'
import { LineCapStyle, PDFDocument, PDFString, rgb, type PDFFont, type PDFPage, type RGB } from 'pdf-lib'
import { brief, hypotheses, liste, mini, nomComplet, nomStyle, prixLigne, resumer, suggerer, visuel, type Tour } from '../components/configurateur/calcul.ts'
import { elever, objets, sommet, type Motif, type Trace } from '../components/configurateur/elevation.ts'
import { metaux, P, R, T } from '../content/configurateur.ts'
import { studio } from '../content/studio.ts'
import { courte, directions, fonctions, mention, projets, provisoire, reglages, valide, type IdFonction, type TypeProjet } from '../content/tarifs.ts'
import { T as Tarifs } from '../content/tarifs-page.ts'
import type { Lang } from './i18n'
import { chiffrer, duree, fourchette, possible } from './prix.ts'

const hex = (h: string): RGB => rgb(...([1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number]))
const encre = hex('#0a1f1b'), gris = hex('#4c625c'), cuivre = hex('#b4623b'), eau = hex('#1f6355'), pale = hex('#cfe3da'), blanc = rgb(1, 1, 1)
/** Épaisseur de trait en points, et remplissage, par rôle. */
const TRAITS: Record<Trace['r'], [number, RGB | undefined]> = { gauche: [.55, blanc], centre: [.55, blanc], droite: [.55, blanc], trait: [.8, undefined], fin: [.35, undefined], rivets: [.9, undefined], hachure: [.28, undefined], vitre: [.45, hex('#f3cdb8')], riviere: [.45, pale], objet: [.5, blanc], toile: [.45, hex('#eef4f1')] }
const L = 595.28, H = 841.89, M = 34

/** Le relevé : page 1, l'élévation avec un étage par service et son prix en face ; page 2, le même projet en toutes lettres, pour quelqu'un qui n'a pas vu le site. */
export async function dessinerDevis({ tour, lang, lien, date, polices }: { tour: Tour; lang: Lang; lien: string; date: Date; polices: { berge: ArrayBuffer | Uint8Array; texte: ArrayBuffer | Uint8Array; gras: ArrayBuffer | Uint8Array } }) {
  const doc = await PDFDocument.create(); doc.registerFontkit(fontkit)
  const [A, B, G] = await Promise.all([polices.berge, polices.texte, polices.gras].map(f => doc.embedFont(f, { subset: true })))
  const { choix } = tour, d = chiffrer(choix), nom = nomComplet(tour.nom), jour = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long' }).format(date)
  doc.setTitle(`${P.plan[lang]}, ${nom}`); doc.setAuthor('Rook & River'); doc.setLanguage(lang); doc.setCreationDate(date); doc.setSubject(brief(tour, lang, lien, [mention[lang]]).slice(0, 2000))

  // une lettre absente de la police est retirée plutôt que remplacée par un carré vide
  const connues = new Map([A, B, G].map(f => [f, new Set(f.getCharacterSet())])), net = (t: string, f: PDFFont) => [...t.replace(/[\u00a0\u202f]/g, ' ')].filter(c => connues.get(f)!.has(c.codePointAt(0)!)).join('')
  // pdf-lib mesure un peu court avec ces polices : 2 % de marge
  const large = (t: string, f: PDFFont, c: number) => f.widthOfTextAtSize(net(t, f), c) * 1.02
  const couper = (t: string, f: PDFFont, c: number, l: number) => { const o: string[] = []; let x = ''; for (const m of t.split(' ')) { const y = x ? `${x} ${m}` : m; if (x && large(y, f, c) > l) { o.push(x); x = m } else x = y } return [...o, x] }
  const tenir = (t: string, f: PDFFont, c: number, l: number) => Math.min(c, c * l / Math.max(1, large(t, f, c)))
  const ecrire = (p: PDFPage, t: string, x: number, y: number, c = 10, f = B, couleur = encre, droite = false) => p.drawText(net(t, f), { x: droite ? x - large(t, f, c) : x, y, size: c, font: f, color: couleur })
  const trait = (p: PDFPage, x1: number, y1: number, x2: number, y2: number, e = .5, couleur = encre, tirets?: number[]) => p.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness: e, color: couleur, dashArray: tirets })
  const lier = (p: PDFPage, x: number, y: number, l: number, h: number) => { const a = doc.context.register(doc.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [x, y, x + l, y + h], Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(lien) } })); p.node.addAnnot(a) }

  const cartouche = (p: PDFPage, feuille: number) => {
    const y = M, h = 92, x = 330
    p.drawRectangle({ x: M, y: M, width: L - 2 * M, height: H - 2 * M, borderColor: encre, borderWidth: .8 })
    trait(p, M, y + h, L - M, y + h, .8); trait(p, x, y, x, y + h, .8); trait(p, x, y + 30, L - M, y + 30); trait(p, x + 118, y, x + 118, y + 30)
    const nl = large(nom, A, 11) > 200 ? couper(nom, A, 9.5, 195).slice(0, 2) : [nom]; nl.forEach((t, i) => ecrire(p, t, x + 10, y + (nl[1] ? 74 : 62) - i * 13, tenir(t, A, nl[1] ? 9.5 : 17, 200), A)); ecrire(p, P.plan[lang], x + 10, y + 44, 9, B, gris)
    ecrire(p, `${P.date[lang]} ${jour}`, x + 10, y + 11, tenir(`${P.date[lang]} ${jour}`, B, 8, 100)); ecrire(p, `${P.feuille[lang]} ${feuille} ${P.sur[lang]} 2`, x + 128, y + 11, 8)
    const m = (feuille === 1 ? [mention[lang], ...(valide ? [] : [provisoire[lang]])] : [courte[lang]]).flatMap(t => couper(t, B, 8, x - M - 20)); m.forEach((t, i) => ecrire(p, t, M + 10, y + h - 16 - i * 10.5, 8, B, gris))
    const u = new URL(lien), ou = [u.host + u.pathname, studio.courriel].filter(Boolean).join(', '); ecrire(p, ou, M + 10, y + 27, tenir(ou, B, 9.5, x - M - 20)); ecrire(p, P.reprendre[lang], M + 10, y + 13, 9.5, G, eau); trait(p, M + 10, y + 10.5, M + 10 + large(P.reprendre[lang], G, 9.5), y + 10.5, .6, eau); lier(p, M + 10, y + 7, 200, 18)
  }

  // ─── feuille 1 : l'élévation
  const p1 = doc.addPage([L, H]); p1.drawRectangle({ x: 0, y: 0, width: L, height: H, color: hex('#fbfdfc') }); cartouche(p1, 1)
  const services = d.lignes.filter(l => l.id !== 'hebergement'), sol = 205, haut = 690, n = services.length
  // plus il y a de services, plus la tour est haute ; au-delà de la feuille, les étages se tassent
  const S = n > 6 ? 25 : 29, h = Math.min(1.75, ((haut - sol) / S - 2.2 - 1.86) / n), cx = 166, motifs = services.map((l): Motif => l.id === 'automatisation' ? 'roue' : l.id === 'assistant' || l.id === 'ia' ? 'fiches' : 'fenetre')
  const tracer = (t: Trace) => { const [e, c] = TRAITS[t.r]; if (t.d !== 'M0 0') p1.drawSvgPath(t.d, { x: cx, y: sol, scale: S, borderColor: t.r === 'riviere' ? eau : encre, borderWidth: e / S, color: c, ...(t.r === 'rivets' && { borderDashArray: [.001, .16], borderLineCap: LineCapStyle.Round }) }) }
  const sommets = sol + sommet(n, h) * S, ligneEau = sol + .35 * S
  for (const f of ['multilingue', 'cms', 'maintenance'] as const) if (choix.fonctions.includes(f) && n > 1) objets[f]!.forEach(tracer)
  elever({ direction: choix.direction, motifs, h, coupe: true }).forEach(p => p.traces.forEach(tracer))
  for (const f of choix.fonctions) if (!['multilingue', 'cms', 'maintenance', 'animations'].includes(f)) objets[f]?.forEach(tracer)
  if (choix.fonctions.includes('animations')) objets.animations!.forEach(t => p1.drawSvgPath(t.d, { x: cx, y: sommets - 9.3 * S, scale: S, borderColor: encre, borderWidth: .7 / S }))
  // le lac : la surface, puis des traits de plus en plus courts
  p1.drawRectangle({ x: M + 1, y: sol - 26, width: 262, height: ligneEau - sol + 26, color: pale, opacity: .55 })
  for (let i = 0; i < 5; i++) trait(p1, M + 6 + i * 16, ligneEau - i * 7, M + 258 - i * 22, ligneEau - i * 7, i ? .35 : .7, eau)
  // cote de hauteur
  const xc = M + 16; trait(p1, xc, sol, xc, sommets, .5); for (const y of [sol, sommets]) { trait(p1, xc - 4, y - 4, xc + 4, y + 4, .8); trait(p1, xc - 6, y, xc + 22, y, .3) }
  // titre
  ecrire(p1, P.plan[lang], M + 14, H - M - 42, tenir(P.plan[lang], A, 30, L - 2 * M - 28), A)
  ecrire(p1, nom, M + 14, H - M - 63, tenir(nom, A, 15, L - 2 * M - 28), A, eau)
  ecrire(p1, P.echelle[lang], M + 14, H - M - 80, 9.5, B, gris)
  if (visuel(choix)) { const t = `${P.metal[lang]}${lang === 'fr' ? '\u00a0' : ''}: ${metaux[choix.direction].nom[lang]}`; ecrire(p1, t, L - M - 14, H - M - 80, 9.5, B, gris, true) }

  // en face de chaque étage, sa ligne du devis
  const X = 306, XF = 482, XM = L - M - 12, petit = Math.min(10.5, Math.max(6.6, h * S * .5)), rang = (y: number, l: typeof services[number], depuis: number, place = h * S) => {
    trait(p1, depuis, y, X - 6, y, .35, gris, [2, 2])
    const nl = place < 26 ? [l.nom[lang]] : couper(l.nom[lang], G, petit, 94); nl.forEach((t, i) => ecrire(p1, t, X, y - petit * .32 + (nl.length > 1 ? petit * .55 : 0) - i * petit * 1.1, tenir(t, G, petit, 94), G))
    const c = l.compris ? R.compris[lang] : l.cuivre[1] ? fourchette(l.cuivre, lang) : '', e = l.eau[1] ? fourchette(l.eau, lang) : '', y0 = y - petit * .3
    if (c) ecrire(p1, c, XF, y0, tenir(c, B, petit * .9, 78), B, cuivre, true); if (e) ecrire(p1, e, XM, y0, tenir(e, B, petit * .9, 66), B, eau, true)
  }
  services.forEach((l, i) => rang(sol + (2.2 + (i + .5) * h) * S, l, cx + 1.5 * S + 3))
  const heb = d.lignes.find(l => l.id === 'hebergement'); if (heb) rang(sol + 1 * S, heb, cx + 2.1 * S, 40)
  const yt = Math.min(sommets + 4, sol + (2.2 + n * h) * S + 16); ecrire(p1, R.colFois[lang], XF, yt, 8.5, B, gris, true); ecrire(p1, R.colMois[lang], XM, yt, 8.5, B, gris, true); trait(p1, X, yt - 5, XM, yt - 5, .5)
  // total, sous la ligne d'eau
  trait(p1, X, sol - 4, XM, sol - 4, 1.4)
  const tf = fourchette(d.cuivre, lang); ecrire(p1, tf, X, sol - 28, tenir(tf, A, 19, XM - X), A, cuivre); ecrire(p1, R.uneFois[lang], X, sol - 40, 8.5, B, gris)
  const te = [d.eau[1] ? `${fourchette(d.eau, lang)} ${T.parMois[lang]}` : '', `${duree(d.semaines, lang)} ${R.travail[lang]}`].filter(Boolean).join(', '); ecrire(p1, te, X, sol - 58, tenir(te, G, 10, XM - X), G, eau)

  // ─── feuille 2 : en toutes lettres
  const p2 = doc.addPage([L, H]); p2.drawRectangle({ x: 0, y: 0, width: L, height: H, color: hex('#fbfdfc') }); cartouche(p2, 2)
  let y = H - M - 40
  ecrire(p2, P.resume[lang], M + 14, y, 24, A); y -= 24
  for (const t of couper(resumer(choix, d, lang), B, 13, L - 2 * M - 28)) { ecrire(p2, t, M + 14, y, 13); y -= 18.5 }
  if (visuel(choix)) ecrire(p2, R.style[lang].replace('{s}', lang === 'fr' ? nomStyle(choix.direction, lang) : directions[choix.direction].nom.en).replace('{m}', metaux[choix.direction].nom[lang]), M + 14, y, 10.5, B, gris)
  y -= 34
  // deux colonnes : ce qu'on achète à gauche ; comment on paie et ce qui reste ouvert à droite
  type Bloc = { titre: string; points: string[]; rang?: boolean }
  const E = Tarifs.ecluses, Pay = Tarifs.payer, deux = lang === 'fr' ? '\u00a0: ' : ': ', pct = (n: number) => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { style: 'percent' }).format(n), idees = suggerer(tour), inclus = new Set(d.lignes.map(l => l.id))
  const aide = (id: string) => (projets[id as TypeProjet] ?? fonctions[id as IdFonction])?.aide[lang] ?? Tarifs.regle.filets.find(f => f.cle === id)!.texte[lang]
  const dehors = (Object.keys(fonctions) as IdFonction[]).filter(f => possible(f, choix.projets) && !inclus.has(f) && !tour.reportes.includes(f) && !('compris' in fonctions[f] && (fonctions[f].compris as readonly TypeProjet[]).some(p => choix.projets.includes(p))))
  const enumerer = (F: IdFonction[]) => liste(F.map((f, i) => i ? mini(fonctions[f].nom[lang]) : fonctions[f].nom[lang]), lang) + '.'
  const gauche: Bloc[] = [{ titre: P.services[lang], points: d.lignes.map(l => l.nom[lang] + deux + aide(l.id)) }, { titre: R.dedans[lang], points: [...R.dedansListe[lang], R.dedansNote[lang]] }]
  if (dehors.length) gauche.push({ titre: E.dehors[lang], points: [enumerer(dehors)] })
  if (tour.reportes.length) gauche.push({ titre: R.plusTard[lang], points: [enumerer(tour.reportes)] })
  const droite: Bloc[] = [{ titre: Pay.titre[lang], points: [`${pct(reglages.acompte)} ${Pay.acompte[lang]}. ${Pay.acompteTexte[lang]}`, `${pct(1 - reglages.acompte)} ${Pay.reste[lang]}. ${Pay.resteTexte[lang]}`, ...(d.eau[1] ? [Tarifs.regle.eauFin[lang]] : [])] }, { titre: R.hypotheses[lang], points: hypotheses(tour, lang) }]
  if (idees.length) droite.push({ titre: R.conseils[lang], points: idees.map(x => x.ligne.nom[lang] + deux + prixLigne(x.ligne, lang)) })
  droite.push({ titre: R.suite[lang], points: R.suiteListe[lang], rang: true })
  /** Pose une colonne et rend le bas atteint ; `encrer` à faux : on mesure seulement. */
  const colonne = (x: number, blocs: Bloc[], c: number, encrer: boolean) => blocs.filter(b => b.points.length).reduce((k, b) => {
    if (encrer) { ecrire(p2, b.titre, x, k, tenir(b.titre, A, 13, 232), A); trait(p2, x, k - 8, x + 232, k - 8, .8) }
    k -= 13 + c
    b.points.forEach((q, i) => { if (encrer) ecrire(p2, b.rang ? `${i + 1}.` : '+', x, k, c, G, cuivre); for (const t of couper(q, B, c, 216)) { if (encrer) ecrire(p2, t, x + 16, k, c); k -= c * 1.35 } k -= c * .3 })
    return k - 16
  }, y)
  // beaucoup de services : le texte rétrécit jusqu'à tenir au-dessus du cartouche
  let c = 9.5; while (c > 6 && Math.min(colonne(0, gauche, c, false), colonne(0, droite, c, false)) < M + 92) c -= .25
  colonne(M + 14, gauche, c, true); colonne(310, droite, c, true)
  return doc.save()
}
