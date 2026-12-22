'use client'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, Vector3 } from 'three'
import { useModele } from '@/lib/modele'
import { lisser, suivre } from '@/lib/mouvement'
import { reduit } from '@/lib/prefs'
import type { Etat } from './etat'
import { aplatir } from './geometrie'
import { greffer } from './matieres'
import { MODELE_SALLES } from './actifs'

const TAU = Math.PI * 2

/** Une seule matière pour tous les mécanismes : teinte et occlusion dans les sommets, l'alpha dit la rugosité et si c'est du métal. */
const matiere = (e: Etat) => greffer(new MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 1, envMapIntensity: 1.1 }), e, 'rr-salle', {
  map: 'float cA=1.;', couleur: 'cA=vColor.a;diffuseColor.a=1.;',
  rugueux: 'roughnessFactor=clamp(cA<.5?cA*2.:cA*2.-1.,.06,1.);', metal: 'metalnessFactor=step(.5,cA);',
})

/** Mécanisme d'un étage. `ouvert` va de 0 à 1 : fermé, il ne coûte rien. */
export function Salle({ i, etat, eau }: { i: 0 | 1 | 2 | 3; etat: Etat; eau: MeshStandardMaterial }) {
  const { scene } = useModele(MODELE_SALLES)
  const ref = useRef<Group>(null), godets = useRef<InstancedMesh>(null)
  const { racine, p, repos, mat } = useMemo(() => {
    const mat = matiere(etat), racine = new Group(), p: Record<string, Mesh> = {}, repos: Record<string, Vector3> = {}
    for (const o of scene.children) if (o.name.startsWith('ABCD'[i] + '_')) {
      const v: number[] = o.userData.pivot, c = new Mesh(aplatir(o as Mesh, v), mat)
      c.position.fromArray(v); c.castShadow = c.receiveShadow = true; c.raycast = () => null
      p[o.name] = c; repos[o.name] = c.position.clone(); if (o.name !== 'A_godet') racine.add(c)
    }
    const verre = p.B_verre
    if (verre) { verre.material = new MeshStandardMaterial({ color: '#dff5ee', transparent: true, opacity: .22, roughness: .03, metalness: 0, envMapIntensity: 2.4 }); verre.castShadow = false }
    if (p.B_tiroir) { p.B_meuble.add(p.B_tiroir); p.B_tiroir.add(p.B_fiche) }
    return { racine, p, repos, mat }
  }, [scene, etat, i])
  const lame = useMemo(() => i ? null : nappe(), [i]), roue = useRef(0), nappeRef = useRef<Mesh>(null)

  useFrame((s, dt) => {
    const o = etat.ouverture[i], g = ref.current!; g.visible = o > .02; if (!g.visible) return
    g.rotation.y = -etat.tour * .82
    const t = reduit() ? 0 : s.clock.elapsedTime
    if (i === 0) {
      // rapports exacts : 24, 16 et 22 dents ; la phase met chaque dent en face d'un creux
      // en mouvement réduit, la roue suit la main sur la vanne et ne tourne pas seule
      const a = reduit() ? etat.vanne * 1.5 : (roue.current += dt * .55 * etat.vanne), f12 = Math.atan2(-.17, .47), f23 = Math.atan2(.364, .305), engrener = (a1: number, n1: number, f: number, n2: number) => { const p1 = n1 * (f - a1) / TAU; return f + Math.PI - TAU / n2 * (.5 - p1) }
      const b = engrener(a, 24, f12, 16), c = engrener(b, 16, f23, 22)
      p.A_roue.rotation.z = a; p.A_pignon.rotation.z = b; p.A_couronne.rotation.z = c; p.A_renvoi.rotation.z = c; p.A_vanne.rotation.z = etat.vanne * 4.2
      const m = godets.current!, H = .754, R = .165, L = 2 * H + TAU * R, d = new Object3D()
      for (let k = 0; k < 11; k++) {
        let q = ((k / 11 + a * 24 / 22 * .135 / L) % 1) * L, x = R, y = 0, r = 0
        if (q < H) y = .24 + q; else if ((q -= H) < Math.PI * R) { r = q / R; x = Math.cos(r) * R; y = .994 + Math.sin(r) * R } else if ((q -= Math.PI * R) < H) { x = -R; y = .994 - q; r = Math.PI } else { q -= H; r = Math.PI + q / R; x = Math.cos(r) * R; y = .24 + Math.sin(r) * R }
        d.position.set(.475 + x, y, -.02); d.rotation.set(0, 0, r); d.updateMatrix(); m.setMatrixAt(k, d.matrix)
      }
      m.instanceMatrix.needsUpdate = true; nappeRef.current!.scale.z = Math.min(1, etat.vanne * 1.2) || .001
    } else if (i === 1) {
      // le meuble cherche, s'arrête, ouvre un tiroir, montre la fiche
      const T = 7.5, q = t % T, tour = Math.floor(t / T), v = lisser(0, 1.7, q), cmd = etat.archives
      p.B_meuble.rotation.y = cmd ? cmd.angle : -(tour + v) * TAU + Math.sin(v * Math.PI) * .12
      const ouvre = cmd ? cmd.ouvre : lisser(1.8, 2.6, q) * (1 - lisser(6.3, 7.1, q)), leve = cmd ? cmd.leve : lisser(2.6, 3.4, q) * (1 - lisser(5.5, 6.2, q))
      p.B_tiroir.position.z = repos.B_tiroir.z + ouvre * .30
      p.B_fiche.position.set(repos.B_fiche.x, repos.B_fiche.y + leve * .20, repos.B_fiche.z); p.B_fiche.rotation.x = -leve * .16
    } else if (i === 2) {
      const T = 10.5, q = (t + 6) % T; let x = 0, n = 0 // part de la page finie, comme l'image fixe
      for (let k = 1; k <= 7; k++) {
        const o = p['C_' + k], r = repos['C_' + k], e = lisser(.3 + k * .62, 1.15 + k * .62, q), f = lisser(8.6 + k * .1, 9.4 + k * .1, q), h = 1 - e + f
        o.position.set(r.x, r.y + h * (1.62 - r.y), r.z + Math.min(1, h * 3) * .11); o.scale.setScalar(1 - h * .55); o.visible = h < .985
        const w = Math.exp(-(((q - (.75 + k * .62)) / .34) ** 2)); x += r.x * w; n += w
      }
      p.C_chariot.position.x = suivre(p.C_chariot.position.x, n > .05 ? x / n : -.17, 7.7, dt)
    } else {
      const q = t % 4.2, f = lisser(.4, 1.25, q) ** 1.6 * (1 - lisser(1.7, 3.4, q)); p.D_vis.rotation.y = -f * 4.4; p.D_vis.position.y = repos.D_vis.y - f * .128
    }
  })
  return (
    <group ref={ref} visible={false}>
      <primitive object={racine} />
      {i === 0 && <instancedMesh ref={godets} args={[p.A_godet.geometry, mat, 11]} castShadow frustumCulled={false} raycast={() => null} />}
      {lame && <mesh ref={nappeRef} geometry={lame} material={eau} renderOrder={5.5} raycast={() => null} />}
    </group>
  )
}

