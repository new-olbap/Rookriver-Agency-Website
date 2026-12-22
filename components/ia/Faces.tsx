'use client'
import { useLayoutEffect, useMemo, useRef, useState, type FC } from 'react'
import { Bouton } from '@/components/Bouton'
import { Icone } from '@/components/Icone'
import { dossier } from '@/content/assistant'
import { champs, conversation, criteres, demandes, longTexte, matin as M, preparer as P, rangerT, repondreT, resumerT, trierT, vracs, type Champ, type Critere, type Metier } from '@/content/ia'
import type { Lang } from '@/lib/i18n'
import { reduit } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { classer, lecture, trier, type Poids } from './calcul'
import s from './Faces.module.css'

type Props = { lang: Lang }

/** Le visiteur joue le client ; chaque réponse porte sa source, qu'on déplie. */
function Repondre({ lang }: Props) {
  const [dits, setDits] = useState([0]), reste = conversation.map((_, i) => i).filter(i => !dits.includes(i)), T = repondreT, fil = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => { fil.current!.scrollTop = 1e5 }, [dits])
  return (
    <div className={s.repondre}>
      <div ref={fil} className={s.fil} role="log" tabIndex={0} aria-label={conversation[0].dit[lang]}>
        <p className={s.lui}>{T.bonjour[lang]}</p>
        {dits.map(i => {
          const c = conversation[i], d = dossier.find(x => x.id === c.piece)
          return <div key={i} className={s.echange}>
            <p className={s.moi}>{c.dit[lang]}</p>
            <div className={s.lui} data-main={d ? undefined : ''}>
              <p>{c.reponse[lang]}</p>
              {d ? <details><summary>{T.source[lang]} {d.titre[lang]}</summary><q>{d.phrases[c.phrase!][lang]}</q></details> : <p className={s.main}><Icone nom="personne" /> {T.main[lang]}</p>}
            </div>
          </div>
        })}
      </div>
      <div className={s.suite}>
        <p>{reste.length ? T.aide[lang] : T.fin[lang]}</p>
        {reste.map(i => <button key={i} type="button" className={s.dire} onClick={() => { jouer('goutte'); setDits([...dits, i]); fil.current!.focus({ preventScroll: true }) }}>{conversation[i].dit[lang]}</button>)}
        {!reste.length && <Bouton genre="ligne" icone="rejouer" onClick={() => setDits([])}>{T.encore[lang]}</Bouton>}
      </div>
    </div>
  )
}

/** Les morceaux utiles quittent le message et coulent, sur une courbe, vers leur case. */
function Ranger({ lang }: Props) {
  const [k, setK] = useState(0), [range, setRange] = useState(false), T = rangerT, bouts = vracs[k].bouts[lang], boite = useRef<HTMLDivElement>(null), avant = useRef<Map<string, DOMRect> | null>(null)
  const valeur = (c: Champ) => bouts.find(b => typeof b !== 'string' && b[0] === c)?.[1]
  const releve = () => new Map([...boite.current!.querySelectorAll<HTMLElement>('[data-c]')].map(e => [e.dataset.c!, e.getBoundingClientRect()]))
  useLayoutEffect(() => {
    const a = avant.current; avant.current = null
    if (!a || reduit()) return
    let n = 0
    for (const e of boite.current!.querySelectorAll<HTMLElement>('[data-c]')) {
      const r = e.getBoundingClientRect(), o = a.get(e.dataset.c!); if (!o) continue
      const t = { duration: 950, delay: n++ * 90, fill: 'backwards' as const }
      // deux allures différentes en largeur et en hauteur : la trajectoire devient une courbe
      e.animate({ translate: [`${o.left - r.left}px 0`, '0 0'] }, { ...t, easing: 'cubic-bezier(.16,1,.3,1)' })
      e.animate({ transform: [`translateY(${o.top - r.top}px)`, 'none'] }, { ...t, easing: 'cubic-bezier(.6,0,.2,1)' })
    }
  }, [range])
  const basculer = () => { avant.current = releve(); jouer('vague'); setRange(!range) }
  return (
    <div ref={boite} className={s.ranger}>
      <div className={s.vrac}>
        <div className={s.choix} role="group" aria-label={T.choix[lang]}>{vracs.map((v, i) => <button key={i} type="button" aria-pressed={k === i} onClick={() => { setK(i); setRange(false) }}>{v.nom[lang]}</button>)}</div>
        <p className={s.message}>{bouts.map((b, i) => typeof b === 'string' ? <span key={i}>{b}</span> : range ? <span key={i} className={s.parti}>{b[1]}</span> : <strong key={i} data-c={b[0]}>{b[1]}</strong>)}</p>
        <Bouton icone={range ? 'rejouer' : undefined} genre={range ? 'ligne' : 'plein'} onClick={basculer}>{(range ? T.defaire : T.ranger)[lang]}</Bouton>
      </div>
      <div className={s.fiche} aria-live="polite">
        <dl>
        {(Object.keys(champs) as Champ[]).map(c => <div key={c}><dt>{champs[c][lang]}</dt><dd>{!range ? <span className={s.attente}>{T.attente[lang]}</span> : valeur(c) ? <strong data-c={c}>{valeur(c)}</strong> : <span className={s.absent}>{T.absent[lang]}</span>}</dd></div>)}
        </dl>
        <p>{range && T.fini[lang]}</p>
      </div>
    </div>
  )
}

