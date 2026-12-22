'use client'
import { useRef, type PointerEvent } from 'react'
import type { Lang } from '@/lib/i18n'
import { borner, suivre, useImage, useReduit } from '@/lib/mouvement'
import { Volant } from './volant'
import s from './apercu.module.css'

const N = 28

/** La même journée deux fois : l'eau monte jusqu'au doigt et change les papiers en tuyaux. */
export default function Apercu({ actif }: { lang: Lang; actif: boolean }) {
  const boite = useRef<HTMLDivElement>(null), e = useRef({ n: .5, but: -1, t: 0, v: 0 }), reduit = useReduit()
  const peindre = (t: number) => {
    const k = e.current, b = boite.current!, amp = .9 + Math.min(5, Math.abs(k.v) * 9), P = Array.from({ length: N + 1 }, (_, i) => [i / N * 100, (1 - k.n) * 100 + Math.sin(i * .62 + t * 2.6) * amp + Math.sin(i * 1.3 - t * 3.7) * amp * .4])
    ;(b.children[1] as HTMLElement).style.clipPath = `polygon(${P.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(2)}%`).join()},100% 100%,0 100%)`
    b.querySelector('[data-crete]')!.setAttribute('d', 'M' + P.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(2)}`).join('L'))
    b.style.setProperty('--a', `${(k.n * 620).toFixed(1)}deg`)
  }
  useImage(boite, (_, dt) => {
    const k = e.current, avant = k.n; if (!reduit) k.t += dt
    k.n = suivre(k.n, k.but >= 0 ? k.but : .5 + .44 * Math.sin(k.t * .75), k.but >= 0 ? 7 : 2.4, dt); k.v = suivre(k.v, (k.n - avant) / Math.max(dt, .001), 5, dt)
    peindre(k.t)
  }, actif && !reduit)
  const suit = (v: PointerEvent) => { const r = boite.current!.getBoundingClientRect(), k = e.current; k.but = borner(1 - (v.clientY - r.top) / r.height, .03, .97); if (!actif || reduit) { k.n = k.but; peindre(k.t) } }
  return (
    <div ref={boite} className={s.apercu} onPointerMove={suit} onPointerDown={suit} onPointerLeave={() => { e.current.but = -1 }} aria-hidden="true">
      {['avant', 'apres'].map(m => <img key={m} src={`/img/projets/flow/${m}.webp`} width={1400} height={1000} alt="" loading="lazy" draggable={false} />)}
      <svg className={s.eau} viewBox="0 0 100 100" preserveAspectRatio="none"><path data-crete="" d="M0 50H100" vectorEffect="non-scaling-stroke" /></svg>
      <div className={s.volant}><Volant /></div>
    </div>
  )
}
