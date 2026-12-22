'use client'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Icone } from '@/components/Icone'
import { carte, jours, metiers, simu as T, tables, type IdMetier } from '@/content/professionnels'
import type { Lang } from '@/lib/i18n'
import { Devanture } from './Devantures'
import { heure, moment, pris, remplir, resteTable, tableConvient, type Champ, type Rep } from './moteur'
import s from './Telephone.module.css'

/** Une table vue de dessus, avec ses chaises. */
export const Table = ({ places }: { places: number }) => {
  const l = places === 2 ? 26 : places === 4 ? 40 : 62, x = 40 - l / 2, c = places / 2
  return <svg viewBox="0 0 80 62" aria-hidden="true"><path className={s.chaises} d={Array.from({ length: c }, (_, i) => { const a = x + l * (i + .5) / c - 6; return `M${a} 7h12v7h-12zM${a} 48h12v7h-12z` }).join('')} /><path className={s.plateau} d={`M${x} 17h${l}v28h${-l}z`} /></svg>
}

/** Le téléphone du client : une petite interface qui marche vraiment. */
export function Telephone({ m, lang, etape, r, erreur, repondre, suivre, sauter, fin }: { m: IdMetier; lang: Lang; etape: number; r: Rep; erreur: Champ | null; repondre: (p: Partial<Rep>) => void; suivre: () => void; sauter: (e: number, p?: Partial<Rep>) => void; fin: ReactNode }) {
  const S = metiers[m].simu, t = moment(m, etape, r, lang), resto = m === 'restaurant', [f, e, a] = metiers[m].teinte
  const ecran = useRef<HTMLDivElement>(null), dedans = useRef(false)
  // le bouton qu'on vient de presser a disparu : on garde le lecteur d'écran et le clavier dans le téléphone
  useEffect(() => { if (dedans.current && document.activeElement === document.body) ecran.current?.querySelector<HTMLElement>('[data-tete]')?.focus({ preventScroll: true }); ecran.current?.scrollTo(0, etape > 3 ? 9999 : 0) }, [etape])
  useEffect(() => { if (erreur) ecran.current?.querySelector<HTMLElement>(`[data-champ='${erreur}'] :is(input, button:not(:disabled))`)?.focus() }, [erreur])
  const dire = (c: Champ) => erreur === c && <p className={s.erreur} role="alert"><Icone nom="fermer" taille="1em" />{T.erreurs[c][lang]}</p>
  const tete = (x: string) => <h3 tabIndex={-1} data-tete>{x}</h3>
  const bulle = (x: string, moi?: boolean) => <p className={moi ? s.moi : s.bulle}>{x}</p>
  const suite = (x: string, e?: number) => <button className={s.cta} onClick={() => e == null ? suivre() : sauter(e)}>{x}</button>

  /** la conversation, du premier message à l'étape demandée */
  const fil = (e: number) => [[3, remplir(S.confirme, m, r, lang)], [4, remplir(S.rappel, m, r, lang)], e > 4 && [4, T.tel[r.presence === 'non' ? 'annuler' : 'viens'][lang], 1], [5, r.presence === 'non' ? T.tel.revenir[lang] : remplir(S.avis, m, r, lang)], e > 5 && r.presence !== 'non' && [5, `${r.note} / 5`, 1]].map((x, i) => {
    if (!x || (x[0] as number) > e) return null
    const quand = moment(m, x[0] as number, r, lang)
    return <div key={i} className={x[2] ? s.reponse : undefined}>{!x[2] && <p className={s.quand}>{quand.jour}, {heure(quand.h, quand.min, lang)}</p>}{bulle(x[1] as string, !!x[2])}</div>
  })

  const vues = [
    <>
      <div className={s.image}><Devanture id={m} enseigne="" vue="coupe" ouvert /></div>
      {tete(S.accroche[lang])}
      {resto ? <div className={s.carte}>{carte.map((plats, i) => <div key={i}><h4>{S.offres[lang][i]}</h4>{plats.map(p => <p key={p.nom.fr}>{p.nom[lang]}{p.contient.length > 0 && <small>{T.tel.contient[lang]} {p.contient.map(c => S.extra.choix![lang][c].toLowerCase()).join(', ')}</small>}</p>)}</div>)}</div>
        : <ul className={s.offres}>{S.offres[lang].map((o, i) => <li key={o}><button aria-pressed={r.offre === i} onClick={() => sauter(1, { offre: i })}>{o}<Icone nom="droite" taille="1em" /></button></li>)}</ul>}
      {suite(S.bouton[lang])}
    </>,
    <>
      {tete(resto ? S.bouton[lang] : S.offres[lang][r.offre])}
      {S.n && <div className={s.nombre}><span id="combien">{S.n.nom[lang]}</span><button aria-label={`${S.n.nom[lang]} : -1`} aria-disabled={r.n < 2} onClick={() => repondre({ n: Math.max(1, r.n - 1) })}><Icone nom="moins" /></button><output aria-labelledby="combien">{r.n}</output><button aria-label={`${S.n.nom[lang]} : +1`} aria-disabled={r.n >= S.n.max} onClick={() => repondre({ n: Math.min(S.n!.max, r.n + 1) })}><Icone nom="plus" /></button></div>}
      <fieldset><legend>{T.tel.jour[lang]}</legend><div className={s.jours}>{jours[lang].map((j, i) => <button key={j} aria-pressed={r.jour === i} onClick={() => repondre({ jour: i, ...(r.creneau != null && !resto && pris(i, r.creneau) && { creneau: null }) })}>{j}</button>)}</div></fieldset>
      <fieldset data-champ="creneau"><legend>{S.choisir[lang]}</legend><div className={`${s.heures} ${S.creneaux[lang][0].length > 8 ? s.longs : ''}`}>{S.creneaux[lang].map((c, i) => { const non = !resto && pris(r.jour, i); return <button key={c} disabled={non} aria-pressed={r.creneau === i} onClick={() => repondre({ creneau: i })}>{c}{non && <span className="vh"> {T.tel.prise[lang]}</span>}</button> })}</div>{dire('creneau')}</fieldset>
      {resto && r.creneau != null && <fieldset data-champ="table"><legend>{T.tel.table[lang]}</legend>
        {resteTable(r) ? <div className={s.salle}>{tables.map((p, i) => <button key={i} disabled={!tableConvient(r, i)} aria-pressed={r.table === i && tableConvient(r, i)} aria-label={T.tel.tableN[lang].replace('{t}', String(i + 1)).replace('{p}', String(p))} onClick={() => repondre({ table: i })}><Table places={p} /><span>{i + 1}</span></button>)}</div>
          : <p className={s.vide} role="status">{T.tel.complet[lang].replace('{n}', String(r.n))}</p>}{dire('table')}</fieldset>}
      {suite(T.tel.continuer[lang])}
    </>,
    <form noValidate onSubmit={x => { x.preventDefault(); suivre() }}>
      {tete(remplir({ fr: resto ? 'Table {table}, {jour}, {heure}' : '{jour}, {heure}', en: resto ? 'Table {table}, {jour}, {heure}' : '{jour}, {heure}' }, m, r, lang))}
      <button type="button" className={s.lien} onClick={() => sauter(1)}>{T.tel.changer[lang]}</button>
      <div data-champ="nom" className={s.champ}><label htmlFor="sim-nom">{T.tel.nom[lang]}</label><input id="sim-nom" value={r.nom} maxLength={40} autoComplete="off" aria-invalid={erreur === 'nom'} onChange={x => repondre({ nom: x.target.value })} />{dire('nom')}</div>
      {S.extra.choix ? <fieldset><legend>{S.extra.nom[lang]}</legend><div className={s.puces}>{S.extra.choix[lang].map((c, i) => <button type="button" key={c} aria-pressed={r.extra ? r.extra === c : !i} onClick={() => repondre({ extra: c })}>{c}</button>)}</div></fieldset>
        : <div className={s.champ}><label htmlFor="sim-extra">{S.extra.nom[lang]} <small>{T.tel.facultatif[lang]}</small></label><input id="sim-extra" value={r.extra} maxLength={60} autoComplete="off" placeholder={S.extra.exemple[lang]} onChange={x => repondre({ extra: x.target.value })} /></div>}
      {m === 'medical' && <p className={s.note}>{T.tel.sante[lang]}</p>}
      <button className={s.cta}>{S.envoyer[lang]}</button>
    </form>,
    <>{tete(T.tel.messages[lang])}{fil(3)}{suite(T.tel.veille[lang])}</>,
    <>{tete(T.tel.messages[lang])}{fil(4)}
      <div data-champ="presence" className={s.reponses}><button aria-pressed={r.presence === 'oui'} onClick={() => repondre({ presence: 'oui' })}>{T.tel.viens[lang]}</button><button aria-pressed={r.presence === 'non'} onClick={() => repondre({ presence: 'non', note: 0 })}>{T.tel.annuler[lang]}</button>{dire('presence')}</div>
      <div aria-live="polite">{r.presence && bulle(T.tel[r.presence][lang])}</div>
      {suite(r.presence === 'non' ? T.tel.plusTard[lang] : T.tel.jourJ[lang])}</>,
    <>{tete(T.tel.messages[lang])}{fil(5)}{r.presence !== 'non' && <>
      <fieldset data-champ="note"><legend>{T.tel.noter[lang]}</legend><div className={s.notes}>{[1, 2, 3, 4, 5].map(n => <button key={n} aria-pressed={r.note === n} data-plein={r.note >= n || undefined} onClick={() => repondre({ note: n })}>{n}</button>)}</div>{dire('note')}</fieldset>
      <div aria-live="polite">{r.note > 0 && bulle(T.tel.merci[lang])}</div></>}{suite(T.tel.lendemain[lang])}</>,
    <>{tete(T.tel.fin[lang])}{fil(6)}{fin}</>,
  ]
  return (
    <div className={s.tel} style={{ '--f': f, '--e': e, '--a': a } as CSSProperties} onFocus={() => { dedans.current = true }} onBlur={x => { if (x.relatedTarget) dedans.current = x.currentTarget.contains(x.relatedTarget) }}>
      <div className={s.barre} aria-hidden="true"><span>{heure(t.h, t.min, lang)}</span><i /><span>{t.jour}</span></div>
      {etape < 3 && <p className={s.adresse}><Icone nom="site" taille="1.1em" />{T.votre[lang]} {metiers[m].un[lang].replace(/^(une?|an?|mon) /, '').replace(/,.*/, '')}</p>}
      <div ref={ecran} key={etape} className={`${s.ecran} ${etape > 2 ? s.fil : ''}`} data-lenis-prevent>{vues[etape]}</div>
    </div>
  )
}
