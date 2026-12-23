'use client'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Bouton } from '@/components/Bouton'
import { Titre } from '@/components/Titre'
import { defilerVers } from '@/components/Vie'
import { departs, etapes, questions, T } from '@/content/configurateur'
import { projets as concepts } from '@/content/projets'
import { courte, type IdFonction } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { animer, suivre } from '@/lib/mouvement'
import { reduit } from '@/lib/prefs'
import { chiffrer, choixVide, depuisAdresse, euros, fourchette, type Choix } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { bornes, ecrire, etagesCoules, hauteurPrix, liste, relire, reportesDe, saute, tourVide, trou, type Tour } from './calcul'
import { Chantier } from './Chantier'
import { ecrans } from './Questions'
import s from './Configurateur.module.css'

const Resultat = dynamic(() => import('./Resultat').then(m => m.Resultat))
const CLE = 'rr-tour'
const lireEtape = () => { const i = (etapes as readonly string[]).indexOf(new URLSearchParams(location.search).get('etape') ?? ''); return i < 0 ? 0 : i }

/** Un montant qui glisse jusqu'à sa nouvelle valeur. */
function Glisse({ n, lang }: { n: number; lang: Lang }) {
  const ref = useRef<HTMLSpanElement>(null), v = useRef(n)
  // useLayoutEffect : la boucle s'arrête avant que React ne retire le montant de la page
  useLayoutEffect(() => {
    const poser = (x: number) => { ref.current!.textContent = euros(x, lang) }
    if (reduit()) { v.current = n; return poser(n) }
    const stop = animer((_, dt) => { v.current = suivre(v.current, n, 4.5, dt); const fin = Math.abs(v.current - n) < n * .004; if (fin) { v.current = n; stop() } poser(fin ? n : Math.round(v.current / 10) * 10) })
    return stop
  }, [n, lang])
  return <span ref={ref} suppressHydrationWarning>{euros(n, lang)}</span>
}

