// Règles de MajStock reprises de l'outil réel (quantite, nature, alerte, comparer), sans la lecture d'Excel ni de CSV.
// Données : le jeu de démonstration de l'outil, fournisseur imaginaire « Maison Nordique ».

export type Ligne = { ref: string; nom: string; coloris: string; qte: string }
export type Article = { handle: string; titre: string; option: string; valeur: string; sku: string; stock: string }

const L = (ref: string, nom: string, coloris: string, qte: string): Ligne => ({ ref, nom, coloris, qte })
export const fournisseur: Ligne[] = [
  L('MN-8206-BL', 'Tasse Ewan grès', 'Bleu', '14'), L('MN-8206-RO', 'Tasse Ewan grès', 'Rose', '0'), L('MN-8206-VE', 'Tasse Ewan grès', 'Vert', '12'),
  L('MN-5510', 'Vase lin', '', '4'), L('MN-3301-S', 'Bougie cèdre ambre S', '', '18'), L('MN-3301-L', 'Bougie cèdre ambre L', '', '11'),
  L('MN-7720-EC', 'Plaid laine', 'Écru', '35'), L('MN-7720-GR', 'Plaid laine', 'Gris', '5'), L('MN-6402-TE', 'Coussin velours', 'Terracotta', 'sur commande'),
  L('MN-6402-SA', 'Coussin velours', 'Sauge', '7'), L('MN-9001', 'Panier jonc de mer', '', '12'), L('MN-1102', 'Encens boîte', '', '1 200'),
  L('00318', 'Nappe lin lavé', '', '6,0'), L('mn-8210 ', 'Bol grès', '', '3'), L('MN-6402-SA', 'Coussin velours', 'Sauge', '9'),
  L('MN-1200', 'Plateau rotin', '', '40'), L('MN-1201', 'Corbeille rotin', '', '25'), L('MN-4450', 'Lampe céramique', '', '8'),
  L('MN-4451', 'Abat-jour lin', '', '15'), L('MN-8211', 'Assiette grès', '', '60'), L('MN-8212', 'Saladier grès', '', '9'),
]
const A = (handle: string, titre: string, valeur: string, sku: string, stock: string, option = valeur ? 'Couleur' : 'Title'): Article => ({ handle, titre, option, valeur: valeur || 'Default Title', sku, stock })
export const boutique: Article[] = [
  A('tasse-ewan', 'Tasse Ewan en grès', 'Bleu', 'MN-8206-BL', '14'), A('tasse-ewan', 'Tasse Ewan en grès', 'Rose', 'MN-8206-RO', '6'), A('tasse-ewan', 'Tasse Ewan en grès', 'Vert', 'MN-8206-VE', '0'),
  A('vase-lin', 'Vase effet lin', '', 'MN-5510', '9'), A('bougie-cedre', 'Bougie cèdre & ambre', 'S', 'MN-3301-S', '20', 'Taille'), A('bougie-cedre', 'Bougie cèdre & ambre', 'L', 'MN-3301-L', '11', 'Taille'),
  A('plaid-laine', 'Plaid en laine', 'Écru', 'MN-7720-EC', '3'), A('plaid-laine', 'Plaid en laine', 'Gris', 'MN-7720-GR', '5'), A('coussin-velours', 'Coussin velours', 'Terracotta', 'MN-6402-TE', '8'),
  A('coussin-velours', 'Coussin velours', 'Sauge', 'MN-6402-SA', '4'), A('panier-jonc', 'Panier en jonc de mer', '', 'MN-9001', '120'), A('encens', 'Bâtonnets d’encens (boîte)', '', 'MN-1102', '900'),
  A('miroir-rond', 'Miroir rond laiton', '', 'MN-2207', '5'), A('nappe-lin', 'Nappe en lin lavé', '', '00318', '7'), A('bol-gres', 'Bol en grès émaillé', '', 'MN-8210', '10'),
  A('carnet-artisan', 'Carnet relié main', '', 'CAR-01', '12'), A('savon-olive', 'Savon à l’huile d’olive', '', 'SAV-02', '30'), A('affiche-bordeaux', 'Affiche Bordeaux 30x40', '', 'AFF-03', '6'),
]