/** Vrai résumé extractif : rien n'est réécrit, les phrases les moins centrales s'effacent. */
function Resumer({ lang }: Props) {
  const phrases = longTexte.phrases[lang], rangs = useMemo(() => classer(phrases), [phrases]), [n, setN] = useState(phrases.length), [serre, setSerre] = useState(false), T = resumerT, garde = phrases.filter((_, i) => rangs[i] < n)
  return (
    <div className={s.resumer}>
      <div className={s.document}><h4>{longTexte.titre[lang]}</h4><p data-serre={serre || undefined}>{phrases.map((p, i) => <span key={i} data-parti={rangs[i] >= n || undefined} data-cle={(rangs[i] < n && n < 7) || undefined} aria-hidden={rangs[i] >= n || undefined}>{p} </span>)}</p></div>
      <div className={s.curseur}>
        <label htmlFor="resume">{T.curseur[lang]}</label>
        <input id="resume" type="range" min={2} max={phrases.length} value={n} onChange={e => setN(+e.target.value)} aria-valuetext={`${n} ${T.sur[lang]} ${phrases.length}`} />
        <p className={s.bornes} aria-hidden="true"><span>{T.court[lang]}</span><span>{T.tout[lang]}</span></p>
        <output htmlFor="resume"><strong>{n}</strong> {T.sur[lang]} {phrases.length}<br /><strong>{lecture(garde)}</strong> {T.sec[lang]}</output>
        <label className={s.case}><input type="checkbox" checked={serre} onChange={e => setSerre(e.target.checked)} /> {T.fermer[lang]}</label>
      </div>
      <p className={s.petit}>{T.honnete[lang]}</p>
    </div>
  )
}

/** On règle ce qui compte, les messages changent de place en ligne droite. */
function Trier({ lang }: Props) {
  const [poids, setPoids] = useState<Poids>({ urgence: 2, montant: 1, fidele: 0, attente: 1 }), T = trierT, liste = useRef<HTMLOListElement>(null), avant = useRef(new Map<string, number>())
  const ordre = trier(demandes, poids)
  useLayoutEffect(() => {
    for (const e of liste.current!.children as HTMLCollectionOf<HTMLElement>) {
      const y = e.offsetTop, o = avant.current.get(e.dataset.id!)
      if (o != null && o !== y && !reduit()) e.animate({ transform: [`translateY(${o - y}px)`, 'none'] }, { duration: 520, easing: 'cubic-bezier(.76,0,.14,1)' })
      avant.current.set(e.dataset.id!, y)
    }
  }, [poids])
  return (
    <div className={s.trier}>
      <div className={s.criteres}>
        <h4>{T.compte[lang]}</h4>
        {(Object.keys(criteres) as Critere[]).map(c => (
          <fieldset key={c}><legend>{criteres[c][lang]}</legend><div>{T.poids[lang].map((x, i) => <label key={x}><input type="radio" name={`tri-${c}`} checked={poids[c] === i} onChange={() => { jouer('pierre'); setPoids({ ...poids, [c]: i }) }} /><span>{x}</span></label>)}</div></fieldset>
        ))}
      </div>
      <div>
        <h4>{T.boite[lang]}</h4>
        <ol ref={liste} className={s.pile}>{ordre.map(({ d, raison }) => <li key={d.id} data-id={d.id}><p>{d.dit[lang]}</p><p>{raison ? d.pourquoi[raison][lang] : ''}</p></li>)}</ol>
        <p className={ordre[0].raison ? 'vh' : undefined} aria-live="polite">{ordre[0].raison ? `${T.premier[lang]} ${ordre[0].d.dit[lang]}` : T.rien[lang]}</p>
      </div>
    </div>
  )
}

