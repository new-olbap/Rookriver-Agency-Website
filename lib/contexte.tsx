'use client'
import { createContext, use, type ReactNode } from 'react'
import { useSelectedLayoutSegments } from 'next/navigation'
import { routes, type Route } from '@/content/routes'
import type { Lang } from './i18n'

type Ici = { lang: Lang; route: Route | null; slug: string }
const Ctx = createContext<Ici>({ lang: 'fr', route: 'accueil', slug: '' })

/** Langue et page courantes. On lit les segments de fichiers : toujours en français avec un serveur, dans la langue de la page sur GitHub Pages. */
export function Contexte({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [page = '', slug = ''] = useSelectedLayoutSegments()
  const route = (Object.keys(routes) as Route[]).find(r => routes[r].fr === page || routes[r][lang] === page) ?? null
  return <Ctx value={{ lang, route, slug }}>{children}</Ctx>
}
export const useIci = () => use(Ctx)
