import { INDICE, LARGE, LONG, NX, NY, decalage, rayon } from './calcul.ts'
import { BRUIT, DISQUE, ONDE, PLEIN, RAYONS_F, RAYONS_V, SCENE, SURFACE } from './shaders.ts'

/** panneau : largeur couverte à droite, en pixels CSS (0 : le bassin est seul à l'image) ; carte et rayons : largeur de la carte de lumière et de la grille de rayons */
export type Vue = { t: number; vent: number; profondeur: number; soleil: number; sol: number; feuille: number[]; panneau: number; carte: number; rayons: number; pierre: number[]; accent: number[] }
export type Touche = { a: [number, number]; b: [number, number]; force: number; rayon: number }
export const PAS = 1 / 120
const TAN = .25, PLONGEE = 59 * Math.PI / 180, LACET = -.13

export function cadrer(v: Vue, w: number, h: number) {
  // le titre de l'atelier grandit avec la largeur, jusqu'à 2230 px
  const etroit = w < h, seul = !v.panneau && !etroit, libre = w - v.panneau, ppm = etroit ? w / 2.72 : Math.min(libre * (seul ? .8 : .95) / 3.95, seul ? h * .35 : (h - 325 - .066 * Math.max(0, Math.min(w, 2230) - 1440)) / 2.5), dist = h / (2 * TAN * ppm)
  const cp = Math.cos(PLONGEE), sp = Math.sin(PLONGEE), cl = Math.cos(LACET), sl = Math.sin(LACET), avant = [sl * cp, cl * cp, -sp], droite = [cl, -sl, 0], haut = [sl * sp, cl * sp, cp]
  return { dist, avant, droite, haut, cam: avant.map(x => -x * dist), decal: [(libre - w) / h, etroit ? -.2 : seul ? .03 : 260 / h] }
}
/** point de l'eau sous le pointeur */
export function viserEau(v: Vue, w: number, h: number, px: number, py: number): [number, number] | null {
  const c = cadrer(v, w, h), x = ((px * 2 - w) / h - c.decal[0]) * TAN, y = ((h - py * 2) / h - c.decal[1]) * TAN, d = [0, 1, 2].map(i => c.avant[i] + x * c.droite[i] + y * c.haut[i]), t = -c.cam[2] / d[2], X = c.cam[0] + d[0] * t, Y = c.cam[1] + d[1] * t
  return t > 0 && Math.abs(X) < LARGE / 2 && Math.abs(Y) < LONG / 2 ? [X, Y] : null
}

/** point de la surface par où passe la lumière que l'on voit au fond quand on vise q */
export function source(v: Vue, q: [number, number]): [number, number] {
  const s = Math.cos(PLONGEE) / INDICE, l = v.profondeur * s / Math.sqrt(1 - s * s), [ox, oy] = decalage(v.soleil, v.profondeur), b = (x: number, m: number) => Math.min(m, Math.max(-m, x))
  return [b(q[0] + l * Math.sin(LACET) - ox, LARGE / 2 - .05), b(q[1] + l * Math.cos(LACET) - oy, LONG / 2 - .05)]
}

/** Quatorze trains de vagues autour du vent dominant, vitesse donnée par la pesanteur et la tension de surface. */
const TRAINS = Array.from({ length: 14 }, (_, i) => {
  const k = 2 * Math.PI / (1.25 * .845 ** i), a = -.45 + 1.15 * Math.sin(i * 2.399), w = Math.sqrt(9.81 * k + 7.3e-5 * k ** 3)
  return [k * Math.cos(a), k * Math.sin(a), (.7 + .5 * Math.sin(i * 1.7)) / Math.sqrt(7), w * .55]
})

