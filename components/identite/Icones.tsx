'use client'
import { useEffect, useRef, useState } from 'react'
import { Bouton } from '@/components/Bouton'
import { Icone, nomsIcones, type NomIcone } from '@/components/Icone'
import { Titre } from '@/components/Titre'
import { icones as T, nomsDits } from '@/content/identite'
import type { Lang } from '@/lib/i18n'
import { demeler } from './trace'
import s from './Icones.module.css'

/** Toutes les icônes du site, et celle qu'on choisit en très grand, sa courbe en cuivre. */
export function Icones({ lang }: { lang: Lang }) {
  const grille = useRef<HTMLUListElement>(null), [nom, setNom] = useState<NomIcone>('agenda'), [trace, setTrace] = useState<ReturnType<typeof demeler>>(), [etat, setEtat] = useState<'ok' | 'non'>()
  const svg = () => grille.current!.children[nomsIcones.indexOf(nom)].querySelector('svg')!
  // le tracé est lu dans la page : la liste des icônes reste à un seul endroit
  useEffect(() => { setTrace(demeler(svg().querySelector('path')!.getAttribute('d')!)); setEtat(undefined) }, [nom])
  const copier = async () => {
    const c = svg().cloneNode(true) as SVGSVGElement; c.removeAttribute('style'); c.removeAttribute('aria-hidden'); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', '24'); c.setAttribute('height', '24')
    try { await navigator.clipboard.writeText(c.outerHTML); setEtat('ok') } catch { setEtat('non') }
  }
  return (
    <div className={s.icones}>
      <div className={s.grand}>
        {trace ? <svg key={nom} viewBox="0 0 24 24" aria-hidden="true"><path className={s.grille} d="M0 0V24M4 0V24M8 0V24M12 0V24M16 0V24M20 0V24M24 0V24M0 0H24M0 4H24M0 8H24M0 12H24M0 16H24M0 20H24M0 24H24" />{trace.droites.map((d, i) => <path key={i} d={d} />)}{trace.courbes.map((d, i) => <path key={`c${i}`} className={s.courbe} d={d} pathLength={1} />)}</svg> : <Icone nom={nom} taille="100%" />}
        <p aria-live="polite">{etat ? T[etat === 'ok' ? 'copie' : 'rate'][lang] : trace && !trace.courbes.length ? T.sans[lang] : T.avec[lang]}</p>
        <Bouton genre="ligne" icone="copier" onClick={copier}>{T.copier[lang]}</Bouton>
      </div>
      <div className={s.choix}>
        <Titre taille={1}>{T.titre[lang]}</Titre><p className="chapo">{T.chapo[lang]}</p>
        <ul ref={grille}>{nomsIcones.map(n => <li key={n}><button aria-pressed={n === nom} aria-label={nomsDits[n][lang]} onClick={() => setNom(n)}><Icone nom={n} taille="2.1rem" /></button></li>)}</ul>
      </div>
    </div>
  )
}
