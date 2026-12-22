import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { notFound } from 'next/navigation'
import { ui } from '@/content/interface'
import { studio } from '@/content/studio'
import { Contexte } from '@/lib/contexte'
import { estLangue, langues } from '@/lib/i18n'
import { jsonLd, SITE } from '@/lib/seo'
import { Curseur } from '@/components/Curseur'
import { Demontage } from '@/components/Demontage'
import { Entete } from '@/components/Entete'
import { Fonderie } from '@/components/Fonderie'
import { Pied } from '@/components/Pied'
import { Vie } from '@/components/Vie'
import '../globals.css'

const affiche = localFont({ src: '../../public/fonts/berge.woff2', variable: '--police-affiche', display: 'swap', weight: '400' })
const texte = localFont({ src: '../../public/fonts/literata.woff2', variable: '--police-texte', display: 'swap', weight: '400 700', adjustFontFallback: 'Times New Roman' })

export const dynamicParams = false
export const generateStaticParams = () => langues.map(lang => ({ lang }))

export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#0b2320' }, { color: '#8fc3b1' }], viewportFit: 'cover' }

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params
  return {
    metadataBase: new URL(SITE),
    title: { template: '%s | Rook & River', default: 'Rook & River' },
    applicationName: 'Rook & River',
    description: lang === 'en' ? 'Websites, AI assistants, automation and creative work.' : 'Sites web, assistants IA, automatisations et création.',
    formatDetection: { telephone: false },
  }
}

const MESURE = process.env.NEXT_PUBLIC_MESURE_SCRIPT
/** Exécuté avant le premier affichage : évite tout clignotement de lumière ou de mouvement. */
const AVANT = `(function(){var d=document.documentElement;d.classList.add('js');try{var p=(JSON.parse(localStorage.getItem('rr-prefs')||'{}').state)||{};var h=new Date().getHours();d.dataset.heure=p.heure&&p.heure!=='auto'?p.heure:h<6||h>=21?'nuit':h<9?'aube':h<17?'jour':'soir';if(p.mouvement==='reduit'||(p.mouvement!=='complet'&&matchMedia('(prefers-reduced-motion: reduce)').matches))d.setAttribute('data-reduit','');if(p.visites)d.setAttribute('data-retour','')}catch(e){}})()`

export default async function MiseEnPage({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  return (
    <html lang={lang} className={`${affiche.variable} ${texte.variable}`} suppressHydrationWarning>
      <body data-theme="nuit">
        <script dangerouslySetInnerHTML={{ __html: AVANT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
          '@type': 'Organization', '@id': `${SITE}/#studio`, name: studio.nom, url: SITE, logo: `${SITE}/img/icone-512.png`, image: `${SITE}/img/partage-fr.jpg`,
          description: lang === 'fr' ? 'Studio de création numérique et d’automatisation : sites web, assistants IA, automatisations et identités visuelles.' : 'Digital creation and automation studio: websites, AI assistants, automation and visual identities.',
          knowsLanguage: ['fr', 'en'], ...(studio.courriel && { email: studio.courriel }), ...(studio.telephone && { telephone: studio.telephone }), ...(studio.reseaux.length && { sameAs: studio.reseaux.map(r => r.url) }),
        })} />
        <Contexte lang={lang}>
          <a href="#contenu" className="evitement">{ui.evitement[lang]}</a>
          <noscript><p className="sansjs">{ui.sansJs[lang]}</p></noscript>
          <Entete />
          <main id="contenu" tabIndex={-1}>{children}</main>
          <Pied />
          <Vie />
          <Curseur />
          <Demontage />
          <Fonderie />
        </Contexte>
        {/* mesure d'audience sans cookie, éteinte par défaut : Plausible lit data-domain, Umami data-website-id */}
        {MESURE && <script defer src={MESURE} data-domain={process.env.NEXT_PUBLIC_MESURE_SITE} data-website-id={process.env.NEXT_PUBLIC_MESURE_SITE} />}
      </body>
    </html>
  )
}
