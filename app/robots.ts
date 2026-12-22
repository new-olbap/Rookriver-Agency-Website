import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/seo'

/** Sans adresse publique déclarée, on est en préparation : rien ne doit être indexé. */
export default function robots(): MetadataRoute.Robots {
  return process.env.NEXT_PUBLIC_SITE_URL ? { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${SITE}/sitemap.xml` } : { rules: { userAgent: '*', disallow: '/' } }
}
