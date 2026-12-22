'use client'
import Image from 'next/image'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { borner, observerTaille, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { encre } from './encre'
import { tailler, type Lentille } from './lentille'
import { notes, tailleSelon } from './notes'
import { DETOURES, versEcran, versMonde, Z_LAMPE, Z_MUR, type Cadre } from './optique'
import { peindre } from './tache'
import s from './Vitrine.module.css'

// un mot déjà taillé reste taillé : la fiche, le téléphone et le panier se le partagent
const tailles = new Map<string, Promise<Lentille>>()
const relief = (mot: string, note: number, etroit: boolean, police: string) => {
  const cle = [mot, note, etroit].join()
  if (!tailles.has(cle)) tailles.set(cle, document.fonts.load(`900 40px ${police}`).catch(() => {}).then(() => tailler(encre(mot, police), 128, 72, { ...tailleSelon(note, etroit), m: [17, 25, 34][note] })))
  return tailles.get(cle)!
}
const COINS = Array.from({ length: 6 }, (_, i) => [2.6 * Math.sin(Math.PI * (i / 3 + 1 / 6)), 2.6 * Math.cos(Math.PI * (i / 3 + 1 / 6))])

type Props = {
  mot: string; note?: number; jour?: boolean
  /** le mot peint sur le mur, derrière le flacon */
  mur: string
  actif: boolean
  /** taille du flacon : 1 = 100 ml */
  echelle?: number
  /** place gardée sous la scène, en part de la hauteur */
  marge?: number
  /** nom du réglage au clavier ; sans lui la scène est décorative */
  etiquette?: string
}
/** Le banc de lumière en version légère : une photo détourée du flacon, et la vraie lumière calculée en canvas 2D. Aucun contexte WebGL. */
export function Vitrine({ mot, note = 0, jour, mur, actif, echelle = 1, marge = .05, etiquette }: Props) {
  const boite = useRef<HTMLDivElement>(null), objets = useRef<HTMLDivElement>(null), titre = useRef<HTMLParagraphElement>(null), toile = useRef<HTMLCanvasElement>(null), ombre = useRef<SVGPolygonElement>(null), photo = useRef<HTMLImageElement>(null), lampe = useRef<HTMLDivElement>(null)
  const reduit = usePrefs(p => p.reduit), [taille, setTaille] = useState({ w: 0, h: 0 })
  const m = useRef({ x: 0, y: 0, bx: 0, by: 0, main: false, t: 0, lentille: null as Lentille | null, k: null as Cadre | null, sol: 0, W: 0, H: 0, sale: true, img: null as ImageData | null, somme: new Float32Array(0) })
  const d = DETOURES[(jour ? 'jour-' : 'nuit-') + note], source = notes[note].taille.source, etroit = taille.w > 0 && taille.w < taille.h

  useEffect(() => { const r = observerTaille(([e]) => setTaille({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) })); r.observe(boite.current!); return () => r.disconnect() }, [])

  // place tout avec la chambre photographique de la scène 3D
  useEffect(() => {
    const { w, h } = taille, e = m.current; if (!w || !h) return
    const f = Math.min(1.6 * h, 2.6 * w), bas = marge * h, k: Cadre = { w, h, f, cx: 0, cy: bas - h / 2 + f * .6415, y: 17, z: 40 }, sol = versEcran(k, 0, 0, Z_MUR)[1]
    const p = titre.current!, L = [...p.children] as HTMLElement[]
    p.style.fontSize = '100px'; const corps = Math.min(w * .9 / p.offsetWidth * 100, sol * .98); p.style.fontSize = corps + 'px'; p.style.top = sol - corps * .765 + 'px'
    const u = mur.indexOf(' '), appui = L[u < 0 ? 2 : u]; k.cx = appui.offsetLeft + appui.offsetWidth * (u < 0 ? .3 : .5) - p.offsetWidth / 2 // devant le montant du L, ou dans l'espace entre deux mots
    const [px, py] = versEcran(k, 0, 0, 0), st = photo.current!.style
    st.left = px + d.x * f + 'px'; st.top = py + d.y * f + 'px'; st.width = d.l * f + 'px'
    objets.current!.style.transformOrigin = `${px}px ${py}px`; boite.current!.style.setProperty('--sol', sol + 'px')
    const q = Math.min(1, 400 / w); e.W = Math.round(w * q); e.H = Math.round((h - sol) * q); e.k = k; e.sol = sol; e.sale = true
    const t = toile.current!; t.width = e.W; t.height = e.H; e.img = new ImageData(e.W, e.H); e.somme = new Float32Array(e.W * e.H * 3)
  }, [taille, marge, mur, d])

  useEffect(() => {
    if (!taille.w) return
    let vivant = true; relief(mot, note, etroit, getComputedStyle(titre.current!).fontFamily.split(',')[0]).then(l => { if (vivant) { m.current.lentille = l; m.current.sale = true; toile.current!.dataset.pret = '' } }).catch(() => {})
    return () => { vivant = false }
  }, [mot, note, etroit, taille.w])
  useEffect(() => { m.current.sale = true }, [echelle, actif, reduit])

  useImage(boite, (_, dt) => {
    const e = m.current, k = e.k; if (!k || !e.lentille) return
    if (!actif) e.main = false
    if (!e.main) { // la lampe se promène autour de la bonne place, puis y revient
      let d = 0, u = 0
      if (actif && !reduit) { e.t += dt; u = Math.max(0, e.t - 1.2) * .55; d = Math.max(0, Math.sin(u) ** 2 - .06) } else e.t = 0
      e.bx = source[0] + d * 6 * Math.cos(u + .4); e.by = source[1] + d * 2.4 * Math.sin(u * 1.5)
    }
    if (!e.x && !e.y) { e.x = e.bx; e.y = e.by }
    const x = reduit ? e.bx : suivre(e.x, e.bx, e.main ? 10 : 4, dt), y = reduit ? e.by : suivre(e.y, e.by, e.main ? 10 : 4, dt)
    if (!e.sale && Math.hypot(x - e.x, y - e.y) < .002) return
    e.x = x; e.y = y; e.sale = false
    const q = e.W / k.w, l = [x, y, Z_LAMPE] as const, dens = notes[note].dens * 1.6
    peindre(e.img!.data, e.somme, e.W, e.H, e.sol * q, e.lentille, l, { ...k, w: e.W, h: k.h * q, f: k.f * q, cx: k.cx * q, cy: k.cy * q }, [Math.exp(-.08 * dens), Math.exp(-.205 * dens), Math.exp(-.58 * dens)])
    toile.current!.getContext('2d')!.putImageData(e.img!, 0, 0)
    const [lx, ly] = versEcran(k, x, y, Z_LAMPE), [px, py] = versEcran(k, 0, 0, 0)
    lampe.current!.style.translate = `${lx}px ${ly}px`
    boite.current!.style.setProperty('--lx', px + (lx - px) * echelle + 'px'); boite.current!.style.setProperty('--ly', py + (ly - py) * echelle + 'px')
    // l'ombre : du pied du flacon jusqu'au bord de la table, entre les deux arêtes que la lampe voit le plus écartées
    const A = COINS.map(([cx, cz]) => ({ cx, cz, a: Math.atan2(cx - x, cz - Z_LAMPE) })).sort((a, b) => a.a - b.a), g = A[0], r = A[5], loin = ({ cx, a }: typeof g, z: number) => versEcran(k, cx + Math.tan(a) * z, 0, z)
    ombre.current!.setAttribute('points', [versEcran(k, g.cx, 0, g.cz), loin(g, 32), loin(r, 32), versEcran(k, r.cx, 0, r.cz)].map(p => p.map(v => v.toFixed(1)).join()).join(' '))
    const i = titre.current!.children, h = titre.current!.offsetLeft - titre.current!.offsetWidth / 2
    for (const c of [...i] as HTMLElement[]) c.style.setProperty('--a', Math.atan2(e.sol * .55 - ly, h + c.offsetLeft + c.offsetWidth / 2 - lx).toFixed(3) + 'rad')
  })

  const viser = (x: number, y: number) => { const e = m.current; e.main = true; e.bx = borner(x, -9, 9); e.by = borner(y, 6, 17.5); if (Math.hypot(e.bx - source[0], e.by - source[1]) < .8) [e.bx, e.by] = source }
  const pointer = (ev: PointerEvent) => {
    const k = m.current.k; if (!k || !actif) return
    const r = boite.current!.getBoundingClientRect(), z = r.width / k.w, [px, py] = versEcran(k, 0, 0, 0), dy = ev.pointerType === 'mouse' ? 0 : -44
    viser(...versMonde(k, px + ((ev.clientX - r.left) / z - px) / echelle, py + ((ev.clientY - r.top + dy) / z - py) / echelle, Z_LAMPE) as [number, number])
  }
  const auClavier = (ev: KeyboardEvent) => {
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, number[]>)[ev.key]; if (!d) return
    ev.preventDefault(); const e = m.current, p = ev.shiftKey ? 1.6 : .5; viser(e.bx + d[0] * p, e.by + d[1] * p)
  }
  return (
    <div ref={boite} className={s.vitrine} data-jour={jour || undefined} onPointerMove={pointer} onPointerDown={pointer} onPointerLeave={() => { m.current.main = false; m.current.t = 0 }}>
      <p ref={titre} className={s.titre} aria-hidden="true">{[...mur].map((c, i) => <i key={i} className={c === ' ' ? s.vide : undefined}>{c}</i>)}</p>
      <div className={s.table} />
      <div ref={objets} className={s.objets} style={{ scale: echelle }}>
        <svg aria-hidden="true" className={s.ombre}><polygon ref={ombre} /></svg>
        <canvas ref={toile} aria-hidden="true" />
        <Image ref={photo} src={`/img/projets/eclat/flacon-${jour ? 'jour' : 'nuit'}-${note}.webp`} alt="" width={d.width} height={d.height} unoptimized className={s.flacon} draggable={false} />
        <div ref={lampe} className={s.lampe}>{etiquette && <input type="range" min={-9} max={9} step={.1} defaultValue={source[0]} aria-label={etiquette} onKeyDown={auClavier} onChange={ev => viser(+ev.target.value, m.current.by)} />}</div>
      </div>
    </div>
  )
}
