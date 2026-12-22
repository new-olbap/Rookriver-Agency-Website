'use client'
import dynamic from 'next/dynamic'
import { useMemo, useRef, type CSSProperties } from 'react'
import { horizon, type Plan } from '@/components/tour/cadrage'
import { creerEtat } from '@/components/tour/etat'
import { Repli } from '@/components/tour/Repli'
import { coulisses } from '@/content/coulisses'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, melanger, useProgression } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { Titre } from '../Titre'
import s from './Maree.module.css'

const IMAGE = <Repli nom="coulisses" part={.6} partEtroit={.7} sx={.46} />
const Vue = dynamic(() => import('@/components/tour/Vue'), { ssr: false, loading: () => IMAGE })
const T = coulisses.maree
/** Au-dessus de cette hauteur la tour est finie ; en dessous, on ne voit que ses triangles. C'est aussi le niveau du lac à marée haute. */
const LIGNE = 4.55, BASSE = .06
const LARGE = { z: 23, sx: .46, sy: horizon(.6), tour: .5 }, ETROIT = { z: 42, sx: 0, sy: horizon(.7), tour: .5 }

/** Le défilement fait descendre le lac. `chiffres` : mesurés sur le fichier de la tour quand le site est construit. */
export function Maree({ lang, chiffres }: { lang: Lang; chiffres: string[] }) {
  const cadre = useRef<HTMLElement>(null), { webgl, reduit, pret } = usePrefs(), plat = pret && (!webgl || reduit)
  const etat = useMemo(() => { const e = creerEtat(); e.u.uCoupe.value = LIGNE; return e }, []), plan = useRef<Plan>({ x: 0, h: 4.1, fov: 26, niveau: BASSE, ...LARGE })
  const m = useRef({ p: 0, depuis: 0 })
  useProgression(cadre, p => { m.current.p = p; cadre.current!.style.setProperty('--q', borner(p / .92).toFixed(4)) }, 'collant')
  // l'image fixe montre la marée basse : à l'arrivée de la 3D, la mer monte, puis le défilement la fait redescendre
  const image = (_: number, dt: number) => {
    const { p } = m.current, c = innerWidth / innerHeight < .85 ? ETROIT : LARGE; m.current.depuis += Math.min(dt, .05)
    const k = reduit ? 1 : Math.max(lisser(.04, .8, p), 1 - lisser(.5, 3.4, m.current.depuis))
    Object.assign(plan.current, c, { niveau: melanger(LIGNE, BASSE, k), h: melanger(2.4, 4.1, k), tour: c.tour + (reduit ? .3 : p * 1.1), z: c.z + 2 * k })
  }
  return (
    <section ref={cadre} className={s.maree} data-theme="ciel" data-plat={plat || undefined}>
      <div className={s.colle}>
        <div className={s.monde}><Vue etat={etat} plan={plan} vitesse={6} image={image} trame immediat etiquette={T.scene[lang]} repli={IMAGE} /></div>
        <header className={s.tete}>
          <Titre niveau={1} taille={1} sortie={false}>{T.titre[lang]}</Titre>
          <p className="chapo">{(plat && !webgl ? T.fige : T.chapo)[lang]}</p>
        </header>
        <ol className={s.faits}>{T.faits.map((f, i) => <li key={f.t.fr} style={{ '--i': i } as CSSProperties}><strong>{chiffres[i]}</strong> <b>{f.t[lang]}</b><p>{f.p[lang]}</p></li>)}</ol>
      </div>
    </section>
  )
}
