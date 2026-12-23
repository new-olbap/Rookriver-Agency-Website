'use client'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Bouton } from '@/components/Bouton'
import { Icone } from '@/components/Icone'
import { Lien } from '@/components/Lien'
import { Nom } from '@/components/Marque'
import { Titre } from '@/components/Titre'
import { contact as T, descriptions, livre as L, pannes, questions, sansBudget } from '@/content/contact'
import { appel, muet, studio } from '@/content/studio'
import { courte, offres } from '@/content/tarifs'
import { erreur, FICHIERS, reponses, sujets, type Retour, type Sujet } from '@/lib/contact'
import { deux, type Lang } from '@/lib/i18n'
import { chiffrer, devisOffre, euros, fourchette, type Choix } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { statique } from '@/lib/statique'
import type { Chute } from './Bassin'
import { Champs } from './Champs'
import { estSujet, facultatifs, fautes as verifierTout, fichiersBons, lireDepart, nomChamp, parcours, phrases, prenom, resumer, suivante, texteLettre, vide, type Depart, type Fautes, type Question, type Valeurs } from './lettre'
import s from './Conversation.module.css'

const Bassin = dynamic(() => import('./Bassin').then(m => m.Bassin), { ssr: false })
const CLE = 'rr-contact'
type Etat = 'ecrit' | 'envoi' | 'livre' | keyof typeof pannes
type Ici = Question | 'fin'
const oublier = () => { try { localStorage.removeItem(CLE) } catch { /* stockage interdit : rien à effacer */ } }

type Props = { lang: Lang; secours: ReactNode }
/** Sans serveur, c'est le navigateur qui lit l'adresse. */
export function ConversationLue({ pages, ...p }: Props & { pages: Record<string, string> }) { return <Conversation {...p} depart={lireDepart(useSearchParams(), pages)} /> }

