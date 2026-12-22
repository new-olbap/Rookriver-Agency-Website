'use client'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, MeshStandardMaterial, Quaternion, Vector3 } from 'three'
import type { Plan } from '@/components/tour/cadrage'
import { creerEtat, type Etat } from '@/components/tour/etat'
import Vue from '@/components/tour/Vue'
import type { IdFonction } from '@/content/tarifs'
import { suivre } from '@/lib/mouvement'
import { reduit } from '@/lib/prefs'
import type { Simulation } from './Chantier'

type P3 = [number, number, number]
const matieres = {
  fer: new MeshStandardMaterial({ color: '#1b2320', metalness: .7, roughness: .5 }), bois: new MeshStandardMaterial({ color: '#7a5236', roughness: .8, side: DoubleSide }),
  toile: new MeshStandardMaterial({ color: '#dd6f4a', roughness: .85, side: DoubleSide }), clair: new MeshStandardMaterial({ color: '#eef4f0', roughness: .8, side: DoubleSide }), feu: new MeshStandardMaterial({ color: '#ffb45e', emissive: '#ff8a2a', emissiveIntensity: 1.6 }),
}
const Barre = ({ a, b, r = .035, m = 'fer' }: { a: P3; b: P3; r?: number; m?: keyof typeof matieres }) => {
  const A = new Vector3(...a), B = new Vector3(...b), d = B.clone().sub(A), l = d.length()
  return <mesh material={matieres[m]} position={A.add(B).multiplyScalar(.5)} quaternion={new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize())}><cylinderGeometry args={[r, r, l, 8]} /></mesh>
}
const triangle = (() => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([-.17, 0, 0, .17, 0, 0, 0, -.46, .05], 3)); g.computeVertexNormals(); return g })()
/** Coque de barque : une grille tendue entre la quille et le plat-bord. */
const coque = (() => {
  const p: number[] = [], ix: number[] = [], N = 14, K = 8
  for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) { const t = i / N * 2 - 1, a = j / K * Math.PI, l = .34 * (1 - t ** 4) ** .8, h = .3 * (1 - .55 * t * t); p.push(t, .17 + .12 * t * t - Math.sin(a) ** .7 * h, Math.cos(a) * l) }
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const q = i * (K + 1) + j; ix.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1) }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g
})()

/** Une pièce se pose en ligne droite, et se retire de même. `flotte` : elle suit le niveau du lac. */
function Pose({ ici, etat, flotte, children }: { ici: boolean; etat: Etat; flotte?: number; children: ReactNode }) {
  const g = useRef<Group>(null), k = useRef(0)
  useFrame((s, dt) => {
    k.current = reduit() ? +ici : suivre(k.current, +ici, 5, dt); const o = g.current!, y = etat.u.uNiveau.value; o.visible = k.current > .01
    o.position.y = (flotte == null ? 0 : y + (reduit() ? 0 : Math.sin(s.clock.elapsedTime * 1.1 + flotte) * .035)) - (1 - k.current) * 1.6
    if (flotte != null && !reduit()) o.rotation.z = Math.sin(s.clock.elapsedTime * .8 + flotte) * .025
  })
  return <group ref={g} visible={false}>{children}</group>
}
const Barque = ({ p, k = 1, a = 0, voile }: { p: P3; k?: number; a?: number; voile?: boolean }) => (
  <group position={p} scale={k} rotation-y={a}>
    <mesh geometry={coque} material={matieres.bois} />
    <mesh material={matieres.bois} position={[.2, .1, 0]}><boxGeometry args={[.16, .04, .58]} /></mesh>
    {voile && <><Barre a={[-.1, 0, 0]} b={[-.1, 1.7, 0]} r={.022} /><mesh material={matieres.clair} geometry={voileG} /></>}
  </group>
)
const voileG = (() => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([-.06, 1.62, 0, -.06, .38, 0, .85, .42, .16], 3)); g.computeVertexNormals(); return g })()

/** Ils tournent au-dessus de la couronne, à l'écart des prix et des noms d'étages. */
function Oiseaux({ etat }: { etat: Etat }) {
  const g = useRef<Group>(null)
  useFrame(s => { const t = reduit() ? 3 : s.clock.elapsedTime; g.current!.children.forEach((o, i) => { const a = t * (.32 + i * .03) + i * 1.4, r = 1.2 + (i % 3) * .4; o.position.set(Math.cos(a) * r, 9.4 + etat.ouverture[0] + etat.ouverture[1] + (i % 4) * .16 + Math.sin(t + i) * .1, Math.sin(a) * r); o.rotation.y = -a; const f = Math.sin(t * 7 + i * 2) * .5 + .15; o.children[0].rotation.z = f; o.children[1].rotation.z = Math.PI - f }) })
  return <group ref={g}>{[0, 1, 2, 3, 4, 5].map(i => <group key={i}>{[0, 1].map(k => <mesh key={k} geometry={aile} material={matieres.fer} />)}</group>)}</group>
}
const aile = (() => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([0, 0, .08, 0, 0, -.08, .36, .02, -.05], 3)); g.setIndex([0, 1, 2, 2, 1, 0]); g.computeVertexNormals(); return g })()