export function Configurateur({ lang }: { lang: Lang }) {
  const racine = useRef<HTMLElement>(null), panneau = useRef<HTMLDivElement>(null)
  const [tour, setTour] = useState<Tour>(tourVide), [etape, setEtape] = useState(0), [recul, setRecul] = useState(false)
  const [note, setNote] = useState<{ texte: string; mienne?: Tour } | null>(null), [garde, setGarde] = useState(true)
  const etapeRef = useRef(0), arrive = useRef(false), touchee = useRef(false)

  const garder = useCallback((t: Tour) => { try { localStorage.setItem(CLE, ecrire(t)); setGarde(true) } catch { setGarde(false) } }, [])
  const changer = useCallback((f: (t: Tour) => Tour) => { touchee.current = true; setTour(f) }, [])
  const montrer = useCallback((i: number, focus = true) => {
    setRecul(i < etapeRef.current); etapeRef.current = i; setEtape(i); setTour(t => ({ ...t, atteint: Math.max(t.atteint, i) }))
    if (scrollY > 4) defilerVers(0, { immediat: true })
    if (focus) requestAnimationFrame(() => panneau.current?.focus({ preventScroll: true }))
  }, [])
  const aller = useCallback((i: number) => {
    if (i === etapeRef.current) return
    setNote(n => n?.mienne ? n : null)
    jouer(i === 6 ? 'reussite' : 'pierre')
    history.pushState(null, '', `?etape=${etapes[i]}`); montrer(i)
  }, [montrer])

  // arrivée : un lien partagé, un concept du studio, ou la tour laissée la dernière fois
  useEffect(() => {
    if (arrive.current) return
    arrive.current = true
    let sauvee: Tour | null = null
    try { sauvee = relire(localStorage.getItem(CLE)) } catch { setGarde(false) }
    const u = new URLSearchParams(location.search), lien = depuisAdresse(location.search), slug = u.get('depuis') ?? '', concept = Object.hasOwn(departs, slug) ? departs[slug] : null
    const mienne = sauvee?.fait.some(Boolean) ? sauvee : undefined
    let i = lireEtape(), t = tourVide
    if (lien) { t = { ...tourVide, choix: lien, reportes: reportesDe(location.search, lien), fait: [!!lien.profil, true, true, true, !!lien.budget, true], atteint: 6 }; i = 6; setNote({ texte: T.duLien[lang], mienne }) }
    else if (concept) { t = { ...tourVide, choix: { ...choixVide, ...concept }, fait: [false, true, true, true, false, false] }; i = 0; setNote({ texte: T.duProjet[lang].replace('{nom}', concepts.find(p => p.slug === slug)?.nom ?? slug), mienne }) }
    else if (mienne) {
      const reste = mienne.fait.filter((f, i) => !f && !saute(i, mienne.choix)).length
      t = mienne; if (!u.get('etape')) i = mienne.atteint === 6 || trou(mienne) < 0 ? 6 : trou(mienne)
      setNote({ texte: T.reprise[lang].replace('{reste}', T.reste[lang][reste]) })
    }
    // l'adresse d'un lien ou d'un concept est gardée : recharger la page rouvre la même tour
    if (lien || concept) u.set('etape', etapes[i])
    history.replaceState(history.state, '', '?' + (lien || concept ? u : `etape=${etapes[i]}`))
    setTour({ ...t, atteint: Math.max(t.atteint, i) }); etapeRef.current = i; setEtape(i)
  }, [lang])
  useEffect(() => {
    const retour = () => montrer(lireEtape())
    addEventListener('popstate', retour)
    return () => removeEventListener('popstate', retour)
  }, [montrer])

  // sauvegarde automatique, dès la première vraie réponse ; ouvrir un lien n'efface donc pas la tour déjà gardée
  useEffect(() => { if (touchee.current && tour.fait.some(Boolean)) garder(tour) }, [tour, garder])

  const repondre = useCallback((i: number, p: Partial<Choix>, reportes: IdFonction[] = []) => changer(t => {
    const choix = { ...t.choix, ...p }, fait = t.fait.map((f, k) => k === i ? (i === 1 ? choix.projets.length > 0 : i === 4 ? !!choix.budget : true) : f)
    return { ...t, choix, fait, reportes: [...new Set([...t.reportes, ...reportes])].filter(f => !choix.fonctions.includes(f)) }
  }), [changer])
  const vider = useCallback(() => { touchee.current = false; setNote(null); setTour(tourVide); history.replaceState(history.state, '', `?etape=${etapes[etapeRef.current]}`) }, []) // l'adresse d'un lien partagé porte aussi les réponses
  useEffect(() => { addEventListener('rr-effacer', vider); return () => removeEventListener('rr-effacer', vider) }, [vider])
  const zero = () => { try { localStorage.removeItem(CLE) } catch { /* rien à effacer */ } history.pushState(null, '', `?etape=${etapes[0]}`); montrer(0); vider() }

  const { choix, fait } = tour, fin = etape === 6, q = questions[etape], Ecran = ecrans[etape]
  const [bas, haut] = fin && choix.projets.length ? chiffrer(choix).cuivre : bornes(choix, fait)
  const quoi = T.inconnus[lang].filter((x, i) => x && !fait[i] && !saute(i, choix))
  const pourquoi = fin || !quoi.length ? T.ecartFin[lang] : !fait[1] ? T.ecartDepart[lang] : T.ecart[lang].replace('{quoi}', liste(quoi, lang))
  const connu = choix.projets.length > 0, yb = hauteurPrix(choix.budget ?? 0)
  const repondu = etape === 3 || fait[etape], passe = T.passer[lang].split(' ') /* sur téléphone, le premier mot suffit à côté de « Menu » */, pas = (n: 1 | -1) => aller(etape + n * (saute(etape + n, choix) ? 2 : 1))
  const suivant = () => { if (etape === 3) repondre(3, {}); pas(1) }

  return (
    <section ref={racine} className={s.app} data-theme="ciel" data-etape={etape} data-fin={fin || undefined} aria-label={T.application[lang]}>
      <div className={`${s.h1} ${etape ? 'vh' : ''}`}><Titre niveau={1}>{T.h1[lang]}</Titre></div>
      <div className={s.scene}>
        <Chantier {...{ racine, lang, etape, choix }} coules={etagesCoules(tour)} quandBudget={b => repondre(4, { budget: b })} />
        <nav className={s.niveaux} aria-label={T.etages[lang]}>
          <ol>{questions.map((x, i) => !saute(i, choix) && <li key={i} style={{ '--y': [1.2, 2.95, 4.65, 6.3, 7.4, 8.3, 9.2][i], '--d': !i ? 0 : i === 1 ? 'var(--o0)' : 'calc(var(--o0) + var(--o1))' } as CSSProperties}>
            <button type="button" onClick={() => aller(i)} aria-current={i === etape ? 'step' : undefined} data-fait={i < 6 && fait[i] || undefined} aria-label={`${x.nom[lang]}, ${i === 6 ? '' : fait[i] ? T.fait[lang] : T.afaire[lang]}`.replace(/, $/, '')}><span>{x.nom[lang]}</span></button>
          </li>)}</ol>
        </nav>
        <div className={s.reperes} aria-hidden="true">
          {connu && <p style={{ '--y': hauteurPrix(haut) } as CSSProperties}><small>{T[quoi.length && !fin ? 'jusqua' : 'auPlus'][lang]}</small><Glisse n={haut} lang={lang} /></p>}
          <p style={{ '--y': hauteurPrix(bas) } as CSSProperties} className={s.bas}><small>{T.auMoins[lang]}</small><Glisse n={bas} lang={lang} /></p>
          {choix.budget && etape > 4 && (yb < hauteurPrix(bas) - 1.3 || yb > hauteurPrix(haut) + 1.3 || (yb > hauteurPrix(bas) && yb < hauteurPrix(haut) - .75)) && <p style={{ '--y': yb } as CSSProperties} className={s.votre}><small>{T.votreBudget[lang]}</small></p>}
        </div>
        {!fin && <p className={`petit ${s.mention}`}>{courte[lang]}</p>}
      </div>

      <div ref={panneau} className={s.panneau} tabIndex={-1} data-theme={fin ? 'chaux' : undefined} role="group" aria-labelledby="question">
        <p className="vh" aria-live="polite">{T.vocal[lang].replace('{f}', connu ? fourchette([bas, haut], lang) : `${T.auMoins[lang]} ${euros(bas, lang)}`)}</p>
        {note && <div className={s.note} role="status"><p>{note.texte}</p>
          {note.mienne ? <button onClick={() => { const m = note.mienne!; setTour(m); setNote(null); aller(m.atteint === 6 ? 6 : Math.max(0, trou(m))) }}>{T.mienne[lang]}</button> : <button onClick={zero}>{T.zero[lang]}</button>}
          <button onClick={() => { setNote(null); panneau.current?.focus({ preventScroll: true }) }}>{T.garder[lang]}</button></div>}
        {fin ? <Resultat {...{ lang, tour, garde, aller, repondre }} nommer={nom => changer(t => ({ ...t, nom }))} /> : (
          <form key={etape} className={s.question} data-recul={recul || undefined} onSubmit={e => { e.preventDefault(); suivant() }}>
            <Titre niveau={2} taille={etape ? 2 : 3} id="question" sortie={false}>{q.titre[lang]}</Titre>
            <p className={s.aide}>{q.aide[lang]}</p>
            <Ecran {...{ lang, tour, repondre, aller }} />
            <div className={s.pied}>
              <p className={`petit ${s.pourquoi}`}>{pourquoi} <span className={s.mentionBas}>{courte[lang]}</span></p>
              <div className={s.actions}>
                <Bouton type="submit" grand genre={repondu ? 'plein' : 'ligne'}>{!repondu ? <>{passe[0]}<span className={s.suite}> {passe.slice(1).join(' ')}</span></> : etape === 5 ? T.voir[lang] : T.suivant[lang]}</Bouton>
                {etape > 0 && <Bouton genre="nu" onClick={() => pas(-1)}>{T.retour[lang]}</Bouton>}
              </div>
            </div>
          </form>
        )}
        <noscript><style>{`.${s.pied},.${s.niveaux}{display:none!important}`}</style><p className={s.note}>{T.noscript[lang]}</p></noscript>
      </div>
    </section>
  )
}
