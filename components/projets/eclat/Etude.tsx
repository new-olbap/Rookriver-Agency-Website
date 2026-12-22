import type { Lang } from '@/lib/i18n'
import { Banc } from './Banc'
import { Boutique, Telephone } from './Boutique'
import { Capot } from './Capot'
import { Methode } from './Methode'
import s from './monde.module.css'
import { ysabeau } from './police'
import { Question, Raisons, Temps } from './Raisonnement'
import { faits } from './textes'

export default function Etude({ lang }: { lang: Lang }) {
  return (
    <div className={`${ysabeau.variable} ${s.monde}`}>
      <Banc lang={lang} />
      <Question lang={lang} />
      <Methode lang={lang} />
      <Temps lang={lang} />
      <Raisons lang={lang} />
      <Boutique lang={lang} />
      <Telephone lang={lang} />
      <Capot lang={lang} faits={faits[lang]} />
    </div>
  )
}
