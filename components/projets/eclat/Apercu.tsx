'use client'
import type { Lang } from '@/lib/i18n'
import { notes } from './notes'
import { ysabeau } from './police'
import { Vitrine } from './Vitrine'

export default function Apercu({ lang, actif }: { lang: Lang; actif: boolean }) {
  return <div className={ysabeau.variable} style={{ height: '100%' }}><Vitrine mot={notes[0].mot[lang]} mur="ÉCLAT" actif={actif} /></div>
}
