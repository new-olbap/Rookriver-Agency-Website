import localFont from 'next/font/local'
import type { Lang } from '@/lib/i18n'
import Atelier from './Atelier'
import Calcul from './Calcul'
import Capot from './Capot'
import { Devant, Fond, Ville } from './Decor'
import Enseigne from './Enseigne'
import Fiche from './Fiche'
import Poche from './Poche'
import Raisons from './Raisons'
import s from './flow.module.css'

const flux = localFont({ preload: false, src: '../../../public/fonts/projets/flow/afacad-flux.woff2', variable: '--flux', weight: '400 900', display: 'swap' })
const main = localFont({ preload: false, src: '../../../public/fonts/projets/flow/shantell.woff2', variable: '--main', weight: '500', display: 'swap' })

/** surface de l'eau, entre la terre et le bassin */
const Surface = () => <svg className={s.surface} viewBox="0 0 1600 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V30Q100-6 200 30T400 30T600 30T800 30T1000 30T1200 30T1400 30T1600 30V60Z" fill="var(--fond)" /><path d="M0 30Q100-6 200 30T400 30T600 30T800 30T1000 30T1200 30T1400 30T1600 30" fill="none" stroke="var(--papier)" strokeWidth={6} vectorEffect="non-scaling-stroke" /></svg>

export default function Etude({ lang }: { lang: Lang }) {
  return (
    <div className={`${flux.variable} ${main.variable}`}>
      <section data-theme="chaux" className={s.flow}>
        <Enseigne lang={lang} />
        <Atelier lang={lang} fond={<><defs><pattern id="hachures" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="var(--papier)" strokeWidth="1" strokeOpacity=".22" /></pattern></defs><Ville /><Fond /></>} devant={<Devant />} />
      </section>
      <section data-theme="nuit" className={s.flow}><Calcul lang={lang} /></section>
      <section data-theme="chaux" className={`${s.flow} ${s.bassin}`}><Surface /><Fiche lang={lang} /></section>
      <section data-theme="chaux" className={`${s.flow} ${s.blanc}`}><Raisons lang={lang} /></section>
      <section data-theme="nuit" className={`${s.flow} ${s.rouge}`}><Poche lang={lang} /></section>
      <section data-theme="nuit" className={s.flow}><Capot lang={lang} /></section>
    </div>
  )
}
