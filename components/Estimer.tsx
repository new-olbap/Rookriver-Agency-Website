'use client'
import { useSyncExternalStore } from 'react'
import { ui } from '@/content/interface'
import { useIci } from '@/lib/contexte'
import { Bouton } from './Bouton'

const garde = () => { try { return !!localStorage.getItem('rr-tour') } catch { return false } }
const suivre = (f: () => void) => { addEventListener('rr-effacer', f); return () => removeEventListener('rr-effacer', f) }

/** L'appel principal. Il propose de reprendre quand une estimation attend déjà sur cet appareil. */
export function Estimer(p: { grand?: boolean }) {
  const { lang } = useIci(), attend = useSyncExternalStore(suivre, garde, () => false)
  return <Bouton vers="configurateur" {...p}>{ui[attend ? 'reprendre' : 'estimer'][lang]}</Bouton>
}
