'use client'
import { useState } from 'react'
import { fin as T, projets } from '@/content/particuliers'
import { Bouton } from '@/components/Bouton'
import { Titre } from '@/components/Titre'
import { jouer } from '@/lib/son'
import type { Commun } from './Particuliers'
import s from './Fin.module.css'

/** La page se referme sur la tour choisie : on garde le lien, on décide plus tard. */
export function Fin({ vise, lang }: Commun) {
  const [etat, setEtat] = useState<{ de: string; lien?: string }>({ de: '' }), P = projets[vise.projet], ici = `${vise.projet}/${vise.cas}`
  const copier = async () => {
    const u = new URL(location.href); u.hash = ''; u.searchParams.set('projet', vise.projet)
    try { await navigator.clipboard.writeText(u.href); jouer('reussite'); setEtat({ de: ici }) } catch { setEtat({ de: ici, lien: u.href }) }
  }
  return (
    <section data-theme="vert" className={s.fin}>
      <div className={s.texte}>
        <Titre niveau={2} taille={1}>{T.titre[lang]}</Titre>
        <p className="chapo">{T.texte[lang].replace('{reponse}', P.reponse[lang].toLowerCase())}</p>
        <Bouton grand icone="copier" onClick={copier}>{T.copier[lang]}</Bouton>
        <div className={s.retour} aria-live="polite">
          {etat.de === ici && (etat.lien ? <label>{T.echec[lang]}<input readOnly value={etat.lien} onFocus={e => e.target.select()} /></label> : <p>{T.copie[lang]}</p>)}
        </div>
      </div>
      <img className={`${s.table} par`} style={{ '--p': .04 } as React.CSSProperties} src="/img/particuliers/table.avif" alt="" width={2200} height={330} loading="lazy" />
      <img key={vise.projet} className={`${s.tour} par`} style={{ '--p': .16 } as React.CSSProperties} src={`/img/particuliers/${vise.projet}.avif`} alt="" width={860} height={920} loading="lazy" />
    </section>
  )
}
