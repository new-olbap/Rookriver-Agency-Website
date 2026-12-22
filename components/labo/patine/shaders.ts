/** Quatre programmes : le relief (une fois), la chimie (à chaque pas), les gouttes déposées, le rendu. */
export const SOMMET = `#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`

const TETE = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;
uniform vec2 uDim;uniform vec4 uPlaque;
float hs(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1130,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hs2(vec2 p){return vec2(hs(p),hs(p+vec2(71.7,13.1)));}
/* bruit et sa pente exacte */
vec3 bd(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);
  float a=hs(i),b=hs(i+vec2(1,0)),c=hs(i+vec2(0,1)),e=hs(i+vec2(1,1)),k=a-b-c+e;
  return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y,d*(vec2(b-a,c-a)+k*u.yx));}
float bruit(vec2 p){return bd(p).x;}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*bruit(p);p=mat2(1.63,1.18,-1.18,1.63)*p+7.1;a*=.5;}return s/.94;}
/* distance au bord de la tôle, positive dedans ; le bord est coupé à la main */
float bord(vec2 p){return min(p.y-uPlaque.x,uPlaque.y-p.y)+.0022*(bruit(vec2(p.x*7.,1.))-.5)+.0009*(bruit(vec2(p.x*41.,5.))-.5);}
`
/** h, pente en x, pente en y, goût pour l'eau */
export const RELIEF = TETE + `
out vec4 o;uniform vec2 uPas;uniform float uMarque,uPaquet;uniform sampler2D uSigle;
float sigle(vec2 p){vec2 q=(p-uPlaque.zw)/uMarque+.5;vec2 b=max(vec2(0),abs(q-.5)-.5);return texture(uSigle,vec2(q.x,1.-q.y)).r*uMarque-length(b)*uMarque;}
/* chaque coup de marteau laisse une cuvette ; entre deux cuvettes, une arête douce */
float coups(vec2 p){const float T=.066;vec2 c=floor(p/T);float s=0.;
  for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 k=c+vec2(i,j),r=hs2(k),d=p-(k+.12+.76*r)*T;s+=exp(-(1.62*dot(d,d)-.0011*hs(k+9.3))/.00011);}
  return -.00011*log(s+1e-30);}
float clou(vec2 p,float b){vec2 q=vec2(mod(p.x+.035,.21)-.105,b-.058);float r=length(q)/.0125;return r<1.?.0048*pow(1.-r*r,.75):0.;}
float hauteur(vec2 p){
  float b=bord(p);if(b<0.)return .0022*fbm(p*6.)+.0005*bruit(p*34.);
  float t=clamp(abs(b-.0165)/.0165,0.,1.),our=.0062*(1.-t*t),m=smoothstep(.034,.05,b);
  return coups(p)*mix(.35,1.,m)+.0075*fbm(mat2(.8,.6,-.6,.8)*p*1.9)+our+clou(p,b)+.00042*smoothstep(-.007,.007,sigle(p));}
