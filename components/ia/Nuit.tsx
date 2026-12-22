'use client'
import { useEffect, useRef, type CSSProperties } from 'react'
import { LigneEau } from '@/components/Eau'
import { nuit as T } from '@/content/ia'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, melanger, observerTaille, useProgression } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { heure } from './calcul'
import s from './Nuit.module.css'

/** Façades : largeur 100, hauteur variable ; `f` place les fenêtres, `a` est celle qui s'allume. */
const FACADES: { h: number; toit: string; f: [number, number][]; a: number }[] = [
  { h: 96, toit: 'M0 26L50 0L100 26', f: [[16, 38], [42, 38], [68, 38]], a: 1 },
  { h: 118, toit: 'M8 22L20 0H80L92 22', f: [[18, 34], [66, 34], [18, 64], [66, 64]], a: 3 },
  { h: 132, toit: 'M0 14V0H22V14H39V0H61V14H78V0H100V14', f: [[14, 28], [43, 28], [72, 28], [14, 58], [43, 58], [72, 58]], a: 4 },
  { h: 92, toit: 'M0 20L100 4V20', f: [[14, 34], [56, 34]], a: 0 },
  { h: 122, toit: 'M0 30L25 8L50 30L75 8L100 30', f: [[17, 42], [67, 42], [17, 70], [67, 70]], a: 2 },
  { h: 104, toit: 'M0 10H100', f: [[12, 24], [42, 24], [72, 24]], a: 2 },
]

/** Une rue la nuit. En défilant on la longe : trois profondeurs, une horloge, et une fenêtre qui s'allume à chaque message. */
export function Nuit({ lang }: { lang: Lang }) {
  const cadre = useRef<HTMLElement>(null), rue = useRef<HTMLDivElement>(null), loin = useRef<HTMLDivElement>(null), quai = useRef<HTMLDivElement>(null), horloge = useRef<HTMLParagraphElement>(null)
  const { reduit } = usePrefs(), mesure = useRef({ course: 1, centres: [] as number[] })
  useEffect(() => {
    const mesurer = () => {
      const course = rue.current!.scrollWidth - innerWidth
      mesure.current = { course, centres: [...rue.current!.querySelectorAll<HTMLElement>('[data-maison]')].map(e => borner((e.offsetLeft + e.offsetWidth / 2 - innerWidth / 2) / course)) }
    }
    mesurer(); const ro = observerTaille(mesurer); ro.observe(rue.current!)
    return () => ro.disconnect()
  }, [])
  useProgression(cadre, p => {
    if (reduit) return
    const { course, centres } = mesure.current, c = cadre.current!, H = [18.6, ...T.maisons.map(m => m.h), 31.5], P = [0, ...centres, 1], i = borner(P.findIndex(x => x >= p), 1, P.length - 1)
    rue.current!.style.transform = `translate3d(${-p * course}px,0,0)`
    loin.current!.style.transform = `translate3d(${-p * course * .38}px,0,0)`
    quai.current!.style.transform = `translate3d(${-p * course * 1.5}px,0,0)`
    horloge.current!.textContent = heure(melanger(H[i - 1], H[i], borner((p - P[i - 1]) / (P[i] - P[i - 1]))), lang)
    c.style.setProperty('--soir', (1 - lisser(0, .22, p)).toFixed(3)); c.style.setProperty('--aube', lisser(.84, .98, p).toFixed(3))
    c.querySelectorAll<HTMLElement>('[data-maison]').forEach((e, k) => e.toggleAttribute('data-la', p > centres[k] - .075))
  }, 'collant')

  return (
    <section ref={cadre} className={s.nuit} data-theme="nuit" data-plat={reduit || undefined}>
      <div className={s.colle}>
        <div className={s.ciel} data-heure="soir" aria-hidden="true" /><div className={`${s.ciel} ${s.aube}`} data-heure="aube" aria-hidden="true" />
        <p ref={horloge} className={s.horloge} aria-hidden="true">{heure(18.6, lang)}</p>
        <div ref={loin} className={s.loin} aria-hidden="true"><svg viewBox="0 0 1600 200" preserveAspectRatio="none"><path d={PROFIL} /></svg></div>
        <div ref={rue} className={s.rue}>
          <header className={s.debut}><h2>{T.titre[lang].split('\n').map(l => <span key={l}>{l} </span>)}</h2><p className="chapo">{T.chapo[lang]}</p></header>
          <ol className={s.maisons}>
            {T.maisons.map((m, k) => {
              const f = FACADES[k]
              return (
                <li key={k} data-maison="" className={s.maison} style={{ '--h': f.h } as CSSProperties}>
                  <div className={s.message}>
                    <p><time>{heure(m.h, lang)}</time></p>
                    <p className={s.dit}>{m.dit[lang]}</p>
                    <p className={s.fait}><strong>{m.fait[lang]}.</strong> {m.detail[lang]}</p>
                  </div>
                  <div className={s.facade}>
                    <svg viewBox={`0 0 100 ${f.h}`} aria-hidden="true"><path className={s.mur} d={`${f.toit}V${f.h}H0Z`} />{f.f.map(([x, y], n) => <path key={n} className={n === f.a ? s.allumee : s.fenetre} d={`M${x} ${y}h16v20h-16z`} />)}<path className={s.fenetre} d={`M${k % 2 ? 60 : 24} ${f.h}v-20h16v20z`} /></svg>
                    <p>{m.lieu[lang]}</p>
                  </div>
                </li>
              )
            })}
          </ol>
          <div className={s.matin} data-theme="chaux"><h3>{T.matin[lang].split('\n').map(l => <span key={l}>{l} </span>)}</h3><p className="chapo">{T.bilan[lang]}</p><p className={s.exemple}>{T.exemple[lang]}</p></div>
        </div>
        <div className={s.riviere} aria-hidden="true"><LigneEau calme /></div>
        <div ref={quai} className={s.quai} aria-hidden="true" />
      </div>
    </section>
  )
}
const PROFIL = 'M0 200V120H60V90L100 60L140 90V140H190V70H250V110H300V50L330 30L360 50V130H430V96H520V64H545V40H560V64H600V124H660V84L720 50L780 84V136H850V60H930V104H990V76L1020 52L1050 76V128H1130V88H1210V44H1230V20H1245V44H1280V112H1350V78L1400 46L1450 78V120H1520V92H1600V200Z'
