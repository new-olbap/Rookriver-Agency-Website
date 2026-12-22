import type { Lang } from '@/lib/i18n'
import { Capot } from './Capot'
import { Carte } from './Carte'
import { Monde } from './Monde'
import { polices } from './police'
import { Question, Raisons } from './Raisons'
import { Reservation } from './Reservation'
import { Table } from './Table'
import { Telephone } from './Telephone'

export default function Etude({ lang }: { lang: Lang }) {
  return (
    <Monde className={polices}>
      <Table lang={lang} />
      <Question lang={lang} />
      <Carte lang={lang} />
      <Raisons lang={lang} />
      <Telephone lang={lang} />
      <Capot lang={lang} />
      <Reservation lang={lang} />
    </Monde>
  )
}
