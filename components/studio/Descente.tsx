'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Bouton } from '@/components/Bouton'
import { Titre } from '@/components/Titre'
import { descente as T } from '@/content/studio-page'
import type { Lang } from '@/lib/i18n'
import { borner, useImage, useReduit } from '@/lib/mouvement'
import { jouer } from '@/lib/son'
import { cours } from './cours'
import s from './Descente.module.css'

/** Les cinq étages d'un projet. La rivière est une seule courbe, qui descend avec le défilement et s'arrête à la vanne tant qu'on ne l'ouvre pas. */
export function Descente({ lang }: { lang: Lang }) {
  const tour = useRef<HTMLDivElement>(null), haut = useRef<SVGGElement>(null), reduit = useReduit()
  const [t, setT] = useState({ w: 0, h: 0, haut: '', bas: '', vanneY: 0 }), [ouverte, setOuverte] = useState(false)

  useEffect(() => {
    const el = tour.current!
    const mesurer = () => {
      const r = el.getBoundingClientRect(), P = [...el.querySelectorAll('[data-passage]')].map(e => { const q = e.getBoundingClientRect(); return [Math.round(q.left + q.width / 2 - r.left), Math.round(q.top + q.height / 2 - r.top)] as [number, number] })
      const v = P.length - 2 // la vanne est à l'avant-dernier passage
      const pli = r.width < 860 ? .84 : .52 // au téléphone, elle traverse d’un coup, entre deux textes
      setT({ w: r.width, h: r.height, haut: cours(P.slice(0, v + 1), pli), bas: cours(P.slice(v), pli), vanneY: P[v][1] })
    }
    mesurer()
    const ro = new ResizeObserver(mesurer); ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useImage(tour, () => {
    const p = reduit ? 1 : borner((innerHeight * .74 - tour.current!.getBoundingClientRect().top) / Math.max(1, t.vanneY))
    haut.current?.style.setProperty('--p', (1 - p).toFixed(4))
  })
  const basculer = () => { setOuverte(!ouverte); jouer(ouverte ? 'pierre' : 'vague') }

  const pres = { '--p': .09 } as CSSProperties
  const objets = [
    <div key={0} className={`par ${s.notes}`} style={pres}><h4>{T.notesTitre[lang]}</h4><ul>{T.notes[lang].map(n => <li key={n}>{n}</li>)}</ul></div>,
    <svg key={1} className={`par ${s.plan}`} style={pres} viewBox="0 0 520 320" role="img" aria-label={T.plan[lang]}>
      <g fill="none" stroke="currentColor" strokeWidth="3"><path d="M10 10H245V310H10ZM10 44H245M28 74H150V128H28ZM28 146H227M28 164H227M28 182H170M28 210H118V290H28ZM137 210H227V290H137ZM170 74H227V128H170Z" /><path d="M28 74L150 128M150 74L28 128M170 74L227 128M227 74L170 128" strokeWidth="1.5" /></g>
      <path d="M275 10H510V310H275Z" fill="var(--nuit)" /><path d="M275 10H510V150C450 190 430 90 370 130S310 190 275 150Z" fill="var(--cuivre)" /><path d="M293 60H430V82H293ZM293 90H390V112H293Z" fill="var(--nuit)" /><path d="M293 196H492V204H293ZM293 214H470V222H293ZM293 250H400V286H293Z" fill="var(--chaux)" />
    </svg>,
    <svg key={2} className={`par ${s.chantier}`} style={pres} viewBox="0 0 520 330" role="img" aria-label={T.chantier[lang]}>
      <path d="M4 4H516V326H4Z" fill="var(--ecume)" stroke="currentColor" strokeWidth="4" /><path d="M4 44H516M24 24H40M52 24H68M96 14H420V34H96Z" fill="none" stroke="currentColor" strokeWidth="3" />
      <g className={s.blocs}><path d="M24 64H330V170H24Z" /><path d="M342 64H496V170H342Z" /><path d="M24 182H168V306H24Z" /><path d="M180 182H330V306H180Z" /></g>
      <path d="M342 182H496V306H342Z" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="10 8" />
    </svg>,
    null, null,
  ]
  return (
    <section className={s.descente} data-theme="vert" data-ouverte={ouverte || undefined}>
      <svg className={s.creneaux} viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V0H150V40H300V0H450V40H600V0H750V40H900V0H1050V40H1200V0H1350V40H1440V90Z" /></svg>
      <div className={s.tete}><Titre taille="geant">{T.titre[lang]}</Titre><p className="chapo">{T.chapo[lang]}</p></div>
      <div ref={tour} className={s.tour}>
        <i className={s.source} data-passage="" />
        <svg className={s.riviere} width={t.w} height={t.h} aria-hidden="true">
          <path d={t.bas} className={s.lit} />
          <g ref={haut} className={s.haut}><path d={t.haut} pathLength={1} />{[0, 1, 2].map(i => <path key={i} d={t.haut} className={s.filets} />)}</g>
          <g className={s.bas}><path d={t.bas} pathLength={1} />{[0, 1, 2].map(i => <path key={i} d={t.bas} className={s.filets} />)}</g>
        </svg>
        <ol>
          {T.etapes.map((e, i) => (
            <li key={i} className={s.etage}>
              <div className={s.nous}><h3>{e.verbe[lang]}</h3><p>{e.nous[lang]}</p></div>
              <div className={s.vous}>
                {objets[i]}
                <p><strong>{T.voyez[lang]}</strong> {e.vous[lang]}</p>
                {i === 3 && <div className={s.commande}><Bouton grand onClick={basculer} aria-pressed={ouverte}>{(ouverte ? T.refermer : T.ouvrir)[lang]}</Bouton><p aria-live="polite">{(ouverte ? T.ouverte : T.fermee)[lang]}</p></div>}
              </div>
              <span className={s.dalle} aria-hidden="true"><i data-passage="" />{i === 3 && <b />}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
