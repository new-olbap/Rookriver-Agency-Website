'use client'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import s from './page.module.css'

const attente = <div className={s.attente} aria-hidden="true"><i /></div>
const Atelier = dynamic(() => import('./Atelier'), { ssr: false, loading: () => attente })

/** L'atelier et ses dix polices n'arrivent que lorsque le visiteur s'en approche. */
export function Constructeur({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null), [proche, setProche] = useState(false)
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setProche(true); io.disconnect() } }, { rootMargin: '160%' }); io.observe(ref.current!); return () => io.disconnect() }, [])
  return <div ref={ref}>{proche ? <Atelier lang={lang} /> : attente}</div>
}
