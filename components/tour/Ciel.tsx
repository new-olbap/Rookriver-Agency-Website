'use client'
import { Environment } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BackSide, Color, DirectionalLight, ShaderMaterial, Vector3 } from 'three'
import { usePrefs, heureLocale, type Heure } from '@/lib/prefs'
import type { Etat } from './etat'

type Lumiere = { soleil: [number, number, number]; feu: string; force: number; ambiante: number; env: number; expo: number; chaud: string; froid: string; sol: string }
/** Réglages de lumière par moment de la journée. Les couleurs du ciel et de l'eau viennent du CSS (styles/jetons.css), source unique. */
const L: Record<Heure, Lumiere> = {
  aube: { soleil: [.86, .22, .42], feu: '#ffc79b', force: 3.4, ambiante: .35, env: .95, expo: 1.0, chaud: '#ffb98a', froid: '#bfe6e4', sol: '#12302c' },
  jour: { soleil: [-.62, .62, .56], feu: '#fff0dc', force: 3.6, ambiante: .5, env: 1.0, expo: 1.02, chaud: '#fff3e2', froid: '#cdeee4', sol: '#17413a' },
  soir: { soleil: [-.88, .16, .34], feu: '#ff9c5e', force: 4.0, ambiante: .28, env: .9, expo: 1.0, chaud: '#ff9d60', froid: '#7fb9b0', sol: '#0d2723' },
  nuit: { soleil: [.5, .7, .35], feu: '#a9d6d6', force: 1.1, ambiante: .16, env: .42, expo: 1.05, chaud: '#6fb5a8', froid: '#5a9a94', sol: '#04100e' },
}

const VOUTE = /* glsl */ `varying vec3 d;uniform vec3 haut,horizon,sol,chaud,froid,soleil;
float boite(vec3 n,vec3 c,float a,float b){return smoothstep(a,b,dot(n,normalize(c)));}
void main(){vec3 n=normalize(d);vec3 c=mix(horizon,haut,smoothstep(0.,.5,n.y));c=mix(sol,c,smoothstep(-.10,.03,n.y));
c*=.05+.62*pow(max(0.,dot(n,normalize(vec3(soleil.x,.25,soleil.z)))*.5+.5),2.8);
c+=chaud*boite(n,vec3(soleil.x,.30,soleil.z*.55),.90,.965)*7.;c+=froid*boite(n,vec3(-soleil.x*1.5,.20,-.30),.955,.985)*2.6;
c+=chaud*boite(n,vec3(soleil.x*.2,.10,1.),.975,.992)*1.5;c+=froid*boite(n,vec3(soleil.x*.6,.5,-1.),.94,.98)*1.8;
gl_FragColor=vec4(c,1.);}`

export function useHeure(): Heure { const h = usePrefs(p => p.heure); return h === 'auto' ? heureLocale() : h }

/** Ciel réfléchi par le cuivre, soleil avec ombre, et passage d'une heure à l'autre en douceur. */
export function Ciel({ etat, ombres }: { etat: Etat; ombres: number }) {
  const heure = useHeure(), l = L[heure], soleil = useRef<DirectionalLight>(null)
  const { gl, scene } = useThree()
  const but = useMemo(() => {
    const css = getComputedStyle(document.documentElement), c = (n: string) => new Color(css.getPropertyValue(n).trim() || '#8fc3b1')
    void heure
    return { haut: c('--ciel-haut'), horizon: c('--ciel-horizon'), profond: c('--eau-fond'), lettres: c('--ciel-lettres'), feu: new Color(l.feu), dir: new Vector3(...l.soleil).normalize() }
  }, [heure, l])
  const voute = useMemo(() => new ShaderMaterial({ side: BackSide, depthWrite: false, toneMapped: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: VOUTE,
    uniforms: { haut: { value: but.haut }, horizon: { value: but.horizon }, sol: { value: new Color(l.sol) }, chaud: { value: new Color(l.chaud) }, froid: { value: new Color(l.froid) }, soleil: { value: but.dir } } }), [but, l])
  const pose = useRef(false)
  useEffect(() => { scene.environmentIntensity = l.env; gl.toneMappingExposure = l.expo; gl.shadowMap.needsUpdate = true }, [l, scene, gl])
  useFrame((_, dt) => {
    const k = pose.current ? 1 - Math.exp(-dt * 2.2) : 1; pose.current = true
    const u = etat.u
    u.uHaut.value.lerp(but.haut, k); u.uHorizon.value.lerp(but.horizon, k); u.uProfond.value.lerp(but.profond, k); u.uLettres.value.lerp(but.lettres, k); u.uFeu.value.lerp(but.feu, k); u.uSoleil.value.lerp(but.dir, k).normalize()
    u.uNuit.value += ((heure === 'nuit' ? 1 : heure === 'soir' ? .75 : heure === 'aube' ? .35 : 0) - u.uNuit.value) * k
    soleil.current!.position.copy(u.uSoleil.value).multiplyScalar(18); soleil.current!.color.copy(u.uFeu.value)
  })
  return <>
    <directionalLight ref={soleil} intensity={l.force} castShadow={ombres > 0} shadow-mapSize={[ombres || 256, ombres || 256]} shadow-bias={-.0006} shadow-normalBias={.02}
      shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={11} shadow-camera-bottom={-4} shadow-camera-near={1} shadow-camera-far={40} />
    <ambientLight intensity={l.ambiante} color={l.froid} />
    <Environment key={heure} frames={1} resolution={256} near={.1} far={30}><mesh material={voute}><sphereGeometry args={[10, 48, 32]} /></mesh></Environment>
  </>
}