/** Référence affichée : Shopify écrit « '00451 » pour qu'Excel garde les zéros. */
export const propre = (s: string) => s.trim().replace(/^'/, '')
/** Référence comparée : « mn-8210 » = « MN-8210 » = « MN -8210 ». */
export const cle = (s: string) => propre(s).replace(/\s+/g, '').toUpperCase()

/** « 4 », « 4,0 », « 1 200 » donnent un entier ; texte, décimale ou négatif donnent null. */
export function quantite(texte: string): number | null {
  const m = texte.replace(/\s/g, '').replaceAll(',', '.').match(/^(\d+)(\.0*)?$/)
  return m ? parseInt(m[1], 10) : null
}
export type Nature = 'rupture' | 'retour' | ''
export function nature(actuel: string, nouveau: number): Nature {
  if (nouveau === 0) return 'rupture'
  return actuel === 'Not stocked' || parseInt(actuel, 10) <= 0 ? 'retour' : ''
}
export type Alerte = 'baisse' | 'hausse' | ''
/** Stock divisé ou multiplié par au moins 5, avec au moins 10 unités d'écart. */
export function alerte(actuel: string, nouveau: number): Alerte {
  if (!/^-?\d+$/.test(actuel)) return ''
  const a = parseInt(actuel, 10)
  if (a <= 0 || Math.abs(a - nouveau) < 10) return '' // repartir de zéro est un retour en stock, pas une anomalie
  return nouveau * 5 <= a ? 'baisse' : nouveau >= a * 5 ? 'hausse' : ''
}

export type Raison = { genre: 'vide'; ligne: number } | { genre: 'double'; lignes: number[] } | { genre: 'illisible'; texte: string }
export type Changement = { sku: string; produit: string; actuel: string; nouveau: number; nature: Nature; alerte: Alerte; article: number }
export type Exclu = { reference: string; raison: Raison }
/** Ce qui arrive à une ligne du fichier fournisseur. */
export type Sort = { route: 'boutique'; c: Changement } | { route: 'inchange'; stock: string } | { route: 'cote'; raison: Raison } | { route: 'inconnu' }
export type Resultat = { changements: Changement[]; exclus: Exclu[]; absents: string[]; inconnus: string[]; inchanges: number; sorts: Sort[] }

export function comparer(lignes: Ligne[], shop: Article[] = boutique): Resultat {
  const r: Resultat = { changements: [], exclus: [], absents: [], inconnus: [], inchanges: 0, sorts: [] }
  const refs = lignes.map(l => cle(l.ref)), index = new Map(shop.map((a, i) => [cle(a.sku), i]))
  const parArticle = new Map<number, Changement>(), vus = new Set<number>()
  lignes.forEach((l, i) => {
    const ref = refs[i], q = quantite(l.qte), ligne = i + 2 // l'en-tête compte pour une ligne, comme dans un tableur
    const memes = refs.flatMap((x, j) => x === ref ? [j + 2] : [])
    const raison: Raison | null = !ref ? { genre: 'vide', ligne } : memes.length > 1 ? { genre: 'double', lignes: memes } : q === null ? { genre: 'illisible', texte: l.qte.trim() } : null
    const k = index.get(ref)
    if (k !== undefined) vus.add(k)
    if (raison) {
      if (raison.genre !== 'double' || ligne === memes[0]) r.exclus.push({ reference: raison.genre === 'vide' ? `(ligne ${ligne})` : propre(l.ref), raison }) // un seul message par référence en double
      r.sorts.push({ route: 'cote', raison })
    } else if (k === undefined) { r.inconnus.push(propre(l.ref)); r.sorts.push({ route: 'inconnu' }) }
    else {
      const a = shop[k]
      if (a.stock === String(q)) { r.inchanges++; r.sorts.push({ route: 'inchange', stock: a.stock }) }
      else {
        const c: Changement = { sku: a.sku, produit: a.titre, actuel: a.stock, nouveau: q!, nature: nature(a.stock, q!), alerte: alerte(a.stock, q!), article: k }
        parArticle.set(k, c); r.sorts.push({ route: 'boutique', c })
      }
    }
  })
  shop.forEach((a, k) => { // l'ordre des fichiers produits suit l'export de la boutique
    const c = parArticle.get(k)
    if (c) r.changements.push(c)
    else if (!vus.has(k)) r.absents.push(a.sku) // jamais mis à zéro : seulement signalé
  })
  return r
}

export const COLONNES = ['Handle', 'Title', 'Option1 Name', 'Option1 Value', 'Option2 Name', 'Option2 Value', 'Option3 Name', 'Option3 Value', 'SKU', 'HS Code', 'COO', 'Location', 'Bin name', 'Incoming (not editable)', 'Unavailable (not editable)', 'Committed (not editable)', 'Available (not editable)', 'On hand (current)', 'On hand (new)', 'Variant Packed Length', 'Variant Packed Width', 'Variant Packed Height', 'Variant Packed Dimension Unit']
/** Mêmes colonnes que l'export, seulement les changements gardés, « On hand (new) » rempli. */
export function csv(r: Resultat, refuses: ReadonlySet<string> = new Set()) {
  const champ = (v: string) => /[",\n\r]|^\s|\s$/.test(v) ? `"${v.replaceAll('"', '""')}"` : v
  const rangs = r.changements.filter(c => !refuses.has(c.sku)).map(c => {
    const a = boutique[c.article]
    return [a.handle, a.titre, a.option, a.valeur, '', '', '', '', a.sku, '', '', 'Boutique', '', '0', '0', '0', a.stock, a.stock, String(c.nouveau), '', '', '', '']
  })
  return [COLONNES, ...rangs].map(l => l.map(champ).join(',') + '\n').join('')
}

// --- Code 128, jeu B : largeurs des barres et des blancs, puis somme de contrôle modulo 103 ---
const MOTIFS = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ')
export function code128(texte: string) {
  const v = [...texte.normalize('NFD')].map(c => c.charCodeAt(0) - 32).filter(n => n >= 0 && n < 95) // hors de l'ASCII, rien à imprimer
  const s = [104, ...v]; s.push(s.reduce((a, n, i) => a + n * (i || 1), 0) % 103, 106)
  let x = 0, d = ''
  for (const n of s) [...MOTIFS[n]].forEach((l, i) => { if (i % 2 === 0) d += `M${x} 0h${l}v1h-${l}z`; x += +l })
  return { d, l: x }
}
