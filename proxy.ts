import { NextResponse, type NextRequest } from 'next/server'
import { projets } from './content/projets'
import { routes } from './content/routes'

/** Une adresse inconnue reçoit la page 404 construite par le serveur, lisible sans JavaScript. Avec notFound(), Next n'enverrait qu'une coquille vide. */
export function proxy(req: NextRequest) {
  const p = req.nextUrl.pathname.split('/').filter(Boolean), lang = p[0] === 'en' ? 'en' : 'fr'
  if (p[0] === lang) p.shift()
  const [page = '', slug, ...reste] = p, cle = Object.entries(routes).find(([, r]) => r[lang] === page)?.[0]
  if (cle && !reste.length && (!slug || (cle === 'creations' && projets.some(x => x.slug === slug)))) return NextResponse.next()
  const url = req.nextUrl.clone(); url.pathname = `/${lang}/introuvable`
  return NextResponse.rewrite(url, { status: 404 })
}
export const config = { matcher: '/((?!api/|_next/|.*\\.).*)' }
