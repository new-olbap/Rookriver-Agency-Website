import { ui } from '@/content/interface'
import type { Lang } from '@/lib/i18n'
import { police } from './polices'
import { Recit } from './Recit'
import { Systeme } from './Systeme'
import s from './Etude.module.css'

export default function Etude({ lang }: { lang: Lang }) {
  const fr = lang === 'fr'
  return (
    <div className={`${police.variable} ${s.page}`}>
      <Systeme lang={lang} famille={police.style.fontFamily}>
        <header className={s.heros}>
          <h1 style={{ viewTransitionName: 'projet' }}>ORBIT</h1>
          <p className={s.resume}>{fr ? 'Des chiffres qui gravitent autour d’une question, au lieu de s’empiler dans des cases.' : 'Numbers that orbit a question instead of piling up in boxes.'}</p>
          <p>{ui.marqueConcept[lang]}, {fr ? 'plateforme d’analyse' : 'analytics platform'}</p>
        </header>
      </Systeme>
      <Recit lang={lang} famille={police.style.fontFamily} />
    </div>
  )
}
