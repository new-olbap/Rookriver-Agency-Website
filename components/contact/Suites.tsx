'use client'
import { useRef, useState } from 'react'
import { Bouton } from '@/components/Bouton'
import { Titre } from '@/components/Titre'
import { apres, mots, contact as T } from '@/content/contact'
import { mention, projets, provisoire, reglages, valide, type TypeProjet } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { borner, useProgression } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { aDesPages, chiffrer, choixVide, fourchette, versAdresse } from '@/lib/prix'
import s from './Suites.module.css'

/** le cours de la rivière, d'une note à l'autre */
const COURS = 'M60 0C60 60 104 70 104 130S16 220 16 290S104 390 104 460S16 560 16 630S84 730 84 800S60 880 60 1000'

/** La réponse du studio, écrite au fil du défilement. La rivière va de ce qu'on fait à ce que vous lisez. */
export function Reponse({ lang }: { lang: Lang }) {
  const boite = useRef<HTMLDivElement>(null), trait = useRef<SVGPathElement>(null), goutte = useRef<HTMLSpanElement>(null)
  const fixe = usePrefs(p => p.reduit)
  const prix = fourchette(chiffrer({ ...choixVide, projets: ['site'], pages: 4, fonctions: ['reservation'] }).cuivre, lang)
  useProgression(boite, p => {
    if (!trait.current || fixe) return
    const x = borner((p - .22) / .5), L = trait.current.getTotalLength(), a = trait.current.getPointAtLength(L * x)
    trait.current.ownerSVGElement!.style.clipPath = `inset(-2rem -2rem ${100 - a.y / 10}%)`
    goutte.current!.style.left = `${a.x / 1.2}%`; goutte.current!.style.top = `${a.y / 10}%`
  })
  return (
    <div ref={boite} className={s.reponse} data-fixe={fixe || undefined}>
      <div className={s.cours} aria-hidden="true">
        <svg viewBox="0 0 120 1000" preserveAspectRatio="none"><path d={COURS} className={s.lit} /></svg>
        <svg viewBox="0 0 120 1000" preserveAspectRatio="none" className={s.dessus}><path ref={trait} d={COURS} className={s.eau} /></svg>
        <span ref={goutte} />
      </div>
      <ol>{apres.passages.map((p, i) => <li key={i}><p className={s.note}>{p.note[lang]}</p><p className={s.passage}>{p.texte[lang].replace('{prix}', prix)}{i === 2 && <small>{mention[lang]}{!valide && ` ${provisoire[lang]}`}</small>}</p></li>)}</ol>
      <p className={s.signature}>Rook &amp; River</p>
    </div>
  )
}

/** Une phrase à trous, pour ceux qui n'ont pas les mots : elle devient une estimation jointe à la lettre. */
export function Phrase({ lang }: { lang: Lang }) {
  const [quoi, setQuoi] = useState<TypeProjet>('site'), [pages, setPages] = useState(3)
  const choix = { ...choixVide, projets: [quoi], pages }, d = chiffrer(choix), pag = aDesPages(choix), adresse = '?' + versAdresse(choix)
  return (
    <div className={`grille ${s.phrase}`}>
      <Titre taille={2} className={s.phraseTitre}>{mots.titre[lang]}</Titre>
      <p className={`chapo ${s.phraseTexte}`}>{mots.texte[lang]}</p>
      <p className={s.trous}>
        {mots.avant[lang]}{' '}
        <select aria-label={mots.quoi[lang]} value={quoi} onChange={e => setQuoi(e.target.value as TypeProjet)}>{Object.entries(projets).map(([k, p]) => <option key={k} value={k}>{p.nom[lang].replace(/^./, c => c.toLowerCase())}</option>)}</select>
        {pag && <>{' '}{mots.de[lang]}{' '}<select aria-label={mots.combien[lang]} value={pages} onChange={e => setPages(+e.target.value)}>{Array.from({ length: Math.min(12, reglages.pagesMax) }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>{' '}{pages > 1 ? mots.pages[lang] : mots.page[lang]}</>}.
      </p>
      <div className={s.prix} aria-live="polite">
        <p><strong>{fourchette(d.cuivre, lang)}</strong>{lang === 'fr' ? ', une fois' : ', once'}</p>
        {d.eau[1] > 0 && <p>{lang === 'fr' ? 'puis ' : 'then '}{fourchette(d.eau, lang)} {T.parMois[lang]}</p>}
        <p className="petit">{mention[lang]}{!valide && ` ${provisoire[lang]}`}</p>
      </div>
      <div className={s.phraseActions}>
        <Bouton vers="contact" suite={adresse} grand>{mots.joindre[lang]}</Bouton>
        <Bouton vers="configurateur" suite={adresse} genre="ligne" grand>{mots.preciser[lang]}</Bouton>
      </div>
    </div>
  )
}
