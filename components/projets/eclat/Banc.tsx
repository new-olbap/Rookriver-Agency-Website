'use client'
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type PointerEvent } from 'react'
import { Scene } from '@/components/scene/Scene'
import { ui } from '@/content/interface'
import { projets } from '@/content/projets'
import type { Lang } from '@/lib/i18n'
import { borner, progression, suivre } from '@/lib/mouvement'
import { heureLocale, usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { encre } from './encre'
import { Flacon, type Etat } from './Flacon'
import { tailler } from './lentille'
import { motValable, useMaison } from './magasin'
import { notes, tailleSelon } from './notes'
import { cadrer, versEcran, versMonde, Z_LAMPE, Z_MUR, type Cadre } from './optique'
import { Repli } from './Repli'
import { banc as t, indication } from './textes'
import s from './Banc.module.css'

const projet = projets.find(p => p.slug === 'eclat')!
const PAN = -Math.PI / 3 // chaque note occupe un des trois dos du flacon

export function Banc({ lang }: { lang: Lang }) {
  const fr = lang === 'fr', { reduit, heure, webgl, pret, regler } = usePrefs()
  const section = useRef<HTMLElement>(null), plateau = useRef<HTMLDivElement>(null), titre = useRef<HTMLHeadingElement>(null), glissiere = useRef<HTMLInputElement>(null)
  const [note, setNote] = useState(0), [lus, setLus] = useState(['', '', '']), [message, setMessage] = useState(t.consigne[lang]), [saisie, setSaisie] = useState(''), [occupe, setOccupe] = useState(false)
  const jour = ['aube', 'jour'].includes(heure === 'auto' ? (pret ? heureLocale() : 'nuit') : heure)
  const etat = useRef<Etat>({ x: -8, y: 8, rot: 0, vr: 0, dens: notes[0].dens, feu: 0, plonge: 0, note: 0, jour: false, calme: 1, lentilles: [null, null, null], version: 0, titre: null, mur: [0, 0, 1, 1], cx: 0, fixe: false })
  /** destination de la lampe : (x, y) aimantée, (rx, ry) demandée ; main : le visiteur s'en occupe ; t : horloge de la promenade ; repos : temps depuis le dernier geste */
  const but = useRef({ x: -8, y: 8, rx: -8, ry: 8, main: false, t: 0, repos: 0, dit: true })
  const mots = useRef(notes.map(n => n.mot[lang])), plan = useRef<{ k: Cadre; sol: number; lettres: number[]; police: string } | null>(null)

  useEffect(() => { const e = etat.current; e.jour = jour; e.fixe = reduit; e.reveiller?.() }, [jour, reduit])

  /** place le titre sur le mur et retient où sont ses lettres */
  const mesurer = useCallback(() => {
    const p = plateau.current!, h = titre.current!, e = etat.current, w = p.clientWidth, k = cadrer(w, p.clientHeight), sol = versEcran(k, 0, 0, Z_MUR)[1], zoom = k.f / (k.z - Z_MUR)
    p.style.setProperty('--sol', sol.toFixed(1) + 'px')
    const L = [...h.lastElementChild!.children] as HTMLElement[], x0 = (w - h.offsetWidth) / 2, L3 = L[2]
    e.cx = x0 + L3.offsetLeft + L3.offsetWidth * .3 - w / 2 // le flacon se tient devant le montant du L
    e.mur = [-(e.cx + h.offsetWidth / 2) / zoom, 0, zoom / h.offsetWidth, .765 * zoom / h.offsetHeight] // interligne .765 : la boîte du titre s'arrête sur la ligne de base
    plan.current = { k: { ...k, cx: e.cx }, sol, lettres: L.map(l => x0 + l.offsetLeft + l.offsetWidth / 2), police: getComputedStyle(h).fontFamily.split(',')[0] }
    e.reveiller?.()
  }, [])

  const chaqueImage = useCallback((dt: number) => {
    if (!plan.current) return
    const e = etat.current, b = but.current, n = notes[e.note], [lx, ly] = n.taille.source, { k: k0, sol, lettres } = plan.current, st = plateau.current!.style
    e.plonge = e.fixe ? 0 : progression(section.current!, 'collant')
    if (e.fixe || !usePrefs.getState().webgl) { // mouvement réduit ou image fixe : l'état final tout de suite, et le mot lisible d'emblée
      if (!b.main) { b.x = lx; b.y = ly }
      e.x = b.x; e.y = b.y; e.feu = e.version ? 1 : 0; e.rot = PAN * e.note; e.dens = n.dens
    } else {
      if (!b.main && e.version) { // personne aux commandes : le mot se montre, se brise, puis revient toutes les sept secondes
        b.t += dt; const u = Math.max(0, b.t - 2.4) * .42, d = Math.max(0, Math.sin(u) ** 2 - .06)
        b.x = lx + d * 6.6 * Math.cos(u + .4) * (k0.w < 860 ? .6 : 1); b.y = ly + d * 2.8 * Math.sin(u * 1.5)
      }
      const v = b.main ? 9 : 2.4
      e.x = suivre(e.x, b.x, v, dt); e.y = suivre(e.y, b.y, v, dt); e.feu = suivre(e.feu, e.version ? 1 : 0, 1.6, dt)
      e.vr = suivre(e.vr, (PAN * e.note - e.rot) * 3.4, 5, dt); e.rot += e.vr * dt; e.dens = suivre(e.dens, n.dens, 2.2, dt)
    }
    const loin = Math.hypot(e.x - lx, e.y - ly); e.calme = suivre(e.calme, loin < .5 ? .25 : 1, 3, dt)
    b.repos += dt
    if (!b.dit && e.fixe) e.reveiller?.() // mouvement réduit : la toile dort, on la garde éveillée le temps de répondre
    if (!b.dit && b.repos > .7) { // le geste est fini : on dit où en est le visiteur
      b.dit = true
      if (loin > .5) setMessage(indication(lx - b.rx, ly - b.ry, fr))
      else { const mot = mots.current[e.note]; setMessage(`${mot}. ${n.nom[lang]}${fr ? ' : ' : ': '}${n.matieres[lang]}, ${n.quand[lang]}.`); setLus(l => l.with(e.note, mot)); jouer('cuivre', borner(e.x / 9, -1, 1)) }
    }
    const k = cadrer(k0.w, k0.h, k0.cx, e.plonge), z0 = k0.f / (k0.z - Z_MUR), z = k.f / (k.z - Z_MUR), [px, py] = versEcran(k, e.x, e.y, Z_LAMPE), [tx, ty] = versEcran(k, -k0.cx / z0, 0, Z_MUR), [ax, ay] = versEcran(k0, e.x, e.y, Z_LAMPE)
    st.setProperty('--lx', px.toFixed(1) + 'px'); st.setProperty('--ly', py.toFixed(1) + 'px'); st.setProperty('--cm', z.toFixed(2) + 'px'); section.current!.style.setProperty('--q', e.plonge.toFixed(3))
    const h = titre.current!; h.style.transform = e.plonge ? `translate(${(tx - k0.w / 2).toFixed(1)}px,${(ty - sol).toFixed(1)}px) scale(${(z / z0).toFixed(4)})` : ''
    // chaque lettre est fendue par le rayon qui vient de la lampe
    lettres.forEach((x, i) => (h.lastElementChild!.children[i] as HTMLElement).style.setProperty('--a', Math.atan2(sol - z0 * 4.6 - ay, x - ax).toFixed(3) + 'rad'))
  }, [fr, lang])

  // le relief de chaque note se calcule l'un après l'autre, le premier d'abord
  useEffect(() => {
    let vivant = true; const e = etat.current; e.titre = titre.current; e.chaqueImage = chaqueImage
    const ro = new ResizeObserver(() => { mesurer(); chaqueImage(0) }); ro.observe(plateau.current!)
    ;(async () => {
      mesurer(); await document.fonts.load('900 40px ' + plan.current!.police).catch(() => {}); if (!vivant) return
      mesurer(); chaqueImage(0)
      for (let i = 0; i < notes.length && vivant; i++) {
        const l = await tailler(encre(mots.current[i], plan.current!.police), 128, 72, tailleSelon(i, innerWidth < 860))
        if (vivant && !e.lentilles[i]) { e.lentilles[i] = l; e.version++; e.reveiller?.() }
      }
    })()
    return () => { vivant = false; ro.disconnect() }
  }, [chaqueImage, mesurer])

  const viser = (x: number, y: number) => {
    const b = but.current, [lx, ly] = notes[etat.current.note].taille.source
    b.rx = borner(x, -9, 9); b.ry = borner(y, 6, 17.5); b.main = true; b.repos = 0; b.dit = false
    const pres = Math.hypot(b.rx - lx, b.ry - ly) < (matchMedia('(pointer: coarse)').matches ? 1.1 : .75) // la bonne place retient un peu la lampe
    b.x = pres ? lx : b.rx; b.y = pres ? ly : b.ry
    glissiere.current!.value = String(b.rx); etat.current.reveiller?.()
  }
  const suivrePointeur = (e: PointerEvent, dy = 0) => {
    const r = plateau.current!.getBoundingClientRect(), [x, y] = versMonde(plan.current!.k, e.clientX - r.left, e.clientY - r.top + dy, Z_LAMPE); viser(x, y)
  }
  const surLeMur = (e: PointerEvent) => plan.current && etat.current.plonge < .1 && e.clientY - plateau.current!.getBoundingClientRect().top < plan.current.sol
  const auClavier = (e: KeyboardEvent) => {
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, number[]>)[e.key]; if (!d) return
    e.preventDefault(); const b = but.current, p = e.shiftKey ? 1.6 : .4
    if (!b.main) { b.rx = etat.current.x; b.ry = etat.current.y }
    viser(b.rx + d[0] * p, b.ry + d[1] * p)
  }
  const montrer = () => { const [x, y] = notes[etat.current.note].taille.source; viser(x, y) }
  const choisir = (i: number) => {
    setNote(i); etat.current.note = i; const b = but.current
    if (b.main) { b.repos = -1.2; b.dit = false } else b.t = 6.2 // la lampe reste où elle est : à vous de retrouver le mot
    etat.current.reveiller?.()
  }
  const taillerMot = async (e: FormEvent) => {
    e.preventDefault(); const mot = saisie.trim().toLocaleUpperCase(lang), i = etat.current.note
    if (!motValable(mot)) return setMessage(t.refus[lang])
    setOccupe(true); setMessage(t.enCours[lang])
    const l = await tailler(encre(mot, plan.current!.police), 128, 72, tailleSelon(i, innerWidth < 860))
    mots.current[i] = mot; etat.current.lentilles[i] = l; etat.current.version++; useMaison.getState().regler({ mot }); setOccupe(false); setLus(x => x.with(i, mot))
    montrer(); but.current.dit = true; setMessage(t.taille[lang]); jouer('cuivre'); (document.activeElement as HTMLElement)?.blur?.()
  }

  const vivante = !pret || webgl
  return (
    <section ref={section} className={s.banc} data-theme="ambre-banc" onPointerMove={e => { if (e.pointerType === 'mouse' && vivante && surLeMur(e)) suivrePointeur(e) }}>
      <div ref={plateau} className={s.plateau} onClick={e => { if (vivante && surLeMur(e as unknown as PointerEvent)) suivrePointeur(e as unknown as PointerEvent) }}>
        <h1 ref={titre} className={s.titre} data-mot="ÉCLAT" style={{ viewTransitionName: 'projet' }}><span className="vh">ÉCLAT</span><span aria-hidden="true">{[...'ÉCLAT'].map((c, i) => <i key={i}>{c}</i>)}</span></h1>
        <Scene immediat className={s.toile} etiquette={t.scene[lang]} repli={<Repli lang={lang} />}><Flacon etat={etat} /></Scene>
        {vivante && (
          <div className={s.lampe} data-curseur="" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); glissiere.current!.focus({ preventScroll: true }) }}
            onPointerMove={e => { if (e.pointerType !== 'mouse' && e.currentTarget.hasPointerCapture(e.pointerId)) suivrePointeur(e, -44) /* la lampe se tient au-dessus du pouce */ }}>
            <svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="24" /><path d="M36 1l5 6H31zM36 71l5-6H31zM1 36l6-5v10zM71 36l-6-5v10z" /></svg>
            <input ref={glissiere} type="range" min={-9} max={9} step={.1} defaultValue={-3} aria-label={t.lampe[lang]} aria-valuetext={message} onKeyDown={auClavier} onChange={e => viser(+e.target.value, but.current.ry)} />
          </div>
        )}
        <div className={s.voile} />
      </div>
      <div className={s.commandes}>
        <div className={s.legende}>
          <p className={s.marque}><strong>{ui.marqueConcept[lang]}</strong> {t.genre[lang]}</p>
          <p className={s.resume}>{projet.resume[lang]}</p>
          <p className={s.consigne} aria-live="polite">{vivante ? message : t.fixe[lang]}</p>
          {vivante && <button type="button" className={s.lien} onClick={montrer}>{t.montrer[lang]}</button>}
          <button type="button" className={`${s.lien} ${s.heure}`} onClick={() => regler({ heure: jour ? 'nuit' : 'jour' })}>{(jour ? t.deNuit : t.deJour)[lang]}</button>
        </div>
        {vivante && (
          <div className={s.reglages}>
            <fieldset className={s.notes}>
              <legend className="vh">{t.notes[lang]}</legend>
              {notes.map((n, i) => (
                <label key={i} style={{ '--e': n.dens * 3 } as never}>
                  <input type="radio" name="note" checked={note === i} onChange={() => choisir(i)} />
                  <b>{n.nom[lang]}</b>
                  {lus[i] ? <em>{lus[i]}</em> : <span style={{ '--n': n.mot[lang].length } as never}><span className="vh">{t.aLire[lang]}</span></span>}
                </label>
              ))}
            </fieldset>
            <form className={s.mot} onSubmit={taillerMot}>
              <input value={saisie} onChange={e => setSaisie(e.target.value)} maxLength={7} placeholder={t.votreMot[lang]} aria-label={t.votreMot[lang]} autoComplete="off" spellCheck={false} enterKeyHint="go" />
              <button disabled={occupe || !saisie}>{t.tailler[lang]}</button>
            </form>
          </div>
        )}
      </div>
    </section>
  )
}
