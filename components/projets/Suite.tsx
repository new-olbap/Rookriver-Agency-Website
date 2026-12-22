'use client'
import type { CSSProperties } from 'react'
import { marqueLongue, projets } from '@/content/projets'
import type { Lang } from '@/lib/i18n'
import { nommer } from '@/lib/navigation'
import { Bouton } from '../Bouton'
import { Section } from '../Eau'
import { Lien } from '../Lien'
import { Titre } from '../Titre'
import s from './Suite.module.css'

/** Fin commune des études de cas : ce que c'était, ce qu'on peut faire pour vous et à quel prix, puis le projet suivant. */
export function Suite({ lang, slug, prix, detail, note }: { lang: Lang; slug: string; prix: string; detail: string; note: string }) {
  const i = projets.findIndex(p => p.slug === slug), p = projets[i], n = projets[(i + 1) % projets.length], fr = lang === 'fr'
  return <>
    <Section theme="chaux" eau>
      <div className={`grille ${s.pour}`}>
        <div className={s.texte}>
          <Titre taille={2}>{fr ? 'Et si c’était le vôtre ?' : 'What if it were yours?'}</Titre>
          <p className="chapo">{marqueLongue(p)[lang]}</p>
          <p>{fr ? 'Pour un projet de cette famille, nous mobiliserions : ' : 'For a project in this family, we would bring together: '}{p.services.map(x => x[lang].replace(/^\p{Lu}(?=\p{Ll})/u, c => c.toLowerCase())).join(', ')}.</p>
        </div>
        <div className={s.actions}>
          <p><span className={s.prix}>{prix}</span> {detail}</p>
          <Bouton vers="configurateur" suite={`?depuis=${slug}`} grand>{fr ? 'Estimer un projet comme celui-ci' : 'Estimate a project like this one'}</Bouton>
          <Lien vers="creations" suite={`#${slug}`}>{fr ? 'Revenir aux créations' : 'Back to our work'}</Lien>
        </div>
        <p className={`petit ${s.note}`}>{note}</p>
      </div>
    </Section>
    <Lien vers="creations" slug={n.slug} passage="projet" trait="nu" className={s.suivant} style={{ background: n.fond, color: n.texte }} data-curseur={fr ? 'Entrer' : 'Enter'} onClick={e => nommer(e.currentTarget.querySelector('[data-nom]')!)}>
      <span className={s.mention}>{fr ? 'Projet suivant' : 'Next project'}</span>
      <span className={s.nom} data-nom style={{ '--n': n.nom.length } as CSSProperties}>{n.nom}</span>
      <span className="chapo">{n.resume[lang]}</span>
    </Lien>
  </>
}
