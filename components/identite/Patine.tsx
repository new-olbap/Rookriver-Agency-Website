'use client'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Titre } from '@/components/Titre'
import { couleurs, patine as T } from '@/content/identite'
import { plein } from '@/lib/gl'
import type { Lang } from '@/lib/i18n'
import { animer, borner, pointeur, suivre, useImage } from '@/lib/mouvement'
import { usePrefs } from '@/lib/prefs'
import { jouer } from '@/lib/son'
import { contraste } from './trace'
import regle from './Trait.module.css'
import s from './Patine.module.css'

/** Une tôle brossée qui s'oxyde. `etale` : sans mouvement, tous les âges se lisent d'un coup, du neuf à gauche à l'ancien à droite. L'âge local dépend du temps, du grain du métal et de l'eau qu'on y a passée. */
const FRAG = /* glsl */ `
uniform sampler2D eau; uniform vec2 taille, lum; uniform float temps, etale;
float rnd(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float b2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*b2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}
vec3 rampe(float a){
  vec3 c=vec3(.840,.520,.365);
  c=mix(c,vec3(.486,.235,.125),smoothstep(.06,.24,a));c=mix(c,vec3(.075,.095,.080),smoothstep(.28,.42,a));
  c=mix(c,vec3(.122,.388,.333),smoothstep(.46,.60,a));c=mix(c,vec3(.561,.765,.694),smoothstep(.62,.78,a));return mix(c,vec3(.87,.92,.90),smoothstep(.86,1.04,a));}
float local(vec2 p){
  float age=temps*mix(1.,.08+.94*p.x*taille.y/taille.x,etale);
  float n=fbm(p*2.1+3.),coul=fbm(vec2(p.x*9.,p.y*.8)),fin=fbm(p*14.);
  return age*1.12+(n-.5)*.62*sin(3.14*clamp(age*1.05+.04,0.,1.))+(coul-.5)*.26*age+(fin-.5)*.20*smoothstep(.1,.5,age)+textureLod(eau,p/vec2(taille.x/taille.y,1.),0.).r*(.34+.3*age)*(1.-age*.7);}
void main(){
  float as=taille.x/taille.y;vec2 p=vec2(uv.x*as,uv.y);
  float a=local(p),e=.0022,h=smoothstep(.45,.85,a);
  // la croûte verte est épaisse : elle prend l'ombre et le jour
  vec2 g=vec2(smoothstep(.45,.85,local(p+vec2(e,0)))-h,smoothstep(.45,.85,local(p+vec2(0,e)))-h);
  float brosse=b2(vec2(p.x*7.,p.y*620.))*.6+b2(vec2(p.x*23.,p.y*1400.))*.4;
  vec3 c=rampe(a);
  float nu=1.-smoothstep(.12,.46,a);
  vec2 l=lum*vec2(as,1.);float band=exp(-pow((p.y-l.y-(p.x-l.x)*.22)*2.3,2.))*.75+exp(-pow((p.y-l.y+.35-(p.x-l.x)*.1)*5.,2.))*.28;
  c*=.80+.30*brosse*nu+.12*(1.-nu);
  c+=nu*vec3(1.,.80,.62)*band*(.22+.62*brosse)*.62;
  float r=0.;for(int i=0;i<3;i++){float fi=float(i),y=rnd(vec2(fi,4.))+sin(p.x*.7+fi)*.02;r+=smoothstep(.0016,.0,abs(p.y-y-(p.x-1.)*(rnd(vec2(fi,2.))-.5)*.5))*step(rnd(vec2(fi,8.)),fract(p.x*.4+fi*.3));}
  c+=nu*r*.16;
  c*=1.+clamp(dot(g,vec2(-26.,34.)),-.42,.42);
  c*=.93+.12*fbm(p*40.);
  c*=mix(.72,1.,smoothstep(0.,.10,min(min(uv.x,1.-uv.x)*as,min(uv.y,1.-uv.y))+.03));
  o=vec4(c,1.);}`

