'use client'
import type { Lang } from '@/lib/i18n'
import { Enseigne } from './Enseigne'
import { police } from './polices'
import s from './Apercu.module.css'

export default function Apercu({ lang, actif }: { lang: Lang; actif: boolean }) {
  return <div className={`${s.apercu} ${police.variable}`}><div className={s.cadre}><div className={s.point}><Enseigne lang={lang} actif={actif} point /></div></div></div>
}
