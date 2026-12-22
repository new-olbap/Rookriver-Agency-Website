'use client'
import { createContext, use, type ReactNode } from 'react'
import { useSelectedLayoutSegments } from 'next/navigation'
import { routes, type Route } from '@/content/routes'
import type { Lang } from './i18n'

type Ici = { lang: Lang; route: Route | null; slug: string }
const Ctx = createContext<Ici>({ lang: 'fr', route: 'accueil', slug: '' })

/** Langue et page courantes. On lit les segments de fichiers : ils sont stables, alors que l'URL publique est réécrite. */
export function Contexte({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [page = '', slug = ''] = useSelectedLayoutSegments()
  const route = (Object.keys(routes) as Route[]).find(r => routes[r].fr === page) ?? null
  return <Ctx value={{ lang, route, slug }}>{children}</Ctx>
}
export const useIci = () => use(Ctx)
