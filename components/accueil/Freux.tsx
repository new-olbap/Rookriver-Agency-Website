'use client'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BufferGeometry, Color, Float32BufferAttribute, InstancedBufferAttribute, InstancedMesh, MeshBasicMaterial, Object3D } from 'three'
import type { Etat } from '@/components/tour/etat'
import { lisser } from '@/lib/mouvement'
import { reduit } from '@/lib/prefs'

/** Silhouette d'un corbeau freux vu de loin : corps en fuseau, bec, queue en éventail, ailes à six pennes. z est la direction du vol. */
function silhouette() {
  const P: number[] = [], aile: number[] = []
  const tri = (...s: [number, number, number][]) => s.forEach(([x, y, z]) => { P.push(x, y, z); aile.push(Math.abs(x) < .05 ? 0 : x) })
  const corps: [number, number][] = [[.62, .005], [.5, .03], [.42, .058], [.3, .066], [.1, .092], [-.12, .085], [-.34, .045], [-.4, .04]] // z, demi-largeur
  corps.slice(1).forEach(([z, r], k) => { const [Z, R] = corps[k]; for (const [a, b] of [[-1, 0], [0, 1]]) { const h = (u: number, q: number) => (1 - u * u) * q * .8; tri([a * R * .5, h(a, R), Z], [a * r * .5, h(a, r), z], [b * r * .5, h(b, r), z]); tri([a * R * .5, h(a, R), Z], [b * r * .5, h(b, r), z], [b * R * .5, h(b, R), Z]) } })
  tri([-.04, 0, -.36], [.04, 0, -.36], [-.13, 0, -.66]); tri([.04, 0, -.36], [.13, 0, -.66], [-.13, 0, -.66]); tri([-.13, 0, -.66], [.13, 0, -.66], [0, 0, -.71])
  for (const c of [-1, 1]) {
    const bord = [[.045, .24], [.3, .3], [.56, .24], [.78, .1]], fuite = [[.045, -.16], [.3, -.2], [.56, -.12], [.7, -.02]]
    for (let k = 0; k < 3; k++) { const [a, b] = [bord[k], bord[k + 1]], [d, e] = [fuite[k], fuite[k + 1]]; tri([c * a[0], 0, a[1]], [c * b[0], 0, b[1]], [c * e[0], 0, e[1]]); tri([c * a[0], 0, a[1]], [c * e[0], 0, e[1]], [c * d[0], 0, d[1]]) }
    // pennes écartées au bout de l'aile : c'est à cela qu'on reconnaît l'oiseau
    ;[[1.08, .06], [1.12, -.06], [1.08, -.17], [.98, -.25], [.84, -.28]].forEach(([x, z], k) => { const u = k / 5, v = (k + .72) / 5, q = (t: number) => [.78 - .1 * t, .1 - .14 * t]; const [ax, az] = q(u), [bx, bz] = q(v); tri([c * ax, 0, az], [c * x, 0, z], [c * bx, 0, bz]) })
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aile', new Float32BufferAttribute(aile, 1))
  return g
}

/** « Rook », c'est la tour des échecs, et c'est aussi le corbeau freux. Une petite troupe tourne autour de la couronne. */
export function Freux({ etat, arrivee }: { etat: Etat; /** 0 absents, 1 en vol */ arrivee: () => number }) {
  const ref = useRef<InstancedMesh>(null), o = useMemo(() => new Object3D(), []), temps = useMemo(() => ({ value: 0 }), [])
  const vol = useMemo(() => Array.from({ length: 7 }, (_, k) => ({ a: k * 2.4, r: 3.1 + (k * 1.7) % 3.4, y: 7.4 + (k * 1.13) % 2.9, v: .17 + (k % 3) * .03, sens: k % 4 === 3 ? -1 : 1 })), [])
  const geo = useMemo(() => { const g = silhouette(); g.setAttribute('phase', new InstancedBufferAttribute(new Float32Array(vol.map((_, k) => k * 1.9)), 1)); return g }, [vol])
  const mat = useMemo(() => {
    const m = new MeshBasicMaterial({ color: '#0a1614', side: 2, transparent: true })
    m.onBeforeCompile = s => {
      s.uniforms.uTemps = temps
      // trois battements, puis un plané
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aile,phase;uniform float uTemps;').replace('#include <begin_vertex>', `vec3 transformed=position;
        float t=uTemps*7.5+phase*3.,cycle=fract(uTemps*.21+phase*.37),bat=smoothstep(.62,.5,cycle),x=abs(aile),a=mix(.16,sin(t)*.72+.12,bat);
        transformed.y+=x*a+max(0.,x-.45)*(mix(.1,sin(t-.9)*.7,bat)-a*.4);transformed.x*=1.-abs(a)*.16;`)
    }
    return m
  }, [temps])
  const teinte = useMemo(() => new Color(), [])
  useFrame((_, dt) => {
    const k = arrivee(), m = ref.current!
    m.visible = k > .001; if (!m.visible) return
    if (!reduit()) temps.value += Math.min(dt, .05); const T = temps.value
    vol.forEach((v, i) => {
      const e = lisser(i * .06, .5 + i * .06, k), a = v.a + T * v.v * v.sens, r = v.r + (1 - e) * 26 + Math.sin(T * .23 + i) * .5
      const x = Math.cos(a) * r, z = Math.sin(a) * r * .8 - 1.5
      o.position.set(x, etat.ouverture.reduce((p, c) => p + c, 0) * .4 + v.y + Math.sin(T * .5 + i * 1.3) * .3 + (1 - e) * 4, z)
      o.rotation.set(0, Math.atan2(-Math.sin(a) * v.sens, Math.cos(a) * .8 * v.sens), -.34 * v.sens, 'YXZ'); o.scale.setScalar(.4 + (i % 3) * .05); o.updateMatrix(); m.setMatrixAt(i, o.matrix)
    })
    m.instanceMatrix.needsUpdate = true
    mat.color.copy(teinte.copy(etat.u.uLettres.value).lerp(etat.u.uHaut.value, etat.u.uNuit.value * .5 + .08)); mat.opacity = Math.min(1, k * 2)
  })
  return <instancedMesh ref={ref} args={[geo, mat, vol.length]} frustumCulled={false} raycast={() => null} />
}
