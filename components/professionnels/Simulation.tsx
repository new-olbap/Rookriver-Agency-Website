'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Icone } from '@/components/Icone'
import { LigneEau } from '@/components/Eau'
import { Titre } from '@/components/Titre'
import { defilerVers } from '@/components/Vie'
import { ids, jours, metiers, semaine, simu as T, tables, type IdMetier } from '@/content/professionnels'
import type { Lang } from '@/lib/i18n'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { Devanture } from './Devantures'
import { useMetier } from './etat'
import { barres, completer, depart, DERNIERE, heure, journal, manque, moment, pris, tablePrise, type Champ, type Rep } from './moteur'
import { Table, Telephone } from './Telephone'
import s from './Simulation.module.css'

const CLE = 'M12 4l5 3v5l-5 3-5-3V7zM12 15v10M12 19h5v4', COLIS = 'M3 8h18v15H3zM3 13h18M12 8v5'
const OBJET: Partial<Record<IdMetier, string>> = { hotel: CLE, immobilier: CLE, ecommerce: COLIS, commerce: 'M3 11h18l-3 12H6zM7 11l5-7 5 7' }

/** L'agenda ou la salle : ce qui se remplit pendant que le client répond. */
function Planche({ m, lang, r, pose }: { m: IdMetier; lang: Lang; r: Rep; pose: boolean }) {
  if (m === 'restaurant') return <ul className={s.salle}>{tables.map((p, i) => { const lui = pose && r.table === i, prise = r.creneau != null && tablePrise(r.jour, r.creneau, i); return <li key={i} data-etat={lui ? 'lui' : prise ? 'pris' : 'libre'}><Table places={p} /><span>{i + 1}</span><small>{lui ? r.nom : prise ? T.tel.prise[lang] : T.bord.libre[lang]}</small></li> })}</ul>
  return (
    <table className={s.agenda}>
      <thead><tr><td />{jours[lang].map(j => <th key={j} scope="col">{j}</th>)}</tr></thead>
      <tbody>{metiers[m].simu.creneaux[lang].map((c, i) => <tr key={c}><th scope="row">{c}</th>{jours[lang].map((j, k) => { const lui = pose && r.jour === k && r.creneau === i, prise = pris(k, i); return <td key={j} data-etat={lui ? 'lui' : prise ? 'pris' : 'libre'}><span>{(lui || prise) && OBJET[m] && <svg viewBox="0 0 24 28" aria-hidden="true"><path d={OBJET[m]} /></svg>}{lui ? r.nom : prise ? T.bord.pris[lang] : T.bord.libre[lang]}</span></td> })}</tr>)}</tbody>
    </table>
  )
}
function Bord({ m, lang, r }: { m: IdMetier; lang: Lang; r: Rep }) {
  const B = barres(m, r), max = Math.max(...B.map(b => b.base + b.plus))
  return <figure className={s.bord}>
    <figcaption>{metiers[m].simu.barres.titre[lang]}</figcaption>
    <ul>{B.map((b, i) => <li key={i}><span className={s.nombre}>{b.base + b.plus}</span><span className={s.barre} style={{ '--v': b.base / max, '--p': b.plus / max } as CSSProperties} title={`${semaine[lang][i]}${lang === 'fr' ? '\u00a0:' : ':'} ${b.base + b.plus}`}>{b.plus > 0 && <b><span>+{b.plus}</span></b>}<i /></span><span>{semaine[lang][i]}</span></li>)}</ul>
    <p>{T.bord[r.presence === 'non' ? 'annule' : 'exemple'][lang]}</p>
  </figure>
}

