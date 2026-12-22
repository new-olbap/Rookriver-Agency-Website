/** Nuanceurs de la plaque vibrante. Repère : plaque dans le plan z = 0, demi-largeur 1, table à z = -TABLE. */
export const TABLE = .78
const T = TABLE.toFixed(3)

const FORME = /* glsl */`
uniform int uForme;
float bord(vec2 p){ p=abs(p); return uForme==1 ? length(p)-1. : uForme==0 ? max(p.x,p.y)-1. : max(max(p.x,p.y),(p.x+p.y)*.70710678)-1.; }
uvec3 brasser(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 alea(uvec3 v){ return vec3(brasser(v)>>8u)/16777216.; }
`

/* ---------- simulation : une image, un pas ---------- */
export const PLEIN = `#version 300 es
out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=p; gl_Position=vec4(p*2.-1.,0,1); }`

// P : position, et état (0 sur la plaque, 1 en chute, au-delà de 2 posé sur la table avec son délai). V : vitesse, et 1 si le grain est en l'air.
export const PAS = `#version 300 es
precision highp float; precision highp int;
layout(location=0) out vec4 oP; layout(location=1) out vec4 oV;
uniform sampler2D uP,uV,uOnde,uFlou; uniform float uDt,uForce,uSouffle,uRayon; uniform int uImage;
${FORME}
const float G=46.;
float a2(vec2 p){ vec2 w=texture(uOnde,p*.5+.5).rg*uForce; return dot(w,w); }
vec2 dansLaPlaque(uvec3 g){ vec2 q=vec2(0); for(uint i=0u;i<5u;i++){ q=alea(g+uvec3(0,0,i*977u)).xy*1.98-.99; if(bord(q)<-.01) return q; } return q*.6; }
void main(){
  ivec2 t=ivec2(gl_FragCoord.xy); vec4 p=texelFetch(uP,t,0), v=texelFetch(uV,t,0);
  uvec3 g=uvec3(t,uImage); vec3 r=alea(g), s=alea(g+uvec3(7919u,104729u,31u)); float rang=alea(uvec3(t,3u)).x;
  if(uSouffle>.5){ // une poignée neuve : chaque grain part en cloche vers une place tirée au sort
    vec2 but=dansLaPlaque(g); float d=.18+.2*r.z; v=vec4((but-p.xy)/d,(-p.z+.5*G*d*d)/d,1.); p.w=0.;
  }
  float sol=rang*texture(uFlou,p.xy*.5+.5).r;
  if(v.w>.5){
    v.z-=G*uDt; p.xyz+=v.xyz*uDt;
    if(p.w<.5){
      if(p.z<=sol&&v.z<0.){ if(bord(p.xy)<0.){ p.z=sol; v=vec4(0); } else p.w=1.; }
    } else if(p.z<-${T}){ p.z=-${T}; v=vec4(0); p.w=8.+16.*r.x; }
  } else if(p.w>1.5){ // sur la table : le grain attend, puis on le remet
    p.w-=uDt; if(p.w<2.){ p=vec4(dansLaPlaque(g),.25+.35*r.z,0); v=vec4(0,0,0,1); }
  } else if(bord(p.xy)>=0.){ v=vec4(normalize(p.xy)*(.15+.4*r.x),0,1); p.w=1.; }
  else {
    float a=a2(p.xy), f=sqrt(a); const float e=1./64.; vec2 m=p.xy+(s.yz-.5)*e; // le décalage au hasard efface la trame de la texture
    vec2 pente=vec2(a2(m+vec2(e,0))-a2(m-vec2(e,0)),a2(m+vec2(0,e))-a2(m-vec2(0,e)))/(2.*e);
    if(r.x<1.-exp(-uDt*70.*smoothstep(.07,.3,f))){ // l'accélération dépasse la pesanteur : il décolle
      float n=min(1.25*f,2.1)*(.3+r.y), ang=6.2832*r.z;
      // la plaque penchée le renvoie vers le côté calme
      v=vec4(n*(.34*sqrt(s.x)*vec2(cos(ang),sin(ang))-.3*pente/(1.2+length(pente))),n,1);
    } else { // il tremble sur place : il glisse vers la ligne, et le tas s'éboule s'il est trop raide
      float k=1.2/float(textureSize(uFlou,0).x);
      vec2 q=p.xy*.5+.5, h=vec2(texture(uFlou,q+vec2(k,0)).r-texture(uFlou,q-vec2(k,0)).r,texture(uFlou,q+vec2(0,k)).r-texture(uFlou,q-vec2(0,k)).r)/(4.*k);
      float raide=length(h), chute=min(uDt*.09*max(raide-.16,0.),k*.5);
      p.xy+=-uDt*.012*pente*(.4+1.2*r.y)-h/(raide+1e-4)*chute*2.*s.y+(s.zx-.5)*(uDt*min(f,.3)*.35+chute*2.5);
      p.z=rang*texture(uFlou,p.xy*.5+.5).r;
    }
  }
  oP=p; oV=v;
}`