/** Le brouillon se règle et se corrige. Un humain appuie sur Envoyer, et ici rien ne part. */
function Preparer({ lang }: Props) {
  const [ton, setTon] = useState(1), [texte, setTexte] = useState(P.textes[lang][1]), [mienne, setMienne] = useState<string | null>(null), [etat, setEtat] = useState<'brouillon' | 'vide' | 'parti'>('brouillon'), champ = useRef<HTMLTextAreaElement>(null)
  const regler = (t: number) => { if (texte.trim() && !P.textes[lang].includes(texte)) setMienne(texte); setTon(t); setTexte(P.textes[lang][t]); setEtat('brouillon') }
  const piege = ton === 2 && texte === P.textes[lang][2]
  return (
    <div className={s.preparer}>
      <div className={s.recu}>
        <p className={s.petit}>{P.recuDe[lang]}</p><blockquote>{P.recu[lang]}</blockquote>
        <h4>{P.verifier[lang]}</h4>
        <ul>{P.points[lang].map(([a, b]) => <li key={a}><strong>{a}</strong> {b}</li>)}{piege && <li className={s.piege}>{P.piege[lang]}</li>}</ul>
      </div>
      <div className={s.lettre}>
        <div className={s.ton}><label htmlFor="ton">{P.ton[lang]}</label><input id="ton" type="range" min={0} max={2} value={ton} onChange={e => regler(+e.target.value)} aria-valuetext={P.tons[lang][ton]} disabled={etat === 'parti'} /><output htmlFor="ton">{P.tons[lang][ton]}</output></div>
        <label htmlFor="brouillon" className={s.petit}>{P.brouillon[lang]}</label>
        <textarea ref={champ} id="brouillon" value={texte} readOnly={etat === 'parti'} data-parti={etat === 'parti' || undefined} onChange={e => { setTexte(e.target.value); setMienne(null); setEtat('brouillon') }} aria-invalid={etat === 'vide'} maxLength={1500} />
        <div aria-live="polite">{etat === 'vide' && <p className={s.erreur}>{P.vide[lang]}</p>}{etat === 'parti' && <p className={s.valide}>{P.parti[lang]}</p>}</div>
        <div className={s.gestes}>
          {etat === 'parti' ? <Bouton genre="ligne" icone="rejouer" onClick={() => setEtat('brouillon')}>{P.reprendre[lang]}</Bouton>
            : <Bouton icone="personne" onClick={() => { if (texte.trim()) { jouer('reussite'); setEtat('parti') } else { jouer('erreur'); setEtat('vide'); champ.current?.focus() } }}>{P.envoyer[lang]}</Bouton>}
          {mienne && etat !== 'parti' && <button type="button" className={s.lien} onClick={() => { setTexte(mienne); setMienne(null) }}>{P.mienne[lang]}</button>}
        </div>
      </div>
    </div>
  )
}

/** La liste de la nuit : à gauche ce qui est réglé, à droite ce qu'aucune machine ne doit régler. */
function Matin({ lang }: Props) {
  const [choix, setChoix] = useState<Record<string, number>>({}), reste = M.decisions.length - Object.keys(choix).length
  // le bouton choisi disparaît : le clavier reste sur la même ligne
  const liste = useRef<HTMLUListElement>(null), suivre = (id: string) => requestAnimationFrame(() => liste.current?.querySelector<HTMLElement>(`[data-id=${id}] button`)?.focus({ preventScroll: true }))
  const retirer = (id: string) => setChoix(c => { const { [id]: _, ...r } = c; return r })
  return (
    <div className={s.matin}>
      <div><p className={s.heure}>{M.heure[lang]}</p><h4>{M.fait[lang]}</h4><ul className={s.faits}>{M.faits[lang].map(f => <li key={f}><Icone nom="coche" />{f}</li>)}</ul></div>
      <div className={s.decisions}>
        <h4>{M.attend[lang]}</h4>
        <ul ref={liste}>{M.decisions.map(d => {
          const c = choix[d.id]
          return <li key={d.id} data-id={d.id} data-fait={c != null || undefined}><p>{d.dit[lang]}</p>
            {c == null ? <div>{d.choix[lang].map((x, i) => <button key={x} type="button" className={s.dire} onClick={() => { jouer('pierre'); setChoix({ ...choix, [d.id]: i }); suivre(d.id) }}>{x}</button>)}</div>
              : <p className={s.suivi}>{d.suite[lang][c]} <button type="button" className={s.lien} onClick={() => { retirer(d.id); suivre(d.id) }} aria-label={`${M.changer[lang]} : ${d.dit[lang]}`}>{M.changer[lang]}</button></p>}</li>
        })}</ul>
        <p className={s.bilan} aria-live="polite">{reste ? `${reste} ${M.reste[lang][reste > 1 ? 1 : 0]}` : M.fini[lang]}</p>
      </div>
    </div>
  )
}

export const FACES: Record<Metier, FC<Props>> = { repondre: Repondre, ranger: Ranger, resumer: Resumer, trier: Trier, preparer: Preparer, matin: Matin }
