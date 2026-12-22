'use client'
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Bouton } from '@/components/Bouton'
import { effets, exemple, metaux, rangs, T } from '@/content/configurateur'
import { delais, directions, fonctions, profils, projets, reglages, type Delai, type Direction, type IdFonction, type Profil, type TypeProjet } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { aDesPages, chiffrer, choixVide, duree, euros, fourchette, possible, TACHES_MAX, tenir, type Choix } from '@/lib/prix'
import { bornes, hauteurPrix, liste, mini, pages, prixHauteur, prixLigne, visuel, type Tour } from './calcul'
import s from './Questions.module.css'

type Props = { lang: Lang; tour: Tour; repondre: (i: number, p: Partial<Choix>, reportes?: IdFonction[]) => void; aller: (i: number) => void }
const cles = <K extends string>(o: Record<K, unknown>) => Object.keys(o) as K[]

/** Une réponse à toucher : une vraie case ou un vrai bouton radio, habillé. Choisie, elle se remplit de métal. */
const Reponse = ({ groupe, multiple, pris, quand, className = '', survol, children }: { groupe: string; multiple?: boolean; pris: boolean; quand: () => void; className?: string; survol?: () => void; children: ReactNode }) => (
  <label className={`${s.reponse} ${className}`} onPointerEnter={survol}>
    <input className="vh" type={multiple ? 'checkbox' : 'radio'} name={groupe} checked={pris} onChange={quand} onFocus={survol} />{children}
  </label>
)

export const Vous = ({ lang, tour: { choix, fait }, repondre }: Props) => (
  <div className={s.mots}>{cles(profils).map(p => <Reponse key={p} groupe="profil" pris={fait[0] && choix.profil === p} quand={() => repondre(0, { profil: p as Profil })} className={s.mot}>{profils[p][lang]}</Reponse>)}</div>
)

export const Projets = ({ lang, tour: { choix }, repondre }: Props) => (
  <div className={s.projets}>
    {cles(projets).map((p: TypeProjet) => {
      const pris = choix.projets.includes(p), n = pris ? choix.projets.filter(x => x !== p) : [...choix.projets, p]
      return <Reponse key={p} groupe="projets" multiple pris={pris} quand={() => repondre(1, { projets: n, fonctions: choix.fonctions.filter(f => possible(f, n)) })} className={s.projet}><strong>{projets[p].nom[lang]}</strong><span>{projets[p].aide[lang]}</span></Reponse>
    })}
  </div>
)

export function Style({ lang, tour: { choix, fait }, repondre }: Props) {
  return (
    <div className={s.styles}>
      <div className={s.noms}>
        {cles(directions).map((d: Direction) => <Reponse key={d} groupe="style" pris={fait[2] && choix.direction === d} quand={() => repondre(2, { direction: d })} className={s.nom}>{directions[d].nom[lang]}</Reponse>)}
      </div>
      <Exemple lang={lang} style={choix.direction} />
      {!visuel(choix) && <p className={`petit ${s.note}`}>{T.styleInutile[lang]}</p>}
    </div>
  )
}

/** La même petite page, habillée par chaque style. Le pointeur y agit à chaque fois d'une façon différente. */
export function Exemple({ lang, style }: { lang: Lang; style: Direction }) {
  const [ouvert, setOuvert] = useState(false), ref = useRef<HTMLDivElement>(null)
  return (
    <figure className={s.exemple}>
      <div ref={ref} className={s.page} data-style={style} data-ouvert={ouvert || undefined} style={{ '--x': .5, '--y': .5 } as CSSProperties}
        onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--x', ((e.clientX - r.left) / r.width).toFixed(3)); e.currentTarget.style.setProperty('--y', ((e.clientY - r.top) / r.height).toFixed(3)) }}>
        <i className={s.fondA} /><i className={s.fondB} />
        <p className={s.enseigne}>{exemple.enseigne[lang]}</p>
        <p className={s.accroche}>{exemple.titre[lang].split(' ').map((m, i) => <span key={i}>{m} </span>)}</p>
        <p className={s.horaires} aria-live="polite">{ouvert && exemple.horaires[lang]}</p>
        <button type="button" onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert}>{exemple[ouvert ? 'cacher' : 'voir'][lang]}</button>
      </div>
      <figcaption className="petit"><b>{metaux[style].nom[lang][0].toUpperCase() + metaux[style].nom[lang].slice(1)}.</b> {exemple.legende[lang]}</figcaption>
    </figure>
  )
}

