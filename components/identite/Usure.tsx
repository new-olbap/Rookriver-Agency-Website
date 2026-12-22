'use client'
import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Bouton } from '@/components/Bouton'
import { Titre } from '@/components/Titre'
import { usure as T } from '@/content/identite'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, observerTaille } from '@/lib/mouvement'
import { jouer } from '@/lib/son'
import regle from './Trait.module.css'
import s from './Usure.module.css'

const MAX = 12
/** Un mot en pierre, au choix du visiteur. Le doigt l'use lettre par lettre et l'usure reste ; derrière, on voit ce que l'eau a emporté. */
export function Usure({ lang }: { lang: Lang }) {
  const [mot, setMot] = useState(T.exemple[lang]), [E, setE] = useState<number[]>(Array(MAX).fill(0)), [touche, setTouche] = useState(false)
  const bloc = useRef<HTMLDivElement>(null), ligne = useRef<HTMLSpanElement>(null), eros = useRef<HTMLInputElement>(null), avant = useRef<{ x: number; y: number }>(null)
  const lettres = [...mot], moyenne = lettres.length ? Math.round(lettres.reduce((a, _, i) => a + E[i], 0) / lettres.length) : 0

  // le mot remplit toujours la largeur, sans dépasser la hauteur prévue
  useLayoutEffect(() => {
    const b = bloc.current!, l = ligne.current!
    const ajuster = () => { l.style.fontSize = '100px'; const w = l.offsetWidth || 1, st = getComputedStyle(b); l.style.fontSize = `${Math.min(b.clientWidth * .985 / w * 100, parseFloat(st.getPropertyValue('--haut')) / 100 * innerHeight)}px` }
    ajuster()
    const ro = observerTaille(ajuster); ro.observe(b); document.fonts.ready.then(() => { if (ligne.current) ajuster() })
    return () => ro.disconnect()
  }, [mot])

  const frotter = (e: PointerEvent) => {
    const p = avant.current, x = e.clientX, y = e.clientY; avant.current = { x, y }
    if (!p) return
    const d = Math.min(60, Math.hypot(x - p.x, y - p.y)); if (!d) return
    const L = [...ligne.current!.children].map(c => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width] })
    setE(v => v.map((u, i) => L[i] ? borner(u + d * .42 * (1 - lisser(L[i][2] * .3, L[i][2] * 1.05, Math.hypot((x - L[i][0]), (y - L[i][1]) * .6))), 0, 100) : u))
    if (!touche) { setTouche(true); jouer('goutte') }
  }
  return (
    <>
      <div className={s.tete}><Titre taille={1}>{T.titre[lang]}</Titre><p className="chapo">{T.chapo[lang]}</p></div>
      <div ref={bloc} className={s.bloc} data-curseur={T.geste[lang]} onPointerMove={frotter} onPointerLeave={() => { avant.current = null }} onPointerUp={e => { if (e.pointerType !== 'mouse') avant.current = null }}>
        <span className="vh">{mot}</span>
        <span ref={ligne} className={s.ligne} aria-hidden="true">{lettres.map((c, i) => <span key={i} data-c={c} style={{ fontVariationSettings: `'EROS' ${Math.round(E[i])}` }}>{c}</span>)}</span>
        {!lettres.length && <p className={s.vide}>{T.vide[lang]}</p>}
      </div>
      <div className={s.commandes}>
        <label className={s.champ}><span>{T.mot[lang]}</span><input value={mot} maxLength={MAX} spellCheck={false} autoComplete="off" onChange={e => setMot(e.target.value.replace(/\s/g, ' '))} /></label>
        <label className={s.eros}><span>{T.curseur[lang]}{lang === 'fr' ? '\u00a0:' : ':'} <b>{moyenne}</b></span><input ref={eros} className={regle.reglette} type="range" min={0} max={100} value={moyenne} onChange={e => { setE(Array(MAX).fill(+e.target.value)); setTouche(true) }} /></label>
        <Bouton onClick={() => { setE(Array(MAX).fill(0)); jouer('pierre'); eros.current!.focus({ preventScroll: true }) /* le bouton s'éteint : le foyer passe au curseur */ }} disabled={!moyenne}>{T.retailler[lang]}</Bouton>
      </div>
      <div className={s.notes}><p>{T.emploi[lang]}</p><p>{T.licence[lang]} <a href="/fonts/OFL.txt" lang="en">{T.lire[lang]}</a></p></div>
    </>
  )
}
