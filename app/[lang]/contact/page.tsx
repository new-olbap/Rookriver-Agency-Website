import { notFound } from 'next/navigation'
import { Conversation } from '@/components/contact/Conversation'
import { estSujet, resumer } from '@/components/contact/lettre'
import { Secours } from '@/components/contact/Secours'
import { Phrase, Reponse } from '@/components/contact/Suites'
import s from '@/components/contact/Suites.module.css'
import { Section } from '@/components/Eau'
import { experiences } from '@/components/labo'
import { Titre } from '@/components/Titre'
import { apres, contact, refus } from '@/content/contact'
import { projets } from '@/content/projets'
import { estLangue } from '@/lib/i18n'
import { depuisAdresse } from '@/lib/prix'
import { meta } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[lang]/contact'>) {
  const { lang } = await params
  if (!estLangue(lang)) return {}
  return meta(lang, 'contact', { fr: 'Contact : demander un devis ou un conseil', en: 'Contact: ask for a quote or some advice' },
    { fr: 'Parlez-nous d’un site, d’un assistant IA ou d’une tâche à automatiser. Quelques questions, et votre lettre s’écrit toute seule.', en: 'Tell us about a website, an AI assistant or a chore to automate. A few questions, and your letter writes itself.' })
}

export default async function PageContact({ params, searchParams }: PageProps<'/[lang]/contact'>) {
  const [{ lang }, q] = await Promise.all([params, searchParams])
  if (!estLangue(lang)) notFound()
  const un = (k: string) => { const x = q[k]; return typeof x === 'string' ? x : '' }
  const choix = depuisAdresse(new URLSearchParams(Object.entries(q).flatMap(([k, x]) => typeof x === 'string' ? [[k, x]] : [])).toString())
  const depart = {
    sujet: estSujet(un('sujet')) ? un('sujet') : choix ? 'devis' : '', choix, acompte: Object.hasOwn(contact.acompte, un('acompte')) ? un('acompte') as keyof typeof contact.acompte : null,
    vu: projets.find(p => p.slug === un('depuis'))?.nom ?? experiences.find(e => e.slug === un('depuis'))?.nom[lang] ?? null,
  }
  return <>
    <Conversation lang={lang} depart={depart} secours={<Secours lang={lang} ouvert={await maintenant()} sujet={depart.sujet} estimation={choix ? resumer(choix, lang) : ''} />} />
    <Section theme="chaux" eau className={s.apres}>
      <div className={`grille ${s.annonce}`}>
        <Titre taille="geant" className={`par ${s.geant}`}>{apres.titre[lang]}</Titre>
        <p className={`chapo par ${s.qui}`}>{apres.qui[lang]}</p>
        <p className={s.exemple}>{apres.exemple[lang]}</p>
      </div>
      <Reponse lang={lang} />
    </Section>
    <Section theme="cuivre" className={s.refus}>
      <Titre taille={3}>{refus.titre[lang]}</Titre>
      <ul>{refus.lignes.map((l, i) => <li key={i}><p className={s.barre}><span>{l.t[lang]}</span></p><p>{l.p[lang]}</p></li>)}</ul>
    </Section>
    <Section theme="vert" className={s.finale}><Phrase lang={lang} /></Section>
  </>
}
/** heure d'ouverture de la page, pour le formulaire sans JavaScript */
const maintenant = async () => Date.now()
