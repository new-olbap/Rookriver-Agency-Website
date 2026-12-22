'use client'
import { useEffect, useRef, type CSSProperties } from 'react'
import type { Lang } from '@/lib/i18n'
import { Carton, Peint, Piece } from './Carton'
import { fournisseur, comparer } from './moteur'
import s from './Quai.module.css'

// des lignes du vrai fichier de démonstration, choisies pour montrer chaque décision
const DEFILE = [1, 8, 6, 15, 2, 9, 10, 20], N = DEFILE.length, r = comparer(fournisseur)

/** Tapis sans fin : les cartons arrivent, passent sous le portique et ressortent tamponnés. Tout est en CSS, donc visible sans JavaScript. */
export function Quai({ lang, actif = true, className = '' }: { lang: Lang; actif?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => ref.current?.toggleAttribute('data-loin', !e.isIntersecting))
    io.observe(ref.current!); return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`${s.quai} ${className}`} data-arret={!actif || undefined} aria-hidden="true">
    <div className={s.monde}>
      {[-8.5, -5.5, -2.5].map(x => <Piece key={x} nom="tapis" en={[x, 0, 0]} />)}
      {[.5, 3.5, 6.5, 9.5].map(x => <Piece key={x} nom="rouleaux" en={[x, 0, 0]} />)}
      <Piece nom="portique-fond" en={[-1, 0, 0]} />
      {DEFILE.map((l, k) => <span key={k} className={s.carton} style={{ '--k': k, '--x': `${(k + .3) / N}` } as CSSProperties}>
        <span className={s.saut}><Carton i={k} ligne={fournisseur[l]} sort={r.sorts[l]} lang={lang} /></span>
      </span>)}
      <Piece nom="portique" en={[-1, 0, 0]} />
      <Peint en={[-1.28, -1.08, 2.04]} className={s.ecran}>{lang === 'fr' ? 'Contrôle' : 'Control'}</Peint>
    </div>
  </div>
}
