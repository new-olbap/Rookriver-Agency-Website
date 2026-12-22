'use client'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Titre } from '@/components/Titre'
import { vase as T } from '@/content/sites'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, melanger, observerTaille, progression, suivre, useImage } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { reduit } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import s from './Vase.module.css'

/** Une page qui se comporte comme de l'eau : on serre le vase, le niveau monte. Le défilement montre le geste, puis la main prend le relais. */
export function Vase({ lang }: { lang: Lang }) {
  const piece = useRef<HTMLDivElement>(null), page = useRef<HTMLDivElement>(null), bord = useRef<SVGPathElement>(null), poignee = useRef<HTMLDivElement>(null)
  const e = useRef({ l: 0, but: 0, min: 0, max: 0, pris: false, h: 0, onde: null as Onde | null }), [ouvert, setOuvert] = useState(false), [forme, setForme] = useState(3)
  const S = T.site

  useEffect(() => {
    const k = e.current; k.onde = new Onde(64, .24, .975, .006)
    const ro = observerTaille(() => { const max = piece.current!.clientWidth; const part = k.max ? k.but / k.max : 1; k.max = max; k.min = max < 600 ? 196 : 300; k.but = borner(part * max, k.min, max); if (!k.l) { k.l = max } })
    ro.observe(piece.current!)
    return () => ro.disconnect()
  }, [])
  useImage(piece, (t, dt) => {
    const k = e.current, o = k.onde!
    if (!k.max) return false
    if (!k.pris) k.but = reduit() ? k.max : melanger(k.max, k.min + (k.max - k.min) * .42, lisser(.34, .56, progression(piece.current!)))
    const avant = k.l; k.l = reduit() ? k.but : suivre(k.l, k.but, 16, dt)
    if (Math.abs(k.l - avant) > .05 || !k.h) {
      page.current!.style.width = `${k.l.toFixed(1)}px`
      const f = k.l < 262 ? 0 : k.l < 480 ? 1 : k.l < 800 ? 2 : 3
      setForme(f); poignee.current!.setAttribute('aria-valuenow', String(Math.round(k.l))); poignee.current!.setAttribute('aria-valuetext', T.formes[lang][f])
      poignee.current!.setAttribute('aria-valuemin', String(k.min)); poignee.current!.setAttribute('aria-valuemax', String(Math.round(k.max)))
    }
    const h = page.current!.offsetHeight, monte = h - k.h
    if (k.h && Math.abs(monte) > .5) o.toucher(monte > 0 ? .06 : .5, borner(monte * .16, -5, 5), .16)
    k.h = h
    if (k.l > k.max - 1) piece.current!.style.setProperty('--h0', `${h}px`)
    if (reduit()) return `${k.l} ${h}`
    o.pas()
    let d = 'M0 60'
    for (let i = 0; i < o.n; i++) { const x = i / (o.n - 1); d += `L${(x * 100).toFixed(2)} ${(40 - Math.tanh(o.h[i] / 16) * 15 - Math.sin(x * 7 + t * 1.3) * 2.6 - Math.sin(x * 15 - t * 1.7) * 1.3).toFixed(2)}` }
    bord.current!.setAttribute('d', d + 'L100 60Z')
  })

  const tirer = (ev: PointerEvent<HTMLDivElement>) => {
    const k = e.current, x0 = ev.clientX, l0 = k.but, el = ev.currentTarget
    el.setPointerCapture(ev.pointerId); k.pris = true; jouer('pierre')
    const bouge = (m: globalThis.PointerEvent) => { k.but = borner(l0 - (m.clientX - x0), k.min, k.max) }
    const fin = () => { el.removeEventListener('pointermove', bouge); el.removeEventListener('pointerup', fin); el.removeEventListener('pointercancel', fin) }
    el.addEventListener('pointermove', bouge); el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin)
  }
  const touche = (ev: KeyboardEvent) => {
    const k = e.current, d = { ArrowLeft: 40, ArrowUp: 40, ArrowRight: -40, ArrowDown: -40, PageUp: 160, PageDown: -160, Home: -1e4, End: 1e4 }[ev.key]
    if (!d) return
    ev.preventDefault(); k.pris = true; k.but = borner(k.but + d, k.min, k.max)
  }

  return (
    <div className={s.scene}>
      <div className={s.dit}>
        <Titre taille={1} className={s.titre}>{T.titre[lang]}</Titre>
        <p className={s.texte}>{T.texte[lang]}</p>
      </div>
      <div ref={piece} className={s.piece}>
        <div ref={page} className={s.page}>
          <svg className={s.bord} viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path ref={bord} d="M0 60V40H100V60Z" /></svg>
          <p className={s.forme} aria-hidden="true">{T.formes[lang][forme]}</p>
          <div ref={poignee} className={s.poignee} role="slider" tabIndex={0} aria-label={T.poignee[lang]} aria-valuemin={300} aria-valuemax={1200} aria-valuenow={1200} data-curseur={T.curseur[lang]} onPointerDown={tirer} onKeyDown={touche}><span /></div>
          <div className={s.contenu}>
            <div className={s.tete}><b>{S.nom[lang]}</b>{S.menu[lang].map((x, i) => i ? <button key={x} type="button" onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert}>{x}</button> : <span key={x}>{x}</span>)}</div>
            <p className={s.gros}>{S.titre[lang]}</p>
            <Pain />
            <div className={s.suite}>
              <p>{S.texte[lang]}</p>
              <button type="button" className={s.action} onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert}>{ouvert ? S.cacher[lang] : S.bouton[lang]}</button>
              <div className={s.horaires} data-ouvert={ouvert || undefined} inert={!ouvert}><ul>{S.horaires[lang].map(x => <li key={x}>{x}</li>)}</ul></div>
            </div>
            <ul className={s.pains}>{S.pains[lang].map(([a, b]) => <li key={a}><b>{a}</b> {b}</li>)}</ul>
          </div>
        </div>
      </div>
    </div>
  )
}

const Pain = () => (
  <svg className={s.pain} viewBox="0 0 320 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 0H320V200H0Z" fill="#dd8f67" /><path d="M0 138H320V200H0Z" fill="#7c3c20" /><path d="M210 0H320V138H236Z" fill="#f4c9a6" opacity=".55" />
    <path d="M46 156C40 92 92 58 160 58C230 58 282 94 274 156C272 170 50 170 46 156Z" fill="#f0c08a" /><path d="M46 156C40 92 92 58 160 58C120 74 96 112 104 167C76 166 48 164 46 156Z" fill="#b8693c" />
    <path d="M118 72C134 88 138 112 130 134M158 62C176 82 182 110 174 138M200 66C216 84 224 110 216 136" fill="none" stroke="#7c3c20" strokeWidth="7" strokeLinecap="square" /><path d="M126 74C142 90 146 112 138 132M166 63C184 84 190 110 182 136M208 69C224 88 231 110 224 134" fill="none" stroke="#f9e6cd" strokeWidth="4" />
  </svg>
)
