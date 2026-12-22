import type { NextConfig } from 'next'
import { routes } from './content/routes'

const paires = Object.values(routes).filter(r => r.fr)

// Rien ne se charge depuis un autre site, sauf l'outil de mesure s'il est branché. « wasm » : décodeur des modèles 3D ; « unsafe-eval » : rechargement à chaud, en développement seulement.
const dev = process.env.NODE_ENV === 'development', mesure = process.env.NEXT_PUBLIC_MESURE_SCRIPT ? new URL(process.env.NEXT_PUBLIC_MESURE_SCRIPT).origin : ''
const securite = [
  "default-src 'self'", `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' ${mesure} ${dev ? "'unsafe-eval'" : ''}`, "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", `connect-src 'self' data: blob: ${mesure} ${dev ? 'ws:' : ''}`, "worker-src 'self' blob:",
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'",
].map(r => r.trim()).join('; ')

export default {
  // chaque page ne charge que ses styles : 9 à 26 ko au lieu de 30 à 47 (mesuré)
  // sans JavaScript, le formulaire passe par une action serveur : elle doit accepter les 4 Mo de fichiers annoncés (1 Mo d'origine)
  experimental: { cssChunking: 'graph', serverActions: { bodySizeLimit: '5mb' } },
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
        { key: 'Content-Security-Policy', value: securite },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
        // le gyroscope sert à une seule expérience du labo, après accord du visiteur
        { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(), gyroscope=(self), accelerometer=(self)' },
      ],
    },
    // les noms de ces fichiers ne changent pas : une image remplacée se voit au plus tard le lendemain
    { source: '/(models|img|fonts)/:p*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }] },
  ],
} satisfies NextConfig
