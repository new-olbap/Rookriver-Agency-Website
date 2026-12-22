import { notFound } from 'next/navigation'
import { lire } from '@/components/faq/lire'
import { Sonde } from '@/components/faq/Sonde'
import { faq } from '@/content/faq'
import { nomsRoutes } from '@/content/routes'
import { estLangue } from '@/lib/i18n'
import { jsonLd, meta } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/faq'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'faq', { fr: 'Questions fréquentes : prix, délais, données', en: 'FAQ: prices, timing, data and ownership' }, faq.description) : {}
}

export default async function Page({ params }: PageProps<'/[lang]/faq'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@type': 'FAQPage', name: nomsRoutes.faq[lang], inLanguage: lang, mainEntity: faq.niveaux.flatMap(n => n.questions).map(q => ({ '@type': 'Question', name: q.q[lang], acceptedAnswer: { '@type': 'Answer', text: lire(q.r[lang], lang) } })) })} />
    <Sonde lang={lang} />
  </>
}