void main(){
  vec2 p=uv*uDim,e=uPas*.8;float h=hauteur(p);
  if(uPaquet>.5){float v=clamp(h*20.+.3,0.,1.)*255.;o=vec4(floor(v)/255.,fract(v),0,1);return;}
  float gx=(hauteur(p+vec2(e.x,0))-hauteur(p-vec2(e.x,0)))/(2.*e.x),gy=(hauteur(p+vec2(0,e.y))-hauteur(p-vec2(0,e.y)))/(2.*e.y),b=bord(p),s=sigle(p);
  /* l'eau aime les creux et les pentes tournées vers le ciel ; ce qui dépasse sèche d'abord */
  float r=.5-150.*(coups(p)-.0002)-1.5*clamp(gy,-.25,.25)+.55*(fbm(p*2.6)-.5)-.9*smoothstep(-.001,.006,s)+.45*exp(-pow((s+.010)/.010,2.));
  vec2 sous=vec2(mod(p.x+.035,.21)-.105,b-.058);r+=.5*exp(-pow(length(sous)/.02,4.))+.35*smoothstep(.02,.0,abs(b-.036));
  o=vec4(h,gx,gy,clamp(r,0.,1.));}`

/** A : eau présente, eau reçue en tout, oxyde, vert. B : gravure, sens du brossage (cos, sin), sel. */
export const CHIMIE = TETE + `
layout(location=0)out vec4 oA;layout(location=1)out vec4 oB;
uniform sampler2D uA,uB,uR;uniform vec2 uTx;uniform float uDt,uDs,uPluie,uSel,uAn;uniform vec4 uG;uniform vec4 uS[8];
/* ce qui sort d'une case ne dépasse jamais ce qu'elle contient (0,4 + 0,3), même à dix images par seconde */
float flux(float e){return min(.4*e,uDs*26.*e*e*e);}
void main(){
  vec2 p=uv*uDim,dy=vec2(0,uTx.y),dx=vec2(uTx.x,0);
  vec4 a=texture(uA,uv),h=texture(uA,uv+dy),b1=texture(uA,uv-dy),g1=texture(uA,uv-dx),d1=texture(uA,uv+dx),b=texture(uB,uv);
  vec4 lap=(h+b1+g1+d1)*.25-a;float tole=step(0.,bord(p)),creux=clamp(-b.x/.003,0.,1.),ret=clamp(texture(uR,uv).a+.7*creux,0.,1.);
  /* film mince : plus il est épais, plus il descend vite (au cube), puis il sèche */
  float e=a.x+flux(h.x)-flux(a.x)+lap.x*min(.3,uDs*9.);e=max(e,0.);e*=exp(-uDs*(.2+.45*(1.-ret))-uDt*3.2);
  if(uDt>0.){
    float w=min(a.x,1.),n=fbm(p*13.),m=bruit(p*47.);
    if(tole>.5){
      a.y+=uDt*(.01+uPluie*.042*mix(.04,2.1,ret*ret*(3.-2.*ret))+.2*w*(.25+1.2*ret))*(1.+.5*uSel)+lap.y*uDt*.7;
      a.z+=uDt*(.2+.25*w+.15*uSel)*(1.-a.z)*(1.-.6*min(a.w,1.));
      /* le vert s'étend par contact et s'arrête quand la croûte est pleine */
      float eq=a.y*mix(.6,1.4,n),c=smoothstep(.1,.85,eq),plein=smoothstep(.1,1.3,eq)+.8*smoothstep(1.6,3.6,eq);
      a.w+=uDt*.75*c*a.z*(a.w+.07)*max(0.,plein-a.w)*(.75+.5*m)+lap.w*uDt*.28;
      /* piqûres : chaque site s'ouvre à son heure, plus tôt si l'air est salé */
      vec2 q=p/.034,k=floor(q);float s=hs(k+3.7),r=length(q-k-.25-.5*hs2(k+5.));
      float pique=step(s*62.,uAn*uSel*1.6)*smoothstep(.06+.13*hs(k),.0,r);
      b.w+=uDt*(.75*pique*(1.-b.w)-.035*b.w)+min(.42,uDt*(.5+2.6*w)*(.35+uPluie))*(texture(uB,uv+dy).w-b.w);
      a.w+=uDt*.3*b.w*max(0.,1.-a.w);
      b.yz*=exp(-uDt*.045);
    }else{a.w+=uDt*w*.5*min(1.,uAn/12.)*(1.-a.w)+uDt*(.10*(h.w-a.w)+.3*lap.w);a.z=0.;if(p.y>uPlaque.y-.02)a.w=0.;/* rien ne remonte au-dessus de la tôle */}
    float g=(hs(p*911.+uAn)-.5)*.0009;a.yzw=max(vec3(0),a.yzw+g*step(.004,a.yzw)*tole); /* arrondi tramé : les demi-flottants feraient des paliers */
  }
  for(int i=0;i<8;i++){if(float(i)>=uG.w)break;
    vec4 s=uS[i];vec2 v=s.zw-s.xy;float t=clamp(dot(p-s.xy,v)/max(dot(v,v),1e-9),0.,1.),d=length(p-s.xy-v*t);
    if(uG.x<.5){float k=exp(-d*d/(uG.y*uG.y))*(.55+.9*bruit(p*38.));e+=k*uG.z*.5;a.y+=k*.2*step(.5,uG.z)*tole;}
    else if(tole<.5)continue;
    else if(uG.x<1.5){vec2 u=normalize(v+1e-6);
      float fil=bruit(vec2(dot(p,vec2(-u.y,u.x))*520.,dot(p,u)*9.)),haut=1.-texture(uR,uv).a,k=uG.z*smoothstep(uG.y,uG.y*.35,d)*clamp(.35+.55*haut+.6*(fil-.35),0.,1.)*(1.-.85*creux);
      a.z*=1.-k;a.w*=1.-k*.9;a.y*=1.-k*.6;b.w*=1.-k;b.yz=mix(b.yz,vec2(u.x*u.x-u.y*u.y,2.*u.x*u.y),k);e*=1.-k;}
    else{float f=d/uG.y;if(f<1.){b.x=min(b.x,-.62*uG.y*(1.-f));float k=smoothstep(1.,.75,f);a.zw*=1.-k;a.y*=1.-.5*k;b.w*=1.-k;b.yz*=1.-k;}
      else b.x=b.x<0.?b.x:max(b.x,.06*uG.y*exp(-pow((f-1.25)*4.,2.)));}
  }
  oA=vec4(min(e,1.6),a.yzw);oB=b;}`

export const TRAITS = `#version 300 es
layout(location=0)in vec4 aS;layout(location=1)in vec3 aQ;uniform vec2 uDim;out vec2 x;flat out vec3 q;
void main(){vec2 v=aS.zw-aS.xy;float l=length(v);vec2 u=l>1e-6?v/l:vec2(0,-1),n=vec2(-u.y,u.x);float t=float(gl_VertexID&1)*2.-1.,c=float(gl_VertexID>>1)*2.-1.;
  vec2 p=(aS.xy+aS.zw)*.5+u*t*max(l*.5,aQ.x)+n*c*aQ.x*1.6;x=vec2(c*1.6,t);q=vec3(aQ.yz,step(l*.5,aQ.x));gl_Position=vec4(p/uDim*2.-1.,0,1);}`
export const DEPOT = `#version 300 es
precision highp float;in vec2 x;flat in vec3 q;out vec4 o;
/* une goutte presque arrêtée fait une tache ronde, sinon ses pas laisseraient des points de couture */
void main(){o=vec4(q.xy*exp(-x.x*x.x*1.6)*mix(1.,.75*(1.-x.y*x.y),q.z),0,0);}`

export const RENDU = TETE + `
out vec4 o;uniform sampler2D uA,uB,uR;uniform vec2 uTx,uEcran,uVue;uniform vec3 uLum,uFond,uCam;uniform float uAn;
/* l'atelier derrière l'appareil : sol chaud, ciel, grande fenêtre à croisée, porte entrouverte à droite. k : flou du métal. */
vec3 studio(vec2 w,float k){
  vec3 c=mix(vec3(.06,.04,.032),vec3(.31,.315,.32),smoothstep(-.42-k,.5+k,w.y+.12*w.x));
  c+=vec3(.42,.27,.17)*exp(-pow((w.y+.13)/(.09+k),2.))*.6;
  vec2 f=w-vec2(-.13,.17)-uLum.xy*.13;vec2 b=vec2(.25,.21)-abs(f);
  float v=smoothstep(-k,k,b.x)*smoothstep(-k,k,b.y);
  /* une seule croisée : au-delà, les petits carreaux dans chaque cuvette font une trame */
  v*=mix(1.,smoothstep(.004-k*.5,.014+k*.5,min(abs(f.x),abs(f.y))),.5/(1.+k*k*90.));
  c+=v*vec3(1.55,1.47,1.33)*(1.+.6*f.y/.21);
  c+=vec3(.7,.95,1.05)*smoothstep(.055+k,.0,abs(w.x-.6-.05*w.y))*smoothstep(.55+k,.2,abs(w.y));
  return c;}