const Compteur = ({ id, titre, aide, n, max, dit, quand }: { id: string; titre: string; aide: string; n: number; max: number; dit: string; quand: (n: number) => void }) => (
  <div className={s.pages}>
    <label htmlFor={id}>{titre}</label><output htmlFor={id}>{dit}</output>
    <input id={id} type="range" min={1} max={max} value={n} aria-describedby={`${id}-aide`} aria-valuetext={dit} onChange={e => quand(+e.target.value)} style={{ '--v': (n - 1) / (max - 1) } as CSSProperties} />
    <p id={`${id}-aide`} className="petit">{aide}</p>
  </div>
)

export function Fonctions({ lang, tour: { choix, fait }, repondre }: Props) {
  const [vue, setVue] = useState<IdFonction | null>(null)
  const seule = (f: IdFonction) => chiffrer({ ...(choix.projets.length ? choix : choixVide), projets: choix.projets.length ? choix.projets : ['site'], fonctions: [f] }).lignes.findLast(l => l.id === f)
  const ligne = vue && seule(vue), utiles = cles(fonctions).filter((f: IdFonction) => possible(f, choix.projets))
  const pris = (f: IdFonction) => 'compris' in fonctions[f] && (fonctions[f].compris as readonly TypeProjet[]).some(p => choix.projets.includes(p)), offertes = utiles.filter(f => !pris(f)), deja = utiles.filter(pris), seul = choix.projets.includes('automatisation')
  const taches = (seul || choix.fonctions.includes('automatisation')) && <Compteur id="taches" titre={T.taches[lang]} aide={T.tachesAide[lang]} n={choix.taches} max={TACHES_MAX} dit={`${choix.taches} ${T.tache[lang][choix.taches > 1 ? 1 : 0]}`} quand={n => repondre(3, { taches: n })} />
  return (
    <div className={s.fonctions}>
      {(!choix.projets.length || aDesPages(choix)) && <Compteur id="pages" titre={T.pages[lang]} aide={T.pagesAide[lang]} n={choix.pages} max={reglages.pagesMax} dit={pages(choix.pages, lang)} quand={n => repondre(3, { pages: n })} />}
      {seul && taches}
      {([1, 2, 3] as const).map(r => {
        const F = offertes.filter(f => fonctions[f].rang === r)
        return F.length > 0 && (
          <fieldset key={r} className={s.assise}>
            <legend>{rangs[r][lang]}</legend>
            {F.map(f => { const pris = choix.fonctions.includes(f); return <Reponse key={f} groupe="fonctions" multiple pris={pris} survol={() => setVue(f)} quand={() => { setVue(f); repondre(3, { fonctions: pris ? choix.fonctions.filter(x => x !== f) : [...choix.fonctions, f] }) }} className={s.bloc}>{fonctions[f].nom[lang]}</Reponse> })}
          </fieldset>
        )
      })}
      {deja.length > 0 && <p className="petit">{T.dejaCompris[lang]}{lang === 'fr' ? '\u00a0' : ''}: {liste(deja.map(f => mini(fonctions[f].nom[lang])), lang)}.</p>}
      {!seul && taches}
      <p className={s.detail} aria-live="polite">
        {vue && ligne ? <><b>{fonctions[vue].nom[lang]}{lang === 'fr' ? '\u00a0' : ''}: {prixLigne(ligne, lang)}.</b> {fonctions[vue].aide[lang]} {fait[3] && choix.fonctions.includes(vue) && effets[vue][lang]}</> : T.touchez[lang]}
      </p>
    </div>
  )
}

