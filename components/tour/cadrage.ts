import type { Camera, PerspectiveCamera } from 'three'
import { melanger } from '@/lib/mouvement'

/** Plan de caméra. L'objectif se décentre au lieu de pencher, comme en photo d'architecture : les verticales restent droites
 *  et l'horizon tombe exactement où la page l'attend. h : hauteur au-dessus de l'eau. sx, sy : décentrement, en demi-écrans.
 *  tour : angle de la tour. niveau : hauteur du lac (la base est à 0, la couronne à 9,2). */
export type Plan = { x: number; h: number; z: number; fov: number; sx: number; sy: number; tour: number; niveau: number }
export const meler = (a: Plan, b: Plan, t: number) => { const r = {} as Plan; for (const k in a) r[k as keyof Plan] = melanger(a[k as keyof Plan], b[k as keyof Plan], t); return r }
/** Décentrement vertical qui place l'horizon à cette part de la hauteur d'écran (0 en haut, 1 en bas). */
export const horizon = (part: number) => 1 - 2 * part

/** Plan serré sur l'étage i ouvert (0 machinerie, 1 archives, 2 atelier, 3 balancier). part : où il tombe dans la hauteur d'écran ; z : recul. */
export const surEtage = (i: number, { z = 9, sx = 0, part = .5, tour = .2 } = {}): Plan => ({ x: 0, h: 2.7 + i * 1.7, z, fov: 30, sx, sy: horizon(part), tour, niveau: .35 })

/** dx, dy : petit déplacement de la tête, pour la parallaxe. */
export function cadrer(camera: Camera, p: Plan, dx = 0, dy = 0) {
  const c = camera as PerspectiveCamera
  c.fov = p.fov; c.near = .5; c.far = 3000; c.position.set(p.x + dx, p.niveau + p.h + dy, p.z); c.rotation.set(0, Math.atan2(dx, p.z) * .92, 0)
  c.updateProjectionMatrix(); c.projectionMatrix.elements[8] = -p.sx; c.projectionMatrix.elements[9] = -p.sy
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld()
}
