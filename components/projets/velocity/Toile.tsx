'use client'
import type { ReactNode } from 'react'
import { NeutralToneMapping } from 'three'
import { Scene } from '@/components/scene/Scene'
import type { Config } from './options'
import { Bord, Regie, Sol, Voiture, type NomVue } from './Voiture'
import s from './velocity.module.css'

/** À part : la page s'affiche et répond avant l'arrivée du moteur 3D. */
export default function Toile({ config, vue, etiquette, repli, quandPrete }: { config: Config; vue: NomVue; etiquette: string; repli: ReactNode; quandPrete: () => void }) {
  return (
    <Scene immediat toujours quandPrete={quandPrete} className={s.toile} etiquette={etiquette} repli={repli} gl={{ toneMapping: NeutralToneMapping }} camera={{ position: [6, .6, 15], fov: 21 }}>
      <Regie config={config} vue={vue} /><Sol /><Bord /><Voiture config={config} />
    </Scene>
  )
}