export const TAS_V = `#version 300 es
precision highp float; uniform highp sampler2D uP,uV; uniform float uVolume,uCote; out float vH;
void main(){ int w=textureSize(uP,0).x; ivec2 t=ivec2(gl_VertexID%w,gl_VertexID/w); vec4 p=texelFetch(uP,t,0); float pose=texelFetch(uV,t,0).w<.5&&p.w<.5?1.:0.;
  vH=uVolume; vec2 j=fract(vec2(gl_VertexID)*vec2(.75487767,.56984029))-.5; gl_Position=vec4(p.xy+j*3./uCote,0,pose>.5?1.:-1.); gl_PointSize=1.; }`
export const TAS_F = `#version 300 es
precision highp float; in float vH; out vec4 o; void main(){ o=vec4(vH,0,0,1); }`
export const FLOU = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uTas; uniform vec2 uE;
void main(){ float h=0.,n=0.; for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 d=vec2(i,j)*1.5; float w=exp(-dot(d,d)*.16); h+=w*texture(uTas,uv+d*uE).r; n+=w; } o=vec4(h/n,0,0,1); }`

/* ---------- lumière ---------- */
const LUMIERE = /* glsl */`
uniform mat4 uVP; uniform vec3 uOeil,uFond; uniform vec4 uObjets[9]; uniform int uNb;
${FORME}
const vec3 L=vec3(-.6326,.6326,.4470), L2=vec3(.8010,.3920,.4525);           // la lampe, basse au fond à gauche ; le contre-jour, à droite
const vec3 CL=vec3(1.,.83,.63)*3.5, CL2=vec3(.42,.80,.72)*1.15;
/** le studio vu dans le métal : un grand panneau au fond, une réglette froide, l'ombre */
vec3 studio(vec3 d){
  vec3 c=mix(vec3(.008,.017,.015),vec3(.05,.082,.074),smoothstep(-.3,1.,d.z));
  if(d.y>.02){ vec2 q=d.xz/d.y;
    c+=vec3(1.,.87,.72)*1.3*smoothstep(-.78,-.40,q.x)*smoothstep(-.02,-.36,q.x)*smoothstep(.25,.8,q.y)*smoothstep(3.2,1.5,q.y);
    c+=vec3(.5,.86,.78)*.75*smoothstep(.16,.3,q.x)*smoothstep(.62,.42,q.x)*smoothstep(.1,.7,q.y)*smoothstep(4.,1.6,q.y); }
  return c;
}
/** ombre des tiges et de la vis sur un point de la plaque */
float ombreTiges(vec3 p){ float o=1.; vec2 dir=-normalize(L.xy);
  for(int i=0;i<uNb;i++){ vec4 b=uObjets[i]; vec2 q=p.xy-b.xy; float t=clamp(dot(q,dir),0.,b.z*1.99), d=length(q-dir*t); o*=mix(1.,smoothstep(b.w*.55,b.w*1.25+t*.06,d),.86); }
  return o; }
float ombrePlaque(vec3 p){ return smoothstep(-.055,.085,bord(p.xy-L.xy/L.z*p.z)); }
vec3 tirage(vec3 c){ c=1.-exp(-c*1.45); return pow(c,vec3(1./2.2)); }
`

/* ---------- plaque, pied, vis, tiges, table ---------- */
export const CORPS_V = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; uniform mat4 uVP; uniform vec3 uPlace; out vec3 vP,vN;
void main(){ vP=aP+uPlace; vN=aN; gl_Position=uVP*vec4(vP,1); }`

