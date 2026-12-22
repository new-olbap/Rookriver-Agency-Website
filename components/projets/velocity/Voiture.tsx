'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { borner, lisser, melanger, suivre } from '@/lib/mouvement'
import { CIEL, ENV } from './glsl'
import { ambiance, capAstre, piste, VMAX } from './monde'
import type { Config } from './options'

const MODELE = '/models/projets/velocity/voiture.glb'
const coul = () => ({ value: new THREE.Color() }), nb = (value = 0) => ({ value })
/** Uniformes communs à tous les matériaux : le ciel, l'astre, la vitesse. */
const U = { uZen: coul(), uMi: coul(), uHor: coul(), uSel: coul(), uMont: coul(), uAstre: coul(), uDir: { value: new THREE.Vector3(0, .3, -1) }, uLum: nb(1), uNuit: nb(), uS: nb(), uV: nb(), uT: nb() }
const P = { uA: coul(), uB: coul(), uFront: nb(), uFlou: nb(), uSigne: nb(), uFeu: nb() }

const BRUIT = /* glsl */`
float hach(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float fil(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hach(i), hach(i + vec2(1, 0)), f.x), mix(hach(i + vec2(0, 1)), hach(i + vec2(1, 1)), f.x), f.y); }`

type Ajouts = { pars?: string; sommet?: string; couleur?: string; vernis?: string; sortie?: string }
/** Greffe notre ciel et l'occlusion cuite sur un matériau physique de three. */
function equiper<T extends THREE.MeshStandardMaterial>(m: T, cle: string, a: Ajouts = {}) {
  m.customProgramCacheKey = () => 'velocity-' + cle
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, P)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 color; varying float vAo; varying vec3 vMonde;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 monde = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          monde = instanceMatrix * monde;
        #endif
        vMonde = (modelMatrix * monde).xyz; vAo = color.r; ${a.sommet ?? ''}`)
    sh.fragmentShader = '#define USE_ENVMAP\n#define ENVMAP_TYPE_PMREM\n' + sh.fragmentShader
      .replace('#include <envmap_common_pars_fragment>', '')
      .replace('#include <envmap_physical_pars_fragment>', BRUIT + ENV + (a.pars ?? ''))
      .replace('#include <color_fragment>', a.couleur ?? '')
      .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n' + (a.vernis ?? ''))
      .replace('#include <opaque_fragment>', (a.sortie ?? '') + '\n#include <opaque_fragment>')
  }
  return m
}

const LAQUE: Ajouts = {
  pars: /* glsl */`
    uniform vec3 uA, uB; uniform float uFront;
    // f : place le long de la voiture (0 au nez, 1 à la queue), g : place autour de la section. Le vent étire la limite en filets.
    float limite(out float f) {
      f = (3.2 - vMonde.x) / 7.; float g = atan(vMonde.y - .36, abs(vMonde.z) + .03), vif = smoothstep(0., .10, uFront) * smoothstep(1.02, .9, uFront);
      float d = (fil(vec2(g * 9., f * 1.6 - uT * .10 * uV)) - .5) * .20 + (fil(vec2(g * 31., f * 3.5 - uT * .3 * uV)) - .5) * .085 + (fil(vec2(g * 95., f * 7. - uT * .7 * uV)) - .5) * .022;
      return uFront - f + d * vif;
    }`,
  couleur: /* glsl */`
    float f; float e = limite(f), aa = fwidth(e) * .8 + .0012, prise = smoothstep(-aa, aa, e);
    diffuseColor.rgb = mix(uA, uB, prise);`,
  vernis: /* glsl */`
    // la limite est en légère surépaisseur : elle accroche la lumière comme une goutte poussée par l'air
    float bosse = exp(-pow(e / .010, 2.)) * .0022; vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); vec3 r1 = cross(py, clearcoatNormal), r2 = cross(clearcoatNormal, px); float dt_ = dot(px, r1);
    clearcoatNormal = normalize(abs(dt_) * clearcoatNormal - sign(dt_) * (dFdx(bosse) * r1 + dFdy(bosse) * r2));`,
}

export function Voiture({ config }: { config: Config }) {
  const { nodes } = useGLTF(MODELE, false, true), roues = useRef<THREE.Group>(null)
  const m = useMemo(() => {
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o), ombreRoue = 'vAo *= mix(.22, 1., smoothstep(.70, .34, vMonde.y));'
    return {
      laque: equiper(new THREE.MeshPhysicalMaterial({ roughness: .42, metalness: .0, clearcoat: 1, clearcoatRoughness: 0 }), 'laque', LAQUE),
      noir: equiper(std({ color: '#0d0d0f', roughness: .42 }), 'noir'),
      verre: equiper(new THREE.MeshPhysicalMaterial({ color: '#050607', roughness: .02, transparent: true, opacity: .74, side: THREE.DoubleSide }), 'verre', { sortie: 'diffuseColor.a = clamp(diffuseColor.a + dot(totalSpecular, vec3(.33)), 0., 1.);' }),
      metal: equiper(std({ color: '#c9c7c4', roughness: .22, metalness: 1 }), 'metal'),
      jante: equiper(std({ color: '#b9b8b8', roughness: .26, metalness: 1 }), 'jante', { sommet: ombreRoue, couleur: 'diffuseColor.rgb *= .25 + .75 * vAo;' }),
      gomme: equiper(std({ color: '#141416', roughness: .78 }), 'gomme', { sommet: ombreRoue }),
      habitacle: equiper(std({ color: '#2a2526', roughness: .8 }), 'habitacle'),
      sangle: equiper(std({ color: '#d3260c', roughness: .6 }), 'sangle'),
      marque: equiper(new THREE.MeshPhysicalMaterial({ color: '#17110f', roughness: .5, clearcoat: 1, polygonOffset: true, polygonOffsetFactor: -2 }), 'marque'),
      feu_av: std({ color: '#000', emissive: '#fff6e6', emissiveIntensity: 3 }), feu_ar: std({ color: '#000', emissive: '#ff2408', emissiveIntensity: 2.6 }), ecran: std({ color: '#000', emissive: '#ffd9c9', emissiveIntensity: 1.2 }),
    }
  }, [])
  const caisse = useMemo(() => Object.values(nodes).filter((n): n is THREE.Mesh => (n as THREE.Mesh).isMesh && !/^(jante|moyeu|gomme)/.test(n.name)), [nodes])
  // une jante : un secteur modélisé une fois, répété autour de chaque moyeu
  const jante = useMemo(() => {
    const [nom, n] = ({ lune: ['jante_lune', 5], turbine: ['jante_turbine', 20], bras: ['jante_bras', 8] } as const)[config.jantes], src = nodes[nom] as THREE.Mesh, im = new THREE.InstancedMesh(src.geometry, m.jante, n), q = new THREE.Matrix4()
    for (let i = 0; i < n; i++) im.setMatrixAt(i, q.makeRotationX(i / n * Math.PI * 2).multiply(src.matrixWorld))
    im.frustumCulled = false; return im
  }, [config.jantes, nodes, m])
  useFrame(() => { roues.current!.children.forEach(r => { r.children[0].rotation.x = -(piste.s / .345) % (Math.PI * 2) * Math.sign(r.scale.x) }) })
  return <>
    {caisse.map(n => <mesh key={n.name} geometry={n.geometry} material={m[n.name.replace(/[.\d]+$/, '') as keyof typeof m]} position={n.position} quaternion={n.quaternion} scale={n.scale} renderOrder={n.name === 'verre' ? 3 : 1} />)}
    <group ref={roues}>
      {[[1.62, 1], [-1.62, 1], [1.62, -1], [-1.62, -1]].map(([x, z], i) => (
        // axe local X vers l'extérieur
        <group key={i} position={[x, .345, z * .79]} rotation-y={z * -Math.PI / 2}>
          <group>
            {(['gomme', 'moyeu'] as const).map(k => { const n = nodes[k] as THREE.Mesh; return <mesh key={k} geometry={n.geometry} material={k === 'gomme' ? m.gomme : m.jante} position={n.position} scale={n.scale} /> })}
            <primitive object={i ? jante.clone() : jante} />
          </group>
        </group>
      ))}
    </group>
  </>
}
useGLTF.preload(MODELE, false, true)

/** Tuile de sel dessinée une fois par la carte graphique : normales, crêtes, eau. Aucun fichier à télécharger. */
const TUILE = /* glsl */`
varying vec2 vUv; ${BRUIT}
const float N = 9.;
vec2 h2(vec2 p) { p = mod(p, N); return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float per(vec2 p, float n) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hach(mod(i, n)), hach(mod(i + vec2(1, 0), n)), f.x), mix(hach(mod(i + vec2(0, 1), n)), hach(mod(i + vec2(1, 1), n)), f.x), f.y); }
float relief(vec2 u) {
  vec2 x = u * N + (vec2(per(u * 36., 36.), per(u * 36. + 9., 36.)) - .5) * .34, n = floor(x), f = fract(x), mg, mr; float md = 8.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), r = g + h2(n + g) * .82 - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
  md = 8.;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = mg + vec2(i, j), r = g + h2(n + g) * .82 - f; if (dot(mr - r, mr - r) > .0001) md = min(md, dot(.5 * (mr + r), normalize(r - mr))); }
  float grain = per(u * 180., 180.) * .5 + per(u * 420., 420.) * .5;
  return exp(-md * md * 260.) * (.55 + .45 * per(u * 60., 60.)) + exp(-md * 9.) * .22 + grain * .10;
}
void main() {
  float e = 1. / 1024., h = relief(vUv), hx = relief(vUv + vec2(e, 0)), hy = relief(vUv + vec2(0, e));
  vec3 n = normalize(vec3(h - hx, .10, h - hy)); float eau = per(vUv * 3., 3.) * .6 + per(vUv * 8., 8.) * .4;
  gl_FragColor = vec4(n.x * .5 + .5, n.z * .5 + .5, h, eau);
}`

const SOL = /* glsl */`
varying vec3 vMonde; uniform sampler2D uTuile, uMiroir, uOmbre; uniform mat4 uProj, uOmbreM; uniform float uPhare;
${BRUIT}${CIEL}
void main() {
  vec3 v = cameraPosition - vMonde; float dist = length(v); v /= dist; vec2 p = vMonde.xz, u = vec2(p.x + uS, p.y) / 11.;
  // flou de vitesse : on allonge le gradient, et le filtre anisotrope de la carte graphique étale la texture dans le sens de la marche
  vec2 gx = dFdx(u) + vec2(uV * uV * .30, 0.), gy = dFdy(u);
  vec4 T = textureGrad(uTuile, u, gx, gy); vec3 n = normalize(vec3(T.r * 2. - 1., .9, T.g * 2. - 1.));
  float loin = smoothstep(10., 90., dist), file = smoothstep(.12, .8, uV);
  float raies = fil(vec2((p.x + uS) * .10, p.y * 9.)) * .6 + fil(vec2((p.x + uS) * .22, p.y * 31.)) * .4;
  float h = mix(T.b, .22 + raies * .30, file * .75), eau = smoothstep(.30, .62, mix(T.a, .5 + (raies - .5) * .7, file * .8)) * smoothstep(.55, .18, h);
  // lumière du sel
  float jour = max(dot(n, uDir), 0.) / max(uDir.y, .12); vec4 q = uOmbreM * vec4(vMonde, 1.); float o = 0.;
  if (abs(q.x - .5) < .5 && abs(q.y - .5) < .5) { float ray = .004 + .012 * clamp(length(p - clamp(p, vec2(-3.5, -.9), vec2(3.2, .9))), 0., 1.5); for (int i = 0; i < 12; i++) { float a = float(i) * 2.4 + hach(gl_FragCoord.xy) * 6.28, r = sqrt((float(i) + .5) / 12.) * ray; o += texture2D(uOmbre, q.xy + vec2(cos(a), sin(a)) * r).a; } o /= 12.; }
  vec2 b = max(abs(p - vec2(-.25, 0.)) - vec2(2.9, .62), 0.); float contact = exp(-length(b) * 3.4), roues = 0.;
  for (int i = 0; i < 4; i++) { vec2 c = p - vec2(i < 2 ? 1.62 : -1.62, i % 2 == 0 ? .79 : -.79); roues = max(roues, exp(-dot(c * vec2(5., 7.), c * vec2(5., 7.)))); }
  vec3 sel = uSel * (.80 + .22 * h) * mix(1., .62 + .40 * jour, .55 * (1. - uNuit * .6));
  sel *= mix(1., .62, o * clamp(uLum, 0., 1.)) * (1. - .72 * contact) * (1. - .6 * roues);
  // phares sur le sel
  vec2 w = p - vec2(2.8, 0.); float cone = smoothstep(.0, 1.2, w.x) * exp(-w.x * .085) * smoothstep(.62 + w.x * .22, .15 + w.x * .05, abs(abs(w.y) - .62 - w.x * .015));
  sel += vec3(1., .93, .8) * uPhare * cone * (.25 + .9 * h) * .9;
  // l'eau : plus le regard est rasant, plus elle devient miroir
  float f = pow(1. - v.y, 3.2); f = mix(f * mix(.25, 1., eau), f, loin); f = clamp(f + .05 * eau, 0., .97);
  vec4 m4 = uProj * vec4(vMonde, 1.); vec2 s = m4.xy / m4.w, ride = (n.xz * vec2(.010, .030) + (raies - .5) * vec2(.0, .02) * file) * min(1., 9. / dist);
  vec4 r = vec4(0.); float et = (.002 + .010 * file) * min(1., 14. / dist); for (int i = 0; i < 5; i++) r += texture2D(uMiroir, s + ride + vec2(0., (float(i) - 2.) * et)); r /= 5.;
  sel = mix(sel, uHor * .96, smoothstep(30., 260., dist) * .9);
  float voile = smoothstep(120., 1500., dist);
  gl_FragColor = vec4(sel * (1. - f) + r.rgb * f, 1. - f * (1. - r.a)); gl_FragColor *= 1. - voile;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

export function Sol() {
  const gl = useThree(t => t.gl), taille = useThree(t => t.size), sol = useRef<THREE.Mesh>(null)
  const o = useMemo(() => {
    const type = THREE.HalfFloatType, tuile = new THREE.WebGLRenderTarget(1024, 1024, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: gl.capabilities.getMaxAnisotropy(), depthBuffer: false })
    const miroir = new THREE.WebGLRenderTarget(16, 16, { type, samples: 0 }), ombre = new THREE.WebGLRenderTarget(512, 512, { depthBuffer: false })
    const cam = new THREE.PerspectiveCamera(), sun = new THREE.OrthographicCamera(-4.6, 4.6, 2.6, -2.6, 1, 40), plat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })
    const mat = new THREE.ShaderMaterial({
      vertexShader: 'varying vec3 vMonde; void main() { vec4 m = modelMatrix * vec4(position, 1.); vMonde = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }', fragmentShader: SOL, blending: THREE.NoBlending,
      uniforms: { ...U, uTuile: nb(tuile.texture as never), uMiroir: nb(miroir.texture as never), uOmbre: nb(ombre.texture as never), uProj: { value: new THREE.Matrix4() }, uOmbreM: { value: new THREE.Matrix4() }, uPhare: P.uFeu },
    })
    // tuile, une seule fois
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: TUILE, depthTest: false })); q.frustumCulled = false
    const s = new THREE.Scene(); s.add(q); gl.setRenderTarget(tuile); gl.render(s, sun); gl.setRenderTarget(null); q.geometry.dispose(); q.material.dispose()
    return { tuile, miroir, ombre, cam, sun, plat, mat, dir: new THREE.Vector3() }
  }, [gl])
  useEffect(() => () => { o.tuile.dispose(); o.miroir.dispose(); o.ombre.dispose(); o.mat.dispose(); o.plat.dispose() }, [o])
  useEffect(() => { const k = gl.getPixelRatio() * .6; o.miroir.setSize(Math.round(taille.width * k), Math.round(taille.height * k)) }, [o, gl, taille])
  useFrame(({ scene, camera }) => {
    const c = o.cam, m = sol.current!; m.visible = false
    const biais = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1)
    // reflet : la même scène vue depuis l'autre côté du sol
    c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
    const d = camera.getWorldDirection(new THREE.Vector3()); c.position.copy(camera.position); c.position.y *= -1; c.lookAt(c.position.x + d.x, c.position.y - d.y, c.position.z + d.z); c.updateMatrixWorld()
    o.mat.uniforms.uProj.value.copy(biais).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse)
    const auto = gl.autoClear; gl.setRenderTarget(o.miroir); gl.clear(); gl.render(scene, c)
    // ombre portée : redessinée seulement quand l'astre bouge
    if (o.dir.distanceToSquared(U.uDir.value) > 1e-5) {
      o.dir.copy(U.uDir.value); const dir = o.dir.clone(); dir.y = Math.max(dir.y, .17); dir.normalize()
      o.sun.position.copy(dir).multiplyScalar(18); o.sun.up.set(0, 1, 0); o.sun.lookAt(0, 0, 0); o.sun.updateMatrixWorld()
      const etire = 1 / Math.max(.35, dir.y); void etire
      o.mat.uniforms.uOmbreM.value.copy(biais).multiply(o.sun.projectionMatrix).multiply(o.sun.matrixWorldInverse)
      scene.overrideMaterial = o.plat; gl.setRenderTarget(o.ombre); gl.clear(); gl.render(scene, o.sun); scene.overrideMaterial = null
    }
    gl.setRenderTarget(null); gl.autoClear = auto; m.visible = true
  })
  return <mesh ref={sol} material={o.mat} rotation-x={-Math.PI / 2} renderOrder={-1} frustumCulled={false}><planeGeometry args={[6000, 6000]} /></mesh>
}

