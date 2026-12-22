'use client'
import { use, useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { animer, borner, observerTaille, quandPolices } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { defilerVers } from '@/components/Vie'
import { couler, relever } from './couler'
import { tracer } from './encre'
import { avecParent, Ici, Lou, ORDRE, phrases, RECRUTEUR } from './lou'
import { textes } from './textes'
import s from './Phrase.module.css'

const MOTS_PAR_SECONDE = 4
/** Rebond du point quand on le lâche. */
const RESSORT = 'linear(0, .2 6%, .72 14%, 1.04 21%, 1.13 27%, 1.1 34%, 1 45%, .97 54%, .99 66%, 1.004 78%, 1)'

/** Mots de la phrase nue et de chaque parenthèse, comptés dans le texte affiché. */
function compter(p: HTMLElement) {
  const c = p.cloneNode(true) as HTMLElement, n = (e: Element) => (e.textContent!.replace(/[()[\]]/g, ' ').match(/[^\s ]*[\p{L}\p{N}][^\s ]*/gu) ?? []).length, r: Record<string, number> = {}
  c.querySelectorAll('[aria-hidden]').forEach(e => e.remove())
  for (const f of [...c.querySelectorAll<HTMLElement>('[data-frag]')].reverse()) { r[f.dataset.frag!] = n(f); f.remove() }
  return { base: n(c), r }
}

/** La phrase de Lou. Une parenthèse s'ouvre d'un clic, une idée mène à une autre, et le point final se tire pour allonger le texte. */
export function Phrase({ demo = false, defile }: { /** passe d'elle-même en vue recruteur à la première visite */ demo?: boolean; /** défile dans son propre cadre */ defile?: boolean }) {
  const { lang, ouverts, vue, changer, inscrire } = use(Lou), t = textes[lang].phrase, uid = useId()
  const fixe = usePrefs(p => p.reduit)
  const boite = useRef<HTMLDivElement>(null), p = useRef<HTMLParagraphElement>(null), encre = useRef<SVGGElement>(null), echelle = useRef<SVGGElement>(null), fil = useRef<SVGPathElement>(null), point = useRef<HTMLSpanElement>(null)
  const tire = useRef(false), touche = useRef(false), hauteur = useRef<Animation>(undefined)
  const [dit, setDit] = useState('')
  const [compte, setCompte] = useState<ReturnType<typeof compter> | null>(null)
  const nb = compte ? compte.base + ouverts.reduce((n, id) => n + (compte.r[id] ?? 0), 0) : 0
  const duree = t.duree(Math.round(nb / MOTS_PAR_SECONDE))

  const traits = useCallback(() => {
    const e = p.current; if (!e || 'coule' in e.dataset) return
    const cs = getComputedStyle(boite.current!), marge = parseFloat(cs.getPropertyValue('--marge-g')), large = marge > 60
    tracer(e, encre.current!, { recruteur: vue === 'recruteur' && large, marge })
    if (!large) return
    // l'échelle de la carte : combien de temps de lecture par ligne
    const pas = parseFloat(getComputedStyle(e).lineHeight), n = (e.innerText.match(/\S+/g) ?? []).length, parSeconde = MOTS_PAR_SECONDE / (n / (e.offsetHeight / pas)) * pas
    const bas = boite.current!.clientHeight, x = e.clientWidth + 26
    let h = `<path d="M${x} 0V${bas}"/>`
    for (let sec = 0; sec * parSeconde < bas - 10; sec += 5) { const y = (sec * parSeconde).toFixed(1); h += `<path d="M${x} ${y}h${sec % 30 ? 8 : 20}"/>` + (sec && sec % 30 === 0 ? `<text x="${x + 28}" y="${+y + 5}">${t.duree(sec, true)}</text>` : '') }
    echelle.current!.innerHTML = h
  }, [vue, t])
  const encrer = useRef(traits); useEffect(() => { encrer.current = traits }) // la fin d'une course doit voir la vue d'arrivée, pas celle du départ

  useEffect(() => { setCompte(compter(p.current!)) }, [lang])
  // une annonce une fois la phrase posée, pas une par parenthèse
  useEffect(() => { const id = setTimeout(() => setDit(touche.current ? t.valeur(nb, duree) : ''), 800); return () => clearTimeout(id) }, [nb, duree, t])
  // fermée mais trouvable : la recherche du navigateur (Ctrl+F) ouvre la parenthèse toute seule
  useEffect(() => {
    for (const f of p.current!.querySelectorAll<HTMLElement>('[data-frag]')) if ('ferme' in f.dataset) f.setAttribute('hidden', 'until-found'); else f.removeAttribute('hidden')
    const e = p.current!, trouve = (ev: Event) => changer([...new Set([...ouverts, ...avecParent((ev.target as HTMLElement).dataset.frag!)])])
    e.addEventListener('beforematch', trouve)
    return () => e.removeEventListener('beforematch', trouve)
  }, [ouverts, changer])
  useEffect(() => {
    const ro = observerTaille(traits); ro.observe(p.current!)
    quandPolices(p.current!, traits); traits()
    return () => ro.disconnect()
  }, [traits])
  useEffect(() => inscrire(() => {
    const e = p.current!, r = boite.current!.getBoundingClientRect(), d = point.current!, bille = d.firstElementChild!
    if (fixe || r.bottom < 0 || r.top > innerHeight) return () => requestAnimationFrame(() => encrer.current())
    const avant = relever(e), a = bille.getBoundingClientRect(), h = boite.current!.offsetHeight
    return () => {
      couler(e, avant, () => encrer.current())
      hauteur.current?.cancel()
      const b = d.getBoundingClientRect(), h2 = boite.current!.offsetHeight
      if (!tire.current) bille.animate({ translate: [`${a.left - b.left}px ${a.top - b.top}px`, '0 0'] }, { duration: 1000, easing: RESSORT })
      if (Math.abs(h2 - h) > 2) hauteur.current = boite.current!.animate({ height: [h + 'px', h2 + 'px'] }, { duration: 780, easing: 'cubic-bezier(.215, .61, .355, 1)' })
    }
  }), [inscrire, fixe])
  useEffect(() => {
    if (!demo) return
    let id = 0
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); id = window.setTimeout(() => { if (!touche.current) changer(RECRUTEUR, 'recruteur') }, 1100) } }, { rootMargin: '0px 0px -45% 0px' })
    io.observe(boite.current!)
    return () => { io.disconnect(); clearTimeout(id) }
  }, [demo, changer])

  // la phrase s'ouvre parenthèse par parenthèse : au clavier, l'écran suit le point jusqu'au bout
  useEffect(() => { if (!tire.current && document.activeElement === point.current) point.current!.scrollIntoView({ block: 'nearest' }) }, [ouverts])
  const ordre = useMemo(() => [...ORDRE.filter(x => ouverts.includes(x)), ...ORDRE.filter(x => !ouverts.includes(x))], [ouverts])
  const clavier = (e: KeyboardEvent) => {
    const cran = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 4, PageDown: -4, Home: -99, End: 99 } as Record<string, number>)[e.key]
    if (!cran) return
    e.preventDefault(); touche.current = true
    changer(ordre.slice(0, borner(ouverts.length + cran, 0, ORDRE.length)))
  }
  /** La phrase est une ligne élastique : tirer d'une ligne vers le bas l'allonge d'une largeur de page. */
  const tirer = (e: PointerEvent<HTMLElement>) => {
    if (e.button) return
    const el = point.current!, bille = el.firstElementChild as HTMLElement, P0 = p.current!, cadre = defile ? boite.current!.closest<HTMLElement>('[data-defile]') : null
    el.setPointerCapture(e.pointerId); touche.current = true; tire.current = true; el.dataset.tire = ''
    const pas = parseFloat(getComputedStyle(P0).lineHeight), W = P0.clientWidth, car = W / (P0.innerText.length / (P0.offsetHeight / pas)), o = ordre, n0 = ouverts.length
    const long = [0]; o.forEach((id, i) => long.push(long[i] + (compte?.r[id] ?? 10) * 5.9 * car))
    const lieu = (x: number, y: number) => { const r = P0.getBoundingClientRect(); return (y - r.top) / pas * W + x - r.left }
    let x = e.clientX, y = e.clientY, k = n0
    const depart = lieu(x, y)
    const bouger = (m: globalThis.PointerEvent) => { x = m.clientX; y = m.clientY }
    const stop = animer(() => {
      const bord = cadre?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight }, v = y > bord.bottom - 90 ? 9 : y < bord.top + 90 ? -9 : 0
      if (v) (cadre ?? window).scrollBy(0, v)
      const but = long[n0] + lieu(x, y) - depart
      let m = 0; long.forEach((l, i) => { if (Math.abs(l - but) < Math.abs(long[m] - but)) m = i })
      if (m !== k) { k = m; changer(o.slice(0, k)); jouer('goutte') }
      const r = el.getBoundingClientRect(), b = P0.getBoundingClientRect(), dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2, cx = r.left + r.width / 2 - b.left, cy = r.top + r.height / 2 - b.top
      bille.style.translate = `${dx}px ${dy}px`
      fil.current!.setAttribute('d', `M${cx} ${cy}Q${cx + dx * .5} ${cy + dy * .5 + Math.max(0, 40 - Math.hypot(dx, dy) * .15)} ${cx + dx} ${cy + dy}`)
    })
    const fin = () => {
      stop(); tire.current = false; delete el.dataset.tire; fil.current!.setAttribute('d', '')
      const d = bille.style.translate; bille.style.translate = ''
      if (!fixe && d) bille.animate({ translate: [d, '0 0'] }, { duration: 900, easing: RESSORT })
      removeEventListener('pointermove', bouger); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin)
    }
    addEventListener('pointermove', bouger); addEventListener('pointerup', fin); addEventListener('pointercancel', fin)
  }

  /** Allume un lien, son trait et l'autre idée. */
  const viser = (e: { target: EventTarget; type: string }) => {
    const id = /over|focus/.test(e.type) ? (e.target as Element).closest<HTMLElement>('[data-lien]')?.dataset.lien?.replace(/\.[ab]$/, '') : undefined
    boite.current!.toggleAttribute('data-vise', !!id)
    boite.current!.querySelectorAll('[data-lien]').forEach(x => x.toggleAttribute('data-vif', !!id && x.getAttribute('data-lien')!.replace(/\.[ab]$/, '') === id))
  }
  const suivre = (e: MouseEvent, id: string) => {
    e.preventDefault(); touche.current = true
    const but = document.getElementById(uid + id)!, chemin: string[] = []
    for (let f = but.closest<HTMLElement>('[data-frag]'); f; f = f.parentElement!.closest<HTMLElement>('[data-frag]')) chemin.push(f.dataset.frag!)
    if (chemin.some(x => !ouverts.includes(x))) changer([...new Set([...ouverts, ...chemin])])
    const r = but.getBoundingClientRect()
    if (!defile && (r.top < 90 || r.bottom > innerHeight - 120)) defilerVers(scrollY + r.top - innerHeight * .4)
    but.focus({ preventScroll: !defile })
  }
  const vues = [['recruteur', RECRUTEUR], ['temps', ORDRE], ['libre', []]] as const

  return (
    <div className={s.cadre}><div ref={boite} className={s.feuille} data-vue={vue} onClickCapture={() => { touche.current = true }} onPointerOver={viser} onPointerOut={viser} onFocus={viser} onBlur={viser}>
      <div className={s.corps}>
        <svg className={s.svg} aria-hidden="true"><g ref={encre} className={s.encre} /><g ref={echelle} className={s.echelle} /><path ref={fil} className={s.fil} /></svg>
        <p ref={p} data-phrase="" className={s.phrase}>
          <Ici value={{ uid, suivre }}>{phrases[lang]}</Ici>{'\u2060'}
          <span ref={point} className={s.point} data-point="" role="slider" tabIndex={0} aria-label={t.point} aria-valuemin={0} aria-valuemax={ORDRE.length} aria-valuenow={ouverts.length} aria-valuetext={t.valeur(nb, duree)} onKeyDown={clavier} onPointerDown={tirer} data-curseur={t.tirer}><i data-temps={duree} /></span>
        </p>
      </div>
      <div className={s.barre}>
        <p className={s.mesure}>{t.valeur(nb, duree)}</p>
        <p className="vh" role="status">{dit}</p>
        <div className={s.vues} role="group" aria-label={t.vues}>
          {vues.map(([v, o]) => <button key={v} type="button" aria-pressed={v === 'recruteur' ? vue === v : ouverts.length === o.length} onClick={() => changer([...o], v)}>{t[v][0]}<span>{t[v][1]}</span></button>)}
        </div>
      </div>
    </div></div>
  )
}
