'use client'
import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { Bouton } from '@/components/Bouton'
import { horizon, meler, surEtage, type Plan } from '@/components/tour/cadrage'
import { creerEtat } from '@/components/tour/etat'
import { Repli } from '@/components/tour/Repli'
import { ouverture as T } from '@/content/sites'
import type { Lang } from '@/lib/i18n'
import { lisser, useProgression } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import s from './Ouverture.module.css'

const LARGE = { part: .56, debut: surEtage(2, { z: 8.8, sx: .6, part: .56, tour: .16 }), fin: { x: 0, h: 1.35, z: 25, fov: 30, sx: .5, sy: horizon(.7), tour: .5, niveau: .35 } }
const ETROIT = { part: .315, debut: surEtage(2, { z: 14.6, part: .315, tour: .16 }), fin: { ...LARGE.fin, z: 37, sx: .1, sy: horizon(.455) } }
const IMAGE = <Repli nom="sites" part={LARGE.part} partEtroit={ETROIT.part} sx={LARGE.debut.sx} />
const Vue = dynamic(() => import('@/components/tour/Vue'), { ssr: false, loading: () => IMAGE })

/** L'atelier est ouvert, une page s'y monte. En défilant, la caméra recule, l'étage se referme et la tour tient debout à côté du dernier mot. */
export function Ouverture({ lang, prix }: { lang: Lang; prix: ReactNode }) {
  const cadre = useRef<HTMLElement>(null), etat = useMemo(() => { const e = creerEtat(); e.ouverture[2] = 1.7; return e }, [])
  const plan = useRef<Plan>({ ...LARGE.debut }), { webgl, reduit, pret } = usePrefs(), plat = pret && (!webgl || reduit)
  const cadrer = (p: number) => {
    const c = innerWidth / innerHeight < .85 ? ETROIT : LARGE, k = lisser(.08, .82, p)
    Object.assign(plan.current, meler(c.debut, c.fin, k)); etat.ouverture[2] = 1.7 * (1 - lisser(.1, .6, p))
    cadre.current!.style.setProperty('--horizon', `${((1 - plan.current.sy) / 2 * 100).toFixed(2)}%`)
    cadre.current!.style.setProperty('--p', lisser(.04, .75, p).toFixed(4))
  }
  // à plat, la section ne fait qu'un écran : l'avancement passerait de 0 à 1 au premier pixel
  useProgression(cadre, p => cadrer(plat ? 0 : p), 'collant')
  useEffect(() => { if (plat) cadrer(0) }, [plat])
  const lignes = T.h1[lang].split('\n')
  return (
    <section ref={cadre} className={s.ouverture} data-theme="ciel" data-plat={plat ? '' : undefined}>
      <div className={s.colle}>
        <div className={s.monde}><Vue etat={etat} plan={plan} vitesse={7} etiquette={T.scene[lang]} repli={IMAGE} /></div>
        <h1 className={s.titre}><span className="vh">{lignes.join(' ')}</span><span aria-hidden="true">{lignes.map((l, i) => <span key={l} className={i === lignes.length - 1 ? s.debout : s.ligne} style={{ '--i': i } as React.CSSProperties}>{l}</span>)}</span></h1>
        <div className={s.dit}>
          <p className={s.chapo}>{T.chapo[lang]}</p>
          <div className={s.actions}><Bouton vers="configurateur" suite="?quoi=site">{T.estimer[lang]}</Bouton><a href="#essai">{T.essayer[lang]}</a></div>
        </div>
        <div className={s.prix}>{prix}</div>
      </div>
    </section>
  )
}
