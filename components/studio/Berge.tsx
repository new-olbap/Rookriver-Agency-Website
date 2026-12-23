'use client'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Icone } from '@/components/Icone'
import { Lien } from '@/components/Lien'
import { studio } from '@/content/studio'
import { berge as T, nom } from '@/content/studio-page'
import { plein } from '@/lib/gl'
import type { Lang } from '@/lib/i18n'
import { borner, lisser, observerTaille, pointeur, suivre, useImage } from '@/lib/mouvement'
import { Onde } from '@/lib/onde'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { FRAG } from './berge.glsl'
import s from './Berge.module.css'

const N = 32, PAS = .85 // une paire de phrases toutes les .85 hauteur d'écran
const etroit = () => innerWidth / innerHeight < .85
type Lettre = { el: HTMLElement; x: number; y: number; w: number; h: number; c: string; q: number }
type Moteur = { m: NonNullable<ReturnType<typeof plein>>; tex: WebGLTexture; rides: Float32Array; k: number; dx: number; dy: number }

const Lettres = ({ lignes, usure }: { lignes: string[]; usure: number }) => lignes.map(l => <span key={l} className={s.ligne} style={{ fontVariationSettings: `'EROS' ${usure}` }}>{l.split(' ').map((m, i, a) => <span key={i}><span className={s.mot}>{[...m].map((c, k) => <i key={k}>{c}</i>)}</span>{i < a.length - 1 && ' '}</span>)}</span>)