export function creerMoteur(toile: HTMLCanvasElement) {
  const gl = toile.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const flottant = gl.getExtension('EXT_color_buffer_float')
  if (!flottant && !gl.getExtension('EXT_color_buffer_half_float')) return null
  const poubelle: (() => void)[] = []
  const programme = (vs: string, fs: string) => {
    const p = gl.createProgram()!
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x) ?? 'shader'); gl.attachShader(p, x); gl.deleteShader(x) }
    gl.linkProgram(p); poubelle.push(() => gl.deleteProgram(p))
    const loc = new Map<string, WebGLUniformLocation | null>()
    return (u: Record<string, number | number[] | Float32Array | WebGLTexture>) => {
      gl.useProgram(p); let unite = 0
      for (const [k, v] of Object.entries(u)) {
        if (!loc.has(k)) loc.set(k, gl.getUniformLocation(p, k)); const l = loc.get(k)!
        if (typeof v === 'number') gl.uniform1f(l, v)
        else if (Array.isArray(v)) (v.length === 2 ? gl.uniform2fv : v.length === 3 ? gl.uniform3fv : gl.uniform4fv).call(gl, l, v)
        else if (v instanceof Float32Array) (k === 'uForce' ? gl.uniform2fv : gl.uniform4fv).call(gl, l, v)
        else { gl.activeTexture(gl.TEXTURE0 + unite); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, unite++) }
      }
      return p
    }
  }
  type Cible = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number }
  const cible = (w: number, h: number, format: number, filtre: number, bord: number = gl.CLAMP_TO_EDGE, etages = 1): Cible => {
    const t = gl.createTexture()!, f = gl.createFramebuffer()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, etages, format, w, h)
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, filtre], [gl.TEXTURE_MAG_FILTER, filtre === gl.NEAREST ? filtre : gl.LINEAR], [gl.TEXTURE_WRAP_S, bord], [gl.TEXTURE_WRAP_T, bord]]) gl.texParameteri(gl.TEXTURE_2D, a, b)
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    return { t, f, w, h }
  }
  const jeter = (c: Cible) => { gl.deleteTexture(c.t); gl.deleteFramebuffer(c.f) }
  const vers = (c: Cible | null) => { gl.bindFramebuffer(gl.FRAMEBUFFER, c?.f ?? null); gl.viewport(0, 0, c?.w ?? toile.width, c?.h ?? toile.height) }
  const triangle = () => gl.drawArrays(gl.TRIANGLES, 0, 3)

  const pBruit = programme(PLEIN, BRUIT), pOnde = programme(PLEIN, ONDE), pSurface = programme(PLEIN, SURFACE), pRayons = programme(RAYONS_V, RAYONS_F), pDisque = programme(PLEIN, DISQUE), pScene = programme(PLEIN, SCENE)
  const vide = gl.createVertexArray()!, indices = gl.createBuffer()!; gl.bindVertexArray(vide); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE)
  const bruit = cible(512, 512, gl.RGBA8, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT, 10); vers(bruit); pBruit({}); triangle(); gl.bindTexture(gl.TEXTURE_2D, bruit.t); gl.generateMipmap(gl.TEXTURE_2D)
  let ondes = [0, 1].map(() => cible(256, 160, flottant ? gl.RG32F : gl.RGBA16F, gl.NEAREST))
  const surface = cible(640, 400, gl.RGBA16F, gl.LINEAR), forme = gl.createTexture()!, donnees = new Float32Array(NX * NY * 4)
  gl.bindTexture(gl.TEXTURE_2D, forme); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, NX, NY); for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, a, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  let brute: Cible | null = null, lumiere: Cible | null = null, grille = 0, grain = 0
  const touches = new Float32Array(16), forces = new Float32Array(8), vent = new Float32Array(56)

  const tracer = (v: Vue) => {
    const c = cadrer(v, toile.clientWidth, toile.clientHeight), H = Math.round(v.carte * .64), s = rayon(v.soleil), [ox, oy] = decalage(v.soleil, v.profondeur), nx = v.rayons, ny = Math.round(nx * LONG / LARGE)
    if (brute?.w !== v.carte) { if (brute) { jeter(brute); jeter(lumiere!) } brute = cible(v.carte, H, gl.RGBA16F, gl.LINEAR); lumiere = cible(v.carte, H, gl.RGBA16F, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE, Math.floor(Math.log2(v.carte)) + 1) }
    if (grille !== nx) {
      grille = nx; const ix = new Uint32Array(nx * ny * 6); let k = 0
      // une diagonale sur deux est retournée : pas de sens privilégié dans la lumière
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = i + j * (nx + 1), b = a + 1, d = a + nx + 1, e = d + 1; ix.set((i + j) % 2 ? [a, b, e, a, e, d] : [a, b, d, b, e, d], k); k += 6 }
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW)
    }
    const force = .19 * v.vent ** 1.4; TRAINS.forEach((x, i) => { vent[i * 4] = x[0]; vent[i * 4 + 1] = x[1]; vent[i * 4 + 2] = x[2] * force; vent[i * 4 + 3] = x[3] })
    vers(surface); pSurface({ uOnde: ondes[0].t, uLentille: forme, uVent: vent, uT: v.t, uFeuille: v.feuille }); triangle()
    // la carte couvre le fond et la lumière qui frapperait plus loin que lui : elle éclaire les parois
    const x0 = -LARGE / 2 + Math.min(0, ox) - .06, x1 = LARGE / 2 + Math.max(0, ox) + .06, y0 = -LONG / 2 + Math.min(0, oy) - .06, y1 = LONG / 2 + Math.max(0, oy) + .06, cadre = [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2]
    vers(brute); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE)
    const p = pRayons({ uSurface: surface.t, uSoleil: s, uCadre: cadre, uProfondeur: v.profondeur, uFeuille: v.feuille, uT: v.t, uBruit: bruit.t, uMaille: (x1 - x0) * (y1 - y0) / v.carte / H }); gl.uniform2i(gl.getUniformLocation(p, 'uGrille'), nx, ny)
    gl.drawElementsInstanced(gl.TRIANGLES, nx * ny * 6, gl.UNSIGNED_INT, 0, 3); gl.disable(gl.BLEND)
    const flou = Math.max(.42 / v.carte, .0035 * v.profondeur / INDICE / (x1 - x0) * .7); vers(lumiere); pDisque({ uLumiere: brute!.t, uRayon: [flou, flou * v.carte / H] }); triangle(); gl.bindTexture(gl.TEXTURE_2D, lumiere!.t); gl.generateMipmap(gl.TEXTURE_2D)
    return () => {
      vers(null); pScene({ uSurface: surface.t, uLumiere: lumiere!.t, uBruit: bruit.t, uLentille: forme, uTaille: [toile.width, toile.height], uDecal: c.decal, uCam: c.cam, uDroite: c.droite, uHaut: c.haut, uAvant: c.avant, uTan: TAN, uSoleil: s, uPierre: v.pierre, uAccent: v.accent, uCadre: cadre, uProfondeur: v.profondeur, uSol: v.sol, uT: v.t, uGrain: grain = (grain + 17) % 97, uRides: .12 + .25 * v.vent, uFeuille: v.feuille })
      triangle()
    }
  }
  const tailler = (w: number, h: number) => { if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h } }
  return {
    /** pose la forme de l'eau, hauteurs en mètres ; les pentes en sont déduites */
    former(h: Float32Array) {
      const kx = NX / LARGE / 2, ky = NY / LONG / 2
      for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) { donnees[k * 4] = h[k]; donnees[k * 4 + 1] = (h[i < NX - 1 ? k + 1 : k] - h[i ? k - 1 : k]) * kx; donnees[k * 4 + 2] = (h[j < NY - 1 ? k + NX : k] - h[j ? k - NX : k]) * ky }
      gl.bindTexture(gl.TEXTURE_2D, forme); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NY, gl.RGBA, gl.FLOAT, donnees)
    },
    /** avance les vagues d'un nombre entier de pas ; quatre touches au plus par appel */
    onduler(pas: number, liste: Touche[]) {
      forces.fill(0); liste.slice(0, 4).forEach((x, i) => { touches.set([...x.a, ...x.b], i * 4); forces.set([x.force, x.rayon], i * 2) })
      for (let i = 0; i < pas; i++) { vers(ondes[1]); pOnde({ uOnde: ondes[0].t, uTouche: touches, uForce: forces, uPas: PAS }); triangle(); ondes = [ondes[1], ondes[0]]; forces.fill(0) }
    },
    calmer() { for (const o of ondes) { vers(o); gl.clear(gl.COLOR_BUFFER_BIT) } },
    dessiner(v: Vue, definition: number) { tailler(Math.max(1, Math.round(toile.clientWidth * definition)), Math.max(1, Math.round(toile.clientHeight * definition))); tracer(v)() },
    /** rend en grand puis lit la toile dans la même tâche : rien ne dépend de preserveDrawingBuffer */
    image(v: Vue, definition: number) {
      const w = toile.clientWidth, h = toile.clientHeight, k = Math.min(Math.max(2400 / w, 2), Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), 4096) / Math.max(w, h))
      tailler(Math.round(w * k), Math.round(h * k)); const peindre = tracer({ ...v, panneau: 0, carte: 1024, rayons: 512 })
      // en bandes, une grande image ne bloque pas la carte graphique d'un seul tenant
      gl.enable(gl.SCISSOR_TEST); for (let i = 0, n = 8; i < n; i++) { const y = Math.floor(toile.height * i / n); gl.scissor(0, y, toile.width, Math.floor(toile.height * (i + 1) / n) - y); peindre(); gl.flush() } gl.disable(gl.SCISSOR_TEST)
      const p = new Promise<Blob | null>(ok => toile.toBlob(ok, 'image/png')); this.dessiner(v, definition); return p
    },
    detruire() { for (const c of [bruit, surface, ...ondes, brute, lumiere]) if (c) jeter(c); gl.deleteTexture(forme); gl.deleteBuffer(indices); gl.deleteVertexArray(vide); poubelle.forEach(f => f()); if (!toile.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
export type Moteur = NonNullable<ReturnType<typeof creerMoteur>>

