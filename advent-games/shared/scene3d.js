// Petit moteur 3D des mini-jeux (WebGL 1, aucune bibliothèque). Créé pour la case 25, La bûche.
// Fournit : matrices, maillages générés (tour, boîte arrondie, tore, capsule, extrusion), matières
// procédurales (bûche, bois, tissu, acier, porcelaine, laine, peinture), une lumière principale avec
// ombres portées, des halos additifs et l'adaptation automatique de la définition.
(function(){
  'use strict';
  const D=window.Scene3D={};
  // ── Matrices 4x4, rangées par colonnes ──
  const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)
    o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;};
  const M=D.M={mul,
    id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
    T:(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),
    S:(x,y,z)=>new Float32Array([x,0,0,0,0,y??x,0,0,0,0,z??x,0,0,0,0,1]),
    X:a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);},
    Y:a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]);},
    Z:a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]);},
    de:(...l)=>l.reduce(mul),
    persp:(fov,asp,n,f)=>{const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);},
    ortho:(w,h,n,f)=>new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]),
    regarde:(e,c)=>{const n=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);},x3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
      dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
      const z=n([e[0]-c[0],e[1]-c[1],e[2]-c[2]]),x=n(x3([0,1,0],z)),y=x3(z,x);
      return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,e),-dt(y,e),-dt(z,e),1]);},
    point:(m,p)=>{const o=[0,1,2,3].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r]);return o;}};
  const lin=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);
  D.coul=h=>[1,3,5].map(i=>lin(parseInt(h.slice(i,i+2),16)/255));

  // ── Maillages : position, normale, uv (8 nombres par sommet) ──
  const mail=()=>({v:[],i:[]});
  const grille=(m,nu,nv,f)=>{const b=m.v.length/8;
    for(let a=0;a<=nu;a++)for(let c=0;c<=nv;c++)m.v.push(...f(a/nu,c/nv));
    for(let a=0;a<nu;a++)for(let c=0;c<nv;c++){const p=b+a*(nv+1)+c,q=p+nv+1;m.i.push(p,q,p+1,q,q+1,p+1);}return m;};
  const G=D.G={mail,grille,
    // solide de révolution autour de Y : profil [[r,y],...] ; un point répété garde une arête vive
    tour:(pr,seg)=>{const m=mail();seg=seg||40;
      const norm=pr.map((p,k)=>{let a=pr[Math.max(0,k-1)],b=pr[Math.min(pr.length-1,k+1)];
        if(a[0]===p[0]&&a[1]===p[1])a=p;if(b[0]===p[0]&&b[1]===p[1])b=p;
        let x=b[1]-a[1],y=a[0]-b[0];const l=Math.hypot(x,y)||1;return[x/l,y/l];});
      const base=m.v.length/8,n=pr.length;
      for(let k=0;k<n;k++)for(let s=0;s<=seg;s++){const a=s/seg*Math.PI*2,c=Math.sin(a),d=Math.cos(a);
        m.v.push(pr[k][0]*c,pr[k][1],pr[k][0]*d,norm[k][0]*c,norm[k][1],norm[k][0]*d,s/seg,k/(n-1));}
      for(let k=0;k<n-1;k++)for(let s=0;s<seg;s++){const p=base+k*(seg+1)+s,q=p+seg+1;m.i.push(p,p+1,q,p+1,q+1,q);}
      return m;},
    sphere:(nu,nv)=>grille(mail(),nu||28,nv||20,(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI,x=Math.sin(b)*Math.sin(a),y=Math.cos(b),z=Math.sin(b)*Math.cos(a);return[x,y,z,x,y,z,u,v];}),
    tore:(R,r,nu,nv)=>grille(mail(),nu||36,nv||14,(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI*2,c=Math.cos(b),s=Math.sin(b);
      return[(R+r*c)*Math.sin(a),r*s,(R+r*c)*Math.cos(a),c*Math.sin(a),s,c*Math.cos(a),u,v];}),
    capsule:(r,h)=>{const p=[];for(let k=0;k<=8;k++){const a=-Math.PI/2+k/8*Math.PI/2;p.push([r*Math.cos(a),r*Math.sin(a)]);}
      for(let k=0;k<=8;k++){const a=k/8*Math.PI/2;p.push([r*Math.cos(a),h+r*Math.sin(a)]);}return G.tour(p,16);},
    // boîte arrondie, uv rangés par face dans une planche de 6 (ordre +x -x +y -y +z -z)
    boite:(w,h,d,r,n)=>{const m=mail();n=n||8;const H=[w/2,h/2,d/2];
      [[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]].forEach(([ax,sg],f)=>{const u=(ax+1)%3,v=(ax+2)%3;
        const cran=t=>{t=t*2-1;return Math.sign(t)*(1-Math.pow(1-Math.abs(t),1.7));};
        grille(m,n,n,(a,b)=>{const p=[0,0,0];p[ax]=sg*H[ax];p[u]=cran(a)*H[u];p[v]=cran(b)*H[v];
          const c=p.map((x,k)=>Math.max(-(H[k]-r),Math.min(H[k]-r,x))),q=p.map((x,k)=>x-c[k]),l=Math.hypot(...q)||1,no=q.map(x=>x/l);
          return[c[0]+no[0]*r,c[1]+no[1]*r,c[2]+no[2]*r,...no,(f+(p[u]/H[u]+1)/2)/6,(p[v]/H[v]+1)/2];});});
      return m;},
    // la bûche : x de 0 à 1 (étiré par le shader), section unité dans yz, deux tranches aux bouts
    buche:()=>{const m=mail();
      grille(m,72,72,(u,v)=>{const a=v*Math.PI*2;return[u,Math.cos(a),Math.sin(a),0,Math.cos(a),Math.sin(a),a,1];});
      for(const b of[0,1])grille(m,14,72,(u,v)=>{const a=v*Math.PI*2;return[b,Math.cos(a)*u,Math.sin(a)*u,b?-1:1,0,0,a,u];});
      return m;},
    // fusionne des maillages placés : [[maillage, matrice], ...]
    fond:l=>{const o=mail();for(const[m,t]of l){const b=o.v.length/8;
      for(let k=0;k<m.v.length;k+=8){const p=M.point(t,[m.v[k],m.v[k+1],m.v[k+2]]);let n=[0,1,2].map(r=>t[r]*m.v[k+3]+t[4+r]*m.v[k+4]+t[8+r]*m.v[k+5]);
        const L=Math.hypot(...n)||1;o.v.push(p[0],p[1],p[2],n[0]/L,n[1]/L,n[2]/L,m.v[k+6],m.v[k+7]);}
      for(const i of m.i)o.i.push(b+i);}return o;}};

  // ── Shaders ──
  const BRUIT=`
float ha(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float br(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(ha(i),ha(i+vec3(1,0,0)),f.x),mix(ha(i+vec3(0,1,0)),ha(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(ha(i+vec3(0,0,1)),ha(i+vec3(1,0,1)),f.x),mix(ha(i+vec3(0,1,1)),ha(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const VS=`precision highp float;attribute vec3 p,n;attribute vec2 t;uniform mat4 uM,uVP,uLP;
varying vec3 vP,vN,vO;varying vec2 vT;varying vec4 vL;
#ifdef BUCHE
uniform vec4 uSeg;uniform float uRay;
float relief(float s,float a){return .035*sin(a*5.+s*.7)+.028*sin(a*8.-s*1.1+2.)+.02*sin(a*13.+s*.5+1.);}
#endif
void main(){vec3 q=p,m=n;vT=t;
#ifdef BUCHE
 float s=mix(uSeg.x,uSeg.y,p.x);float k=uRay*(1.+relief(s,t.x)*smoothstep(.75,1.,t.y));
 q=vec3(uSeg.z-s,p.y*k*.96,p.z*k);vO=vec3(s,p.y,p.z);
#else
 vO=p;
#endif
 vec3 e=vec3(dot(uM[0].xyz,uM[0].xyz),dot(uM[1].xyz,uM[1].xyz),dot(uM[2].xyz,uM[2].xyz));
 vec4 w=uM*vec4(q,1.);vP=w.xyz;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*(m/e);vL=uLP*w;gl_Position=uVP*w;}`;
  const FS=`precision highp float;varying vec3 vP,vN,vO;varying vec2 vT;varying vec4 vL;
