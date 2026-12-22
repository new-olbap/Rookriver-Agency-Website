/** Lancer de rayons sur une distance signée, borné au volume de l'éclaboussure ; ailleurs l'eau est un plan aux pentes exactes. Repère de la caméra : on tourne le bassin, pas les lampes. */
export const SCENE = /* glsl */`
uniform vec2 uTaille,uDecal,uTour;
uniform vec4 uCam; // hauteur visée, élévation, distance, tangente du demi-angle
uniform float uNb,uPas,uRebonds,uLiquide,uBord,uPortee,uConge,uAzimut;
uniform vec4 uI[18];
uniform vec3 uFond,uHalo,uAccent;
uniform sampler2D uOndes,uDoigts;
const float TAU=6.2831853;

float unir(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec4 h=fract(sin(vec4(dot(i,vec2(12.7,78.2)),dot(i+vec2(1,0),vec2(12.7,78.2)),dot(i+vec2(0,1),vec2(12.7,78.2)),dot(i+1.,vec2(12.7,78.2))))*4375.85);
  return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
vec2 lire(float r,int i){return textureLod(uOndes,vec2(r/uPortee+.5/512.,(float(i)+.5)/3.),0.).xy;}

float surface(vec2 p){
  float h=0.;
  for(int i=0;i<3;i++){if(float(i)>=uNb)break;float r=length(p-uI[i*6].xy),c=uI[i*6+5].w;h+=lire(r,i).x*smoothstep(c,c*.7,r);}
  return h;
}
/** pente exacte, avec les ondes renvoyées par les quatre parois (sources miroirs) */
vec2 pente(vec2 p){
  mat2 m=mat2(uTour.x,-uTour.y,uTour.y,uTour.x);vec2 g=vec2(0),q=p*m;
  for(int i=0;i<3;i++){if(float(i)>=uNb)break;vec2 s=uI[i*6].xy*m;
    for(int j=0;j<5;j++){
      vec2 c=j==0?s:j==1?vec2(2.*uBord-s.x,s.y):j==2?vec2(-2.*uBord-s.x,s.y):j==3?vec2(s.x,2.*uBord-s.y):vec2(s.x,-2.*uBord-s.y);
      vec2 e=q-c;float r=length(e)+1e-4;if(r<uPortee)g+=lire(r,i).y*e/r;}
  }
  return m*g;
}
float cone(vec2 p,float s,vec2 a,vec2 b,float ra,float rb){
  vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-5),0.,1.);
  pa+=vec2(.13,-.10)*length(ba)*h*(1.-h)*4.*.8;return length(vec3(pa-ba*h,s))-mix(ra,rb,h*h*h)*(1.-.35*h*(1.-h)*4.);
}
float boule(vec2 p,float s,vec2 c,float r){return r>0.?length(vec3(p-c,s))-r:1e3;}

/** x : distance au liquide ; y : écart entre l'éclaboussure et la surface calme */
vec2 carte(vec3 p){
  float s=(p.y-surface(p.xz))*.82,obj=1e3,vide=1e3;
  for(int i=0;i<3;i++){
    if(float(i)>=uNb)break;
    int b=i*6;vec4 A=uI[b],B=uI[b+1],C=uI[b+2],J=uI[b+3],G=uI[b+4];
    vec3 q=p-vec3(A.x,0,A.y);float r=length(q.xz),c=1e3;
    float dehors=max(r-A.z,q.y-A.w);
    if(dehors>.3){vide=min(vide,dehors);continue;}
    if(C.z>.5){
      float th=atan(q.z,q.x)+uAzimut,u=fract(th/TAU)*C.y,id=floor(u),bosse=0.;
      float g=1.+.07*sin(2.*th+C.w)+.05*sin(3.*th+2.1*C.w);
      float doigt=1e3,libre=1e3;
      for(int k=0;k<2;k++){
        float n=id+float(k);int col=int(mod(n+C.y,C.y)+.5);
        vec4 a=texelFetch(uDoigts,ivec2(col*4,i),0),e=texelFetch(uDoigts,ivec2(col*4+1,i),0),f=texelFetch(uDoigts,ivec2(col*4+2,i),0),l=texelFetch(uDoigts,ivec2(col*4+3,i),0);
        float du=u-n-a.x,an=du*TAU/C.y;vec2 cs=vec2(cos(an),sin(an))*r,m=vec2(cs.x,q.y);
        bosse+=exp(-du*du*13.)*a.w;
        doigt=min(doigt,cone(m,cs.y,vec2(B.y,B.z*g*(.84+.16*a.w)),a.yz,e.x,e.y));
        libre=min(libre,min(boule(m,cs.y,e.zw,f.x),boule(m,cs.y,f.yz,f.w)));
        if(l.z>0.){float a3=an-l.w*TAU/C.y;libre=min(libre,boule(vec2(r*cos(a3),q.y),r*sin(a3),l.xy,l.z));}
      }
      bosse=min(bosse,1.);
      float H=max(B.z*g*(.84+.16*bosse),1e-3),v=clamp(q.y/H,0.,1.),pr=B.x+(B.y-B.x)*v*v,pt=2.*(B.y-B.x)*v/H;
      float haut=max(q.y-B.z*g*(.84+.16*bosse),0.);
      float ep=B.w*(1.45-.75*v)*(.8+.45*bosse+.13*sin(TAU*u*2.+7.*v)*v+.1*sin(TAU*u*3.-11.*v));
      float voile=length(vec2((r-pr)/sqrt(1.+pt*pt),haut))-ep;
      voile=max(voile,-q.y-.5);
      float cordon=length(vec2(r-B.y,q.y-B.z*g*(.84+.16*bosse)))-C.x*(.72+.38*bosse);
      c=unir(voile,cordon,C.x*1.1);
      c=unir(c,doigt,C.x*1.3);
      c=unir(c,libre,C.x*.7);
    }
    if(J.w>.5){
      float h0=J.x,v=clamp((q.y+.4)/max(h0+.4,.05),0.,1.),ra=mix(J.y,J.z,sqrt(v));
      float col=max((r-ra)*.85,q.y-h0);col=unir(col,length(vec2(r,q.y-h0))-J.z*1.45,J.z);
      c=unir(c,col,.12);
    }
    if(G.w>.5){vec3 e=vec3(q.x,q.y-G.x,q.z)/vec3(1./sqrt(G.z),G.z,1./sqrt(G.z));c=unir(c,(length(e)-G.y)*.94,J.w>.5?J.z*.8:.03);}
    obj=min(obj,c);
  }
  return vec2(min(unir(s,obj,uConge),vide),obj-s);
}
vec3 normale(vec3 p){
  vec3 n=vec3(0);
  for(int i=0;i<4;i++){vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=e*carte(p+e*.0045).x;}
  return normalize(n);
}

float boite(vec3 d,vec3 c,vec3 u,vec2 t,float f){
  float k=dot(d,c);if(k<=.02)return 0.;
  vec2 q=vec2(dot(d,u),dot(d,cross(c,u)))/k,e=smoothstep(t+f,t-f,abs(q));
  return e.x*e.y*(.62+.38*smoothstep(-t.y,t.y,q.y));
}
/** le fond de papier, éclairé par derrière la couronne */
vec3 papier(vec3 d){
  float a=atan(d.x+.03,-d.z),e=asin(clamp(d.y,-1.,1.));
  float h=exp(-a*a/.02-(e+.05)*(e+.05)/.010),l=exp(-a*a/.42-(e-.08)*(e-.08)/.12);
  return uFond*.36+uHalo*(h*.44+l*.05);
}
vec3 lampes(vec3 d,float f){
  vec3 c=vec3(1.,.97,.9)*46.*boite(d,normalize(vec3(-.8,.44,-.5)),normalize(vec3(.5,0,-.8)),vec2(.44,.27),f);
  c+=mix(vec3(1),uAccent,.6)*34.*boite(d,normalize(vec3(.88,.3,-.36)),normalize(vec3(.36,0,.88)),vec2(.075,.42),f);
  c+=vec3(.8,1.,.94)*3.2*boite(d,normalize(vec3(.05,1.,-.45)),vec3(1,0,0),vec2(.62,.24),f+.3);
  c+=vec3(.9,1.,.97)*9.*boite(d,normalize(vec3(.5,.55,.75)),normalize(vec3(.75,0,-.5)),vec2(.13,.24),f);
  return c;
}
vec3 creuxDe(){return uLiquide<.5?vec3(.0035,.021,.018):uLiquide<1.5?vec3(.30,.31,.285):uLiquide<2.5?vec3(.0012,.0016,.002):vec3(.20,.035,.012);}
/** l'eau profonde du bassin, éclairée par une tache de lumière autour de l'impact */
vec3 corps(vec2 p,float n){vec2 q=p+vec2(.6,.4);float s=exp(-dot(q,q)/(uBord*uBord*.13));return uLiquide<.5?creuxDe()*.55+uHalo*(.004+.055*s)*(.6+1.6*max(0.,n-.2)):uLiquide<2.5&&uLiquide>1.5?creuxDe()*(.5+4.*s):creuxDe();}
/** ce que voit un rayon qui part : sous l'horizon, l'eau du bassin, résumée */
vec3 studio(vec3 d,float f){
  if(d.y>=0.)return papier(d)+lampes(d,f);
  float k=.02+.98*pow(1.-abs(d.y),5.);d.y=-d.y;
  return creuxDe()*(1.-k)+k*(papier(d)+lampes(d,f+.04));
}

/** entrée et sortie du volume où il se passe quelque chose */
vec2 volume(vec3 o,vec3 d){
  vec2 v=vec2(1e4,-1e4);
  for(int i=0;i<3;i++){
    if(float(i)>=uNb)break;
    vec4 A=uI[i*6];vec2 q=o.xz-A.xy;float a=dot(d.xz,d.xz)+1e-9,b=dot(q,d.xz),D=b*b-a*(dot(q,q)-A.z*A.z);if(D<=0.)continue;
    D=sqrt(D);float y=1./(abs(d.y)<1e-5?1e-5:d.y),y1=(A.w-o.y)*y,y2=(uI[i*6+5].z-o.y)*y;
    float e=max((-b-D)/a,min(y1,y2)),s=min((-b+D)/a,max(y1,y2));
    if(s>max(e,0.))v=vec2(min(v.x,e),max(v.y,s));
  }
  return v;
}
/** rouge d'un métal qui rayonne, de 0 (éteint) à 1 (coulée) */
vec3 braise(float t){return vec3(3.4*pow(t,1.7),1.5*pow(t,3.4),.5*pow(t,6.5));}

vec3 suivre(vec3 o,vec3 d,float grain){
  vec3 col=vec3(0),f=vec3(1);bool dedans=false,neuf=true;float t=0.,n=0.;vec2 v=vec2(0);float plan=1e5,flou=.012;
  for(int i=0;i<150;i++){
    bool fin=float(i)>=uPas;if(float(i)>uPas+uRebonds)return col+f*studio(d,.05);
    bool touche=false,plat=false;vec2 m=vec2(9);
    if(neuf&&!dedans){
      neuf=false;v=volume(o,d);plan=d.y<-1e-4?-o.y/d.y:1e5;
      if(v.y<=v.x||plan<v.x){if(plan>1e4)return col+f*studio(d,flou);t=plan;touche=plat=true;}
      else t=max(t,v.x+grain*.02);
    }
    vec3 p=o+d*t;
    if(!touche){
      m=carte(p);float e=dedans?-m.x:m.x;
      if(e<(fin?.03:.0022)&&t>(dedans?.01:.018))touche=true;
      else{
        t+=dedans?max(e,.009):max(e*.78,.0035);
        if(dedans&&t>1.1)return col+f*corps(p.xz,.62);
        if(dedans&&fin)return col+f*corps(p.xz,.62);
        if(!dedans&&(fin||t>v.y)){if(plan>1e4)return col+f*studio(d,flou);t=plan;touche=plat=true;p=o+d*t;}
        if(!touche)continue;
      }
    }
    if(n>=uRebonds||max(f.x,max(f.y,f.z))<.025)return col+f*studio(d,.03);
    // la mise au point est faite sur la couronne : plus loin, les pentes se moyennent
    float loin=n<.5?abs(t-uCam.z)/uCam.z:0.;n+=1.;
    float bassin=plat?1.:smoothstep(uConge*.9,uConge*1.7,m.y);
    if(!dedans&&(plat||m.y>uConge)){
      vec2 q=abs(p.xz*mat2(uTour.x,-uTour.y,uTour.y,uTour.x));float bord=max(q.x,q.y)-uBord,w=.03+loin*1.6;
      float hors=smoothstep(-w,w,bord);
      if(hors>0.){vec3 l=papier(d)*mix(1.,.62,smoothstep(0.,.1,-d.y))+uHalo*.22*exp(-pow((bord-.12)/(.07+w),2.))*(.25+exp(-p.x*p.x/9.));col+=f*hors*l;f*=1.-hors;if(hors>.985)return col;}
    }
    vec3 N=vec3(0,1,0);
    if(bassin>0.){vec2 g=pente(p.xz)/(1.+loin*loin*7.);N=normalize(vec3(-g.x,1.,-g.y));}
    if(bassin<1.)N=normalize(mix(normale(p),N,bassin));
    if(dedans)N=-N;
    float c=dot(-d,N);if(c<.03){N=normalize(N-d*(.03-c));c=.03;}
    float k=pow(1.-c,5.);
    if(uLiquide<.5){
      if(dedans){
        f*=exp(-t*vec3(1.5,.32,.42));vec3 r=refract(d,N,1.333);
        if(dot(r,r)<.5)d=reflect(d,N);else{d=r;dedans=false;}
      }else{
        float F=.02+.98*k;
        if(bassin>.5){col+=f*(1.-F)*corps(p.xz,dot(N,vec3(-.62,.62,-.48)));f*=F;d=reflect(d,N);d.y=abs(d.y)+.002;}
        else{col+=f*min(F*studio(reflect(d,N),flou),n<1.5?1.1:.55);f*=1.-F;d=refract(d,N,1./1.333);dedans=true;}
      }
      o=p+(dot(d,N)<0.?-1.:1.)*N*.004;
    }else{
      vec3 lum=vec3(0),F;
      if(uLiquide<1.5){
        // lait : lumière principale rasante, son ombre, puis ce qui traverse les bords minces
        vec3 L=normalize(vec3(-.8,.46,.10));float om=1.,oc=0.,tr=0.;vec2 w=volume(p,L);
        if(w.y>w.x){float s=max(w.x,.03)+grain*.05;for(int j=0;j<14;j++){float e=carte(p+N*.012+L*s).x;om=min(om,.5+.5*e/(.012+.10*s));s+=clamp(e,.03,.35);if(om<.02||s>w.y)break;}}
        om=smoothstep(0.,1.,om);
        if(!plat)for(int j=1;j<3;j++){float h=.07*float(j*j);oc+=max(0.,h-carte(p+N*h).x*1.22)/h/float(j+1);tr+=smoothstep(-.06*float(j),.07,carte(p-N*.04*float(j)+L*.06*float(j)).x)*.5;}
        float dif=max(0.,(dot(N,L)+.28)/1.28);dif=dif*dif*.4+dif*.6;
        vec3 am=uHalo*(.34+.26*N.y)+vec3(.10,.085,.075)*(.5+.5*dot(N,normalize(vec3(.8,.3,.5))));
        lum=vec3(.95,.93,.875)*(vec3(1.,.97,.92)*.84*dif*mix(om,1.,.05)+am*(1.-.62*clamp(oc,0.,1.)))+vec3(1.,.86,.72)*.34*tr*(1.-bassin)*(.4+.6*max(0.,dot(d,L)))*mix(om,1.,.5);
        lum*=mix(.035,1.,exp(-dot(p.xz,p.xz)/(uBord*uBord*.2)));
        F=vec3(.008+.6*k);flou=.09;
      }else if(uLiquide<2.5){lum=corps(p.xz,.6);F=vec3(.045+.955*k);}
      else{
        // le bassin a formé une peau ; la gerbe sort brûlante et s'éteint en vieillissant
        vec2 q=p.xz*mat2(uTour.x,-uTour.y,uTour.y,uTour.x);float g=1.-abs(2.*bruit(q*1.7+bruit(q*4.)*.5)-1.);g*=.6+.4*bruit(q*9.);float chaud=.15+.36*pow(g,7.),vif=0.;
        for(int j=0;j<3;j++){if(float(j)>=uNb)break;vec4 E=uI[j*6+5];float r=length(p.xz-uI[j*6].xy);vif=max(vif,mix(E.x,E.x*.66*exp(-max(0.,r-uI[j*6+1].x)*1.6),bassin)*step(0.,E.y));}
        chaud=max(chaud,vif*(1.-.34*(1.-bassin)*smoothstep(-.03,.03,plat?0.:carte(p-N*.075).x))-.2*k);
        lum=braise(chaud)*.5;F=mix(vec3(.93,.58,.44),vec3(1),k)*.55;flou=.05;
      }
      col+=f*(1.-(uLiquide>2.5?0.:F.x))*lum;f*=F;d=reflect(d,N);if(bassin>.5)d.y=abs(d.y)+.002;o=p+N*.004;
    }
    t=0.;neuf=true;
  }
  return col;
}

void main(){
  vec2 q=((gl_FragCoord.xy*2.-uTaille)/uTaille.y-uDecal)*uCam.w;
  float s=sin(uCam.y),c=cos(uCam.y);
  vec3 oeil=vec3(0,uCam.x+uCam.z*s,uCam.z*c),d=normalize(vec3(q.x,q.y*c-s,-q.y*s-c));
  float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 x=suivre(oeil,d,g);
  // pellicule : ombres un peu denses, hautes lumières qui se couchent
  x=1.-exp(-x*1.35);x=pow(x,vec3(1./2.2));x=mix(x,x*x*(3.-2.*x),.4);
  o=vec4(x+(g-.5)/255.,1.);
}`

