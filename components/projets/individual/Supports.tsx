'use client'
import { use, useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { observerTaille, progression, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { tracer } from './encre'
import { Ici, Lou, phrases } from './lou'
import { Phrase } from './Phrase'
import { textes } from './textes'
import s from './Supports.module.css'

/** La feuille qui sort de l'imprimante. Elle est toujours pleine : plus la phrase est courte, plus elle est écrite gros. */
function Feuille() {
  const { lang, ouverts, vue } = use(Lou), t = textes[lang].supports
  const page = useRef<HTMLDivElement>(null), p = useRef<HTMLParagraphElement>(null), encre = useRef<SVGGElement>(null)
  const ajuster = useCallback(() => {
    if (!p.current) return
    const e = p.current, H = e.parentElement!.clientHeight, ech = page.current!.getBoundingClientRect().width / page.current!.offsetWidth
    let a = 14, b = 120
    for (let i = 0; i < 11; i++) { const m = (a + b) / 2; e.style.fontSize = m + 'px'; if (e.offsetHeight > H || e.scrollWidth > e.clientWidth + m) b = m; else a = m }
    e.style.fontSize = Math.floor(a) + 'px'
    const recruteur = vue === 'recruteur'
    page.current!.toggleAttribute('data-recruteur', recruteur)
    tracer(e, encre.current!, { recruteur, marge: 132, ech })
  }, [vue])
  useLayoutEffect(ajuster, [ajuster, ouverts, lang])
  useEffect(() => {
    document.fonts.ready.then(ajuster)
    const ro = observerTaille(ajuster); ro.observe(page.current!.parentElement!)
    return () => ro.disconnect()
  }, [ajuster])
  return (
    <div className={s.papier}>
      <div ref={page} className={s.a4}>
        <div className={s.corps}>
          <svg aria-hidden="true"><g ref={encre} /></svg>
          <p ref={p} lang={lang}><Ici value={{ uid: 'a4', fige: true }}>{phrases[lang]}</Ici><i className={s.pointA4} /></p>
        </div>
        <p className={s.pied}>{t.pied}</p>
      </div>
    </div>
  )
}

type Son = { texte: string; role?: string }
/** Ce qu'un lecteur d'écran annonce, relevé dans la page elle-même : textes, puis nature et état de chaque commande. */
function annoncer(p: HTMLElement, roles: Record<'ferme' | 'ouvert' | 'lien' | 'curseur', string>): Son[] {
  const R: Son[] = [], w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
  let dernier: Element | null = null
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const el = n.parentElement!, texte = n.textContent!
    if (!texte.trim() || el.closest('[aria-hidden], [data-ferme]')) continue
    const c = el.closest('button, a')
    if (c && c === dernier) R[R.length - 1].texte += texte
    else R.push({ texte, role: c ? c.tagName === 'A' ? roles.lien : roles[c.getAttribute('aria-expanded') === 'true' ? 'ouvert' : 'ferme'] : undefined })
    dernier = c
  }
  const d = p.querySelector('[role=slider]')!
  R.push({ texte: d.getAttribute('aria-label')!, role: `${roles.curseur}, ${d.getAttribute('aria-valuetext')}` })
  return R
}

/** Pour l'œil, une page. Pour l'oreille, une seule ligne : elle avance avec le défilement, puis avec la voix. */
function Oreille({ source }: { source: RefObject<HTMLElement | null> }) {
  const { lang, ouverts } = use(Lou), t = textes[lang].supports
  const bande = useRef<HTMLDivElement>(null), [sons, setSons] = useState<Son[]>([]), [parle, setParle] = useState(false), [ici, setIci] = useState(-1), [muet, setMuet] = useState(false)
  const main = useRef(false), fixe = usePrefs(p => p.reduit)
  // relevé une fois la phrase posée : l'état des boutons vient de la page, pas d'une copie
  useEffect(() => { const id = setTimeout(() => setSons(annoncer(source.current!.querySelector('p[data-phrase]')!, t.roles)), 60); return () => clearTimeout(id) }, [ouverts, lang, source, t])
  useEffect(() => { window.speechSynthesis?.getVoices(); return () => window.speechSynthesis?.cancel() }, []) // le premier appel charge les voix : sans lui, le premier clic les croirait absentes
  useImage(bande, () => { const b = bande.current; if (!b || main.current || parle) return false; b.scrollLeft = progression(b) * innerWidth * 1.6; return `${b.scrollLeft}` }, !fixe)

  const ecouter = () => {
    const S = window.speechSynthesis
    if (parle) { S.cancel(); setParle(false); setIci(-1); return }
    if (!S || !S.getVoices().length) { setMuet(true); return }
    setMuet(false)
    const debuts: number[] = []; let texte = ''
    sons.forEach(x => { debuts.push(texte.length); texte += x.texte + (x.role ? `, ${x.role}, ` : '') })
    const u = new SpeechSynthesisUtterance(texte); u.lang = lang === 'fr' ? 'fr-FR' : 'en-GB'
    const aller = (n: number) => { setIci(n); const e = bande.current!.querySelectorAll<HTMLElement>('[data-son]')[n]; if (e) bande.current!.scrollTo({ left: e.offsetLeft - innerWidth * .3, behavior: fixe ? 'auto' : 'smooth' }) }
    u.onboundary = e => { let n = 0; while (n < debuts.length - 1 && debuts[n + 1] <= e.charIndex) n++; aller(n) }
    u.onend = u.onerror = () => { setParle(false); setIci(-1) }
    main.current = true; setParle(true); aller(0); S.cancel(); S.speak(u)
  }
  return (
    <div className={s.oreille}>
      <div className={s.legende}>
        <h3>{t.oreille[0]}</h3>
        <p>{t.oreille[1]}</p>
        <button type="button" onClick={ecouter}>{parle ? t.arreter : t.ecouter}</button>
        <p role="status" className={s.etat}>{muet ? t.muet : ''}</p>
      </div>
      <div ref={bande} className={s.bande} tabIndex={0} role="region" aria-label={t.bande} data-lenis-prevent-horizontal onPointerDown={() => { main.current = true }} onWheel={e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) main.current = true }} onKeyDown={() => { main.current = true }}>
        <p>{sons.map((x, i) => <span key={i} data-son="" data-ici={i === ici ? '' : undefined}>{x.texte}{x.role && <small> {x.role} </small>}</span>)}</p>
      </div>
    </div>
  )
}

