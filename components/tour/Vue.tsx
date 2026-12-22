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
    const k = m.current, but = plan.current, p = k.p ??= { ...but }, d = Math.min(dt, .1), v = reduit() ? 1e3 : vitesse
    for (const c in but) p[c as keyof Plan] = suivre(p[c as keyof Plan], but[c as keyof Plan], v, d)
    k.px = suivre(k.px, pointeur.nx, 2.2, d); k.py = suivre(k.py, pointeur.ny, 2.2, d)
    etat.u.uNiveau.value = p.niveau; etat.tour = p.tour
    const f = p.z / 25; cadrer(s.camera, p, k.px * 1.1 * f, k.py * .35 * f)
  }, -2)
  return null
}

/** La tour prête à poser dans une page : on modifie `etat` et `plan.current`, la scène suit en douceur. `image` est appelée à chaque image.
 *  À charger avec next/dynamic, ssr: false. */
export default function Vue({ etat, plan, vitesse = 3, image, lac = true, tactile = true, trame, etiquette, repli, immediat, quandPrete, children }: { etat: Etat; plan: RefObject<Plan>; vitesse?: number; image?: (t: number, dt: number) => void; lac?: boolean; tactile?: boolean; trame?: boolean; etiquette: string; repli?: ReactNode; immediat?: boolean; quandPrete?: () => void; children?: ReactNode }) {
  habiller(etat)
  const rides = useMemo(() => new Rides(), []), patine = useMemo(() => new Patine(), []), palier = usePrefs(p => p.palier), ombres = palier === 'cinema' ? 2048 : palier === 'equilibre' ? 1024 : 0
  return (
    <Scene etiquette={etiquette} repli={repli} immediat={immediat} toujours quandPrete={quandPrete} shadows={ombres ? { type: 1 } : false}>
      <Cadreur {...{ plan, etat, vitesse, image }} />
      <Ciel etat={etat} ombres={ombres} />
      <Tour etat={etat} patine={patine} ombres={ombres > 0} tactile={tactile} trame={trame} />
      {lac && <Lac etat={etat} rides={rides} reflet={palier === 'cinema' ? .75 : palier === 'equilibre' ? .5 : .3} />}
      {children}
    </Scene>
  )
}