/** Finition : bords adoucis le long du contour, halo des seules hautes lumières, grain et tramage. */
export const FINITION = /* glsl */`
uniform sampler2D uImage;uniform vec2 uTaille;uniform float uGrain;
float cl(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){
  vec2 p=1./uTaille,u=gl_FragCoord.xy*p;
  vec3 m=textureLod(uImage,u,0.).rgb;
  float a=cl(textureLod(uImage,u+p*vec2(-1,-1),0.).rgb),b=cl(textureLod(uImage,u+p*vec2(1,-1),0.).rgb),c=cl(textureLod(uImage,u+p*vec2(-1,1),0.).rgb),d=cl(textureLod(uImage,u+p,0.).rgb),e=cl(m);
  float bas=min(e,min(min(a,b),min(c,d))),haut=max(e,max(max(a,b),max(c,d)));
  if(haut-bas>max(.035,haut*.09)){
    vec2 t=vec2((c+d)-(a+b),(a+c)-(b+d));t=clamp(t/(min(abs(t.x),abs(t.y))+.03*(a+b+c+d)*.25+.008),-6.,6.)*p;
    vec3 x=.5*(textureLod(uImage,u-t/6.,0.).rgb+textureLod(uImage,u+t/6.,0.).rgb),y=.5*x+.25*(textureLod(uImage,u-t*.5,0.).rgb+textureLod(uImage,u+t*.5,0.).rgb);
    float l=cl(y);m=l<bas||l>haut?x:y;
  }
  float n=log2(uTaille.y/900.);vec3 h=vec3(0);
  for(int i=0;i<3;i++){float l=3.+float(i)+n;vec2 r=p*exp2(l)*.5;for(int j=0;j<4;j++){vec3 x=textureLod(uImage,u+r*vec2(j&1,j>>1)*2.-r,l).rgb;h+=max(x-.62,0.)*x;}}
  m+=h*.028;
  float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uGrain)*43758.5453)-.5;
  m+=g*(.016*(1.-m)+.004);
  o=vec4(m,1.);
}`
