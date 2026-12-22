'use client'
import dynamic from 'next/dynamic'
import { useMemo, useRef } from 'react'
import { surEtage, type Plan } from '@/components/tour/cadrage'
import { creerEtat } from '@/components/tour/etat'
const Vue = dynamic(() => import('@/components/tour/Vue'), { ssr: false })
export function Essai() {
  const etat = useMemo(creerEtat, []), q = new URLSearchParams(typeof location === 'undefined' ? '' : location.search), i = +(q.get('i') ?? 0)
  const plan = useRef<Plan>(surEtage(i, { z: +(q.get('z') ?? 9), sx: +(q.get('sx') ?? 0), part: +(q.get('part') ?? .5), tour: +(q.get('tour') ?? .2) }))
  etat.ouverture[i] = +(q.get('de') ?? 1.7)
  return <div data-theme="ciel" style={{ height: '100vh', background: 'linear-gradient(var(--ciel-haut), var(--ciel-horizon) 62%)' }}><Vue etat={etat} plan={plan} immediat etiquette="essai" /></div>
}
