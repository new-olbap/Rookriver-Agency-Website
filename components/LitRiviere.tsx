'use client'
import { useEffect, useRef, useState } from 'react'
import { plein } from '@/lib/gl'
import { observerTaille, quandPolices, pointeur, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import s from './LitRiviere.module.css'

/** Le nom de l'agence, posé au fond de la rivière : l'eau le déforme, la lumière le parcourt, la main trouble la surface. */
const FRAG = /* glsl */ `
uniform sampler2D mot; uniform vec2 taille; uniform float t, force; uniform vec4 rides[6];
float h(vec2 p){ // surface : trois trains d'ondes, plus les rides de la main
  float a=sin(p.x*2.1+t*.7+sin(p.y*1.7-t*.4)*1.3)*.5+sin(p.y*3.4-t*.9+p.x*1.2)*.3+sin((p.x+p.y)*5.2+t*1.3)*.14;
  for(int i=0;i<6;i++){float d=distance(p,rides[i].xy),r=(t-rides[i].z)*1.15;a+=sin((d-r)*17.)*exp(-pow((d-r)*3.2,2.))*rides[i].w*exp(-(t-rides[i].z)*.9)*2.2;}
  return a;}
float caus(vec2 p){float c=0.;mat2 m=mat2(.8,-.6,.6,.8);p*=1.7;for(int i=0;i<3;i++){p=m*p*1.35+vec2(t*.11,-t*.08);vec2 q=p+vec2(sin(p.y*1.3+t*.5),cos(p.x*1.2-t*.4));c+=pow(1.-abs(sin(q.x)*cos(q.y)),7.);}return c/3.;}
void main(){
  float as=taille.x/taille.y;vec2 p=vec2(uv.x*as,uv.y)*2.;float e=.012;
  float c=h(p);vec2 g=vec2(h(p+vec2(e,0))-c,h(p+vec2(0,e))-c)/e;
  vec2 d=g*vec2(1./as,1.)*.0042*force;
  float r=texture(mot,uv+d*1.12).r,v=texture(mot,uv+d).r,b=texture(mot,uv+d*.88).r;
  float ombre=texture(mot,uv+d+vec2(.004,.028)).r*(1.-v);
  float k=caus(p+g*.05);
  vec3 lit=mix(vec3(.030,.098,.088),vec3(.052,.170,.150),smoothstep(0.,1.,uv.y))*(1.-ombre*.62);lit+=vec3(.20,.42,.35)*k*.33;
  vec3 cuivre=mix(vec3(.40,.17,.09),vec3(.87,.56,.40),.45+.5*uv.y)+vec3(1.,.86,.66)*k*.85;
  vec3 vert=vec3(.34,.62,.54)+vec3(.6,.8,.7)*k*.6;
  float pat=smoothstep(.38,.66,sin(uv.x*21.)*.16+sin(uv.x*57.+uv.y*9.)*.1+.72-uv.y*.62);
  vec3 m=mix(cuivre,vert,pat);
  vec3 col=mix(lit,m,vec3(r,v,b));
  col+=pow(max(0.,1.-abs(g.x*.4+g.y*.7-.75)*2.2),6.)*.10;
  float bord=smoothstep(0.,.22,uv.y)*smoothstep(1.,.80,uv.y);
  o=vec4(mix(vec3(.0431,.1373,.1255),col,bord),1.);}`

export function LitRiviere() {
  const ref = useRef<HTMLCanvasElement>(null)
  const { reduit, webgl, pret } = usePrefs(), [proche, setProche] = useState(false)
  const etat = useRef<{ m: NonNullable<ReturnType<typeof plein>>; tex: WebGLTexture; w: number; rides: Float32Array; k: number; dx: number; dy: number; f: number }>(null)

  // au pied de toutes les pages : le contexte 3D et l'image du nom attendent qu'on s'en approche
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setProche(true) } }, { rootMargin: '120%' })
    io.observe(ref.current!); return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!pret || !webgl || !proche) return
    const m = plein(ref.current!, FRAG, { alpha: false })
    if (!m) return
    const mot = document.createElement('canvas')
    const ecrire = () => {
      const c = ref.current; if (!c) return
      mot.width = Math.min(2048, c.clientWidth * 1.5); mot.height = mot.width * c.clientHeight / c.clientWidth
      const x = mot.getContext('2d')!, police = getComputedStyle(document.documentElement).getPropertyValue('--police-affiche') || 'sans-serif'
      x.fillStyle = '#000'; x.fillRect(0, 0, mot.width, mot.height); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center'
      const etroit = c.clientWidth < 700, L = etroit ? ['Rook', '& River'] : ['Rook & River']
      x.font = `100px ${police}`; const k = Math.max(...L.map(l => x.measureText(l).width))
      const corps = Math.min(100 * mot.width * .93 / k, mot.height * (etroit ? .42 : .72)); x.font = `${corps}px ${police}`
      L.forEach((l, i) => x.fillText(l, mot.width / 2, mot.height * .52 + (i - (L.length - 1) / 2) * corps * .92))
      if (etat.current) etat.current.tex = m.texture(mot, etat.current.tex)
    }
    etat.current = { m, tex: m.texture(mot), w: 0, rides: new Float32Array(24), k: 0, dx: 0, dy: 0, f: 1 }
    quandPolices(ref.current!, ecrire)
    const ro = observerTaille(ecrire); ro.observe(ref.current!)
    return () => { ro.disconnect(); m.detruire(); etat.current = null }
  }, [pret, webgl, proche])

  useImage(ref, (t, dt) => {
    const e = etat.current, c = ref.current; if (!e || !c) return
    const r = c.getBoundingClientRect(), as = r.width / r.height
    const x = (pointeur.x - r.left) / r.width * as * 2, y = (1 - (pointeur.y - r.top) / r.height) * 2, T = t % 1000
    if (y > 0 && y < 2 && Math.hypot(x - e.dx, y - e.dy) > .22) {
      e.rides.set([x, y, T, Math.min(1, Math.hypot(x - e.dx, y - e.dy) * 1.6)], e.k * 4); e.k = (e.k + 1) % 6; e.dx = x; e.dy = y
    }
    e.f = suivre(e.f, 1, 2, dt)
    const taille = e.m.tailler(Math.min(devicePixelRatio, usePrefs.getState().palier === 'performance' ? .75 : 1.25))
    e.m.dessiner({ mot: e.tex, taille, t: reduit ? 12 : T, force: e.f, rides: e.rides })
  })
  return <canvas ref={ref} className={s.lit} role="img" aria-label="Rook & River" />
}