/** Ce que chaque fonction choisie pose autour de la tour. */
function Objets({ etat, avec }: { etat: Etat; avec: IdFonction[] }) {
  const a = (f: IdFonction) => avec.includes(f), corde = (k: number): P3 => [(1 - k) ** 2 * -1.35 + 2 * k * (1 - k) * -2.3 + k * k * -3.6, (1 - k) ** 2 * 5.2 + 2 * k * (1 - k) * 2.9 + k * k * 1.7, .7 + k * 1.1]
  return <>
    <Pose ici={a('seo')} etat={etat} flotte={0}>{[[1.7, 9.4], [1.25, 7.8], [.85, 6.3], [.5, 4.9], [.2, 3.7]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><mesh material={matieres.toile} position-y={.06}><coneGeometry args={[.13, .34, 10]} /></mesh><mesh material={matieres.feu} position-y={.26}><octahedronGeometry args={[.055]} /></mesh></group>)}</Pose>
    <Pose ici={a('reservation')} etat={etat} flotte={2}><Barque p={[3.7, 0, 2]} k={.95} a={.5} voile /></Pose>
    <Pose ici={a('comptes')} etat={etat} flotte={4}><Barque p={[-3.3, 0, 1.6]} k={.55} a={.25} /><Barque p={[-3, 0, 2.6]} k={.55} a={.2} /><Barque p={[-2.5, 0, 3.6]} k={.55} a={.3} /></Pose>
    <Pose ici={a('paiement')} etat={etat}>{Array.from({ length: 9 }, (_, i) => <mesh key={i} material={matieres.bois} position={[2.45 + i * .17, .6, 1.1]}><boxGeometry args={[.145, .05, .8]} /></mesh>)}{[2.8, 3.8].flatMap(x => [.75, 1.45].map(z => <Barre key={x + '' + z} a={[x, -.6, z]} b={[x, .95, z]} r={.05} />))}</Pose>
    <Pose ici={a('cms')} etat={etat}><Barre a={[-2.5, .3, 2]} b={[-1, 3.7, 1.35]} m="bois" /><Barre a={[-2.15, .3, 2.15]} b={[-.72, 3.7, 1.5]} m="bois" />{Array.from({ length: 11 }, (_, i) => { const k = (i + 1) / 12; return <Barre key={i} a={[-2.5 + 1.5 * k, .3 + 3.4 * k, 2 - .65 * k]} b={[-2.15 + 1.43 * k, .3 + 3.4 * k, 2.15 - .65 * k]} r={.022} m="bois" /> })}</Pose>
    <Pose ici={a('multilingue')} etat={etat}>{Array.from({ length: 10 }, (_, i) => <Barre key={i} a={corde(i / 10)} b={corde((i + 1) / 10)} r={.014} />)}<Barre a={[-3.6, -.6, 1.8]} b={[-3.6, 1.85, 1.8]} r={.045} />{[.12, .27, .42, .57, .72, .87].map((k, i) => <mesh key={k} geometry={triangle} material={i % 2 ? matieres.clair : matieres.toile} position={corde(k)} rotation-z={.45} />)}</Pose>
    <Pose ici={a('maintenance')} etat={etat}><mesh material={matieres.toile} position={[1.35, 4.3, 1.2]} rotation-y={.8}><boxGeometry args={[.9, .4, .36]} /></mesh><Barre a={[1.02, 4.4, 1.5]} b={[1.02, 5.5, 1.35]} r={.014} /><Barre a={[1.68, 4.4, .9]} b={[1.6, 5.5, .8]} r={.014} /></Pose>
    <Pose ici={a('tableau')} etat={etat}><mesh material={matieres.clair} position={[2.7, 1.1, 2.4]}><boxGeometry args={[.22, 3.2, .06]} /></mesh>{Array.from({ length: 12 }, (_, i) => <mesh key={i} material={matieres.fer} position={[i % 4 ? 2.745 : 2.7, .5 + i * .18, 2.44]}><boxGeometry args={[i % 4 ? .12 : .22, .035, .01]} /></mesh>)}</Pose>
    <Pose ici={a('animations')} etat={etat}><Oiseaux etat={etat} /></Pose>
  </>
}

/** La vraie tour. Toutes les valeurs viennent de la simulation partagée avec le dessin vectoriel. */
export default function Monde3D({ sim, plan, avec, etiquette, quandPrete }: { sim: RefObject<Simulation>; plan: RefObject<Plan>; avec: IdFonction[]; etiquette: string; quandPrete: () => void }) {
  const etat = useMemo(creerEtat, []), lueur = useMemo(() => new Color(), [])
  const image = (_: number, dt: number) => {
    const s = sim.current, u = etat.u
    u.uFront.value = s.front; u.uChaud.value = s.chaud; u.uPoli.value = s.poli; u.uAge.value = s.age
    u.uNu.value.setRGB(...s.nu); u.uBrun.value.setRGB(...s.brun); etat.lueur.lerp(lueur.set(s.lueur), Math.min(1, dt * 3))
    etat.ouverture[0] = s.ouv[0]; etat.ouverture[1] = s.ouv[1]
  }
  return <Vue {...{ etat, plan, image, etiquette, quandPrete }} vitesse={1e3} immediat><Objets etat={etat} avec={avec} /></Vue>
}
