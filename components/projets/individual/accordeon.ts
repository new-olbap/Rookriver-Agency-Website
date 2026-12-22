import { borner, melanger } from '@/lib/mouvement'

/** Une seule commande par lettre, u : 0 est un filet d'encre, 1 une lettre ouverte en grand. Elle grossit d'abord, s'élargit ensuite. */
export const axes = (u: number) => `'wdth' ${(50 + 100 * borner((u - .2) / .8)).toFixed(1)},'wght' ${(100 + 800 * borner(u / .55)).toFixed(0)}`

const PAS = 22, tables = new Map<string, number[]>()
/** Largeur de chaque lettre (en em) à chaque pas de u, relevée une fois sur la vraie police. */
export function mesurer(lettres: string[], hote: HTMLElement) {
  const neuves = [...new Set(lettres)].filter(c => !tables.has(c))
  if (neuves.length) {
    const d = document.createElement('div'); d.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font-size:200px;letter-spacing:0;font-kerning:none'
    d.innerHTML = neuves.map(() => Array.from({ length: PAS + 1 }, (_, i) => `<span style="font-variation-settings:${axes(i / PAS)}"></span>`).join('')).join('')
    const S = [...d.children] as HTMLElement[]; S.forEach((e, i) => { e.textContent = neuves[Math.floor(i / (PAS + 1))] })
    hote.append(d)
    const L = S.map(e => e.getBoundingClientRect().width / 200); d.remove()
    neuves.forEach((c, i) => tables.set(c, L.slice(i * (PAS + 1), (i + 1) * (PAS + 1))))
  }
  return lettres.map(c => tables.get(c)!)
}
/** Blanc que la police laisse à gauche et à droite de l'encre, en em : a + b × (u − .2), relevé dans le fichier de la police.
 *  Sans cette correction, un I grand ouvert flotterait à cent pixels de la marge. */
const BLANC: Record<string, number[]> = { I: [.013, .124, .015, .133], N: [.011, .074, .014, .105], D: [.011, .074, .011, .042], V: [.006, .044, .008, .048], U: [.013, .066, .014, .081], A: [.009, .051, .011, .046], L: [.011, .074, .007, .06] }
export const blanc = (c: string, u: number, droite = false) => { const b = BLANC[c] ?? ('BEFHKMPR'.includes(c) ? BLANC.D : BLANC.V), i = droite ? 2 : 0; return b[i] + (u > .2 ? b[i + 1] : -.02) * (u - .2) }
/** Rogne une table pour que ce soit l'encre, et non la chasse, qui touche le bord. */
export const rogner = (t: number[], c: string, droite = false) => t.map((w, i) => w - blanc(c, i / PAS, droite))

/** À rappeler quand la police finit de charger : les largeurs de secours ne valent rien. */
export const oublier = () => tables.clear()

export const largeur = (t: number[], u: number) => { const x = borner(u) * PAS, i = Math.min(PAS - 1, Math.floor(x)); return melanger(t[i], t[i + 1], x - i) }

/** Trouve l'ouverture commune qui fait tomber la ligne juste : quand une lettre s'ouvre (bosse), les autres se serrent d'autant. */
export function justifier(T: number[][], bosses: number[], cible: number) {
  let a = -1.6, b = 1
  for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (T.reduce((s, t, k) => s + largeur(t, m + bosses[k]), 0) < cible) a = m; else b = m }
  return bosses.map(x => borner(a + x))
}
