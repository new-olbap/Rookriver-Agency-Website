'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Bouton } from '@/components/Bouton'
import { Revele } from '@/components/Revele'
import { constructeur as C, metiers, propriete as T } from '@/content/sites'
import { directions } from '@/content/tarifs'
import { observerTaille } from '@/lib/mouvement'
import type { Lang } from '@/lib/i18n'
import { usePrefs } from '@/lib/prefs'
import { choixVide, versAdresse } from '@/lib/prix'
import { useEssai } from './essai'
import { Site } from './Site'
import s from './Pierres.module.css'

/** Quatre pierres, et dessus le site que le visiteur vient d'essayer. */
export function Pierres({ lang }: { lang: Lang }) {
  const { nom, metier, a, couleur, lettres, espace, anim } = useEssai(), reduit = usePrefs(p => p.reduit), ref = useRef<HTMLDivElement>(null), [z, setZ] = useState(0)
  useEffect(() => { const ro = observerTaille(([e]) => setZ(e.contentRect.width / 1120)); ro.observe(ref.current!); return () => ro.disconnect() }, [])
  return (
    <div className={s.pile}>
      <div className={s.dessus}>
        <div className={s.mots}>
          <p className={s.essai}>{T.essai[lang]}</p>
          <p>{nom.trim() || metiers[metier].exemple[lang]}, {directions[a].nom[lang].toLowerCase()}.</p>
          <div className={s.actions}><Bouton vers="configurateur" suite={`?${versAdresse({ ...choixVide, projets: ['site'], direction: a })}`}>{C.partir[lang]}</Bouton><a href="#essai">{T.reprendre[lang]}</a></div>
        </div>
        <div ref={ref} className={s.site}>{z > 0 && <div style={{ scale: z }}><Site style={a} metier={metier} nom={nom} lang={lang} couleur={couleur} lettres={lettres} espace={espace} anim={reduit ? 0 : anim} cache /></div>}</div>
      </div>
      <ul>{T.pierres.map((p, i) => <Revele comme="li" mode="pose" key={i} delai={i * 90} className={s.pierre} style={{ '--i': i, '--sens': -1 } as CSSProperties}><h3>{p.nom[lang]}</h3><p>{p.note[lang]}</p></Revele>)}</ul>
    </div>
  )
}
