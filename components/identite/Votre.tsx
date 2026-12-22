'use client'
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { Bouton } from '@/components/Bouton'
import { Titre } from '@/components/Titre'
import { votre as T } from '@/content/identite'
import { fonctions, mention, provisoire, valide } from '@/content/tarifs'
import type { Lang } from '@/lib/i18n'
import { reduit } from '@/lib/prefs'
import { devisProjet, duree, fourchette } from '@/lib/prix'
import { jouer } from '@/lib/son'
import s from './Votre.module.css'

type Ton = keyof typeof T.tons
type Objet = keyof typeof T.objets
const tons = Object.keys(T.tons) as Ton[], objets = Object.keys(T.objets) as Objet[]
const POINCON = 'M6 0H26V14H42V0H62V14H78V0H98V34L84 48V166L100 188V220H4V188L20 166V48L6 34Z'
const fleur = 'M' + Array.from({ length: 120 }, (_, i) => { const a = i / 60 * Math.PI, r = 42 + 6 * Math.cos(8 * a); return `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}` }).join('L') + 'Z'
/** taille des initiales (une, deux) puis hauteur de leur ligne de base, réglées à l'œil pour chaque police */
const LETTRES: Record<Ton, [number, number, number, number]> = { pose: [58, 40, 80, 74], franc: [128, 104, 97, 88], joueur: [46, 28, 67, 60] }
/** papier, encre, accent, second accent */
const TEINTES: Record<Ton, [string, string, string, string]> = { pose: ['#ece5d6', '#22302a', '#9a4a2a', '#b9b39c'], franc: ['#f5efe4', '#15110e', '#e23a1e', '#f2b705'], joueur: ['#fff3c9', '#1c1a4d', '#4b3df0', '#ff7fae'] }

const Marque = ({ ton, initiales }: { ton: Ton; initiales: string }) => {
  const deux = [...initiales].length > 1, [t1, t2, y1, y2] = LETTRES[ton]
  return (
    <svg className={s.marque} viewBox="0 0 100 100">
      {ton === 'pose' ? <path className={s.trait} d="M14 97V44a36 36 0 0 1 72 0v53Z" pathLength={1} /> : <path className={s.plein} d={ton === 'franc' ? 'M0 0H100V80L80 100H0Z' : fleur} />}
      <text x={50} y={deux ? y2 : y1} fontSize={deux ? t2 : t1} textAnchor="middle">{initiales}</text>
    </svg>
  )
}

