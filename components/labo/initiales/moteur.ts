import type { Palier } from '@/lib/prefs'
import { descente, lire, N, profil, type Champ } from './champ'
import { PLEIN, POSE, SCENE } from './nuanceur'

export type Vue = { angle: number; /** pixels couverts à droite par le panneau */ panneau: number; lampes: [number, number, number]; usure: number; /** avancement de la fonte de chaque lettre */ fonte: [number, number]; matiere: [number, number, number]; temps: number; palier: Palier }
/** étapes du rayon, des lampes, de la verrière, des reflets ; images fondues au repos */
const BUDGET = { performance: [54, 9, 12, 8, 8], equilibre: [76, 14, 18, 14, 12], cinema: [110, 20, 26, 22, 16] } as const
export const reprises = (p: Palier) => BUDGET[p][4]
export type Moteur = NonNullable<ReturnType<typeof creerMoteur>>

/** Cadrage : le sujet occupe la largeur libre, entre les deux ombres. */
export function cadrer(v: Vue, l: number, h: number, socle: number) {
  const etroit = l < 700 && h > l, ouvert = Math.min(1, v.panneau / 350), mur = Math.max(etroit ? 1.2 : 1.5, socle + .5), libre = l - v.panneau, ech = Math.min(libre / (etroit ? 2.95 : 1.72 * mur + 1.02), (h - 330 * ouvert) / 1.85)
  const R = 9.5, a = v.angle * Math.PI / 180, e = (2.2 + 7.5 * Math.max(0, Math.sin(2 * a))) * Math.PI / 180
  const av = [-Math.sin(a) * Math.cos(e), -Math.sin(e), -Math.cos(a) * Math.cos(e)], dr = [Math.cos(a), 0, -Math.sin(a)], ht = [dr[1] * av[2] - dr[2] * av[1], dr[2] * av[0] - dr[0] * av[2], dr[0] * av[1] - dr[1] * av[0]]
  // les deux ombres ne sont pas à égale distance du bloc : on vise leur milieu
  const milieu = (Math.sin(a) - Math.cos(a)) * mur * .5 * Math.sin(2 * a)
  return { mur, ech, R, base: [...dr, ...ht, ...av], cam: [-av[0] * R, .47 - av[1] * R, -av[2] * R], cx: libre / 2 - milieu * ech, cy: etroit ? h * .37 : h * .5 + 30 + 75 * ouvert }
}
const lineaire = (c: string) => { const x = parseInt(c.trim().slice(1), 16); return [x >> 16, x >> 8 & 255, x & 255].map(y => { const s = y / 255; return s > .04045 ? ((s + .055) / 1.055) ** 2.4 : s / 12.92 }) }

