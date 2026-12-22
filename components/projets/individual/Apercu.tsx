'use client'
import type { Lang } from '@/lib/i18n'
import { Accordeon } from './Accordeon'
import { anybody } from './police'
import { textes } from './textes'
import s from './Apercu.module.css'

/** Le nom en accordéon, sur la feuille réglée : ses lettres s'ouvrent l'une après l'autre, ou sous le doigt. */
export default function Apercu({ lang, actif }: { lang: Lang; actif: boolean }) {
  return <div className={`${anybody.variable} ${s.apercu}`}><Accordeon mots={textes[lang].ouverture.mots} actif={actif} boucle /></div>
}