type Vue = { pos: [number, number, number]; vise: [number, number, number]; fov: number }
/** Caméras : à l'arrêt on est au ras du sel, lancée la voiture passe de profil. En portrait, la piste se dresse. */
const VUES: Record<string, Vue> = {
  repos: { pos: [6.2, .62, 15.2], vise: [.15, .62, 0], fov: 21 }, lance: { pos: [-.6, 1.05, 17], vise: [-.2, .72, 0], fov: 20 },
  laque: { pos: [7.4, 1.5, 8.6], vise: [.5, .45, 0], fov: 26 }, jantes: { pos: [2.5, .46, 3.6], vise: [1.62, .36, .8], fov: 24 }, verriere: { pos: [-4.4, 2.3, 5.2], vise: [-.2, .72, 0], fov: 27 }, feux: { pos: [6.6, .75, 2.6], vise: [2.3, .38, .1], fov: 25 }, heure: { pos: [3.2, .5, 19], vise: [0, 1.1, 0], fov: 25 },
}

export function Regie({ config, vue }: { config: Config; vue: string }) {
  const { camera, size } = useThree(), cam = camera as THREE.PerspectiveCamera
  const e = useRef({ pos: new THREE.Vector3(6.2, .62, 15.2), vise: new THREE.Vector3(.15, .62, 0), fov: 21, a: new THREE.Color(config.laque.a), b: new THREE.Color(config.laque.b), h: -1 }), lum = useRef<THREE.DirectionalLight>(null)
  useFrame((etat, dt) => {
    const k = e.current, v = piste.v
    U.uS.value = piste.s; U.uV.value = v; U.uT.value = etat.clock.elapsedTime
    P.uFront.value = v * 1.0; k.a.lerp(new THREE.Color(config.laque.a), 1 - Math.exp(-5 * dt)); k.b.lerp(new THREE.Color(config.laque.b), 1 - Math.exp(-5 * dt)); P.uA.value.copy(k.a); P.uB.value.copy(k.b)
    if (k.h !== piste.h) {
      k.h = piste.h; const a = ambiance(piste.h), c = capAstre(piste.h), haut = a.haut * Math.PI / 180
      U.uZen.value.set(a.zen); U.uMi.value.set(a.mi); U.uHor.value.set(a.hor); U.uSel.value.set(a.sel); U.uMont.value.set(a.mont); U.uAstre.value.set(a.astre); U.uLum.value = a.lum; U.uNuit.value = a.nuit
      U.uDir.value.set(Math.sin(c) * Math.cos(haut), Math.sin(haut), -Math.cos(c) * Math.cos(haut)); P.uFeu.value = .25 + a.nuit * 1.6
      lum.current!.position.copy(U.uDir.value).multiplyScalar(20); lum.current!.color.set(a.astre); lum.current!.intensity = a.lum * 1.3
    }
    // cadrage
    const portrait = lisser(1.25, .8, size.width / size.height), r = VUES.repos, l = VUES.lance, x = vue === 'piste' ? null : VUES[vue], t = lisser(.1, .9, v)
    const pos = new THREE.Vector3(...(x?.pos ?? r.pos.map((n, i) => melanger(n, l.pos[i], t)) as [number, number, number])), vise = new THREE.Vector3(...(x?.vise ?? r.vise.map((n, i) => melanger(n, l.vise[i], t)) as [number, number, number])), fov = x?.fov ?? melanger(r.fov, l.fov, t)
    void portrait
    const q = suivre(0, 1, 3.2, dt); k.pos.lerp(pos, q); k.vise.lerp(vise, q); k.fov = melanger(k.fov, fov, q)
    piste.az = suivre(piste.az, piste.azCible, 7, dt)
    const s = Math.sin(piste.az), c = Math.cos(piste.az), tourne = (p: THREE.Vector3) => new THREE.Vector3(p.x * c + p.z * s, p.y, p.z * c - p.x * s)
    cam.position.copy(tourne(k.pos)); const cible = tourne(k.vise); cam.fov = k.fov; cam.near = .3; cam.far = 4000; cam.lookAt(cible); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
    const dx = cible.x - cam.position.x, dy = cible.y - cam.position.y, dz = cible.z - cam.position.z, pente = Math.atan2(dy, Math.hypot(dx, dz)), foc = size.height / 2 / Math.tan(cam.fov * Math.PI / 360)
    piste.focale = foc; piste.horizon = .5 + Math.tan(pente) * foc / size.height; piste.cap = Math.atan2(dx, -dz)
  }, -2)
  return <directionalLight ref={lum} />
}
export { VMAX, borner }