export const CORPS_F = `#version 300 es
precision highp float; precision highp int; in vec3 vP,vN; out vec4 o;
${LUMIERE}
uniform sampler2D uTas,uFlou,uBrosse,uOnde; uniform int uMat,uMarches; uniform float uPhase,uPasOmbre;
void main(){
  vec3 n=normalize(vN), v=normalize(uOeil-vP), c; vec2 q=vP.xy*.5+.5;
  if(uMat==0){ // métal brossé
    vec3 F=vec3(.205,.225,.215); bool dessus=n.z>.9;
    vec2 r=uForme==1?normalize(vP.xy+1e-5):vec2(0,1), t=vec2(-r.y,r.x); if(uForme!=1) t=vec2(1,0);
    // les stries suivent le brossage : droites, ou en rond sur la plaque ronde
    vec2 dx=dFdx(vP.xy), dy=dFdy(vP.xy); float R=length(vP.xy);
    vec2 u=uForme==1?vec2(atan(vP.y,vP.x)*.6366,R*2.6):vec2(vP.x*.55,vP.y*2.6), ux=uForme==1?vec2(dot(dx,t)/max(R,.05)*.6366,dot(dx,r)*2.6):vec2(dx.x*.55,dx.y*2.6), uy=uForme==1?vec2(dot(dy,t)/max(R,.05)*.6366,dot(dy,r)*2.6):vec2(dy.x*.55,dy.y*2.6);
    float strie=textureGrad(uBrosse,u,ux,uy).r-.5, large=textureGrad(uBrosse,u*vec2(.5,.13)+.37,ux*.5,uy*.13).r-.5;
    vec3 b=vec3(r,0); if(!dessus) b=vec3(0,0,1);
    vec3 m=n+b*(strie*.34+large*.12);
    float ao=1., om=1.;
    if(dessus){
      const float e=1./64.; // la plaque ondule à peine : ses reflets la trahissent
      vec2 g=vec2(texture(uOnde,q+vec2(e,0)).r-texture(uOnde,q-vec2(e,0)).r,texture(uOnde,q+vec2(0,e)).r-texture(uOnde,q-vec2(0,e)).r);
      m.xy-=g*uPhase;
      float h=texture(uFlou,q).r; ao=1.-.75*smoothstep(0.,.02,h);
      vec2 d=normalize(L.xy); float tan_=L.z/length(L.xy), dep=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      for(int i=0;i<uMarches;i++){ float s=(float(i)+.35+.65*dep)*uPasOmbre; om=min(om,1.-smoothstep(0.,.0035,texture(uTas,q+d*s*.5).r-s*tan_)); }
      om*=ombreTiges(vP); ao*=mix(.62,1.,om);
    }
    c=vec3(0); float s=0.;
    for(int i=-3;i<=3;i++){ float k=float(i)*.085, w=exp(-float(i*i)*.16); vec3 a=normalize(m+b*k); c+=w*studio(reflect(-v,a)); s+=w; }
    c*=F/s;
    vec3 H=normalize(L+v), tt=vec3(t,0); float th=dot(tt,H), nh=max(dot(normalize(m),H),0.), bh=dot(b,H);
    c+=F*CL*om*.10*exp(-(th*th*190.+bh*bh*3.)/(nh*nh+.02))*max(n.z,0.);
    c+=F*(CL*.030*om*max(dot(normalize(m),L),0.)+CL2*.022*max(dot(n,L2),0.));
    c*=ao; if(!dessus) c=c*(n.z>.3?2.6:1.2)+F*CL2*.10*max(dot(n,L2),0.)+F*CL*.05*max(dot(n,L),0.);
    c*=1.+.55*strie*float(dessus);
  } else if(uMat==3){ // la table, mate, qui se perd dans le noir
    float om=ombrePlaque(vP), d=length(vP.xy), pied=smoothstep(.26,.62,d), strie=texture(uBrosse,vP.xy*.31).r-.5;
    float rond=exp(-dot(vP.xy-vec2(.1,-.1),vP.xy-vec2(.1,-.1))*.30);
    c=vec3(.021,.037,.034)*(1.+.22*strie)*(CL*L.z*om*rond+CL2*.12*rond+.35)*mix(.35,1.,pied);
    c=mix(tirage(c),uFond,smoothstep(1.3,3.6,length(vP.xy*vec2(.9,1.))));
    o=vec4(c,1); return;
  } else { // cuivre poli des tiges et de la vis ; acier noir du pied ; feutre
    vec3 F=uMat==1?vec3(.96,.44,.25):uMat==2?vec3(.16,.19,.18):vec3(.03);
    float haut=vP.z<-.02?ombrePlaque(vP):1.;
    vec3 rd=reflect(-v,n); c=F*(studio(rd)*1.35+.17*smoothstep(.15,-.35,rd.z)*float(uMat==1))+F*(CL*max(dot(n,L),0.)*.05*haut+CL2*max(dot(n,L2),0.)*.16);
    c+=F*CL*pow(max(dot(n,normalize(L+v)),0.),90.)*1.6*haut; c+=F*.02;
    if(uMat==4) c=vec3(.10,.03,.018)*(CL*(.5+.5*dot(n,L))*.5+.25);
  }
  o=vec4(tirage(c),1);
}`

