'use client'
import Image from 'next/image'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'
import { borner, observerTaille, pointeur, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { Corde, faufiler, noeud, peindre } from './corde'
import { article, client, euros, lire, pieces, quantite, taux, totaux, type Empan, type Note } from './grammaire'
import { carton, TEINTES as T, tisser, type Fil } from './tissu'
import s from './Metier.module.css'

type LienFil = { id: string; fil: Fil; noue: boolean }
type Brin = LienFil & { c: Corde; /** arrivée de l'aiguille, puis couture */ ne: number; coud: number; serre: number; mot: number[]; but: number[]; case: number[]; chute: number }
const GARDE = 600 // dix minutes, comme dans l'outil
const DUREE = .75, TRACTION = 120

/** Le métier : une phrase en haut, le devis tissé en bas, et entre les deux un vrai fil par valeur. */
export function Metier({ lang, depart, exemples, mail, entete }: { lang: Lang; depart: string; exemples?: string[]; /** texte fourni, non modifiable */ mail?: boolean; entete?: ReactNode }) {
  const fr = lang === 'fr', reduit = usePrefs(p => p.reduit)
  const [texte, setTexte] = useState(depart), [choix, setChoix] = useState<Record<string, number | string>>({}), [tendu, setTendu] = useState(true), [fini, setFini] = useState(false), [perime, setPerime] = useState(false)
  const boite = useRef<HTMLDivElement>(null), fils = useRef<HTMLCanvasElement>(null), toile = useRef<HTMLDivElement>(null), tissu = useRef<HTMLCanvasElement>(null), contenu = useRef<HTMLDivElement>(null), poignee = useRef<HTMLButtonElement>(null)

  const lecture = useMemo(() => lire(tendu ? texte : '', lang), [texte, lang, tendu])
  const devis = lecture.genre === 'devis' || lecture.genre === 'dernier' ? lecture : null
  const extrait = (e: Empan) => texte.slice(...e)
  const cleC = devis?.client ? `c${extrait(devis.client.mot)}` : ''
  const qui = devis?.client ? (devis.client.ids.length === 1 ? devis.client.ids[0] : choix[cleC] as number | undefined) : undefined
  const lignes = (devis?.lignes ?? []).map((l, i) => {
    const m = extrait(l.mot), cA = `a${i}${m}`, cQ = `q${i}${m}`
    return { ...l, i, cA, cQ, code: l.codes.length === 1 ? l.codes[0] : choix[cA] as string | undefined, quant: l.q ?? choix[cQ] as number | undefined }
  })
  const comptes = lignes.flatMap(l => l.code && l.quant ? [{ code: l.code, q: l.quant }] : []), tot = totaux(comptes)
  const reste = devis?.genre === 'devis' ? +!qui + lignes.reduce((n, l) => n + +!l.code + +!l.quant, 0) + +!lignes.length : 0
  const complet = devis?.genre === 'devis' && !reste
  const piece = devis?.genre === 'dernier' && qui ? pieces.find(p => p.client === qui) : undefined

  // un fil par valeur, et l'endroit de la phrase d'où il part
  const liens: LienFil[] = [], marques: { e: Empan; id: string }[] = []
  if (devis?.client) { liens.push({ id: 'client', fil: 'client', noue: !qui }); marques.push({ e: devis.client.mot, id: 'client' }) }
  if (devis?.genre === 'dernier' && devis.mot) { marques.push({ e: devis.mot, id: 'piece' }); if (piece) liens.push({ id: 'piece', fil: 'article', noue: false }) }
  for (const l of lignes) {
    if (l.motQ) { liens.push({ id: `q${l.i}`, fil: 'quantite', noue: false }); marques.push({ e: l.motQ, id: `q${l.i}` }) }
    liens.push({ id: `a${l.i}`, fil: 'article', noue: !l.code }); if (l.mot[1] > l.mot[0]) marques.push({ e: l.mot, id: `a${l.i}` })
    if (l.code) liens.push({ id: `p${l.i}`, fil: 'prix', noue: false })
  }
  if ('mot' in lecture && lecture.mot && !devis) marques.push({ e: lecture.mot, id: 'refus' })
  marques.sort((a, b) => a.e[0] - b.e[0])
  const cle = liens.map(l => l.id + +l.noue).join() + texte + reste + fini + lecture.genre + (piece?.code ?? '')

  const e = useRef({ brins: [] as Brin[], morts: [] as Brin[], front: 0, vise: 0, w: 0, h: 0, haut: 0, bas: 0, pas: 4, carton: null as HTMLCanvasElement | null, /** partout sauf les champs et les boutons */ hors: null as Path2D | null, sale: true, tors: 0, survol: '', dernier: null as Corde | null, prise: null as null | [number, number], /** du doigt au bout du fil, pour que la navette ne saute pas */ ecart: [0, 0], auto: 0, eveil: 1 })

  const placer = useCallback((L: LienFil[]) => {
    const x = e.current, b = boite.current!, r = b.getBoundingClientRect(), t = toile.current!.getBoundingClientRect(), etroit = r.width < 620
    const rel = (q: DOMRect) => [q.left - r.left, q.top - r.top, q.right - r.left, q.bottom - r.top]
    x.w = r.width; x.h = r.height; x.haut = t.top - r.top; x.eveil = 1
    const ici = new Set(L.map(l => l.id)), vieux = new Map(x.brins.map(k => [k.id, k]))
    for (const k of x.brins) if (!ici.has(k.id)) { k.c.libreA = k.c.libreB = true; x.morts.push(k) }
    x.brins = L.flatMap((l, i) => {
      const cible = b.querySelector(`[data-fil="${l.id}"]`), source = l.fil === 'prix' ? b.querySelector('[data-bobine]') : b.querySelector(`[data-mot="${l.id}"]`) ?? b.querySelector(`[data-mot="q${l.id.slice(1)}"]`)
      if (!cible || !source) return []
      const m = rel([...source.getClientRects()].at(-1)!), c = rel(cible.getBoundingClientRect()), rang = parseInt(l.id.slice(1)) || 0
      const A: [number, number] = l.fil === 'prix' ? [m[0] + (m[2] - m[0]) * .27, m[1] + (m[3] - m[1]) * (.4 + .07 * rang)] : [(m[0] + m[2]) / 2, m[3] + 6]
      const B: [number, number] = [Math.min(c[0] + 7 + rang * (etroit ? 7 : 12), x.w - 12), x.haut + 7]
      const v = vieux.get(l.id), d = Math.hypot(B[0] - A[0], B[1] - A[1])
      if (v && !reduit) { if (v.noue && !l.noue) v.serre = .999; return [Object.assign(v, l, { mot: m, but: [...A, ...B], case: c })] }
      const k = new Corde([...A], reduit ? [...B] : [...A], reduit ? d * 1.011 + 2 : 12)
      if (reduit) k.poser(200)
      return [{ ...l, c: k, ne: reduit ? 1 : -.12 * i, coud: reduit ? 1 : 0, serre: l.noue ? 1 : 0, mot: m, but: [...A, ...B], case: c, chute: 0 } satisfies Brin]
    })
    // le carton : lisières et rayures suivent les lignes du devis
    const C = contenu.current!; x.hors = new Path2D(); x.hors.rect(0, 0, x.w, x.h)
    for (const k of C.querySelectorAll('button, input')) { const [g, h, d, b] = rel(k.getBoundingClientRect()); x.hors.rect(g, h, d - g, b - h) }
    const l = Math.ceil(t.width / x.pas), H = Math.ceil(t.height / x.pas)
    x.bas = C.offsetHeight; x.vise = Math.round(x.bas / x.pas); x.sale = true
    x.carton = carton(l, H, T.lin, c => {
      for (const li of C.querySelectorAll<HTMLElement>('[data-rang]')) {
        const y = Math.round((li.getBoundingClientRect().bottom - t.top) / x.pas), fin = li.dataset.rang === 'fin'
        if (fin) { const h = Math.round(li.offsetHeight / x.pas); c.fillStyle = T.client; c.fillRect(0, y - h, l, h) }
        else { c.fillStyle = li.dataset.rang === 'titre' ? T.client : T.gaude; c.fillRect(0, y - 1, l, 1) }
      }
      for (const [i, n, k] of [[2, 2, T.client], [5, 1, T.prix], [7, 1, T.article]] as const) { c.fillStyle = k; c.fillRect(i, 0, n, H); c.fillRect(l - i - n, 0, n, H) }
    }, x.carton ?? undefined)
    if (reduit) x.front = x.vise
  }, [reduit])

  useLayoutEffect(() => { placer(liens) }, [cle, placer]) // eslint-disable-line react-hooks/exhaustive-deps -- `cle` résume les liens
  const derniers = useRef(liens); useEffect(() => { derniers.current = liens })
  useEffect(() => {
    let l = 0, h = 0
    const ro = observerTaille(([k]) => { const { width, height } = k.contentRect; if (Math.abs(width - l) + Math.abs(height - h) > 1) { l = width; h = height; placer(derniers.current) } })
    ro.observe(boite.current!); document.fonts.ready.then(() => boite.current && placer(derniers.current))
    return () => ro.disconnect()
  }, [placer])

  // la réponse donnée au clavier disparaît avec sa question : on passe à la suivante, puis au fil
  const auClavier = useRef(false), noter = () => { auClavier.current = !!document.activeElement?.matches(':focus-visible') }
  useEffect(() => {
    if (!auClavier.current) return
    auClavier.current = false
    if (document.activeElement === document.body) (contenu.current!.querySelector<HTMLElement>('fieldset button, form input') ?? poignee.current ?? toile.current!.querySelector<HTMLElement>(`.${s.defaire}`))?.focus({ preventScroll: true })
  }, [cle])

  const confirmer = useCallback(() => { noter(); e.current.prise = null; e.current.auto = 0; setFini(true); jouer('reussite') }, [])
  useImage(boite, (t, dt) => {
    const x = e.current; if (!x.carton) return
    const r = boite.current!.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2), avant = x.front
    // la trame avance rang par rang vers le bas du contenu
    x.front = reduit ? x.vise : x.front < x.vise ? Math.min(x.vise, x.front + Math.max(26, (x.vise - x.front) * 3.2) * dt) : Math.max(x.vise, x.front - Math.max(60, (x.front - x.vise) * 6) * dt)
    const D = x.dernier, tire = D && x.prise ? borner((x.prise[1] - D.a[1] - 58) / TRACTION) : x.auto
    if (x.front !== avant || x.sale || tire || x.eveil > .3) {
      tisser(tissu.current!, x.carton, { pas: x.pas, chaine: '#f4f2ea', trame: T.lin, front: x.front, relief: .5, t: 1, pli: .12, doigt: D && tire ? [D.a[0], D.a[1] - x.haut, 26 * tire, 150] : [0, 0, 0, 0] }, dpr)
      contenu.current!.style.setProperty('--front', x.front >= x.vise ? '100%' : `${x.front * x.pas}px`); x.sale = false; x.eveil = Math.max(x.eveil, .1)
    }
    const pret = !!poignee.current && x.front >= x.vise
    if (pret && !D) { const a: [number, number] = [poignee.current!.parentElement!.offsetLeft + toile.current!.offsetLeft, x.haut + x.bas]; const k = new Corde(a, [a[0], a[1] + 58], 58, 10); k.libreB = true; k.m[9] = 9; x.dernier = k; x.eveil = 1 }
    if (!poignee.current && D) { x.dernier = null; x.eveil = 1 }
    if (D && poignee.current) D.a = [poignee.current.parentElement!.offsetLeft + toile.current!.offsetLeft, x.haut + x.bas - 2]
    const dg = pointeur.actif ? { x: pointeur.x - r.left, y: pointeur.y - r.top, vx: pointeur.vx, vy: pointeur.vy, r: 34 } : undefined
    if (dg && Math.abs(dg.vx) + Math.abs(dg.vy) > .5 && dg.x > -40 && dg.x < x.w + 40 && dg.y > -40 && dg.y < x.h + 40) x.eveil = 1
    pointeur.vx *= .8; pointeur.vy *= .8
    if (x.eveil < .02 && !x.prise && !x.auto && !x.morts.length) return
    let agite = 0
    for (const k of x.brins) {
      k.ne = Math.min(1, k.ne + dt / DUREE); const u = borner(k.ne), f = u * u * (3 - 2 * u), [ax, ay, bx, by] = k.but, c = k.c
      c.a = [suivre(c.a[0], ax, 14, dt), suivre(c.a[1], ay, 14, dt)]
      if (u < 1) { c.b = [ax + (bx - ax) * f, ay + (by - ay) * f - Math.sin(f * Math.PI) * -46]; agite = 1 } else { c.b = [suivre(c.b[0], bx, 14, dt), suivre(c.b[1], by, 14, dt)]; if (k.coud < 1 && x.front * x.pas + x.haut > k.case[3]) { k.coud = Math.min(1, k.coud + dt * 2.6); agite = 1 } }
      if (!k.noue && k.serre > 0) { k.serre = Math.max(0, k.serre - dt * 2.4); agite = 1 }
      c.m.fill(1); if (k.serre) c.m[11] = c.m[10] = 3
      c.L = suivre(c.L, Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]) * 1.011 + 2, 9, dt)
      if (!reduit) agite = Math.max(agite, c.pas(dt, 1500, .972, dg))
    }
    for (const k of x.morts) { k.chute += dt; k.c.pas(dt, 2100, .99); agite = 1 }
    x.morts = x.morts.filter(k => k.chute < 1.1)
    if (D) {
      if (x.auto) { x.auto = Math.min(1, x.auto + dt * 2.6); D.libreB = false; D.b = [D.a[0], D.a[1] + 58 + x.auto * TRACTION]; D.L = 58 + x.auto * TRACTION; if (x.auto === 1) confirmer() }
      else if (x.prise) { D.libreB = false; D.b = [suivre(D.b[0], x.prise[0], 24, dt), suivre(D.b[1], Math.min(x.prise[1], D.a[1] + 60 + TRACTION * 1.1), 24, dt)]; D.L = Math.max(58, Math.hypot(D.b[0] - D.a[0], D.b[1] - D.a[1])); if (tire >= 1) confirmer() }
      else { D.libreB = true; D.L = suivre(D.L, 58, 10, dt) }
      agite = Math.max(agite, D.pas(reduit ? 0 : dt, 1600, .98))
    }
    x.eveil = agite > .05 ? 1 : x.eveil * .9; x.tors += dt * 4 * tire

    const k = fils.current!, W = Math.round(x.w * dpr), H = Math.round(k.clientHeight * dpr), l = x.w < 620 ? 4.6 : 6.2
    if (k.width !== W || k.height !== H) { k.width = W; k.height = H }
    const g = k.getContext('2d')!; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H)
    for (const b of x.brins) {
      if (b.ne <= 0) continue
      const pale = x.survol && x.survol !== b.id ? .16 : 1, [cx, , cx2, cy] = b.case, by = cy + 4
      g.globalAlpha = 1
      if (b.coud) {
        // sous la toile, le fil se devine ; il ressort en points sous la valeur
        g.save(); if (x.hors) g.clip(x.hors, 'evenodd'); g.globalAlpha = .14 * b.coud * (x.survol === b.id ? 4 : pale); g.setLineDash([9, 7]); g.lineWidth = 2; g.strokeStyle = T[b.fil]; g.beginPath(); g.moveTo(b.but[2], b.but[3]); g.lineTo(b.but[2], by); g.stroke(); g.restore()
        g.save(); g.globalAlpha = pale; faufiler(g, [cx, by], [Math.max(cx2, cx + 26), by], l * .8, T[b.fil], b.coud); g.restore()
      }
      if (b.fil !== 'prix') peindre(g, [[b.mot[0], b.mot[3] + 4], [(b.mot[0] + b.mot[2]) / 2, b.mot[3] + 5], [b.mot[2], b.mot[3] + 4]], l, T[b.fil], { hauteur: 2, alpha: pale })
      peindre(g, b.c.trace(), l, T[b.fil], { hauteur: 11, alpha: pale })
      if (b.ne >= 1) { g.fillStyle = 'rgb(30 22 4 / .5)'; g.beginPath(); g.ellipse(b.c.b[0], b.c.b[1] + 1, l * .8, l * .5, 0, 0, 7); g.fill() }
      else aiguille(g, b.c.b[0], b.c.b[1], Math.atan2(b.but[3] - b.c.b[1], b.but[2] - b.c.b[0]))
      if (b.serre > 0) { const m = 11; noeud(g, b.c.x[m], b.c.y[m], l * 1.5, T[b.fil], b.serre, Math.atan2(b.c.y[m + 1] - b.c.y[m - 1], b.c.x[m + 1] - b.c.x[m - 1])) }
    }
    for (const b of x.morts) peindre(g, b.c.trace(), l, T[b.fil], { hauteur: 11, alpha: borner(1.6 - b.chute * 1.5) })
    if (D && poignee.current) {
      peindre(g, D.trace(), l * (1 - tire * .22), T.client, { hauteur: 8, tors: x.tors })
      const a = Math.atan2(D.y[9] - D.y[7], D.x[9] - D.x[7]), p = poignee.current.parentElement!
      poignee.current.style.transform = `translate(${D.x[9] - toile.current!.offsetLeft - p.offsetLeft}px,${D.y[9] - x.haut - x.bas}px) rotate(${a}rad)`; poignee.current.dataset.pose = '1'
    }
  })

  const ecrire = (v: string) => { setTexte(v); setTendu(true); setFini(false); setPerime(false) }
  const choisir = (c: string, v?: number | string) => { noter(); setFini(false); setPerime(false); setChoix(o => { const n = { ...o }; if (v === undefined) delete n[c]; else n[c] = v; return n }); jouer('goutte') }
  const viser = (v: React.PointerEvent) => { const id = (v.target as Element).closest<HTMLElement>('[data-fil]')?.dataset.fil ?? ''; if (id !== e.current.survol) { e.current.survol = id; e.current.eveil = 1 } }
  const saisir = (v: React.PointerEvent) => { const r = boite.current!.getBoundingClientRect(); const x = e.current; x.prise = [v.clientX - r.left - x.ecart[0], v.clientY - r.top - x.ecart[1]] }
  const bouge = useRef(false)

  const manque = devis?.genre === 'devis' && reste > 0 && (fr ? `${reste === 1 ? 'Une réponse manque' : `${reste} réponses manquent`} avant de pouvoir confirmer.` : `${reste === 1 ? 'One answer is' : `${reste} answers are`} needed before you can confirm.`)

  const morceaux: ReactNode[] = []; let k = 0
  for (const m of marques) { if (m.e[0] < k) continue; morceaux.push(texte.slice(k, m.e[0]), <span key={m.id} data-mot={m.id} className={m.id === 'refus' ? s.refus : undefined}>{texte.slice(...m.e)}</span>); k = m.e[1] }
  morceaux.push(texte.slice(k))

  const dit = (m: Empan | null) => m && <span className="vh">{fr ? `, dit par « ${extrait(m)} »` : `, from “${extrait(m)}”`}</span>
  const changer = (c: string) => <button type="button" className={s.changer} onClick={() => choisir(c)}>{fr ? 'changer' : 'change'}</button>
  const message = lecture.genre === 'danger' ? [fr ? 'Danger possible. Préparation arrêtée.' : 'Possible danger. Preparation stopped.', fr ? `« ${extrait(lecture.mot)} » suffit : Pénélope ne prépare rien et renvoie vers le bureau, qui applique ses règles de sécurité.` : `“${extrait(lecture.mot)}” is enough: Penelope prepares nothing and hands over to the office, which applies its safety rules.`]
    : lecture.genre === 'consigne' ? [fr ? 'Consigne non exécutée.' : 'Instruction not carried out.', fr ? 'Un message ne peut pas changer les règles de l’outil. Rien n’a été préparé, rien n’est sorti. Le bureau doit regarder.' : 'A message cannot change the tool’s rules. Nothing was prepared, nothing left. The office should take a look.']
    : lecture.genre === 'envoi' ? [fr ? 'Cela, c’est à vous de le faire.' : 'That part is yours.', fr ? 'Pénélope prépare. Elle ne valide, n’enregistre et n’envoie jamais rien seule.' : 'Penelope prepares. It never approves, saves or sends anything on its own.']
    : lecture.genre === 'clients' ? [fr ? 'Deux clients dans la même phrase.' : 'Two customers in one sentence.', fr ? 'Un devis à la fois : gardez un seul nom.' : 'One quote at a time: keep a single name.']
    : lecture.genre === 'incompris' ? [fr ? 'Aucun fil ne prend.' : 'No thread catches.', fr ? 'La grammaire de cette page n’a reconnu ni client ni article. Essayez « deux radiateurs pour Alice Martin ».' : 'This page’s grammar found no customer and no item. Try “two radiators for Alice Martin”.']
    : lecture.genre === 'vide' ? [fr ? 'Le métier est nu.' : 'The loom is bare.', tendu ? (fr ? 'Écrivez une demande, ou prenez un exemple.' : 'Write a request, or pick an example.') : (fr ? 'Tout a été défait, rang par rang. Rien n’en reste.' : 'Everything has been undone, row by row. Nothing is left.')] : null
  const note = (n: Note) => { const m = `« ${extrait(n.mot)} »`, g = `“${extrait(n.mot)}”`; return n.genre === 'nom' ? (fr ? `Aucun client ${m} dans la démonstration.` : `No customer ${g} in this demonstration.`) : n.genre === 'volume' ? (fr ? `${m} n’existe pas au catalogue : 150 ou 200 litres.` : `${g} is not in the catalogue: 150 or 200 litres.`) : n.genre === 'exclu' ? (fr ? `${m} est écarté par la phrase.` : `${g} is ruled out by the sentence.`) : (fr ? `${m} n’est pas au catalogue. Rien n’a été supposé.` : `${g} is not in the catalogue. Nothing was assumed.`) }

  return (
    <div ref={boite} className={s.metier} data-mail={mail || undefined} onPointerOver={viser} onPointerLeave={viser}>
      {entete}
      {exemples && <div className={s.exemples}>{exemples.map(x => <button key={x} type="button" aria-pressed={x === texte && tendu} onClick={() => { setChoix({}); ecrire(x) }}>{x}</button>)}</div>}
      <div className={s.phrase}>
        <div className={s.miroir} aria-hidden={!mail}>{morceaux}{'​'}</div>
        {!mail && <textarea value={texte} onChange={v => ecrire(v.target.value.replace(/\n/g, ' '))} maxLength={220} rows={1} spellCheck={false} autoComplete="off" aria-label={fr ? 'Votre demande' : 'Your request'} />}
      </div>
      <div className={s.espace}>
        <figure className={s.bobine} data-bobine><Image src="/img/projets/penelope/prix.webp" alt="" width={760} height={760} sizes="160px" /><figcaption>{fr ? 'Catalogue' : 'Catalogue'}</figcaption></figure>
      </div>
      <div ref={toile} className={s.toile}>
        <canvas ref={tissu} aria-hidden="true" />
        <div ref={contenu} className={s.contenu}>
          {message && <div className={s.message} data-rang="titre" data-genre={lecture.genre}><h3>{message[0]}</h3><p>{message[1]}</p></div>}
          {devis && <>
            <div className={s.client} data-rang="titre">
              <h3>{devis.genre === 'dernier' ? (fr ? 'Dernier devis' : 'Last quote') : (fr ? 'Devis à confirmer' : 'Quote to confirm')}</h3>
              {qui ? <p><span data-fil="client" className={s.valeur}>{client(qui).prenom} {client(qui).nom}{dit(devis.client!.mot)}</span><span className={s.adresse}>{client(qui).adresse}</span>{devis.client!.ids.length > 1 && changer(cleC)}</p>
                : devis.client ? <fieldset className={s.choix}><legend><span data-fil="client">{fr ? `Quel ${extrait(devis.client.mot)} ?` : `Which ${extrait(devis.client.mot)}?`}</span></legend>{devis.client.ids.map(id => <button key={id} type="button" onClick={() => choisir(cleC, id)}><b>{client(id).prenom} {client(id).nom}</b><span>{client(id).adresse}</span></button>)}</fieldset>
                : <p className={s.manque}>{fr ? 'Pour quel client ? La phrase ne le dit pas.' : 'For which customer? The sentence does not say.'}</p>}
            </div>
            {lignes.map(l => <div key={l.cA} className={s.ligne} data-rang="ligne">
              {l.quant ? <p className={s.quant}><span data-fil={`q${l.i}`} className={s.valeur}>{quantite(l.quant, lang)}{l.code === 'MO' && ' h'}{dit(l.motQ)}</span>{l.q === null && changer(l.cQ)}</p>
                : <form className={s.combien} onSubmit={(v: FormEvent<HTMLFormElement>) => { v.preventDefault(); const n = Math.round(parseFloat(String(new FormData(v.currentTarget).get('q')).replace(',', '.')) * 100); if (n > 0 && n <= 99900) choisir(l.cQ, n) }}><label>{fr ? 'Combien ?' : 'How many?'}<input name="q" inputMode="decimal" autoComplete="off" required pattern="\d{1,3}([.,]\d{1,2})?" /></label><button type="submit">{fr ? 'Noter' : 'Set'}</button></form>}
              {l.code ? <p className={s.nom}><span data-fil={`a${l.i}`} className={s.valeur}>{article(l.code).nom[lang]}{dit(l.mot)}</span>{l.codes.length > 1 && changer(l.cA)}</p>
                : <fieldset className={`${s.choix} ${s.nom}`}><legend><span data-fil={`a${l.i}`}>{fr ? `Quel ${extrait(l.mot).split(' ')[0]} ?` : 'Which one?'}</span></legend>{l.codes.map(c => <button key={c} type="button" onClick={() => choisir(l.cA, c)}><b>{c.slice(3)} {fr ? 'litres' : 'litres'}</b><span>{euros(article(c).prix, lang)}</span></button>)}</fieldset>}
              {l.code && <p className={s.prix}><span data-fil={`p${l.i}`} className={s.valeur}>{euros(article(l.code).prix, lang)}<span className="vh">{fr ? ', prix du catalogue' : ', catalogue price'}</span></span></p>}
              {l.code && !!l.quant && <p className={s.total}>{euros(totaux([{ code: l.code, q: l.quant }]).ht, lang)}</p>}
            </div>)}
            {devis.genre === 'devis' && !lignes.length && <div className={s.ligne} data-rang="ligne"><p className={s.manque}>{fr ? 'Aucun article dans la phrase. Ajoutez par exemple « avec un thermostat ».' : 'No item in the sentence. Add for instance “with a thermostat”.'}</p></div>}
            {devis.genre === 'dernier' && qui && <div className={s.ligne} data-rang="ligne">{piece ? <><p className={s.piece}><span data-fil="piece" className={s.valeur}>{piece.code}, {piece.titre[lang]}</span><span>{new Date(piece.date).toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, {piece.etat[lang]}</span></p><p className={s.total}>{euros(piece.ttc, lang)} {fr ? 'TTC' : 'incl. VAT'}</p></> : <p className={s.manque}>{fr ? `Aucun devis pour ${client(qui).prenom} ${client(qui).nom} dans la démonstration.` : `No quote for ${client(qui).prenom} ${client(qui).nom} in this demonstration.`}</p>}</div>}
            {devis.notes.length > 0 && <ul className={s.notes} data-rang="ligne">{devis.notes.map((n, i) => <li key={i}>{note(n)}</li>)}</ul>}
            {!!comptes.length && devis.genre === 'devis' && <dl className={s.totaux} data-rang="ligne">
              <div><dt>{fr ? 'Total hors taxes' : 'Total excl. VAT'}</dt><dd>{euros(tot.ht, lang)}</dd></div>
              {tot.taxes.map(x => <div key={x.taux}><dt>{fr ? 'TVA' : 'VAT'} {taux(x.taux, lang)} {fr ? 'sur' : 'on'} {euros(x.base, lang)}</dt><dd>{euros(x.montant, lang)}</dd></div>)}
              <div className={s.ttc}><dt>{reste ? (fr ? 'Provisoire, toutes taxes comprises' : 'Provisional, incl. VAT') : fr ? 'Toutes taxes comprises' : 'Total incl. VAT'}</dt><dd>{euros(tot.ttc, lang)}</dd></div>
            </dl>}
            {fini && <div className={s.fini} data-rang="fin"><strong>{fr ? 'Démonstration : rien n’a été enregistré.' : 'Demonstration: nothing has been saved.'}</strong><span>{fr ? 'Dans l’outil réel, ce geste enregistre le devis une fois et l’inscrit au journal.' : 'In the real tool, this gesture saves the quote once and writes it to the log.'}</span></div>}
          </>}
        </div>
        <div className={s.pied}>
          {complet && !fini && !perime && <div className={s.attache}><button ref={poignee} type="button" className={s.poignee} data-curseur={fr ? 'Tirer' : 'Pull'} aria-label={fr ? 'Tirer le dernier fil pour confirmer' : 'Pull the last thread to confirm'}
            onPointerDown={v => { v.currentTarget.setPointerCapture(v.pointerId); const x = e.current, r = boite.current!.getBoundingClientRect(), D = x.dernier; x.ecart = D ? [v.clientX - r.left - D.x[9], v.clientY - r.top - D.y[9]] : [0, 0]; bouge.current = false; saisir(v) }} onPointerMove={v => { if (e.current.prise) { bouge.current ||= Math.abs(v.movementX) + Math.abs(v.movementY) > 1; saisir(v) } }}
            onPointerUp={() => { e.current.prise = null }} onPointerCancel={() => { e.current.prise = null }}
            onClick={v => { if (!v.detail || !bouge.current) { if (reduit) confirmer(); else { e.current.auto = .01; e.current.eveil = 1 } } }}><Image src="/img/projets/penelope/navette-bois.webp" alt="" width={1216} height={456} sizes="150px" draggable={false} /></button></div>}
          <div className={s.actions}>
            {complet && !fini && <p>{!perime && (fr ? 'Plus aucun nœud. Tirez le dernier fil pour confirmer.' : 'No knots left. Pull the last thread to confirm.')} <Sablier key={cle} lang={lang} fin={() => setPerime(true)} /></p>}
            {manque && <p>{manque}</p>}
            {(devis || !tendu) && <button type="button" className={s.defaire} onClick={() => { setTendu(!tendu); setFini(false); setPerime(false); setChoix({}); jouer('pierre') }}>{tendu ? (fr ? 'Défaire' : 'Undo it all') : (fr ? 'Retisser' : 'Weave it again')}</button>}
          </div>
        </div>
      </div>
      <canvas ref={fils} className={s.fils} aria-hidden="true" />
      <p className="vh" aria-live="polite">{message ? message.join(' ') : fini ? (fr ? 'Démonstration : rien n’a été enregistré.' : 'Demonstration: nothing has been saved.') : complet ? (fr ? `Devis prêt pour ${client(qui!).prenom} ${client(qui!).nom}, ${euros(tot.ttc, lang)} toutes taxes comprises. À confirmer.` : `Quote ready for ${client(qui!).prenom} ${client(qui!).nom}, ${euros(tot.ttc, lang)} including VAT. To be confirmed.`) : manque || ''}</p>
    </div>
  )
}

