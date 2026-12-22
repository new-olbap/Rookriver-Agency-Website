'use client'
import { createElement, useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import s from './Revele.module.css'

/** Deux façons d'arriver. 'pose' : une pièce glisse en ligne droite et s'arrête net. 'tire' : un tiroir coulisse. */
export function Revele({ comme = 'div', mode = 'pose', delai = 0, className = '', style, children }: { comme?: 'div' | 'li' | 'p'; mode?: 'pose' | 'tire'; delai?: number; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.vu = ''; io.disconnect() } }, { threshold: .12, rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return createElement(comme, { ref, className: `${s.r} ${s[mode]} ${className}`, style: { ...style, '--d': `${delai}ms` } as CSSProperties }, children)
}
