// Fabrique le jeu de données d'exemple d'ORBIT : une boutique de vélos fictive, 70 semaines, 12 indicateurs.
// Une cause différente est cachée dans chaque mois ; l'outil ne la connaît pas, il doit la retrouver par le calcul.
// node assets-src/projets/orbit/donnees.mjs > components/projets/orbit/donnees.json
const MARGE = 9, SEM = 52, N = SEM + 2 * MARGE // neuf semaines avant et après l'année, pour que les fenêtres de calcul soient toujours pleines
const MOIS = [[0, 5], [5, 4], [9, 4], [13, 4], [17, 5], [22, 4], [26, 5], [31, 4], [35, 4], [39, 5], [44, 4], [48, 4]]
const CAUSES = ['publicite', 'remise', 'livraison', 'livraison', 'temperature', 'ruptures', 'ruptures', 'visites', 'publicite', 'chargement', 'remise', 'panier']

function hasard(graine) { let a = graine; const u = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }; return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(6.28318 * u()) }
/** valeur par paliers : { semaine: valeur }, interpolée entre les semaines données */
const suite = P => w => { const k = Object.keys(P).map(Number).sort((a, b) => a - b); if (w <= k[0]) return P[k[0]]; for (let i = 1; i < k.length; i++) if (w <= k[i]) return P[k[i - 1]] + (P[k[i]] - P[k[i - 1]]) * (w - k[i - 1]) / (k[i] - k[i - 1]); return P[k.at(-1)] }

function fabriquer(graine) {
  const h = hasard(graine), W = Array.from({ length: N }, (_, i) => i - MARGE), bruit = s => W.map(() => h() * s)
  const lisse = s => { let v = 0; return W.map(() => (v = v * .55 + h() * s)) }
  const bt = lisse(1.1), fro = suite({ '-9': 0, 12: 0, 13: -1.5, 15: 0, 19: 2.2, 21: 2.6, 23: -2.4, 24: -3, 26: 0, 60: 0 }), temperature = W.map((w, i) => 12.2 - 8 * Math.cos((w - 1.5) / 52 * 6.28318) + fro(w) + bt[i])
  const pub = suite({ '-9': 3300, '-4': 3500, '-1': 3300, 0: 2300, 1: 1300, 3: 1050, 4: 1500, 6: 1900, 9: 1900, 10: 2350, 12: 2700, 14: 2500, 16: 2050, 22: 2000, 32: 1950, 34: 2150, 35: 2900, 37: 3400, 39: 3000, 41: 2700, 44: 2600, 55: 2500, 56: 1300, 60: 1500 })
  const rem = suite({ '-9': 4, '-5': 5, '-4': 14, '-3': 5, 1: 5, 3: 6, 5: 13, 6: 17, 7: 16, 8: 9, 9: 4, 24: 4, 27: 7, 29: 5, 31: 4, 44: 4, 45: 9, 46: 19, 47: 27, 48: 11, 49: 5, 52: 5, 55: 8, 60: 12 })
  const liv = suite({ '-9': 2.2, 8: 2.1, 9: 3.6, 10: 5.9, 11: 6.7, 12: 5.8, 13: 3.7, 14: 2.5, 15: 2.1, 46: 2.2, 50: 2.7, 52: 2.2 })
  const rup = suite({ '-9': 9, 21: 8, 22: 15, 23: 25, 24: 35, 25: 38, 26: 29, 27: 18, 28: 11, 29: 8, 60: 9 })
  const cha = suite({ '-9': 1.8, 38: 1.8, 39: 3.3, 40: 4.8, 41: 5.0, 42: 3.7, 43: 2.1, 44: 1.8 })
  const vac = suite({ '-9': 1, '-1': 1.04, 0: .97, 2: 1, 30: 1, 31: .9, 32: .73, 33: .66, 34: .74, 35: .93, 36: 1, 60: 1 })
  const cadeau = suite({ '-9': 1, '-5': 1.06, '-1': 1.2, 0: 1.03, 2: 1, 48: 1, 49: 1.12, 50: 1.36, 51: 1.42, 52: 1.12, 53: 1 })
  const [b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11] = [130, .8, .13, 2.2, .07, .02, .018, .017, 5, 2.4, .035].map(bruit)
  const publicite = W.map((w, i) => pub(w) + b1[i]), remise = W.map((w, i) => Math.max(0, rem(w) + b2[i])), livraison = W.map((w, i) => liv(w) + b3[i]), ruptures = W.map((w, i) => Math.max(1, rup(w) + b4[i])), chargement = W.map((w, i) => cha(w) + b5[i])
  const visites = W.map((w, i) => 15800 * vac(w) * (1 + .017 * (temperature[i] - 12)) * (1 + .14 * (publicite[i] - 2000) / 1000) * (1 + b6[i]))
  const panier = W.map((w, i) => 76 * cadeau(w) * (1 - .004 * (remise[i] - 4)) * (1 + b8[i]))
  const achat = W.map((w, i) => .0305 * (1 - .085 * (livraison[i] - 2.1)) * (1 - .0105 * (ruptures[i] - 8)) * (1 - .095 * (chargement[i] - 1.8)) * (1 + .019 * (remise[i] - 4)) * (1 + .010 * (temperature[i] - 12)) * (1 + b7[i]))
  const commandes = W.map((_, i) => visites[i] * achat[i]), avant = (T, i, k) => T[Math.max(0, i - k)], moitie = (T, i) => (T[i] + avant(T, i, 1)) / 2
  const S = {
    ventes: W.map((_, i) => commandes[i] * panier[i]),
    livraison, support: W.map((_, i) => 34 + .06 * commandes[i] + 27 * (moitie(livraison, i) - 2.1) + 13 * (chargement[i] - 1.8) + b9[i]),
    retours: W.map((_, i) => 4 + .048 * avant(commandes, i, 2) + 5.5 * (avant(livraison, i, 1) - 2.1) + b10[i]),
    visites, panier, publicite, ruptures, remise, temperature,
    note: W.map((_, i) => 4.62 - .17 * (moitie(livraison, i) - 2.1) - .10 * (chargement[i] - 1.8) - .007 * (ruptures[i] - 8) + b11[i]),
    chargement,
  }
  const pas = { ventes: 10, livraison: .1, support: 1, retours: 1, visites: 10, panier: .1, publicite: 10, ruptures: 1, remise: .1, temperature: .1, note: .01, chargement: .1 }
  for (const k in S) S[k] = S[k].map(v => +(Math.round(v / pas[k]) * pas[k]).toFixed(2))
  return S
}
function pearson(x, y) { const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { const p = x[i] - mx, q = y[i] - my; a += p * q; b += p * p; c += q * q } return b && c ? a / Math.sqrt(b * c) : 0 }
const fenetre = m => MARGE + MOIS[m][0] + (MOIS[m][1] >> 1) - 4
function classement(S, m) { const f = fenetre(m), v = S.ventes.slice(f, f + 9); return Object.keys(S).filter(k => k !== 'ventes').map(k => [k, pearson(v, S[k].slice(f, f + 9))]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])) }
const moyenne = (T, m) => { const [d, n] = m < 0 ? [-4, 4] : MOIS[m]; return T.slice(MARGE + d, MARGE + d + n).reduce((a, b) => a + b) / n }

