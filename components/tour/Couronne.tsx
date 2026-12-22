'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Matrix4, Mesh, ShaderMaterial, FrontSide } from 'three'
import type { Etat } from './etat'

const VERT = 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}'

/** L'éclaboussure est un volume calculé par lancer de rayons : huit doigts d'eau, un bourrelet, des perles qui se détachent,
 *  puis la même eau qui prend la forme du rempart. La lumière y entre et en sort pour de vrai, donc le titre derrière se brise dedans. */
const FRAG = /* glsl */ `
uniform float uT,uNiveau,uFront,uChaud,uH,uR0,uFl,uE,uDoigt,uPerle,uVol,uForme;
uniform vec3 uHaut,uHorizon,uProfond,uSoleil,uFeu,uLettres;uniform sampler2D uPhrase;uniform mat4 uVP;uniform vec2 uRes;
varying vec3 vW;
float hs(float n){return fract(sin(n*78.233)*43758.5453);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float carte(vec3 p){
  float r=length(p.xz),a=atan(p.x,p.z),k0=floor(a*1.2732395+.5),b0=a-k0*.78539816;
  float eclat=1e3,rempart=1e3;vec2 s=vec2(sin(b0),cos(b0))*r;
  if(uForme<1.){
    float H=uH*(1.+.07*sin(a*3.+1.)+.05*sin(a*5.+uT));
    float q=clamp(p.y/max(H,.01),-.3,1.);
    float R=uR0+uFl*(.30*q+.70*q*q*abs(q));
    float ht=uR0+uFl;
    float mur=max(abs(r-R)*.80-mix(uE*1.7,uE*.55,clamp(q,0.,1.)),p.y-H);
    float d=smin(mur,length(vec2(r-ht,p.y-H))-uE*(1.05+.30*cos(b0*8.)),.12);
    // le doigt du secteur et celui du voisin le plus proche : la surface reste continue
    for(int i=0;i<2;i++){
      float k=i==0?k0:k0+sign(b0+1e-5),b=a-k*.78539816;vec2 s=vec2(sin(b),cos(b))*r;k=mod(k+8.,8.);
      float h1=hs(k+11.),h2=hs(k+5.),h3=hs(k+2.)-.5;
      float L=uDoigt*(.62+.76*h1);vec2 dir=normalize(vec2(1.,.34+.22*h2));
      vec3 f=vec3(s.x-h3*.10*uDoigt,p.y-H,s.y-ht);
      float t=clamp(dot(f.yz,dir)/max(L,.01),0.,1.);
      vec3 c=vec3(h3*.34*t*L,dir.x*t*L-.10*t*t*L*L,dir.y*t*L);
      d=smin(d,length(f-c)-mix(uE*2.0,uE*.55,sqrt(t)),.17);
      vec3 bout=vec3(h3*.34*L,dir.x*L-.10*L*L,dir.y*L);
      d=smin(d,length(f-bout)-uPerle*(.75+.5*h2),.07);
      if(uVol>.01){
        vec3 v=bout+vec3(h3*.5,.42+.30*h2,.26+.16*h1)*uVol;
        d=smin(d,length(f-v)-uPerle*(.52+.42*h1),.05);
        d=min(d,length(f-v-vec3(.10*h3,.24+.16*h1,.12)*uVol)-uPerle*.34);
      }
    }
    eclat=d;
  }
  if(uForme>0.){
    float y=p.y,m=mix(1.30,1.79,smoothstep(.08,.58,y)),onde=.022*sin(a*8.+y*9.-uT*5.)*(1.-uChaud*.5);
    vec2 e1=vec2(abs(s.y-m-onde)-.165,abs(y-.36)-.80),e2=e1;e2.y=abs(y-.62)-1.11;
    float g=.055;float d1=length(max(e1+g,0.))+min(max(e1.x+g,e1.y+g),0.)-g;
    vec3 e3=vec3(e2,abs(s.x)-.505);float d2=length(max(e3+g,0.))+min(max(e3.x+g,max(e3.y+g,e3.z+g)),0.)-g;
    rempart=smin(d1,d2,.09);
  }
  float d=uForme<=0.?eclat:uForme>=1.?rempart:mix(eclat,rempart,uForme);
  return max(d,uFront-uNiveau-p.y);
}
vec3 normale(vec3 p){vec2 e=vec2(.0035,-.0035);return normalize(e.xyy*carte(p+e.xyy)+e.yyx*carte(p+e.yyx)+e.yxy*carte(p+e.yxy)+e.xxx*carte(p+e.xxx));}
vec3 ciel(vec3 d){
  vec3 c=d.y>0.?mix(uHorizon,uHaut,smoothstep(0.,.55,d.y)):mix(uHorizon,mix(uHaut,uProfond,.45),smoothstep(0.,.45,-d.y));
  // un liseré sombre sur les bords, comme en photo de verre : c'est lui qui dessine l'eau
  return c*mix(1.,.30,smoothstep(.55,.98,abs(d.x)));
}
vec3 reflet(vec3 d){vec3 c=ciel(d);c+=uFeu*(smoothstep(.90,.96,dot(d,normalize(vec3(uSoleil.x,.45,uSoleil.z*.6))))*1.6+pow(max(dot(d,uSoleil),0.),240.)*5.);c+=vec3(.8,1.,.96)*smoothstep(.95,.985,dot(d,normalize(vec3(-uSoleil.x,.35,.3))))*.9;return c;}
/** ce qu'il y a derrière : le dégradé du ciel et le titre de la page, là où ils sont vraiment à l'écran */
vec3 fond(vec3 p,vec3 d){
  if(d.z>-.05)return ciel(d);
  vec3 q=p+d*((-9.-p.z)/d.z);vec4 c=uVP*vec4(q,1.);vec2 uv=c.xy/c.w*.5+.5;
  vec3 k=ciel(d);
  if(d.y>-.02&&uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)k=mix(k,uLettres,texture2D(uPhrase,uv).g);
  return k;
}
void main(){
  vec3 rd=normalize(vW-cameraPosition),p=vW-vec3(0.,uNiveau,0.);
  vec3 col=vec3(0.),att=vec3(1.);float sens=1.,vu=0.;float t=0.;
  int reste=96;
  for(int k=0;k<5;k++){
    bool touche=false;t=0.;
    for(int i=0;i<44;i++){
      if(reste--<=0)break;
      vec3 q=p+rd*t;float d=carte(q)*sens;
      if(d<.0025){touche=true;break;}
      t+=max(d*.82,.004);
      if(sens>0.&&(dot(q.xz,q.xz)>14.&&t>1.||q.y<-.35||q.y>4.6))break;
      if(t>9.)break;
    }
    vec3 q=p+rd*t;
    if(!touche){if(sens<0.)att*=exp(-t*vec3(.62,.13,.17));p=q;break;}
    if(sens<0.)att*=exp(-t*vec3(.62,.13,.17));
    if(k==0)vu=smoothstep(-.12,.10,q.y);
    vec3 n=normale(q)*sens;float c=max(dot(n,-rd),0.),F=.02+.98*pow(1.-c,5.);
    if(sens>0.)col+=att*F*reflet(reflect(rd,n));
    // la braise du cuivre éclaire l'eau par en dessous
    col+=att*vec3(1.,.42,.14)*uChaud*exp(-max(q.y+uNiveau-uFront,0.)*4.5)*.9;
    vec3 r=refract(rd,n,sens>0.?.7519:1.33);
    if(dot(r,r)<.01){rd=reflect(rd,n);p=q+n*.012;continue;}
    att*=1.-F*(sens>0.?1.:.35);rd=r;p=q-n*.012;sens=-sens;
  }
  if(vu<=0.)discard;
  col+=att*fond(p+vec3(0.,uNiveau,0.),rd);
  gl_FragColor=vec4(col,vu);
  #include <colorspace_fragment>
}`

