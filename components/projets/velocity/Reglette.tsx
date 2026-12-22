'use client'
import { useEffect, useRef, type KeyboardEvent } from 'react'
import { borner, useImage } from '@/lib/mouvement'
import { piste, VMAX } from './monde'
import s from './velocity.module.css'

export const allure = () => Math.round(piste.v * VMAX)
const SAUTS: Record<string, number> = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10, PageUp: 50, PageDown: -50, Home: -VMAX, End: VMAX }
/** Flèches, page haut, page bas, début, fin. Rend vrai si la touche a servi. */
export function touche(e: { key: string; preventDefault(): void }) {
  if (!(e.key in SAUTS)) return
  e.preventDefault(); piste.cible = borner(piste.cible + SAUTS[e.key] / VMAX)
}

/** La règle : zéro à droite, sous le nez, cinq cents à gauche, sous la queue. Un vrai curseur, doublé de la molette. */
export function Reglette({ nom, className = '' }: { nom: string; className?: string }) {
  const boite = useRef<HTMLDivElement>(null), champ = useRef<HTMLInputElement>(null)
  useImage(boite, () => { const v = String(Math.round(piste.cible * VMAX)), dit = `${v} km/h`, c = champ.current!; if (c.getAttribute('aria-valuetext') !== dit) { c.value = v; c.setAttribute('aria-valuetext', dit) } })
  useEffect(() => {
    const el = boite.current!, tourner = (e: WheelEvent) => { const v = borner(piste.cible - (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * .0007); if (v !== piste.cible) { e.preventDefault(); piste.cible = v } } // en butée, la molette rend la page
    el.addEventListener('wheel', tourner, { passive: false }); return () => el.removeEventListener('wheel', tourner)
  }, [])
  return (
    <div ref={boite} className={`${s.reglette} ${className}`} data-lenis-prevent>
      <span className={s.graduation} aria-hidden="true" /><span className={s.plein} aria-hidden="true" />
      <span className={s.chiffres} aria-hidden="true">{[500, 400, 300, 200, 100, 0].map(n => <span key={n}>{n}</span>)}</span>
      <input ref={champ} type="range" min={0} max={VMAX} step={1} defaultValue={0} aria-label={nom} aria-valuetext="0 km/h" onChange={e => { piste.cible = +e.target.value / VMAX }} onKeyDown={(e: KeyboardEvent) => touche(e)} />
    </div>
  )
}
