'use client'
import { Canvas, useFrame, useThree, type CanvasProps } from '@react-three/fiber'
import { NeutralToneMapping } from 'three'
import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { surveiller } from '@/lib/gl'
import { usePrefs, type Palier } from '@/lib/prefs'
import s from './Scene.module.css'

/** Une erreur 3D ne casse jamais la page : on garde l'image de repli. */
class Garde extends Component<{ children: ReactNode; echec: () => void }> {
  state = { ko: false }
  static getDerivedStateFromError() { return { ko: true } }
  componentDidCatch(e: unknown) { console.error('Scène 3D arrêtée', e); this.props.echec() }
  render() { return this.state.ko ? null : this.props.children }
}

const DPR: Record<Palier, [number, number]> = { performance: [.6, 1], equilibre: [.85, 1.5], cinema: [1, 2] }

/** Baisse la définition quand la machine peine ; si cela ne suffit pas, change de palier, puis renonce à la 3D. Remonte quand tout va bien, deux fois plus patiemment après chaque baisse. Inactif si le visiteur a choisi lui-même. */
function Gouverneur() {
  const setDpr = useThree(t => t.setDpr), m = useRef({ somme: 0, n: -60, lent: 0, bien: 0, patience: 3, dpr: 0 })
  const { palier, qualite, regler } = usePrefs()
  // les soixante premières images servent à compiler : elles ne disent rien de la machine
  useEffect(() => { m.current = { somme: 0, n: -60, lent: 0, bien: 0, patience: 3, dpr: Math.min(devicePixelRatio, DPR[palier][1]) }; setDpr(m.current.dpr) }, [palier, setDpr])
  useFrame((_, dt) => {
    if (qualite !== 'auto' || dt > .5) return
    const k = m.current; if (++k.n <= 0) return
    k.somme += dt
    if (k.n < 50) return
    const ips = k.n / k.somme; k.somme = k.n = 0
    const max = Math.min(devicePixelRatio, DPR[palier][1]); k.bien = ips > 57 ? k.bien + 1 : 0
    if (k.bien >= k.patience && k.dpr < max) { k.bien = 0; k.dpr = Math.min(k.dpr * 1.15, max); setDpr(k.dpr) }
    if (ips > 42) return
    k.lent++; k.patience = Math.min(48, k.patience * 2)
    if (k.dpr > DPR[palier][0] + .05) { k.dpr = Math.max(DPR[palier][0], k.dpr * .82); setDpr(k.dpr) }
    else if (palier !== 'performance') regler({ palierAuto: palier === 'cinema' ? 'equilibre' : 'performance' })
    else if (ips < 14 && k.lent > 5) regler({ webgl: false })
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
  /** monte la scène dès le départ au lieu d'attendre qu'elle approche de l'écran */
  immediat?: boolean
  /** anime même en mouvement réduit (la scène doit alors gérer elle-même ce qui bouge) */
  toujours?: boolean
  quandPrete?: () => void
}

/** Toile 3D : chargée à l'approche, suspendue hors écran, réglée selon la machine, avec repli. Une seule par écran autant que possible. */
export function Scene({ children, repli, etiquette, immediat, toujours, quandPrete, className = '', gl, ...p }: Props) {
  const boite = useRef<HTMLDivElement>(null)
  const { webgl, palier, reduit, pret, couvert } = usePrefs(), toile = palier === 'performance' ? 'a' : 'b' // une toile neuve par type d'antialias
  const [proche, setProche] = useState(!!immediat), [visible, setVisible] = useState(false), [prete, setPrete] = useState('')
  useEffect(() => {
    const a = new IntersectionObserver(([e]) => { if (e.isIntersecting) setProche(true) }, { rootMargin: '80%' })
    const b = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '5%' })
    a.observe(boite.current!); b.observe(boite.current!)
    return () => { a.disconnect(); b.disconnect() }
  }, [])
  const active = pret && webgl && proche
  return (
    <div ref={boite} className={`${s.scene} ${className}`} {...(etiquette ? { role: 'img', 'aria-label': etiquette } : { 'aria-hidden': true })}>
      {repli && <div className={s.repli} data-cache={active && prete === toile ? '' : undefined}>{repli}</div>}
      {active && (
        <Garde echec={() => setPrete('')}>
          <Canvas key={toile} frameloop={!visible || couvert ? 'never' : reduit && !toujours ? 'demand' : 'always'} dpr={DPR[palier][1]} onCreated={({ gl }) => {
              gl.toneMapping = NeutralToneMapping
              // la carte graphique peut reprendre son contexte à tout moment : l'image de repli revient le temps qu'il faut
              const c = gl.domElement; surveiller(c); c.addEventListener('webglcontextlost', () => { if (c.isConnected) { c.style.visibility = 'hidden'; setPrete('') } })
            }}
            gl={{ antialias: palier !== 'performance', alpha: true, powerPreference: 'high-performance', stencil: false, ...(typeof gl === 'object' ? gl : {}) }} {...p}>
            <Suspense fallback={null}>
              {children}
              <Premiere pret={() => { setPrete(toile); quandPrete?.() }} />
            </Suspense>
            <Gouverneur />
          </Canvas>
        </Garde>
      )}
    </div>
  )
}
