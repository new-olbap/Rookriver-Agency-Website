import { notFound } from 'next/navigation'
import { Lien } from '@/components/Lien'
import { Section } from '@/components/Eau'
import { Pierre } from '@/components/legal/Pierre'
import s from '@/components/legal/Legal.module.css'
import { editeur, hebergeur, manques, mediation, mentions as T, miseAJour, confidentialite } from '@/content/legal'
import { nomsRoutes } from '@/content/routes'
import { muet } from '@/content/studio'
import { estLangue, type Lang } from '@/lib/i18n'
import { meta } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/mentions-legales'>) {
  const { lang } = await params
  return estLangue(lang) ? { ...meta(lang, 'mentions', { fr: 'Mentions légales et crédits', en: 'Legal notice and credits' }, T.description), ...(manques.length && { robots: { index: false } }) } : {}
}

const Champs = ({ de, lang }: { de: typeof editeur; lang: Lang }) => (
  <dl className={s.champs}>{de.map(c => (
    <div key={c.nom.fr}><dt>{c.nom[lang]}</dt><dd>{!c.valeur ? <span className={s.vide}>{(c.selon ? T.selon : T.vide)[lang]}</span> : c.lien ? <a href={c.lien + c.valeur.replace(/\s/g, '')}>{c.valeur}</a> : c.valeur}</dd></div>
  ))}</dl>
)

export default async function Page({ params }: PageProps<'/[lang]/mentions-legales'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  return <>
    <Pierre titre={T.titre[lang]}>
      <div className={s.entree}>
        <p className="chapo">{T.texte[lang]}</p>
        {manques.length > 0 && <p className={s.craie}>{T.chantier[lang].replace('{n}', String(manques.length))}</p>}
      </div>
    </Pierre>
    <Section theme="chaux" className={s.assises}>
      <section className={s.bloc} data-large="8" aria-labelledby="editeur"><h2 id="editeur">{T.editeur[lang]}</h2><Champs de={editeur} lang={lang} /></section>
      <section className={s.bloc} data-large="3" aria-labelledby="hebergeur"><h2 id="hebergeur">{T.hebergeur[lang]}</h2><Champs de={hebergeur} lang={lang} /></section>
      {T.blocs.map((b, i) => (
        <section key={b.id} className={s.bloc} data-large={[5, 4, 4, 5, 3][i]} aria-labelledby={b.id}>
          <h2 id={b.id}>{b.nom[lang]}</h2>
          {b.p.map(p => <p key={p.fr}>{p[lang]}</p>)}
          {b.id === 'mediation' && <Champs de={mediation} lang={lang} />}
          {!muet && (b.id === 'acces' || b.id === 'contenus') && <p><Lien vers="contact" suite="?sujet=question">{nomsRoutes.contact[lang]}</Lien></p>}
        </section>
      ))}
      <p className={s.date}>{confidentialite.jour[lang]} <time dateTime={miseAJour}>{new Date(miseAJour).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' })}</time></p>
    </Section>
  </>
}