export function creerMoteur(toile: HTMLCanvasElement, couleurs: { fond: string; accent: string }, a0: Champ, b0: Champ) {
  const gl = toile.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null
  const flottant = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')), jeter: (() => void)[] = []
  const programme = (src: string) => {
    const p = gl.createProgram()!, un = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); gl.deleteShader(x); return x }
    const v = un(gl.VERTEX_SHADER, PLEIN), f = un(gl.FRAGMENT_SHADER, src); gl.linkProgram(p); jeter.push(() => gl.deleteProgram(p))
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(f) || gl.getShaderInfoLog(v) || gl.getProgramInfoLog(p) || 'nuanceur')
    const m = new Map<string, WebGLUniformLocation | null>(); return { p, u: (n: string) => { if (!m.has(n)) m.set(n, gl.getUniformLocation(p, n)); return m.get(n)! } }
  }
  const S = programme(SCENE), P = programme(POSE), va = gl.createVertexArray(); gl.bindVertexArray(va); jeter.push(() => gl.deleteVertexArray(va))
  const texture = (filtre: number) => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, filtre], [gl.TEXTURE_MAG_FILTER, filtre], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); jeter.push(() => gl.deleteTexture(t)); return t }
  const fond = lineaire(couleurs.fond), accent = lineaire(couleurs.accent)

  /* chaque lettre : la forme qu'on quitte et celle où l'on va, dans la même texture */
  const lettres = [a0, b0].map(c => { const x = { de: c, vers: c, t: texture(gl.LINEAR) }; return x }), rangs = texture(gl.LINEAR); let vu = ''
  const envoyer = (i: number) => {
    const { de, vers, t } = lettres[i], d = new Float32Array(N * N * 4); for (let k = 0; k < N * N; k++) { d[k * 4] = de.net[k]; d[k * 4 + 1] = vers.net[k]; d[k * 4 + 2] = de.flou[k]; d[k * 4 + 3] = vers.flou[k] }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, N, N, 0, gl.RGBA, gl.FLOAT, d); vu = ''
  }
  envoyer(0); envoyer(1)
  const melange = (i: number, m: number): Champ => { const { de, vers } = lettres[i]; if (m >= 1) return vers; if (m <= 0) return de; const x = (a: Float32Array, b: Float32Array) => a.map((v, k) => v + (b[k] - v) * m); return { net: x(de.net, vers.net), flou: x(de.flou, vers.flou), demi: Math.max(de.demi, vers.demi), n: N } }
  let bas = 0
  /** le point le plus profond de chaque rang, pour les ombres des murs, et la descente du bloc usé */
  const profiler = (v: Vue) => {
    const cle = [...v.fonte, v.usure].join(); if (cle === vu) return; vu = cle
    const [a, b] = [0, 1].map(i => { const m = v.fonte[i], { de, vers } = lettres[i]; if (m >= 1 || de === vers) return profil(vers, v.usure); const p = new Float32Array(N).fill(9); for (let k = 0; k < N * N; k++) { const x = lire(de, k, v.usure), y = x + (lire(vers, k, v.usure) - x) * m, j = k / N | 0; if (y < p[j]) p[j] = y } return p })
    bas = Math.max(0, descente(a, b, v.usure) - .004 - v.usure * .012)
    const d = new Float32Array(N * 2); for (let j = 0; j < N; j++) { d[j * 2] = a[j]; d[j * 2 + 1] = b[j] }
    gl.bindTexture(gl.TEXTURE_2D, rangs); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, N, 1, 0, gl.RG, gl.FLOAT, d)
  }

  const cible = (l: number, h: number, format: number = flottant ? gl.RGBA16F : gl.RGBA8) => {
    const t = gl.createTexture()!, f = gl.createFramebuffer()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, format, l, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
    return { t, f, l, h, jeter: () => { gl.deleteTexture(t); gl.deleteFramebuffer(f) } }
  }
  let ecran: ReturnType<typeof cible> | null = null, k = 0
  const halton = (i: number, b: number) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = i / b | 0 } return r }

  /** une image de la scène, mêlée à la précédente selon son poids ; bande : lignes à calculer */
  const calculer = (c: NonNullable<typeof ecran>, v: Vue, lCss: number, hCss: number, poids: number, i: number, bande?: [number, number]) => {
    profiler(v)
    const da = Math.max(lettres[0].de.demi * +(v.fonte[0] < 1), lettres[0].vers.demi), db = Math.max(lettres[1].de.demi * +(v.fonte[1] < 1), lettres[1].vers.demi), socle = Math.max(da, db, (da + db) * Math.SQRT1_2) + .11, k = cadrer(v, lCss, hCss, socle), e = c.l / lCss, B = BUDGET[v.palier]
    gl.bindFramebuffer(gl.FRAMEBUFFER, c.f); gl.viewport(0, 0, c.l, c.h); gl.useProgram(S.p)
    ;[lettres[0].t, lettres[1].t, rangs].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(S.u(['uA', 'uB', 'uP'][i]), i) }); gl.activeTexture(gl.TEXTURE0)
    gl.uniform4f(S.u('uFonte'), v.fonte[0], v.fonte[1], v.usure, bas); gl.uniform4f(S.u('uLieu'), da, db, socle, k.mur); gl.uniform3f(S.u('uMatiere'), ...v.matiere); gl.uniform3f(S.u('uLampes'), ...v.lampes)
    gl.uniform3fv(S.u('uCam'), k.cam); gl.uniform3fv(S.u('uFond'), fond); gl.uniform3fv(S.u('uAccent'), accent); gl.uniformMatrix3fv(S.u('uBase'), false, k.base)
    gl.uniform4f(S.u('uVue'), k.cx * e, k.cy * e, k.ech * e, k.R); gl.uniform2f(S.u('uGigue'), i ? halton(i, 2) - .5 : 0, i ? halton(i, 3) - .5 : 0); gl.uniform1f(S.u('uT'), v.temps); gl.uniform4i(S.u('uPas'), B[0], B[1], B[2], B[3])
    if (poids < 1) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, poids); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA) }
    if (bande) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, bande[0], c.l, bande[1]) }
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST)
  }
  const poser = (c: NonNullable<typeof ecran>, vers: WebGLFramebuffer | null) => { gl.bindFramebuffer(gl.FRAMEBUFFER, vers); gl.viewport(0, 0, c.l, c.h); gl.useProgram(P.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.t); gl.uniform1i(P.u('uI'), 0); gl.uniform2f(P.u('uTaille'), c.l, c.h); gl.drawArrays(gl.TRIANGLES, 0, 3) }

  return {
    /** la forme en cours devient le départ, la nouvelle lettre l'arrivée */
    changer(i: number, c: Champ, avance: number) { lettres[i].de = melange(i, avance); lettres[i].vers = c; envoyer(i) },
    lettres: () => [lettres[0].vers, lettres[1].vers] as const,
    dessiner(v: Vue, def: number, poids: number) {
      const l = Math.max(1, Math.round(toile.clientWidth * def)), h = Math.max(1, Math.round(toile.clientHeight * def))
      if (!ecran || ecran.l !== l || ecran.h !== h) { ecran?.jeter(); toile.width = l; toile.height = h; ecran = cible(l, h); poids = 1 }
      calculer(ecran, v, toile.clientWidth, toile.clientHeight, flottant ? poids : 1, flottant ? ++k % 64 : 0); poser(ecran, null)
    },
    /** PNG calculé à part, sans toucher à l'écran : par bandes, pour ne jamais bloquer la carte graphique */
    async image(v: Vue) {
      const lc = toile.clientWidth, hc = toile.clientHeight, max = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number, l = Math.min(max, 2400), h = Math.min(max, Math.round(l * hc / lc)), a = cible(l, h), n = flottant ? BUDGET[v.palier][4] / 2 : 1, pas = Math.ceil(h / 6)
      const w: Vue = { ...v, panneau: 0, palier: v.palier === 'performance' ? 'equilibre' : v.palier }
      for (let i = 0; i < n; i++) for (let y = 0; y < h; y += pas) { calculer(a, w, lc, hc, 1 / (i + 1), i + 1, [y, pas]); gl.flush(); await new Promise(r => setTimeout(r)) }
      const b = cible(l, h, gl.RGBA8); poser(a, b.f); const d = new Uint8ClampedArray(l * h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.readPixels(0, 0, l, h, gl.RGBA, gl.UNSIGNED_BYTE, d); a.jeter(); b.jeter()
      const c = document.createElement('canvas'); c.width = l; c.height = h; const x = c.getContext('2d')!, im = new ImageData(l, h)
      for (let y = 0; y < h; y++) im.data.set(d.subarray((h - 1 - y) * l * 4, (h - y) * l * 4), y * l * 4)
      x.putImageData(im, 0, 0); return new Promise<Blob | null>(r => c.toBlob(r, 'image/png'))
    },
    detruire() { ecran?.jeter(); jeter.forEach(f => f()); if (!toile.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}

/** Dessine un signe dans la police de la marque, à la hauteur du bloc, et rend la couverture de chaque pixel, première ligne en bas. */
export async function dessiner(signe: string, famille: string) {
  await document.fonts.load(`400 200px ${famille}`, signe).catch(() => null)
  const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true })!, police = (t: number) => { x.font = `400 ${t}px ${famille}` }
  police(200); const m = x.measureText(signe), l = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; if (!(l > 0 && h > 0)) return null
  const e = Math.min(N / 2 / h, .72 * N / l); police(200 * e)
  x.fillText(signe, N / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2 * e, N * .75 - m.actualBoundingBoxDescent * e)
  const d = x.getImageData(0, 0, N, N).data, s = new Float32Array(N * N); let vide = true
  for (let i = 0; i < N * N; i++) { const a = d[i * 4 + 3] / 255; s[(N - 1 - (i / N | 0)) * N + i % N] = a; if (a > .5) vide = false }
  return vide ? null : s
}