export function Budget({ lang, tour: { choix, fait }, repondre, aller }: Props) {
  const b = choix.budget, t = tenir(choix), c = t.choix, verser = (e: number | null) => repondre(4, { budget: e && Math.min(1e6, e) })
  // ce qui change dans la version plus petite, au-delà des fonctions remises à plus tard
  const moins = [c.taches < choix.taches && `${c.taches} ${T.tache[lang][c.taches > 1 ? 1 : 0]}`, c.pages < choix.pages && pages(c.pages, lang), c.delai !== choix.delai && T.sansUrgence[lang], c.direction !== choix.direction && T.styleSimple[lang]].filter(x => typeof x === 'string')
  const prendre = () => { repondre(3, c, t.reportes); if (c.delai !== choix.delai) repondre(5, {}); if (c.direction !== choix.direction) repondre(2, {}) }
  return (
    <div className={s.budget}>
      <label className={s.somme} style={{ '--n': b ? new Intl.NumberFormat('fr-FR').format(b).length : 1 } as CSSProperties}><span className="vh">{T.somme[lang]}</span>{lang === 'en' && <span aria-hidden="true">€</span>}
        <input inputMode="numeric" autoComplete="off" value={b ? new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-IE').format(b) : ''} placeholder="0" onChange={e => verser(+e.target.value.replace(/\D/g, '').slice(0, 7) || null)} />{lang === 'fr' && <span aria-hidden="true">€</span>}</label>
      <input type="range" className={s.vanne} aria-label={T.curseur[lang]} min={.5} max={8.9} step={.05} value={b ? hauteurPrix(b) : .5} aria-valuetext={b ? euros(b, lang) : euros(0, lang)} onChange={e => verser(prixHauteur(+e.target.value))} style={{ '--v': b ? (hauteurPrix(b) - .5) / 8.4 : 0 } as CSSProperties} />
      <div className={s.verdict} aria-live="polite">
        {!b ? <p>{T.budgetVide[lang]}</p> : !choix.projets.length ? <p>{T.sansProjet[lang]}</p>
          : b >= bornes(choix, fait)[1] ? <p>{T.large[lang]}</p> : c === choix ? <p>{T.entre[lang]}</p>
          : t.tient && moins.length ? <><p>{T.reduire[lang].replace('{b}', euros(b, lang)).replace('{quoi}', [...moins, ...(t.reportes.length ? [T.sansOptions[lang]] : [])].join(', ')).replace('{prix}', fourchette(chiffrer(c).cuivre, lang))}</p><Bouton onClick={prendre}>{T.reduireBouton[lang]}</Bouton></>
          : t.tient ? <><p>{T.reporter[lang].replace('{quoi}', liste(t.reportes.map(f => mini(fonctions[f].nom[lang])), lang))}</p><Bouton onClick={() => repondre(4, { fonctions: t.choix.fonctions }, t.reportes)}>{T.reporterBouton[lang]}</Bouton></>
          : <><p>{T.tropCourt[lang].replace('{prix}', euros(chiffrer(c).cuivre[0], lang))}</p><Bouton genre="ligne" onClick={() => aller(1)}>{T.revoir[lang]}</Bouton></>}
      </div>
    </div>
  )
}

export function Rythme({ lang, tour: { choix, fait }, repondre }: Props) {
  const D = cles(delais).map((k: Delai) => ({ k, sem: chiffrer({ ...choix, delai: k }).semaines })), max = Math.max(1, ...D.map(d => d.sem[1]))
  return (
    <div className={s.rythmes}>
      {D.map(({ k, sem }) => {
        const p = Math.round((delais[k].k - 1) * 100)
        return (
          <Reponse key={k} groupe="rythme" pris={fait[5] && choix.delai === k} quand={() => repondre(5, { delai: k })} className={s.rythme}>
            <strong>{delais[k].nom[lang]}</strong>
            {sem[1] > 0 && <i className={s.temps} style={{ '--a': sem[0] / max, '--b': sem[1] / max } as CSSProperties} />}
            <span>{[sem[1] > 0 && T.semaines[lang].replace('{d}', duree(sem, lang)), p ? T[p > 0 ? 'plus' : 'moins'][lang].replace('{n}', String(Math.abs(p))) : T.pareil[lang]].filter(Boolean).join(', ')}</span>
          </Reponse>
        )
      })}
    </div>
  )
}
export const ecrans = [Vous, Projets, Style, Fonctions, Budget, Rythme]
