'use client'
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { suivre, useImage, useReduit, pointeur } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import type { PropsExperience } from '../types'
import { bord, calculer, champ, COTE, nommer, repondre, type Doigt, type Forme, type Modes } from './modes'
import { creerMoteur, viser, type Cadre, type Grain, type Moteur, type Vue } from './moteur'
import { dessinerPlat } from './plat'
import { creerVoix, type Voix } from './voix'
import s from './Scene.module.css'

/** grains, lectures du flou de mise au point, marches des ombres, définition au plus, millions de points au plus */
const BUDGET = { performance: [60000, 8, 5, 1, 1.3], equilibre: [130000, 14, 8, 2, 1.8], cinema: [250000, 26, 12, 2, 4.2] } as const
/** les tiges que l'on pose par les réglages, faute de doigt */
const TIGES: [number, number][] = [[.42, -.36], [-.5, .28], [.22, .66]]
/** deux octaves moins une quinte, de la3 à mi5 */
const TOUCHES = Array.from({ length: 20 }, (_, i) => { const hz = Math.round(440 * 2 ** (i / 12)), noire = [1, 4, 6, 9, 11].includes(i % 12); return { hz, noire } })
let blanche = 0
const CLAVIER = TOUCHES.map(t => ({ ...t, place: t.noire ? blanche : blanche++ })), BLANCHES = blanche

const NOMS = {
  carree: ['carrée', 'square'], ronde: ['ronde', 'round'], tour: ['octogonale', 'octagonal'],
  sable: ['du sable', 'sand'], sel: ['du sel', 'salt'], cuivre: ['de la limaille de cuivre', 'copper filings'],
} as const
type Tenu = Doigt & { id: number; but: number }

