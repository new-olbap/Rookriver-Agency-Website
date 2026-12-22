import { COTE, type Doigt, type Forme } from './modes'
import { CORPS_F, CORPS_V, FIN, FLOU, GRAIN_F, GRAIN_V, PAS, PLEIN, TABLE, TAS_F, TAS_V } from './shaders'

export type Grain = 'sable' | 'sel' | 'cuivre'
/** cadre utile en pixels : ce que laissent libre la navigation, le titre et le panneau */
export type Cadre = { gauche: number; droite: number; haut: number; bas: number }
export type Vue = { forme: Forme; grain: Grain; doigts: Doigt[]; cadre: Cadre; /** taille du cadre entier, en pixels CSS */ L: number; H: number; tour: number; plongee: number; onde: number; fond: number[] }
type U = number | number[] | Float32Array | WebGLTexture | { i: number }

const NUM: Record<Forme, number> = { carree: 0, ronde: 1, tour: 2 }, FOV = Math.tan(12 * Math.PI / 180), PRES = 1.5, LOIN = 24

/** appareil photo : la plaque remplit le cadre utile, quel que soit l'écran */
function viseur(v: Vue) {
  const c = v.cadre, a = v.tour, e = v.plongee, sa = Math.sin(a), ca = Math.cos(a), se = Math.sin(e), ce = Math.cos(e)
  const large = v.forme === 'carree' ? 2 * (ca + Math.abs(sa)) : 2.08
  const px = Math.min((c.droite - c.gauche) / large, (c.bas - c.haut) / (large * se + .16)) // pixels par unité au centre de la plaque
  const f = v.H / 2 / FOV, d = f / px, vers = [sa * ce, -ca * ce, se], droite = [ca, sa, 0], dessus = [-sa * se, ca * se, ce], oeil = vers.map(x => x * d)
  const cx = (c.gauche + c.droite) / v.L - 1, cy = 1 - (c.haut + c.bas) / v.H, sx = 2 * f / v.L, sy = 2 * f / v.H, zz = (LOIN + PRES) / (LOIN - PRES), zw = -2 * LOIN * PRES / (LOIN - PRES)
  const m = new Float32Array(16)
  for (let i = 0; i < 3; i++) { const w = -vers[i]; m[i * 4] = droite[i] * sx + w * cx; m[i * 4 + 1] = dessus[i] * sy + w * cy; m[i * 4 + 2] = w * zz; m[i * 4 + 3] = w }
  m[12] = d * cx; m[13] = d * cy; m[14] = d * zz + zw; m[15] = d
  return { m, d, f, cx, cy, sx, sy, vers, droite, dessus, oeil }
}
/** point de la plaque sous un pixel */
export function viser(v: Vue, x: number, y: number): [number, number] {
  const c = viseur(v), a = (x / v.L * 2 - 1 - c.cx) / c.sx, b = (1 - y / v.H * 2 - c.cy) / c.sy, r = [0, 1, 2].map(i => c.droite[i] * a + c.dessus[i] * b - c.vers[i]), t = -c.oeil[2] / r[2]
  return [c.oeil[0] + r[0] * t, c.oeil[1] + r[1] * t]
}

/** solide de révolution (ou prisme) : profil de bas en haut, normale par facette */
function tourner(profil: [number, number][], faces: number, lisse: boolean) {
  const s: number[] = [], k = lisse ? 1 : 1 / Math.cos(Math.PI / faces)
  for (let p = 1; p < profil.length; p++) {
    const [r0, z0] = profil[p - 1], [r1, z1] = profil[p], l = Math.hypot(r1 - r0, z1 - z0), nr = (z1 - z0) / l, nz = (r0 - r1) / l
    for (let i = 0; i < faces; i++) {
      const a = (i - .5) * 2 * Math.PI / faces, b = (i + .5) * 2 * Math.PI / faces, m = i * 2 * Math.PI / faces
      const q = (r: number, z: number, t: number) => { const n = lisse ? t : m; s.push(r * k * Math.cos(t), r * k * Math.sin(t), z, nr * Math.cos(n), nr * Math.sin(n), nz) }
      if (r0) { q(r0, z0, a); q(r0, z0, b); q(r1, z1, b) }
      if (r1) { q(r0, z0, a); q(r1, z1, b); q(r1, z1, a) }
    }
  }
  return s
}
const boule = (r: number, z: number, n: number, de: number): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = (de + (1 - de) * i / n) * Math.PI / 2; return [i === n ? 0 : r * Math.cos(a), z + r * Math.sin(a)] })

