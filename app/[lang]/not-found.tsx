import type { Metadata } from 'next'
import { Cour } from '@/components/cour/Cour'
import { cour } from '@/content/cour'
import { estLangue } from '@/lib/i18n'

/** Avec un code 404, Next lit le titre ici et non dans la page. */
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return { title: cour.sec[estLangue(lang) ? lang : 'fr'].replace('\n', ' '), robots: { index: false } }
}

export default function Introuvable() { return <Cour /> }
