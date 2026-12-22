import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default (): MetadataRoute.Manifest => ({
  name: 'Rook & River', short_name: 'Rook & River', description: 'Sites web, assistants IA, automatisations et identités.', lang: 'fr', start_url: '.', display: 'browser', background_color: '#8fc3b1', theme_color: '#0b2320',
  icons: [{ src: '/img/icone-192.png', sizes: '192x192', type: 'image/png' }, { src: '/img/icone-512.png', sizes: '512x512', type: 'image/png' }, { src: '/img/icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
})