/* ---------- grains ---------- */
export const GRAIN_V = `#version 300 es
precision highp float; precision highp int;
${LUMIERE}
uniform highp sampler2D uP,uV,uTas,uFlou,uOnde; uniform float uRayon,uPx; uniform int uGrain; uniform vec3 uDroite,uDessus;
flat out vec3 vC,vN,vF; flat out vec4 vO; flat out vec2 vA;
void main(){
  int w=textureSize(uP,0).x; ivec2 t=ivec2(gl_VertexID%w,gl_VertexID/w); vec4 p=texelFetch(uP,t,0); bool vole=texelFetch(uV,t,0).w>.5;
  vec3 r=alea(uvec3(t,11u)), s=alea(uvec3(t,23u)); float R=uRayon*(.72+.62*r.x*r.x)*(uGrain==1?1.12:1.);
  vec3 c=vec3(p.xy,p.z+R); vec2 q=p.xy*.5+.5; const float k=1./200.;
  float om=1., ao=1.; vec2 h=vec2(0);
  if(p.w<.5){
    float ht=texture(uFlou,q).r;
    h=vec2(texture(uFlou,q+vec2(k,0)).r-texture(uFlou,q-vec2(k,0)).r,texture(uFlou,q+vec2(0,k)).r-texture(uFlou,q-vec2(0,k)).r)/(4.*k);
    if(!vole){ ao=mix(.42,1.,clamp((p.z+R)/(ht+R*.6),0.,1.)); }
    vec2 d=normalize(L.xy); float tan_=L.z/length(L.xy);
    for(int i=1;i<=6;i++){ float x=float(i)*.0065; om=min(om,1.-smoothstep(0.,.005,texture(uFlou,q+d*x*.5).r-(c.z+x*tan_))); }
    om*=ombreTiges(c);
  } else om=ombrePlaque(c)*exp(-dot(p.xy,p.xy)*.22);
  vN=normalize(vec3(-h*2.4,1)); vF=normalize(vec3(r.yz*2.-1.,s.x));
  if(uGrain==0){ vC=mix(vec3(.86,.60,.32),vec3(1.,.83,.58),r.z); if(s.y>.90) vC=vec3(.95,.90,.80); if(s.y<.05) vC=vec3(.34,.19,.10); }
  else if(uGrain==1) vC=vec3(.80,.87,.88)*(.82+.2*r.z);
  else vC=mix(vec3(.93,.34,.16),vec3(1.,.52,.28),r.z);
  // la limaille se couche le long de la ligne calme, à peu près
  float ang=s.z*6.2832;
  if(!vole&&p.w<.5){ const float e=1./64.; vec2 a=texture(uOnde,q+vec2(e,0)).rg-texture(uOnde,q-vec2(e,0)).rg, b=texture(uOnde,q+vec2(0,e)).rg-texture(uOnde,q-vec2(0,e)).rg; ang=atan(a.x,-b.x)+(s.z-.5)*1.5; }
  vec3 axe=vec3(cos(ang),sin(ang),0); vec2 ec=vec2(dot(axe,uDroite),dot(axe,uDessus)); vA=ec;
  gl_Position=uVP*vec4(c,1); float px=uPx*R/gl_Position.w, long_=uGrain==2?2.7:1.;
  // plus petit qu'un pixel et demi, un grain pâlit au lieu de scintiller
  float taille=2.*px*long_, mini=uGrain==2?2.4:1.5; vO=vec4(om,ao,min(1.,.7+.3*taille/mini),long_); gl_PointSize=max(taille,mini)+(uGrain==0?0.:.6);
}`

