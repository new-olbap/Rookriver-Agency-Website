'use client'
import { ui } from '@/content/interface'
import { projets } from '@/content/projets'
import { href, nomsRoutes, type Route } from '@/content/routes'
import { appel, studio } from '@/content/studio'
import { useIci } from '@/lib/contexte'
import { jsonLd, SITE } from '@/lib/seo'
import { Bouton } from './Bouton'
import { Section } from './Eau'
import { Estimer } from './Estimer'
import { Lien } from './Lien'
import { LitRiviere } from './LitRiviere'
import { Reglages } from './Reglages'
import { Titre } from './Titre'
import { Traces } from './Traces'
import s from './Pied.module.css'

const colonnes: { t: { fr: string; en: string }; r: Route[] }[] = [
  { t: { fr: 'Ce que nous faisons', en: 'What we do' }, r: ['sites', 'ia', 'automatisations', 'identite'] },
  { t: { fr: 'Pour vous', en: 'For you' }, r: ['particuliers', 'professionnels', 'tarifs', 'configurateur'] },
  { t: { fr: 'La maison', en: 'The house' }, r: ['creations', 'studio', 'labo', 'coulisses'] },
  { t: { fr: 'Utile', en: 'Useful' }, r: ['contact', 'faq', 'mentions', 'confidentialite'] },
]

export function Pied() {
  const { lang, route, slug } = useIci(), projet = projets.find(p => p.slug === slug)
  return (
    <footer data-theme="nuit">
      {/* fil d'Ariane pour les moteurs de recherche */}
      {route && route !== 'accueil' && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        '@type': 'BreadcrumbList', itemListElement: [
          { name: nomsRoutes.accueil[lang], item: SITE + href(lang) }, { name: nomsRoutes[route][lang], item: SITE + href(lang, route) }, ...(projet ? [{ name: projet.nom, item: SITE + href(lang, route, slug) }] : []),
        ].map((x, i) => ({ '@type': 'ListItem', position: i + 1, ...x })),
      })} />}
      <Section theme="nuit" eau className={s.dedans}>
        {/* la page de contact et le configurateur sont déjà l'appel : on ne le répète pas */}
        {route !== 'contact' && route !== 'configurateur' && (
          <div className={`grille ${s.appel}`}>
            <Titre taille={1}>{lang === 'fr' ? 'C’est votre tour.' : 'Your move.'}</Titre>
            <div className={s.boutons}>
              <p className="chapo">{lang === 'fr' ? 'Une idée floue suffit pour commencer. Le configurateur donne une première fourchette en deux minutes, sans compte ni engagement.' : 'A vague idea is enough to start. The configurator gives you a first price range in two minutes, with no account and no commitment.'}</p>
              <Estimer grand />
              <Bouton vers="contact" genre="ligne" grand>{ui.ecrire[lang]}</Bouton>
            </div>
          </div>
        )}
        <LitRiviere />
        <nav id="plan" className={`grille ${s.plan}`} aria-label={lang === 'fr' ? 'Plan du site' : 'Site map'}>
          {colonnes.map(c => (
            <div key={c.t.fr}>
              <h2 className={s.tete}>{c.t[lang]}</h2>
              <ul>{c.r.map(r => <li key={r}><Lien vers={r} trait="nav">{nomsRoutes[r][lang]}</Lien></li>)}</ul>
            </div>
          ))}
        </nav>
        <div className={`grille ${s.bas}`}>
          <Reglages />
          <Traces />
          <p>© {studio.annee} Rook &amp; River{studio.courriel && <>, <a href={`mailto:${studio.courriel}`}>{studio.courriel}</a></>}{studio.telephone && <>, <a href={appel}>{studio.telephone}</a></>}{studio.reseaux.map(r => <span key={r.url}>, <a href={r.url} rel="me noopener">{r.nom}</a></span>)}</p>
        </div>
      </Section>
    </footer>
  )
}