/** Eau qui sort de la goulotte et accompagne les augets jusqu'au bac. */
function nappe() {
  const C = new CatmullRomCurve3([[-.36, 1.425], [-.60, 1.425], [-.68, 1.33], [-.86, 1.10], [-.955, .82], [-.91, .52], [-.74, .28], [-.60, .14]].map(([x, y]) => new Vector3(x, y, 0)))
  const N = 48, P: number[] = [], U: number[] = [], I: number[] = [], L = C.getLength()
  for (let k = 0; k <= N; k++) { const c = C.getPointAt(k / N); for (let j = 0; j < 3; j++) { P.push(c.x, c.y, (j - 1) * .105); U.push(j / 2, k / N * L) } if (k) { const a = k * 3; for (let j = 0; j < 2; j++) I.push(a - 3 + j, a + j, a - 2 + j, a - 2 + j, a + j, a + 1 + j) } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals()
  return g
}

/** Entre deux étages écartés, la rivière tombe à la verticale. `amont` : ruban de la pièce du haut, coupé à la hauteur z. */
export function chute(amont: BufferGeometry, z: number) {
  const p = amont.attributes.position, V: Vector3[] = []; for (let k = 0; k < p.count; k++) if (Math.abs(p.getY(k) - z) < .07) V.push(new Vector3().fromBufferAttribute(p, k))
  const c = V.reduce((a, v) => a.add(v), new Vector3()).divideScalar(V.length || 1), n = new Vector3(c.x, 0, c.z).normalize(), s = new Vector3(n.z, 0, -n.x), l = Math.max(...V.map(v => Math.abs(v.clone().sub(c).dot(s))), .1) * .82
  const P: number[] = [], U: number[] = [], I: number[] = [], N = 12
  for (let k = 0; k <= N; k++) { const f = k / N; for (const j of [-1, 0, 1]) { const q = c.clone().addScaledVector(s, j * l * (1 - .28 * Math.sin(f * Math.PI))).addScaledVector(n, .02 + Math.sin(f * Math.PI) * .06); P.push(q.x, 1 - f, q.z); U.push((j + 1) / 2, f * 1.6) } if (k) { const a = k * 3; for (let j = 0; j < 2; j++) I.push(a - 3 + j, a + j, a - 2 + j, a - 2 + j, a + j, a + 1 + j) } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals()
  return g
}
