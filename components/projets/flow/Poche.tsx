'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Lang } from '@/lib/i18n'
import { jouer } from '@/lib/son'
import { exemple, lignes } from './Document'
import { objets } from './textes'
import { Volant } from './volant'
import s from './poche.module.css'

const SUITE = ['devis', 'commande', 'rappel', 'facture'] as const
const T = {
  fr: { titre: 'La vanne tient sous le pouce', texte: 'Sami a les mains prises. Sur son téléphone, il n’y a qu’une chose à la fois : ce qui attend d’être relu, et un tuyau à ouvrir. Glissez le volant vers la droite, ou servez-vous des flèches du clavier.',
    coupe: 'La coupe change aussi de métier', coupeTexte: 'À 390 pixels, on ne réduit pas le bâtiment, on s’en approche. La caméra suit la personne qui travaille, un doigt posé sur le dessin permet de regarder ailleurs, et toutes les commandes descendent à portée de pouce.', derriere: 'Derrière : une capture de cette page, à 390 pixels.',
    encore: (n: number) => n > 1 ? `Encore ${n} à relire` : 'Le dernier à relire', glisser: 'Glissez pour ouvrir', curseur: (o: string) => `Ouvrir la vanne, ${o}`, parti: 'C’est parti', fin: 'Plus rien à relire', finTexte: 'Quatre vannes ouvertes, aucune ligne recopiée.', refaire: 'Recommencer', exemple: 'Exemple' },
  en: { titre: 'The valve fits under your thumb', texte: 'Sami’s hands are busy. His phone shows one thing at a time: whatever is waiting to be checked, and a pipe to open. Slide the wheel to the right, or use the arrow keys.',
    coupe: 'The cutaway changes too', coupeTexte: 'At 390 pixels we don’t shrink the building, we step closer. The camera follows whoever is working, a finger on the drawing lets you look elsewhere, and every control moves down to where your thumb is.', derriere: 'Behind: a capture of this page at 390 pixels.',
    encore: (n: number) => n > 1 ? `${n} left to check` : 'Last one to check', glisser: 'Slide to open', curseur: (o: string) => `Open the valve, ${o}`, parti: 'On its way', fin: 'Nothing left to check', finTexte: 'Four valves opened, not one line copied.', refaire: 'Start again', exemple: 'Example' },
}

/** L'écran du téléphone. L'ouverture de la vanne est un vrai curseur : clavier, souris et doigt sans une ligne de plus. */
function Ecran({ lang }: { lang: Lang }) {
  const F = T[lang], [i, setI] = useState(0), [v, setV] = useState(0), suite = useRef(0), ecran = useRef<HTMLDivElement>(null), o = SUITE[i], ouverte = v > 94, nom = objets.find(x => x.id === o)?.nom[lang]
  useEffect(() => () => clearTimeout(suite.current), [])
  // le curseur disparaît après la dernière vanne, le bouton après « Recommencer » : le clavier passe à ce qui prend leur place
  const remplace = useRef(!o)
  useEffect(() => { if (remplace.current !== !o) { remplace.current = !o; if (document.activeElement === document.body) ecran.current!.querySelector<HTMLElement>('input, button')!.focus({ preventScroll: true }) } }, [o])
  const regler = (x: number) => { if (ouverte) return; if (x > 94) { setV(100); jouer('vague'); suite.current = window.setTimeout(() => { setI(n => n + 1); setV(0) }, 1300) } else setV(x) }
  const lacher = () => { if (!ouverte) setV(0) }
  return (
    <div ref={ecran} className={s.ecran} style={{ '--v': o ? v / 100 : .55 } as CSSProperties} data-ouverte={ouverte || undefined}>
      <p className={s.barre}><strong>Flow</strong><span>{F.exemple}</span></p>
      <p className={s.reste} aria-live="polite">{o ? ouverte ? F.parti : F.encore(SUITE.length - i) : F.fin}</p>
      {o ? <>
        <article key={o} className={s.doc}><h3>{nom}</h3><dl>{lignes(o, exemple[lang], lang).map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl></article>
        <div className={s.vanne}>
          <span>{F.glisser}</span>
          <i aria-hidden="true"><Volant /></i>
          <input type="range" min={0} max={100} step={5} value={v} aria-label={F.curseur(nom!)} onChange={e => regler(+e.target.value)} onPointerUp={lacher} onPointerCancel={lacher} />
        </div>
      </> : <div className={s.fin}><p>{F.finTexte}</p><button onClick={() => { setI(0); jouer('goutte') }}>{F.refaire}</button></div>}
      <div className={s.eau} aria-hidden="true"><svg viewBox="0 0 400 20" preserveAspectRatio="none"><path d="M0 21V10Q50-4 100 10T200 10T300 10T400 10V21Z" /></svg></div>
    </div>
  )
}

export default function Poche({ lang }: { lang: Lang }) {
  const F = T[lang]
  return (
    <div className={s.poche}>
      <div className={s.texte}><h2>{F.titre}</h2><p>{F.texte}</p></div>
      <div className={s.telephones}>
        <div className={`${s.telephone} ${s.derriere} par`} style={{ '--p': -.12 } as CSSProperties}><img src={`/img/projets/flow/mobile-${lang}.webp`} width={585} height={1266} loading="lazy" alt="" /></div>
        <div className={`${s.telephone} ${s.devant} par`} style={{ '--p': .06 } as CSSProperties}><Ecran lang={lang} /></div>
      </div>
      <div className={s.coupe}><h3>{F.coupe}</h3><p>{F.coupeTexte}</p><p className={s.legende}>{F.derriere}</p></div>
    </div>
  )
}
