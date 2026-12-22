import { questions as T } from '@/content/particuliers'
import { Section } from '@/components/Eau'
import { Titre } from '@/components/Titre'
import type { Lang } from '@/lib/i18n'
import { arrondir, devisProjet, fourchette } from '@/lib/prix'
import { fonctions } from '@/content/tarifs'
import s from './Questions.module.css'

/** Des questions d'abord murmurées, petites et usées. On en ouvre une : elle se dit à voix haute. */
export function Questions({ lang }: { lang: Lang }) {
  return (
    <Section theme="chaux" className={s.questions}>
      <div className="grille">
        <Titre niveau={2} taille={2} className={s.titre}>{T.titre[lang]}</Titre>
        <div className={s.liste}>
          {T.liste.map(({ q, r }, i) => (
            <details key={i} name="questions" open={!i}>
              <summary><h3>{lang === 'fr' ? `«\u00a0${q.fr}\u00a0»` : `“${q.en}”`}</h3></summary>
              <p className="chapo">{r[lang].replace('{petit}', fourchette(devisProjet('portfolio').cuivre, lang)).replace('{cms}', fourchette(arrondir(fonctions.cms.prix), lang))}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  )
}