/** La même phrase, au même instant, pour un pouce, une imprimante et une oreille. */
export function Supports({ source }: { source: RefObject<HTMLElement | null> }) {
  const { lang } = use(Lou), t = textes[lang].supports, [large, setLarge] = useState(false)
  useEffect(() => { const m = matchMedia('(min-width: 1000px)'), f = () => setLarge(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return (
    <section data-theme="individual" className={s.supports} aria-labelledby="supports">
      <div className={s.scene}>
        <div className={s.dire}>
          <h2 id="supports">{t.titre}</h2>
          <p>{t.texte}</p>
          <h3>{t.pouce[0]}</h3>
          <p className={s.large}>{t.pouce[1]}</p>
          <p className={s.etroit}>{t.pouce[2]}</p>
          <h3>{t.imprimante[0]}</h3>
          <p>{t.imprimante[1]}</p>
          <button type="button" onClick={() => print()}>{t.imprimer}</button>
        </div>
        <div className={`par ${s.a4place}`} style={{ '--p': -.05 } as React.CSSProperties}><Feuille /></div>
        <div className={`par ${s.telplace}`} style={{ '--p': .09 } as React.CSSProperties}>
          {large && <div className={s.tel}>
            <a className={s.passer} href="#oreille">{t.passer}</a>
            <div className={s.ecran} data-defile="" data-lenis-prevent="" role="group" aria-label={t.telephone}><Phrase defile /></div>
          </div>}
        </div>
      </div>
      <div id="oreille" tabIndex={-1}><Oreille source={source} /></div>
    </section>
  )
}
