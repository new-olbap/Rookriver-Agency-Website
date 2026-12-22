import { DoubleSide, MeshBasicMaterial, MeshStandardMaterial, RepeatWrapping, DataTexture, RGBAFormat, LinearFilter, LinearMipmapLinearFilter, type Texture } from 'three'
import type { Etat } from './etat'

export const BRUIT = /* glsl */ `
float h31(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yxz+19.19);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.53+vn(p*2.07+3.1)*.27+vn(p*4.3+7.7)*.13+vn(p*8.9+1.3)*.07;}`

const TETE_V = 'varying vec3 vT;varying vec3 vW;varying mat3 vNM;\n'
const CORPS_V = '#include <begin_vertex>\nvT=position;vW=(modelMatrix*vec4(position,1.)).xyz;vNM=normalMatrix;'
/** eau : ce qui est immergé s'assombrit avec la profondeur, la lumière y danse */
const SOUS_EAU = /* glsl */ `
float prof=uNiveau-vW.y;
if(prof>0.){
  vec2 q=vW.xz*1.6+vW.y*.7;float c=0.;for(int i=0;i<2;i++){q=mat2(.8,-.6,.6,.8)*q*1.4+uT*vec2(.2,-.16);c+=pow(1.-abs(sin(q.x+sin(q.y*1.2+uT*.4))*cos(q.y)),6.);}
  gl_FragColor.rgb=mix(uProfond*.9,gl_FragColor.rgb*vec3(.5,.82,.76)+c*uFeu*.10*exp(-prof*.9),exp(-prof*uTrouble));
}`
const COMMUNS = 'uniform float uT,uNiveau,uCoupe,uFront,uChaud,uTrouble,uMouille,uAge,uMiroir,uNuit;uniform vec3 uProfond,uFeu,uSoleil;\n'
const COUPE = 'if(vT.y>uFront||vW.y<uCoupe||(uMiroir>.5&&vW.y<uNiveau))discard;\n'

export function greffer(m: MeshStandardMaterial, e: Etat, cle: string, o: { tete?: string; map?: string; couleur?: string; rugueux?: string; metal?: string; normale?: string; fin?: string; dessous?: boolean }) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, e.u)
    s.vertexShader = TETE_V + s.vertexShader.replace('#include <begin_vertex>', CORPS_V)
    s.fragmentShader = TETE_V + COMMUNS + (o.tete ?? '') + s.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n' + (o.dessous ? COUPE.replace('vW.y<uCoupe', 'vW.y>uCoupe') : COUPE) + (o.map ?? ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.couleur ?? ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rugueux ?? ''))
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (o.metal ?? ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normale ?? ''))
      .replace('#include <tonemapping_fragment>', (o.fin ?? '') + SOUS_EAU + '\n#include <tonemapping_fragment>')
  }
  m.customProgramCacheKey = () => cle
  return m
}

/** Cuivre : nu là où ça frotte, brun ailleurs, vert où l'eau est passée. masques.r occlusion, .g arêtes, .b creux. */
export function cuivre(e: Etat, normales: Texture, masques: Texture) {
  const m = new MeshStandardMaterial({ normalMap: normales, aoMap: masques, aoMapIntensity: .9, metalness: 1, roughness: .4, envMapIntensity: 1.25 })
  return greffer(m, e, 'rr-cuivre', {
    tete: 'uniform sampler2D uPatine;uniform vec3 uNu,uBrun;uniform float uPoli;' + BRUIT + 'float gV,gW,gR;vec3 gT;\n',
    map: /* glsl */ `
vec3 mk=texture2D(aoMap,vAoMapUv).rgb;float cav=1.-mk.b,ar=1.-mk.g,om=1.-mk.r;
float ang=atan(vT.x,vT.z);vec2 pu=vec2(ang/6.2831853+.5,clamp(vT.y/9.2,0.,1.));
vec4 pt=texture2D(uPatine,pu);
vec3 q=vT*1.15;float n1=fb(q),n2=fb(q*3.3+9.),coul=fb(vec3(ang*7.,vT.y*.5,4.));
// chaque tôle est posée à la main : une teinte et une assiette à elle
vec3 id=vec3(floor(ang*1.2732395+.5),floor(vT.y/1.7-.3),3.);float feuille=h31(id);
gT=(vec3(h31(id+7.),h31(id+5.),h31(id+3.))-.5)*.05;
{vec3 c=vT*2.1;float w=vn(c);gT-=vec3(vn(c+vec3(.12,0.,0.))-w,vn(c+vec3(0.,.12,0.))-w,vn(c+vec3(0.,0.,.12))-w)*.42;
 c=vT*6.5;w=vn(c);gT-=vec3(vn(c+vec3(.14,0.,0.))-w,vn(c+vec3(0.,.14,0.))-w,vn(c+vec3(0.,0.,.14))-w)*.085;}
gV=smoothstep(.50,.68,uAge*.40+n1*.34+n2*.18+cav*.40+om*.34+(coul-.5)*.60+pt.r*.55-.07)*(1.-smoothstep(.08,.30,ar)*.85);
gW=clamp(max(pt.g,max(uMouille*smoothstep(.30,.62,coul+.12),smoothstep(.22+n2*.12,.0,vW.y-uNiveau)*step(uNiveau,vW.y+.02))),0.,1.);
vec3 nu=uNu*mix(vec3(.978,.893,.858),vec3(1.015,1.107,1.144),feuille),brun=uBrun;
float bruni=clamp(cav*.9+om*.75+smoothstep(.50,.78,n1)*.55+smoothstep(.55,.8,n2)*.22+uAge*.10-ar*1.4,0.,.9);
vec3 cu=mix(nu,brun,bruni);
vec3 vg=mix(vec3(.055,.215,.205),vec3(.215,.455,.430),clamp(n2*1.7-.38+pt.r*.2,0.,1.));vg=mix(vg,vec3(.46,.68,.635),smoothstep(.66,.82,n2)*.45);
diffuseColor.rgb=mix(cu,vg,gV)*mix(1.,.42,gW*gV)*mix(1.,.80,gW);
gR=mix(clamp(.235+n2*.17+cav*.2+bruni*.12-ar*.10+uPoli,.05,.95),.84,gV);`,
    rugueux: 'roughnessFactor=clamp(mix(gR,.06,gW*.9),.05,1.);',
    metal: 'metalnessFactor=mix(1.,.04,gV);',
    normale: 'normal=normalize(normal+vNM*gT*(1.-gV*.5));',
    fin: /* glsl */ `
float fr=uFront-vT.y;float braise=uChaud*exp(-max(fr,0.)*(uFront>50.?0.:5.5))*step(uFront,50.);
gl_FragColor.rgb+=mix(vec3(1.,.22,.05),vec3(1.,.82,.45),smoothstep(.5,1.,braise))*braise*3.2;\n`,
  })
}