const L = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** Pose l'éclaboussure `t` secondes après l'impact ; `forme` la fait passer au rempart. */
export function poserCouronne(etat: Etat, t: number, forme: number) {
  const u = etat.u, k = Math.sqrt(Math.min(t, 1.4))
  u.uH.value = 1.34 * L(-.05, .62, t); u.uR0.value = .62 + .66 * k; u.uFl.value = .16 + .46 * L(.05, .9, t); u.uE.value = .035 + .05 * L(0, .35, t)
  u.uDoigt.value = 1.32 * L(.10, .95, t); u.uPerle.value = .15 * L(.16, .6, t); u.uVol.value = Math.max(0, t - .42) * 1.15; u.uForme.value = forme
}

export function Couronne({ etat }: { etat: Etat }) {
  const { gl } = useThree(), ref = useRef<Mesh>(null)
  const mat = useMemo(() => new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: FrontSide, transparent: true, depthWrite: true, uniforms: { ...etat.u, uVP: { value: new Matrix4() } } }), [etat])
  useFrame(({ camera }) => {
    const m = ref.current!, u = etat.u; m.visible = u.uEclat.value > 0; if (!m.visible) return
    m.position.y = u.uNiveau.value + 2.0; gl.getDrawingBufferSize(u.uRes.value)
    mat.uniforms.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  }, -.5)
  return <mesh ref={ref} material={mat} renderOrder={6} frustumCulled={false} raycast={() => null}><cylinderGeometry args={[3.7, 3.7, 4.5, 24]} /></mesh>
}
