'use client'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'

const attente = <div style={{ minHeight: '60rem' }} />
const Atelier = dynamic(() => import('./Atelier'), { ssr: false, loading: () => attente })

/** L'atelier et ses dix polices n'arrivent que lorsque le visiteur s'en approche. */
export function Constructeur({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null), [proche, setProche] = useState(false)
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setProche(true); io.disconnect() } }, { rootMargin: '90%' }); io.observe(ref.current!); return () => io.disconnect() }, [])
  return <div ref={ref}>{proche ? <Atelier lang={lang} /> : attente}</div>
}
