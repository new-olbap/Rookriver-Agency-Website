'use client'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Bouton } from '@/components/Bouton'
import { LigneEau } from '@/components/Eau'
import { Estimer } from '@/components/Estimer'
import { Lien } from '@/components/Lien'
import { Repli } from '@/components/tour/Repli'
import { actifsTour, precharger } from '@/components/tour/actifs'
import { Titre } from '@/components/Titre'
import { defilerVers } from '@/components/Vie'
import { accroche, besoin, mots } from '@/content/accueil'
import { mention } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, observerTaille, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { choixVide, devisProjet, euros, fourchette, versAdresse } from '@/lib/prix'
import { jouer } from '@/lib/son'
import { BESOIN, etroit, FIN, MOTS, paraitre, PAS, PHRASES, SORTIE, type Horloge } from './plans'
import s from './Recit.module.css'

const Monde = dynamic(() => import('./Monde'), { ssr: false })
const HEROS = <Repli nom="heros" part={.66} partEtroit={.645} sx={.56} sxEtroit={.42} />
const T = {
  voir: { fr: 'Voir ce qu’il me faut', en: 'Show me what I need' },
  passer: { fr: 'Passer l’ouverture', en: 'Skip the opening' }, charge: { fr: 'Chargement de la scène', en: 'Loading the scene' },
  mois: { fr: 'par mois', en: 'a month' }, puis: { fr: 'puis', en: 'then' }, estimer: { fr: 'Estimer', en: 'Estimate' }, prix: { fr: 'Prix estimé :', en: 'Estimated price:' },
}

