'use client'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { ids, page, projets, type IdProjet } from '@/content/particuliers'
import { Bouton } from '@/components/Bouton'
import { Lien } from '@/components/Lien'
import { Titre } from '@/components/Titre'
import { defilerVers } from '@/components/Vie'
import { borner, pointeur, suivre, useImage, useReduit } from '@/lib/mouvement'
import { devisProjet, duree, euros, fourchette, type Devis } from '@/lib/prix'
import { statique } from '@/lib/statique'
import { choixDe, leCas, pagesDe, places, retrouver, type Vise } from './calcul'
import type { Commun } from './Particuliers'
import s from './Etabli.module.css'

/** Profondeur de chaque tour sur la table : plus c'est grand, plus elle bouge avec le regard. */
const LOIN = [.35, .8, .5, 1, .45, .85, .6]
const remplir = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k])

export function Etabli({ vise, lang, dit, choisir, devis }: Commun & { choisir: (v: Vise) => void; devis: Devis }) {
  const boite = useRef<HTMLElement>(null), rang = useRef<HTMLUListElement>(null), pause = useRef(0), doux = useRef({ x: 0, s: 0 })
  const fixe = useReduit(), i = ids.indexOf(vise.projet), X = places(i), P = projets[vise.projet]
  const [mots, setMots] = useState(''), [reponse, setReponse] = useState<'rien' | 'vide' | 'perdu' | 'trouve'>('rien')
  const prendre = (projet: IdProjet) => { setReponse('rien'); choisir({ projet, cas: projets[projet].cas[0].id }) }

  const essayer = () => { defilerVers('#apercu', { decalage: -90 }); document.getElementById('apercu')!.focus({ preventScroll: true }) }

  useImage(boite, (_, dt) => {
    const d = doux.current; d.x = suivre(d.x, pointeur.actif ? pointeur.nx : 0, 4, dt); d.s = borner(scrollY / innerHeight, 0, 1.4)
    const x = d.x.toFixed(3), y = d.s.toFixed(3); boite.current!.style.setProperty('--mx', x); boite.current!.style.setProperty('--s', y); return `${x} ${y}`
  }, !fixe)

  // au doigt, la rangée se fait glisser : la tour arrêtée au milieu est la tour choisie
  const lePlusProche = () => { const r = rang.current!, m = r.scrollLeft + r.clientWidth / 2; return [...r.children].reduce((a, el, k, t) => { const c = (e: Element) => (e as HTMLElement).offsetLeft + (e as HTMLElement).offsetWidth / 2; return Math.abs(c(el) - m) < Math.abs(c(t[a]) - m) ? k : a }, 0) }
  const glisse = () => { clearTimeout(pause.current); pause.current = window.setTimeout(() => { const r = rang.current; if (r && r.scrollWidth > r.clientWidth + 4) { const k = lePlusProche(); if (ids[k] !== vise.projet) prendre(ids[k]) } }, 110) }
  const deja = useRef(false)
  useEffect(() => {
    const r = rang.current!, el = r.children[i] as HTMLElement
    if (r.scrollWidth > r.clientWidth + 4 && lePlusProche() !== i) r.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - r.clientWidth / 2, behavior: deja.current && !fixe ? 'smooth' : 'instant' })
    deja.current = true
  }, [i, fixe])
  useEffect(() => () => clearTimeout(pause.current), [])

  const touche = (e: KeyboardEvent) => {
    const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: ids.length - 1 }[e.key]
    if (k === undefined || !ids[k]) return
    e.preventDefault(); prendre(ids[k]); rang.current!.querySelectorAll('a')[k].focus({ preventScroll: true })
  }
  const chercher = (e: FormEvent) => {
    e.preventDefault()
    if (!mots.trim()) return setReponse('vide')
    const v = retrouver(mots); if (v) choisir(v)
    setReponse(v ? 'trouve' : 'perdu')
  }
  const dits = { exemple: page.exemple[lang], reponse: P.reponse[lang], cas: leCas(vise).nom[lang] }

  return (
    <section ref={boite} data-theme="chaux" className={s.etabli}>
      <div className={s.jour} aria-hidden="true"><i /></div>
      <header className={s.haut}>
        <Titre niveau={1} className={s.h1}>{page.h1[lang]}</Titre>
        <p className={s.chapo}>{remplir(page.chapo[lang], { prix: euros(devisProjet('portfolio').cuivre[0], lang) })}</p>
      </header>
      <h2 id="question" className={s.question}>{page.question[lang]}</h2>
      <img className={s.table} src="/img/particuliers/table.avif" alt="" width={2200} height={330} fetchPriority="high" />
      <ul ref={rang} className={s.rang} aria-labelledby="question" onKeyDown={touche} onScroll={glisse} data-curseur={lang === 'fr' ? 'Choisir' : 'Pick'}>
        {ids.map((id, k) => (
          <li key={id} data-choisi={k === i || undefined} style={{ '--x': X[k].toFixed(2), '--loin': k === i ? 1.7 : LOIN[k], '--ecart': Math.abs(k - i) } as React.CSSProperties}>
            <Lien vers="particuliers" suite={`?projet=${id}`} trait="nu" prefetch={false} draggable={false} aria-current={k === i || undefined} className={s.tour} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (id === vise.projet) essayer(); else prendre(id) }}>
              <img src={`/img/particuliers/${id}.avif`} srcSet={`/img/particuliers/${id}-e.avif 460w, /img/particuliers/${id}.avif 860w`} sizes="(max-width: 860px) 80vw, 32vw" width={860} height={920} alt={projets[id].alt[lang]} loading={Math.abs(k - i) > 1 ? 'lazy' : undefined} fetchPriority={k === i ? undefined : 'low'} draggable={false} />
              <span className={s.carte}>{projets[id].reponse[lang]}</span>
            </Lien>
          </li>
        ))}
      </ul>
      <p className={s.resume}><span aria-live="polite">{remplir(page.resume[lang], { objet: P.objet[lang], pages: pagesDe(choixDe(vise), lang), prix: fourchette(devis.cuivre, lang), duree: duree(devis.semaines, lang) })}</span>{' '}
        <Lien vers="particuliers" suite="#apercu" onClick={e => { e.preventDefault(); essayer() }}>{page.voir[lang]}</Lien></p>
      <form className={s.bande} method="get" onSubmit={chercher} noValidate>
        {statique && <noscript><style>{`.${s.bande}>:not(p){display:none}`}</style></noscript>}
        <label htmlFor="mots">{page.mots[lang]}</label>
        <input id="mots" name="mots" value={mots} onChange={e => { setMots(e.target.value); setReponse('rien') }} placeholder={page.exemple[lang]} maxLength={160} enterKeyHint="search" autoComplete="off" aria-describedby="reponse" aria-invalid={reponse === 'vide' || undefined} />
        <Bouton type="submit" genre="ligne">{page.trouver[lang]}</Bouton>
        <p id="reponse" className={s.reponse} aria-live="polite">
          {reponse === 'rien' ? <span className="petit">{dit}</span> : remplir(page[reponse][lang], dits)}
          {reponse === 'perdu' && <> <button type="button" className={s.vers} onClick={() => { prendre('idee'); rang.current!.querySelectorAll('a')[ids.indexOf('idee')].focus() }}>{page.perduVers[lang]}</button></>}
        </p>
      </form>
    </section>
  )
}
