import type { Lang } from '@/lib/i18n'
import s from './Banc.module.css'

/** Sans WebGL, ou en attendant : la même scène, photographiée au bon moment. Une seule des images est téléchargée (celles qui sont cachées restent paresseuses). */
export function Repli({ lang }: { lang: Lang }) {
  return ['nuit', 'jour'].map(h => (
    <picture key={h} data-h={h} className={s.repli}>
      <source media="(max-width: 859px)" srcSet={`/img/projets/eclat/repli-${h}-${lang}-m.webp`} width={780} height={1300} />
      <img src={`/img/projets/eclat/repli-${h}-${lang}.webp`} alt="" width={2000} height={1000} loading="lazy" decoding="async" />
    </picture>
  ))
}
