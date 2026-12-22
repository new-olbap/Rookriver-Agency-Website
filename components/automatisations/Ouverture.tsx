'use client'
import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Bouton } from '@/components/Bouton'
import { horizon, meler, surEtage, type Plan } from '@/components/tour/cadrage'
import { creerEtat } from '@/components/tour/etat'
import { Repli } from '@/components/tour/Repli'
import { ouverture as T } from '@/content/automatisations'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, suivre, useImage, useProgression } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { Porteur } from './Porteur'
import { Volant } from './Volant'
import s from './Ouverture.module.css'

const LARGE = { part: .6, debut: surEtage(0, { z: 11.6, sx: .62, part: .6, tour: .2 }) }
const ETROIT = { part: .25, debut: surEtage(0, { z: 15, sx: .06, part: .25, tour: .2 }) }
const IMAGE = <Repli nom="automatisations" part={LARGE.part} partEtroit={ETROIT.part} sx={LARGE.debut.sx} sxEtroit={ETROIT.debut.sx} />
const Vue = dynamic(() => import('@/components/tour/Vue'), { ssr: false, loading: () => IMAGE })
const TOUR = Math.PI * 2.5 // un tour et quart pour ouvrir en grand

/** La vanne règle la machinerie, la conduite et le porteur. En défilant, la caméra descend au ras de l'eau : on la suit jusqu'aux bassins. */
export function Ouverture({ lang, prix, court }: { lang: Lang; prix: ReactNode; court: string }) {
  const cadre = useRef<HTMLElement>(null), etat = useMemo(() => { const e = creerEtat(); e.ouverture[0] = 1.7; e.vanne = 0; return e }, [])
  const plan = useRef<Plan>({ ...LARGE.debut }), { webgl, reduit, pret } = usePrefs(), plat = pret && (!webgl || reduit)
  const cible = useRef(0), vanne = useRef({ v: 0 }), roue = useRef<HTMLDivElement>(null), geste = useRef({ angle: 0, parcours: 0, tient: false }), [but, setBut] = useState(0), [touche, setTouche] = useState(false)

  const cadrer = (p: number) => {
    const c = innerWidth / innerHeight < .85 ? ETROIT : LARGE, k = lisser(.05, .95, p)
    Object.assign(plan.current, meler(c.debut, { ...c.debut, h: .55, z: c.debut.z * .86, sy: horizon(c.part - .2) }, k))
    cadre.current!.style.setProperty('--horizon', `${((1 - plan.current.sy) / 2 * 100).toFixed(2)}%`); cadre.current!.style.setProperty('--p', k.toFixed(4))
  }
  // à plat, la section ne fait qu'un écran : l'avancement passerait de 0 à 1 au premier pixel
  useProgression(cadre, p => cadrer(plat ? 0 : p), 'collant')
  useEffect(() => { if (plat) cadrer(0) }, [plat])
  useImage(cadre, (_, dt) => {
    const k = vanne.current
    if (Math.abs(k.v - but) < 1e-4) k.v = but; else k.v = reduit ? but : suivre(k.v, but, geste.current.tient ? 18 : 4, dt)
    etat.vanne = k.v; const v = k.v.toFixed(4); cadre.current!.style.setProperty('--v', v); return v
  })

  const regler = (v: number) => { const n = borner(v), a = cible.current; if (Math.floor(n * 8) !== Math.floor(a * 8)) jouer('cuivre'); if (n === 1 && a < 1) jouer('vague'); cible.current = n; setBut(n); setTouche(true) }
  const angle = (e: PointerEvent) => { const r = roue.current!.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) }
  const prendre = (e: PointerEvent) => { roue.current!.setPointerCapture(e.pointerId); geste.current = { angle: angle(e), parcours: 0, tient: true } }
  const tourner = (e: PointerEvent) => {
    const g = geste.current; if (!g.tient) return
    const a = angle(e); let d = a - g.angle; g.angle = a
    if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2
    g.parcours += Math.abs(d); regler(cible.current + d / TOUR)
  }
  // un simple toucher ouvre ou ferme : le geste circulaire n'est jamais obligatoire
  const lacher = () => { const g = geste.current; if (g.tient && g.parcours < .06) regler(but > .5 ? 0 : 1); g.tient = false }
  const clavier = (e: KeyboardEvent) => {
    const pas = ({ ArrowRight: .1, ArrowUp: .1, ArrowLeft: -.1, ArrowDown: -.1, PageUp: .25, PageDown: -.25, Home: -1, End: 1, Enter: but > .5 ? -1 : 1, ' ': but > .5 ? -1 : 1 } as Record<string, number>)[e.key]
    if (pas) { e.preventDefault(); regler(but + pas) }
  }
  const dit = (but < .15 ? T.fermee : but < .75 ? T.entre : T.ouverte)[lang]
  return (
    <section ref={cadre} className={s.ouverture} data-theme="ciel" data-plat={plat ? '' : undefined} data-coule={but > .05 || undefined}>
      <div className={s.colle}>
        <div className={s.monde}><Vue etat={etat} plan={plan} vitesse={7} etiquette={T.scene[lang]} repli={IMAGE} /></div>
        <h1 className={s.titre}>
          <span className="vh">{[...T.porter[lang], ...T.ouvrir[lang]].join(' ')}</span>
          <span className={s.porter} aria-hidden="true">{T.porter[lang].map(l => <span key={l}>{l}</span>)}</span>
          <Porteur vanne={vanne} />
          <span className={s.ouvrir} aria-hidden="true">{T.ouvrir[lang].map(l => <span key={l}>{l}</span>)}</span>
        </h1>
        <div className={s.dit}>
          <p className={s.long}>{T.chapo[lang]}</p><p className={s.court}>{court}</p>
          <div className={s.actions}><Bouton vers="configurateur" suite="?quoi=automatisation">{T.estimer[lang]}</Bouton><a href="#essai">{T.essayer[lang]}</a></div>
        </div>
        <div className={s.commande}>
          <span className={s.conduite} aria-hidden="true"><i /></span>
          <div ref={roue} className={s.roue} data-libre={touche ? undefined : ''} role="slider" tabIndex={0} aria-label={T.vanne[lang]} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(but * 100)} aria-valuetext={dit} aria-describedby="vanne-aide" data-curseur={T.vanne[lang]}
            onPointerDown={prendre} onPointerMove={tourner} onPointerUp={lacher} onPointerCancel={() => { geste.current.tient = false }} onKeyDown={clavier}><Volant /></div>
          <p className={s.etat}>{touche ? dit : T.tournez[lang]}<span id="vanne-aide" className="vh">{T.aide[lang]}</span></p>
        </div>
        <div className={s.prix}>{prix}</div>
      </div>
    </section>
  )
}
