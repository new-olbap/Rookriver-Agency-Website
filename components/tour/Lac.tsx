'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DataTexture, HalfFloatType, LinearFilter, Matrix4, Mesh, PerspectiveCamera, RedFormat, FloatType, ShaderMaterial, Vector3, WebGLRenderTarget, type Camera } from 'three'
import type { Etat } from './etat'

/** Rides : équation d'onde sur une grille de 128 x 128 qui couvre 20 unités autour de la tour. L'eau contourne le pied octogonal. */
export class Rides {
  n = 128; t = 20
  a = new Float32Array(this.n * this.n); b = new Float32Array(this.n * this.n)
  mur = new Uint8Array(this.n * this.n)
  tex = new DataTexture(this.a, this.n, this.n, RedFormat, FloatType)
  vie = 0
  constructor() {
    this.tex.magFilter = this.tex.minFilter = LinearFilter
    this.tex.internalFormat = 'R16F' // un iPhone ne sait pas lisser du 32 bits : le lac y resterait plat
    this.pied(2.35)
    this.tex.needsUpdate = true
  }
  pied(r: number) {
    for (let j = 0; j < this.n; j++) for (let i = 0; i < this.n; i++) { const x = Math.abs((i + .5) / this.n * this.t - this.t / 2), z = Math.abs((j + .5) / this.n * this.t - this.t / 2); this.mur[j * this.n + i] = Math.max(x, z, (x + z) * .7071) < r ? 1 : 0 }
  }
  toucher(x: number, z: number, force: number, r = 2.2) {
    const cx = (x / this.t + .5) * this.n, cz = (z / this.t + .5) * this.n
    for (let j = Math.max(1, Math.floor(cz - r * 2)); j < Math.min(this.n - 1, cz + r * 2); j++) for (let i = Math.max(1, Math.floor(cx - r * 2)); i < Math.min(this.n - 1, cx + r * 2); i++) { const d = ((i - cx) ** 2 + (j - cz) ** 2) / (r * r); this.a[j * this.n + i] += force * Math.exp(-d) }
    this.vie = 6
  }
  pas(dt: number) {
    if ((this.vie -= dt) < 0) return
    const { n, mur } = this
    for (let k = 0; k < 2; k++) {
      const { a, b } = this
      for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
        const c = j * n + i; if (mur[c]) continue
        const h = a[c], o = (p: number) => mur[p] ? h : a[p]
        b[c] = ((o(c - 1) + o(c + 1) + o(c - n) + o(c + n)) * .5 - b[c]) * .988
      }
      this.a = b; this.b = a
    }
    this.tex.image.data = this.a; this.tex.needsUpdate = true
  }
}

const VERT = /* glsl */ `varying vec3 vW;varying vec4 vR;uniform mat4 uProj;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=uProj*w;gl_Position=projectionMatrix*viewMatrix*w;}`
const FRAG = /* glsl */ `
uniform sampler2D uReflet,uRides,uGrain,uPhrase;uniform float uT,uNiveau,uPhraseForce,uTremble,uReel,uTrouble,uMot,uHorizonY,uAncre;uniform vec3 uHaut,uHorizon,uProfond,uSoleil,uFeu,uLettres;uniform vec2 uRes;
varying vec3 vW;varying vec4 vR;
void main(){
  vec2 p=vW.xz;vec3 E=cameraPosition-vW;float dist=length(E);vec3 V=E/dist;
  vec2 g=(texture2D(uGrain,p*.055+uT*vec2(.0060,.0042)).rg+texture2D(uGrain,p*.131-uT*vec2(.0085,-.0060)).rg*.7+texture2D(uGrain,p*.37+uT*vec2(.012,.015)).rg*.28)-.99;
  g*=.17/(1.+dist*.045);
  vec2 r=p/20.+.5;float dans=step(0.,min(min(r.x,r.y),min(1.-r.x,1.-r.y)));
  float e=1./128.,h=texture2D(uRides,r).r;vec2 w=vec2(texture2D(uRides,r+vec2(e,0.)).r-h,texture2D(uRides,r+vec2(0.,e)).r-h)*dans;
  g+=clamp(w*5.5,-1.1,1.1);
  vec3 N=normalize(vec3(-g.x,1.,-g.y));
  float F=.10+.90*pow(1.-clamp(dot(N,V),0.,1.),3.2);
  vec3 R=reflect(-V,N);R.y=abs(R.y);
  vec3 ciel=mix(uHorizon,uHaut,smoothstep(.0,.26,R.y));ciel=mix(ciel,uHaut*.86,smoothstep(.22,.5,R.y));
  vec2 ru=vR.xy/vR.w+vec2(N.x,N.z*1.7)*.10/(1.+dist*.03);
  vec4 rf=texture2D(uReflet,ru);
  #ifdef TONE_MAPPING
  rf.rgb=toneMapping(rf.rgb);
  #endif
  vec3 reflet=mix(ciel,rf.rgb,clamp(rf.a*uReel,0.,1.));
  float sol=pow(max(dot(R,uSoleil),0.),420.)*3.+pow(max(dot(R,uSoleil),0.),46.)*.22;
  vec3 corps=mix(uProfond,uHaut,.22)+uHaut*clamp(h*dans*.8,-.05,.25);
  vec3 col=mix(corps,reflet,F);
  // la phrase que l'eau répond à celle d'en haut : posée sur la ligne d'eau, déformée par la pente de l'eau
  vec2 s=gl_FragCoord.xy/uRes;
  vec2 pu=s+vec2(0.,uAncre-uHorizonY)+vec2(N.x*.085,N.z*.15)*(.35+(1.-s.y)*.6)*uTremble;
  float l=texture2D(uPhrase,pu).r;
  // reflet d'un mot debout sur l'horizon, allongé et brisé par les rides ; la tour passe devant. Il pâlit vers nous, là où se pose le petit texte
  vec2 pm=vec2(s.x,uAncre+(uHorizonY-s.y)*.86)+vec2(N.x*.05,N.z*.1)*(.3+(uHorizonY-s.y)*2.2);
  float mo=texture2D(uPhrase,pm).g*uMot*(1.-clamp(rf.a*uReel,0.,1.))*mix(1.,.5,smoothstep(0.,.16,uHorizonY-s.y));
  col=mix(col,uLettres,mo*F*.62);
  col+=sol*uFeu;
  float brume=1.-exp(-dist*dist*.00016);
  col=mix(col,uHorizon,brume);
  col=mix(col,uLettres,l*uPhraseForce*(1.-clamp(rf.a*uReel,0.,1.)*.02));
  float A=mix(mix(.60,.93,smoothstep(.2,3.,uTrouble)),1.,F);A=max(A,max(brume,l*uPhraseForce));
  gl_FragColor=vec4(min(col,1.),A);
  #include <colorspace_fragment>
}`

