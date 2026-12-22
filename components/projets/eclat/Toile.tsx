'use client'
import type { RefObject } from 'react'
import { Scene } from '@/components/scene/Scene'
import type { Lang } from '@/lib/i18n'
import { Flacon, type Etat } from './Flacon'
import { Repli } from './Repli'
import { banc as t } from './textes'
import s from './Banc.module.css'

/** À part : la page s'affiche et répond avant l'arrivée du moteur 3D. */
export default function Toile({ lang, etat }: { lang: Lang; etat: RefObject<Etat> }) {
  return <Scene immediat className={s.toile} etiquette={t.scene[lang]} repli={<Repli lang={lang} />}><Flacon etat={etat} /></Scene>
}
