import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'
import type { Lang } from '@/lib/i18n'

type Apercu = ComponentType<{ lang: Lang; actif: boolean }>

/** Les vignettes animées, chargées une par une quand on s'en approche. La page d'un projet est dans app/[lang]/creations/<slug>/. */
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
