'use client'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { Scene } from '@/components/scene/Scene'
import { pointeur, suivre } from '@/lib/mouvement'
import { usePrefs, reduit } from '@/lib/prefs'
import { cadrer, type Plan } from './cadrage'
import { Ciel } from './Ciel'
import type { Etat } from './etat'
import { habiller } from './habiller'
import { Lac, Rides } from './Lac'
import { Patine } from './patine'
import { Tour } from './Tour'

function Cadreur({ plan, etat, vitesse, image }: { plan: RefObject<Plan>; etat: Etat; vitesse: number; image?: (t: number, dt: number) => void }) {
  const m = useRef({ p: null as Plan | null, px: 0, py: 0 })
  useFrame((s, dt) => {
    image?.(s.clock.elapsedTime, dt)
    const k = m.current, but = plan.current, p = k.p ??= { ...but }, d = Math.min(dt, .1), fixe = reduit(), v = fixe ? 1e3 : vitesse
    for (const c in but) p[c as keyof Plan] = suivre(p[c as keyof Plan], but[c as keyof Plan], v, d)
    k.px = fixe ? 0 : suivre(k.px, pointeur.nx, 2.2, d); k.py = fixe ? 0 : suivre(k.py, pointeur.ny, 2.2, d)
    etat.u.uNiveau.value = p.niveau; etat.tour = p.tour
    const f = p.z / 25; cadrer(s.camera, p, k.px * 1.1 * f, k.py * .35 * f)
  }, -2)
  return null
}

/** La tour prête à poser dans une page : on modifie `etat` et `plan.current`, la scène suit en douceur. `image` est appelée à chaque image.
 *  À charger avec next/dynamic, ssr: false. */
export default function Vue({ etat, plan, vitesse, image, trame, etiquette, repli, quandPrete, children }: { etat: Etat; plan: RefObject<Plan>; vitesse: number; image?: (t: number, dt: number) => void; trame?: boolean; etiquette: string; repli?: ReactNode; quandPrete?: () => void; children?: ReactNode }) {
  habiller(etat)
  const rides = useMemo(() => new Rides(), []), patine = useMemo(() => new Patine(), []), palier = usePrefs(p => p.palier), ombres = palier === 'cinema' ? 2048 : palier === 'equilibre' ? 1024 : 0
  return (
    <Scene etiquette={etiquette} repli={repli} toujours quandPrete={quandPrete} shadows={ombres ? { type: 1 } : false}>
      <Cadreur {...{ plan, etat, vitesse, image }} />
      <Ciel etat={etat} ombres={ombres} />
      <Tour etat={etat} patine={patine} ombres={ombres > 0} trame={trame} />
      <Lac etat={etat} rides={rides} reflet={palier === 'cinema' ? .75 : palier === 'equilibre' ? .5 : .3} />
      {children}
    </Scene>
  )
}
