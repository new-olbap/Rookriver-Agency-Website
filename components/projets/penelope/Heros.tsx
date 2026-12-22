'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ui } from '@/content/interface'
import type { Lang } from '@/lib/i18n'
import { borner, melanger, observerTaille, pointeur, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { Corde, peindre } from './corde'
import { carton, percer, TEINTES as T, tisser } from './tissu'
import s from './Heros.module.css'

const BANDES: [string, number][] = [[T.prix, 14], [T.client, 9], [T.prix, 5], [T.article, 12], [T.quantite, 2], [T.prix, 13], [T.client, 5]]
/** les rayures partent du haut des capitales ; au-dessus, les accents sont d'une seule teinte */
const bandes = (haut: number) => (r: number) => r < haut ? T.client : bande(r - haut)
const bande = (r: number) => { let k = r % BANDES.reduce((a, b) => a + b[1], 0); for (const [c, n] of BANDES) { if (k < n) return c; k -= n } return T.prix }

/** la police seule : charger aussi son substitut local échoue quand la machine ne l'a pas */
const famille = (el: Element) => getComputedStyle(el).getPropertyValue('--penelope-titre').split(',')[0]

/** Le nom est réellement tissé, croisement par croisement. Tirer la navette le détisse ; la lâcher le retisse. */
export function Heros({ lang }: { lang: Lang }) {
  const fr = lang === 'fr', reduit = usePrefs(p => p.reduit), palier = usePrefs(p => p.palier)
  const boite = useRef<HTMLElement>(null), toile = useRef<HTMLCanvasElement>(null), fil = useRef<HTMLCanvasElement>(null), navette = useRef<HTMLButtonElement>(null)
  const [pret, setPret] = useState(false), [defait, setDefait] = useState(false)
  const e = useRef({ carton: null as HTMLCanvasElement | null, pas: 5, plein: 0, haut: 0, front: 0, corde: null as Corde | null, prise: null as null | [number, number], ecart: [0, 0], defait: false, sale: true, w: 0, h: 0, t: 0 })

  const monter = useCallback(() => {
    const b = boite.current; if (!b) return
    const w = b.clientWidth, h = fil.current!.clientHeight, haut = w < Math.min(700, h), pas = haut ? 2.9 : Math.max(4, w / 345), L = Math.ceil(w / pas), fam = famille(b)
    const tissu = Math.round(h * (haut ? .6 : .64) / pas), H = Math.round(h * (haut ? .67 : .76) / pas), police = `900 120px ${fam}`
    const c = carton(L, H, T.gaude, c => {
      const raie = (y: number, n: number, k: string) => { c.fillStyle = k; c.fillRect(0, Math.round(y), L, n) }
      if (haut) {
        const m = Math.round(L * .06), hl = Math.round(tissu * .31), y0 = Math.round(tissu * .2)
        percer(c, 'PÉNÉ', police, m, y0, L - 2 * m, hl + 6, bandes(y0 + Math.round(hl * .25))); percer(c, 'LOPE', police, m, y0 + hl + 12, L - 2 * m, hl, bandes(y0 + hl + 12))
        raie(tissu - 14, 2, T.client); raie(tissu - 10, 1, T.prix); raie(tissu - 7, 3, T.article)
      } else {
        const m = Math.round(L * .032), y0 = Math.round(tissu * .24), hl = Math.round(tissu * .56)
        percer(c, 'PÉNÉLOPE', police, m, y0, L - 2 * m, hl, bandes(y0 + Math.round(hl * .25)))
        const y = y0 + hl + Math.round(tissu * .06); raie(y, 1, T.prix); raie(y + 4, 6, T.client); raie(y + 12, 2, T.lin); raie(y + 17, 3, T.quantite); raie(y + 22, 7, T.article); raie(y + 32, 1, T.prix)
      }
    }, e.current.carton ?? undefined)
    Object.assign(e.current, { carton: c, pas, plein: tissu, w, h, sale: true })
    if (!e.current.front) e.current.front = reduit ? tissu : 0
    // la corde naît au rang déjà tissé : posée tout en bas, elle rebondissait par-dessus le nom à l'arrivée
    const f = Math.min(e.current.front, tissu), a: [number, number] = [w * (haut ? .86 : .865), Math.min(tissu, f + 1) * pas], n = h * (haut ? .05 : .1) + (tissu - f) * pas * .72
    const k = new Corde(a, [a[0], a[1] + n], n, 14); k.libreB = true; k.m[13] = 9; k.poser(60); e.current.corde = k
  }, [reduit])

  useEffect(() => {
    let vif = true
    document.fonts.load(`900 40px ${famille(boite.current!)}`, 'PÉNÉLOPE').catch(() => null).then(() => { if (vif) monter() })
    const ro = observerTaille(() => { const b = boite.current!; if (e.current.carton && (b.clientWidth !== e.current.w || Math.abs(fil.current!.clientHeight - e.current.h) > 90)) monter() })
    ro.observe(boite.current!)
    return () => { vif = false; ro.disconnect() }
  }, [monter])

  useImage(boite, (t, dt) => {
    const x = e.current, c = x.corde; if (!x.carton || !c) return
    const r = boite.current!.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, palier === 'cinema' ? 2 : palier === 'equilibre' ? 1.5 : 1)
    // la traction règle le rang atteint ; lâchée, la navette retisse
    const n = c.n - 1, tire = x.prise ? borner((x.prise[1] - x.plein * x.pas - x.h * .12) / (x.h * .14)) * .88 : x.defait ? .82 : 0
    const but = x.plein * (1 - tire), avant = x.front
    x.front = reduit ? but : suivre(x.front, but, x.prise ? 9 : x.front < x.plein * .5 && !x.defait ? 1.6 : 2.4, dt)
    if (Math.abs(x.front - but) < .02) x.front = but
    const bouge = Math.abs(x.front - avant) > .001
    c.a[1] = Math.min(x.plein, x.front + 1) * x.pas
    if (x.prise) { c.libreB = false; c.b = [suivre(c.b[0], x.prise[0], 22, dt), suivre(c.b[1], Math.min(x.prise[1], x.h * .9), 22, dt)]; c.L = Math.max(c.L, Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]) * 1.01) }
    else { c.libreB = true; c.L = suivre(c.L, x.h * (x.w < Math.min(700, x.h) ? .05 : .1) + (x.plein - x.front) * x.pas * .72, 5, dt) }
    const agite = c.pas(reduit ? 0 : dt, 1700, .985, pointeur.actif && !x.prise ? { x: pointeur.x - r.left, y: pointeur.y - r.top, vx: pointeur.vx, vy: pointeur.vy, r: 46 } : undefined)
    const plis = palier !== 'performance' && !reduit
    if (x.sale || bouge || plis) {
      const ok = tisser(toile.current!, x.carton, { pas: x.pas, chaine: '#e2d65a', trame: T.gaude, front: x.front, t: plis ? t : 2, pli: 1, calme: 84, lum: [-.45 + pointeur.nx * .3 * +pointeur.actif, -.6], doigt: x.prise ? [c.a[0], c.a[1], 26 * tire + 8, 130] : [0, 0, 0, 0] }, dpr)
      if (ok && !pret) setPret(true)
      x.sale = false
    }
    if (agite > .02 || bouge || x.prise || !navette.current!.dataset.pose) {
      const k = fil.current!, W = Math.round(x.w * dpr), H = Math.round(x.h * dpr)
      if (k.width !== W || k.height !== H) { k.width = W; k.height = H }
      const g = k.getContext('2d')!; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, x.w, x.h)
      peindre(g, c.trace(), x.w < 700 ? 5 : 7, T.client, { hauteur: 10, tors: x.front * 2 })
      const a = Math.atan2(c.y[n] - c.y[n - 2], c.x[n] - c.x[n - 2])
      navette.current!.style.transform = `translate(${c.x[n]}px,${c.y[n]}px) rotate(${melanger(a, Math.PI / 2, .3)}rad)`
      navette.current!.dataset.pose = '1'
    }
  })

  const suivrePointeur = (v: React.PointerEvent) => { const r = boite.current!.getBoundingClientRect(); const x = e.current; x.prise = [v.clientX - r.left - x.ecart[0], v.clientY - r.top - x.ecart[1]] }
  const basculer = () => { const d = !e.current.defait; e.current.defait = d; setDefait(d); jouer('pierre') }
  const depart = useRef<number>(0)
  return (
    <header ref={boite} className={s.heros} data-theme="chaux" data-pret={pret || undefined}>
      <h1 className={s.nom} style={{ viewTransitionName: 'projet' }}><span>PÉNÉLOPE</span><canvas ref={toile} aria-hidden="true" /></h1>
      <canvas ref={fil} className={s.fil} aria-hidden="true" />
      <button ref={navette} type="button" className={s.navette} aria-pressed={defait} data-curseur={fr ? 'Tirer' : 'Pull'}
        aria-label={fr ? 'Tirer la navette : le nom se détisse' : 'Pull the shuttle: the name comes undone'}
        onPointerDown={v => { v.currentTarget.setPointerCapture(v.pointerId); depart.current = v.clientY; const x = e.current, r = boite.current!.getBoundingClientRect(), c = x.corde; x.ecart = c ? [v.clientX - r.left - c.x[c.n - 1], v.clientY - r.top - c.y[c.n - 1]] : [0, 0]; suivrePointeur(v) }}
        onPointerMove={v => { if (e.current.prise) suivrePointeur(v) }}
        onPointerUp={() => { e.current.prise = null }} onPointerCancel={() => { e.current.prise = null }}
        onClick={v => { if (Math.abs(v.clientY - depart.current) < 8 || !v.detail) basculer(); else { e.current.defait = false; setDefait(false) } }}>
        <Image src="/img/projets/penelope/navette-bois.webp" alt="" width={1216} height={456} priority sizes="240px" draggable={false} />
      </button>
      <div className={s.bas}>
        <p className={s.idee}>{fr ? 'Chaque mot utile devient un fil. Chaque fil remplit une case du devis. Le dernier, c’est vous qui le tirez.' : 'Every useful word becomes a thread. Every thread fills a box in the quote. The last one is yours to pull.'}</p>
        <p className={s.reel}><strong>{ui.marqueReel[lang]}</strong><span>{fr ? 'Faite pour une société de chauffage, que nous ne nommons pas sans son accord.' : 'Made for a heating company, which we do not name without its permission.'}</span></p>
      </div>
    </header>
  )
}
