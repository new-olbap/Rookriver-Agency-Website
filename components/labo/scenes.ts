'use client'
import dynamic from 'next/dynamic'
import type { Composant } from './types'

export const scenes: Record<string, Composant> = {
  couronne: dynamic(() => import('./couronne/Scene'), { ssr: false }),
  patine: dynamic(() => import('./patine/Scene'), { ssr: false }),
  rempart: dynamic(() => import('./rempart/Scene'), { ssr: false }),
  figures: dynamic(() => import('./figures/Scene'), { ssr: false }),
  initiales: dynamic(() => import('./initiales/Scene'), { ssr: false }),
  lumiere: dynamic(() => import('./lumiere/Scene'), { ssr: false }),
}
