import { borner } from '@/lib/mouvement'

/** Dessine les traits d'encre. Chacun part sous un mot, suit la ligne du papier jusqu'à la marge, descend, et revient sous l'autre mot :
 *  il ne traverse jamais le texte. `ech` : échelle d'affichage de la feuille. */
export function tracer(p: HTMLElement, svg: SVGGElement, o: { recruteur: boolean; marge: number; ech?: number }) {
  const ech = o.ech ?? 1, base = p.getBoundingClientRect(), pas = parseFloat(getComputedStyle(p).lineHeight), sous = pas * .13
  const relever = (el: Element, dernier = false) => {
    const R = el.getClientRects(), r = R[dernier ? R.length - 1 : 0]
    return { g: (r.left - base.left) / ech, d: (r.right - base.left) / ech, l: Math.round((r.top + r.height / 2 - base.top) / ech / pas + .5) }
  }
  const voir = (el: Element) => !el.closest('[data-ferme]'), occupe = new Map<number, number>()
  const regle = (l: number) => { const n = occupe.get(l) ?? 0; occupe.set(l, n + 1); return l * pas - sous + n * 3.5 } // deux traits sur la même ligne se rangent côte à côte
  const deja = new Map([...svg.children].map(c => [c.getAttribute('data-lien'), c.getAttribute('data-d')]))
  let html = '', n = 0
  const groupe = (id: string, fin: string, gras: string, plus = '') => { html += `<g data-lien="${id}" data-d="${fin + gras}"${deja.get(id) === fin + gras ? '' : ` data-neuf="" style="--n:${n++}"`}><path pathLength="1" d="${fin}"/><path pathLength="1" data-gras="" d="${gras}"/>${plus}</g>` }

  if (o.recruteur) {
    let bas = 0
    for (const el of p.querySelectorAll<HTMLElement>('[data-repere]')) if (voir(el)) {
      const r = relever(el), l = Math.max(bas + 1, r.l), y = regle(r.l), yl = l * pas - sous; bas = l
      const x = -o.marge * .18, coude = l === r.l ? `M${x} ${y}` : `M${x} ${yl}H${x + 10}Q${x + 18} ${yl} ${x + 18} ${yl - 8}V${y + 8}Q${x + 18} ${y} ${x + 26} ${y}`
      groupe('r' + el.dataset.repere, `${coude}H${r.g.toFixed(1)}`, `M${r.g.toFixed(1)} ${y}H${r.d.toFixed(1)}`, `<text x="${x - 10}" y="${yl - pas * .16}" text-anchor="end">${el.dataset.repere}</text>`)
    }
  } else {
    const paires = [...p.querySelectorAll<HTMLElement>('[data-lien$=".a"]')].flatMap(a => {
      const id = a.dataset.lien!.slice(0, -2), b = p.querySelector<HTMLElement>(`[data-lien="${id}.b"]`)
      if (!b || !voir(a) || !voir(b)) return [] // sur la feuille A4, une parenthèse fermée n'existe pas
      const [h, k] = [relever(a), relever(b)].sort((u, v) => u.l - v.l); return [{ id, h, k }]
    }).sort((u, v) => (u.k.l - u.h.l) - (v.k.l - v.h.l)) // les liens courts restent près du texte, les longs prennent le large
    const voies: [number, number][][] = [], larg = Math.min(16, o.marge / 7)
    for (const { id, h, k } of paires) {
      let v = 0; while (voies[v]?.some(([a, b]) => a <= k.l && b >= h.l)) v++
      (voies[v] ??= []).push([h.l, k.l])
      const x = -(o.marge * .16 + v * larg), y1 = regle(h.l), y2 = regle(k.l), r = borner((y2 - y1) / 2, 2, 12)
      groupe(id, `M${h.g.toFixed(1)} ${y1}H${x + r}Q${x} ${y1} ${x} ${y1 + r}V${y2 - r}Q${x} ${y2} ${x + r} ${y2}H${k.g.toFixed(1)}`, `M${h.g.toFixed(1)} ${y1}H${h.d.toFixed(1)}M${k.g.toFixed(1)} ${y2}H${k.d.toFixed(1)}`)
    }
  }
  svg.innerHTML = html
}