float ggx(float nh,float r){float a=r*r,d=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*d*d);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){
  vec2 s=(uv-.5)*uEcran,p=(s/(1.-dot(uVue,s))-uCam.xy)/uCam.z+uCam.xy+uDim*.5,q=p/uDim;
  float b0=bord(p);vec3 V=normalize(vec3(-s*.42-uVue*.9,1.));
  /* parallaxe : on glisse vers ce qui dépasse */
  if(b0>0.){p-=V.xy*(texture(uR,q).r-.004)*1.6;q=p/uDim;}
  vec4 R=texture(uR,q),a=texture(uA,q),b=texture(uB,q);
  vec4 ax=texture(uA,q+vec2(uTx.x,0)),aX=texture(uA,q-vec2(uTx.x,0)),ay=texture(uA,q+vec2(0,uTx.y)),aY=texture(uA,q-vec2(0,uTx.y));
  vec2 t2=2.*uTx*uDim,gE=vec2(ax.x-aX.x,ay.x-aY.x)/t2,gV=vec2(ax.w-aX.w,ay.w-aY.w)/t2;
  vec2 gB=vec2(texture(uB,q+vec2(uTx.x,0)).x-texture(uB,q-vec2(uTx.x,0)).x,texture(uB,q+vec2(0,uTx.y)).x-texture(uB,q-vec2(0,uTx.y)).x)/t2;
  float aa=fwidth(b0)+1e-5,eau=smoothstep(.05,.34,a.x);
  vec3 L=vec3(uLum.xy-s,uLum.z);float r2=dot(L,L);L/=sqrt(r2);float att=.8/(.55+r2);
  vec3 col=vec3(0);

  if(b0>-aa){
    float n1=fbm(p*11.),n3=fbm(p*5.+3.);vec3 f1=bd(p*92.),f2=bd(p*233.+4.),f3=bd(p*37.+9.);
    float fin=f1.x*.5+f2.x*.28+f3.x*.34-.06;
    /* le bord des taches est dessiné ici, à la finesse de l'écran */
    float seuil=a.w+(fin-.5)*.95+(n1-.5)*.2;
    float G=smoothstep(.3,.56,seuil),cerne=smoothstep(.2,.33,seuil)*(1.-smoothstep(.36,.62,seuil));
    float ile=a.w+(n1-.5)*.75+(fin-.5)*.3,K=smoothstep(1.02,1.3,ile),bordK=smoothstep(.9,1.05,ile)*(1.-smoothstep(1.08,1.3,ile))*smoothstep(.35,.7,n3);
    float sel=smoothstep(.16,.5,b.w*(.55+.9*fin)+.06*(n1-.5));
    float O=clamp(a.z*(.82+.36*n3),0.,1.);
    /* pentes : marteau, gravure, croûte, poudre */
    vec2 g=R.yz+gB+gV*(.0009+.0022*K)*G+(f1.yz*92.*.00016+f2.yz*233.*.00006)*(G*(1.-eau)+.12*O);
    float pxl=fwidth(p.y),f430=clamp(1.6-2.4*430.*pxl,0.,1.),f330=clamp(1.6-2.4*330.*pxl,0.,1.); /* plus fin que l'écran : on efface, sinon moiré */
    /* rayures d'atelier très fines, puis brossage de la main */
    float bros=clamp(length(b.yz),0.,1.);float an=.5*atan(b.z,b.y);vec2 u=vec2(cos(an),sin(an)),nn=vec2(-u.y,u.x);
    vec3 fb=bd(vec2(dot(p,nn)*430.,dot(p,u)*7.));g+=nn*fb.y*.042*(.4+.6*f430)*bros*(1.-G);
    vec3 ray=bd(vec2(p.x*7.+p.y*3.,(p.y-.35*p.x)*330.));g+=vec2(-.33,.94)*ray.z*.0075*f330*(1.-O)*(1.-bros)*(1.-G);
    vec2 gs=mix(g,R.yz*.6-gE*.0024,eau*.8);
    float C=max(G*mix(.55,1.,smoothstep(.3,.95,a.w+(fin-.5)*.5)),max(sel*.8,.5*smoothstep(.04,.42,a.w+(fin-.5)*.3+(n1-.5)*.12)));vec3 N=normalize(vec3(-gs,1.)),Nd=normalize(vec3(-mix(g,R.yz,eau*.5)*mix(1.3,2.6,C),1.)),r=reflect(-V,N),H=normalize(L+V);
    vec2 w=r.xy/max(r.z,.25);float nv=max(dot(N,V),.05),nh=max(dot(N,H),0.),nl=max(dot(N,L),0.);
    /* métal : réflexion du cuivre, filtrée par l'oxyde ; aux premières années l'épaisseur interfère et irise */
    float k=mix(.17+.05*n1,.34,O)*mix(1.,.55,eau)+.06*bros;
    /* un peu plus saturé que le cuivre poli à plat : la lumière rebondit d'une cuvette à l'autre */
    vec3 F0=vec3(.94,.49,.335),F=F0+(1.-F0)*pow(1.-nv,5.);
    vec3 irise=.5+.5*cos(6.2832*(O*(1.+.5*(n3-.5))*vec3(1.05,1.28,1.6)*1.5));float ir=smoothstep(.03,.2,O)*(1.-smoothstep(.35,.75,O));
    vec3 filtre=exp(-O*(.55+.7*n3+.4*n1)*vec3(1.9,2.6,2.9))*mix(vec3(1),.45+.95*irise,ir*.55);
    vec3 spec=(studio(w,.015+k*k*1.7)*(1.-.25*bros)+vec3(1.,.95,.88)*ggx(nh,k+.1)*nl*att*.075)*(F*filtre+vec3(.052,.046,.042)*O);
    vec3 brun=mix(vec3(.38,.11,.04),mix(vec3(.19,.088,.04),vec3(.105,.05,.046),smoothstep(.35,.65,n1)),O)*(.2+.75*n3)*O;
    /* patine */
    float lave=fbm(p*vec2(64.,5.)),ton=a.w*.62+(fin-.5)*.75+(lave-.5)*.7+(n3-.5)*.5-.12;
    vec3 vert=mix(vec3(.062,.125,.088),vec3(.135,.30,.24),smoothstep(-.02,.6,ton));vert=mix(vert,vec3(.31,.55,.455),smoothstep(.5,1.25,ton));
    vert=mix(vert,vec3(.47,.66,.56),K*.55*(.3+fin));vert*=(.62+.75*fbm(p*27.))*(1.-.42*bordK);vert=mix(vert,vec3(.34,.66,.60),sel*(.35+.6*fin));
    vec3 alb=mix(brun*(1.-.55*cerne),vert,C);alb*=mix(1.,.62,eau);
    float amb=.62+.28*Nd.y+.1*Nd.x,occ=mix(1.,.62+.38*smoothstep(1.,.3,R.a),.8)*(1.-.45*clamp(-b.x/.004,0.,1.));
    float dl=max(dot(Nd,L),0.);dl=mix(dl,pow(dl,.85),C);
    vec3 dif=alb*(vec3(1.,.95,.87)*dl*att*1.4+mix(vec3(.62,.5,.42),vec3(.72,.86,.95),clamp(.5+Nd.y,0.,1.))*amb*.5);
    col=(dif+spec*(1.-C)*mix(1.,.9,cerne))*occ;
    col+=C*(1.-eau)*vec3(.9,1.,1.)*pow(1.-nv,3.)*.3;
    /* le film d'eau : presque rien de face, net, et des éclats */
    col+=eau*(studio(w,.018)*.05+vec3(1.,.97,.92)*min(ggx(nh,.16),24.)*nl*att*.035);
    /* tranche de la tôle */
    float tr=smoothstep(.004,.0,b0);col=mix(col,col*.55+F0*filtre*.12,tr*(1.-C));
    /* l'exposition garde la teinte : on comprime le canal le plus fort, puis on laisse blanchir les seuls éclats */
    float mx=max(col.r,max(col.g,col.b))+1e-4,ex=1.-exp(-mx*1.12);col=mix(col*ex/mx,vec3(ex),smoothstep(1.6,7.,mx)*.6);
  }
  /* le mur : un enduit teinté de la couleur du thème, taché par ce qui coule */
  vec3 mur=vec3(0);
  if(b0<aa){
    float t=-b0;vec2 g=R.yz*.9+(bd(p*150.).yz*.006);float en=fbm(p*vec2(9.,14.));
    float lu=1.+dot(-g,normalize(L.xy+vec2(0,.4)))*.85+.05*(en-.5)-.05*smoothstep(.0,.5,length(s-uLum.xy)-.5);
    float bas=step(p.y,uDim.y*.5),porte=.052+.02*uLum.y+.012*(bruit(vec2(p.x*9.,2.))-.5);
    float omb=mix(.35*smoothstep(.03,.0,t),.62*smoothstep(porte*1.5,porte*.35,t)+.25*smoothstep(.012,.0,t),bas);
    float v=clamp(a.w*(.25+1.5*fbm(p*vec2(70.,8.)))+.25*(bruit(p*vec2(210.,60.))-.5)*smoothstep(0.,.25,a.w),0.,1.);
    vec3 alb=mix(uFond,vec3(.29,.50,.40),smoothstep(.03,.8,v)*.85)*(1.-.2*smoothstep(.06,.2,v)*(1.-smoothstep(.2,.42,v)));
    alb=mix(alb,alb*vec3(.74,.70,.68),eau*.7);
    mur=alb*lu*(1.-omb*vec3(.9,.95,1.));
    vec3 N=normalize(vec3(-gE*.004,1.)),H=normalize(L+V);mur+=eau*min(ggx(max(dot(N,H),0.),.2),12.)*.02;
  }
  col=mix(mur,col,smoothstep(-aa,aa,b0));
  col=pow(max(col,0.),vec3(1./2.2));
  col+=(hs(gl_FragCoord.xy)+hs(gl_FragCoord.xy+91.7)-1.)*(1.4/255.);
  o=vec4(col,1);}`
