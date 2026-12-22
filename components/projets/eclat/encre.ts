/** Dessine un mot dans une petite image : c'est la seule fois où il existe comme un dessin. */
export function encre(mot: string, famille: string) {
  const W = 128, H = 72, K = 6, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true })!
  c.width = W * K; c.height = H * K
  x.font = `900 200px ${famille}`; const b = x.measureText(mot), w = b.actualBoundingBoxLeft + b.actualBoundingBoxRight, h = b.actualBoundingBoxAscent + b.actualBoundingBoxDescent
  x.setTransform(c.width * .94 / w, 0, 0, c.height * .9 / h, c.width * .03, c.height * .05); x.fillText(mot, b.actualBoundingBoxLeft, b.actualBoundingBoxAscent)
  const d = x.getImageData(0, 0, c.width, c.height).data, e = new Float32Array(W * H).fill(.035)
  for (let i = 0; i < c.width * c.height; i++) e[((i / c.width | 0) / K | 0) * W + (i % c.width / K | 0)] += d[i * 4 + 3] / 255 / K / K
  return e
}