// on garde le tirage où les causes cachées sont les plus lisibles
let mieux = null
for (let g = 1; g <= 4000; g++) {
  const S = fabriquer(g); let note = 0, ok = 0
  for (let m = 0; m < 12; m++) { const C = classement(S, m), i = C.findIndex(c => c[0] === CAUSES[m]), r = Math.abs(C[i][1]); note += (i === 0 ? 1 : i === 1 ? .35 : 0) * (m === 2 ? 4 : 1) + r * .3; ok += i === 0; if (m === 2) note += 2 * (Math.abs(C[0][1]) - Math.abs(C[1][1])) }
  if (!mieux || note > mieux.note) mieux = { g, S, note, ok }
}
if (process.argv.includes('--voir')) {
  console.log('graine', mieux.g, 'trouvées', mieux.ok)
  const M = ['jan', 'fév', 'mar', 'avr', 'mai', 'jun', 'jul', 'aoû', 'sep', 'oct', 'nov', 'déc']
  M.forEach((n, m) => { const a = moyenne(mieux.S.ventes, m - 1), b = moyenne(mieux.S.ventes, m); console.log(n, Math.round(b), ((b / a - 1) * 100).toFixed(1) + '%', '|', CAUSES[m], '|', classement(mieux.S, m).map(([k, r]) => k.slice(0, 5) + ' ' + r.toFixed(2)).join('  ')) })
} else console.log(`{
  "note": "Données d'exemple, boutique fictive. Fichier produit par assets-src/projets/orbit/donnees.mjs, tirage ${mieux.g}. Une valeur par semaine, la première le lundi 28 octobre 2024.",
  "marge": ${MARGE},
  "mois": ${JSON.stringify(MOIS)},
  "causes": ${JSON.stringify(CAUSES)},
  "series": {
${Object.entries(mieux.S).map(([k, T]) => `    "${k}": [${T.join(', ')}]`).join(',\n')}
  }
}`)
