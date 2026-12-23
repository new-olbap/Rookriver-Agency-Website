'use client'
import { useCallback, useEffect, useRef, type PointerEvent } from 'react'
import { borner, observerTaille, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { axes, blanc, justifier, largeur, mesurer, oublier, rogner } from './largeurs'
import s from './Accordeon.module.css'

const NOM = [...'INDIVIDUAL'], COUPES = [0, 2, 6, 10], MAJ = .675 // hauteur des capitales, en em
/** place du point final, en em : assez grand pour qu'on ait envie de le tirer */
const POINT = { couche: .145, debout: .225 }

/** Le nom en accordéon. Une lettre s'ouvre, les autres se serrent, la ligne reste toujours pleine. Sous chaque lettre, un mot : lus de gauche à droite, ils font une phrase. */
export function Accordeon({ mots, tirer: geste, actif = true, boucle = false, pli = false }: { mots: string[]; /** mot du curseur sur le point */ tirer?: string; actif?: boolean; boucle?: boolean; /** se replie quand la page défile */ pli?: boolean }) {
  const boite = useRef<HTMLDivElement>(null)
  const fixe = usePrefs(p => p.reduit)
  const m = useRef({ F: 0, W: 0, debout: false, T: [] as number[][], q: 0, A: 0, ligne: 0, l: .3, v: 0, t: 0, visee: null as null | { q: number; ligne: number }, tire: 0, vu: [] as string[] })

  const dessiner = useCallback(() => {
    const e = m.current, b = boite.current!, L = b.querySelectorAll<HTMLElement>(`.${s.l}`)
    const rangees = e.debout ? [0, 1, 2].map(i => [COUPES[i], COUPES[i + 1]]) : [[0, 10]]
    rangees.forEach(([a, z], r) => {
      const fin = z === 10 ? POINT[e.debout ? 'debout' : 'couche'] : 0, A = e.debout && r !== e.ligne ? 0 : e.A
      // au repos, une seule lettre se distingue : le U, celui de « une »
      const bosses = NOM.slice(a, z).map((_, k) => (a + k === 7 ? .3 * (1 - A) : 0) + A * 1.15 * Math.exp(-(((a + k - e.q) / .8) ** 2)))
      const cible = e.W * e.l / e.F - fin, us = justifier(e.T.slice(a, z), bosses, cible)
      // deux lettres ne remplissent pas toujours la ligne : le reste va entre elles
      const jeu = Math.max(0, cible - us.reduce((x, u, k) => x + largeur(e.T[a + k], u), 0)) / (z - a - 1) * e.F, taille = e.debout ? 16 : borner(innerWidth * .0132, 16, 19)
      let x = 0, bout = 0
      us.forEach((u, k) => {
        const i = a + k, el = L[i], col = largeur(e.T[i], u) * e.F, long = mots[i].length * .6 * taille
        // le mot du dessous prend la largeur de sa colonne ; trop long, il pousse le suivant
        const m = borner((col + (i === 9 ? fin * e.F : 0)) * .94 / long, .82, 1), pousse = Math.max(0, bout - x), g = blanc(NOM[i], u) * e.F + pousse, place = (k ? x : -g).toFixed(1) + 'px'
        bout = x + pousse + long * m + taille * .4; x += col + (jeu > 1 ? jeu : 0)
        const f = axes(u) + place + '/' + pousse.toFixed(0)
        if (e.vu[i] === f) return
        e.vu[i] = f; el.style.fontVariationSettings = axes(u); el.style.translate = place
        el.style.setProperty('--g', g.toFixed(1) + 'px')
        el.style.setProperty('--m', (100 * m).toFixed(0))
      })
      if (z === 10) b.querySelector<HTMLElement>(`.${s.point}`)!.style.translate = (x - (jeu > 1 ? jeu : 0)).toFixed(1) + 'px'
    })
  }, [mots])

  useEffect(() => {
    const b = boite.current!, e = m.current
    const tailler = () => {
      if (!b.isConnected) return
      const W = b.clientWidth, H = b.clientHeight, debout = W / H < 1.15 || W < 560, mot = parseFloat(getComputedStyle(b).getPropertyValue('--mot')) * 16
      const T = mesurer(NOM, b); (debout ? COUPES : [0, 10]).forEach(c => { if (c < 10) T[c] = rogner(T[c], NOM[c]); if (c && c < 10) T[c - 1] = rogner(T[c - 1], NOM[c - 1], true) })
      Object.assign(e, { W, debout, F: debout ? Math.min((H / 3 - mot) / MAJ, W / 1.1) : Math.min((H - mot) / MAJ, W / 1.15), T, vu: [] })
      b.toggleAttribute('data-debout', debout); b.style.fontSize = e.F + 'px'
      if (fixe || !actif) { e.l = 1; e.A = 0 }
      dessiner(); b.dataset.pret = ''
    }
    const ro = observerTaille(tailler); ro.observe(b)
    document.fonts.ready.then(() => { oublier(); tailler() })
    return () => ro.disconnect()
  }, [dessiner, fixe, actif])

  useImage(boite, (_, dt) => {
    const e = m.current; if (!e.F || !boite.current) return
    e.t += dt
    // la largeur a de l'élan : le point tire la ligne, dépasse un peu, revient
    const part = pli ? borner(-boite.current.getBoundingClientRect().top / (innerHeight * .75)) : 0
    const but = e.tire || 1 - part * .7
    e.v += (but - e.l) * (e.tire ? 260 : 90) * dt; e.v *= Math.exp(-(e.tire ? 26 : 11) * dt); e.l += e.v * dt
    // lecture automatique : chaque lettre s'ouvre à son tour, au rythme de la phrase
    const lu = (e.t - 1.5) / .46, passe = boucle ? lu % 14 : lu
    const auto = passe >= 0 && passe < 10 ? { q: Math.floor(passe), ligne: 0 } : null
    const v = e.visee ?? auto
    if (v) { e.ligne = e.debout ? COUPES.findIndex(c => c > v.q) - 1 : 0; e.q = e.A < .05 ? v.q : suivre(e.q, v.q, 10, dt) }
    e.A = suivre(e.A, v ? 1 : 0, v ? 9 : 3.5, dt)
    dessiner()
  }, !fixe && actif)

  const viser = (ev: PointerEvent) => {
    const r = boite.current!.getBoundingClientRect(), e = m.current, x = borner((ev.clientX - r.left) / r.width, 0, .999)
    if (e.debout) { const k = borner(Math.floor((ev.clientY - r.top) / r.height * 3), 0, 2), [a, z] = [COUPES[k], COUPES[k + 1]]; e.visee = { ligne: k, q: a + x * (z - a) - .5 } }
    else e.visee = { ligne: 0, q: x * 10 - .5 }
  }
  const lacher = () => { m.current.visee = null; m.current.t = 99 }
  const tirer = (ev: PointerEvent) => {
    ev.currentTarget.setPointerCapture(ev.pointerId); ev.stopPropagation()
    const r = boite.current!.getBoundingClientRect(), f = (x: PointerEvent | globalThis.PointerEvent) => { m.current.tire = borner((x.clientX - r.left) / r.width + .03, .2, 1.03) }
    f(ev)
    const fin = () => { m.current.tire = 0; removeEventListener('pointermove', f); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin) }
    addEventListener('pointermove', f); addEventListener('pointerup', fin); addEventListener('pointercancel', fin)
  }
  return (
    <div ref={boite} className={s.acc} aria-hidden="true" onPointerMove={viser} onPointerDown={viser} onPointerLeave={lacher} onPointerCancel={lacher}>
      {[0, 1, 2].map(r => (
        <span key={r} className={s.r}>
          {NOM.slice(COUPES[r], COUPES[r + 1]).map((c, k) => <span key={k} className={s.l} data-mot={mots[COUPES[r] + k]}>{c}</span>)}
          {r === 2 && <b className={s.point} data-curseur={fixe ? undefined : geste} onPointerDown={fixe ? undefined : tirer} />}
        </span>
      ))}
    </div>
  )
}
