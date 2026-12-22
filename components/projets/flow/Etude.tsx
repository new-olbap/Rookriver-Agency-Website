import localFont from 'next/font/local'
import type { Lang } from '@/lib/i18n'
import Atelier from './Atelier'
import { Devant, Fond, Ville } from './Decor'
import Calcul from './Calcul'
import Enseigne from './Enseigne'
import s from './flow.module.css'

const flux = localFont({ src: '../../../public/fonts/projets/flow/afacad-flux.woff2', variable: '--flux', weight: '400 900', display: 'swap' })
const main = localFont({ src: '../../../public/fonts/projets/flow/shantell.woff2', variable: '--main', weight: '500', display: 'swap' })

export default function Etude({ lang }: { lang: Lang }) {
  return (
    <div className={`${flux.variable} ${main.variable}`}>
      <section data-theme="chaux" className={s.flow}>
        <Enseigne lang={lang} />
        <Atelier lang={lang} fond={<><defs><pattern id="hachures" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="var(--papier)" strokeWidth="1" strokeOpacity=".22" /></pattern></defs><Ville /><Fond /></>} devant={<Devant />} />
      </section>
      <section data-theme="nuit" className={s.flow}><Calcul lang={lang} /></section>
    </div>
  )
}
