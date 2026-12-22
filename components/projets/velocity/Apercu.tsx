'use client'
import { useRef, type PointerEvent } from 'react'
import { ui } from '@/content/interface'
import type { Lang } from '@/lib/i18n'
import { borner, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { anybody, CAPITALE, largeurNom } from './police'
import { Profil } from './Profil'
import s from './apercu.module.css'

/** Vignette : la même loi que la page. On passe de droite à gauche, la peinture suit, le nom s'aplatit, le sol file. */
export default function Apercu({ lang, actif }: { lang: Lang; actif: boolean }) {
  const ref = useRef<HTMLDivElement>(null), but = useRef(.36), e = useRef({ v: .36, s: 0, w: 0, h: 0 }), nb = useRef<HTMLSpanElement>(null), fige = usePrefs(p => p.reduit)
  const poser = (dt: number) => {
    const el = ref.current!, k = e.current, st = el.style
    k.v = fige ? but.current : suivre(k.v, but.current, 3.4, dt); if (!fige) k.s += k.v * 40 * dt
    const wdth = 50 + 100 * k.v, W = el.clientWidth, H = el.clientHeight, corps = W * .92 / largeurNom(wdth), etire = Math.min(H * (.40 - .16 * k.v), corps * CAPITALE * 2.4) / (corps * CAPITALE)
    st.setProperty('--v', k.v.toFixed(4)); st.setProperty('--s', k.s.toFixed(2)); st.setProperty('--wdth', wdth.toFixed(1)); st.setProperty('--corps', corps.toFixed(1) + 'px'); st.setProperty('--etire', etire.toFixed(3))
    nb.current!.textContent = String(Math.round(k.v * 500))
  }
  // au repos la vignette garde sa pose ; elle ne calcule que survolée ou choisie
  useImage(ref, (t, dt) => { const el = ref.current!, k = e.current; if (actif || k.w !== el.clientWidth || k.h !== el.clientHeight) { if (actif && !el.matches(':hover') && !fige) but.current = .5 + Math.sin(t * .5) * .28; k.w = el.clientWidth; k.h = el.clientHeight; poser(dt) } })
  const suivreDoigt = (p: PointerEvent) => { const r = ref.current!.getBoundingClientRect(); but.current = borner(1 - (p.clientX - r.left - r.width * .06) / (r.width * .88)); if (!actif) poser(.05) }
  return (
    <div ref={ref} className={`${s.vue} ${anybody.variable}`} onPointerMove={suivreDoigt} aria-hidden="true">
      <p className={s.nom}>VELOCITY</p><i className={s.monts} />
      <p className={`${s.nom} ${s.reflet}`}>VELOCITY</p>
      <i className={s.sel} />
      <Profil className={s.voiture} />
      <p className={s.compte}><span ref={nb}>180</span><small>km/h</small></p>
      <p className={s.marque}>{ui.marqueConcept[lang]}</p>
    </div>
  )
}
