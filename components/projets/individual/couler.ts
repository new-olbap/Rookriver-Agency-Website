import s from './Phrase.module.css'

type Cle = Text | string
/** Début et délai du dépliage d'un mot : de quoi le reprendre où il en est si une autre parenthèse bouge entre-temps. */
type Naissance = [debut: number, delai: number]
type Mot = { cle: Cle; i: number; x: number; y: number; w: number; h: number; t: string; el: HTMLElement; ne?: Naissance }
export type Releve = Map<Cle, Mot[]>
type Course = { calque: HTMLElement; fin: number; vus: Map<Cle, { ou?: () => [number, number]; ne?: Naissance }[]> }
const courses = new WeakMap<HTMLElement, Course>()

const DUREE = 780, DEPLIE = 460, GLISSE = 'cubic-bezier(.215, .61, .355, 1)' // sortie cubique : e(t) = 1 - (1 - t)³, facile à inverser
/** Instant où le texte qui s'écarte a parcouru la part x de son trajet. */
const quand = (x: number) => DUREE * (1 - Math.cbrt(1 - Math.min(1, Math.max(0, x))))
const horloge = () => document.timeline.currentTime as number

/** Place de chaque mot dans la phrase, relevée sans toucher au texte : aucun mot n'est emballé dans une balise.
 *  `vues` : en pleine course, la place où l'œil voit le mot, et non celle où il va. */
export function relever(p: HTMLElement, vues = true): Releve {
  const o = p.getBoundingClientRect(), plage = document.createRange(), R: Releve = new Map(), c = vues ? courses.get(p) : undefined, t = horloge()
  const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
  for (let n = w.nextNode() as Text | null; n; n = w.nextNode() as Text | null) {
    const el = n.parentElement!
    if (el.closest('[data-ferme]')) continue
    const cle = el.dataset.k ?? n, mots: Mot[] = [] // data-k : la parenthèse fermée et la parenthèse ouverte sont le même signe
    for (const m of n.data.matchAll(/[^ -]+-*/g)) {
      plage.setStart(n, m.index); plage.setEnd(n, m.index + m[0].length)
      const b = plage.getClientRects()[0]; if (!b) continue
      const vu = c?.vus.get(cle)?.[mots.length], ou = vu?.ou?.()
      mots.push({ cle, i: mots.length, x: ou ? ou[0] : b.left - o.left, y: ou ? ou[1] : b.top - o.top, w: b.width, h: b.height, t: m[0], el, ne: vu?.ne && t < vu.ne[0] + vu.ne[1] + DEPLIE ? vu.ne : undefined })
    }
    R.set(cle, mots)
  }
  return R
}

/** Mène chaque mot de son ancienne place à la nouvelle en restant dans les lignes, comme si la page était enroulée sur un cylindre.
 *  Un mot qui passe à la ligne sort à droite ; ce qui entre à gauche, une ligne plus bas, est son ombre (text-shadow), décalée d'une largeur de page. */
