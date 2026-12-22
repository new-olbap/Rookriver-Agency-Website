import { BISEAU, SOCLE } from './champ'

const f = (x: number) => x.toFixed(4)
/** Lancer de rayons sur l'intersection des deux lettres. Repère : le bloc va de y = 0 à y = 1 sur son socle, un mur derrière (z = -D), un mur à gauche (x = -D). */
export const SCENE = /* glsl */ `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 o;
uniform sampler2D uA,uB,uP;           /* champs des deux lettres (avant, après, avant usé, après usé), profil par rang */
uniform vec4 uFonte;                  /* fonte de A, fonte de B, usure, descente sur le socle */
uniform vec4 uLieu;                   /* demi-largeur A, demi-largeur B, rayon du socle, distance des murs */
uniform vec3 uMatiere;                /* avant, après, hauteur du front */
uniform vec3 uLampes,uCam,uFond,uAccent;uniform vec4 uVue;uniform mat3 uBase;uniform vec2 uGigue;uniform float uT;uniform ivec4 uPas;
#define USURE uFonte.z
#define D uLieu.w
const float HS=${f(SOCLE)},BIS=${f(BISEAU)};
const vec3 K=vec3(.424,.784,.453);    /* verrière : haute, devant à droite */
const vec3 L1=vec3(.90,.82,.71),L2=vec3(.68,.73,.72),LK=vec3(.86,.88,.84);

float h3(ivec3 p){uint n=uint(p.x)*1597334677u^uint(p.y)*3812015801u^uint(p.z)*2798796415u;n=(n^(n>>15))*2246822519u;n^=n>>13;n*=3266489917u;return float((n^(n>>16))>>8)*(1./16777216.);}
float bruit(vec3 p){ivec3 i=ivec3(floor(p));vec3 f=fract(p);f=f*f*(3.-2.*f);const ivec2 e=ivec2(0,1);
  return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+e.yyy),f.x),f.y),f.z);}
float fbm(vec3 p){return .53*bruit(p)+.29*bruit(p*2.07+9.1)+.18*bruit(p*4.31+3.7);}

/* petites taches tournées et tordues, pour qu'aucune ne suive la grille du bruit */
float tache(vec3 p,float f){p=mat3(.36,.48,-.80,-.80,.60,0.,.48,.64,.60)*p;return bruit(p*f+1.7*vec3(bruit(p*f*.6),bruit(p*f*.6+7.),bruit(p*f*.6+13.)));}
float lettre(sampler2D t,vec2 p,float m){vec4 c=textureLod(t,vec2(p.x*.5+.5,(p.y+uFonte.w)*.5+.25),0.);vec2 q=mix(c.xz,c.yw,m);return mix(q.x,q.y,USURE);}
float dA(vec2 p){return lettre(uA,p,uFonte.x);}
float dB(vec2 p){return lettre(uB,p,uFonte.y);}
float commun(float a,float b){float k=.18*USURE+1e-4,h=max(k-abs(a-b),0.);return max(max(a,b)+h*h/(4.*k),(a+b+BIS)*.70711)-.03*USURE;}
float bloc(vec3 p){
  float s=commun(dA(p.xy),dB(vec2(-p.z,p.y)));
  if(s<.07&&USURE>.02)s+=USURE*.05*(.75*bruit(p*3.6)+.25*bruit(p*8.1)-.5);
  return s;
}
float socle(vec3 p){vec2 q=abs(p.xz);float r=max(max(q.x,q.y),(q.x+q.y)*.70711)-uLieu.z,h=abs(p.y+HS*.5)-HS*.5;return max(max(r,h),(r+h+.012)*.70711);}
float tout(vec3 p){return min(bloc(p),socle(p));}
vec2 boite(vec3 ro,vec3 rd,vec3 a,vec3 b){vec3 i=1./rd,x=(a-ro)*i,y=(b-ro)*i,m=min(x,y),M=max(x,y);return vec2(max(max(m.x,m.y),m.z),min(min(M.x,M.y),M.z));}
vec2 cadre(vec3 ro,vec3 rd){vec2 w=uLieu.xy+.012;return boite(ro,rd,vec3(-w.x,-.001,-w.y),vec3(w.x,1.012,w.y));}

int matiere(vec3 p){return int((p.y+.05*(bruit(p*9.)-.5)<uMatiere.z)?uMatiere.y:uMatiere.x);}
/* ce que l'eau laisse passer : elle assombrit moins, et serre la lumière près de son bord */
float transmis(float d,vec3 q){
  float v=bruit(vec3(q.xy*7.+q.z,uT*.35)),w=bruit(vec3(q.yx*11.-q.z,uT*.27+5.)),filet=pow(1.-abs(v+w-1.),14.);
  return .36+.75*exp(-pow((d+.034+.014*v)/.020,2.))+.38*filet*smoothstep(0.,-.06,d);
}
/* ombre d'une lampe lointaine sur un mur : le rayon traverse tout le bloc, il reste la lettre, coupée par le point le plus profond de l'autre à ce rang */
float ombreMur(bool face,vec2 q,float flou,vec3 p){
  vec2 pr=texture(uP,vec2((q.y+uFonte.w)*.5+.25,.5)).xy;
  float d=face?commun(dA(q),pr.y):commun(pr.x,dB(q)),w=.016*D+flou,s=smoothstep(-w,w,d);
  if(uMatiere.x>1.5||uMatiere.y>1.5)if(matiere(vec3(0.,q.y,0.))==2)s=mix(transmis(d,vec3(q,face?0.:3.)),1.,s);
  vec2 r=abs(vec2(q.x,q.y+HS*.5))-vec2(uLieu.z,HS*.5);
  return s*smoothstep(-w,w,max(r.x,r.y));
}
/* la même lampe sur le bloc : une lettre est constante le long du rayon, on ne marche que dans l'autre */
float ombreLampe(bool face,vec3 p){
  float a=face?dA(p.xy):dB(vec2(-p.z,p.y)),u=face?-p.z:p.x,s=face?-1.:1.,fin=(face?uLieu.y:uLieu.x)-s*u,t=.022,r=1.;
  for(int i=0;i<uPas.y;i++){float b=face?dB(vec2(u+s*t,p.y)):dA(vec2(u+s*t,p.y)),d=max(a,b);r=min(r,.5+.5*d/(.05*t+.002));if(r<0.||t>fin)break;t+=clamp(abs(d),.02,.12);}
  r=clamp(r,0.,1.);return r*r*(3.-2.*r);
}
float ombreCle(vec3 p,out float serre){
  serre=1.;vec2 b=cadre(p,K);if(b.y<max(b.x,0.))return 1.;
  float t=max(b.x,.02),r=1.;
  for(int i=0;i<uPas.z;i++){float d=bloc(p+K*t);serre=min(serre,d);r=min(r,.5+.5*d/(.13*t+.002));if(r<0.)break;t+=clamp(abs(d)*.95,.018,.16);if(t>b.y)break;}
  r=clamp(r,0.,1.);return r*r*(3.-2.*r);
}
float faisceau(vec2 q){return mix(.42,1.,smoothstep(2.5,.35,length((q-vec2(.05,.55))*vec2(.95,1.15))));}

/* le studio, vu par ce qui brille : la lampe de face, celle de droite, la verrière, et l'ombre verte autour */
vec3 studio(vec3 d,float flou){
  vec3 c=uFond*mix(.07,.42,smoothstep(-.5,.9,d.y));
  if(d.z>.02){vec2 q=abs(d.xy/d.z-vec2(-.12,.22))-vec2(.34,.62);c+=L1*uLampes.x*2.6*(1.-smoothstep(-flou,flou+.03,max(q.x,q.y)))*smoothstep(1.05,-.25,d.y/d.z*.8-d.x/d.z*.7+.2);}
  if(d.x>.02){vec2 q=abs(vec2(-d.z,d.y)/d.x-vec2(.1,.2))-vec2(.3,.55);c+=L2*uLampes.y*1.7*(1.-smoothstep(-flou,flou+.03,max(q.x,q.y)))*smoothstep(-.7,.75,d.y/d.x);}
  if(d.y>.05){vec2 q=abs(d.xz/d.y-vec2(.45,.5));float b=1.-smoothstep(-flou,flou+.05,max(q.x-.75,q.y-.42));b*=.35+.65*smoothstep(.0,.05+flou,abs(q.x-.25));c+=LK*uLampes.z*2.2*b;}
  return c;
}
/* la pièce : deux murs et un sol enduits à la chaux verte */
vec3 piece(vec3 ro,vec3 rd,float flou,bool fin){
  float z=rd.z<0.?(-D-ro.z)/rd.z:1e5,x=rd.x<0.?(-D-ro.x)/rd.x:1e5,y=rd.y<0.?(-HS-ro.y)/rd.y:1e5,t=min(x,min(y,z));
  if(z<0.||x<0.||t>60.)return studio(rd,flou);
  vec3 p=ro+rd*t,n=t==z?vec3(0,0,1):t==x?vec3(1,0,0):vec3(0,1,0);
  vec2 coins=t==z?vec2(p.x+D,p.y+HS):t==x?vec2(p.z+D,p.y+HS):p.xz+D;
  float ao=(1.-.30*exp(-coins.x*2.6)-.12*exp(-coins.x*14.))*(1.-.30*exp(-coins.y*2.6)-.12*exp(-coins.y*14.)),cle=1.,serre=1.;
  vec3 al=uFond*1.02,lum=uFond*.0;
  if(fin){ /* la brosse du chaulier, puis le grain */
    vec3 q=t==y?p*vec3(1.3,1.,1.3):p*vec3(1.,.55,1.);float b=fbm(q*2.1),g=bruit(p*vec3(38.,9.,38.)+b*6.),h=bruit(p*160.);
    al*=(.90+.17*b)*(.965+.07*g)*(.985+.03*h);
  }
  if(t==z)lum=L1*uLampes.x*faisceau(p.xy)*ombreMur(true,p.xy,flou,p);
  else if(t==x)lum=L2*uLampes.y*.97*faisceau(vec2(-p.z,p.y))*ombreMur(false,vec2(-p.z,p.y),flou,p);
  else{
    al*=.86;
    if(fin){
      cle=ombreCle(p,serre);
      float bord=socle(vec3(p.x,-HS*.5,p.z));ao*=1.-.55*exp(-max(bord,0.)*9.)-.25*exp(-max(bord,0.)*40.);
      /* ombre portée du socle sous la verrière */
      vec3 s=p+K*(HS/K.y);cle*=smoothstep(-.02,.03,socle(vec3(s.x,-HS*.5,s.z)));
      if(matiere(vec3(0.,.3,0.))==2)cle=mix(transmis(min(serre,0.)*.8-.01,vec3(p.xz,1.))*1.15,1.,cle);
    }
    float r=length(p.xz);lum+=(L1*uLampes.x*.30/(1.+.06*max(D+3.-p.z,0.))+L2*uLampes.y*.24)*smoothstep(4.5,.4,r);
  }
  float kn=max(dot(n,K),0.);
  lum+=LK*uLampes.z*cle*(t==y?.62*kn:.16*kn)+(vec3(.25,.29,.28)+.08*uLampes.z)*ao;
  vec3 c=al*lum*mix(1.,ao,.5);
  if(fin&&t==y){ /* sol ciré : les murs et leurs lettres s'y devinent */
    vec3 r=reflect(rd,n);float zz=r.z<0.?(-D-p.z)/r.z:1e5,xx=r.x<0.?(-D-p.x)/r.x:1e5,tt=min(zz,xx);
    if(tt<50.){vec3 q=p+r*tt;float s=zz<xx?ombreMur(true,q.xy,.07+.05*tt,q)*faisceau(q.xy):ombreMur(false,vec2(-q.z,q.y),.07+.05*tt,q)*faisceau(vec2(-q.z,q.y));
      vec2 b=cadre(p,r);float cache=1.;if(b.y>max(b.x,0.)){float u=max(b.x,.01),m=1.;for(int i=0;i<uPas.w;i++){float d=bloc(p+r*u);m=min(m,.5+.5*d/(.05*u+.01));u+=clamp(d,.02,.15);if(u>b.y||m<0.)break;}cache=clamp(m,0.,1.);}
      float F=.05+.55*pow(1.-max(dot(-rd,n),0.),5.);c=mix(c,uFond*(.35+.85*s*uLampes.x)*mix(1.25,1.,cache),F*.75);}
  }
  return c;
}

/* traces de ciseau : des coups obliques et parallèles, repris rang par rang */
float ciseau(vec2 q){
  q=mat2(.53,.848,-.848,.53)*q;float r=q.x*27.+.9*bruit(vec3(q*4.,2.)),i=floor(r),s=q.y*4.6+h3(ivec3(int(i),3,1))*9.,j=floor(s),a=fract(r)-.5,b=fract(s);
  float k=h3(ivec3(int(i),int(j),5));return (1.-4.*a*a)*(.35+.65*k)*smoothstep(0.,.10,b)*smoothstep(1.,.72,b);
}
float relief(vec3 p,vec3 n){
  vec3 a=abs(n);vec2 q=a.z>a.x&&a.z>a.y?p.xy:a.x>a.y?p.zy+3.1:p.xz+7.7;
  float net=clamp(1.-USURE*1.6,0.,1.);
  float pores=smoothstep(.68,.86,tache(p,58.))*(.5+.7*bruit(p*6.+4.));
  return -ciseau(q)*.0052*net+bruit(p*118.)*.0010+bruit(p*31.)*.0022-pores*.0042*(.45+USURE);
}
vec3 gonfler(vec3 p,vec3 n,float e){vec3 t=normalize(abs(n.y)<.8?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),b=cross(n,t);float h=relief(p,n);return normalize(n-(t*(relief(p+t*e,n)-h)+b*(relief(p+b*e,n)-h))/e);}
float aoBloc(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<5;i++){float h=.012+.055*float(i*i)*.42;s+=w*max(h-min(tout(p+n*h),p.y+n.y*h+HS+.02),0.)/h;w*=.72;}return clamp(1.-.42*s,0.,1.);}
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,x=max(dot(n,h),0.),d=x*x*(a*a-1.)+1.,nl=max(dot(n,l),0.),nv=max(dot(n,v),.05);return a*a/(3.14159*d*d)*nl*.25/(mix(nl,1.,a*.5)*mix(nv,1.,a*.5)+.01);}

vec3 normale(vec3 p,bool s){const vec2 e=vec2(1,-1)*.0032;
  return s?normalize(e.xyy*socle(p+e.xyy)+e.yyx*socle(p+e.yyx)+e.yxy*socle(p+e.yxy)+e.xxx*socle(p+e.xxx)):normalize(e.xyy*bloc(p+e.xyy)+e.yyx*bloc(p+e.yyx)+e.yxy*bloc(p+e.yxy)+e.xxx*bloc(p+e.xxx));}
/* marche dans le bloc et son socle ; s : le socle a répondu */
float marcher(vec3 ro,vec3 rd,out bool s){
  float R=max(uLieu.z,max(uLieu.x,uLieu.y))+.01;vec2 b=boite(ro,rd,vec3(-R,-HS-.001,-R),vec3(R,1.012,R));s=false;
  if(b.y<max(b.x,0.))return -1.;
  float t=max(b.x,0.),d=1.,q;for(int i=0;i<uPas.x;i++){vec3 p=ro+rd*t;q=socle(p);d=bloc(p);s=q<d;d=min(d,q);if(d<.0007)return t;t+=d*.88;if(t>b.y)return -1.;}
  return d<.006?t:-1.;
}
struct Jour{vec3 dif;float s1,s2,sk,ao;};
Jour jour(vec3 p,vec3 n,vec3 g){ /* g : normale lisse */
  Jour j;vec3 q=p+g*.006;float x;j.s1=g.z>-.1?ombreLampe(true,q):0.;j.s2=g.x>-.1?ombreLampe(false,q):0.;j.sk=dot(g,K)>-.05?ombreCle(q,x):0.;j.ao=aoBloc(p,g);
  /* chaque lampe est large : un peu de sa lumière arrive en biais et accroche le grain */
  vec3 a=normalize(vec3(.42,.38,1.)),b=normalize(vec3(1.,.40,.36));
  j.dif=L1*uLampes.x*faisceau(p.xy)*j.s1*max(.55*n.z+.62*dot(n,a),0.)*smoothstep(-.05,.25,g.z)*.82
       +L2*uLampes.y*faisceau(vec2(-p.z,p.y))*j.s2*max(.55*n.x+.62*dot(n,b),0.)*smoothstep(-.05,.25,g.x)*.47
       +LK*uLampes.z*j.sk*max(dot(n,K),0.)*.56
       /* les murs éclairés renvoient leur vert par derrière */
       +uFond*(L1*uLampes.x*max(-n.z*.6+.25,0.)+L2*uLampes.y*max(-n.x*.6+.25,0.))*.62*j.ao
       +mix(uFond*.42,vec3(.36,.39,.38),n.y*.5+.5)*j.ao*(.32+.38*uLampes.z);
  return j;
}
vec3 pierre(vec3 p,vec3 g,vec3 v){
  vec3 n=gonfler(p,g,.0035);Jour j=jour(p,n,g);
  float lit=fbm(vec3(p.xz*1.7,p.y*5.+.6*bruit(p*2.))),brun=fbm(p*3.3+20.),pore=smoothstep(.70,.86,tache(p,58.));
  vec3 al=mix(vec3(.60,.505,.365),vec3(.72,.645,.51),smoothstep(.3,.7,lit));al=mix(al,vec3(.50,.41,.29),smoothstep(.5,.8,brun)*.5);
  /* les coquilles, plus claires, et les creux salis */
  al=mix(al,vec3(.80,.755,.65),smoothstep(.70,.80,tache(p+3.,34.))*.32);
  al*=1.-.26*pore;al*=mix(vec3(.62,.60,.50),vec3(1.),smoothstep(.15,.85,j.ao));
  return al*j.dif+ggx(n,v,K,.62)*LK*j.sk*.05;
}
vec3 cuivre(vec3 p,vec3 g,vec3 v){
  /* poli à la main : de longues ondulations, pas de grain qui scintille */
  vec3 w=vec3(bruit(p*7.),bruit(p*7.+11.),bruit(p*7.+23.))-.5,n=normalize(g+w*.10+.02*(vec3(bruit(p*41.),bruit(p*41.+5.),bruit(p*41.+9.))-.5));
  Jour j=jour(p,n,g);
  float creux=1.-j.ao,ver=smoothstep(.34,.72,creux*1.05+.42*fbm(p*4.2+3.)+.12*max(-g.y,0.)+.10*(1.-p.y)+USURE*.16-.10);
  vec3 F0=vec3(.94,.40,.20),r=reflect(-v,n);float F=pow(1.-max(dot(n,v),0.),5.),ro=.11+.10*bruit(p*5.+2.);
  F0=mix(F0,F0*vec3(.62,.42,.36),smoothstep(.35,.75,fbm(p*2.6+31.))*.55); /* bruni par endroits */
  vec3 env=piece(p+g*.01,r,.17+ro*.6,false);
  /* le bloc se voit en lui-même */
  float t=.03,m=1.;for(int i=0;i<uPas.w;i++){float d=bloc(p+g*.008+r*t);m=min(m,.5+.5*d/(.10*t+.004));t+=clamp(d,.025,.15);if(m<0.||t>1.2)break;}m=clamp(m,0.,1.);
  env=mix(env,vec3(dot(env,vec3(.35,.5,.15))),.55);env=mix(mix(F0,vec3(.6),.45)*(.10+.62*j.dif),env,m)*mix(.55,1.,j.ao);
  vec3 S=mix(F0,vec3(1),F)*env+F0*(ggx(n,v,normalize(vec3(.15,.25,1.)),.30)*L1*uLampes.x*j.s1*1.1+ggx(n,v,normalize(vec3(1.,.25,.15)),.30)*L2*uLampes.y*j.s2*.8+ggx(n,v,K,.28)*LK*j.sk*1.3)+F0*j.dif*.10;
  vec3 vert=mix(vec3(.10,.30,.235),vec3(.33,.62,.50),fbm(p*13.))*j.dif;
  return mix(S,vert,ver*.93);
}
vec3 eau(vec3 p,vec3 g,vec3 v,vec3 rd){
  vec3 q=p*5.;q.y-=uT*.16;vec3 w=vec3(bruit(q),bruit(q+17.),bruit(q+31.))-.5,n=normalize(g+w*.15);
  float F=.02+.98*pow(1.-max(dot(n,v),0.),5.);
  vec3 r=reflect(rd,n),refl=piece(p+g*.01,r,.03,false),d=refract(rd,n,1./1.333),c=vec3(0);
  /* on traverse l'eau, on en ressort ; si l'angle est trop rasant, la lumière rebondit une fois dedans */
  vec3 a=p-g*.012;float chemin=0.;bool sorti=false;
  for(int k=0;k<2&&!sorti;k++){
    float t=.0;for(int i=0;i<uPas.w+10;i++){float s=-bloc(a+d*t);if(s<.0012&&t>.0)break;t+=max(s*.95,.004);}
    chemin+=t;a+=d*t;vec3 m=-normale(a,false);vec3 e=refract(d,m,1.333);
    if(dot(e,e)>.01){d=e;sorti=true;}else{d=reflect(d,m);a+=m*.014;}
  }
  vec3 au=a+d*.02;
  /* dessous, le socle ; sinon la pièce */
  if(d.y<0.&&-au.y/d.y>0.){vec3 s=au+d*(-au.y/d.y);if(max(max(abs(s.x),abs(s.z)),(abs(s.x)+abs(s.z))*.70711)<uLieu.z)c=vec3(.10,.20,.17)*(.5+1.2*bruit(vec3(s.xz*9.,uT*.3)))*uLampes.z;else c=piece(au,d,.03,false);}
  else c=piece(au,d,.03,false);
  c*=exp(-chemin*vec3(2.3,.62,.62));c+=vec3(.012,.055,.05)*(1.-exp(-chemin*2.))*(uLampes.x+uLampes.y);
  float x;float s1=ombreLampe(true,p+g*.006);
  c=mix(c,refl*1.25,F);
  c+=ggx(n,v,normalize(vec3(.1,.3,1.)),.12)*L1*uLampes.x*s1*.8+ggx(n,v,K,.10)*LK*uLampes.z*1.1+ggx(n,v,normalize(vec3(1.,.3,.1)),.12)*L2*uLampes.y*.6;
  /* le bord épais retient la lumière du fond */
  return c+uFond*.35*pow(1.-max(dot(g,v),0.),3.)*uLampes.x;
}
vec3 dalle(vec3 p,vec3 g,vec3 v){ /* socle : pierre verte adoucie */
  vec3 w=vec3(bruit(p*60.),bruit(p*60.+7.),bruit(p*60.+15.))-.5,n=normalize(g+w*.05);Jour j=jour(p,n,g);
  float ve=pow(1.-abs(2.*fbm(p*3.+vec3(0.,0.,2.*bruit(p*2.)))-1.),9.),x=1.;
  vec3 al=mix(vec3(.036,.105,.082),vec3(.085,.185,.150),fbm(p*7.));al=mix(al,vec3(.32,.46,.40),ve*.42);
  if(g.y>.5&&matiere(vec3(0.,.3,0.))==2){float s;float k=ombreCle(p+g*.01,s);j.dif+=LK*uLampes.z*transmis(-.04,vec3(p.xz*1.3,2.))*(1.-k)*.5;}
  vec3 r=reflect(-v,n);float F=.045+.6*pow(1.-max(dot(n,v),0.),5.);
  return al*j.dif*1.15+F*piece(p+g*.02,r,.16,false)*j.ao*.8;
}
vec3 rendre(vec3 ro,vec3 rd){
  bool s;float t=marcher(ro,rd,s);if(t<0.)return piece(ro,rd,0.,true);
  vec3 p=ro+rd*t,n=normale(p,s),v=-rd;if(s)return dalle(p,n,v);
  int m=matiere(p);vec3 c=m==0?pierre(p,n,v):m==1?cuivre(p,n,v):eau(p,n,v,rd);
  /* le front, quand une matière en remplace une autre */
  float fr=abs(p.y+.05*(bruit(p*9.)-.5)-uMatiere.z);return c+uAccent*2.*exp(-fr*fr*1800.)*step(-.1,uMatiere.z)*step(uMatiere.z,1.08);
}
void main(){
  vec2 q=(gl_FragCoord.xy+uGigue-uVue.xy)/uVue.z;vec3 c=max(rendre(uCam,normalize(uBase*vec3(q/uVue.w,1.))),0.);
  c*=1.04;c=mix(c,.72+.28*(1.-exp(-(c-.72)/.28)),step(.72,c)); /* épaule douce */
  o=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);
}`

/** Pose l'image accumulée, avec un tramage triangulaire contre les paliers de dégradé. */
export const POSE = /* glsl */ `#version 300 es
precision highp float;precision highp int;out vec4 o;uniform sampler2D uI;uniform vec2 uTaille;
float h(uvec2 p){uint n=p.x*1597334677u^p.y*3812015801u;n=(n^(n>>15))*2246822519u;n^=n>>13;return float(n>>8)/16777216.;}
void main(){uvec2 p=uvec2(gl_FragCoord.xy);o=vec4(texture(uI,gl_FragCoord.xy/uTaille).rgb+(h(p)+h(p+977u)-1.)/255.,1.);}`
export const PLEIN = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'
