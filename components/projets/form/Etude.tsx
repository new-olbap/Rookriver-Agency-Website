import type { Lang } from '@/lib/i18n'
import { jost, plaster } from './police'
import { Traversee } from './Traversee'
import s from './Etude.module.css'

export default function Etude({ lang }: { lang: Lang }) {
  return (
    <div className={`${s.form} ${plaster.variable} ${jost.variable}`}>
      <Traversee lang={lang} />
    </div>
  )
}