/** Lac : reflet réel de la tour (rendu miroir), rides sous la main, et une phrase qui n'existe que dans l'eau. */
export function Lac({ etat, rides, reflet }: { etat: Etat; rides: Rides; reflet: number }) {
  const { gl, scene, size } = useThree(), ref = useRef<Mesh>(null)
  const cible = useMemo(() => new WebGLRenderTarget(8, 8, { type: HalfFloatType, samples: 0 }), [])
  const cam = useMemo(() => new PerspectiveCamera(), []), proj = useMemo(() => new Matrix4(), [])
  const mat = useMemo(() => new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, uniforms: { ...etat.u, uReflet: { value: cible.texture }, uProj: { value: proj }, uReel: { value: 0 } } }), [etat, cible, proj])
  const fond = useMemo(() => new ShaderMaterial({
    uniforms: etat.u, vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'uniform vec3 uProfond,uHorizon;varying vec3 vW;void main(){float d=distance(cameraPosition,vW);gl_FragColor=vec4(mix(uProfond,uHorizon,1.-exp(-d*d*.00016)),1.);\n#include <colorspace_fragment>\n}',
  }), [etat])
  useEffect(() => { etat.u.uRides.value = rides.tex }, [etat, rides])
  useEffect(() => { const k = gl.getPixelRatio() * reflet; cible.setSize(Math.max(8, Math.round(size.width * k)), Math.max(8, Math.round(size.height * k))) }, [size, reflet, cible, gl])
  useEffect(() => () => { cible.dispose(); mat.dispose(); fond.dispose() }, [cible, mat, fond])

  const v = useMemo(() => ({ o: new Vector3(), d: new Vector3(), q: new Vector3() }), [])
  useFrame(({ camera }: { camera: Camera }, dt) => {
    const y = etat.u.uNiveau.value; ref.current!.position.y = y
    rides.pas(dt); etat.u.uRides.value = rides.tex
    gl.getDrawingBufferSize(etat.u.uRes.value)
    if (reflet <= 0) { mat.uniforms.uReel.value = 0; return }
    // caméra miroir sous la surface
    camera.updateMatrixWorld(); v.o.setFromMatrixPosition(camera.matrixWorld); camera.getWorldDirection(v.d)
    cam.position.set(v.o.x, 2 * y - v.o.y, v.o.z); cam.up.set(0, -1, 0); v.q.set(v.o.x + v.d.x, 2 * y - (v.o.y + v.d.y), v.o.z + v.d.z); cam.lookAt(v.q)
    cam.projectionMatrix.copy((camera as PerspectiveCamera).projectionMatrix); cam.projectionMatrix.elements[8] *= -1; // objectif décentré, vu dans le miroir
    cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert()
    proj.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse)
    const eau = ref.current!.parent!; eau.visible = false; etat.u.uMiroir.value = 1
    const av = gl.getRenderTarget(), tm = gl.toneMapping, om = gl.shadowMap.autoUpdate
    gl.shadowMap.autoUpdate = false; gl.toneMapping = 0; gl.setRenderTarget(cible); gl.setClearAlpha(0); gl.clear(); gl.render(scene, cam); gl.setRenderTarget(av)
    gl.toneMapping = tm; gl.shadowMap.autoUpdate = om; eau.visible = true; etat.u.uMiroir.value = 0; mat.uniforms.uReel.value = 1
  }, -1)

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-9} material={fond} renderOrder={-2}><circleGeometry args={[2400, 48]} /></mesh>
      <mesh ref={ref} rotation-x={-Math.PI / 2} material={mat} renderOrder={5}><circleGeometry args={[2400, 64]} /></mesh>
    </group>
  )
}
