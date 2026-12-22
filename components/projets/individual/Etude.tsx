'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Lien } from '@/components/Lien'
import { ui } from '@/content/interface'
import type { Lang } from '@/lib/i18n'
import { Accordeon } from './Accordeon'
import { Cases } from './Cases'
import { usePrefs } from '@/lib/prefs'
import { Lou, ORDRE, type Etat, type Vue } from './lou'
import { Phrase } from './Phrase'
import { anybody } from './police'
import { Poids } from './Poids'
import { Prenom } from './Prenom'
import { Supports } from './Supports'
import { textes } from './textes'
import s from './Etude.module.css'

export default function Etude({ lang, prix, pages }: { lang: Lang; prix: string; pages: number }) {
  const t = textes[lang], coeur = useRef<HTMLElement>(null)
  const [{ ouverts, vue }, regler] = useState<{ ouverts: string[]; vue: Vue }>({ ouverts: [], vue: 'libre' })
  const affichages = useRef(new Set<Parameters<Etat['inscrire']>[0]>())
  const inscrire = useCallback<Etat['inscrire']>(f => { affichages.current.add(f); return () => { affichages.current.delete(f) } }, [])
  const fixe = usePrefs(p => p.reduit), courant = useRef<string[]>([]), suite = useRef(0)
  // d'une vue à l'autre, les parenthèses se plient une à une : on voit la phrase s'allonger au lieu de sauter
  const changer = useCallback<Etat['changer']>((but, v = 'libre') => {
    clearTimeout(suite.current)
    const c = courant.current, file = [...ORDRE.filter(id => c.includes(id) && !but.includes(id)).reverse(), ...ORDRE.filter(id => !c.includes(id) && but.includes(id))]
    const pas = () => {
      const id = file.shift(), o = courant.current, n = fixe || !id ? but : o.includes(id) ? o.filter(x => x !== id) : [...o, id]
      const apres = [...affichages.current].map(f => f())
      flushSync(() => regler({ ouverts: courant.current = n, vue: v }))
      apres.forEach(f => f())
      if (!fixe && file.length) suite.current = window.setTimeout(pas, 90)
    }
    pas()
  }, [fixe])
  useEffect(() => () => clearTimeout(suite.current), [])
  const etat = useMemo(() => ({ lang, ouverts, vue, changer, inscrire }), [lang, ouverts, vue, changer, inscrire])

  return (
    <div className={`${anybody.variable} ${s.monde}`}>
      <Lou value={etat}>
        <section data-theme="individual" className={s.ouverture} aria-label={t.ouverture.nom}>
          <div className={s.tete}>
            <p className={s.concept}>{ui.marqueConcept[lang]}<span>{t.ouverture.fictif}</span></p>
            <p className={s.accroche}>{t.ouverture.accroche.replace('{n}', String(pages)).replace('{prix}', prix)}</p>
            <p className={s.appoint}>{t.ouverture.appoint} <Lien vers="particuliers" suite="?projet=travail#apercu">{t.ouverture.photos}</Lien></p>
          </div>
          <h1 className={s.nom} style={{ viewTransitionName: 'projet' }}><span className="vh">INDIVIDUAL</span><Accordeon mots={t.ouverture.mots} tirer={t.phrase.tirer} pli /></h1>
          <p className="vh">{t.ouverture.mots.join(' ').replace('’ ', '’')}</p>
        </section>

        <section ref={coeur} data-theme="individual" className={s.coeur} aria-labelledby="lou">
          <div className={s.legende}>
            <h2 id="lou">{t.phrase.titre}</h2>
            <ul>{t.phrase.legende.map(([signe, sens]) => <li key={signe}><b>{signe}</b> {sens}</li>)}</ul>
          </div>
          <Phrase demo />
        </section>

        <Cases lang={lang} />

        <section data-theme="individual" className={s.raisons} aria-labelledby="raisons">
          <h2 id="raisons">{t.raisons.question}</h2>
          <dl>{t.raisons.choix.map(([titre, texte]) => <div key={titre}><dt>{titre}</dt><dd>{texte}</dd></div>)}</dl>
        </section>

        <Prenom lang={lang} />
        <Supports source={coeur} />
        <Poids lang={lang} />
      </Lou>
    </div>
  )
}
