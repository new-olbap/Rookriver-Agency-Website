/** Une seule courbe qui passe par tous les points, verticale à chaque passage : elle tombe droit dans l'ouverture, puis serpente. `pli` : plus il est grand, plus elle traverse vite. */
export function cours(P: [x: number, y: number][], pli = .52) {
  return P.reduce((d, [x, y], i) => {
    if (!i) return `M${x} ${y}`
    const [a, b] = P[i - 1], m = (y - b) * pli
    return `${d}C${a} ${b + m} ${x} ${y - m} ${x} ${y}`
  }, '')
}
/** Quelle phrase répondre selon la place de la berge, de 0 (du solide) à 1 (du courant). */
export const manque = (v: number) => v < 1 / 3 ? 0 : v <= 2 / 3 ? 1 : 2
