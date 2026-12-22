'use client'
import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import { Bouton } from '@/components/Bouton'
import { Icone } from '@/components/Icone'
import { bassins, canal as T, modeles, reglagesDepart, type Demande, type Reglages } from '@/content/automatisations'
import type { Lang } from '@/lib/i18n'
import { borner, observerTaille, suivre, useImage, useReduit } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { euros } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { Bassin, donnees, raconter } from './Bassin'
import { dessiner, FIN, goutte, largeur, N, plein, surface, TRAVAIL, type Cotes, type Eclat } from './debit'
import { traiter, type Resultat } from './traiter'
import s from './Canal.module.css'

const VITESSES = [.2, .42, .95]

/** Une demande descend huit bassins. La position `p` commande tout le dessin : arrêter l'eau, c'est arrêter `p`. */
export function Canal({ lang }: { lang: Lang }) {
  const [demande, setDemande] = useState<Demande>(modeles[0].demande[lang]), [reglages, setReglages] = useState<Reglages>(reglagesDepart), [res, setRes] = useState<Resultat | null>(null)
  const [etat, setEtat] = useState<'repos' | 'coule' | 'pause' | 'fini'>('repos'), [actif, setActif] = useState(-1), [choisi, setChoisi] = useState<number | null>(null)
  const [vitesse, setVitesse] = useState(1), [capot, setCapot] = useState(false), [erreur, setErreur] = useState(false), [change, setChange] = useState<'demande' | 'reglage' | null>(null), reduit = useReduit()
  const scene = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), piste = useRef<HTMLDivElement>(null), bande = useRef<HTMLDivElement>(null), message = useRef<HTMLTextAreaElement>(null)
  const k = useRef({ p: 0, cible: null as number | null, t: 0, x: 0, suivi: false, tire: null as { x: number; s: number } | null, c: null as Cotes | null, ondes: [] as Onde[], eclats: [] as Eclat[] })

  useEffect(() => {
    k.current.ondes = Array.from({ length: N + 1 }, () => new Onde(56, .2, .985, .005))
    const mesurer = () => {
      const [a, b] = bande.current!.querySelectorAll<HTMLElement>('[data-bassin]'), m = bande.current!.querySelector<HTMLElement>('[data-mer]')!, vw = piste.current!.clientWidth, vh = scene.current!.clientHeight, dpr = Math.min(2, devicePixelRatio)
      k.current.c = { vw, vh, x0: a.offsetLeft, w: b.offsetLeft - a.offsetLeft, pas: b.offsetTop - a.offsetTop, y0: a.offsetTop, d: a.offsetHeight, mer: m.offsetWidth }
      Object.assign(toile.current!, { width: vw * dpr, height: vh * dpr }); toile.current!.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const ro = observerTaille(mesurer); ro.observe(scene.current!); mesurer()
    return () => ro.disconnect()
  }, [])

  useImage(scene, (_, dt) => {
    const q = k.current, c = q.c, el = piste.current!; if (!c) return
    let agite = false
    const avant = q.p, coule = etat === 'coule'
    if (coule) {
      q.p = Math.min(q.cible ?? FIN, q.p + dt * VITESSES[vitesse])
      if (q.p === q.cible) { q.cible = null; setEtat('pause') }
      if (q.p >= FIN) { setEtat('fini'); jouer('reussite') }
    }
    const i = Math.floor(q.p), n = q.p <= 0 ? -1 : q.p - i >= .2 ? Math.min(i, N - 1) : i - 1
    if (n !== actif) setActif(n)
    // la goutte touche l'eau : une gerbe, puis des vagues
    if (coule && avant - i < .2 && q.p - i >= .2) { const g = goutte(c, q.p, q.ondes); q.ondes[i].toucher(78 / largeur(c, i), -9, .06); jouer('goutte'); for (let a = 0; a < 9; a++) q.eclats.push({ x: g.x, y: g.y, vx: (a - 4) * 30 + Math.random() * 30, vy: -120 - Math.random() * 170 }) }
    if (etat !== 'pause') { if (!reduit) { q.t += dt; q.ondes.forEach(o => { if (o.pas() > .01) agite = true }) } q.eclats = q.eclats.filter(e => { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 760 * dt; return e.vy < 150 }) }

    // la caméra : le défilement horizontal de la page elle-même, donc le doigt, la molette et le clavier marchent aussi
    const max = el.scrollWidth - c.vw
    if (q.suivi && !q.tire) {
      const but = borner(choisi === -1 ? 0 : choisi != null ? c.x0 + choisi * c.w - Math.max(0, (c.vw - c.w) / 2) : q.p > 0 ? c.vw < 700 ? c.x0 + Math.min(N, Math.floor(q.p + .1)) * c.w - (c.vw - c.w) / 2 : goutte(c, Math.max(.21, q.p), q.ondes).x - c.vw * .46 : 0, 0, max)
      q.x = reduit ? but : suivre(q.x, but, 3.2, dt); el.scrollLeft = q.x
      if (!coule && Math.abs(q.x - but) < .5) q.suivi = false // arrivée : le défilement redevient libre
    } else q.x = el.scrollLeft
    const y = Math.max(0, q.x / max * (N + (c.mer - c.vw) / c.w) * c.pas)
    bande.current!.style.transform = `translateY(${-y.toFixed(1)}px)`
    bande.current!.querySelectorAll<HTMLElement>('[data-niveau]').forEach((b, j) => { const v = plein(j, q.p).toFixed(3); if (b.dataset.niveau !== v) { b.dataset.niveau = v; b.style.setProperty('--n', v) } })
    dessiner(toile.current!.getContext('2d')!, c, { x: q.x, y }, q.p, q.t, q.ondes, q.eclats, coule && !reduit)
    return coule || agite || q.eclats.length || (etat === 'fini' && !reduit) ? true : `${q.x.toFixed(1)} ${q.p}`
  })

  const partir = (p: number, cible: number | null = null) => {
    if (!demande.message.trim()) { setErreur(true); jouer('erreur'); setEtat('repos'); setRes(null); k.current.p = 0; k.current.suivi = true; message.current?.focus(); return }
    setErreur(false); setChange(null); setChoisi(null); message.current?.blur(); setRes(traiter(demande, reglages, lang))
    Object.assign(k.current, { p: reduit ? cible ?? FIN : p, cible: reduit ? null : cible, suivi: true })
    setEtat(reduit ? cible == null ? 'fini' : 'pause' : 'coule')
  }
  const suite = () => {
    const p = k.current.p, but = Math.floor(p + .75) + TRAVAIL
    if (etat === 'repos' || etat === 'fini' || change === 'demande') return partir(0, TRAVAIL)
    if (change) return partir(p, Math.min(FIN, but))
    setChoisi(null); k.current.suivi = true
    if (reduit) { k.current.p = Math.min(FIN, but); if (but >= FIN) setEtat('fini') } else { k.current.cible = Math.min(FIN, but); setEtat('coule') }
  }
  // une demande corrigée repart du premier bassin ; un réglage changé vaut dès que l'eau repart
  const principal = () => { if (etat === 'coule') return setEtat('pause'); if (etat === 'pause' && change) return partir(change === 'demande' ? 0 : k.current.p); if (etat === 'pause') { setChoisi(null); k.current.suivi = true; k.current.cible = null; if (reduit) { k.current.p = FIN; return setEtat('fini') } return setEtat('coule') } partir(0) }
  const choisir = (i: number) => { setChoisi(i); k.current.suivi = true }
  const corriger = () => { if (etat === 'coule') setEtat('pause'); choisir(-1); message.current?.focus({ preventScroll: true }) }
  const changer = (d: Partial<Demande>) => { setDemande({ ...demande, ...d }); setErreur(false); if (etat === 'coule') setEtat('pause'); if (res) setChange('demande') }
  const regler = (c: keyof Reglages, v: string | number) => { setReglages({ ...reglages, [c]: v }); if (res && change !== 'demande') setChange('reglage') }

  const lacher = () => { k.current.suivi = false }
  const survol = (e: PointerEvent) => {
    const q = k.current, el = piste.current!, r = el.getBoundingClientRect()
    if (q.tire) { el.scrollLeft = q.tire.s - (e.clientX - q.tire.x); return }
    if (!q.c || etat === 'pause') return
    const x = e.clientX - r.left + q.x, i = Math.min(N, Math.floor((x - q.c.x0) / q.c.w)), y = e.clientY - r.top + Math.max(0, q.x / (el.scrollWidth - q.c.vw) * (N + (q.c.mer - q.c.vw) / q.c.w) * q.c.pas)
    if (i >= 0 && Math.abs(y - surface(q.c, i, q.p)) < 26) q.ondes[i].toucher((x - q.c.x0 - i * q.c.w) / largeur(q.c, i), borner(e.movementY * .22, -2.5, 2.5), .05)
  }

  const vu = choisi == null || choisi < 0 ? Math.max(actif, 0) : choisi, b = bassins[vu], arrive = res && k.current.p > 0 && vu <= actif, [entre, sorti] = arrive ? raconter(vu, res, lang, demande.message) : [null, null]
  const bouton = etat === 'coule' ? T.pause : etat === 'pause' ? change === 'demande' ? T.lancer : T.reprendre : etat === 'fini' ? T.rejouer : T.lancer
  return (
    <div className={s.canal}>
      <div ref={scene} className={s.scene}>
        <canvas ref={toile} aria-hidden="true" />
        <div ref={piste} className={s.piste} tabIndex={0} role="region" aria-label={T.piste[lang]} data-lenis-prevent-horizontal="" onWheel={e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) lacher() }} onTouchStart={lacher} onKeyDown={e => { if (e.target === piste.current) lacher() }}
          onPointerMove={survol} onPointerDown={e => { if (e.pointerType === 'mouse' && !(e.target as Element).closest('button,input,textarea,label')) { lacher(); k.current.tire = { x: e.clientX, s: piste.current!.scrollLeft }; piste.current!.setPointerCapture(e.pointerId) } }} onPointerUp={() => { k.current.tire = null }} onPointerCancel={() => { k.current.tire = null }}>
          <div ref={bande} className={s.bande}>
            <form id="demande" className={s.lettre} noValidate onSubmit={(e: FormEvent) => { e.preventDefault(); partir(0) }}>
              <h3>{T.lettre[lang]}</h3><p>{T.exemple[lang]}</p>
              <label className={s.nom}>{T.champs.nom[lang]}<input value={demande.nom} maxLength={60} autoComplete="off" onChange={e => changer({ nom: e.target.value })} /></label>
              <label className={s.message}>{T.champs.message[lang]}<textarea ref={message} value={demande.message} maxLength={600} required aria-invalid={erreur} aria-describedby={erreur ? 'demande-erreur' : undefined} onChange={e => changer({ message: e.target.value })} /></label>
              {erreur && <p id="demande-erreur" role="alert" className={s.erreur}>{T.vide[lang]}</p>}
              <label>{T.champs.budget[lang]}<input value={demande.budget} maxLength={30} inputMode="numeric" placeholder={T.facultatif[lang]} onChange={e => changer({ budget: e.target.value })} /></label>
              <label>{T.champs.date[lang]}<input type="date" value={demande.date} onChange={e => changer({ date: e.target.value })} /></label>
              <p className={s.modeles}>{T.modeles[lang]} {modeles.map(m => <button key={m.nom.fr} type="button" aria-pressed={m.demande[lang].message === demande.message} onClick={() => changer(m.demande[lang])}>{m.nom[lang]}</button>)}</p>
              <button type="submit" className="vh" tabIndex={-1}>{T.lancer[lang]}</button>
            </form>
            <ol>
              {bassins.map((x, i) => (
                <li key={x.nom.fr} data-bassin="" data-niveau="0" data-vu={(res || choisi != null) && vu === i ? '' : undefined} className={s.bassin}>
                  <h3><button onClick={() => choisir(i)} aria-pressed={choisi === i}>{x.nom[lang]}</button></h3>
                  <p className={s.but}>{x.but[lang]}</p>
                  <div className={s.eau}>{res && i <= actif && <Bassin i={i} r={res} lang={lang} />}</div>
                </li>
              ))}
            </ol>
            <div className={s.mer} data-mer="" data-niveau="0"><div className={s.eau}>{etat === 'fini' && res && <><strong className={s.gros}>{T.fini[lang]}</strong><p>{(res.tri.categorie === 'autre' ? T.finHumain : T.finTexte)[lang]}</p><a href="#calcul">{T.finChiffres[lang]}</a> <button onClick={corriger}>{T.corriger[lang]}</button></>}</div></div>
          </div>
        </div>
      </div>

      <div className={s.barre}>
        <Bouton onClick={principal} icone={etat === 'coule' ? 'pause' : etat === 'fini' ? 'rejouer' : 'lecture'} className={s.principal}>{bouton[lang]}</Bouton>
        <Bouton genre="ligne" onClick={suite} disabled={etat === 'fini'} className={s.pas}>{T.pas[lang]}</Bouton>
        <button className={s.rond} onClick={() => partir(0)} disabled={etat === 'repos'} aria-label={T.rejouer[lang]} title={T.rejouer[lang]}><Icone nom="rejouer" /></button>
        <button className={s.rond} onClick={corriger} aria-label={T.corriger[lang]} title={T.corriger[lang]}><Icone nom="message" /></button>
        <div className={s.cuves} role="group" aria-label={T.piste[lang]}>{bassins.map((x, i) => <button key={x.nom.fr} onClick={() => choisir(i)} aria-label={x.nom[lang]} aria-pressed={vu === i} title={x.nom[lang]}><i data-plein={i <= actif || undefined} /></button>)}</div>
        <fieldset className={s.vitesse}><legend>{T.vitesse[lang]}</legend>{T.vitesses[lang].map((v, i) => <label key={v}><input type="radio" name="vitesse" checked={vitesse === i} onChange={() => setVitesse(i)} /><span>{v}</span></label>)}</fieldset>
        <label className={s.capot}><input type="checkbox" role="switch" checked={capot} onChange={e => setCapot(e.target.checked)} /><span>{T.capot[lang]}</span></label>
      </div>

      <div className={s.fiches}>
        <div className={s.regle}><h3>{b.nom[lang]}</h3><p>{b.regle[lang]}</p></div>
        <div className={s.passage}>
          {arrive ? <dl><div><dt>{T.entre[lang]}</dt><dd>{entre}</dd></div><div><dt>{T.sorti[lang]}</dt><dd>{sorti}</dd></div></dl> : <p>{T.rien[lang]}</p>}
          {capot && arrive && <div className={s.brut}><h4>{T.capotTitre[lang]}</h4><dl>{donnees(vu, res).map(([c, v]) => <div key={c}><dt>{c}</dt><dd>{v}</dd></div>)}</dl></div>}
        </div>
        <div className={s.reglage}>
          <fieldset key={vu}><legend>{b.reglage.nom[lang]}</legend>
            {'options' in b.reglage ? b.reglage.options.map(o => <label key={o.v}><input type="radio" name={`reglage-${vu}`} checked={reglages[b.reglage.cle] === o.v} onChange={() => regler(b.reglage.cle, o.v)} /><span>{o.nom[lang]}</span></label>)
              : <label className={s.glissiere}><output>{b.reglage.unite === 'euros' ? euros(reglages.seuil, lang) : `${reglages.main} minutes`}</output><input type="range" aria-label={b.reglage.nom[lang]} min={b.reglage.min} max={b.reglage.max} step={b.reglage.pas} value={reglages[b.reglage.cle] as number} onChange={e => regler(b.reglage.cle, +e.target.value)} /></label>}
          </fieldset>
          <p className={s.change}>{change === 'reglage' && <>{T.change[lang]} <button onClick={() => partir(Math.max(.001, vu))}>{T.dIci[lang]}</button></>}</p>
        </div>
      </div>
      <p className="vh" role="status">{etat === 'fini' ? T.fini[lang] : etat !== 'repos' && actif >= 0 && res ? `${bassins[actif].nom[lang]}. ${raconter(actif, res, lang, demande.message)[1]}` : ''}</p>
    </div>
  )
}
