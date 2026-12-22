'use client'
import { ui } from '@/content/interface'
import { projets } from '@/content/projets'
import type { Lang } from '@/lib/i18n'
import { Bouton } from '../Bouton'
import { Section } from '../Eau'
import { Lien } from '../Lien'
import { Titre } from '../Titre'
import s from './Suite.module.css'

/** Fin commune des études de cas : ce que c'était, ce qu'on peut faire pour vous, et le projet suivant. */
export function Suite({ lang, slug }: { lang: Lang; slug: string }) {
  const i = projets.findIndex(p => p.slug === slug), p = projets[i], n = projets[(i + 1) % projets.length], fr = lang === 'fr'
  return <>
    <Section theme="chaux" eau>
      <div className={`grille ${s.pour}`}>
        <div className={s.texte}>
          <Titre taille={2}>{fr ? 'Et si c’était le vôtre ?' : 'What if it were yours?'}</Titre>
          <p className="chapo">{ui.marqueConceptLong[lang]}</p>
          <p>{fr ? 'Pour un projet de cette famille, nous mobiliserions : ' : 'For a project in this family, we would bring together: '}{p.services.map(x => x[lang].toLowerCase()).join(', ')}.</p>
        </div>
        <div className={s.actions}>
          <Bouton vers="configurateur" suite={`?depuis=${slug}`} grand>{fr ? 'Estimer un projet comme celui-ci' : 'Estimate a project like this one'}</Bouton>
          <Lien vers="creations" suite={`#${slug}`}>{fr ? 'Revenir aux créations' : 'Back to our work'}</Lien>
        </div>
      </div>
    </Section>
    <Lien vers="creations" slug={n.slug} passage="projet" trait="nu" className={s.suivant} style={{ background: n.fond, color: n.texte }} data-curseur={fr ? 'Entrer' : 'Enter'}>
      <span className={s.mention}>{fr ? 'Projet suivant' : 'Next project'}</span>
      <span className={s.nom} style={{ viewTransitionName: 'projet' }}>{n.nom}</span>
      <span className="chapo">{n.resume[lang]}</span>
    </Lien>
  </>
}