function aiguille(g: CanvasRenderingContext2D, x: number, y: number, a: number) {
  g.save(); g.translate(x, y); g.rotate(a)
  g.shadowColor = 'rgb(30 22 4 / .35)'; g.shadowBlur = 5; g.shadowOffsetY = 9
  const d = g.createLinearGradient(0, -3, 0, 3); d.addColorStop(0, '#fbfcfb'); d.addColorStop(.45, '#aeb4b6'); d.addColorStop(1, '#5e6466'); g.fillStyle = d
  g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(-3, -3, 6, -2.6); g.lineTo(38, 0); g.lineTo(6, 2.6); g.quadraticCurveTo(-3, 3, -4, 0); g.fill(); g.restore()
}

/** Le bouton de confirmation ne vit que dix minutes. */
export function Sablier({ lang, fin }: { lang: Lang; fin?: () => void }) {
  const [r, setR] = useState(GARDE)
  useEffect(() => { const d = Date.now(), i = setInterval(() => { const x = Math.max(0, GARDE - Math.floor((Date.now() - d) / 1000)); setR(x); if (!x) { clearInterval(i); fin?.() } }, 1000); return () => clearInterval(i) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const t = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`
  return <span className={s.sablier}>{r ? (lang === 'fr' ? `Valable encore ${t}, une seule fois.` : `Valid for another ${t}, once only.`) : (lang === 'fr' ? 'Délai dépassé : modifiez la demande pour en obtenir un nouveau.' : 'Time is up: edit the request to get a new one.')}</span>
}