uniform vec3 uOeil,uC,uC2,uSol,uB1,uB2;uniform vec4 uMat;uniform float uTemps,uExpo;uniform sampler2D uOmbre,uTex;uniform vec4 uMarq;
uniform vec3 uPeau[4];uniform float uAlpha;`+BRUIT+`
float unp(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
float ombre(vec3 N){vec3 q=vL.xyz/vL.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;
 float b=.0016+.0035*(1.-max(0.,dot(N,uSol))),s=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float d=unp(texture2D(uOmbre,q.xy+(vec2(i,j)+.35)*1.35/1024.));s+=step(q.z-b,d);}
 return s/9.;}
float ggx(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.14159*d*d+.00001);}
vec3 piece(vec3 d){ // reflet simplifié de la pièce : plafond sombre, fenêtre froide, bougies chaudes
 float h=d.y*.5+.5;vec3 c=mix(vec3(.10,.055,.035),vec3(.13,.12,.16),h);
 c+=vec3(1.5,.85,.4)*pow(max(0.,dot(d,normalize(vec3(-.7,.35,.5)))),24.);
 c+=vec3(.35,.5,.8)*pow(max(0.,dot(d,normalize(vec3(.75,.4,-.45)))),14.);
 c+=vec3(.5,.28,.12)*pow(max(0.,1.-abs(d.y)),5.)*.5;return c;}
