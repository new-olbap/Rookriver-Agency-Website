'use client'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const Coulee = dynamic(() => import('./Coulee'), { ssr: false })
export const couler = () => dispatchEvent(new Event('rr-couler'))

/** Mode créatif caché : taper « cuivre » n'importe où, et le pointeur verse du métal en fusion sur la page. */
export function Fonderie() {
  const [actif, setActif] = useState(false)
  useEffect(() => {
    let tape = ''
    const ouvrir = () => setActif(true)
    const touche = (e: KeyboardEvent) => {
      if (e.key?.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.('input, textarea, select')) return
      tape = (tape + e.key.toLowerCase()).slice(-6)
      if (tape === 'cuivre' || tape === 'copper') ouvrir()
    }
    addEventListener('rr-couler', ouvrir); addEventListener('keydown', touche)
    return () => { removeEventListener('rr-couler', ouvrir); removeEventListener('keydown', touche) }
  }, [])
  return actif && <Coulee fermer={() => setActif(false)} />
}