/** Rend null si la carte graphique ne sait pas écrire dans des textures à virgule. */
export function creerMoteur(toile: HTMLCanvasElement, o: { grains: number; lectures: number; marches: number }) {
  const contexte = toile.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!contexte) return null
  const gl: WebGL2RenderingContext = contexte
  const fin32 = gl.getExtension('EXT_color_buffer_float'); if (!fin32 && !gl.getExtension('EXT_color_buffer_half_float')) return null

  const prog = (v: string, f: string) => {
    const p = gl.createProgram()!
    for (const [t, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s) ?? 'shader'); gl.attachShader(p, s); gl.deleteShader(s) }
    gl.linkProgram(p); const loc = new Map<string, WebGLUniformLocation | null>()
    return (u: Record<string, U>) => {
      gl.useProgram(p); let n = 0
      for (const [k, x] of Object.entries(u)) {
        if (!loc.has(k)) loc.set(k, gl.getUniformLocation(p, k))
        const l = loc.get(k)!
        if (typeof x === 'number') gl.uniform1f(l, x)
        else if (x instanceof Float32Array) { if (x.length === 16) gl.uniformMatrix4fv(l, false, x); else gl.uniform4fv(l, x) }
        else if (Array.isArray(x)) { if (x.length === 2) gl.uniform2fv(l, x); else gl.uniform3fv(l, x) }
        else if ('i' in x) gl.uniform1i(l, x.i)
        else { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(l, n++) }
      }
    }
  }
  const texture = (interne: number, l: number, h: number, format: number, type: number, filtre: number, donnees: ArrayBufferView | null = null) => {
    const t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, interne, l, h, 0, format, type, donnees)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filtre], [gl.TEXTURE_MAG_FILTER, filtre], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    return t
  }
  const tampon = (...t: WebGLTexture[]) => { const f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); t.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0)); gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f }

  // les grains : une texture carrée, un texel chacun, déjà semés à la main
  const n = Math.round(Math.sqrt(o.grains)), N = n * n, rayon = .00195 * Math.sqrt(250000 / N), maille = Math.min(512, Math.round(1 / rayon)), depart = new Float32Array(N * 4)
  for (let i = 0; i < N; i++) {
    let x = 0, y = 0
    do { x = Math.random() * 1.98 - .99; y = Math.random() * 1.98 - .99 } while (Math.random() > .62 + .22 * Math.sin(3.1 * x + 1.7 * y + 1) * Math.sin(2.3 * y - 1.9 * x) + .16 * Math.sin(9 * x + 2) * Math.sin(8 * y + 4 * x))
    depart[i * 4] = x; depart[i * 4 + 1] = y
  }
  const [f4, t4] = fin32 ? [gl.RGBA32F, gl.FLOAT] : [gl.RGBA16F, gl.FLOAT], etat = (d: Float32Array | null) => { const p = texture(f4, n, n, gl.RGBA, t4, gl.NEAREST, d), v = texture(f4, n, n, gl.RGBA, t4, gl.NEAREST, d && new Float32Array(N * 4)); return { p, v, f: tampon(p, v) } }
  let A = etat(depart), B = etat(null)
  const onde = texture(gl.RG16F, COTE, COTE, gl.RG, gl.FLOAT, gl.LINEAR, new Float32Array(2 * COTE * COTE))
  const tas = texture(gl.RGBA16F, maille, maille, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR), flou = texture(gl.RGBA16F, maille, maille, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR), fTas = tampon(tas), fFlou = tampon(flou)

  // brossage : du bruit étiré dans un sens, avec ses réductions pour rester net de loin sans moirer
  const S = 512, br = new Uint8Array(S * S)
  for (let j = 0; j < S; j++) { let a = Math.random(), b = Math.random(); const c = Math.random(); for (let t = 0; t < 2 * S; t++) { a += (Math.random() - a) * .10; b += (Math.random() - b) * .012; if (t >= S) br[j * S + t - S] = 255 * Math.min(1, Math.max(0, .5 + (a - .5) * .9 + (b - .5) * 2.2 + (c - .5) * .45)) } }
  const brosse = texture(gl.R8, S, S, gl.RED, gl.UNSIGNED_BYTE, gl.LINEAR, br); gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT)
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4)

  const E = .026, C = .005, bordure: [number, number][] = [[0, -E], [1 - C, -E], [1, -E + C], [1, -C], [1 - C, 0], [0, 0]]
  const solides: Record<string, number[]> = {
    carree: tourner(bordure, 4, false), ronde: tourner(bordure, 128, true), tour: tourner(bordure, 8, false),
    pied: [...tourner([[0, -.12], [.13, -.12], [.13, -.10], [.05, -.085], [.042, -.07], [.042, -E]], 40, true), ...tourner([[.042, -TABLE + .05], [.042, -.11]], 32, true), ...tourner([[.30, -TABLE], [.30, -TABLE + .035], [.285, -TABLE + .05], [.07, -TABLE + .062], [.042, -TABLE + .10]], 64, true)],
    vis: [...tourner([[.098, 0], [.098, .010], [.092, .015], [0, .015]], 48, true), ...tourner([[.062, .015], [.062, .050], [.055, .058], [0, .058]], 6, false), ...tourner([[.031, .057], [.031, .082], [.024, .091], [0, .091]], 24, true)],
    feutre: tourner([[.024, 0], [.030, .006], [.030, .026], [.022, .034]], 24, true),
    tige: [...tourner([[.022, .030], [.022, .046], [.013, .058], [.013, .30]], 24, true), ...tourner([[.013, .30], ...boule(.036, .335, 14, -.85)], 28, true)],
    table: [-9, -9, -TABLE, 0, 0, 1, 9, -9, -TABLE, 0, 0, 1, 9, 9, -TABLE, 0, 0, 1, -9, -9, -TABLE, 0, 0, 1, 9, 9, -TABLE, 0, 0, 1, -9, 9, -TABLE, 0, 0, 1],
  }
  const plan: Record<string, [number, number]> = {}, tout: number[] = []
  for (const [k, l] of Object.entries(solides)) { plan[k] = [tout.length / 6, l.length / 6]; for (const x of l) tout.push(x) }
  const vide = gl.createVertexArray(), corps = gl.createVertexArray()
  gl.bindVertexArray(corps); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tout), gl.STATIC_DRAW)
  for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12) }

  const pPas = prog(PLEIN, PAS), pTas = prog(TAS_V, TAS_F), pFlou = prog(PLEIN, FLOU), pCorps = prog(CORPS_V, CORPS_F), pGrain = prog(GRAIN_V, GRAIN_F), pFin = prog(PLEIN, FIN)
  const multi = Math.max(0, ...(gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) as Int32Array | null ?? [0]))

  let image = 0, cible: null | { l: number; h: number; ech: number; net: WebGLFramebuffer; brut: WebGLFramebuffer; c: WebGLTexture; z: WebGLTexture; r: WebGLRenderbuffer[] } = null
  const liberer = () => { if (!cible) return; gl.deleteFramebuffer(cible.net); gl.deleteFramebuffer(cible.brut); gl.deleteTexture(cible.c); gl.deleteTexture(cible.z); cible.r.forEach(r => gl.deleteRenderbuffer(r)); cible = null }
  function cibler(l: number, h: number) {
    if (cible?.l === l && cible.h === h) return cible
    liberer()
    const ech = Math.min(multi, l * h > 5e6 ? 2 : 4), c = texture(gl.RGBA16F, l, h, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR), z = texture(gl.DEPTH_COMPONENT24, l, h, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST), net = tampon(c)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, z, 0)
    const brut = gl.createFramebuffer()!, r = [[gl.RGBA16F, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].map(([f, a]) => { const b = gl.createRenderbuffer()!; gl.bindRenderbuffer(gl.RENDERBUFFER, b); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ech, f, l, h); gl.bindFramebuffer(gl.FRAMEBUFFER, brut); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, b); return b })
    return cible = { l, h, ech, net, brut, c, z, r }
  }

  function entasser() {
    gl.bindVertexArray(vide); gl.bindFramebuffer(gl.FRAMEBUFFER, fTas); gl.viewport(0, 0, maille, maille); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE)
    pTas({ uP: A.p, uV: A.v, uVolume: 4.19 * rayon ** 3 / .6 / (2 / maille) ** 2, uCote: maille }); gl.drawArrays(gl.POINTS, 0, N); gl.disable(gl.BLEND)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fFlou); pFlou({ uTas: tas, uE: [1 / maille, 1 / maille] }); gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  function dessiner(v: Vue, l: number, h: number) {
    const doigts = v.doigts.slice(0, 8)
    if (toile.width !== l || toile.height !== h) { toile.width = l; toile.height = h }
    const t = cibler(l, h), c = viseur(v), forme = { i: NUM[v.forme] }
    // la vis porte la première ombre, puis les tiges
    const objets = new Float32Array(36); objets.set([0, 0, .075, .062]); doigts.forEach((d, i) => objets.set([d.x, d.y, .34, .02], 4 * (i + 1)))
    const commun = { uVP: c.m, uOeil: c.oeil, uFond: v.fond, uForme: forme, uObjets: objets, uNb: { i: 1 + doigts.length }, uTas: tas, uFlou: flou, uOnde: onde }
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.brut); gl.viewport(0, 0, l, h); gl.enable(gl.DEPTH_TEST); gl.clearColor(v.fond[0], v.fond[1], v.fond[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.bindVertexArray(corps)
    const poser = (nom: string, mat: number, place = [0, 0, 0]) => { pCorps({ uMat: { i: mat }, uPlace: place }); gl.drawArrays(gl.TRIANGLES, ...plan[nom]) }
    pCorps({ ...commun, uBrosse: brosse, uMarches: { i: o.marches }, uPhase: v.onde, uPasOmbre: .062 / o.marches })
    poser(v.forme, 0); poser('vis', 1); poser('pied', 2)
    for (const d of doigts) { const p = [d.x, d.y, (1 - d.s) ** 2 * .5]; poser('feutre', 4, p); poser('tige', 1, p) }
    poser('table', 3)
    gl.bindVertexArray(vide); if (t.ech > 1) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE)
    pGrain({ ...commun, uP: A.p, uV: A.v, uRayon: rayon, uPx: c.f * h / v.H, uGrain: { i: ['sable', 'sel', 'cuivre'].indexOf(v.grain) }, uDroite: c.droite, uDessus: c.dessus, uVers: c.vers, uFin: t.ech > 1 ? .06 : .5 })
    gl.drawArrays(gl.POINTS, 0, N); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.disable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.brut); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.net); gl.blitFramebuffer(0, 0, l, h, 0, 0, l, h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST)
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT])
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    pFin({ uImage: t.c, uProf: t.z, uTaille: [l, h], uFocale: [c.d + .04, .027], uPlans: [PRES, LOIN], uLectures: { i: o.lectures } }); gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  return {
    onde(d: Float32Array) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, onde); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, COTE, COTE, gl.RG, gl.FLOAT, d) },
    pas(dt: number, forme: Forme, force: number, souffle: boolean) {
      gl.bindVertexArray(vide); gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, B.f); gl.viewport(0, 0, n, n)
      pPas({ uP: A.p, uV: A.v, uOnde: onde, uFlou: flou, uDt: dt, uForce: force, uSouffle: +souffle, uForme: { i: NUM[forme] }, uImage: { i: image = (image + 1) % 1e6 } }); gl.drawArrays(gl.TRIANGLES, 0, 3); [A, B] = [B, A]
      entasser()
    },
    entasser, dessiner,
    /** photographie à au moins 2400 px de large, lue dans la foulée */
    image(v: Vue): Promise<Blob | null> {
      const l0 = toile.width, h0 = toile.height, max = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number, e = Math.min(Math.max(2400, l0) / v.L, max / v.L, max / v.H)
      // sans titre ni panneau, la plaque revient au milieu
      dessiner({ ...v, cadre: { gauche: v.L * .07, droite: v.L * .93, haut: v.H * .08, bas: v.H * .87 } }, Math.round(v.L * e), Math.round(v.H * e))
      const p = new Promise<Blob | null>(r => toile.toBlob(r, 'image/png')); dessiner(v, l0, h0); return p
    },
    /** libère le contexte seulement si la toile a quitté la page : perdu, il ne revient pas quand l'effet se relance */
    detruire() { liberer(); [A, B].forEach(e => { gl.deleteTexture(e.p); gl.deleteTexture(e.v); gl.deleteFramebuffer(e.f) }); [onde, tas, flou, brosse].forEach(t => gl.deleteTexture(t)); if (!toile.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
export type Moteur = NonNullable<ReturnType<typeof creerMoteur>>
