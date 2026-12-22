'use client'
import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { Scene } from '@/components/scene/Scene'
import { useImage } from '@/lib/mouvement'
import * as THREE from 'three'
import { Regie, Sol, Voiture } from './Voiture'
import { ambiance, piste } from './monde'
import { laques } from './options'

export default function Etude({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null), [vue, setVue] = useState('piste'), [jantes, setJantes] = useState<'lune' | 'turbine' | 'bras'>('turbine')
  useEffect(() => { Object.assign(window, { piste, setVue, setJantes }) }, [])
  useImage(ref, (_, dt) => {
    piste.v += (piste.cible - piste.v) * Math.min(1, dt * 3); piste.s += piste.v * 60 * dt
    const a = ambiance(piste.h), el = ref.current!, h = (piste.horizon * 100).toFixed(2)
    el.style.background = `linear-gradient(${a.zen}, ${a.mi} ${+h * .6}%, ${a.hor} ${h}%, ${a.hor} ${h}%, ${a.mi} ${+h * 1.4}%, ${a.zen} ${+h * 2}%)`
  })
  return <section data-theme="chaux" style={{ height: '200vh' }} lang={lang}><div ref={ref} style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'clip' }}>
    <Scene immediat gl={{ toneMapping: THREE.NeutralToneMapping }} camera={{ position: [6, .6, 15], fov: 21 }}>
      <Regie config={{ laque: laques[0], jantes }} vue={vue} /><Sol /><Voiture config={{ laque: laques[0], jantes }} />
    </Scene>
  </div></section>
}