export const GRAIN_F = `#version 300 es
precision highp float; precision highp int; flat in vec3 vC,vN,vF; flat in vec4 vO; flat in vec2 vA; out vec4 o;
${LUMIERE}
uniform vec3 uDroite,uDessus,uVers; uniform int uGrain; uniform float uFin;
void main(){
  vec2 q=gl_PointCoord*2.-1.; q.y=-q.y; float d,bordure=fwidth(q.x); vec3 n;
  if(uGrain==2){ vec2 a=vA; float l=max(length(a),.2); a/=max(length(a),1e-3); float x=dot(q,a),y=dot(q,vec2(-a.y,a.x))*vO.w; x=max(abs(x)*vO.w-(vO.w*l-1.),0.); d=length(vec2(x,y)); n=normalize(uVers+(uDroite*-a.y+uDessus*a.x)*clamp(y,-1.,1.)*.8+vF*.5); bordure*=vO.w; }
  else { d=uGrain==1?max(max(abs(q.x),abs(q.y))*.94,length(q)*.86):length(q); vec2 m=q*min(1.,.96/max(length(q),1e-3)); n=uDroite*m.x+uDessus*m.y+uVers*sqrt(max(0.,1.-dot(m,m))); n=normalize(n+vN*1.1+vF*.45); }
  float a=(1.-smoothstep(1.-bordure,1.+bordure*.3,d))*vO.z; if(a<uFin) discard;
  float l1=max(dot(n,L),0.), l2=max(dot(n,L2),0.); vec3 c, H=normalize(L+uVers);
  vec3 amb=mix(vec3(.07,.075,.066),vec3(.21,.225,.20),n.z*.5+.5)*vO.y;
  if(uGrain==0) c=vC*(CL*max((dot(n,L)+.3)/1.3,0.)*1.05*mix(.16,1.,vO.x)+CL2*l2*.30*vO.y+amb)+CL*vO.x*.35*pow(max(dot(normalize(vF+vN),H),0.),60.);
  else if(uGrain==1){ // le sel laisse passer la lumière et accroche des éclats sur ses faces
    float w=max((dot(n,L)+.7)/1.7,0.); c=vC*(CL*w*w*.42*mix(.35,1.,vO.x)+CL2*(l2*.4+.10)*vO.y+amb*1.25)+vec3(1.6)*vO.x*pow(max(dot(normalize(vF+vN*.7),H),0.),160.); }
  else c=vC*(studio(reflect(-uVers,normalize(n+vF*.3)))*2.6*mix(.45,1.,vO.x)+CL*vO.x*(.34*l1+.05+1.7*pow(max(dot(n,H),0.),34.))+CL2*vO.y*(.10*l2+.8*pow(max(dot(n,normalize(L2+uVers)),0.),24.))+amb*.6);
  o=vec4(tirage(c),a); // alpha : part du pixel couverte (alpha to coverage)
}`

/* ---------- mise au point et tramage ---------- */
export const FIN = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uImage,uProf; uniform vec2 uTaille,uFocale,uPlans; uniform int uLectures;
float coc(vec2 q){ float d=texture(uProf,q).r, z=2.*uPlans.x*uPlans.y/(uPlans.y+uPlans.x-(2.*d-1.)*(uPlans.y-uPlans.x)); return clamp(uFocale.y*abs(z-uFocale.x)/z,0.,.0075)*uTaille.y; }
void main(){
  vec3 c=texture(uImage,uv).rgb; float a=coc(uv);
  if(a>.55&&uLectures>0){ float s=1.; float dep=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.2832;
    for(int i=0;i<uLectures;i++){ float r=sqrt((float(i)+.5)/float(uLectures))*a, t=float(i)*2.39996+dep; vec2 q=uv+vec2(cos(t),sin(t))*r/uTaille; float w=smoothstep(r-1.2,r+.2,coc(q)+.4); c+=w*texture(uImage,q).rgb; s+=w; }
    c/=s; }
  float g=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)-.5;
  o=vec4(c+g*(1.6/255.+.018*c.g*(1.-c.g)),1);
}`
