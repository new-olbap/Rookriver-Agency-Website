'use client'
import { useState } from 'react'
import { Bouton } from '@/components/Bouton'
import { Section } from '@/components/Eau'
import { Titre } from '@/components/Titre'
import { mention, offres, projets, provisoire, valide, type TypeProjet } from '@/content/tarifs'
import { T } from '@/content/tarifs-page'
import type { Lang } from '@/lib/i18n'
import { aDesPages, chiffrer, fourchette } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { versBassin } from './Ecluses'
import { useBassin } from './etat'
import { besoins, envies, trouver } from './pile'
import s from './Trouver.module.css'

const Q = T.trouver
/** Trois questions dans une phrase à trous, une réponse qui dit pourquoi. */
export function Trouver({ lang }: { lang: Lang }) {
  const [besoin, setBesoin] = useState<keyof typeof besoins | ''>(''), [pages, setPages] = useState(0), [envie, setEnvie] = useState<keyof typeof envies | ''>('')
  const verser = useBassin(b => b.verser)
  const ps = besoin ? besoins[besoin] : [], taille = !besoin || aDesPages({ projets: ps }), gout = !besoin || ps.some(p => projets[p].visuel && p !== 'identite')
  const r = besoin && (pages || !taille) && (envie || !gout) ? trouver(besoin, pages || 1, envie || 'clair') : null, d = r && chiffrer(r.choix)
  const nom = (b: string) => { const n = b === 'plusieurs' ? Q.plusieurs[lang] : projets[b as TypeProjet].nom[lang]; return n[0].toLowerCase() + n.slice(1) }
  const vide = <option value="" disabled>{Q.choix[lang]}</option>
  return (
    <Section theme="vert" eau className={s.trouver} id="trouver" label={Q.titre[lang]}>
      <h2 className={s.titre}>{Q.titre[lang]}</h2>
      <form className={s.phrase} onSubmit={e => e.preventDefault()}>
        <label><span>{Q.a[lang]}</span> <span className={s.trou}><select value={besoin} onChange={e => { setBesoin(e.target.value as typeof besoin); jouer('pierre') }}>{vide}{Object.keys(besoins).map(b => <option key={b} value={b}>{nom(b)}</option>)}</select>.</span></label>
        {taille && <label><span>{Q.b[lang]}</span> <span className={s.trou}><select value={pages || ''} onChange={e => { setPages(+e.target.value); jouer('pierre') }}>{vide}{Object.entries(Q.tailles).map(([n, l]) => <option key={n} value={n}>{l[lang]}</option>)}</select>.</span></label>}
        {gout && <label><span>{Q.c[lang]}</span> <span className={s.trou}><select value={envie} onChange={e => { setEnvie(e.target.value as typeof envie); jouer('pierre') }}>{vide}{(Object.keys(envies) as (keyof typeof envies)[]).map(k => <option key={k} value={k}>{Q.envies[k][lang]}</option>)}</select>.</span></label>}
      </form>
      <div className={s.reponse} aria-live="polite">
        {!r || !d ? <p className={s.manque}>{Q.manque[lang]}</p> : <>
          <Titre niveau={3} taille={2} sortie={false}>{r.offre ? Q.offre[lang].replace('{x}', offres[r.offre].nom[lang]) : Q.bloc[lang]}</Titre>
          <p className="chapo">{Q.raisons[r.raison][lang]}</p>
          <p className={s.prix}>{fourchette(d.cuivre, lang)} {T.uneFois[lang]}{d.eau[1] > 0 && `, ${fourchette(d.eau, lang)} ${T.parMois[lang]}`}</p>
          <p className="petit">{mention[lang]}{!valide && ` ${provisoire[lang]}`}</p>
          <Bouton onClick={() => { verser(r.choix); versBassin(); jouer('vague') }}>{Q.verser[lang]}</Bouton>
        </>}
      </div>
    </Section>
  )
}
