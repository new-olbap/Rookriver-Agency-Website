'use client'
import { useRef, useState, type CSSProperties } from 'react'
import type { Lang } from '@/lib/i18n'
import { useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { avancer, piste } from './monde'
import { depart, type Config } from './options'
import { Piste } from './Piste'
import { anybody } from './police'
import { Bord, Capot, Fiche, Poche } from './Produit'
import { Nuit, Raisons } from './Raisons'
import s from './velocity.module.css'

/** Une vitesse, une heure, et toute la page en découle. */
export default function Etude({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null), dernier = useRef(-1), [config, setConfig] = useState<Config>(depart), fige = usePrefs(p => p.reduit)
  useImage(ref, (_, dt) => {
    avancer(dt, fige)
    ref.current!.style.setProperty('--s', (piste.s % 1e5).toFixed(2))
    if (Math.abs(piste.v - dernier.current) > .0004) { dernier.current = piste.v; ref.current!.style.setProperty('--v', piste.v.toFixed(4)) }
  })
  return (
    <div ref={ref} className={`${s.velocity} ${anybody.variable}`} style={{ '--a': config.laque.a, '--b': config.laque.b, '--sur': config.laque.sur, '--marque': config.laque.marque } as CSSProperties}>
      <Piste lang={lang} config={config} choisir={c => setConfig(k => ({ ...k, ...c }))} />
      <Raisons lang={lang} encreClaire={config.laque.sur > '#8'} />
      <Nuit lang={lang} />
      <Bord lang={lang} />
      <Fiche lang={lang} config={config} />
      <Poche lang={lang} config={config} />
      <Capot lang={lang} />
    </div>
  )
}
