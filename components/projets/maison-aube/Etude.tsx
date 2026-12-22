import type { Lang } from '@/lib/i18n'

export default function Etude({ lang }: { lang: Lang }) {
  return <section data-theme="chaux"><p>{lang === 'fr' ? 'Étude en cours de construction.' : 'Case study under construction.'}</p></section>
}
