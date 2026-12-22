'use client'
import { createElement, useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import s from './Revele.module.css'

/** Façons d'arriver. 'pose' : une pièce glisse en ligne droite et s'arrête net. 'monte' : l'eau monte et découvre. 'bascule' : une dalle se relève. 'tire' : un tiroir coulisse. 'trace' : un trait se tend. */
export type Arrivee = 'pose' | 'monte' | 'bascule' | 'tire' | 'trace'

export function Revele({ comme = 'div', mode = 'pose', delai = 0, className = '', style, children, ...p }: { comme?: 'div' | 'li' | 'figure' | 'p' | 'section' | 'article' | 'ul' | 'span'; mode?: Arrivee; delai?: number; className?: string; style?: CSSProperties; children?: ReactNode; id?: string }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.vu = ''; io.disconnect() } }, { threshold: .12, rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return createElement(comme, { ref, className: `${s.r} ${s[mode]} ${className}`, style: { ...style, '--d': `${delai}ms` } as CSSProperties, ...p }, children)
}