export default function Scene({ valeurs, lang, actif, ref }: PropsExperience) {
  const cadre = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), moteur = useRef<Moteur | null>(null), voix = useRef<Voix | null>(null)
  const palier = usePrefs(p => p.palier), webgl = usePrefs(p => p.webgl), son = usePrefs(p => p.son), regler = usePrefs(p => p.regler), reduit = useReduit()
  const [panne, setPanne] = useState(false), [essai, setEssai] = useState(0), [pret, setPret] = useState(0), [lu, setLu] = useState({ hz: 0, eclat: 1 })
  const note = Number(valeurs.note), force = Number(valeurs.force), forme = valeurs.plaque as Forme, grain = valeurs.grain as Grain, nb = Number(valeurs.doigts), ecoute = valeurs.ecoute === 'note'
  const plat = !webgl || panne
  // tout ce qui bouge vit ici, hors de React ; la note part du grave et monte à l'arrivée
  const e = useRef({ hz: 92, vite: 2, tenus: [] as Tenu[], modes: new Map<Forme, Modes>(), onde: new Float32Array(2 * COTE * COTE), calcul: null as null | { f: Forme; g: Generator<void, Modes> }, cle: '', eclat: 0, souffle: false, cadre: null as Cadre | null, tour: .2, plongee: .84, ech: 1, lent: 0, duree: 0, dit: 0, fond: [0, 0, 0] })

  const placer = useCallback((dt: number) => {
    const m = e.current, c = cadre.current!, at = c.closest('section'), b = c.getBoundingClientRect(), L = b.width, H = b.height, large = L > 860
    const haut = (q: string) => { const r = at?.querySelector(q)?.getBoundingClientRect(); return r?.height ? r.top - b.top : H }
    const pris = at?.hasAttribute('data-joue'), plein = at?.hasAttribute('data-plein'), panneau = large && !at?.querySelector('[data-ferme]') ? 372 : 0
    // la plaque prend la place que laissent la navigation, le titre, le clavier et le panneau
    const v: Cadre = large
      ? { gauche: plein ? 40 : 150, droite: L - Math.max(panneau, plein ? 40 : 110), haut: plein ? 60 : 96, bas: plein ? H - 150 : (pris ? haut('header p') - 128 : haut('header h1') + 34) }
      : { gauche: 14, droite: L - 14, haut: plein || pris ? 78 : (at?.querySelector('header h1')?.getBoundingClientRect().height ?? 200) + 4, bas: H - 84 }
    if (large) c.style.setProperty('--b', plein ? '1.6rem' : `${Math.round(H - haut('header p') + 14)}px`)
    if (v.bas - v.haut < 160) v.bas = v.haut + 160
    if (!m.cadre || !dt) m.cadre = v; else for (const k of ['gauche', 'droite', 'haut', 'bas'] as const) m.cadre[k] = suivre(m.cadre[k], v[k], 3.2, dt)
    const [nx, ny] = large && !reduit ? [pointeur.nx, pointeur.ny] : [0, 0]
    m.tour = suivre(m.tour, .2 + nx * .05, 2.5, dt); m.plongee = suivre(m.plongee, (large ? .84 : .98) + ny * .03, 2.5, dt)
    return { L, H }
  }, [reduit])
  const vue = (): Vue => {
    const m = e.current, c = cadre.current!, t = performance.now() / 1000
    return { forme, grain, doigts: m.tenus, cadre: m.cadre!, L: c.clientWidth, H: c.clientHeight, tour: m.tour, plongee: m.plongee, onde: reduit ? 0 : .02 * force * Math.min(1, m.eclat) * Math.sin(t * 9), fond: m.fond }
  }
  const taille = (): [number, number] => {
    const c = cadre.current!, [, , , max, points] = BUDGET[palier], d = Math.max(.5, Math.min(devicePixelRatio, max, Math.sqrt(points * 1e6 / (c.clientWidth * c.clientHeight))) * e.current.ech)
    return [Math.round(c.clientWidth * d), Math.round(c.clientHeight * d)]
  }

  /** avance le calcul des modes d'un morceau, puis la note et les doigts ; rend faux tant que la plaque n'est pas connue */
  const accorder = (dt: number) => {
    const m = e.current
    if (!m.modes.has(forme)) {
      if (m.calcul?.f !== forme) m.calcul = { f: forme, g: calculer(forme) }
      const r = m.calcul.g.next(); if (r.done) { m.modes.set(forme, r.value); m.calcul = null } else return false
    }
    m.hz = dt ? Math.exp(suivre(Math.log(m.hz), Math.log(note), m.vite, dt)) : note
    if (Math.abs(m.hz - note) < .4) { m.hz = note; m.vite = 9 } else if (m.hz > note * .93 && m.vite < 9) m.vite = suivre(m.vite, 5, 2, dt)
    for (const d of m.tenus) d.s = dt ? Math.min(1, Math.max(0, d.s + Math.sign(d.but - d.s) * Math.min(Math.abs(d.but - d.s), dt * 5))) : d.but
    m.tenus = m.tenus.filter(d => d.but || d.s > .01)
    const cle = [forme, m.hz.toFixed(2), ...m.tenus.map(d => `${d.x.toFixed(3)},${d.y.toFixed(3)},${d.s.toFixed(2)}`)].join('|')
    if (cle !== m.cle) {
      const mo = m.modes.get(forme)!, r = repondre(mo, forme, m.hz, m.tenus); m.cle = cle; m.eclat = r.eclat; champ(mo, r, m.onde); moteur.current?.onde(m.onde)
      voix.current?.jouer(m.hz, force * (.35 + .65 * Math.min(1, r.eclat)))
      const t = performance.now(); if (t - m.dit > 90 || m.hz === note) { m.dit = t; setLu({ hz: Math.round(m.hz), eclat: r.eclat }) }
    }
    return true
  }
  // entre deux résonances la plaque répond peu : le sable saute moins haut et la figure reste floue
  const pousse = () => (.3 + 1.25 * force) * (.42 + .58 * Math.min(1, e.current.eclat / 1.1))

  useEffect(() => {
    if (plat) return
    const c = toile.current!, css = getComputedStyle(cadre.current!).getPropertyValue('--fond').trim()
    e.current.fond = [1, 3, 5].map(i => parseInt(css.slice(i, i + 2), 16) / 255); e.current.cle = ''; e.current.ech = 1
    const [grains, lectures, marches] = BUDGET[palier]
    try { moteur.current = creerMoteur(c, { grains: reduit ? Math.min(grains, 130000) : grains, lectures, marches }) } catch (x) { console.warn(x) }
    if (!moteur.current) { setPanne(true); return }
    moteur.current.entasser(); setPret(n => n + 1)
    const perdu = (x: Event) => x.preventDefault(), rendu = () => setEssai(n => n + 1)
    c.addEventListener('webglcontextlost', perdu); c.addEventListener('webglcontextrestored', rendu)
    return () => { c.removeEventListener('webglcontextlost', perdu); c.removeEventListener('webglcontextrestored', rendu); moteur.current?.detruire(); moteur.current = null }
  }, [plat, essai, palier, reduit])

  // les tiges des réglages rejoignent les doigts du visiteur
  useEffect(() => {
    const m = e.current; m.tenus.forEach(d => { if (d.id < 0 && -d.id > nb) d.but = 0 })
    TIGES.slice(0, nb).forEach(([x, y], i) => { const d = m.tenus.find(d => d.id === -1 - i); if (d) d.but = 1; else m.tenus.push({ id: -1 - i, x, y, s: 0, but: 1 }) })
  }, [nb])

  useImage(cadre, (_, dt) => {
    const m = e.current, mo = moteur.current; if (!mo || !cadre.current!.clientWidth) return
    placer(dt)
    if (accorder(dt)) { mo.pas(Math.min(dt, .034), forme, pousse(), m.souffle); m.souffle = false }
    mo.dessiner(vue(), ...taille())
    // plus de 24 ms par image pendant deux secondes : moins de points, jamais moins de la moitié
    m.duree += dt; m.lent += (dt - m.lent) * .05
    if (m.duree > 2) { if (m.lent > .024 && m.ech > .5) m.ech = Math.max(.5, m.ech * .8); m.duree = 0 }
  }, actif && !reduit && !plat)

  // mouvement réduit, ou pas de carte graphique : une image fixe, recalculée quand un réglage ou la taille change
  const figer = () => {
    const mo = moteur.current, m = e.current, c = cadre.current; if (!c?.clientWidth) return
    placer(0); while (!accorder(0));
    if (plat) return dessinerPlat(toile.current!, m.onde, forme, grain, force, m.tenus, m.cadre!)
    if (!mo) return
    for (let i = 0; i < 260; i++) mo.pas(1 / 60, forme, pousse(), i === 0)
    mo.dessiner(vue(), ...taille())
  }
  const dernier = useRef(figer); useEffect(() => { dernier.current = figer })
  useEffect(() => {
    if (!actif || !(reduit || plat)) return
    // le titre qui s'efface rend de la place à la plaque : on recadre aussi à ce moment-là
    let i = 0; const f = () => { clearTimeout(i); i = window.setTimeout(() => dernier.current(), 90) }, o = new ResizeObserver(f), a = new MutationObserver(f), at = cadre.current!.closest('section'); o.observe(cadre.current!); if (at) a.observe(at, { attributeFilter: ['data-joue'] })
    return () => { clearTimeout(i); o.disconnect(); a.disconnect() }
  }, [actif, reduit, plat, pret, note, force, forme, grain, nb])

  // le son : jamais avant un geste, coupé avec le son du site et quand l'onglet se cache
  useEffect(() => {
    if (!ecoute || !son || !actif) return
    const partir = () => { if (voix.current) return; voix.current = creerVoix(); voix.current.jouer(e.current.hz, force * .6) }
    const cache = () => { if (document.hidden) voix.current?.taire(); else voix.current?.jouer(e.current.hz, force * .6) }
    if (navigator.userActivation?.hasBeenActive) partir(); else { addEventListener('pointerdown', partir, { once: true }); addEventListener('keydown', partir, { once: true }) }
    document.addEventListener('visibilitychange', cache)
    return () => { removeEventListener('pointerdown', partir); removeEventListener('keydown', partir); document.removeEventListener('visibilitychange', cache); voix.current?.fermer(); voix.current = null }
  }, [ecoute, son, actif, force])

  useImperativeHandle(ref, () => ({
    image: async () => {
      if (plat) return new Promise(r => toile.current!.toBlob(r, 'image/png'))
      return moteur.current && e.current.cadre ? moteur.current.image(vue()) : null
    },
    action: c => { if (c !== 'souffler') return; if (reduit || plat) dernier.current(); else e.current.souffle = true },
  }))

  // un doigt par pointeur, tant qu'il appuie
  const ou = (p: PointerEvent): [number, number] | null => {
    if (!e.current.cadre || plat) return null
    const b = cadre.current!.getBoundingClientRect(), [x, y] = viser(vue(), p.clientX - b.left, p.clientY - b.top); return bord(forme, x, y) < -.02 ? [x, y] : null
  }
  const refaire = () => { if (reduit) dernier.current() }
  const bas = (p: PointerEvent) => { const q = ou(p), m = e.current; if (!q || m.tenus.length >= 8) return; p.currentTarget.setPointerCapture(p.pointerId); m.tenus.push({ id: p.pointerId, x: q[0], y: q[1], s: 0, but: 1 }); refaire() }
  const bouge = (p: PointerEvent) => { const d = e.current.tenus.find(d => d.id === p.pointerId && d.but), q = d && ou(p); if (d && q) [d.x, d.y] = q }
  const haut = (p: PointerEvent) => { const d = e.current.tenus.filter(d => d.id === p.pointerId); d.forEach(d => { d.but = 0; d.id = 1e9 }); if (d.length) refaire() }

  // shortcut: l'atelier ne donne pas de quoi changer un réglage depuis la scène, on passe par son curseur ; à remplacer si PropsExperience reçoit « changer »
  const jouerTouche = (hz: number) => {
    const i = cadre.current!.closest('section')?.querySelector<HTMLInputElement>('#reglages input[type=range]'); if (!i || Number(i.value) === hz) return
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(i, String(hz)); i.dispatchEvent(new Event('input', { bubbles: true }))
  }
  const glisser = (p: PointerEvent) => { if (!p.buttons) return; const t = document.elementFromPoint(p.clientX, p.clientY)?.closest<HTMLElement>('[data-hz]'); if (t) jouerTouche(Number(t.dataset.hz)) }

  const fr = lang === 'fr', k = fr ? 0 : 1, net = lu.eclat > .55, hz = lu.hz || note
  const figure = net ? (fr ? 'figure nette' : 'clear figure') : fr ? 'entre deux figures' : 'between two figures'
  return <div ref={cadre} className={s.scene}>
    <canvas key={plat ? 'plat' : 'gl'} ref={toile} role="img" aria-label={fr
      ? `Plaque de métal ${NOMS[forme][0]} couverte ${grain === 'cuivre' ? 'de limaille de cuivre' : grain === 'sel' ? 'de sel' : 'de sable'}, à ${note.toLocaleString(lang)} Hz (${nommer(note, lang)}) : ${net ? 'les grains dessinent une figure nette sur les lignes immobiles' : 'entre deux résonances, la figure reste brouillée'}${nb ? `, avec ${nb} tige${nb > 1 ? 's' : ''} posée${nb > 1 ? 's' : ''}` : ''}.`
      : `A ${NOMS[forme][1]} metal plate covered with ${NOMS[grain][1]}, at ${note.toLocaleString(lang)} Hz (${nommer(note, lang)}): ${net ? 'the grains draw a clear figure along the lines that stay still' : 'between two resonances, the figure stays blurred'}${nb ? `, with ${nb} pin${nb > 1 ? 's' : ''} resting on it` : ''}.`} />
    <div className={s.touche} data-curseur={fr ? 'Retenir' : 'Hold'} onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={haut} />
    <div className={s.bas}>
      <p className={s.note} aria-hidden><b>{nommer(hz, lang)}</b> {hz.toLocaleString(lang)} Hz, {figure}</p>
      {plat && <p>{fr ? 'Sans carte graphique, la figure est calculée mais dessinée à plat.' : 'Without a graphics card, the figure is computed but drawn flat.'}</p>}
      {ecoute && !son && <button className={s.muet} onClick={() => regler({ son: true })}>{fr ? 'Le son du site est coupé. L’activer' : 'Site sound is off. Turn it on'}</button>}
      <div className={s.clavier} role="group" aria-label={fr ? 'Clavier' : 'Keyboard'} style={{ '--n': BLANCHES } as CSSProperties} onPointerDown={p => { (p.target as Element).releasePointerCapture?.(p.pointerId); glisser(p) }} onPointerMove={glisser}>
        {CLAVIER.map(t => <button key={t.hz} data-hz={t.hz} data-noire={t.noire || undefined} data-grave={t.hz < 650 || undefined} aria-pressed={note === t.hz} aria-label={nommer(t.hz, lang)} style={{ '--i': t.place } as CSSProperties} onClick={() => jouerTouche(t.hz)} />)}
      </div>
    </div>
  </div>
}
