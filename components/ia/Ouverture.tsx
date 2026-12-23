'use client'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Bouton } from '@/components/Bouton'
import { surEtage, type Plan } from '@/components/tour/cadrage'
import { creerEtat } from '@/components/tour/etat'
import { Repli } from '@/components/tour/Repli'
import { dossier, type Piece } from '@/content/assistant'
import { onglets, ouverture as T, questions } from '@/content/ia'
import type { Lang } from '@/lib/i18n'
import { borner, melanger, observerTaille, progression, useImage } from '@/lib/mouvement'
import { reduit } from '@/lib/prefs'
import { repondre } from '@/lib/repondre'
import { jouer } from '@/lib/son'
import { statique } from '@/lib/statique'
import s from './Ouverture.module.css'

const LARGE = { part: .43, plan: surEtage(1, { z: 7.9, sx: .56, part: .43, tour: .1 }) }, ETROIT = { part: .56, plan: surEtage(1, { z: 6.4, part: .56, tour: .1 }) }
const HUITIEME = Math.PI / 4, LONG = 200
const IMAGE = <Repli nom="intelligence-artificielle" part={LARGE.part} partEtroit={ETROIT.part} sx={LARGE.plan.sx} />
// l'image est aussi envoyée par le serveur : la tour est là avant la 3D, et sans JavaScript
const Vue = dynamic(() => import('@/components/tour/Vue'), { ssr: false, loading: () => IMAGE })

const garderFocus = (e: HTMLElement | null) => e?.focus({ preventScroll: true })

/** `lire` : le visiteur a ouvert un tiroir lui-même, sans question. `libre` : question tapée, réponse recopiée du dossier. */
type Fiche = { question: string; piece: string | null; phrases: number[]; texte: string; genre: 'prete' | 'libre' | 'ia' | 'repli' | 'lire' | 'coupe' }
const chercher = (question: string, lang: Lang, genre: Fiche['genre'] = 'libre'): Fiche => {
  const r = repondre(question, lang), prete = questions.find(q => q.dit[lang] === question)?.reponse, d = r && dossier.find(x => x.id === r.piece)!
  return { question, piece: r?.piece ?? null, phrases: r?.phrases ?? [], texte: d ? (genre === 'libre' && prete?.[lang]) || r.phrases.map(i => d.phrases[i][lang]).join(' ') : T.saitpas[lang], genre: prete && genre === 'libre' ? 'prete' : genre }
}

