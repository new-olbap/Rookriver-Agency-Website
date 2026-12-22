'use client'
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { creations as T } from '@/content/creations'
import { marque, projets } from '@/content/projets'
import type { L } from '@/lib/i18n'
import { useIci } from '@/lib/contexte'
import { nommer } from '@/lib/navigation'
import { Lien } from './Lien'
import { apercus } from './projets'
import { Titre } from './Titre'
import s from './Temoin.module.css'

/** Un outil réel du studio, montré là où l'on vient de promettre ce genre de travail : la preuve par l'objet, dans sa couronne. */
export function Temoin({ slug, titre }: { slug: string; titre: L }) {
  const { lang } = useIci(), ref = useRef<HTMLElement>(null), nom = useId(), [vu, setVu] = useState(false)
  const p = projets.find(x => x.slug === slug)!, Apercu = apercus[slug]
  useEffect(() => { const o = new IntersectionObserver(([e]) => setVu(e.isIntersecting), { rootMargin: '20%' }); o.observe(ref.current!); return () => o.disconnect() }, [])
  const partir = () => nommer(document.getElementById(nom)!)
  return (
    <aside ref={ref} className={s.temoin} aria-labelledby={nom} style={{ '--fond-p': p.fond, '--texte-p': p.texte, '--accent-p': p.accent } as CSSProperties}>
      <Lien vers="creations" slug={slug} passage="projet" trait="nu" className={`${s.couronne} par`} tabIndex={-1} aria-hidden="true" data-curseur={T.plonger[lang]} onClick={partir}>
        <span>{vu && <Apercu lang={lang} actif />}</span>
        <img src={`/img/creations/${slug}.webp`} srcSet={`/img/creations/${slug}-e.webp 560w, /img/creations/${slug}.webp 1040w`} sizes="(max-width: 700px) 100vw, 45vw" width={1040} height={1040} alt="" loading="lazy" draggable={false} />
      </Lien>
      <div className={s.texte}>
        <p className={s.marque}>{marque(p)[lang]}</p>
        <Titre taille={2}>{titre[lang]}</Titre>
        <p className="chapo"><strong id={nom}>{p.nom}</strong>, {p.genre[lang]}. {p.resume[lang]}</p>
        <Lien vers="creations" slug={slug} passage="projet" className={s.entrer} onClick={partir}>{T.entrer[lang]} {p.nom}</Lien>
      </div>
    </aside>
  )
}
