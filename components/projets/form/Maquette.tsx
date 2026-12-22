'use client'
import { useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { Scene } from '@/components/scene/Scene'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import {
  BackSide, BufferAttribute, BufferGeometry, Color, DecrementWrapStencilOp, DirectionalLight, DoubleSide, FrontSide, Group, IncrementWrapStencilOp, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, LineSegments,
  Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, NoColorSpace, NoToneMapping, NotEqualStencilFunc, Object3D, PerspectiveCamera, Plane, PlaneGeometry, ShaderMaterial, ShadowMaterial, Texture, Vector2, Vector3, Vector4, type IUniform, type WebGLProgramParametersWithUniforms,
} from 'three'
import { prechargerModele, useModele } from '@/lib/modele'
import { borner, lisser, melanger, pointeur, suivre } from '@/lib/mouvement'
import { COTES, REPERES } from './textes'
import s from './Traversee.module.css'
import { arretA, etapeA, PAYSAGE, PORTRAIT, soleil, vueA } from './vues'

export const PAPIER = '#e9e7e1', ENCRE = '#1b1b19', BLEU = '#1c2bdc'

/** Ce que la page dit à la scène ; muté à chaque image, jamais dans un état React. */
export type Etat = {
  /** défilement, en centièmes d'écran */
  t: number
  /** valeurs posées à la réglette : hauteur de la lame, place de la coupe, heure ; null = le défilement décide */
  regle: [number | null, number | null, number | null]
  /** rotation au doigt, en degrés */
  tour: [number, number]
  /** mouvement réduit : on passe d'un dessin à l'autre sans voyage */
  direct: boolean
  /** étiquettes HTML accrochées au modèle, dans l'ordre de REPERES */
  etiquettes: (HTMLElement | null)[]
}

const DOSSIER = '/models/projets/form/', petit = typeof window !== 'undefined' && innerWidth < 900
const MODELE = DOSSIER + 'bibliotheque.glb', CARTES = ['corps', 'terrain'].map(n => `${DOSSIER}lumiere-${n}${petit ? '-petit' : ''}.webp`)
if (typeof window !== 'undefined') prechargerModele(MODELE)

type Uniformes = Record<string, IUniform>
const SITE = /* glsl */`uniform float uSite; vec3 etendre(vec3 p){ return p + uSite * 90. * (step(vec3(55.98, 31.98, 1e4), p) - step(p, vec3(-21.98, -19.98, -8.39))); }\n`

/** Pendant la visite, les passants s'écartent de notre chemin. */
const ECART = /* glsl */`uniform float uBrume; float ecart(vec2 p){ vec2 d = p - cameraPosition.xy; return uBrume * (d.y < 0. ? -1. : 1.) * .75 * (1. - smoothstep(1.6, 4.2, length(d))) * (1. - smoothstep(1., 1.7, abs(d.y))); }`

/** Plâtre : à plat comme du papier en mode trait, éclairé par le vrai soleil et la lumière cuite en mode matière. */
function platre(U: Uniformes, lames: Plane[], defines: Record<string, string> = {}, carte?: Texture) {
  const m = new MeshLambertMaterial({ color: '#f4f2ee', clippingPlanes: lames, clipShadows: true, flatShading: !('GENS' in defines) })
  m.defines = { ...defines, ...(carte && { CARTE: '' }) }
  m.onBeforeCompile = (s: WebGLProgramParametersWithUniforms) => {
    Object.assign(s.uniforms, U, carte && { uCarte: { value: carte } })
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      ${SITE} varying vec3 vMonde; varying vec3 vLum;
      #ifndef CARTE
        attribute vec4 color;
      #endif
      #ifdef GENS
        attribute vec2 uv1; uniform vec4 uLame; uniform float uHaut; ${ECART}
      #endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef SITE
        transformed = etendre(transformed);
      #endif
      #ifdef GENS // on ne coupe jamais quelqu'un en deux : il est là, ou il n'y est pas
        if (dot(uLame.xyz, vec3(uv * 100., 0.)) + uLame.w < 0. || uv1.x * 100. > uHaut - .2) transformed = vec3(0., 0., -999.);
        transformed.y += ecart(uv * 100.);
      #endif
      vMonde = (modelMatrix * vec4(transformed, 1.)).xyz;
      #ifdef CARTE
        vLum.xy = uv;
      #else
        vLum = color.rgb;
      #endif`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 uPapier, uFond, uCiel, uLampe, uJour; uniform float uPlatre, uExpo, uT; uniform float uBrume; uniform sampler2D uCarte; varying vec3 vMonde; varying vec3 vLum;
      float alea(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float grain(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
        return mix(mix(mix(alea(i), alea(i + vec3(1,0,0)), f.x), mix(alea(i + vec3(0,1,0)), alea(i + vec3(1,1,0)), f.x), f.y), mix(mix(alea(i + vec3(0,0,1)), alea(i + vec3(1,0,1)), f.x), mix(alea(i + vec3(0,1,1)), alea(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <opaque_fragment>', `
      #ifdef CARTE
        vec3 lum = texture2D(uCarte, vLum.xy).rgb; lum.b = max(lum.b, .25);
      #else
        vec3 lum = vec3(vLum.rg, max(vLum.b, .5)); // les bouts pris dans un mur n'ont pas reçu de jour
      #endif
      float jour = pow(lum.b, 1.2) * 2. * (.86 + .14 * normalize(cross(dFdx(vMonde), dFdy(vMonde))).z); lum *= lum; // dedans, l'œil s'habitue : le jour entrant est comprimé
      vec3 matiere = reflectedLight.directDiffuse + diffuseColor.rgb * (lum.r * uCiel + lum.g * uLampe + jour * uJour);
      float loin = length(vViewPosition);
      if (uPlatre > .01) matiere *= 1. + (grain(vMonde * 2.3) - .5) * .05 + (grain(vMonde * 46.) - .5) * .11 * (1. - smoothstep(3., 16., loin));
      #ifdef LAMPE
        matiere += uLampe * 1.4;
      #endif
      outgoingLight = mix(uPapier, 1. - exp(-matiere * uExpo * 1.6), uPlatre);
      #ifdef EAU // la rivière reste un dessin, même dans la visite
        float f0 = vMonde.x - 31.6 - .5 * sin(vMonde.y * .13 + 2.4), k = floor(f0 + .5), e = f0 - k - .16 * sin(vMonde.y * .9 + k + uT * .7), w = fwidth(f0);
        float trait = (1. - smoothstep(.55, 1.5, abs(e) / max(w, .012))) * (1. - smoothstep(.12, .4, w));
        outgoingLight = mix(outgoingLight * mix(1., .93, uPlatre), vec3(.011), trait * mix(.8, .5, uPlatre));
      #endif
      outgoingLight = mix(outgoingLight, uFond, uBrume * smoothstep(26., 74., loin));
      #include <opaque_fragment>`)
  }
  return m
}

/** Tranches : derrière la lame, on compte les faces qui tournent le dos moins celles qui font face. Là où il en reste, la lame est dans la matière : un grand plan bleu s'y affiche. */
function trancher(U: Uniformes, volumes: [Mesh, boolean][], lame: Plane, autre: Plane, rang: number) {
  const T: Mesh[] = []
  for (const [v, site] of volumes) for (const [side, op] of [[BackSide, IncrementWrapStencilOp], [FrontSide, DecrementWrapStencilOp]] as const) {
    const m = new MeshBasicMaterial({ side, clippingPlanes: [lame], colorWrite: false, depthWrite: false, depthTest: false, stencilWrite: true, stencilFail: op, stencilZFail: op, stencilZPass: op })
    if (site) m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + SITE).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = etendre(transformed);') }
    const o = new Mesh(v.geometry, m); o.frustumCulled = false; o.renderOrder = rang; v.parent!.add(o); T.push(o)
  }
  const plan = new Mesh(new PlaneGeometry(600, 600), new MeshBasicMaterial({ color: BLEU, side: DoubleSide, clippingPlanes: [autre], stencilWrite: true, stencilFunc: NotEqualStencilFunc }))
  plan.renderOrder = rang + 1; plan.onAfterRender = r => r.clearStencil(); T.push(plan)
  return T
}

/** Traits : chaque segment est un rectangle qui garde son épaisseur en pixels, avec des bords lissés. */
const plume = (U: Uniformes, lames: Plane[], epaisseur: number, defines = {}) => new ShaderMaterial({
  uniforms: { ...U, uE: { value: epaisseur }, uOpa: { value: 1 } }, defines, clipping: true, clippingPlanes: lames, transparent: true, depthWrite: false,
  vertexShader: /* glsl */`
    attribute vec3 a, b; uniform vec2 uEcran; uniform float uE, uTrait; varying float vCote;
    ${SITE}
    #include <clipping_planes_pars_vertex>
    void main() {
      #ifdef SITE
        vec4 A = modelViewMatrix * vec4(etendre(a), 1.), B = modelViewMatrix * vec4(etendre(b), 1.);
      #else
        vec4 A = modelViewMatrix * vec4(a, 1.), B = modelViewMatrix * vec4(b, 1.);
      #endif
      float n = -.08; // un trait qui passe derrière l'œil est raccourci
      if (A.z > n && B.z > n) { gl_Position = vec4(2., 2., 2., 1.); return; }
      if (A.z > n) A = mix(B, A, (B.z - n) / (B.z - A.z)); else if (B.z > n) B = mix(A, B, (A.z - n) / (A.z - B.z));
      A.xyz *= 1. - min(.0016, -.022 / A.z); B.xyz *= 1. - min(.0016, -.022 / B.z); // devant la surface qu'il borde
      vec4 P = projectionMatrix * A, Q = projectionMatrix * B, c = position.x < .5 ? P : Q, mvPosition = position.x < .5 ? A : B;
      vec2 d = (Q.xy / Q.w - P.xy / P.w) * uEcran; float l = length(d); d = l > 0. ? d / l : vec2(1., 0.);
      float e = uE * uTrait * .5 + .7; vCote = position.y * e;
      c.xy += (vec2(-d.y, d.x) * position.y + d * (position.x * 2. - 1.)) * e / uEcran * 2. * c.w;
      gl_Position = c;
      #include <clipping_planes_vertex>
    }`,
  fragmentShader: /* glsl */`
    uniform float uE, uTrait, uOpa; uniform vec3 uTrace; varying float vCote;
    #include <clipping_planes_pars_fragment>
    void main() {
      #include <clipping_planes_fragment>
      float w = uE * uTrait * .5;
      gl_FragColor = vec4(uTrace, clamp(w + .5 - abs(vCote), 0., 1.) * uOpa);
      #include <colorspace_fragment>
    }`,
})
const QUAD = new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3), COINS = [0, 1, 2, 0, 2, 3]
function segments(p: Float32Array, m: ShaderMaterial) {
  const g = new InstancedBufferGeometry(), t = new InstancedInterleavedBuffer(p, 6)
  g.setAttribute('position', QUAD); g.setIndex(COINS); g.setAttribute('a', new InterleavedBufferAttribute(t, 3, 0)); g.setAttribute('b', new InterleavedBufferAttribute(t, 3, 3)); g.instanceCount = p.length / 6
  const o = new Mesh(g, m); o.frustumCulled = false; o.renderOrder = 2; return o
}

/** Remet un maillage compressé en mètres : lames, traits et lumière partagent alors le même repère. */
function enMetres(o: Mesh | LineSegments) {
  const g = o.geometry as BufferGeometry, p = g.attributes.position, a = new Float32Array(p.count * 3), v = new Vector3()
  for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(a, i * 3)
  return a
}

/** Assemble la bibliothèque : volumes, tranches, traits, contours des personnages. */
function monter(glb: Object3D, U: Uniformes, lames: Plane[], cartes: Texture[]) {
  const racine = new Group(), cabine = new Group(), paysage = new Group(), portrait = new Group(), volumes: [Mesh, boolean][] = []
  racine.add(cabine, paysage, portrait); glb.updateMatrixWorld(true)
  const chez = (n: string) => n.includes('cabine') ? cabine : n.includes('portrait') ? portrait : n.includes('lettres') ? paysage : racine
  const fins: Record<string, number> = { corps: 1.25, lettres: 1.5, portrait: 1.5, 2: .85, 3: .5, site: .55, cabine: .7 }
  glb.traverse(o => {
    const n = o.name
    if (o instanceof LineSegments) {
      const a = enMetres(o), ix = o.geometry.index!, p = new Float32Array(ix.count * 3)
      for (let i = 0; i < ix.count; i++) p.set(a.subarray(ix.getX(i) * 3, ix.getX(i) * 3 + 3), i * 3)
      const c = n.replace('traits_', ''); chez(n).add(segments(p, plume(U, lames, fins[c], c === 'site' ? { SITE: '' } : {})))
    } else if (o instanceof Mesh) {
      const g = o.geometry.clone().setAttribute('position', new BufferAttribute(enMetres(o), 3)), site = n === 'terrain' || n === 'eau', def: Record<string, string> = {}
      if (site) def.SITE = ''
      if (n === 'eau') { def.EAU = ''; g.setAttribute('color', new BufferAttribute(new Float32Array(g.attributes.position.count * 4).map((_, i) => +(i % 4 === 0)), 4)) }
      if (n === 'gens') { def.GENS = ''; g.computeVertexNormals() } // le fichier n'a pas de normales : tout est à facettes, sauf les gens
      if (n === 'lampes') def.LAMPE = ''
      const m = new Mesh(g, platre(U, n === 'gens' ? [] : lames, def, n === 'corps' ? cartes[0] : n === 'terrain' ? cartes[1] : undefined))
      m.castShadow = !['eau', 'livres', 'lampes', 'cabine'].includes(n); m.receiveShadow = true; m.frustumCulled = false; chez(n).add(m)
      if (n === 'gens') {
        const c = new MeshBasicMaterial({ color: ENCRE, side: BackSide })
        c.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uv1; uniform vec4 uLame; uniform float uHaut, uContour; ' + ECART)
          .replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uContour; if (dot(uLame.xyz, vec3(uv * 100., 0.)) + uLame.w < 0. || uv1.x * 100. > uHaut - .2) transformed = vec3(0., 0., -999.); transformed.y += ecart(uv * 100.);') }
        const k = new Mesh(g, c); k.frustumCulled = false; k.name = 'contour'; racine.add(k)
      } else if (!['eau', 'lampes', 'cabine'].includes(n)) volumes.push([m, site])
    }
  })
  const plate = trancher(U, volumes, lames[0], lames[1], -9), droite = trancher(U, volumes, lames[1], lames[0], -7); const plans = [plate, droite].map(t => t.at(-1)!); racine.add(...plans)
  // cotes : une ligne, deux tirets à 45 degrés
  const cotes = [0, 1].map(e => {
    const p: number[] = []
    for (const c of COTES) if (c.etape === e) {
      const [a, b] = [new Vector3(...c.a), new Vector3(...c.b)], d = b.clone().sub(a).normalize(), q = (e ? new Vector3(d.z, 0, -d.x) : new Vector3(-d.y, d.x, 0)).add(d).multiplyScalar(.28)
      p.push(...a.toArray(), ...b.toArray()); for (const x of [a, b]) p.push(...x.clone().sub(q).toArray(), ...x.clone().add(q).toArray())
    }
    const m = segments(new Float32Array(p), plume(U, [], .7)); (m.material as ShaderMaterial).depthTest = false; racine.add(m); return m.material as ShaderMaterial
  })
  return { racine, cabine, paysage, portrait, plate, droite, plans, cotes, contour: racine.getObjectByName('contour')! }
}

const rad = Math.PI / 180, r = new Vector3(), u = new Vector3(), c = new Vector3(), centre = new Vector3(), base = new Matrix4(), v3 = new Vector3()
const papier = new Color(PAPIER), sombre = new Color('#14151d'), encre = new Color(ENCRE), craie = new Color('#cfd3ea')

function Maquette({ etat }: { etat: RefObject<Etat> }) {
  const { scene: glb } = useModele(MODELE)
  const cartes = useTexture(CARTES, t => { for (const x of t as unknown as Texture[]) { x.flipY = false; x.colorSpace = NoColorSpace; x.anisotropy = 4; x.needsUpdate = true } }) as unknown as Texture[]
  const gl = useThree(x => x.gl)
  const { U, lames, m } = useMemo(() => {
    const val = (value: unknown): IUniform => ({ value })
    const U: Uniformes = {
      uSite: val(1), uPlatre: val(0), uExpo: val(1), uBrume: val(0), uT: val(0), uTrait: val(1), uContour: val(0), uHaut: val(1.2), uEcran: val(new Vector2()), uLame: val(new Vector4()),
      uPapier: val(papier), uFond: val(new Color(PAPIER)), uCiel: val(new Color()), uLampe: val(new Color()), uJour: val(new Color()), uTrace: val(new Color(ENCRE)),
    }
    const lames = [new Plane(new Vector3(0, 0, -1), 1.2), new Plane()]
    return { U, lames, m: monter(glb, U, lames, cartes) }
  }, [glb, cartes])
  useEffect(() => () => m.racine.traverse(o => { if (o instanceof Mesh) { o.geometry.dispose(); o.material.dispose() } }), [m])
  const soleilRef = useRef<DirectionalLight>(null), table = useRef<Mesh<PlaneGeometry, ShadowMaterial>>(null)
  const k = useRef({ t: -1, haut: 1.2, lame: 0, heure: 8, az: 0, el: 0, ix: 0, iy: 0, ombre: '' })

  useFrame((f, brut) => {
    const e = etat.current, q = k.current, neuf = q.t < 0, dt = neuf || e.direct ? 9 : brut, port = f.size.width < f.size.height, T = e.direct ? 0 : f.clock.elapsedTime
    q.t = suivre(q.t, e.direct ? arretA(e.t) : e.t, 9, dt)
    const vue = vueA(port ? PORTRAIT : PAYSAGE, q.t); const et = etapeA(q.t)
    q.haut = suivre(q.haut, (et === 0 ? e.regle[0] : null) ?? vue.haut, 12, dt); q.lame = suivre(q.lame, (et === 1 ? e.regle[1] : null) ?? vue.lame, 12, dt); q.heure = suivre(q.heure, e.regle[2] ?? vue.heure, 7, dt)
    q.az = suivre(q.az, e.tour[0], 9, dt); q.el = suivre(q.el, e.tour[1], 9, dt)

    // les deux lames : on garde ce qui est sous l'une et derrière l'autre
    lames[0].constant = q.haut; port ? lames[1].normal.set(-1, 0, 0) : lames[1].normal.set(0, 1, 0); lames[1].constant = port ? q.lame : -q.lame
    U.uLame.value.set(...lames[1].normal.toArray(), lames[1].constant + .25); if (port && q.t < 110) U.uLame.value.set(0, 1, 0, 1.9 + 60 * lisser(60, 110, q.t)) // sur le plan, personne à cheval sur le bord gauche
    U.uHaut.value = q.haut
    for (const o of m.plate) o.visible = q.haut < 7
    for (const o of m.droite) o.visible = port ? q.lame < 58 : q.lame > -24
    const [A, B] = m.plans; A.position.z = q.haut; B.position.set(port ? q.lame : 0, port ? 0 : q.lame, 0); B.rotation.set(port ? 0 : Math.PI / 2, port ? Math.PI / 2 : 0, 0)
    m.portrait.visible = port; m.paysage.visible = !port; m.paysage.position.z = m.portrait.position.z = -vue.lettres

    // caméra : un seul objectif, du géométral (0,6 degré) au regard (56 degrés)
    const cam = f.camera as PerspectiveCamera, ratio = f.size.width / f.size.height, cadre = port ? 0 : 1 - lisser(30, 95, q.t), H = Math.max(vue.h * melanger(1, f.size.height / (f.size.height - 226), cadre), vue.l / ratio), d = H / 2 / Math.tan(vue.fov * rad / 2)
    const az = (vue.az + q.az) * rad, el = (et === 2 ? borner(vue.el + q.el, 8, 80) : vue.el + q.el) * rad
    r.set(Math.cos(az), Math.sin(az), 0); c.set(Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el)); u.crossVectors(c, r)
    centre.set(vue.x, vue.y, vue.z); if (et === 1) port ? centre.x += q.lame - vue.lame : centre.y += q.lame - vue.lame
    centre.addScaledVector(u, -41 / f.size.height * H * cadre) // le plan tient entre l'en-tête et le cartouche (voir --m)
    if (port) centre.addScaledVector(u, -(H - vue.h) / 2 * vue.ancre); else centre.addScaledVector(r, (H * ratio - vue.l) / 2 * vue.ancre)
    // le pointeur penche la feuille : on découvre que le plan a une épaisseur. Au doigt, elle se balance un peu d'elle-même.
    const amp = e.direct ? 0 : [.15, .05, .05, .16][et], mou = pointeur.actif && !petit
    q.ix = suivre(q.ix, amp * (mou ? pointeur.nx : et === 0 ? Math.sin(T * .55) * lisser(3, 7, T) : 0), 3, dt); q.iy = suivre(q.iy, amp * (mou ? pointeur.ny : 0) * .8, 3, dt)
    c.addScaledVector(r, q.ix).addScaledVector(u, q.iy).normalize(); r.crossVectors(u, c).normalize(); u.crossVectors(c, r)
    cam.position.copy(centre).addScaledVector(c, d); cam.quaternion.setFromRotationMatrix(base.makeBasis(r, u, c)); cam.fov = vue.fov; cam.aspect = ratio; cam.near = Math.max(.06, d - 125); cam.far = d + 170; cam.updateProjectionMatrix(); cam.updateMatrixWorld()

    // lumière : soleil d'équinoxe, ciel et lampes cuits d'avance
    const dir = soleil(q.heure), jour = lisser(.02, .3, dir[2]), nuit = lisser(18, 19.6, q.heure), L = soleilRef.current!
    L.intensity = Math.PI * 1.08 * jour; L.color.setRGB(1, melanger(.86, .985, jour), melanger(.7, .955, jour)); L.position.set(...dir).multiplyScalar(80).add(L.target.position)
    U.uCiel.value.setRGB(.56, .585, .64).multiplyScalar(melanger(melanger(.35, 1, jour), .045, nuit)); U.uLampe.value.setRGB(1, .985, .95).multiplyScalar(lisser(17, 19, q.heure) * 1.25)
    U.uJour.value.setRGB(.6, .592, .575).multiplyScalar(melanger(.3, 1, vue.brume) * (1 - nuit) * melanger(.35, 1, jour))
    U.uFond.value.lerpColors(papier, sombre, nuit * vue.platre); U.uTrace.value.lerpColors(encre, craie, nuit * vue.platre)
    const cle = [q.heure.toFixed(2), q.lame.toFixed(1), q.haut.toFixed(1), vue.lettres.toFixed(1), et].join()
    if (cle !== q.ombre) { q.ombre = cle; L.shadow.needsUpdate = true }
    gl.setClearColor(U.uFond.value); U.uSite.value = vue.site; U.uPlatre.value = vue.platre; U.uExpo.value = vue.expo; U.uBrume.value = vue.brume; U.uT.value = T
    const dpr = gl.getPixelRatio(); gl.getDrawingBufferSize(U.uEcran.value); U.uTrait.value = dpr * melanger(.7, 1, borner(vue.trait * 1.6 - .6)); U.uContour.value = vue.brume > .5 ? .0028 : H / f.size.height * (.55 + .6 * vue.trait)
    m.racine.traverse(o => { if (o instanceof Mesh && o.material instanceof ShaderMaterial && !m.cotes.includes(o.material)) o.material.uniforms.uOpa.value = vue.trait })
    m.cotes[0].uniforms.uOpa.value = 1 - lisser(34, 60, q.t); m.cotes[1].uniforms.uOpa.value = port ? 0 : lisser(176, 196, q.t) * (1 - lisser(240, 268, q.t))
    table.current!.visible = vue.site < .02; table.current!.material.opacity = .2 * vue.platre * (1 - nuit)

    // la cabine inclinée monte et descend, avec un arrêt à chaque gradin
    const p = T / 6 % 12, n = Math.floor(p), a = n + lisser(.4, 1, p - n), g = a < 6 ? a : 12 - a
    m.cabine.position.set(4.3 + 3.9 * g, 1.2, -.75 * g)

    // étiquettes : du modèle vers l'écran
    REPERES.forEach((x, i) => {
      const h = e.etiquettes[i]; if (!h || x.etape !== et) return
      v3.set(...(port && x.portrait || x.p)); if (x.suitLame) port ? v3.x = q.lame : v3.y = q.lame
      v3.project(cam); h.style.transform = `translate(${((v3.x + 1) / 2 * f.size.width).toFixed(1)}px,${((1 - v3.y) / 2 * f.size.height).toFixed(1)}px)`
    })
  })

  return <>
    <primitive object={m.racine} />
    <directionalLight ref={soleilRef} castShadow shadow-mapSize={petit ? 1024 : 2048} shadow-bias={-.0005} shadow-normalBias={.02} shadow-autoUpdate={false} shadow-radius={2.4} target-position={[17, 4, -2]}>
      <orthographicCamera attach="shadow-camera" args={[-44, 44, 44, -44, 10, 170]} />
    </directionalLight>
    <mesh ref={table} position-z={-8.42} receiveShadow><planeGeometry args={[400, 400]} /><shadowMaterial transparent opacity={0} /></mesh>
  </>
}

export default function Toile({ etat, quandPrete }: { etat: RefObject<Etat>; quandPrete: () => void }) {
  return (
    <Scene immediat toujours className={s.toile} quandPrete={quandPrete} gl={{ stencil: true }} shadows="percentage" onCreated={e => { e.gl.toneMapping = NoToneMapping; e.gl.localClippingEnabled = true }}>
      <Maquette etat={etat} />
    </Scene>
  )
}
