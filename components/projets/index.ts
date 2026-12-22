import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'
import type { Lang } from '@/lib/i18n'

type Etude = ComponentType<{ lang: Lang }>
type Apercu = ComponentType<{ lang: Lang; actif: boolean }>

/** Chaque projet est un monde à part, chargé seulement quand on y entre. */
export const etudes: Record<string, Etude> = {
  majstock: dynamic(() => import('./majstock/Etude')),
  penelope: dynamic(() => import('./penelope/Etude')),
  eclat: dynamic(() => import('./eclat/Etude')),
  orbit: dynamic(() => import('./orbit/Etude')),
  'maison-aube': dynamic(() => import('./maison-aube/Etude')),
  form: dynamic(() => import('./form/Etude')),
  velocity: dynamic(() => import('./velocity/Etude')),
  flow: dynamic(() => import('./flow/Etude')),
  individual: dynamic(() => import('./individual/Etude')),
}
export const apercus: Record<string, Apercu> = {
  majstock: dynamic(() => import('./majstock/Apercu')),
  penelope: dynamic(() => import('./penelope/Apercu')),
  eclat: dynamic(() => import('./eclat/Apercu')),
  orbit: dynamic(() => import('./orbit/Apercu')),
  'maison-aube': dynamic(() => import('./maison-aube/Apercu')),
  form: dynamic(() => import('./form/Apercu')),
  velocity: dynamic(() => import('./velocity/Apercu')),
  flow: dynamic(() => import('./flow/Apercu')),
  individual: dynamic(() => import('./individual/Apercu')),
}
