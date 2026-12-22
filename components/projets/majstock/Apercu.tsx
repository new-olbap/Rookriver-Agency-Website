'use client'
import type { PointerEvent } from 'react'
import type { Lang } from '@/lib/i18n'
import { Quai } from './Quai'
import { epaules, lisible, pochoir } from './police'
import e from './Etude.module.css'
import s from './Apercu.module.css'

/** Le tapis accélère quand on s'approche. */
const allure = (x: number) => (ev: PointerEvent<HTMLElement>) => ev.currentTarget.getAnimations({ subtree: true }).forEach(a => a.updatePlaybackRate(x))

/** La vignette est un morceau du vrai dépôt : mêmes cartons, mêmes étiquettes, même tapis. */
export default function Apercu({ lang, actif }: { lang: Lang; actif: boolean }) {
  return <div className={`${pochoir.variable} ${epaules.variable} ${lisible.variable} ${e.monde} ${e.kraft} ${s.apercu}`} onPointerEnter={allure(3)} onPointerLeave={allure(1)} onPointerCancel={allure(1)}>
    <div className={s.cadre}><span className={s.nom} aria-hidden="true"><b>MAJ</b><b>STOCK</b></span><Quai lang={lang} actif={actif} className={s.quai} /></div>
  </div>
}
