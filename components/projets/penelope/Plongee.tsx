'use client'
import { useEffect, useRef, type ReactNode } from 'react'
import { borner, lisser, observerTaille, quandPolices, progression, reveiller, useImage, useReduit } from '@/lib/mouvement'
import { useIci } from '@/lib/contexte'
import { usePrefs } from '@/lib/prefs'
import { carton, percer, TEINTES as T, tisser } from './tissu'
import s from './Plongee.module.css'

const RANGS = [T.client, T.article, T.quantite, T.prix]
/** La caméra descend dans la toile du devis : des mots tissés jusqu'aux brins d'un seul fil. */
export function Plongee({ children }: { children: ReactNode }) {
  const boite = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), c = useRef<HTMLCanvasElement | null>(null), vu = useRef(-1), fixe = useReduit(), palier = usePrefs(p => p.palier), fr = useIci().lang === 'fr'
  const cible = useRef<[number, number]>([150, 96])
  useEffect(() => {
    const monter = () => {
      const t = toile.current; if (!t) return
      const w = t.clientWidth, pas = w < 700 ? 3 : 5, L = Math.ceil(w / pas), H = Math.ceil(t.clientHeight / pas), fam = getComputedStyle(t).getPropertyValue('--penelope-titre').split(',')[0], pol = `600 90px ${fam}`
      const m = Math.round(L * .07), h = Math.round(Math.min(H * .19, L * .098)), y = (k: number) => Math.round(H * .13 + k * h * 1.5)
      cible.current = [Math.round(L * .5), y(2) - 4]
      vu.current = -1; reveiller()
      c.current = carton(L, H, T.lin, g => {
        percer(g, 'Louis Vidal', pol, m, y(0), 0, h, () => T.client)
        percer(g, '1', pol, m, y(1), 0, h, () => T.quantite); percer(g, fr ? 'ballon 200 L' : 'tank 200 L', pol, m + Math.round(h * .9), y(1), 0, h, () => T.article)
        percer(g, fr ? '459,00 €' : '€459.00', pol, L - m - Math.round(h * 4.1), y(2) + 6, h * 4.1, h * .92, () => T.prix)
        for (let j = -3; j < 5; j++) { g.fillStyle = RANGS[(j + 8) % 4]; g.fillRect(0, y(2) - 4 + j, L, 1) }
      }, c.current ?? undefined)
    }
    quandPolices(toile.current!, monter)
    const ro = observerTaille(monter); ro.observe(toile.current!); return () => ro.disconnect()
  }, [fr])
  useImage(boite, () => {
    if (!c.current) return false
    const p = fixe ? .3 : progression(boite.current!, 'collant')
    if (p === vu.current) return false
    vu.current = p
    const t = toile.current!, w = t.clientWidth, pas = w < 700 ? 3 : 5, k = lisser(.02, .72, p), z = Math.exp(k * Math.log(w < 700 ? 30 : 27)) * (1 + .25 * borner((p - .72) / .28)), a = 1 - Math.pow(1 - k, 3), C = c.current
    tisser(t, C, { pas, chaine: '#f4f2ea', trame: T.lin, front: C.height, zoom: z, centre: [C.width / 2 + (cible.current[0] - C.width / 2) * a + p * 1.4, C.height / 2 + (cible.current[1] - C.height / 2) * a + p * .8], t: 1, relief: .8 + .2 * k, lum: [-.45 + p * .5, -.62] }, Math.min(devicePixelRatio, palier === 'cinema' ? 2 : 1.25))
  })
  return <div ref={boite} className={s.plongee}><canvas ref={toile} aria-hidden="true" /><div className={s.etapes}>{children}</div></div>
}
