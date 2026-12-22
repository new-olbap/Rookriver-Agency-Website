'use client'
import { useTexture } from '@react-three/drei'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BackSide, Group, Mesh, MeshBasicMaterial, NoColorSpace, PointLight, type Texture } from 'three'
import { useModele } from '@/lib/modele'
import { jouer } from '@/lib/son'
import { usePrefs } from '@/lib/prefs'
import type { Etat } from './etat'
import { courant, cuivre, fer, grain, trame as nus } from './matieres'
import { Patine } from './patine'
import { aplatir } from './geometrie'
import { MODELE, textures } from './actifs'
import { chute, Salle } from './Salles'

const PIECES = ['base', 'A', 'B', 'C', 'couronne'] as const
/** hauteur des quatre planchers qui s'ouvrent */
export const PLANCHERS = [2.2, 3.9, 5.6, 7.3] as const

/** La tour de cuivre. Chaque étage est une pièce qui se soulève ; toucher le cuivre le mouille, et l'eau laisse sa trace. */
export function Tour({ etat, patine, ombres, tactile = true, salles = true, trame, quandTouche }: { etat: Etat; patine: Patine; ombres: boolean; tactile?: boolean; salles?: boolean; /** montre les triangles sous etat.u.uCoupe */ trame?: boolean; quandTouche?: () => void }) {
  const { scene } = useModele(MODELE)
  const fines = usePrefs(p => p.palier) === 'cinema'
  const [normales, masques] = useTexture(textures(fines), t => { for (const x of t as unknown as Texture[]) { x.colorSpace = NoColorSpace; x.flipY = false; x.anisotropy = 8; x.needsUpdate = true } })
  const { gl } = useThree()
  const racine = useRef<Group>(null), groupes = useRef<(Group | null)[]>([]), nappes = useRef<(Mesh | null)[]>([]), lampe = useRef<PointLight>(null)

  const mat = useMemo(() => ({ cuivre: cuivre(etat, normales, masques), fer: fer(etat), eau: courant(etat), lueur: new MeshBasicMaterial({ color: '#ff9a45', side: BackSide }), nu: nus(etat, '#0b2320', .5), nuFer: nus(etat, '#7c3c20', .7) }), [etat, normales, masques])
  const pieces = useMemo(() => PIECES.map(nom => ({ nom, coque: aplatir(scene.getObjectByName('coque_' + nom) as Mesh), fer: aplatir(scene.getObjectByName('fer_' + nom) as Mesh), eau: aplatir(scene.getObjectByName('eau_' + nom) as Mesh) })), [scene])
  const chutes = useMemo(() => PLANCHERS.map((z, i) => chute(pieces[i + 1].eau, z)), [pieces])
  useEffect(() => { etat.u.uPatine.value = patine.tex; etat.u.uGrain.value = grain(); gl.shadowMap.needsUpdate = true }, [etat, patine, gl])
  useEffect(() => () => { Object.values(mat).forEach(m => m.dispose()); pieces.forEach(p => { p.coque.dispose(); p.fer.dispose(); p.eau.dispose() }) }, [mat, pieces])

  useFrame((s, dt) => {
    etat.u.uT.value = s.clock.elapsedTime; etat.u.uDebit.value = Math.sqrt(etat.vanne)
    patine.pas(dt)
    racine.current!.rotation.y = etat.tour
    let y = 0, max = 0
    groupes.current.forEach((g, i) => {
      if (!g) return
      const o = i ? etat.ouverture[i - 1] : 0, n = nappes.current[i - 1]
      if (n) { n.visible = o > .02; n.position.y = y + PLANCHERS[i - 1]; n.scale.y = Math.max(o, .001) }
      if (o > max) { max = o; lampe.current!.position.set(-.5, y + PLANCHERS[i - 1] + 1.35, 1.25) }
      y += o; g.position.y = y
    })
    lampe.current!.intensity = max * 7
    // le soir, on voit de la lumière par les meurtrières
    mat.lueur.visible = etat.u.uFront.value > 7; mat.lueur.color.copy(etat.lueur).multiplyScalar(.05 + etat.u.uNuit.value * 1.7 * (1 + Math.sin(etat.u.uT.value * 2.3) * .03))
    if (max > .01) gl.shadowMap.needsUpdate = true
  })

  const dernier = useRef(0)
  const toucher = (e: ThreeEvent<PointerEvent>) => {
    if (!tactile || e.object.userData.fer) return
    e.stopPropagation()
    const p = e.object.worldToLocal(e.point.clone()); if (p.y > etat.u.uFront.value || e.point.y < etat.u.uNiveau.value) return
    patine.mouiller(Math.atan2(p.x, p.z) / (Math.PI * 2) + .5, p.y / 9.2, e.type === 'pointerdown' ? 7 : 3.2, e.type === 'pointerdown' ? 1.1 : .32)
    if (e.type === 'pointerdown') { jouer('cuivre', e.point.x / 8); quandTouche?.() }
    const t = performance.now(); if (t - dernier.current > 260) { dernier.current = t; jouer('goutte', e.point.x / 8); quandTouche?.() }
  }
  return (
    <group ref={racine} onPointerMove={toucher} onPointerDown={toucher}>
      {pieces.map((p, i) => (
        <group key={p.nom} ref={g => { groupes.current[i] = g }}>
          <mesh geometry={p.coque} material={mat.cuivre} castShadow={ombres} receiveShadow={ombres} />
          <mesh geometry={p.fer} material={mat.fer} castShadow={ombres} userData={{ fer: true }} raycast={() => null} />
          <mesh geometry={p.eau} material={mat.eau} renderOrder={3} raycast={() => null} />
          {trame && <><mesh geometry={p.coque} material={mat.nu} renderOrder={5.6} raycast={() => null} /><mesh geometry={p.fer} material={mat.nuFer} renderOrder={5.6} raycast={() => null} /></>}
          {i > 0 && i < 4 && !trame && <mesh material={mat.lueur} position-y={PLANCHERS[i - 1] + .86} raycast={() => null}><cylinderGeometry args={[1.15, 1.15, 1.66, 8, 1, true, Math.PI / 8]} /></mesh>}
          {salles && !trame && i < 4 && <group position-y={PLANCHERS[i]}><Salle i={i as 0 | 1 | 2 | 3} etat={etat} eau={mat.eau} /></group>}
        </group>
      ))}
      {chutes.map((g, i) => <mesh key={i} ref={m => { nappes.current[i] = m }} geometry={g} material={mat.eau} renderOrder={5.5} visible={false} raycast={() => null} />)}
      <pointLight ref={lampe} color="#ffc48a" intensity={0} distance={5} decay={1.6} />
    </group>
  )
}

