'use client'
import { useState } from 'react'
import { useIci } from '@/lib/contexte'
import { oublierPrefs } from '@/lib/prefs'
import { Bouton } from './Bouton'

/** Tout ce que le site retient est sur l'appareil du visiteur : il peut l'effacer d'un geste. */
export function Traces() {
  const { lang } = useIci()
  const [fait, setFait] = useState(false)
  const effacer = () => {
    oublierPrefs()
    try { Object.keys(localStorage).filter(k => k.startsWith('rr-')).forEach(k => localStorage.removeItem(k)) } catch { /* stockage interdit : rien n'est gardé */ }
    dispatchEvent(new Event('rr-effacer'))
    setFait(true)
  }
  return <Bouton genre="nu" onClick={effacer} aria-live="polite">{fait ? (lang === 'fr' ? 'Vos traces sont effacées' : 'Your traces are erased') : lang === 'fr' ? 'Effacer mes traces' : 'Erase my traces'}</Bouton>
}
