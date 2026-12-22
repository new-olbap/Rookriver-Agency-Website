'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as T from 'three'
import { suivre } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import flacon from './flacon.json'
import type { Lentille } from './lentille'
import { notes } from './notes'
import * as G from './nuanceurs'
import { cadrer, Z_LAMPE, Z_MUR } from './optique'

const MODELE = '/models/projets/eclat/flacon.glb', ZONE = [32, 18], F = 96

/** Ce que la page et la scène se disent à chaque image, sans passer par React. */
export type Etat = {
  /** lampe : position et destination, dans son plan (cm) */
  x: number; y: number
  /** rotation du flacon et son élan, concentration du parfum, puissance de la lampe, plongée dans le verre */
  rot: number; vr: number; dens: number; feu: number; plonge: number
  note: number; jour: boolean; calme: number
  lentilles: (Lentille | null)[]; version: number
  titre: HTMLElement | null
  /** place du titre sur le mur : x, y (cm) puis échelles */
  mur: [number, number, number, number]
  /** décentrement horizontal : le flacon se tient devant le montant du L */
  cx: number
  fixe: boolean
  reveiller?: () => void
  chaqueImage?: (dt: number) => void
}

export function Flacon({ etat }: { etat: RefObject<Etat> }) {
  const { scene } = useGLTF(MODELE, false, true), gl = useThree(s => s.gl), taille = useThree(s => s.size), camera = useThree(s => s.camera), reveiller = useThree(s => s.invalidate)
  const palier = usePrefs(p => p.palier), tourne = useRef<T.Group>(null), penche = useRef({ x: 0, z: 0, vx: 0, vz: 0, r: 0 })

  const o = useMemo(() => {
    const cote = palier === 'cinema' ? 2048 : 1024
    const pellicule = new T.WebGLRenderTarget(cote, cote * ZONE[1] / ZONE[0], { samples: palier === 'performance' ? 0 : 4, type: T.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter })
    const facettes = new T.DataTexture(new Float32Array(F * F * 3 * 2), F, F * 3, T.RGFormat, T.FloatType)
    const mot = new T.CanvasTexture(document.createElement('canvas')); mot.colorSpace = T.NoColorSpace
    const U: Record<string, T.IUniform> = {
      uPl: { value: flacon.plans.map(p => new T.Vector4(...p as [number, number, number, number])) }, uL: { value: new T.Vector3(0, 13, Z_LAMPE) }, uCam: { value: new T.Vector3() }, uR: { value: new T.Vector2(1, 0) }, uN: { value: new T.Vector2() },
      uTa: { value: new T.Vector3() }, uAmb: { value: new T.Vector3() }, uMr: { value: new T.Vector4() }, uC: { value: pellicule.texture }, uM: { value: mot }, uF: { value: facettes },
      uK: { value: 0 }, uJ: { value: 0 }, uDens: { value: 1 }, uMurD: { value: 26 }, uEcrD: { value: 2 }, uZone: { value: new T.Vector2(...ZONE) }, uTps: { value: 0 },
      uFen: { value: notes.map(({ taille: t }) => new T.Vector4(t.larg, t.bas, t.haut)) },
    }
    const m = (vertexShader: string, fragmentShader: string, u = {}, p: T.ShaderMaterialParameters = {}) => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader, fragmentShader, uniforms: { ...U, ...u }, ...p })
    const plus: T.ShaderMaterialParameters = { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthTest: false, depthWrite: false, transparent: true, side: T.DoubleSide }
    const M: Record<string, T.ShaderMaterial> = {
      verre: m(G.sommet, G.verre, { uGivre: { value: 0 } }), givre: m(G.sommet, G.verre, { uGivre: { value: 1 } }),
      metal: m(G.sommet, G.metal, { uCreux: { value: 0 } }), creux: m(G.sommet, G.metal, { uCreux: { value: 1 } }),
      table: m(G.sommetTable, G.solTable), lampe: m(G.sommetLampe, G.lampe, {}, plus),
    }
    // les rayons : une grille par pan taillé, dessinée trois fois (rouge, vert, bleu) dans la pellicule
    const pluie = new T.Scene(), rayons = notes.map((n, k) => {
      const g = new T.InstancedBufferGeometry(); g.instanceCount = 3
      const r = new T.Mesh(g, m(G.sommetRayon, G.rayon, { uA: { value: new T.Vector2(0, k * Math.PI / 3) }, uAn: { value: n.taille.a }, uVie: { value: 0 }, uVit: { value: n.vit }, uForce: { value: 0 }, uTexel: { value: (ZONE[0] / cote) ** 2 } }, plus))
      r.frustumCulled = r.visible = false; pluie.add(r); return r
    })
    return { pellicule, facettes, mot, U, M, pluie, rayons, version: -1 }
  }, [palier])

  useEffect(() => {
    scene.traverse(x => { const m = x as T.Mesh; if (m.isMesh) { const nom = (m.material as T.Material).name; m.material = o.M[nom] ?? m.material; o.M[nom] && (o.M[nom].name = nom) } })
    return () => { o.pellicule.dispose(); o.facettes.dispose(); o.mot.dispose(); Object.values(o.M).forEach(m => m.dispose()); o.rayons.forEach(r => { r.geometry.dispose(); (r.material as T.Material).dispose() }) }
  }, [scene, o])

  // les images de repli et les découpes sont photographiées dans la scène : voir assets-src/projets/eclat/photos.mjs
  useEffect(() => { if (process.env.NODE_ENV === 'development') Object.assign(window, { eclat: { etat: etat.current, M: o.M, reveiller, cadrer } }) }, [etat, o, reveiller])

  useEffect(() => { const e = etat.current; e.reveiller = reveiller; reveiller(); return () => { e.reveiller = undefined } }, [etat, reveiller, o])

  // le titre du mur, relu par le verre : ses lettres se réfractent dans le flacon
  useEffect(() => {
    const el = etat.current.titre; if (!el) return
    document.fonts.ready.then(() => {
      const c = o.mot.image as HTMLCanvasElement, x = c.getContext('2d')!, st = getComputedStyle(el); c.width = 1024; c.height = 320
      x.font = `${st.fontWeight} 200px ${st.fontFamily}`; const t = el.dataset.mot!
      x.setTransform(1024 / x.measureText(t).width, 0, 0, 1.6, 0, 320); x.fillStyle = '#fff'; x.fillText(t, 0, 0); o.mot.needsUpdate = true; reveiller() // 320 px = 1 cadratin
    })
  }, [o, etat, reveiller])

  useFrame((s, dt0) => {
    const e = etat.current, dt = Math.min(dt0, .05), { U, rayons } = o, n = notes[e.note], k = cadrer(taille.width, taille.height, e.cx, e.plonge)
    e.chaqueImage?.(dt)
    if (o.version !== e.version) { o.version = e.version; e.lentilles.forEach((l, i) => l && poser(l, i)) }

    camera.position.set(0, k.y, k.z); camera.updateMatrixWorld()
    camera.projectionMatrix.set(2 * k.f / k.w, 0, -2 * k.cx / k.w, 0, 0, 2 * k.f / k.h, -2 * k.cy / k.h, 0, 0, 0, -1.004, -1.2, 0, 0, -1, 0); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    U.uCam.value.copy(camera.position)

    U.uL.value.set(e.x, e.y, Z_LAMPE); U.uTps.value = s.clock.elapsedTime
    U.uR.value.set(Math.cos(e.rot), Math.sin(e.rot)); tourne.current!.rotation.y = e.rot
    // le liquide : une nappe qui penche avec l'élan du flacon, puis se calme
    const w = penche.current, acc = (e.rot - w.r) / Math.max(dt, .001); w.r = e.rot
    w.vx += (-w.x * 60 - w.vx * 2.6 + acc * 1.6) * dt; w.x += w.vx * dt; w.vz += (-w.z * 52 - w.vz * 2.4 + acc * 1.1) * dt; w.z += w.vz * dt
    U.uN.value.set(Math.max(-.3, Math.min(.3, w.x)), Math.max(-.3, Math.min(.3, w.z)))

    U.uDens.value = e.dens; U.uJ.value = e.fixe ? +e.jour : suivre(U.uJ.value, +e.jour, 6, dt); const j = U.uJ.value, mix = (a: number, b: number) => a + (b - a) * j
    U.uTa.value.set(mix(.2, .74), mix(.1, .66), mix(.052, .54)); U.uAmb.value.set(mix(.16, .5), mix(.08, .45), mix(.04, .38)); U.uK.value = mix(120, 110) * e.feu; U.uMurD.value = mix(26, 1.3); U.uEcrD.value = mix(1.7, 9)
    U.uMr.value.set(...e.mur)
    rayons.forEach((r, i) => {
      const u = (r.material as T.ShaderMaterial).uniforms
      u.uA.value.x = i * Math.PI / 3 + e.rot; u.uVie.value = e.fixe ? 0 : notes[i].vie * e.calme
      // un pan qui se détourne de la lampe s'éteint, sinon ses éclats brouillent le mot du voisin
      const face = T.MathUtils.smoothstep(Math.cos(u.uA.value.x), .55, .97); u.uForce.value = n.force * e.feu * mix(1, .3) * face; r.visible = face > 0 && !!e.lentilles[i]
    })
    const avant = gl.getRenderTarget(), alpha = gl.getClearAlpha()
    gl.setClearAlpha(1); gl.setRenderTarget(o.pellicule); gl.clear(); gl.render(o.pluie, camera); gl.setRenderTarget(avant); gl.setClearAlpha(alpha)
  }, -1)

  /** charge un relief calculé : ses sommets pour les rayons, ses pentes pour l'œil */
  const poser = (l: Lentille, i: number) => {
    const g = o.rayons[i].geometry as T.InstancedBufferGeometry, b = new T.InterleavedBuffer(l.points, 4), { nx, ny, m } = l.taille, v = m + 1
    g.setAttribute('position', new T.InterleavedBufferAttribute(b, 2, 0)); g.setAttribute('pente', new T.InterleavedBufferAttribute(b, 2, 2)); g.setIndex(new T.BufferAttribute(l.index, 1))
    const d = o.facettes.image.data as Float32Array
    for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
      const a = (x + .5) / F * nx, c = (y + .5) / F * ny, s = (((c | 0) * nx + (a | 0)) * v * v + Math.round((c % 1) * m) * v + Math.round((a % 1) * m)) * 4, t = ((i * F + y) * F + x) * 2
      d[t] = l.points[s + 2]; d[t + 1] = l.points[s + 3]
    }
    o.facettes.needsUpdate = true
  }

  return <>
    <mesh material={o.M.table} rotation-x={-Math.PI / 2} position={[0, 0, Z_MUR + 40]}><planeGeometry args={[220, 80]} /></mesh>
    <group ref={tourne}><primitive object={scene} /></group>
    <Lampe materiau={o.M.lampe} etat={etat} />
  </>
}

function Lampe({ materiau, etat }: { materiau: T.ShaderMaterial; etat: RefObject<Etat> }) {
  const m = useRef<T.Mesh>(null)
  useFrame(() => { m.current!.position.set(etat.current.x, etat.current.y, Z_LAMPE); m.current!.visible = etat.current.feu > .02 })
  return <mesh ref={m} material={materiau} renderOrder={5} frustumCulled={false}><planeGeometry args={[2, 2]} /></mesh>
}
useGLTF.preload(MODELE, false, true)