function Scene({ m, lang }: { m: IdMetier; lang: Lang }) {
  const [etape, setEtape] = useState(0), [r, setR] = useState<Rep>(() => depart(m)), [erreur, setErreur] = useState<Champ | null>(null), [lecture, setLecture] = useState(false), [cote, setCote] = useState(0), [vus, setVus] = useState(1)
  const ecrans = useRef<HTMLDivElement>(null)
  const J = journal(m, etape, r, lang), F = J.flat(), a = F.filter(f => !f.vous).length, b = F.length - a, t = moment(m, etape, r, lang), nouveaux = J[etape]
  const pose = etape > 2 && r.presence !== 'non', finie = etape === DERNIERE

  /** Va à une étape en complétant ce que le visiteur n'a pas rempli. */
  const aller = (but: number, p?: Partial<Rep>, brut?: boolean) => {
    let n = { ...r, ...p }
    if (!brut) for (let e = etape; e < but; e++) n = completer(m, e, n, lang)
    setR(n); setErreur(null); setEtape(Math.max(0, Math.min(DERNIERE, but))); if (but > etape) jouer(but === 3 ? 'reussite' : 'goutte')
  }
  const repondre = (p: Partial<Rep>) => { setR({ ...r, ...p }); setErreur(null); setLecture(false) }
  const suivre = () => { setLecture(false); const x = manque(m, etape, r); if (x) { setErreur(x); jouer('erreur') } else aller(etape + 1) }
  const sauter = (e: number, p?: Partial<Rep>) => { setLecture(false); aller(e, p, true) }
  const pas = useRef<() => void>(undefined)
  useEffect(() => { pas.current = () => {
    const n = completer(m, etape, r, lang)
    if (JSON.stringify(n) !== JSON.stringify(r)) return setR(n) // d'abord la réponse, puis l'étape : on voit le client choisir
    aller(etape + 1)
  } })
  useEffect(() => { if (!lecture || finie) return; const id = setTimeout(() => pas.current?.(), etape > 2 ? 3400 : 1900); return () => clearTimeout(id) }, [lecture, etape, r, finie])
  const lire = () => { if (finie) aller(0, depart(m), true); setLecture(finie || !lecture) }

  const passer = (i: number) => ecrans.current!.scrollTo({ left: i * ecrans.current!.clientWidth, behavior: usePrefs.getState().reduit ? 'instant' : 'smooth' })
  const suivreGeste = () => { const e = ecrans.current!; if (e.scrollWidth > e.clientWidth + 9) { const c = Math.round(e.scrollLeft / e.clientWidth); setCote(c); if (c) setVus(F.length) } }
  const attente = Math.max(0, F.length - (cote ? F.length : vus))
  const bilan = T.bilan[lang][b > 1 ? 1 : 0].replace('{a}', String(a)).replace('{b}', String(b)), dit = F.length === 1 ? T.une[lang] : b ? bilan : bilan.replace(/,.*/, '.')
  const avant = nouveaux.length > 3 ? [] : J.slice(0, -1).flat().slice(nouveaux.length - 4).reverse()

  return <div>
    <div className={s.onglets} role="group" aria-label={T.changer[lang]}>{[T.client[lang], T.vous[lang]].map((x, i) => <button key={x} aria-pressed={cote === i} onClick={() => passer(i)}>{x}{i === 1 && attente > 0 && <b>+{attente}</b>}</button>)}</div>
    <div ref={ecrans} className={s.ecrans} data-cote={cote} onScroll={suivreGeste}>
      <div className={s.gauche}><Telephone m={m} lang={lang} etape={etape} r={r} erreur={erreur} repondre={repondre} suivre={suivre} sauter={sauter} fin={<div className={s.fin}>
        <button onClick={() => sauter(4, { presence: '', note: 0 })}>{T.tel[r.presence === 'non' ? 'autreOui' : 'autre'][lang]}</button>
        <button onClick={() => defilerVers('#prix')}>{T.tel.voir[lang]}</button>
      </div>} /></div>
      <svg className={s.filet} viewBox="0 0 200 600" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 330C100 330 50 150 176 150" /><path key={etape} className={s.flot} pathLength={1} d="M-10 330C100 330 50 150 176 150" /></svg>
      <div className={s.droite}>
        <div className={s.horloge}><p className={s.heure}>{heure(t.h, t.min, lang)}</p><p className={s.jour}>{t.jour}</p><p className={s.etat}>{T.etat[lang][etape]}</p></div>
        <div className={s.maison}><Devanture id={m} enseigne="" vue="coupe" ouvert={etape > 2} vide={etape !== 5 || r.presence === 'non'} eteint={etape < 4} /></div>
        <div className={s.faits}>
          <ul key={etape}>{nouveaux.map((f, i) => <li key={f.cle} data-vous={f.vous || undefined} style={{ '--i': i } as CSSProperties}><p>{f.texte}</p><small>{f.vous ? T.attend[lang] : T.sans[lang]}</small></li>)}</ul>
          {finie ? <p className={s.reste}><strong>{T.faits.reste[lang]}</strong>{metiers[m].simu.reste[lang]}</p> : avant.length > 0 && <ol><li><strong>{T.avant[lang]}</strong></li>{avant.map(f => <li key={f.cle}>{f.texte}</li>)}</ol>}
        </div>
        <div className={s.planche}>{finie ? <Bord m={m} lang={lang} r={r} /> : <><h3>{T.bord[m === 'restaurant' ? 'salle' : 'agenda'][lang]}</h3><Planche m={m} lang={lang} r={r} pose={pose} /></>}</div>
        <div className={s.mur}><div aria-hidden="true">{F.map(f => <i key={f.cle} data-vous={f.vous || undefined} />)}</div><p role="status">{dit}</p></div>
      </div>
    </div>
    <div className={s.commandes}>
      <button onClick={() => { setLecture(false); aller(etape - 1) }} aria-disabled={!etape} aria-label={T.retour[lang]}><Icone nom="gauche" /></button>
      <button className={s.lire} onClick={lire} aria-label={finie ? T.recommencer[lang] : lecture ? T.pause[lang] : T.lire[lang]}><Icone nom={finie ? 'rejouer' : lecture ? 'pause' : 'lecture'} /><span>{finie ? T.recommencer[lang] : lecture ? T.pause[lang] : T.lire[lang]}</span></button>
      <button onClick={() => { setLecture(false); if (!finie) aller(etape + 1) }} aria-disabled={finie} aria-label={T.suite[lang]}><Icone nom="droite" /></button>
      <ol style={{ '--e': etape / DERNIERE } as CSSProperties}>{T.etapes[lang].map((x, i) => <li key={x}><button aria-current={i === etape ? 'step' : undefined} data-fait={i <= etape || undefined} onClick={() => { setLecture(false); aller(i) }}>{x}</button></li>)}</ol>
      <p className={s.ou}>{T.etapes[lang][etape]}</p>
    </div>
  </div>
}

/** Écran partagé : le client à gauche, la maison à droite. Tout se déduit de l'étape et des réponses, donc tout se rembobine. */
export function Simulation({ lang }: { lang: Lang }) {
  const { metier, choisir } = useMetier()
  return (
    <section id="simulation" data-theme="nuit" className={s.simu}>
      <LigneEau />
      <div className={s.tete}>
        <Titre taille={1}>{T.titre[lang]}</Titre>
        <p><i>{T.chapo[lang]}</i><i>{T.chapoEtroit[lang]}</i> <span>{T.exemple[lang]}</span></p>
        <label className={s.metier}><span>{T.changer[lang]}</span><select value={metier} onChange={e => choisir(e.target.value as IdMetier)}>{ids.map(m => <option key={m} value={m}>{metiers[m].enseigne[lang]}</option>)}</select><Icone nom="bas" taille="1em" /></label>
      </div>
      <Scene key={metier} m={metier} lang={lang} />
    </section>
  )
}
