'use client'
import { Canvas, useFrame, type CanvasProps } from '@react-three/fiber'
import { NeutralToneMapping } from 'three'
import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { surveiller } from '@/lib/gl'
import { bride, tenue, usePrefs, type Palier } from '@/lib/prefs'
import { surPlace } from '../Vie'
import s from './Scene.module.css'

/** Une erreur 3D ne casse jamais la page : on garde l'image de repli. */
class Garde extends Component<{ children: ReactNode; echec: () => void }> {
  state = { ko: false }
  static getDerivedStateFromError() { return { ko: true } }
  componentDidCatch(e: unknown) { console.error('Scène 3D arrêtée', e); this.props.echec() }
  render() { return this.state.ko ? null : this.props.children }
}

const DPR: Record<Palier, [number, number]> = { performance: [.6, 1], equilibre: [.85, 1.5], cinema: [1, 2] }

/** Baisse la définition quand la machine peine ; si cela ne suffit pas, change de palier, puis renonce à la 3D. Remonte quand tout va bien, deux fois plus patiemment après chaque baisse. Inactif si le visiteur a choisi « Équilibré » ou « Cinéma ». */
function Gouverneur({ setDpr }: { setDpr: (dpr: number) => void }) {
  const m = useRef({ somme: 0, n: 0, longues: 0, mesures: 0, lent: 0, bien: 0, patience: 3, dpr: 0 })
  const { palier, qualite, regler } = usePrefs()
  useEffect(() => { m.current = { somme: 0, n: 0, longues: 0, mesures: 0, lent: 0, bien: 0, patience: 3, dpr: Math.min(devicePixelRatio, DPR[palier][1]) }; setDpr(m.current.dpr) }, [palier, setDpr])
  useFrame(({ frameloop }, dt) => {
    // la vitesse ne se mesure que dans une animation suivie : en mouvement réduit, c'est une image par geste ; dans un onglet caché, Firefox en demande encore, de plus en plus rarement
    if (frameloop !== 'always' || document.hidden) return
    // une à trois images très longues de suite : l'onglet était caché, ou les nuanceurs se compilent ; davantage : la machine est lente
    const k = m.current; k.longues = dt > .5 ? k.longues + 1 : 0
    if (tenue(qualite) || (k.longues && k.longues < 4)) return
    k.somme += dt
    if (++k.n < 50 && k.somme < 3) return
    const reel = k.n / k.somme, ips = bride() ? reel * 2 : reel; k.somme = k.n = 0
    if (!k.mesures++) return // la première mesure sert à compiler : elle ne dit rien de la machine
    const max = Math.min(devicePixelRatio, DPR[palier][1]); k.bien = ips > 57 ? k.bien + 1 : 0
    if (k.bien >= k.patience && k.dpr < max) { k.bien = 0; k.dpr = Math.min(k.dpr * 1.15, max); setDpr(k.dpr) }
    if (ips > 42) return
    k.lent++; k.patience = Math.min(48, k.patience * 2)
    if (k.dpr > DPR[palier][0] + .05) { k.dpr = Math.max(DPR[palier][0], k.dpr * .82); setDpr(k.dpr) }
    else if (palier !== 'performance') regler({ palierAuto: palier === 'cinema' ? 'equilibre' : 'performance' })
    else if (reel < 14 && k.lent > 5) setTimeout(() => surPlace(() => regler({ webgl: false }))) // des ouvertures épinglées redeviennent plates ; hors de l'image en cours, qui a encore besoin de la page
  })
  return null
}

/** Signale la première image réellement affichée, une fois les ressources chargées. */
function Premiere({ pret }: { pret: () => void }) {
  const n = useRef(0)
  useFrame(() => { if (++n.current === 3) pret() })
  return null
}

type Props = Omit<CanvasProps, 'children' | 'frameloop' | 'dpr'> & {
  children: ReactNode
  /** ce que voit le visiteur avant, sans, ou à la place de la 3D : toujours une vraie image ou un vrai dessin */
  repli?: ReactNode
  /** description pour les lecteurs d'écran ; vide si la scène est décorative */
  etiquette?: string
  /** anime même en mouvement réduit (la scène doit alors gérer elle-même ce qui bouge) */
  toujours?: boolean
  quandPrete?: () => void
}

/** Toile 3D : montée avec la page, suspendue hors écran, réglée selon la machine, avec repli. Pour une scène plus bas, retarder son `import()`. Une seule par écran autant que possible. */
export function Scene({ children, repli, etiquette, toujours, quandPrete, className = '', gl, ...p }: Props) {
  const boite = useRef<HTMLDivElement>(null)
  const { webgl, palier, reduit, pret, couvert } = usePrefs(), toile = palier === 'performance' ? 'a' : 'b' // une toile neuve par type d'antialias
  const [visible, setVisible] = useState(false), [prete, setPrete] = useState('')
  // un état, pas le setDpr de la toile : appelé en pleine image, celui-ci efface le décentrement de l'objectif, et chaque rendu React remettrait le maximum
  const [dpr, setDpr] = useState(0)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '5%' })
    io.observe(boite.current!)
    return () => io.disconnect()
  }, [])
  const active = pret && webgl
  return (
    <div ref={boite} className={`${s.scene} ${className}`} {...(etiquette ? { role: 'img', 'aria-label': etiquette } : { 'aria-hidden': true })}>
      {repli && <div className={s.repli} data-cache={active && prete === toile ? '' : undefined}>{repli}</div>}
      {active && (
        <Garde echec={() => setPrete('')}>
          <Canvas key={toile} frameloop={!visible || couvert ? 'never' : reduit && !toujours ? 'demand' : 'always'} dpr={dpr || DPR[palier][1]} onCreated={({ gl }) => {
              gl.toneMapping = NeutralToneMapping
              // la carte graphique peut reprendre son contexte à tout moment : l'image de repli revient le temps qu'il faut
              const c = gl.domElement; surveiller(c); c.addEventListener('webglcontextlost', () => { if (c.isConnected) { c.style.visibility = 'hidden'; setPrete('') } })
            }}
            gl={{ antialias: palier !== 'performance', alpha: true, powerPreference: 'high-performance', stencil: false, ...(typeof gl === 'object' ? gl : {}) }} {...p}>
            <Suspense fallback={null}>
              {children}
              <Premiere pret={() => { setPrete(toile); quandPrete?.() }} />
            </Suspense>
            <Gouverneur setDpr={setDpr} />
          </Canvas>
        </Garde>
      )}
    </div>
  )
}
