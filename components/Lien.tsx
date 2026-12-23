'use client'
import Link from 'next/link'
import type { ComponentProps, MouseEvent, ReactNode } from 'react'
import { href, type Route } from '@/content/routes'
import type { Lang } from '@/lib/i18n'
import { useIci } from '@/lib/contexte'
import { dejaLa, useAller, type Passage } from '@/lib/navigation'
import { statique } from '@/lib/statique'
import s from './Lien.module.css'

type Props = Omit<ComponentProps<typeof Link>, 'href'> & {
  vers: Route
  slug?: string
  /** ce qui suit l'adresse : ?a=b ou #ancre */
  suite?: string
  langue?: Lang
  passage?: Passage
  /** 'eau' : souligné par une ligne d'eau, dans le texte ; 'nav' : la ligne n'apparaît qu'au survol ; 'nu' : aucun habillage */
  trait?: 'eau' | 'nav' | 'nu'
  children: ReactNode
}

// un visiteur qui économise ses données ne télécharge que les pages qu'il ouvre
const econome = typeof window !== 'undefined' && !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData

/** Lien interne : on donne une page, pas une URL. Clic simple = passage d'eau ; Ctrl, molette ou clavier gardent leur sens natif. */
export function Lien({ vers, slug, suite = '', langue, passage = 'eau', trait = 'eau', className = '', onClick, ...p }: Props) {
  const { lang } = useIci()
  const aller = useAller()
  const url = href(langue ?? lang, vers, slug) + suite
  const clic = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return
    if (statique && vers === 'labo' && !suite && dejaLa(url) && location.search) { e.preventDefault(); return location.assign(e.currentTarget.href) } // sans serveur, rien ne dit à la page que son adresse a changé : on la recharge
    if (dejaLa(url)) return // ancre ou paramètre dans la page : comportement natif
    e.preventDefault()
    aller(url, passage)
  }
  return <Link href={url} hrefLang={langue} className={`${trait === 'nu' ? '' : s.eau} ${trait === 'nav' ? s.nav : ''} ${className}`} onClick={clic} prefetch={econome ? false : null} {...p} />
}
