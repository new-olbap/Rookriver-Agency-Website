import { BufferAttribute, type BufferGeometry, type Mesh } from 'three'

/** Ramène une géométrie compressée en unités de la scène : ses sommets servent de repère aux matériaux et ses pièces tournent autour de leur vrai pivot. */
export function aplatir(m: Mesh, pivot: number[] = [0, 0, 0]): BufferGeometry {
  const g = m.geometry.clone()
  for (const nom of ['position', 'normal']) {
    const a = g.attributes[nom], f = new Float32Array(a.count * 3)
    for (let i = 0; i < a.count; i++) { f[i * 3] = a.getX(i); f[i * 3 + 1] = a.getY(i); f[i * 3 + 2] = a.getZ(i) }
    g.setAttribute(nom, new BufferAttribute(f, 3))
  }
  m.updateWorldMatrix(true, false)
  return g.applyMatrix4(m.matrixWorld).translate(-pivot[0], -pivot[1], -pivot[2])
}