/** Fer peint des échelles, grilles et garde-corps. */
/** Les triangles nus, sous la ligne de coupe. */
export const trame = (e: Etat, color: string, opacity: number) => greffer(new MeshBasicMaterial({ wireframe: true, color, transparent: true, opacity, depthWrite: false }) as unknown as MeshStandardMaterial, e, 'rr-trame', { dessous: true })

export const fer = (e: Etat) => greffer(new MeshStandardMaterial({ color: '#1b2320', metalness: .75, roughness: .48 }), e, 'rr-fer', {})

/** Rivière qui descend la tour : uv.x en largeur, uv.y en distance parcourue. */
export function courant(e: Etat) {
  const m = new MeshStandardMaterial({ color: '#2c7a69', metalness: 0, roughness: .07, transparent: true, side: DoubleSide, envMapIntensity: 1.7, depthWrite: false })
  m.defines = { USE_UV: '' }
  return greffer(m, e, 'rr-courant', {
    tete: BRUIT + 'float gE;uniform float uDebit;\n',
    map: /* glsl */ `
vec2 f=vUv;float v=f.y*1.5-uT*1.25;float b=abs(f.x*2.-1.)/max(uDebit,.001);
float a1=vn(vec3(f.x*5.,v*1.6,uT*.3)),a2=vn(vec3(f.x*13.+a1*2.,v*3.4+uT*-.5,3.));
gE=smoothstep(.50,.92,a2*.66+a1*.30+b*b*.34);
diffuseColor.rgb=mix(vec3(.040,.215,.180),vec3(.22,.50,.43),a1*.6+b*.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.95,.91),gE*.85);
diffuseColor.a=smoothstep(1.,.80,b)*mix(.86,.98,gE);`,
    rugueux: 'roughnessFactor=mix(.05,.55,gE);',
    normale: /* glsl */ `
{vec2 k=vec2(vUv.x*5.,vUv.y*2.4-uT*2.);float w=vn(vec3(k,1.));vec2 dg=vec2(vn(vec3(k+vec2(.18,0.),1.))-w,vn(vec3(k+vec2(0.,.18),1.))-w);normal=normalize(normal+vec3(dg.x,dg.y,0.)*2.6);}`,
  })
}

/** Grain de surface pour l'eau : relief périodique, dont on ne garde que la pente. */
export function grain(N = 256) {
  const h = new Float32Array(N * N), G = (n: number) => { const g = Float32Array.from({ length: n * n }, () => Math.random()); return (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), a = (p: number, q: number) => g[(p % n) + (q % n) * n]; return (a(i, j) * (1 - s) + a(i + 1, j) * s) * (1 - t) + (a(i, j + 1) * (1 - s) + a(i + 1, j + 1) * s) * t } }
  for (const [n, k] of [[7, 1], [15, .55], [31, .3], [64, .13]] as const) { const f = G(n); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] += (1 - Math.abs(f(x / N * n, y / N * n) * 2 - 1)) * k }
  const d = new Uint8Array(N * N * 4)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = h[y * N + x], i = (y * N + x) * 4
    d[i] = 128 + (h[y * N + (x + 1) % N] - c) * 420; d[i + 1] = 128 + (h[((y + 1) % N) * N + x] - c) * 420; d[i + 2] = c * 120; d[i + 3] = 255
  }
  const t = new DataTexture(d, N, N, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true
  return t
}
