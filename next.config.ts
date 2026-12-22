import type { NextConfig } from 'next'
import { routes } from './content/routes'

const paires = Object.values(routes).filter(r => r.fr)

export default {
  // un second serveur de développement peut tourner à côté : RR_DIST=.next-b
  distDir: process.env.RR_DIST || '.next',
  poweredByHeader: false,
  devIndicators: false,
  // Fichiers internes : app/[lang]/<nom français>. Les URL publiques sont /tarifs et /en/pricing.
  rewrites: () => ({
    beforeFiles: [],
    afterFiles: [
      ...paires.filter(r => r.en !== r.fr).map(r => ({ source: `/en/${r.en}/:p*`, destination: `/en/${r.fr}/:p*` })),
      { source: '/', destination: '/fr' },
      { source: '/:p((?!en(?:/|$)|fr(?:/|$)).*)', destination: '/fr/:p' },
    ],
    fallback: [],
  }),
  redirects: async () => [
    { source: '/fr', destination: '/', permanent: true },
    { source: '/fr/:p*', destination: '/:p*', permanent: true },
    ...paires.filter(r => r.en !== r.fr).map(r => ({ source: `/en/${r.fr}/:p*`, destination: `/en/${r.en}/:p*`, permanent: true })),
  ],
  headers: async () => [
    {
      source: '/:p*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        // le micro et le gyroscope servent uniquement aux expériences du labo, après accord du visiteur
        { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self), gyroscope=(self), accelerometer=(self)' },
      ],
    },
    { source: '/(models|img|fonts)/:p*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
  ],
} satisfies NextConfig