/** L'accueil, jusqu'aux services : une seule scène qui reste à l'écran pendant que la page défile devant et derrière elle. */
export function Recit({ lang }: { lang: Lang }) {
  const recit = useRef<HTMLDivElement>(null), scene = useRef<HTMLDivElement>(null), goutte = useRef<HTMLDivElement>(null), blocs = useRef<(HTMLDivElement | null)[]>([])
  const debout = useRef<HTMLSpanElement>(null), dansLeau = useRef<HTMLSpanElement>(null), rook = useRef<HTMLParagraphElement>(null), river = useRef<HTMLParagraphElement>(null), panneau = useRef<HTMLDivElement>(null)
  const horloge = useRef<Horloge>({ t: 0, vitesse: 1, marche: false, s: 0, i: -1, pose: false })
  const [etape, setEtape] = useState<'attente' | 'chute' | 'joue' | 'fini'>('attente'), [actif, setActif] = useState(-1), [charge, setCharge] = useState(false)
  const { webgl, reduit, pret, visites } = usePrefs(), retour = visites > 1

  // la goutte grossit avec les octets reçus ; la scène ne démarre qu'une fois tout arrivé
  const part = useRef(0)
  useEffect(() => {
    if (!pret || !webgl) return
    let vivant = true
    const depart = performance.now()
    Promise.all([precharger(actifsTour(usePrefs.getState().palier === 'cinema'), p => { part.current = p * .86 }), import('./Monde')]).catch(() => {}) // hors ligne : la scène dira elle-même ce qui manque
      .then(() => new Promise(ok => setTimeout(ok, retour ? 0 : Math.max(0, 500 - performance.now() + depart)))).then(() => { if (vivant) setCharge(true) })
    return () => { vivant = false }
  }, [pret, webgl, retour])

  const prete = useCallback(() => {
    part.current = 1
    const u = new URLSearchParams(location.search).get('t') // réglage d'image : ?t=1.4 fige l'ouverture à cet instant
    if (process.env.NODE_ENV === 'development' && u) { Object.assign(horloge.current, { t: +u, vitesse: 0, marche: true }); return setEtape(+u >= FIN ? 'fini' : 'joue') }
    if (usePrefs.getState().visites > 1 || usePrefs.getState().reduit || scrollY > innerHeight * .5) { Object.assign(horloge.current, { t: FIN + 9, marche: true }); return setEtape('fini') }
    setEtape('chute')
    setTimeout(() => { horloge.current.marche = true; setEtape('joue') }, 430)
  }, [])
  const passer = useCallback(() => { horloge.current.vitesse = 7; if (part.current === 1 && !horloge.current.marche) { horloge.current.marche = true; setEtape('joue') } }, [])
  // défiler, c'est vouloir avancer : l'ouverture se termine d'elle-même
  useEffect(() => { if (etape === 'fini') return; const f = () => { if (scrollY > 60) passer() }; addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [etape, passer])

  // en portrait le panneau est de pierre claire : la barre du téléphone doit le savoir
  useEffect(() => {
    const q = matchMedia('(max-aspect-ratio: 17/20)'), f = () => { panneau.current!.toggleAttribute('data-theme', q.matches); if (q.matches) panneau.current!.dataset.theme = 'chaux' }
    f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f)
  }, [])
  // chaque réponse s'ouvre à la hauteur de la plus longue : le panneau garde sa taille, donc sa place
  useEffect(() => {
    const p = panneau.current!, o = observerTaille(() => p.style.setProperty('--h', `${Math.max(...[...p.querySelectorAll(`.${s.detail} > div`)].map(d => d.scrollHeight))}px`))
    o.observe(recit.current!); return () => o.disconnect()
  }, [])

  const m = useRef({ c: 0 })
  useImage(recit, (t, dt) => {
    const H = scene.current!.clientHeight, S = -recit.current!.getBoundingClientRect().top / H, h = horloge.current, k = m.current
    h.s = S
    const i = borner(Math.floor((S - BESOIN) / PAS + .35), -1, PHRASES - 1)
    if (i !== h.i) { h.i = i; setActif(i) }
    if (goutte.current) { k.c = suivre(k.c, part.current, 5, dt); goutte.current.style.setProperty('--c', k.c.toFixed(3)); goutte.current.setAttribute('aria-valuenow', String(Math.round(k.c * 100))) }
    // l'accroche s'enfonce derrière la ligne d'eau ; au mobile elle est dans le ciel, et part avec la page
    debout.current!.style.transform = S <= 0 ? '' : etroit(innerWidth, H) ? `translateY(${(-S * H).toFixed(1)}px)` : `translateY(${(lisser(0, .72, S) * 118).toFixed(2)}%)`
    dansLeau.current!.style.opacity = String(1 - (eau3d ? lisser(4.2, 5, h.t) : lisser(.04, .42, S))) // en 3D, elle reste imprimée le temps de l'ouverture, puis l'eau la reprend et la dissout
    scene.current!.style.setProperty('--brume', lisser(BESOIN - .75, BESOIN - .2, S).toFixed(3))
    // ROOK : ligne droite, arrêt net. RIVER : ne s'arrête jamais, ralentit au passage.
    const x = Math.max(0, 1.12 - S) * 260, arrete = reduit ? S > 1 && S < 1.64 : S > 1.12 && S < 1.62
    rook.current!.style.transform = reduit ? 'none' : `translate(${x.toFixed(2)}vw,${(lisser(1.62, 1.95, S) * 125).toFixed(2)}%)`
    if (arrete !== h.pose) { h.pose = arrete; if (arrete) jouer('pierre') }
    const p = borner((S - 1.72) / 1.2), q = p + .1 * Math.sin(p * Math.PI * 2)
    river.current!.style.transform = reduit ? 'none' : `translateX(calc(${(104 * (1 - q)).toFixed(2)}vw - ${(104 * q).toFixed(2)}%))`
    if (p > 0 && p < 1 && !reduit) for (let j = 0; j < 5; j++) (river.current!.children[j] as HTMLElement).style.transform = `translateY(${(Math.sin(t * 1.7 - j * .9) * .035).toFixed(4)}em) rotate(${(Math.cos(t * 1.7 - j * .9) * 1.1).toFixed(2)}deg)`
    blocs.current.forEach((b, j) => {
      const o = paraitre(j, S)
      b!.style.opacity = o.toFixed(3)
      b!.style.transform = reduit ? '' : `translateY(${((1 - o) * (S > (j ? 2.3 : 1.35) ? -1 : 1) * 2.2).toFixed(2)}rem)`
      ;(j ? river : rook).current!.style.opacity = reduit ? o.toFixed(3) : ''
    })
  })

  const viser = (i: number) => defilerVers(recit.current!.offsetTop + (BESOIN + (i + .3) * PAS) * scene.current!.clientHeight)
  const eau3d = pret && webgl && etape !== 'attente', ouvert = Math.max(actif, 0) // la première réponse est déjà ouverte quand le panneau arrive
  return (
    <div ref={recit} className={s.recit} data-theme="ciel" data-etape={etape} data-eau={eau3d ? '3d' : undefined} style={{ '--mots': MOTS, '--besoin': SORTIE - BESOIN + 2 } as CSSProperties}>
      <div ref={scene} className={s.scene}>
        <h1 className={s.titre}>
          <span className="vh">{`${accroche.quoi[lang].join(' ')} ${accroche.debout[lang]} ${accroche.eau[lang]}`.replace(/[\n|~]+/g, ' ')}</span>
          <span ref={debout} className={s.debout} aria-hidden="true"><span className={s.quoi}>{accroche.quoi[lang].map(x => <span key={x}>{x} </span>)}</span><Lignes>{accroche.debout[lang]}</Lignes></span>
          <span ref={dansLeau} className={s.eau} aria-hidden="true"><Lignes>{accroche.eau[lang]}</Lignes></span>
        </h1>
        {mots.map((w, j) => <p key={w.mot} ref={j ? river : rook} className={`${s.mot} ${j ? s.river : ''}`} aria-hidden="true">{[...w.mot].map((c, k) => <i key={k}>{c}</i>)}</p>)}
        <noscript><div className={s.monde}>{HEROS}</div></noscript>
        {pret && (!webgl || (retour && etape === 'attente')) && <div className={s.monde}>
          {webgl ? HEROS : ['heros', 'etage-0', 'etage-1', 'etage-2', 'etage-3', 'heros'].map((n, k) => <div key={k} className={s.image} data-vu={actif + 1 === k || undefined}>{k ? <Repli nom={n} partEtroit={.36} {...k > 4 && { sx: .56, sxEtroit: 1.1 }} /> : HEROS}</div>)}
        </div>}
        <div className={s.monde}>{pret && webgl && charge && <Monde horloge={horloge} cadre={scene} textes={{ debout, dansLeau, rook, river }} quandPrete={prete} fini={() => setEtape('fini')} />}</div>
        <div className={s.brume} />
      </div>

      <div className={s.voile}>
        {pret && webgl && !retour && !reduit && (etape === 'attente' || etape === 'chute') && <Goutte ref={goutte} lang={lang} />}
        {webgl && !reduit && actif < 0 && (etape === 'chute' || etape === 'joue') && <button className={s.passer} onClick={() => { passer(); document.getElementById('contenu')?.focus({ preventScroll: true }) }}>{T.passer[lang]}</button>}
        {mots.map((w, j) => <div key={w.mot} ref={el => { blocs.current[j] = el }} className={s.bloc}><h2>{w.titre[lang]}</h2><p className="chapo">{w.texte[lang]}</p></div>)}
      </div>

      <div className={s.devant}>
        <div className={s.haut}>
          <p className={s.pour}>
            {accroche.pour[lang].split(/[[\]]/).map((x, i) => i % 2 ? <Lien key={x} vers={accroche.vers[i >> 1][0]} suite={accroche.vers[i >> 1][1]}>{x}</Lien> : x)}
            <span> {accroche.prix[lang].replace('{prix}', euros(devisProjet('portfolio').cuivre[0], lang))}</span>
          </p>
          <div className={s.actions}><Estimer /><a className={s.second} href="#besoin" onClick={e => { e.preventDefault(); viser(0) }}>{T.voir[lang]}</a></div>
        </div>
        <section id="besoin" className={s.besoin} aria-labelledby="besoin-titre">
          <div className={s.colle}>
            <div ref={panneau} className={s.panneau}>
              <span className={s.bord}><LigneEau calme /></span>
              <Titre taille={2} id="besoin-titre" className={s.question}>{besoin.titre[lang]}</Titre>
              <p className={s.aide}>{besoin.aide[lang]}</p>
              <ul className={s.phrases}>
                {besoin.phrases.map((p, i) => {
                  const devis = p.projet && devisProjet(p.projet)
                  return (
                    <li key={p.dit.fr} data-actif={ouvert === i || undefined}>
                      <button className={s.dit} aria-expanded={ouvert === i} aria-controls={`besoin-${i}`} onClick={() => viser(i)}>{lang === 'fr' ? `« ${p.dit.fr} »` : `“${p.dit.en}”`}</button>
                      <div id={`besoin-${i}`} className={s.detail}><div>
                        <p className={s.reponse}>{p.titre[lang]}</p>
                        <ul className={s.choses}>{p.choses.map(c => <li key={c.fr}>{c[lang]}</li>)}</ul>
                        {devis && <p className={s.prix}>{T.prix[lang]} {fourchette(devis.cuivre, lang)}{devis.eau[1] > 0 ? `, ${T.puis[lang]} ${fourchette(devis.eau, lang)} ${T.mois[lang]}` : ''}</p>}
                        <div className={s.liens}>
                          <Bouton vers={p.vers.route}>{p.vers.nom[lang]}</Bouton>
                          {p.projet && <Lien vers="configurateur" suite={'?' + versAdresse({ ...choixVide, projets: [p.projet] })}>{T.estimer[lang]}</Lien>}
                        </div>
                      </div></div>
                    </li>
                  )
                })}
              </ul>
              <div className={s.reperes}>{besoin.phrases.map((p, i) => <button key={i} aria-label={p.dit[lang]} aria-current={actif === i || undefined} onClick={() => viser(i)} />)}</div>
              <p className={s.mention}>{mention[lang]}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

/** Une lettre par élément : la scène relit leurs positions pour les redessiner dans l'eau. */
const Lignes = ({ children }: { children: string }) => [...children].map((c, k) => c === '\n' ? <br key={k} /> : c === '|' ? <span key={k}> <br className={s.petit} /></span> : c === '~' ? <span key={k}> <br className={s.grand} /></span> : c === ' ' ? ' ' : <i key={k}>{c}</i>)

/** Goutte suspendue : une loupe, comme toutes les gouttes. On y voit à l'envers ce qui va arriver. */
const Goutte = ({ ref, lang }: { ref: React.Ref<HTMLDivElement>; lang: Lang }) => (
  <div ref={ref} className={s.goutte} role="progressbar" aria-label={T.charge[lang]} aria-valuemin={0} aria-valuemax={100}>
    <svg viewBox="0 0 120 190">
      <defs>
        <radialGradient id="g-corps" cx=".5" cy=".62" r=".62"><stop offset="0" stopColor="var(--ciel-horizon)" /><stop offset=".7" stopColor="var(--ciel-haut)" /><stop offset="1" stopColor="var(--eau-fond)" /></radialGradient>
        <clipPath id="g-bord"><path d="M60 0C63 46 108 82 108 130A48 48 0 0 1 12 130C12 82 57 46 60 0Z" /></clipPath>
      </defs>
      <g clipPath="url(#g-bord)">
        <path d="M0 0H120V190H0Z" fill="url(#g-corps)" />
        <path d="M0 0H120V112Q60 128 0 112Z" fill="var(--eau-fond)" opacity=".5" />
        <path className={s.image2} d="M44 118H76L74 146L79 151V163H73V157H68V163H63V157H57V163H52V157H47V163H41V151L46 146Z" fill="#a4553a" />
        <path d="M20 128C22 104 40 92 44 76C40 98 32 110 30 132C29 146 34 158 42 165C28 160 19 146 20 128Z" fill="#fff" opacity=".8" />
        <path d="M84 166C94 160 100 148 100 136C104 150 97 165 84 172Z" fill="#fff" opacity=".45" />
      </g>
    </svg>
  </div>
)
