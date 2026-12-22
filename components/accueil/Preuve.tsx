'use client'
import { useEffect, useRef, useState } from 'react'
import { preuve as T } from '@/content/accueil'
import type { Lang } from '@/lib/i18n'
import { animer, useReduit } from '@/lib/mouvement'
import { Bouton } from '../Bouton'
import { demonter } from '../Demontage'
import { Section } from '../Eau'
import { Lien } from '../Lien'
import { Titre } from '../Titre'
import s from './Preuve.module.css'

type Mesures = Record<keyof typeof T.mesures, number | null>
const UNITE = { affichage: ['s', 's'], poids: ['Mo', 'MB'], images: ['', ''], sauts: ['', ''], tiers: ['', ''], cookies: ['', ''] }

/** Six vrais compteurs. Tout vient des interfaces de mesure du navigateur ; une mesure indisponible est dite telle. */
export function Preuve({ lang }: { lang: Lang }) {
  const bloc = useRef<HTMLDivElement>(null)
  const [m, setM] = useState<Mesures>({ affichage: null, poids: null, images: null, sauts: null, tiers: null, cookies: null })
  const reduit = useReduit()
  useEffect(() => {
    let sauts = 0, images = 0, depuis = 0, stop: (() => void) | null = null, minuteur = 0
    const voir = new PerformanceObserver(l => { for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) sauts += e.value })
    const saitVoir = PerformanceObserver.supportedEntryTypes?.includes('layout-shift')
    if (saitVoir) voir.observe({ type: 'layout-shift', buffered: true })
    const lire = () => {
      const r = performance.getEntriesByType('resource') as PerformanceResourceTiming[], nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
      const t = performance.now(), ips = depuis ? images / ((t - depuis) / 1000) : null; images = 0; depuis = t
      setM(a => ({
        affichage: (performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? NaN) / 1000 || null,
        poids: r.reduce((n, e) => n + e.transferSize, nav?.transferSize ?? 0) / 1048576,
        images: ips ? Math.round(ips) : a.images, sauts: saitVoir ? sauts : null,
        tiers: r.filter(e => new URL(e.name, location.href).protocol.startsWith('http') && new URL(e.name, location.href).origin !== location.origin).length,
        cookies: document.cookie ? document.cookie.split(';').length : 0,
      }))
    }
    // on ne mesure que lorsque les compteurs sont à l'écran
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stop) { depuis = 0; images = 0; lire(); stop = animer(() => { images++ }); minuteur = window.setInterval(lire, 1000) }
      else if (!e.isIntersecting && stop) { stop(); stop = null; clearInterval(minuteur) }
    }, { rootMargin: '15%' })
    io.observe(bloc.current!)
    return () => { io.disconnect(); voir.disconnect(); stop?.(); clearInterval(minuteur) }
  }, [])

  return (
    <Section theme="nuit" eau className={s.preuve}>
      <div className={s.tete}>
        <Titre taille={1}>{T.titre[lang]}</Titre>
        <p className="chapo">{T.texte[lang]}</p>
      </div>
      <div ref={bloc} className={s.rang}>
        {(Object.keys(T.mesures) as (keyof Mesures)[]).map((k, i) => {
          const v = m[k], dec = k === 'images' || k === 'tiers' || k === 'cookies' ? 0 : k === 'sauts' ? 3 : 2
          const texte = v === null ? T.attente[lang] : v.toLocaleString(lang, { minimumFractionDigits: dec, maximumFractionDigits: dec }), unite = UNITE[k][lang === 'fr' ? 0 : 1]
          return (
            <dl key={k} className={s.compteur} style={{ '--i': i } as React.CSSProperties}>
              <dt>{T.mesures[k][lang]}</dt>
              <dd><span className="vh">{texte}{v !== null && unite && ` ${unite}`}</span>
                <span className={s.cadran} aria-hidden="true">
                  {v === null ? <em>{texte}</em> : <span className={s.fenetre}>{[...texte].map((c, j) => /\d/.test(c) ? <span key={j} className={s.roue}><b style={{ translate: `0 ${+c * -1.25}em` }}>0123456789</b></span> : <i key={j}>{c}</i>)}</span>}
                  {v !== null && unite && <small>{unite}</small>}
                  <svg className={s.etoile} viewBox="-10 -10 20 20" style={{ animationPlayState: reduit ? 'paused' : 'running' }}><path d="M0-9 2-3 8-5 4 0 8 5 2 3 0 9-2 3-8 5-4 0-8-5-2-3Z" /></svg>
                </span>
              </dd>
            </dl>
          )
        })}
      </div>
      <div className={s.suite}>
        <Bouton grand onClick={demonter}>{T.demonter[lang]}</Bouton>
        <Lien vers="coulisses">{T.coulisses[lang]}</Lien>
        <Lien vers="labo">{T.labo[lang]}</Lien>
      </div>
    </Section>
  )
}
