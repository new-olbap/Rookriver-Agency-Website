import Image from 'next/image'
import { Titre } from '@/components/Titre'
import type { Membre } from '@/content/studio'
import { equipePage as T } from '@/content/studio-page'
import type { Lang } from '@/lib/i18n'
import s from './Equipe.module.css'

/** Chaque personne tient une travée de la façade. Sans photo, son initiale taillée tient la fenêtre. S'affiche dès que `equipe` contient quelqu'un. */
export const Equipe = ({ lang, membres }: { lang: Lang; membres: Membre[] }) => (
  <>
    <div className={s.tete}><Titre taille={1}>{T.titre[lang]}</Titre></div>
    <ul className={s.facade}>
      {membres.map(m => (
        <li key={m.nom}>
          <div className={s.fenetre}>{m.photo ? <Image src={m.photo} alt="" fill sizes="(max-width: 860px) 60vw, 30vw" /> : <span aria-hidden="true">{m.nom[0]}</span>}</div>
          <h3>{m.nom}</h3><p className={s.role}>{m.role[lang]}</p><p>{m.bio[lang]}</p>
        </li>
      ))}
    </ul>
  </>
)
