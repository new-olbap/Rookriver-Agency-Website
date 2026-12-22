/** Sépare un tracé (commandes absolues M L H V C S Q Z) en droites et en courbes. */
export function demeler(d: string) {
  const droites: string[] = [], courbes: string[] = []
  let x = 0, y = 0, x0 = 0, y0 = 0, suite = false
  for (const [, c, reste] of d.matchAll(/([MLHVCSQZ])([^MLHVCSQZ]*)/g)) {
    const n = (reste.match(/-?(\d+\.?\d*|\.\d+)/g) ?? []).map(Number), pas = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, Z: 0 }[c]!
    for (let i = 0; i < Math.max(1, n.length); i += pas || 1) {
      const a = n.slice(i, i + pas), courbe = c === 'C' || c === 'S' || c === 'Q'
      let nx = x, ny = y
      if (c === 'H') nx = a[0]; else if (c === 'V') ny = a[0]; else if (c === 'Z') [nx, ny] = [x0, y0]; else [nx, ny] = a.slice(-2)
      if (c === 'M' && !i) [x0, y0] = [nx, ny]
      else if (!courbe && (nx !== x || ny !== y)) droites.push(`M${x} ${y}L${nx} ${ny}`)
      // un S prolonge la courbe d'avant : on ne coupe pas entre les deux
      if (courbe) { if (suite) courbes.push(courbes.pop() + c + a.join(' ')); else courbes.push(`M${x} ${y}${c}${a.join(' ')}`) }
      suite = courbe; x = nx; y = ny
    }
  }
  return { droites, courbes }
}

/** Courbe de Bézier d'animation : temps écoulé (0 à 1) vers chemin parcouru (0 à 1). */
export function allure(x1: number, y1: number, x2: number, y2: number) {
  const f = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3
  return (t: number) => {
    let a = 0, b = 1
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(x1, x2, m) < t) a = m; else b = m }
    return f(y1, y2, (a + b) / 2)
  }
}
export const lireAllure = (css: string) => (css.match(/-?(\d+\.?\d*|\.\d+)/g) ?? []).map(Number).slice(0, 4) as [number, number, number, number]

const lumiere = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0)
export const contraste = (a: string, b: string) => { const [x, y] = [lumiere(a), lumiere(b)].sort((p, q) => q - p); return (x + .05) / (y + .05) }
/** Version du logo à prendre : celle dont la tour ressort le mieux. */
export const version = (fond: string) => contraste(fond, '#081714') >= contraste(fond, '#f4f8f6') ? 'sombre' as const : 'clair' as const
