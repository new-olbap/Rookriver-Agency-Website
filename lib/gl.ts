import { usePrefs } from './prefs'

/** La carte graphique peut reprendre un contexte puis le rendre vide, sans ses textures ni ses programmes : tout ce qui dépend de `webgl` est alors remonté à neuf. */
export function surveiller(canvas: HTMLCanvasElement) {
  canvas.addEventListener('webglcontextlost', e => e.preventDefault())
  canvas.addEventListener('webglcontextrestored', () => {
    const { webgl, regler } = usePrefs.getState()
    if (webgl && canvas.isConnected) { regler({ webgl: false }); setTimeout(() => regler({ webgl: true })) }
  })
}

/** nombre, vecteur ou tableau de nombres, tableau de vec4 (Float32Array) ou texture */
export type Uniforme = number | number[] | Float32Array | WebGLTexture
/** Petit moteur plein cadre pour les effets 2D : un triangle, un fragment shader WebGL2, des uniformes. Sans three.js.
 *  La toile reste transparente jusqu'au premier dessin : opaque, elle serait noire le temps que la carte graphique se prépare. */
export function plein(canvas: HTMLCanvasElement, frag: string, o: { garder?: boolean } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: o.garder ?? false, powerPreference: 'high-performance' })
  if (!gl) return null
  surveiller(canvas)
  const p = gl.createProgram()!, loc = new Map<string, WebGLUniformLocation | null>()
  const sh = (t: number, src: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x) ?? 'shader'); gl.attachShader(p, x) }
  sh(gl.VERTEX_SHADER, '#version 300 es\nout vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}')
  sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;in vec2 uv;out vec4 o;\n' + frag)
  gl.linkProgram(p); gl.bindVertexArray(gl.createVertexArray())
  const poser = (u: Record<string, Uniforme>) => {
    let unite = 0
    for (const [k, v] of Object.entries(u)) {
      if (!loc.has(k)) loc.set(k, gl.getUniformLocation(p, k))
      const l = loc.get(k)!
      if (typeof v === 'number') gl.uniform1f(l, v)
      else if (v instanceof Float32Array) gl.uniform4fv(l, v)
      else if (Array.isArray(v)) { if (v.length === 2) gl.uniform2fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else if (v.length === 4) gl.uniform4fv(l, v); else gl.uniform1fv(l, v) }
      else { gl.activeTexture(gl.TEXTURE0 + unite); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, unite++) }
    }
  }
  return {
    gl,
    /** texture depuis un canvas ou une image */
    texture(src: TexImageSource, t?: WebGLTexture | null, filtre: number = gl.LINEAR) {
      const x = t ?? gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, filtre], [gl.TEXTURE_MAG_FILTER, filtre], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b)
      return x
    },
    tailler(dpr = 1) {
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
      return [w, h] as [number, number]
    },
    dessiner(u: Record<string, Uniforme>) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(p); poser(u); gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    /** libère le contexte seulement si la toile a quitté la page : un contexte perdu ne se récupère pas quand l'effet se relance. Vérifié après le nettoyage en cours, qui la retire souvent ensuite. */
    detruire() { setTimeout(() => { if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext() }) },
  }
}
