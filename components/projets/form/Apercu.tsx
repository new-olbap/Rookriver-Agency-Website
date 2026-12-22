'use client'
import { useRef, type PointerEvent } from 'react'
import type { Lang } from '@/lib/i18n'
import { suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import s from './Apercu.module.css'

const D = '/img/projets/form/apercu-'

/** La même vue de dessus, deux fois : au trait, puis en plâtre. La lame passe de l'une à l'autre. */
export default function Apercu({ actif }: { lang: Lang; actif: boolean }) {
  const boite = useRef<HTMLDivElement>(null), e = useRef({ x: .56, main: -1, t: 0 }), fixe = usePrefs(p => p.reduit)
  useImage(boite, (_, dt) => {
    const q = e.current; if (!fixe) q.t += dt
    q.x = suivre(q.x, q.main >= 0 ? q.main : .5 + .34 * Math.sin(q.t * .7 + .2), q.main >= 0 ? 12 : 3, dt)
    boite.current!.style.setProperty('--x', q.x.toFixed(4))
  }, actif)
  const suit = (v: PointerEvent) => { const r = boite.current!.getBoundingClientRect(); e.current.main = Math.min(.97, Math.max(.03, (v.clientX - r.left) / r.width)); if (!actif) boite.current!.style.setProperty('--x', String(e.current.x = e.current.main)) }
  return (
    <div ref={boite} className={s.apercu} onPointerMove={suit} onPointerDown={suit} onPointerLeave={() => { e.current.main = -1 }} aria-hidden="true">
      {['platre', 'trait'].map(n => (
        <div key={n} className={s[n]}>
          <img className={s.large} src={`${D}${n}.webp`} alt="" width={1600} height={1000} loading="lazy" draggable={false} />
          <img className={s.haut} src={`${D}${n}-haut.webp`} alt="" width={780} height={1040} loading="lazy" draggable={false} />
        </div>
      ))}
      <i className={s.lame} />
    </div>
  )
}