export function Conversation({ lang, depart, secours }: Props & { depart: Depart }) {
  const [v, setV] = useState<Valeurs>({ ...vide, sujet: depart.sujet, budget: depart.choix?.budget ? euros(depart.choix.budget, lang) : '' })
  const [faits, setFaits] = useState<string[]>(depart.sujet ? ['sujet'] : [])
  const [ici, setIci] = useState<Ici>(depart.sujet ? 'nom' : 'sujet')
  const [tout, setTout] = useState(false)
  const [fautes, setFautes] = useState<Fautes>({})
  const [fichiers, setFichiers] = useState<File[]>([])
  const [etat, setEtat] = useState<Etat>('ecrit')
  const [reference, setReference] = useState(''), [sansFichiers, setSansFichiers] = useState(false)
  const [restaure, setRestaure] = useState<boolean | 'joints'>(false)
  const [copie, setCopie] = useState<'non' | 'oui' | 'rate'>('non')
  const [choix, setChoix] = useState(depart.choix)
  const scene = useRef<HTMLElement>(null), poste = useRef<HTMLDivElement>(null), gouttes = useRef<Chute[]>([]), ouvert = useRef(0), bouge = useRef(false), piege = useRef<HTMLInputElement>(null)

  const suite = parcours(v), rang = ici === 'fin' ? suite.length : suite.indexOf(ici), nom = prenom(v.nom)
  const joint = useMemo(() => [choix && resumer(choix, lang), depart.vu && T.vu[lang] + deux(lang) + depart.vu].filter(Boolean).join('\n\n'), [choix, depart.vu, lang])
  const poser = (c: keyof Valeurs, x: string) => { setV(a => ({ ...a, [c]: x })); setFautes(f => { const reste = { ...f }; delete reste[c]; if (c === 'reponse') delete reste.telephone; return reste }); setCopie('non'); if (etat !== 'envoi') setEtat('ecrit') }

  const zero = () => { setV(vide); setFaits([]); setFichiers([]); setFautes({}); setRestaure(false); setChoix(null); setEtat('ecrit'); setIci('sujet'); ouvert.current = Date.now(); oublier() }
  // le brouillon vit sur l'appareil, jamais ailleurs
  useEffect(() => {
    ouvert.current = Date.now()
    try {
      const b = JSON.parse(localStorage.getItem(CLE) ?? 'null') as { v?: Record<string, unknown>; faits?: unknown[]; joints?: unknown } | null
      if (b?.v) {
        const w = { ...vide }
        for (const c of Object.keys(vide) as (keyof Valeurs)[]) if (typeof b.v[c] === 'string') w[c] = b.v[c].slice(0, 6000)
        if (depart.sujet) w.sujet = depart.sujet
        const f = [...new Set([...(Array.isArray(b.faits) ? b.faits : []), ...(depart.sujet ? ['sujet'] : [])])].filter(c => typeof c === 'string' && c in vide) as string[]
        setV(w); setFaits(f); setIci(suivante(w, f)); setRestaure(b.joints ? 'joints' : true)
      }
    } catch { /* brouillon illisible : on repart d'une page blanche */ }
    addEventListener('rr-effacer', zero)
    return () => removeEventListener('rr-effacer', zero)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule lecture, à l'ouverture
  }, [])
  useEffect(() => { if (etat !== 'livre' && (v.nom || v.description || v.courriel)) try { localStorage.setItem(CLE, JSON.stringify({ v, faits, joints: fichiers.length > 0 || restaure === 'joints' })) } catch { /* stockage plein ou interdit : la lettre reste à l'écran */ } }, [v, faits, etat, fichiers.length, restaure])
  // une estimation jointe depuis le bas de la page arrive par l'adresse
  const cleChoix = JSON.stringify(depart.choix)
  useEffect(() => { if (!depart.choix) return; setChoix(depart.choix); setV(a => a.sujet ? a : { ...a, sujet: 'devis' }); setFaits(a => a.includes('sujet') ? a : [...a, 'sujet']) }, [cleChoix]) // eslint-disable-line react-hooks/exhaustive-deps

  // le clavier du téléphone mange le bas de l'écran : le bouton remonte d'autant
  useEffect(() => {
    const vv = visualViewport; if (!vv) return
    const f = () => { const h = Math.max(0, innerHeight - vv.height - vv.offsetTop); scene.current?.style.setProperty('--clavier', `${h}px`); scene.current?.toggleAttribute('data-clavier', h > 120) }
    vv.addEventListener('resize', f); vv.addEventListener('scroll', f)
    return () => { vv.removeEventListener('resize', f); vv.removeEventListener('scroll', f) }
  }, [])
  // après un geste, on place le curseur dans la question suivante
  useEffect(() => {
    if (!bouge.current) return
    bouge.current = false
    const p = poste.current; if (!p) return
    p.querySelector<HTMLElement>('[data-champ]')?.focus({ preventScroll: true })
    if (p.getBoundingClientRect().top < 70 || p.getBoundingClientRect().top > innerHeight * .6) p.scrollIntoView({ block: 'start' })
  }, [ici, tout, etat])

  const aller = (q: Ici) => { bouge.current = true; setTout(false); setFautes({}); if (etat !== 'envoi') setEtat('ecrit'); setIci(q) }
  const valider = (c: Ici, w: Valeurs, de: Element | null) => {
    if (c === 'fin') return
    const f = verifierTout(w, c === 'reponse' ? ['reponse', 'telephone'] : [c])
    if (Object.keys(f).length) { setFautes(f); jouer('erreur'); return poste.current?.querySelector<HTMLElement>(f.telephone ? '#pas-telephone' : '[data-champ]')?.focus() }
    const r = de?.getBoundingClientRect(); if (r) gouttes.current.push({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
    const g = [...new Set([...faits, c])]
    bouge.current = true; setFautes({}); setFaits(g); setIci(suivante(w, g))
  }
  const choisir = (c: Question, x: string, de: Element) => { const w = { ...v, [c]: x }; poser(c, x); valider(c, w, de) }

  const envoyer = async () => {
    if (etat === 'envoi' || statique) return
    const f: Fautes = { ...verifierTout(v), ...(!fichiersBons(fichiers) && { fichiers: 'fichiers' }) }
    const fautif = (f: Fautes) => {
      jouer('erreur'); setEtat('ecrit'); bouge.current = true
      const premier = [...suite, 'courriel', 'entreprise', 'budget', 'date'].find(q => f[q as Question] || (q === 'description' && f.fichiers) || (q === 'reponse' && f.telephone)) as Question | undefined
      if (!tout) setIci(premier ?? 'sujet')
      setFautes(f)
      if (tout) document.getElementById(`tout-${Object.keys(f).sort((a, b) => ordreEcran.indexOf(a) - ordreEcran.indexOf(b))[0]}`)?.focus()
    }
    if (Object.keys(f).length) return fautif(f)
    if (!navigator.onLine) return setEtat('hors_ligne')
    bouge.current = false; setEtat('envoi')
    const corps = new FormData()
    for (const [k, x] of Object.entries(v)) if (x && (k !== 'telephone' || v.reponse === 'telephone')) corps.append(k, x)
    for (const x of fichiers) corps.append('fichiers', x)
    corps.append('langue', lang); corps.append('estimation', joint.slice(0, 8000)); corps.append('rr_site', piege.current?.value ?? ''); corps.append('rr_duree', String(Date.now() - ouvert.current))
    let r: Retour
    try { r = await (await fetch('/api/contact', { method: 'POST', body: corps, signal: AbortSignal.timeout(45e3) })).json() } catch { jouer('erreur'); setIci('fin'); return setEtat(navigator.onLine ? 'coupe' : 'hors_ligne') }
    if (r.etat === 'invalide') return fautif(r.champs)
    // le visiteur a pu changer de page pendant l'envoi : celle où il est ne remonte pas
    if (r.etat === 'livre') { oublier(); setReference(r.reference); setSansFichiers(!!r.sansFichiers); jouer('reussite'); bouge.current = true; if (scene.current) scrollTo({ top: 0, behavior: 'instant' }) } else { jouer('erreur'); setIci('fin') } // la panne se lit à la dernière question, même si on relisait une réponse
    setEtat(r.etat === 'livre' || r.etat in pannes ? r.etat : 'echec')
  }
  const texte = texteLettre(v, lang, [fichiers.length && T.aJoindre[lang] + deux(lang) + fichiers.map(f => f.name).join(', '), joint].filter(Boolean).join('\n\n'))
  const longue = texte.length > 1800, copier = () => navigator.clipboard.writeText(texte).then(() => setCopie('oui'), () => setCopie('rate'))
  const ajouter = (l: FileList | null) => { if (!l?.length) return; const n = [...fichiers, ...l]; if (fichiersBons(n)) { setFichiers(n); setFautes(({ fichiers: _, ...r }) => r) } else setFautes(f => ({ ...f, fichiers: 'fichiers' })) }

  const pieces = (
    <div className={s.pieces}>
      <label className={s.fichier}><Icone nom="jointe" />{T.joindre[lang]}<input id="tout-fichiers" type="file" className="vh" multiple accept={FICHIERS.types.map(x => '.' + x).join()} aria-describedby="aide-fichiers" onChange={e => { ajouter(e.target.files); e.target.value = '' }} /></label>
      <p id="aide-fichiers" className={fautes.fichiers ? s.faute : 'petit'} role={fautes.fichiers ? 'alert' : undefined}>{fautes.fichiers ? erreur('fichiers', lang) : T.joindreAide[lang]}</p>
      {fichiers.length > 0 && <ul>{fichiers.map((f, i) => <li key={i}><span>{f.name}</span><button type="button" onClick={() => { setFichiers(fichiers.filter((_, k) => k !== i)); document.getElementById('tout-fichiers')?.focus() }} aria-label={`${T.retirer[lang]} ${f.name}`}><Icone nom="fermer" /></button></li>)}</ul>}
    </div>
  )
  // sans serveur, rien ne peut partir : la lettre s'emporte au lieu de s'envoyer, une fois finie
  const trouble = etat in pannes ? pannes[etat as keyof typeof pannes] : null, panne = statique ? T.sansServeur : trouble
  const manque = statique ? Object.keys(verifierTout(v)) as (keyof Valeurs)[] : []
  const depot = (
    <div className={s.depot}>
      {manque.length > 0 ? <div className={s.panne}><p className={s.panneTitre}>{T.inachevee.t[lang]}</p><p>{T.inachevee.p[lang]}{deux(lang)}{manque.map(c => nomChamp(c, lang).replace(/ \(.*/, '').replace(/^./, x => x.toLowerCase())).join(', ')}.</p></div> : panne && (
        <div className={s.panne} role={trouble ? 'alert' : undefined}>
          <p className={s.panneTitre}>{panne.t[lang]}</p><p>{panne.p[lang]}</p>
          <div className={s.secoursActions}>
            <button type="button" className={s.trait} onClick={copier}>{copie === 'oui' ? T.copie[lang] : T.copier[lang]}</button>
            {studio.courriel && <a className={s.trait} onClick={longue ? copier : undefined} href={`mailto:${studio.courriel}?subject=${encodeURIComponent(v.nom)}&body=${encodeURIComponent(texte.slice(0, 1800))}`}>{T.parCourriel[lang]}</a>}
            {studio.telephone && <a className={s.trait} href={appel}>{studio.telephone}</a>}
          </div>
          {longue && studio.courriel && <p>{T.longue[lang]}</p>}
          {copie === 'rate' && <><p role="status">{T.copieRatee[lang]}</p><textarea className={s.saisie} readOnly rows={7} value={texte} aria-label={T.lettre[lang]} onFocus={e => e.target.select()} /></>}
        </div>
      )}
      {!statique && <Bouton type="submit" grand aria-disabled={etat === 'envoi'}>{etat === 'envoi' ? T.enCours[lang] : trouble ? T.encore[lang] : T.envoyer[lang]}</Bouton>}
      <p className="petit">{T.donnees[lang][0]}<Lien vers="confidentialite">{T.donnees[lang][1]}</Lien>{T.donnees[lang][2]}</p>
    </div>
  )

  const f = fautes[ici as Question], passe = facultatifs.includes(ici as keyof Valeurs) && !v[ici as Question].trim()
  const { q, aide } = ici === 'description' ? descriptions[(estSujet(v.sujet) ? v.sujet : 'projet') as Sujet] : questions[ici]
  const enListe = ici === 'sujet' || ici === 'reponse', sansSaisie = enListe || ici === 'fin' || ici === 'budget', champ = { id: 'pas-champ', 'data-champ': sansSaisie ? undefined : true, 'aria-describedby': f ? 'pas-aide pas-faute' : 'pas-aide', 'aria-invalid': !!f || undefined }
  const option = (c: Question, x: string, texte: ReactNode, avance = true) => (
    <button key={x} type="button" className={s.option} aria-pressed={v[c] === x} onClick={e => avance ? choisir(c, x, e.currentTarget) : poser(c, x)}>{texte}</button>
  )

  // à l'écran, « ? » et « ! » restent collés au mot qui précède
  const P = phrases({ ...v, description: v.description.replace(/ (?=[?!:;»])/g, '\u00a0') }, lang), vers = (q: Question) => (e: { preventDefault: () => void }) => { e.preventDefault(); aller(q) }
  const ecrire = (liste: Question[]) => {
    const l = P.filter(p => liste.includes(p.champ) && (p.mot || (p.champ === ici && !tout)))
    return l.length > 0 && <p>{l.map(p => <span key={p.champ} data-ici={p.champ === ici || undefined}>{p.avant}{p.mot && etat === 'livre' ? <strong data-recit={p.champ === 'description' || undefined}>{p.mot}</strong> : p.mot
      ? <a href="#lettre-question" className={p.champ === 'description' ? s.recit : s.mot} data-mot={p.champ === 'description' ? undefined : ''} onClick={vers(p.champ)}>{p.champ === 'description' && p.mot.length > 170 ? p.mot.slice(0, 160).replace(/[\s,.;:]*\S*$/, '') + '…' : p.mot}<span className="vh">, {T.modifier[lang]}</span></a>
      : <span className={s.blanc} />}{p.apres} </span>)}</p>
  }
  const lettre = <>
    <p className={s.enseigne}><Nom />{' '}{nom && <span className={s.avec}>&amp; {nom}</span>}</p>
    <div className={s.corps}>
      {ecrire(['nom', 'entreprise', 'sujet'])}{ecrire(['description'])}{ecrire(['budget', 'date'])}{ecrire(['reponse', 'courriel'])}
      {fichiers.length > 0 && <p className={s.annexe}><Icone nom="jointe" /> {fichiers.map(x => x.name).join(', ')}</p>}
      {depart.vu && <p className={s.annexe}>{T.vu[lang]}{deux(lang)}{depart.vu}</p>}
      {choix && <Estimation {...{ choix, lang }} retirer={() => setChoix(null)} />}
    </div>
  </>
  const phase = etat === 'livre' || etat === 'envoi' ? etat : trouble ? 'trouble' : 'ecrit', poses = suite.filter(c => faits.includes(c)).length, reste = suite.length - rang, libres = suite.slice(rang).filter(q => facultatifs.includes(q)).length

  return (
    <section ref={scene} className={s.scene} data-theme="nuit" data-etat={etat === 'livre' ? 'livre' : undefined} data-tout={tout || undefined} aria-label={T.lettre[lang]}>
      <div className={s.eau}><Bassin faits={tout ? 0 : poses} total={tout ? 0 : suite.length} {...{ phase, gouttes, scene }} /></div>
      <div className={s.plan}>
        <div className={s.titre}>
          <Titre niveau={1} className={etat === 'livre' ? 'vh' : s.h1} sortie={false}>{T.titre[lang]}</Titre>
          {etat !== 'livre' && (tout || rang === 0 || depart.acompte || statique) && <p className={s.intro} data-avis={statique || undefined} role={depart.acompte ? 'status' : undefined}>{[depart.acompte ? T.acompte[depart.acompte][lang] : (tout || rang === 0) && T.intro[lang], statique && T.sansServeur.debut[lang]].filter(Boolean).join(' ')}</p>}
        </div>
        <noscript className={s.sans}>{secours}</noscript>

        {etat === 'livre' ? (
          <div className={s.arrivee} ref={poste} data-zone>
            <h2 tabIndex={-1} data-champ>{L.titre[lang]}</h2>
            <p className="chapo">{L.texte[lang]}</p>
            <p className={s.reference}>{reference}</p>
            <p>{L.suite[(v.reponse || 'courriel') as 'courriel'][lang]} <strong>{v.reponse === 'telephone' ? v.telephone : v.courriel}</strong>.</p>
            {sansFichiers && <div className={s.panne}><p>{L.sansFichiers[lang]}</p>{studio.courriel && <div className={s.secoursActions}><a className={s.trait} href={`mailto:${studio.courriel}?subject=${encodeURIComponent(reference)}`}>{L.fichiersCourriel[lang]}</a></div>}</div>}
            <details className={s.relire}><summary>{L.relire[lang]}</summary>{lettre}</details>
            <Bouton genre="ligne" onClick={() => { bouge.current = true; zero() }}>{L.autre[lang]}</Bouton>
          </div>
        ) : tout ? (
          <form className={s.formulaire} noValidate data-zone onSubmit={e => { e.preventDefault(); envoyer() }}>
            <div ref={poste} className={s.entete}><h2 tabIndex={-1} data-champ>{T.lettre[lang]}</h2><button type="button" className={s.trait} onClick={() => aller(suivante(v, faits))}>{T.parPas[lang]}</button></div>
            {Object.keys(fautes).length > 0 && <p className="vh" role="alert">{Object.values(fautes).map(c => erreur(c, lang)).join(' ')}</p>}
            <div className={s.champs}><Champs {...{ v, lang, fautes, poser }} /></div>
            {!muet && pieces}{choix && <Estimation {...{ choix, lang }} retirer={() => setChoix(null)} />}{depot}
          </form>
        ) : <>
          <form className={s.question} noValidate id="lettre-question" aria-busy={etat === 'envoi'} onSubmit={e => { e.preventDefault(); if (ici === 'fin') envoyer(); else valider(ici, v, (e.nativeEvent as SubmitEvent).submitter) }}>
            <div className={s.poste} ref={poste} key={ici} data-zone role={enListe ? 'group' : undefined} aria-labelledby={enListe ? 'pas-question' : undefined}>
              <h2 id="pas-question" {...(sansSaisie && { tabIndex: -1, 'data-champ': true })}>{enListe || ici === 'fin' ? q[lang] : <label htmlFor="pas-champ">{q[lang]}</label>}</h2>
              <p id="pas-aide" className={s.aide}>{aide[lang]}</p>
              {ici === 'sujet' && <div className={s.options}>{(Object.keys(sujets) as Sujet[]).map(k => option('sujet', k, sujets[k][lang]))}</div>}
              {ici === 'reponse' && <div className={s.options}>
                {(Object.keys(reponses) as (keyof typeof reponses)[]).map(k => option('reponse', k, reponses[k][lang], k !== 'telephone'))}
                {v.reponse === 'telephone' && <div className={s.tel}><label htmlFor="pas-telephone">{TEL[lang]}</label><input id="pas-telephone" autoFocus className={s.saisie} type="tel" autoComplete="tel" enterKeyHint="next" value={v.telephone} onChange={e => poser('telephone', e.target.value)} aria-invalid={!!fautes.telephone || undefined} aria-describedby={fautes.telephone ? 'pas-faute' : undefined} /></div>}
              </div>}
              {ici === 'budget' && <div className={`${s.options} ${s.serre}`}>
                {(['essentiel', 'signature', 'immersion'] as const).map(k => { const prix = fourchette(devisOffre(k)!.cuivre, lang); return option('budget', `${offres[k].nom[lang]}, ${prix}`, <><span>{offres[k].nom[lang]}</span> <small>{prix}</small></>) })}
                {option('budget', sansBudget[lang].replace(/^J/, 'j'), sansBudget[lang])}
                <p className="petit">{courte[lang]}</p>
              </div>}
              {ici === 'description' ? <textarea {...champ} className={`${s.saisie} ${s.long}`} rows={3} maxLength={6000} value={v.description} onChange={e => poser('description', e.target.value)} />
                : ici !== 'fin' && !enListe && <input {...champ} key={ici} className={`${s.saisie} ${ici === 'nom' ? s.grand : ''}`} enterKeyHint="next" value={v[ici]} onChange={e => poser(ici, e.target.value)}
                  {...{ nom: { type: 'text', autoComplete: 'name' }, courriel: { type: 'email', autoComplete: 'email', inputMode: 'email' as const, spellCheck: false }, entreprise: { type: 'text', autoComplete: 'organization' }, date: { type: 'date' }, budget: { type: 'text', placeholder: T.montant[lang] } }[ici]} />}
              {(f || fautes.telephone) && <p id="pas-faute" className={s.faute} role="alert">{erreur((f || fautes.telephone)!, lang)}</p>}
              {ici === 'description' && !muet && pieces}
              {ici === 'fin' && depot}
            </div>
            <div className={s.gestes} data-ancre="etroit">
              {ici !== 'fin' && (!enListe || (ici === 'reponse' && v.reponse === 'telephone')) && <button key={ici} className={s.goutte}><svg viewBox="0 0 100 124" aria-hidden="true"><path d="M50 2C56 26 96 48 96 78C96 104 75 122 50 122S4 104 4 78C4 48 44 26 50 2Z" /></svg><span>{passe ? T.passer[lang] : T.suivant[lang]}</span></button>}
              <p className={s.compte} aria-live="polite">{ici !== 'fin' && rang > 0 && (lang === 'fr' ? `Encore ${reste === 1 ? 'une question' : `${reste} questions`}${libres ? `, dont ${libres} facultative${libres > 1 ? 's' : ''}` : ''}` : `${reste === 1 ? 'One question' : `${reste} questions`} to go${libres ? `, ${libres} optional` : ''}`)}</p>
              {rang > 0 && <button type="button" className={s.trait} onClick={() => aller(suite[rang - 1])}>{T.revenir[lang]}</button>}
            </div>
          </form>
          <aside className={s.puits} data-ancre="large" aria-label={T.lettre[lang]}><div data-zone>{lettre}</div></aside>
          <div className={s.autres}>
            <button type="button" className={s.trait} onClick={() => { bouge.current = true; setFautes({}); setTout(true) }}>{T.tout[lang]}</button>
            {(v.nom || v.description || restaure) && <button type="button" className={s.trait} onClick={() => { bouge.current = true; zero() }}>{T.effacer[lang]}</button>}
            {restaure && <p className="petit" role="status">{T.brouillon[lang]}{restaure === 'joints' && !fichiers.length && ` ${T.brouillonJoints[lang]}`}</p>}
          </div>
        </>}
        <input ref={piege} className={s.piege} name="rr_site" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      </div>
    </section>
  )
}
const ordreEcran = ['nom', 'courriel', 'sujet', 'entreprise', 'description', 'budget', 'date', 'reponse', 'telephone', 'fichiers']
const TEL = { fr: 'À quel numéro ?', en: 'On which number?' }

function Estimation({ choix, lang, retirer }: { choix: Choix; lang: Lang; retirer: () => void }) {
  const d = chiffrer(choix)
  return (
    <details className={s.estimation}>
      <summary>{T.estimation[lang]}{deux(lang)}{fourchette(d.cuivre, lang)}</summary>
      <ul>{d.lignes.map(l => <li key={l.id}><span>{l.nom[lang]}</span><span>{l.compris ? (lang === 'fr' ? 'compris' : 'included') : [l.cuivre[1] && fourchette(l.cuivre, lang), l.eau[1] && `${fourchette(l.eau, lang)} ${T.parMois[lang]}`].filter(Boolean).join(', ')}</span></li>)}</ul>
      <p className="petit">{courte[lang]}</p>
      <button type="button" className={s.trait} onClick={retirer}>{T.retirer[lang]}</button>
    </details>
  )
}