void main(){
 vec3 N=normalize(vN),V=normalize(uOeil-vP);vec3 alb=uC;float ru=uMat.x,me=uMat.y,enr=uMat.z,emi=uMat.w;vec3 lum=vec3(0.);
#ifdef BUCHE
 float s=vO.x,a=vT.x,r=vT.y;
 if(r<.9995){
  // la tranche : génoise roulée, crème en spirale, filet de coulis, coque
  float tr=r*4.15-a/6.28318,f=fract(tr);
  float irr=(br(vec3(vO.yz*7.,s*3.))-.5)*.09;f=fract(tr+irr);
  float pore=br(vec3(vO.yz*34.,s*9.)),mie=br(vec3(vO.yz*13.,s*5.));
  vec3 gen=uPeau[0]*(.8+.32*mie);gen*=1.-.32*smoothstep(.66,.8,pore);
  float cr=smoothstep(.0,.05,f)*(1.-smoothstep(.27,.33,f));
  float co=smoothstep(.27,.32,f)*(1.-smoothstep(.36,.41,f));
  alb=mix(gen,uPeau[1]*(.94+.1*mie),cr);alb=mix(alb,uPeau[3],co);
  float bord=smoothstep(.885,.905,r+irr*.25);alb=mix(alb,uPeau[2]*1.05,bord);
  ru=mix(mix(.85,.38,cr),.32,bord);
  N=normalize(N+vec3(0.,(pore-.5)*.4*(1.-cr),(mie-.5)*.3*(1.-cr)));
  float cc=smoothstep(.03,.0,r)*1.;alb=mix(alb,uPeau[1],cc);
 }else{
  // l'écorce : sillons passés à la fourchette dans le glaçage
  vec3 c=vec3(s*.42,cos(a)*3.3,sin(a)*3.3);
  float g0=br(c*vec3(1.,1.6,1.6))*.62+br(c*vec3(2.3,4.6,4.6)+5.)*.38;
  float ea=.045,es=.09;vec3 ca=vec3(s*.42,cos(a+ea)*3.3,sin(a+ea)*3.3),cs=c+vec3(es*.42,0.,0.);
  float ga=br(ca*vec3(1.,1.6,1.6))*.62+br(ca*vec3(2.3,4.6,4.6)+5.)*.38,gs=br(cs*vec3(1.,1.6,1.6))*.62+br(cs*vec3(2.3,4.6,4.6)+5.)*.38;
  float fo=.5+.5*sin((a+g0*.35)*46.),fa=.5+.5*sin((a+ea*.25+g0*.35)*46.);
  vec3 ta=vec3(0.,-sin(a),cos(a));
  N=normalize(N-ta*((ga-g0)/ea*.16+(fa-fo)*.38)-vec3(-1.,0.,0.)*(gs-g0)/es*.16);
  alb=uPeau[2]*(.55+.62*g0)*(.72+.28*fo);
  // sucre glace, tombé d'en haut
  float gr=br(vec3(s*2.1,vO.yz*5.)),fin=br(vec3(s*17.,vO.yz*30.));
  float su=smoothstep(.7,1.04,vO.y+ (gr-.5)*.75)*smoothstep(.25,.6,fin+.25);
  alb=mix(alb,vec3(.86,.88,.93),su*.88);ru=mix(.36,.9,su);enr=.15;
  // repères : crans de glaçage, trait doré du dé, fil de lumière sous le couteau
  float q=s-uSeg0;float av=smoothstep(-.12,.2,vO.y*.72+vO.z*.7);
  float n0=floor(q+.5);float lar=.045;
  if(n0>=1.&&n0<=6.5){float pas=step(.5,uMarq.w)*step(mod(n0,uMarq.w),.5);
   float arc=smoothstep(.42,.52,vO.y*.62+vO.z*.79)*pas;
   float cr=(1.-smoothstep(lar,lar+.03,abs(q-n0)))*arc*uMarq.z;alb=mix(alb,uC,cr);lum+=uC*uC*.4*cr;ru=mix(ru,.5,cr);}
  if(uMarq.x>0.){float l=(1.-smoothstep(.055,.085,abs(q-uMarq.x)))*av;alb=mix(alb,vec3(1.,.6,.06),l);lum+=vec3(1.,.55,.08)*l*.75;}
  if(uMarq.y>0.){float d=abs(q-uMarq.y);float vu=smoothstep(-.35,.0,vO.y*.72+vO.z*.7);float l=(1.-smoothstep(.04,.07,d))*vu,h=exp(-d*6.)*vu;
   float ok=uMarq.x>0.?1.-smoothstep(.1,.2,abs(uMarq.x-uMarq.y)):0.;
   alb*=1.-.55*exp(-d*9.)*vu;alb*=1.-.95*l;lum=mix(lum,vec3(.0),l);lum+=mix(vec3(.05,.95,1.5),vec3(2.2,1.5,.35),ok)*(l*1.5+h*.16*(1.+2.*ok));}
 }
#endif
#ifdef BOIS
 {vec3 q=vO*uB2;float an=br(q*vec3(.35,2.,2.6)+3.)*5.+q.z*1.2;float ve=.5+.5*sin(an*6.28);float fi=br(q*vec3(2.,30.,30.));
 alb=mix(uC,uC2,ve*.55+fi*.35);N=normalize(N+vec3(0.,0.,(fi-.5)*.12));ru=.42+.25*fi;enr=.12;}
#endif
#ifdef TISSU
 {vec2 q=vP.xz;float ch=.5+.5*sin(q.x*46.),tr=.5+.5*sin(q.y*46.);
 float z=abs(q.y-uB2.x);float mo=0.;
 // galon brodé : losanges et points, comme un tricot nordique
 vec2 g=vec2(mod(q.x,1.6)-.8,z-uB2.y+.95);float lo=abs(g.x)+abs(g.y)*1.25;
 mo=max(mo,smoothstep(.05,.0,abs(lo-.52)-.05));mo=max(mo,smoothstep(.05,.0,lo-.17));
 mo=max(mo,smoothstep(.03,.0,abs(z-uB2.y+.22)-.05));mo=max(mo,smoothstep(.03,.0,abs(z-uB2.y+1.68)-.05));
 float dehors=smoothstep(uB2.y,uB2.y+.02,z);
 vec3 bo=uB1;float an=br(vec3(q.x*.3,q.y*2.4,1.))*5.;float ve=.5+.5*sin(an*6.28+q.y*4.);bo*=.62+.38*ve+.22*(br(vec3(q.x*2.,q.y*26.,2.))-.5);
 bo*=1.-.75*smoothstep(.04,.0,abs(mod(q.y+20.,3.1)-.04));
 alb=mix(mix(uC,uC2,mo)*(.72+.28*ch*tr+.1*ch),bo,dehors);ru=mix(.95,.4,dehors);
 float pl=br(vec3(q*.5,4.));alb*=.85+.3*pl;N=normalize(N+vec3((ch-.5)*.12,0.,(tr-.5)*.12)*(1.-dehors));
 alb*=1.-.45*smoothstep(uB2.y+.3,uB2.y,z)*dehors;}
#endif
#ifdef TRICOT
 {vec2 q=vT*uB2.xy;float l=abs(fract(q.x)-.5);float v=fract(q.y+l*1.1);float m=smoothstep(.0,.35,v)*smoothstep(1.,.65,v)*smoothstep(.02,.16,l)*smoothstep(.5,.36,l);
 float ba=step(.5,fract(vT.y*uB2.z));alb=mix(uC,uC2,ba)*(.5+.6*m);N=normalize(N+vec3(0.,(v-.5)*.5,0.));ru=.95;enr=.5;}
#endif
#ifdef TEXTURE
 {vec4 x=texture2D(uTex,vT);vec3 y=pow(x.rgb/max(x.a,.001),vec3(2.2));alb=mix(alb,y,x.a);}
#endif
#ifdef PORCELAINE
 {float r=length(vO.xz);float o=smoothstep(.03,.0,abs(r-uB2.x)-.035);alb=mix(alb,vec3(.95,.55,.12),o);me=o;ru=mix(.12,.25,o);
 float a=atan(vO.x,vO.z);float fe=smoothstep(.06,.02,abs(r-uB2.y-.05*sin(a*12.)))*step(.2,fract(a*5.73));alb=mix(alb,vec3(.03,.22,.12),fe*.85);}
#endif
 vec3 L=uSol,H=normalize(L+V);float nl=dot(N,L),nv=max(.04,dot(N,V));float so=ombre(normalize(vN));
 vec3 F0=mix(vec3(.04),alb,me),dif=alb*(1.-me);
 float vac=.965+.035*sin(uTemps*9.)*sin(uTemps*5.3+1.);
 vec3 kc=vec3(3.3,2.35,1.45)*vac;
 float wr=enr;vec3 col=dif*kc*max(0.,(nl+wr)/(1.+wr))*mix(so,1.,wr*.12);
 float sp=ggx(max(0.,dot(N,H)),max(.09,ru))*.25;col+=kc*(F0+(1.-F0)*pow(1.-max(0.,dot(H,V)),5.))*sp*max(0.,nl)*so;
 // lueur froide de la fenêtre, à contre-jour
 vec3 L2=normalize(vec3(.55,.45,-.75));float n2=max(0.,(dot(N,L2)+.15)/1.15);col+=dif*vec3(.32,.5,.95)*n2*.95;
 vec3 H2=normalize(L2+V);col+=vec3(.4,.6,1.)*ggx(max(0.,dot(N,H2)),max(.15,ru))*.1*n2;
 // ambiance et occlusion au ras de la table
 float ao=mix(.52,1.,smoothstep(0.,1.5,vP.y));col+=dif*mix(vec3(.17,.095,.06),vec3(.2,.18,.23),N.y*.5+.5)*1.25*ao;
 vec3 R=reflect(-V,N);float fr=pow(1.-nv,5.);col+=piece(R)*(F0+(1.-F0)*fr*(1.-ru))*mix(1.6,.25,ru)*(.55+.45*so);
 col+=dif*fr*vec3(.3,.34,.45)*enr;col+=lum+uC*emi;
 // brume de profondeur, exposition, courbe douce
 float di=length(uOeil-vP);col=mix(col,vec3(.028,.018,.026),smoothstep(38.,60.,di)*.85);
 col*=uExpo;col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
 gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.)*uAlpha;}`;
  const FSO=`precision highp float;varying vec4 vL;void main(){float z=clamp(gl_FragCoord.z,0.,.9999);vec4 e=fract(z*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}`;
  const VSH=`precision highp float;attribute vec2 p;uniform mat4 uVP;uniform vec4 uP;uniform vec2 uT;varying vec2 v;void main(){v=p;vec4 c=uVP*vec4(uP.xyz,1.);c.xy+=p*uT*uP.w;gl_Position=c;}`;
  const FSH=`precision highp float;varying vec2 v;uniform vec4 uC;uniform float uK;uniform float uTemps;
void main(){float r=length(v);if(uK<.5){float a=exp(-r*r*5.);gl_FragColor=vec4(uC.rgb*a*uC.a,0.);}
 else if(uK<1.5){float a=smoothstep(1.,.86,r)*(.55+.45*smoothstep(.5,.95,r));gl_FragColor=vec4(uC.rgb*a*uC.a,0.);}
 else{vec2 q=v;q.x+=sin(uTemps*7.+q.y*3.)*.07*(q.y+1.);float y=q.y*.5+.5;float w=.36*pow(max(0.,y),.45)*pow(max(0.,1.-y),.75)*1.9;
  float a=smoothstep(w,w*.35,abs(q.x));vec3 c=mix(vec3(1.,.42,.08),vec3(1.,.93,.66),smoothstep(w*.95,w*.2,abs(q.x)));c=mix(vec3(.2,.35,1.),c,smoothstep(.02,.2,y));gl_FragColor=vec4(c*a*1.1,0.);}}`;
  const VSF=`attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,.9999,1.);}`;
  const FSF=`precision mediump float;varying vec2 v;uniform sampler2D uTex;void main(){gl_FragColor=texture2D(uTex,vec2(v.x,1.-v.y));}`;

  D.creer=cv=>{
    const gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
    const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;};
    const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));
      ['p','n','t'].forEach((n,k)=>gl.bindAttribLocation(p,k,n));gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
      const u={};for(let k=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);k<n;k++){const a=gl.getActiveUniform(p,k),nom=a.name.replace('[0]','');u[nom]=gl.getUniformLocation(p,a.name);}
      return{p,u};};
    const P={};
    const mat=n=>{if(!P[n]){const d=n==='UNI'?'':`#define ${n}\n`;let f=FS;if(n==='BUCHE')f=f.replace('uniform float uAlpha;','uniform float uAlpha;uniform float uSeg0;');P[n]=prog(d+VS,d+f);}return P[n];};
    const pO=prog(VS,FSO),pOB=prog('#define BUCHE\n'+VS,FSO),pH=prog(VSH,FSH),pF=prog(VSF,FSF);
    const S={gl,cv};
    S.maille=m=>{const o={n:m.i.length,v:gl.createBuffer(),i:gl.createBuffer()};gl.bindBuffer(gl.ARRAY_BUFFER,o.v);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,o.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.i),gl.STATIC_DRAW);
      if(m.v.length/8>65535)throw new Error('maillage trop grand');return o;};
    S.texture=src=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      const p2=v=>(v&(v-1))===0;if(p2(src.width)&&p2(src.height)){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}
      else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t;};
    // carte d'ombre
    const TO=1024,ot=gl.createTexture(),fb=gl.createFramebuffer(),rb=gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D,ot);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,TO,TO,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ot,0);
    gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,TO,TO);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    const carre=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,carre);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    for(let k=0;k<3;k++)gl.enableVertexAttribArray(k);
    const lier=m=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.v);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,32,12);gl.vertexAttribPointer(2,2,gl.FLOAT,false,32,24);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);};
    const plat=()=>{gl.bindBuffer(gl.ARRAY_BUFFER,carre);for(let k=0;k<3;k++)gl.vertexAttribPointer(k,2,gl.FLOAT,false,8,0);};
    S.expo=1;
    // o : objets {m maillage, M matrice, mat, c, c2, r:[rugosité, métal, enrobage, émission], seg, peau, marq, tex, b1, b2, plat (sans ombre)}
    S.rendre=(cam,objs,halos,fondTex,temps)=>{
      const LP=mul(M.ortho(12.5,12.5,1,70),M.regarde([cam.sol[0]*34+cam.c[0],cam.sol[1]*34,cam.sol[2]*34+cam.c[2]],[cam.c[0],0,cam.c[2]]));
      gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,TO,TO);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      let cur=null;
      for(const o of objs){if(o.plat)continue;const p=o.seg?pOB:pO;if(p!==cur){gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,LP);cur=p;}
        gl.uniformMatrix4fv(p.u.uM,false,o.M);if(o.seg){gl.uniform4fv(p.u.uSeg,o.seg);gl.uniform1f(p.u.uRay,o.ray);}
        lier(o.m);gl.drawElements(gl.TRIANGLES,o.m.n,gl.UNSIGNED_SHORT,0);}
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.DEPTH_BUFFER_BIT);
      if(fondTex){gl.disable(gl.DEPTH_TEST);gl.useProgram(pF.p);plat();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,fondTex);gl.uniform1i(pF.u.uTex,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
      const hal=(l)=>{if(!l.length)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.useProgram(pH.p);plat();gl.uniformMatrix4fv(pH.u.uVP,false,cam.VP);gl.uniform1f(pH.u.uTemps,temps);
        for(const h of l){gl.uniform4f(pH.u.uP,h.p[0],h.p[1],h.p[2],1);gl.uniform2f(pH.u.uT,h.t*cam.fx,(h.ty||h.t)*cam.fy);gl.uniform4f(pH.u.uC,h.c[0],h.c[1],h.c[2],h.a);gl.uniform1f(pH.u.uK,h.k||0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
        gl.depthMask(true);gl.disable(gl.BLEND);};
      hal(halos.filter(h=>h.fond));gl.enable(gl.DEPTH_TEST);cur=null;
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,ot);gl.activeTexture(gl.TEXTURE0);
      const ordre=objs.slice().sort((a,b)=>(a.mat||'UNI')<(b.mat||'UNI')?-1:(a.mat||'UNI')>(b.mat||'UNI')?1:0);
      for(const o of ordre){const p=mat(o.mat||'UNI'),u=p.u;
        if(p!==cur){cur=p;gl.useProgram(p.p);gl.uniformMatrix4fv(u.uVP,false,cam.VP);gl.uniformMatrix4fv(u.uLP,false,LP);gl.uniform3fv(u.uOeil,cam.oeil);gl.uniform3fv(u.uSol,cam.sol);
          gl.uniform1i(u.uOmbre,1);if(u.uTex)gl.uniform1i(u.uTex,0);gl.uniform1f(u.uTemps,temps);gl.uniform1f(u.uExpo,S.expo);gl.uniform1f(u.uAlpha,1);}
        gl.uniformMatrix4fv(u.uM,false,o.M);gl.uniform3fv(u.uC,o.c||[1,1,1]);if(u.uC2)gl.uniform3fv(u.uC2,o.c2||[1,1,1]);
        gl.uniform4fv(u.uMat,o.r||[.5,0,0,0]);if(u.uB1)gl.uniform3fv(u.uB1,o.b1||[0,0,0]);if(u.uB2)gl.uniform3fv(u.uB2,o.b2||[1,1,1]);
        if(o.seg){gl.uniform4fv(u.uSeg,o.seg);gl.uniform1f(u.uRay,o.ray);gl.uniform1f(u.uSeg0,o.seg0||0);gl.uniform4fv(u.uMarq,o.marq||[0,0,0,0]);gl.uniform3fv(u.uPeau,o.peau);}
        if(o.tex&&u.uTex)gl.bindTexture(gl.TEXTURE_2D,o.tex);
        lier(o.m);gl.drawElements(gl.TRIANGLES,o.m.n,gl.UNSIGNED_SHORT,0);}
      hal(halos.filter(h=>!h.fond));
    };
    return S;
  };
})();