/** Six objets en plâtre. Le visiteur les frappe avec un poinçon en forme de tour, et chacun prend sa marque : c'est la liste de ce que nous livrons. */
export function Votre({ lang }: { lang: Lang }) {
  const [saisie, setSaisie] = useState(T.exemple[lang]), [ton, setTon] = useState<Ton>('franc'), [faits, setFaits] = useState<Partial<Record<Objet, number>>>({}), n = Object.keys(faits).length
  const table = useRef<HTMLDivElement>(null), poincon = useRef<SVGSVGElement>(null)
  const nom = saisie.trim() || T.exemple[lang], initiales = nom.split(/\s+/).slice(0, 2).map(m => [...m][0]).join('').toUpperCase()
  const devis = devisProjet('identite'), plus = (f: 'animations' | 'troisd') => T.plus[lang].replace('{prix}', fourchette(fonctions[f].prix, lang))
  const prix: Record<Objet, string> = { logo: T.compris[lang], lettres: T.compris[lang], couleurs: T.compris[lang], interface: T.site[lang], mouvement: plus('animations'), boite: plus('troisd') }

  const frapper = (o: Objet, el: HTMLElement, x: number, y: number) => {
    el.style.setProperty('--x', `${x * 100}%`); el.style.setProperty('--y', `${y * 100}%`)
    const marquer = () => { setFaits(f => ({ ...f, [o]: (f[o] ?? 0) + 1 })); jouer('cuivre', x * 2 - 1) }
    if (reduit()) return marquer()
    const r = el.getBoundingClientRect(), t = table.current!.getBoundingClientRect(), p = poincon.current!
    p.style.left = `${r.left - t.left + r.width * x}px`; p.style.top = `${r.top - t.top + r.height * y}px`
    // la tour part tard, file droit et s'arrête net ; l'objet encaisse
    p.animate([{ translate: '-50% calc(-100% - 46vh)', opacity: 0 }, { opacity: 1, offset: .12 }, { translate: '-50% -100%', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.76, 0, .9, .5)', fill: 'forwards' }).onfinish = () => {
      marquer(); el.animate([{ transform: 'none' }, { transform: 'translateY(5px) scale(.972)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' })
      p.animate([{ translate: '-50% -100%', opacity: 1 }, { opacity: 1, offset: .6 }, { translate: '-50% calc(-100% - 46vh)', opacity: 0 }], { duration: 620, delay: 90, easing: 'cubic-bezier(.76, 0, .14, 1)', fill: 'forwards' })
    }
  }
  /** au clavier, `detail` vaut 0 : le coup tombe au milieu */
  const clic = (o: Objet) => (e: MouseEvent<HTMLButtonElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.detail ? frapper(o, e.currentTarget, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) : frapper(o, e.currentTarget, .5, .55) }
  useEffect(() => { if (n === objets.length) jouer('reussite') }, [n])

  // le premier coup est pour nous : il montre le geste
  useEffect(() => {
    const carte = table.current!.querySelector('button')!
    let i: ReturnType<typeof setTimeout>
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); i = setTimeout(() => frapper('logo', carte, .5, .5), reduit() ? 0 : 700) } }, { threshold: .7 })
    io.observe(carte); return () => { io.disconnect(); clearTimeout(i) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const marque = <Marque ton={ton} initiales={initiales} />
  const peint: Record<Objet, ReactNode> = {
    logo: <>{marque}<b>{nom}</b></>,
    lettres: <><span className={s.cadre}><em>{initiales}</em></span><b>{nom}</b></>,
    couleurs: TEINTES[ton].map(c => <i key={c} style={{ background: c }}><small>{c}</small></i>),
    interface: <><span className={s.haut}>{marque}<b>{nom}</b></span><strong>{T.appli.bonjour[lang]}</strong><span className={s.motif}>{Array.from({ length: 12 }, (_, i) => <span key={i}>{marque}</span>)}</span><u>{T.appli.bouton[lang]}</u></>,
    mouvement: <>{marque}<b>{[...nom].map((c, i) => <i key={i} style={{ '--i': i } as CSSProperties}>{c === ' ' ? '\u00a0' : c}</i>)}</b></>,
    boite: <span className={s.cube}><i>{marque}</i><i><b>{nom}</b></i><i /></span>,
  }
  return (
    <div className={s.votre} style={{ '--n': Math.max(4, [...nom].reduce((t, c) => t + (/[mw@]/i.test(c) ? 1.55 : 1), 0)), '--papier': TEINTES[ton][0], '--encre-v': TEINTES[ton][1], '--a': TEINTES[ton][2], '--b': TEINTES[ton][3] } as CSSProperties}>
      <div className={s.tete}><Titre taille="geant">{T.titre[lang]}</Titre><p className="chapo">{T.chapo[lang]}</p></div>
      <div className={s.commandes}>
        <label className={s.champ}><span>{T.nom[lang]}</span><input value={saisie} maxLength={14} spellCheck={false} autoComplete="off" onChange={e => setSaisie(e.target.value)} /></label>
        <fieldset className={s.tons}><legend>{T.ton[lang]}</legend><div>{tons.map(t => <label key={t} data-t={t}><input type="radio" name="ton" checked={ton === t} onChange={() => { setTon(t); jouer('pierre') }} /><span>{T.tons[t][lang]}</span></label>)}</div></fieldset>
        <p className="petit" aria-live="polite">{T.compte[lang].replace('{n}', String(n)).replace('{total}', String(objets.length))}</p>
      </div>
      <div ref={table} className={s.table} data-ton={ton}>
        {objets.map(o => (
          <figure key={o} className={s[o]} data-fait={faits[o] ? '' : undefined}>
            <button type="button" onClick={clic(o)} aria-label={`${T.frapper[lang]} ${T.objets[o].sur[lang]}`} data-curseur={T.frapper[lang]}>
              <span className={s.blanc} aria-hidden="true">{o === 'boite' ? <span className={s.cube}><i /><i /><i /></span> : o === 'couleurs' && [0, 1, 2, 3].map(i => <i key={i} />)}</span>
              <span key={`${ton} ${faits[o]}`} className={s.peint} aria-hidden="true">{peint[o]}</span>
            </button>
            <figcaption><h3>{T.objets[o].nom[lang]}</h3><p>{T.objets[o].dit[lang]}</p><p className={s.prix}>{prix[o]}</p></figcaption>
          </figure>
        ))}
        <svg ref={poincon} className={s.poincon} viewBox="0 0 104 220" aria-hidden="true"><defs><linearGradient id="poincon"><stop offset="0" stopColor="#7c3c20" /><stop offset=".3" stopColor="#dd8f67" /><stop offset=".42" stopColor="#ffd9bd" /><stop offset=".55" stopColor="#dd8f67" /><stop offset="1" stopColor="#5a2711" /></linearGradient></defs><path d={POINCON} fill="url(#poincon)" /></svg>
      </div>
      <div className={s.fin}>
        <p className={s.somme}>{fourchette(devis.cuivre, lang)}</p>
        <div><p className="chapo">{T.fin[lang].replace('{duree}', duree(devis.semaines, lang))}</p><Bouton vers="configurateur" suite="?quoi=identite" grand>{T.bouton[lang]}</Bouton><p className="petit">{mention[lang]}{!valide && ` ${provisoire[lang]}`}</p></div>
      </div>
    </div>
  )
}
