import { notFound } from 'next/navigation'
import { Bouton } from '@/components/Bouton'
import { Section } from '@/components/Eau'
import { Lien } from '@/components/Lien'
import { Notes } from '@/components/legal/Notes'
import { Sable } from '@/components/legal/Sable'
import s from '@/components/legal/Traces.module.css'
import { Titre } from '@/components/Titre'
import { confidentialite as T, manques, miseAJour } from '@/content/legal'
import { nomsRoutes } from '@/content/routes'
import { muet, studio } from '@/content/studio'
import { branches } from '@/lib/envoi'
import { estLangue } from '@/lib/i18n'
import { meta } from '@/lib/seo'
import { statique } from '@/lib/statique'

/** les services branchés se lisent à chaque visite : une page préparée à l'avance pourrait mentir après un changement de clé */
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: PageProps<'/[lang]/confidentialite'>) {
  const { lang } = await params
  return estLangue(lang) ? { ...meta(lang, 'confidentialite', { fr: 'Confidentialité de vos données', en: 'Privacy and your data' }, T.description), ...(manques.length && { robots: { index: false } }) } : {}
}

export default async function Page({ params }: PageProps<'/[lang]/confidentialite'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  // la page dit la vérité du moment : elle lit les intégrations réellement branchées
  const recoivent = branches(), liste = new Intl.ListFormat(lang, { type: 'conjunction' }).format(recoivent.map(c => (lang === 'en' && c.en) || c.nom))
  const mesure = !!process.env.NEXT_PUBLIC_MESURE_SCRIPT
  const ia = !!(process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_MODEL)
  const acompte = process.env.PAIEMENTS_ACTIFS === 'oui' && !!process.env.STRIPE_SECRET_KEY && !!process.env.LIENS_SECRET
  return <>
    <Section theme="ciel" className={s.plage}>
      <Sable />
      <div className="grille">
        <Titre niveau={1} className={s.titre}>{T.titre[lang]}</Titre>
        <p className={`chapo ${s.texte}`}>{(mesure ? T.texteMesure : T.texte)[lang]}</p>
      </div>
      <p className={s.geste}>{T.geste[lang]}</p>
    </Section>
    <Section theme="vert" eau>
      <section className={s.partie} aria-labelledby="appareil">
        <Titre id="appareil">{T.appareil.nom[lang]}</Titre>
        <p className="chapo">{T.appareil.texte[lang]}</p>
        <Notes lang={lang} />
      </section>
    </Section>
    <Section theme="chaux" eau>
      <section className={s.partie} aria-labelledby="envoi">
        <Titre id="envoi">{T.envoi[lang]}</Titre>
        <table className={s.registre}>
          <thead><tr><td />{Object.values(T.entetes).map(e => <th key={e.fr} scope="col">{e[lang]}</th>)}</tr></thead>
          <tbody>{T.traitements.filter(x => !statique || x.id !== 'abus').map(x => <tr key={x.id}><th scope="row">{x.nom[lang]}</th>{(['donnees', 'base', 'duree'] as const).map(k => <td key={k}><span>{T.entetes[k][lang]}</span>{x[k][lang]}</td>)}</tr>)}</tbody>
        </table>
      </section>
      <div className={s.paires}>
        <section aria-labelledby="recoit"><h2 id="recoit">{T.recoit[lang]}</h2><p>{recoivent.length ? T.recoitTexte[lang].replace('{liste}', liste) : (statique && studio.courriel ? T.recoitMessagerie : T.recoitPersonne)[lang]}</p></section>
        <section aria-labelledby="ia"><h2 id="ia">{T.ia[lang]}</h2><p>{(ia ? T.iaActif : T.iaInactif)[lang]}</p></section>
        {acompte && <section aria-labelledby="acompte"><h2 id="acompte">{T.acompte[lang]}</h2><p>{T.acompteTexte[lang]}</p></section>}
        {mesure && <section aria-labelledby="mesure"><h2 id="mesure">{T.mesure[lang]}</h2><p>{T.mesureTexte[lang]}</p></section>}
        <section aria-labelledby="droits"><h2 id="droits">{T.droits[lang]}</h2><p>{T.droitsTexte[lang]}</p>
          <p>{T.cnil[lang]} <a href="https://www.cnil.fr/fr/plaintes" rel="noreferrer">cnil.fr</a></p>
          {!muet && <p className={s.gestes}><Bouton vers="contact" suite="?sujet=question">{T.ecrire[lang]}</Bouton></p>}</section>
        <section aria-labelledby="heberge"><h2 id="heberge">{T.hebergement[lang]}</h2><p>{T.hebergementTexte[lang]}</p>{statique && <p>{T.hebergementGithub[lang]} <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" rel="noreferrer">docs.github.com</a></p>}<p><Lien vers="mentions">{nomsRoutes.mentions[lang]}</Lien></p></section>
      </div>
      {manques.length > 0 && <p className={s.note}>{T.relire[lang]}</p>}
      <p className={s.date}>{T.jour[lang]} <time dateTime={miseAJour}>{new Date(miseAJour).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' })}</time></p>
    </Section>
  </>
}
