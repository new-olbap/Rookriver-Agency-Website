'use client'
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { essais } from '@/content/particuliers'
import { Icone } from '@/components/Icone'
import type { Lang } from '@/lib/i18n'
import { jouer } from '@/lib/son'
import c from './commun.module.css'
import s from './Portfolio.module.css'

const T = essais.portfolio, N = T.photos.length
/** Où tombe chaque tirage quand on les étale : x, y en %, angle. Large, puis téléphone. */
const ETALE = [[15, 29, -7], [40, 25, 4], [65, 33, -3], [25, 74, 5], [55, 76, -5], [84, 73, 7]], ETROIT = [[27, 19, -5], [72, 22, 4], [29, 51, 6], [74, 53, -4], [27, 82, -3], [71, 83, 5]]

/** Une boîte de tirages : on l'ouvre, on étale, on en prend un. */
export default function Portfolio({ lang }: { lang: Lang }) {
  const [etat, setEtat] = useState<'boite' | 'etale' | number>('boite'), depart = useRef(0), glisse = useRef(false)
  const pris = typeof etat === 'number' ? etat : null, aller = (d: number) => { if (pris !== null) { setEtat((pris + d + N) % N); jouer('goutte') } }
  const touche = (e: KeyboardEvent) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (pris !== null && d) { e.preventDefault(); aller(d) } if (e.key === 'Escape' && pris !== null) setEtat('etale') }
  const bas = (e: PointerEvent) => { depart.current = e.clientX; glisse.current = false }
  const haut = (e: PointerEvent) => { const d = e.clientX - depart.current; if (pris !== null && Math.abs(d) > 40) { glisse.current = true; aller(d < 0 ? 1 : -1) } }
  return (
    <div className={`${c.cadre} ${s.cadre}`} data-etat={pris !== null ? 'pris' : etat} onKeyDown={touche} onPointerDown={bas} onPointerUp={haut}>
      <div className={s.table}>
        {T.photos.map((p, i) => {
          const file = pris === null ? 0 : (i - pris + N) % N
          return (
            <button key={p.img} type="button" className={s.tirage} data-pris={i === pris || undefined} tabIndex={etat === 'boite' ? -1 : 0} aria-hidden={etat === 'boite' || undefined} aria-label={T.prendre[lang].replace('{t}', p.t[lang])} aria-pressed={i === pris}
              data-suite={etat === 'etale' && !i ? '' : undefined}
              onClick={e => { if (glisse.current && e.detail) return; jouer('pierre'); setEtat(i === pris ? 'etale' : i) }}
              style={{ '--x': ETALE[i][0], '--y': ETALE[i][1], '--a': ETALE[i][2], '--xm': ETROIT[i][0], '--ym': ETROIT[i][1], '--am': ETROIT[i][2], '--i': i, '--file': file } as React.CSSProperties}>
              <img src={`/img/particuliers/photo-${p.img}.avif`} width={640} height={800} alt="" loading="lazy" draggable={false} />
            </button>
          )
        })}
        <button type="button" className={s.boite} data-suite={etat === 'boite' ? '' : undefined} onClick={() => { jouer('pierre'); setEtat('etale') }} aria-hidden={etat !== 'boite' || undefined} tabIndex={etat === 'boite' ? 0 : -1}>
          <span className={s.etiquette}><b>{T.nom[lang]}</b>{T.sous[lang]}</span><span className={s.ouvre}>{T.boite[lang]}</span>
        </button>
      </div>
      <div className={s.legende} aria-live="polite">{pris !== null && <><h3>{T.photos[pris].t[lang]}</h3><p>{T.photos[pris].l[lang]}</p></>}</div>
      <div className={s.commandes} hidden={etat === 'boite'}>
        {pris !== null && <><button type="button" className={c.bouton} onClick={() => aller(-1)} aria-label={T.avant[lang]}><Icone nom="gauche" /></button><button type="button" className={c.bouton} onClick={() => aller(1)} aria-label={T.apres[lang]}><Icone nom="droite" /></button><button type="button" className={`${c.bouton} ${c.creux}`} onClick={() => setEtat('etale')}>{T.etale[lang]}</button></>}
        {etat === 'etale' && <button type="button" className={`${c.bouton} ${c.creux}`} onClick={() => setEtat('boite')}>{T.ranger[lang]}</button>}
      </div>
    </div>
  )
}
