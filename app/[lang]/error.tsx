'use client'
import { useEffect } from 'react'
import { Bouton } from '@/components/Bouton'
import { Lien } from '@/components/Lien'
import { Titre } from '@/components/Titre'
import { panne as T } from '@/content/interface'
import { muet } from '@/content/studio'
import { useIci } from '@/lib/contexte'
import s from './error.module.css'

/** Une erreur dans une page n'emporte ni l'en-tête ni le pied : on dit ce qui se passe et on propose de recommencer. */
export default function Panne({ error, retry }: { error: unknown; retry: () => void }) {
  const { lang } = useIci()
  useEffect(() => { console.error(error) }, [error])
  return (
    <section className={s.panne} data-theme="cuivre">
      <div>
        <Titre niveau={1} taille={1} sortie={false}>{T.titre[lang]}</Titre>
        <p className="chapo">{T.texte[lang]}</p>
        <p className={s.actions}><Bouton grand icone="rejouer" onClick={retry}>{T.encore[lang]}</Bouton>{!muet && <Lien vers="contact" suite="?sujet=support">{T.dire[lang]}</Lien>}<Lien vers="accueil">{T.accueil[lang]}</Lien></p>
      </div>
      <svg viewBox="0 0 96 96" aria-hidden="true"><path d="M8 10H18V18H26V10H36V18H54V28L46 35V70L52 82V90H10V82L16 70V35L8 28Z" /><path className={s.piece} d="M44 10H54V18H44Z" /></svg>
    </section>
  )
}
