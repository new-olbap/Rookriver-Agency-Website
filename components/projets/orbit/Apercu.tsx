import type { Lang } from '@/lib/i18n'

export default function Apercu({ lang }: { lang: Lang; actif: boolean }) {
  return <div>{lang}</div>
}
