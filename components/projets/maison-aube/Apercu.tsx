'use client'
import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { borner } from '@/lib/mouvement'
import { polices } from './police'
import { dire } from './temps'
import s from './Apercu.module.css'

const VUES = [6.5, 9, 13, 17.5, 19.75, 21.5]
/** Une journée en six images, que le survol fait tourner. */
export default function Apercu({ lang, actif }: { lang: Lang; actif: boolean }) {
  const [k, setK] = useState(1), main = useRef(false)
  useEffect(() => { if (!actif) return; const id = setInterval(() => { if (!main.current) setK(x => (x + 1) % VUES.length) }, 1500); return () => clearInterval(id) }, [actif])
  return (
    <div className={`${polices} ${s.apercu}`} data-nuit={k > 3 || undefined} onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); main.current = true; setK(Math.floor(borner((e.clientX - r.left) / r.width, 0, .999) * VUES.length)) }} onPointerLeave={() => { main.current = false }}>
      {VUES.map((v, i) => <img key={v} src={`/img/projets/maison-aube/v-${String(v * 60).padStart(4, '0')}.avif`} width={800} height={500} alt="" loading="lazy" style={{ opacity: i <= k ? 1 : 0 }} />)}
      <p className={s.heure}>{dire(VUES[k], lang)}</p>
      <p className={s.nom}>Maison Aube</p>
    </div>
  )
}