/** Pierre d'un côté, eau de l'autre, et une berge qu'on pousse. Les mots qu'elle traverse passent du taillé à l'usé ; la place d'une phrase, donc sa taille, suit la berge. */
export function Berge({ lang }: { lang: Lang }) {
  const cadre = useRef<HTMLElement>(null), colle = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null)
  const { reduit, webgl, pret } = usePrefs()
  const [but, setBut] = useState(.5), [etape, setEtape] = useState(0), [grave, setGrave] = useState(false), [touche, setTouche] = useState(false)
  const k = useRef({ but: .5, b: .5, tient: false, onde: null as Onde | null, vu: '', h: new Array<number>(N).fill(0), L: [] as Lettre[], poli: [0, 0, 0, 0] })
  const moteur = useRef<Moteur>(null)

  useEffect(() => {
    const c = colle.current!, etat = k.current
    etat.onde ??= new Onde(N, .3, .965, .008)
    const m = pret && webgl ? plein(toile.current!, FRAG) : null, mot = document.createElement('canvas')
    const mesurer = () => {
      const st = cadre.current!.style, sortie = st.getPropertyValue('--sortie'); st.setProperty('--sortie', '0') // les lettres se mesurent au repos, même si la page est déjà descendue
      const r = c.getBoundingClientRect()
      etat.L = [...c.querySelectorAll<HTMLElement>('h1 i')].map(el => { const q = el.getBoundingClientRect(); return { el, x: q.left - r.left, y: q.top - r.top, w: q.width, h: q.height, c: el.textContent!, q: -1 } }).filter(l => l.w) // une phrase masquée sur les écrans très bas n'est pas gravée non plus
      st.setProperty('--sortie', sortie); etat.vu = ''
      if (!m || !etat.L.length) return
      const dpr = Math.min(devicePixelRatio, 2), x = mot.getContext('2d')!
      mot.width = r.width * dpr; mot.height = r.height * dpr
      x.scale(dpr, dpr); x.fillStyle = '#000'; x.fillRect(0, 0, r.width, r.height); x.globalCompositeOperation = 'lighter'
      // les deux dessins de la police, aux places exactes des lettres de la page : même chasse, donc même texte
      for (const [police, teinte] of [[getComputedStyle(document.documentElement).getPropertyValue('--police-affiche'), '#f00'], ["'Berge usee'", '#0f0']]) {
        x.fillStyle = teinte
        for (const l of etat.L) { const corps = parseFloat(getComputedStyle(l.el).fontSize); x.font = `${corps}px ${police}`; const f = x.measureText('x'); x.fillText(l.c, l.x, l.y + (l.h - f.fontBoundingBoxAscent - f.fontBoundingBoxDescent) / 2 + f.fontBoundingBoxAscent) }
      }
      const g = m.gl, e = moteur.current
      const tex = m.texture(mot, e?.tex); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR)
      moteur.current ??= { m, tex, rides: new Float32Array(24), k: 0, dx: 0, dy: 0 }
      setGrave(true)
    }
    let vivant = true
    Promise.all([document.fonts.load("40px 'Berge usee'"), document.fonts.ready]).catch(() => {}).then(() => { if (vivant) mesurer() }) // police absente : on mesure avec celle qui la remplace
    const ro = observerTaille(mesurer); ro.observe(c)
    return () => { vivant = false; ro.disconnect(); m?.detruire(); moteur.current = null; setGrave(false) }
  }, [pret, webgl, lang])

  useImage(cadre, (t, dt) => {
    const e = k.current, r = cadre.current!.getBoundingClientRect(), W = innerWidth, H = colle.current!.clientHeight, axe = etroit() ? 1 : 0
    const q = borner(-r.top / (H * PAS), 0, T.paires.length)
    const n = Math.round(q); if (n !== etape) setEtape(n)
    // vers l'eau, la pierre avance d'un trait ; vers la pierre, l'eau gagne lentement
    e.b = reduit ? e.but : Math.abs(e.but - e.b) < 2e-4 ? e.but : suivre(e.b, e.but, e.tient ? 22 : e.but > e.b ? 9 : 3.2, dt)
    e.onde!.pas()
    const amp = reduit ? 0 : 1
    for (let i = 0; i < N; i++) { const u = i / (N - 1); e.h[i] = (e.onde!.h[i] * .9 + Math.sin(u * 7 + (reduit ? 0 : t) * .8) * 9 + Math.sin(u * 17 - (reduit ? 0 : t) * 1.1) * 3.5 * amp) / H }
    cadre.current!.toggleAttribute('data-fin', r.bottom < H * .995)
    const sortie = lisser(.04, .62, q), vu = `${e.b.toFixed(4)} ${q.toFixed(4)}`
    if (vu !== e.vu) {
      const st = cadre.current!.style
      st.setProperty('--b', e.b.toFixed(4)); st.setProperty('--sortie', sortie.toFixed(4))
      if (!moteur.current) for (const l of e.L) { const u = Math.round(lisser(-.05, .05, (axe ? (l.y + l.h / 2) / H : (l.x + l.w / 2) / W) - e.b) * 25) * 4; if (u !== l.q) { l.q = u; l.el.style.fontVariationSettings = `'EROS' ${u}` } }
    }
    const g = moteur.current
    if (!g || (reduit && vu === e.vu)) { e.vu = vu; return !reduit }
    e.vu = vu
    const px = pointeur.x / H, py = (pointeur.y - Math.max(0, r.top)) / H
    if (pointeur.actif && !reduit && (axe ? py : pointeur.x / W) > e.b && py > 0 && py < 1 && Math.hypot(px - g.dx, py - g.dy) > .1) { g.rides.set([px, py, t, Math.min(.8, Math.hypot(px - g.dx, py - g.dy) * 3)], g.k * 4); g.k = (g.k + 1) % 6; g.dx = px; g.dy = py }
    const P = colle.current!.querySelectorAll<HTMLElement>(`.${s.chapo}, .${s.pierre} p`)[n], O = n ? P.offsetParent as HTMLElement : null
    ;[P.offsetLeft + (O?.offsetLeft ?? 0), P.offsetTop + (O?.offsetTop ?? 0), P.offsetWidth, P.offsetHeight].forEach((v, i) => { e.poli[i] = reduit || !e.poli[2] ? v / H : suivre(e.poli[i], v / H, 7, dt) })
    const taille = g.m.tailler(Math.min(devicePixelRatio, usePrefs.getState().palier === 'performance' ? .8 : 1.35))
    g.m.dessiner({ mot: g.tex, taille, t: reduit ? 12 : t % 1000, b: e.b, axe, h: e.h, pages: -r.top / H * .5, encre: 1 - lisser(.5, 1, sortie), ds: [-sortie * 1.1, 0], de: [0, -sortie * .9], main_: reduit ? [0, 0] : [pointeur.nx, pointeur.ny], rides: g.rides.map((v, i) => i % 4 === 2 ? t - v : v), poli: e.poli })
  })

  const placer = (b: number, le = .5) => {
    const n = borner(b, .06, .94), e = k.current
    if (Math.abs(n - e.but) > .004) e.onde?.toucher(le, (n - e.but) * (e.tient ? 260 : 60), .12)
    if (Math.floor(n * 9) !== Math.floor(e.but * 9)) jouer(n > e.but ? 'pierre' : 'goutte', n * 2 - 1)
    e.but = n; setBut(n); setTouche(true)
  }
  const prendre = (e: PointerEvent<HTMLElement>) => { e.currentTarget.setPointerCapture(e.pointerId); k.current.tient = true }
  const tirer = (e: PointerEvent) => { if (k.current.tient) etroit() ? placer(e.clientY / innerHeight, e.clientX / innerWidth) : placer(e.clientX / innerWidth, e.clientY / innerHeight) }
  const lacher = () => { k.current.tient = false }
  const clavier = (e: KeyboardEvent) => {
    const bas = etroit() ? .05 : -.05 // debout, la berge descend quand sa valeur monte
    const v = ({ ArrowRight: but + .05, ArrowUp: but - bas, ArrowLeft: but - .05, ArrowDown: but + bas, PageUp: but + .2, PageDown: but - .2, Home: .06, End: .94 } as Record<string, number>)[e.key]
    if (v !== undefined) { e.preventDefault(); placer(v) }
  }
  const zone = but > .72 ? 0 : but < .28 ? 2 : 1, prise = { onPointerDown: prendre, onPointerMove: tirer, onPointerUp: lacher, onPointerCancel: lacher, 'data-curseur': T.curseur[lang] }
  return (
    <section ref={cadre} className={s.berge} data-theme="chaux" data-etape={etape} data-grave={grave || undefined}>
      <div ref={colle} className={s.colle}>
        <canvas ref={toile} className={s.toile} aria-hidden="true" />
        <div className={s.heros}>
          <h1 className={s.titre}>
            <span className="vh">{[...nom.rook[lang], ...nom.river[lang], ...nom.ensemble[lang]].join(' ')}</span>
            <span aria-hidden="true" className={s.rook}><Lettres lignes={nom.rook[lang]} usure={0} /></span>
            <span aria-hidden="true" className={s.river}><Lettres lignes={nom.river[lang]} usure={100} /></span>
            <span aria-hidden="true" className={s.ensemble}><Lettres lignes={nom.ensemble[lang]} usure={0} /></span>
          </h1>
          <div className={s.chapo}><p className={s.long}>{nom.chapo[lang]}</p><p className={s.court}>{nom.court[lang]}</p>{!studio.legal.raisonSociale && <p className={s.manque}>{nom.manque[lang]}</p>}<Lien vers="tarifs">{nom.prix[lang]}</Lien></div>
        </div>
        {T.paires.map((p, i) => (
          <div key={i} className={s.paire} data-actif={etape === i + 1 || undefined}>
            <div className={s.pierre}><h2>{p.rook.t[lang]}</h2><p>{p.rook.p[lang]}</p></div>
            <div className={s.eau}><h2>{p.river.t[lang]}</h2><p>{p.river.p[lang]}</p></div>
          </div>
        ))}
        <span className={s.prise} aria-hidden="true" {...prise} />
        <div className={s.poignee} role="slider" tabIndex={0} aria-label={T.poignee[lang]} aria-valuemin={6} aria-valuemax={94} aria-valuenow={Math.round(but * 100)} aria-valuetext={T.etats[zone].dit[lang]} onKeyDown={clavier} {...prise}>
          <Icone nom="gauche" /><Icone nom="droite" />{!touche && <span className={s.geste} aria-hidden="true">{T.geste[lang]}</span>}
        </div>
        <div className={s.barre}>
          <p>{T.etats[zone].dit[lang]}</p>
          <div role="group" aria-label={T.reglages[lang]}>{T.etats.map((e, i) => <button key={i} aria-pressed={zone === i} onClick={() => placer(e.b)}>{e.nom[lang]}</button>)}</div>
        </div>
      </div>
    </section>
  )
}