/** La question commande le meuble : il tourne, ouvre le tiroir, la fiche monte, et l'eau relie la phrase à la réponse. */
export function Ouverture({ lang, prix }: { lang: Lang; prix: ReactNode }) {
  const cadre = useRef<HTMLElement>(null), reponse = useRef<HTMLDivElement>(null), papier = useRef<HTMLDivElement>(null), champ = useRef<HTMLInputElement>(null), appel = useRef<AbortController>(null)
  const etat = useMemo(() => { const e = creerEtat(); e.ouverture[1] = 1.7; e.archives = { angle: 0, ouvre: 0, leve: 0 }; return e }, [])
  const plan = useRef<Plan>({ ...LARGE.plan })
  // la première question est déjà posée : on comprend sans rien faire, et sans JavaScript
  const [fiche, setFiche] = useState(() => chercher(questions[0].dit[lang], lang)), [phase, setPhase] = useState<'la' | 'cherche'>('la')
  const [saisie, setSaisie] = useState(''), [vide, setVide] = useState(false), [actif, setActif] = useState(false), [transmis, setTransmis] = useState(false), [redige, setRedige] = useState(false), [trait, setTrait] = useState('')
  const m = useRef({ t: 0, face: 0, piece: 'horaires' as string | null, but: 'horaires' as string | null, q: 1, depart: 0, nouveau: false, attend: null as (() => void) | null })

  useEffect(() => { if (!statique) fetch('/api/assistant').then(r => r.json()).then(r => setActif(!!r.actif)).catch(() => {}); return () => appel.current?.abort() }, [])

  useImage(cadre, () => {
    // temps réel, pas celui de la boucle : sur une machine lente, la réponse n'attend pas l'image
    const k = m.current, a = etat.archives!, ici = performance.now(), v = reduit() ? 99 : Math.min(.3, (ici - k.t) / 1000); k.t = ici
    const but = innerWidth <= 860 ? ETROIT : LARGE, p = progression(cadre.current!)
    plan.current = { ...but.plan, h: but.plan.h - (innerWidth <= 860 ? 0 : melanger(0, 1.5, borner((p - .5) * 2))) } // en quittant la page, le regard descend vers l'eau
    if (k.nouveau && (a.ouvre > 0 || a.leve > 0)) { a.leve = Math.max(0, a.leve - v * 3.4); if (a.leve < .3) a.ouvre = Math.max(0, a.ouvre - v * 3.4); return }
    if (k.nouveau) {
      // les huit faces fermées se ressemblent : on repart d'un cran entier en arrière, sans que cela se voie
      const face = k.but ? dossier.findIndex(d => d.id === k.but) : (k.face + 3) % 8
      k.depart = (a.angle % HUITIEME) - ((face - k.face + 8) % 8 + 6) * HUITIEME; k.face = face; k.piece = k.but; k.q = 0; k.nouveau = false
    }
    if (k.q < 1) {
      k.q = Math.min(1, k.q + v / 1.15); a.angle = k.depart * (k.q < .5 ? 1 - 4 * k.q ** 3 : 4 * (1 - k.q) ** 3)
      if (k.q === 1) { jouer('pierre'); if (!k.piece) { k.attend?.(); k.attend = null } }
      return
    }
    if (!k.piece) return
    a.ouvre = Math.min(1, a.ouvre + v * 2.6); if (a.ouvre > .7) a.leve = Math.min(1, a.leve + v * 2.4)
    if (a.leve > .25 && k.attend) { k.attend(); k.attend = null }
  })
  /** tourne vers un tiroir, puis appelle `apres` quand il s'ouvre */
  const tourner = useCallback((piece: string | null, apres: () => void) => {
    setPhase('cherche'); setTrait(''); setTransmis(false)
    Object.assign(m.current, { but: piece, nouveau: true, attend: () => { apres(); setPhase('la') } })
  }, [])

  const demander = async (question: string) => {
    appel.current?.abort(); setRedige(false)
    if (!question.trim()) { setVide(true); champ.current?.focus(); return }
    setVide(false)
    if (innerWidth <= 860) reponse.current!.parentElement!.scrollIntoView({ behavior: reduit() ? 'instant' : 'smooth' })
    if (!actif) { const f = chercher(question, lang); tourner(f.piece, () => setFiche(f)); return }
    const coupe = appel.current = new AbortController(), encore = () => !coupe.signal.aborted
    setRedige(true); setPhase('cherche'); setTrait(''); setTransmis(false)
    let texte = '', piece: string | null = null, phrases: number[] = [], fin = ''
    const montrer = () => setFiche({ question, piece, phrases: [...phrases], texte, genre: fin === 'coupe' ? 'coupe' : 'ia' })
    try {
      const r = await fetch('/api/assistant', { method: 'POST', signal: coupe.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lang, question }) })
      if (!r.ok || !r.body) throw new Error(String(r.status))
      const flux = r.body.pipeThrough(new TextDecoderStream()).getReader()
      for (let reste = ''; ;) {
        const { done, value } = await flux.read(); if (done) break
        const lignes = (reste + value).split('\n'); reste = lignes.pop()!
        for (const l of lignes) {
          const e = JSON.parse(l) as { texte?: string; source?: string; extrait?: string; fin?: string }
          if (e.texte) texte += e.texte
          if (e.fin) fin = e.fin
          const d: Piece | undefined = !piece || piece === e.source ? dossier.find(x => x.id === e.source) : undefined
          if (d) { phrases = [...new Set([...phrases, ...d.phrases.flatMap((x, i) => e.extrait?.includes(x[lang].slice(0, -1)) ? [i] : [])])]; if (!piece) { piece = d.id; tourner(d.id, montrer) } }
        }
        if (encore() && texte) { montrer(); if (!m.current.attend) setPhase('la') }
      }
      if (!texte || fin === 'erreur' || fin === 'refus') throw new Error(fin)
      if (encore()) { montrer(); if (!piece) tourner(null, montrer) }
    } catch { if (encore()) { const f = chercher(question, lang, 'repli'); tourner(f.piece, () => setFiche(f)) } }
    if (encore()) setRedige(false)
  }
  // arrêter : le meuble revient à la dernière fiche lue
  const arreter = () => { appel.current?.abort(); setRedige(false); if (phase === 'cherche') tourner(fiche.piece, () => {}); champ.current?.focus({ preventScroll: true }) }

  // le ruban d'eau part de la phrase surlignée et rejoint la réponse
  const surligne = phase === 'la' && fiche.phrases.length > 0
  useEffect(() => {
    const tracer = () => {
      if (!cadre.current) return // page quittée : React vide les références avant d'arrêter la minuterie
      const c = cadre.current!.getBoundingClientRect(), a = papier.current!.querySelector('mark')?.getBoundingClientRect(), b = reponse.current!.getBoundingClientRect(), l = reponse.current!.querySelector('strong')?.getBoundingClientRect() ?? b
      if (!a) return setTrait('')
      // au téléphone, il monte de l'onglet ouvert au nom de la source
      if (innerWidth <= 860) { const o = papier.current!.querySelector('[aria-pressed="true"]')!.getBoundingClientRect(), x1 = o.left + o.width / 2 - c.left, y1 = papier.current!.getBoundingClientRect().top - c.top + 4, x2 = l.left + l.width / 2 - c.left, y2 = l.bottom - c.top + 9, m = (y1 + y2) / 2; return setTrait(`M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}`) }
      const x1 = a.left - c.left - 8, y1 = a.top - c.top + 14, x2 = l.right - c.left + 16, y2 = l.top - c.top + l.height / 2, bord = Math.max(x2, b.right - c.left - 20), dx = (x1 - bord) * .55
      setTrait(`M${x1} ${y1}C${x1 - dx} ${y1} ${bord + dx} ${y2} ${bord} ${y2}H${x2}`)
    }
    if (!surligne) return setTrait('')
    const t = setTimeout(tracer, 60), ro = observerTaille(tracer); ro.observe(cadre.current!); ro.observe(papier.current!)
    return () => { clearTimeout(t); ro.disconnect() }
  }, [surligne, fiche])

  const doc = dossier.find(d => d.id === fiche.piece), attend = phase === 'cherche'
  return (
    <section ref={cadre} className={s.o} data-theme="ciel">
      <div className={s.monde}><Vue etat={etat} plan={plan} vitesse={4} etiquette={T.scene[lang]} repli={IMAGE} /></div>
      <svg className={s.eau} aria-hidden="true"><path d={trait} pathLength={1} data-la={trait ? '' : undefined} key={trait ? fiche.question + fiche.piece : ''} /></svg>

      <div className={s.gauche}>
        <h1 className={s.h1}>{T.h1[lang].split('\n').map(l => <span key={l}>{l} </span>)}</h1>
        <p className={s.chapo}>{T.chapo[lang]}</p>
        <form className={s.guichet} onSubmit={e => { e.preventDefault(); demander(saisie) }}>
          <label htmlFor="question">{T.poser[lang]}</label>
          {vide && <p id="question-vide" role="alert" className={s.vide}>{T.vide[lang]}</p>}
          {saisie.length >= LONG && <p role="status" className={s.vide}>{T.longue[lang]}</p>}
          <div className={s.champ}>
            <input ref={champ} id="question" value={saisie} onChange={e => { setSaisie(e.target.value); setVide(false) }} maxLength={LONG} autoComplete="off" enterKeyHint="search" placeholder={T.exemple[lang]} aria-invalid={vide} aria-describedby={vide ? 'question-vide' : undefined} />
            <Bouton type="submit" icone="loupe">{T.envoyer[lang]}</Bouton>
          </div>
          {actif && <p className="petit">{T.envoi[lang]}</p>}
          <ul className={s.pretes}>{questions.map(q => <li key={q.dit.fr}><button type="button" aria-pressed={fiche.question === q.dit[lang]} onClick={() => { setSaisie(''); demander(q.dit[lang]) }}>{q.dit[lang]}</button></li>)}</ul>
        </form>
      </div>

      <div className={s.reponse} data-attend={attend || undefined}>
        <div ref={reponse} aria-live="polite" aria-busy={attend}>
          {attend ? <p className={s.dit}>{T.cherche[lang]}</p> : fiche.genre !== 'lire' && <>
            <p className={s.dit} key={fiche.genre === 'ia' ? 'ia' : fiche.question}><span className="vh">{fiche.texte}</span><span aria-hidden="true">{fiche.texte.split(' ').map((w, i) => <span key={i} style={{ '--i': i } as CSSProperties}>{w} </span>)}</span></p>
            {fiche.genre === 'repli' && <p className={s.note}>{T.repli[lang]}</p>}
            {fiche.genre === 'coupe' && <p className={s.note}>{T.coupe[lang]}</p>}
            {doc && <p className={s.source}>{T.source[lang]} <strong>{doc.titre[lang]}</strong></p>}
            {!doc && fiche.genre !== 'ia' && (transmis ? <p className={s.note} ref={garderFocus} tabIndex={-1}>{T.transmis[lang]}</p> : <Bouton genre="ligne" icone="personne" onClick={() => setTransmis(true)}>{T.transmettre[lang]}</Bouton>)}
          </>}
        </div>
        {redige && <Bouton genre="ligne" onClick={arreter}>{T.arreter[lang]}</Bouton>}
      </div>

      <div ref={papier} className={s.papier} data-theme="chaux" data-attend={attend || undefined}>
        <div className={s.onglets} role="group" aria-label={T.lire[lang]}>
          {dossier.map(d => <button key={d.id} type="button" aria-pressed={!attend && fiche.piece === d.id} onClick={() => { appel.current?.abort(); setRedige(false); tourner(d.id, () => setFiche({ question: '', piece: d.id, phrases: [], texte: '', genre: 'lire' })) }}>{onglets[d.id][lang]}</button>)}
        </div>
        <div className={s.feuille} key={fiche.piece ?? 'rien'}>
          {doc ? <><h2>{doc.titre[lang]}</h2><p>{doc.phrases.map((p, i) => fiche.phrases.includes(i) ? <mark key={i + fiche.question}>{p[lang]} </mark> : <span key={i}>{p[lang]} </span>)}</p></>
            : <><h2>{T.rien[lang]}</h2><p>{T.rienAide[lang]}</p></>}
        </div>
        <p className={s.demo}>{fiche.genre === 'ia' || fiche.genre === 'coupe' ? T.vraie[lang] : T.demo[lang]}</p>
      </div>

      <div className={s.prix}>{prix}</div>
    </section>
  )
}