export function couler(p: HTMLElement, avant: Releve, fin: () => void) {
  const apres = relever(p, false), W = p.clientWidth, pas = parseFloat(getComputedStyle(p).lineHeight), haut = p.getBoundingClientRect().top, t0 = horloge()
  const visible = (y: number) => y + haut > -300 && y + haut < innerHeight + 300
  const abscisse = (m: Mot) => Math.round(m.y / pas) * W + m.x // la phrase vue comme une seule longue ligne
  const calque = document.createElement('div'); calque.className = s.calque; calque.setAttribute('aria-hidden', 'true')
  const course: Course = { calque, fin: 0, vus: new Map() }, vieille = courses.get(p)
  if (vieille) { calque.append(...vieille.calque.querySelectorAll('[data-part]')); vieille.calque.remove(); clearTimeout(vieille.fin) } // ce qui s'effaçait finit de s'effacer
  const vu = (m: Mot) => { const L = course.vus.get(m.cle) ?? []; course.vus.set(m.cle, L); return (L[m.i] ??= {}) }
  const poser = (m: Mot, x: number, y: number, t = m.t) => {
    const e = document.createElement('span'); e.textContent = t; if (m.el.closest(`.${s.fort}`)) e.className = s.fort
    e.style.cssText = `left:${x}px;top:${y}px;line-height:${m.h}px`; calque.append(e); return e
  }
  const deplier = (e: HTMLElement, m: Mot, ne: Naissance) => {
    e.animate({ opacity: [0, 1, 1], fontStretch: ['50%', '100%'] }, { duration: DEPLIE, delay: ne[1], easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }).startTime = ne[0]
    vu(m).ne = ne
  }
  /** Mots qui apparaissent ou disparaissent ensemble : chacun attend que le texte voisin lui fasse la place, ou s'efface avant d'être recouvert. */
  const plier = (G: Mot[], ouvre: boolean) => {
    if (!G.length) return
    const s0 = abscisse(G[0]), z = G[G.length - 1], D = Math.max(1, abscisse(z) + z.w - s0)
    for (const m of G) if (visible(m.y)) {
      const u = (abscisse(m) + (ouvre ? m.w : m.w / 2) - s0) / D, e = poser(m, m.x, m.y)
      if (ouvre) deplier(e, m, [t0, 60 + quand(u) * .85])
      else { e.dataset.part = ''; e.animate({ opacity: [1, 0], fontStretch: ['100%', '50%'] }, { duration: 170, delay: Math.max(0, quand(1 - u) - 190), easing: 'ease-in', fill: 'both' }) }
    }
  }
  let neufs: Mot[] = [], partis: Mot[] = [], lignes = 0 // de combien de lignes descend la région en cours

  for (const [cle, mots] of apres) {
    const V = avant.get(cle)
    if (!V) { neufs.push(...mots); continue }
    plier(neufs, true); neufs = []
    for (let i = 0; i < mots.length;) {
      const a = mots[i], v = V[i], dx = a.x - v.x, dy = a.y - v.y, tours = dy / pas + dx / W
      if (Math.abs(tours - lignes) > .7) lignes = Math.floor(tours + .4) // des voisins gardent le même trajet : ils ne se croisent jamais
      const tour = Math.round(dy / pas - lignes)
      let j = i + 1 // les mots qui font le même trajet voyagent ensemble
      while (!v.ne && j < mots.length && !V[j].ne && Math.abs(mots[j].x - V[j].x - dx) < .6 && Math.abs(mots[j].y - V[j].y - dy) < .6 && Math.abs(mots[j].y - a.y) < 2) j++
      if (visible(a.y) || visible(v.y)) {
        const X = a.x + tour * W, Y = a.y - tour * pas, DX = X - v.x, DY = Y - v.y
        const e = poser(a, X, Y, mots.slice(i, j).map((m, k) => (k && m.x - mots[i + k - 1].x - mots[i + k - 1].w > 1 ? ' ' : '') + m.t).join(''))
        if (tour) e.style.textShadow = `${-tour * W}px ${tour * pas}px 0 currentColor`
        if (v.ne) deplier(e, a, v.ne)
        if (Math.abs(DX) + Math.abs(DY) > .5) {
          const an = e.animate({ transform: [`translate(${-DX}px,${-DY}px)`, 'none'] }, { duration: DUREE, easing: GLISSE, fill: 'both' })
          for (const m of mots.slice(i, j)) vu(m).ou = () => { const q = 1 - (an.effect!.getComputedTiming().progress ?? 1), x = X + m.x - a.x - DX * q, y = Y - DY * q; return x + m.w / 2 > W ? [x - W, y + pas] : x + m.w / 2 < 0 ? [x + W, y - pas] : [x, y] }
        }
      }
      i = j
    }
  }
  plier(neufs, true)
  for (const [cle, mots] of avant) if (apres.has(cle)) { plier(partis, false); partis = [] } else partis.push(...mots)
  plier(partis, false)

  p.parentElement!.append(calque); p.dataset.coule = ''; courses.set(p, course)
  course.fin = window.setTimeout(() => { calque.remove(); courses.delete(p); delete p.dataset.coule; fin() }, DUREE + 420)
}