export function Patine({ lang }: { lang: Lang }) {
  const boite = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null), { reduit, webgl, pret } = usePrefs()
  const [t, setT] = useState(1), [copie, setCopie] = useState<{ hex: string; ok: boolean }>()
  const moteur = useRef<{ m: NonNullable<ReturnType<typeof plein>>; tex: WebGLTexture; eau: CanvasRenderingContext2D; sale: boolean; age: number; lx: number; ly: number; vu: string }>(null), but = useRef(t)
  useEffect(() => { but.current = t }, [t])
  useEffect(() => {
    if (!pret || !webgl) return
    const m = plein(toile.current!, FRAG, { alpha: false }); if (!m) return
    const c = document.createElement('canvas'); c.width = 512; c.height = 288
    const eau = c.getContext('2d')!; eau.fillRect(0, 0, 512, 288)
    moteur.current = { m, tex: m.texture(c), eau, sale: false, age: 0, lx: .3, ly: .7, vu: '' }
    return () => { m.detruire(); moteur.current = null }
  }, [pret, webgl])
  useImage(boite, (_, dt) => {
    const e = moteur.current; if (!e) return
    e.age = reduit || Math.abs(but.current - e.age) < .0004 ? but.current : suivre(e.age, but.current, 3.2, dt)
    const r = boite.current!.getBoundingClientRect(), lx = reduit || !pointeur.actif ? .3 : borner((pointeur.x - r.left) / r.width), ly = reduit || !pointeur.actif ? .7 : borner(1 - (pointeur.y - r.top) / r.height)
    e.lx = suivre(e.lx, lx, 3, dt); e.ly = suivre(e.ly, ly, 3, dt)
    const taille = e.m.tailler(Math.min(devicePixelRatio, usePrefs.getState().palier === 'performance' ? .8 : 1.35)), vu = [reduit, e.age.toFixed(4), e.lx.toFixed(3), e.ly.toFixed(3), ...taille].join()
    if (vu === e.vu && !e.sale) return // une plaque qui ne change pas ne se redessine pas
    e.vu = vu; if (e.sale) { e.m.texture(e.eau.canvas, e.tex); e.sale = false }
    e.m.dessiner({ eau: e.tex, taille, lum: [e.lx, e.ly], temps: e.age, etale: +reduit })
  })
  // à la première rencontre, la plaque sort neuve de l'atelier et vieillit toute seule ; toucher la réglette l'arrête
  const stop = useRef<(() => void) | null>(null)
  useEffect(() => {
    // sans script ou en mouvement réduit, toutes les couleurs restent formées
    if (reduit) { setT(1); return }
    setT(0)
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      let v = 0
      stop.current = animer((_, dt) => { v = Math.min(.62, v + dt * .1); setT(v); if (v === .62) stop.current?.() })
    }, { threshold: .35 })
    io.observe(boite.current!)
    return () => { io.disconnect(); stop.current?.() }
  }, [reduit])
  const mouiller = (e: PointerEvent) => {
    const k = moteur.current; if (!k) return regler(borner(t + .003)) // sans WebGL, le doigt vieillit toute la plaque
    const r = toile.current!.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 512, y = (e.clientY - r.top) / r.height * 288, d = k.eau.createRadialGradient(x, y, 0, x, y, 34)
    d.addColorStop(0, 'rgb(255 255 255 / .16)'); d.addColorStop(1, 'rgb(255 255 255 / 0)')
    k.eau.fillStyle = d; k.eau.fillRect(x - 34, y - 34, 68, 68); k.sale = true
  }
  const copier = async (hex: string) => { try { await navigator.clipboard.writeText(hex); setCopie({ hex, ok: true }); jouer('goutte') } catch { setCopie({ hex, ok: false }) } }
  const regler = (v: number) => { stop.current?.(); if (couleurs.some(c => (c.t <= v) !== (c.t <= t))) jouer('cuivre'); setT(v) }
  return (
    <div className={s.patine}>
      <div ref={boite} className={s.plaque} style={{ '--age': t } as CSSProperties} onPointerMove={mouiller} onPointerDown={mouiller} data-curseur={T.geste[lang]}>
        <canvas ref={toile} role="img" aria-label={T.scene[lang]} />
        <div className={s.dit}><Titre taille={1}>{T.titre[lang]}</Titre><p>{T.chapo[lang]}</p></div>
      </div>
      <div className={s.temps}>
        <label><span>{T.curseur[lang]}</span><strong>{T.moments[lang][Math.min(3, Math.floor(t * 4))]}</strong><input className={regle.reglette} type="range" min={0} max={1} step={.01} value={t} onChange={e => regler(+e.target.value)} aria-valuetext={T.moments[lang][Math.min(3, Math.floor(t * 4))]} /></label>
      </div>
      <ul className={s.couleurs}>
        {couleurs.map(c => {
          const la = t >= c.t
          return (
            <li key={c.nom} data-la={la || undefined} style={{ '--c': c.hex, '--e': contraste(c.hex, '#081714') > contraste(c.hex, '#f4f8f6') ? '#081714' : '#f4f8f6' } as CSSProperties}>
              <button disabled={!la} onClick={() => copier(c.hex)}>
                <span className="vh">{T.copier[lang]} </span><b>{c.l[lang]}</b><span>{la ? c.dit[lang] : T.attendre[lang]}</span><span className={s.hex}>{copie?.ok && copie.hex === c.hex ? T.copie[lang] : c.hex}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="vh" role="status">{copie?.ok && `${copie.hex} ${T.copie[lang]}`}</p>
      {copie && !copie.ok && <p className={s.rate} role="alert">{T.rate[lang]} {copie.hex}</p>}
    </div>
  )
}
