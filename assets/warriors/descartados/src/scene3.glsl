#version 300 es
precision highp float; precision highp int;
uniform sampler2D prev; uniform float frame; uniform vec2 res; uniform int W; uniform float rotY; uniform float rotZ; uniform float span; uniform vec2 off; uniform int mode; uniform vec3 rim;
out vec4 o;
#define PI 3.14159265
uint sd; float rnd(){sd=sd*747796405u+2891336453u;uint w=((sd>>((sd>>28)+4u))^sd)*277803737u;return float((w>>22)^w)/4294967296.;}
float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h){vec2 q=vec2(length(p.xz)-r,abs(p.y)-h);return length(max(q,0.))+min(max(q.x,q.y),0.);}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
void U(inout vec2 r,float d,float m){if(d<r.x)r=vec2(d,m);}
// 1 acero 2 hierro negro 3 bronce 4 cuero 5 madera 6 cristal 7 cuerda 8 asta 9 laca
float glyph(vec2 p,float id){ // trazo grabado
 float a=fract(sin(id*12.9)*4375.5),b=fract(sin(id*78.2)*4375.5);
 float d=abs(p.x+.25)+max(abs(p.y)-.42,0.);
 vec2 q=p-vec2(0.,.2-a*.3);float s=a>.5?1.:-1.;
 d=min(d,abs(q.y+s*q.x*.8)*.78+max(abs(q.x)-.26,0.));
 if(b>.35){q=p-vec2(0.,-.2+b*.15);d=min(d,abs(q.y-s*q.x*.8)*.78+max(abs(q.x)-.26,0.));}
 if(b>.7)d=min(d,abs(p.x-.25)+max(abs(p.y)-.42,0.));
 return d;}
float wrap(vec3 p,float r,float h,float k){float a=atan(p.z,p.x)/(2.*PI);float f=fract(p.y*k+a);
 return cyl(p,r+.03*f-.035*smoothstep(.9,1.,f),h)*.7;}
float blade(float d2,float z,float dep,float t0,float s1,float s2){return max(d2,abs(z)-min(dep*s1,t0+dep*s2))*.75;}
float axe(vec2 q,float z,float R,float r2){
 float e=length(q-vec2(.1,-.15))-R; e+=.012*ns(vec3(q*9.,1.))+.02*smoothstep(.72,.8,ns(vec3(q*5.,4.)));
 float d=max(e,-q.x);d=max(d,1.2-length(q-vec2(.5,1.72)));d=max(d,r2-length(q-vec2(.42,-.55-r2)));
 float dep=max(-e,0.);return max(d,abs(z)-min(dep*.42,.055+dep*.105))*.7;}

// 30 piel 31 ojo 32 pelo 33 tela A 34 tela B
vec3 HP=vec3(9.);
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 q=b-a;float h=clamp(dot(p-a,q)/dot(q,q),0.,1.);return length(p-a-q*h)-mix(ra,rb,h);}
float horn(vec3 p,vec3 a,vec3 b,vec3 c,float r0,float r1){float d=1e3;vec3 o=a;for(int i=1;i<=6;i++){float t=float(i)/6.;vec3 q=mix(mix(a,b,t),mix(b,c,t),t);d=min(d,cap(p,o,q,mix(r0,r1,t-1./6.),mix(r0,r1,t)));o=q;}return d;}
float ell(vec3 p,vec3 r){float k=length(p/r),k1=length(p/(r*r));return k<.001?-min(r.x,min(r.y,r.z)):k*(k-1.)/k1;}
float strand(vec3 p){return ns(p*vec3(9.,1.1,9.))*.09+ns(p*vec3(24.,2.,24.))*.03;}
struct F{float jw,jy,nl,nw,br,ey,op,mc,ch,ba;};
void head(inout vec2 r,vec3 p,float S,F f){HP=p;vec3 q=vec3(abs(p.x),p.yz);
 float d=ell(p-vec3(0,.28,-.08),vec3(.72,.78,.84));
 d=smin(d,ell(p-vec3(0,f.jy*.5-.05,.16),vec3(f.jw,-f.jy*.64,.56)),.28);
 d=smin(d,ell(p-vec3(0,f.jy+.12,.52),vec3(f.jw*.42,.14,.17)),.18);
 d=smin(d,ell(q-vec3(.45,-.13,.5),vec3(.17,.12,.2)*f.ch),.2);
 d=smin(d,cap(q,vec3(.08,.27,.79),vec3(.5,.29,.56),.075*f.br,.07*f.br),.13);
 d=smax(d,-ell(q-vec3(.3,.09,.88),vec3(.2,.13,.2)),.1);
 d=smax(d,-ell(q-vec3(.52,-.42,.62),vec3(.12,.2,.14)*(2.-f.ch)),.16);
 float n=cap(p,vec3(0,.2,.76),vec3(0,-.2-.12*max(f.nl-.1,0.)*3.,.82+f.nl),.065*f.nw,.105*f.nw);n=smin(n,length(q-vec3(.1*f.nw,-.24,.79+f.nl*.5))-.075*f.nw,.07);
 d=smin(d,n,.09);d=smax(d,-(length(q-vec3(.065*f.nw,-.335,.84+f.nl*.6))-.035*f.nw),.03);
 vec3 e=q-vec3(.3,.08,.6);float R=.165*f.ey;float ex=e.x/(R*1.0);float lens=max(abs(e.y-.015-.16*e.x*(f.ba))-f.op*(1.-ex*ex),-e.z);
 float ld=max(ell(e,vec3(1.13*R)),-lens*-1.<0.?lens*-1.:-lens);d=smin(d,ld,.035);
 float up=cap(q,vec3(0,-.475,.725),vec3(.21,-.505+f.mc,.62),.05,.02),lo=cap(q,vec3(0,-.575,.71),vec3(.17,-.545+f.mc,.62),.055,.02);
 d=smin(d,min(up,lo),.05);d=smax(d,-cap(q,vec3(0,-.52,.80),vec3(.25,-.52+f.mc*1.2,.66),.014,.012),.02);
 U(r,d*S*.8,30.);U(r,(length(e)-R)*S,31.);
 float eb=cap(q,vec3(.1,.27+.02*f.br-.09*f.ba,.80+.05*f.br),vec3(.52,.34,.55+.04*f.br),.045,.018);U(r,(eb+.03*ns(p*vec3(30.,12.,20.)))*S*.7,32.);}
float ear(vec3 p){vec3 q=vec3(abs(p.x),p.yz)-vec3(.75,.03,-.05);q.xz=rt(-.5)*q.xz;return smax(ell(q,vec3(.06,.2,.13)),-ell(q-vec3(.05,.02,.02),vec3(.04,.13,.07)),.03);}
float lear(vec3 p,vec3 b,vec3 c,float w){vec3 q=vec3(abs(p.x),p.yz);q.z=(q.z+.05-.25*(q.x-.7)*0.)*2.2;float o_=horn(q,vec3(.66,-.02,0),b,c,w,.015);float i=horn(q-vec3(.03,.0,.32*w*2.2),vec3(.74,.0,0),b,mix(b,c,.8),w*.62,.01);return smax(o_,-i,.03)*.5;}
float hand(vec3 p,vec3 W,vec3 d,vec3 n,float s,float cu,float sd_){d=normalize(d);vec3 t=normalize(cross(d,n));n=cross(t,d);vec3 q=p-W;q=vec3(dot(q,t)*sd_,dot(q,d),dot(q,n))/s;
 if(length(q-vec3(0,.3,0))>1.3)return (length(q-vec3(0,.3,0))-1.)*s;
 float r=box(q-vec3(0,.2,0),vec3(.2,.24,.085),.075);
 for(int i=0;i<4;i++){float x=-.165+.11*float(i);float l=.21-.03*abs(float(i)-1.3);vec3 a=vec3(x,.4,0),b=a+vec3(x*.18,cos(cu)*l,sin(cu)*l),c=b+vec3(x*.1,cos(cu*2.1)*l*.95,sin(cu*2.1)*l*.95);r=smin(r,min(cap(q,a,b,.064,.056),cap(q,b,c,.058,.042)),.03);}
 vec3 a=vec3(-.17,.1,.03),b=vec3(-.33,.28,.1+.12*cu),c=vec3(-.33+.17*cu,.46,.13+.18*cu);r=smin(r,min(cap(q,a,b,.08,.065),cap(q,b,c,.065,.045)),.04);return r*s*.9;}
float foot(vec3 p,vec3 A,float yaw,float s){vec3 q=p-A;q.xz=rt(yaw)*q.xz;q/=s;if(length(q)>1.8)return (length(q)-1.4)*s;
 float r=smin(ell(q-vec3(0,-.16,-.1),vec3(.17,.17,.24)),cap(q,vec3(0,-.02,.0),vec3(0,-.21,.5),.16,.1),.12);r=smin(r,ell(q-vec3(0,-.23,.5),vec3(.24,.1,.2)),.08);
 for(int i=0;i<5;i++){float x=-.19+.095*float(i);r=smin(r,ell(q-vec3(x,-.26,.7-.05*abs(float(i)-1.)),vec3(.055,.06,.11)),.03);}return smax(r,-.33-q.y,.03)*s;}
float arm(vec3 p,vec3 a,vec3 b,vec3 c,float r){float d=smin(cap(p,a,b,r*1.05,r*.78),cap(p,b,c,r*.86,r*.52),.1*r/.2);vec3 m=mix(a,b,.45);d=smin(d,length((p-m-vec3(0,0,r*.25)))-r*1.08,r*.6);d=smin(d,length(p-mix(b,c,.25))-r*.92,r*.6);return smin(d,length(p-b)-r*.8,r*.3);}
float leg(vec3 p,vec3 a,vec3 b,vec3 c,float r){float d=smin(cap(p,a,b,r*1.1,r*.72),cap(p,b,c,r*.7,r*.42),.12);d=smin(d,length(p-mix(b,c,.28)+vec3(0,0,r*.3))-r*.78,r*.6);return smin(d,length(p-b-vec3(0,0,r*.2))-r*.66,r*.25);}
// falda o tunica con pliegues y borde roto; u crece hacia abajo
float skirt(vec3 p,float yT,float yB,float r0,float r1,float r2,float zs,float sdv){float u=clamp((yT-p.y)/(yT-yB),0.,1.2);float a=atan(p.x,p.z/zs);float l=length(vec2(p.x,p.z/zs));
 float R=u<.4?mix(r0,r1,smoothstep(0.,.4,u)):mix(r1,r2,smoothstep(.4,1.1,u));float w=2.*ns(vec3(p.xz*1.1,p.y*.5+sdv));
 float f=.075*u*sin(a*8.+w*2.4)+.035*sin(a*15.+w*3.+p.y)+.03*sin(p.y*5.+w*5.+a*2.)*(1.-u);
 float hem=yB+.42*ns(vec3(sin(a)*3.,cos(a)*3.,sdv))+.2*abs(fract(a*2.2+sdv)-.5)-.15;return max(l-R-f,max(p.y-yT,hem-p.y))*.55;}
float ring(vec3 p,vec3 c,vec3 ax,float R,float h){vec3 q=p-c;ax=normalize(ax);float y=dot(q,ax);float x=length(q-ax*y)-R;return length(max(abs(vec2(x,y))-vec2(.035,h),0.))-.02;}
float link1(vec3 q){return length(vec2(length(vec2(q.x,max(abs(q.y)-.06,0.)))-.06,q.z))-.022;}
float chain(vec3 p,vec3 T,float n,float s){vec3 q=(p-T)/s;q.x-=.03*sin(q.y*3.);float d=1e3;float k=floor(-q.y/.17);for(int o_=0;o_<2;o_++){float i=clamp(k+float(o_),0.,n);vec3 v=q+vec3(0,i*.17,0);if(mod(i,2.)>.5)v=v.zyx;d=min(d,link1(v));}return d*s*.8;}
float torso(vec3 p,vec3 sh,vec3 hp,float sw,float k){float d=cap(vec3(abs(p.x),p.yz),vec3(0,sh.y+.08,sh.z),vec3(sw,sh.yz),.3*k,.27*k);vec3 c=mix(sh,hp,.28);
 d=smin(d,ell(p-c,vec3(sw*.93,.8*k,.5*k)),.25*k);d=smin(d,ell(p-mix(sh,hp,.68),vec3(sw*.72,.72*k,.4*k)),.3*k);return smin(d,ell(p-hp,vec3(sw*.78,.45*k,.44*k)),.25*k);}

vec2 human(vec3 p){vec2 r=vec2(1e3,0);
 vec3 H=vec3(.08,2.62,.42);vec3 h=p-H;h.xy=rt(-.09)*h.xy;h.yz=rt(-.16)*h.yz;h/=.56;
 if(length(h)<2.3){head(r,h,.56,F(.5,-.9,.13,.95,1.,.95,.05,-.05,1.25,-.5));U(r,ear(h)*.56,30.);
  float st=strand(h*vec3(1.3,1.,1.3));float hr=ell(h-vec3(0,.36,-.16),vec3(.82,.84,.88))+st;hr=smax(hr,-(ell(h-vec3(0,-.16,.86),vec3(.66,.74,.72))),.08);
  float lk=horn(vec3(abs(h.x),h.yz),vec3(.62,.6,.3),vec3(.95,.1,.25),vec3(.72,-.65,.25),.2,.03)+st*1.3;U(r,smin(hr,lk,.12)*.56*.55,32.);
  float bd=ell(h-vec3(0,-.85,.42),vec3(.47,.42,.34))+st*1.5;bd=smin(bd,cap(vec3(abs(h.x),h.yz),vec3(.04,-.42,.77),vec3(.3,-.62,.62),.055,.04)+st*.6,.05);bd=smin(bd,cap(vec3(abs(h.x),h.yz),vec3(.62,-.1,.2),vec3(.36,-.75,.42),.1,.16)+st,.1);bd=smax(bd,-ell(h-vec3(0,-.55,.8),vec3(.17,.06,.2)),.03);U(r,bd*.56*.55,32.);
 }else U(r,(length(h)-1.9)*.56,30.);
 U(r,cap(p,vec3(.03,1.5,.1),vec3(.07,2.35,.32),.24,.2),30.);
 // tunica
 float t=torso(p,vec3(0,1.62,.08),vec3(-.05,-.35,0),.68,.92)-.05;float w=ns(p*vec3(3.,1.6,3.))*.09+.03*sin(p.y*9.+p.x*5.+4.*ns(p*2.));
 float tu=smin(t+w-.04,skirt(p-vec3(-.05,0,.0),.5,-1.75,.5,.62,.86,.72,1.),.14);
 vec3 Sl=vec3(-.72,1.6,.05),El=vec3(-1.02,.35,.05),Wl=vec3(-.98,-.72,.42);vec3 Sr=vec3(.74,1.56,.05),Er=vec3(1.1,.45,.3),Wr=vec3(.42,.92,.86);
 float sv=max(cap(p,Sl,El,.3,.31),-(p.y-.55-.2*ns(p*4.)));sv=min(sv,max(cap(p,Sr,Er,.3,.31),-(p.y-.62-.2*ns(p*4.))));tu=smin(tu,sv+w,.12);U(r,tu*.6,33.);
 U(r,(ring(p,vec3(-.05,-.12,0),vec3(.08,1,0),.0,.04)*0.+1e2),7.);{vec3 b=p-vec3(-.05,-.1,0);float l=length(vec2(b.x,b.z*1.32))-.66;U(r,(length(vec2(l,b.y+.06*b.x))-.065+.018*sin(atan(b.x,b.z)*40.+b.y*40.))*.6,7.);U(r,horn(p,vec3(.2,-.12,.58),vec3(.32,-.5,.75),vec3(.26,-1.05,.66),.055,.03),7.);}
 // capa con capucha caida
 vec3 c=p-vec3(0,1.72,.05);float cp=ell(c-vec3(0,-.22,-.08),vec3(1.12,.82,.72));cp=max(cp,-(ell(c-vec3(0,-.3,0),vec3(1.05,.8,.66))));cp=max(cp,-.52+.35*ns(vec3(c.xz*3.,1.))-c.y-.0);cp=max(cp,-(length(c.xz-vec2(0,.95))-.42+c.y*.12));
 float co=length(vec2(length(c.xz*vec2(1.,1.1)-vec2(0,.04))-.47,(c.y-.28-.16*c.z*-1.)*.8))-.17;cp=smin(cp,co,.15);cp+=.05*sin(atan(c.x,c.z)*9.+4.*ns(c*2.))+.03*ns(c*6.);U(r,cp*.5,34.);
 U(r,arm(p,Sl,El,Wl,.185),30.);U(r,arm(p,Sr,Er,Wr,.185),30.);
 U(r,hand(p,Wl,vec3(.08,-1,.2),vec3(.9,0,.35),.8,.45,-1.),30.);U(r,hand(p,Wr,vec3(-.85,.42,.1),vec3(0,.1,-1),.8,1.15,1.),30.);
 U(r,(cap(p,mix(Wl,El,.08),mix(Wl,El,.55),.135,.18)+.018*sin(p.y*34.+p.x*12.))*.7,35.);
 vec3 Kl=vec3(-.46,-2.25,.22),Al=vec3(-.5,-3.86,-.05),Kr=vec3(.42,-2.2,.38),Ar=vec3(.58,-3.86,.12);
 float lg=min(leg(p,vec3(-.32,-.5,0),Kl,Al,.3),leg(p,vec3(.3,-.5,0),Kr,Ar,.3));U(r,lg,30.);
 float tr=min(cap(p,vec3(-.32,-.6,0),Kl,.38,.3),cap(p,Kl,Al,.3,.25));tr=min(tr,min(cap(p,vec3(.3,-.6,0),Kr,.38,.3),cap(p,Kr,Ar,.3,.25)));tr=max(tr+ns(p*vec3(4,2.5,4))*.1-.03,-(p.y+3.15-.5*ns(p*vec3(5.,1.,5.))));U(r,tr*.6,36.);
 float ft=min(foot(p,Al,.22,.82),foot(p,Ar,-.3,.82));U(r,ft,30.);
 vec3 fa=p.x<0.?Al:Ar;U(r,(max(ft-.035,p.y+3.72-.0)+.012*sin(p.y*40.+p.z*22.))*.7,35.);
 return r;}

vec2 dwarf(vec3 p){vec2 r=vec2(1e3,0);
 vec3 H=vec3(0,1.62,.42);vec3 h=p-H;h.xz=rt(.12)*h.xz;h.yz=rt(-.08)*h.yz;h/=.74;
 if(length(h)<2.6){head(r,h,.74,F(.66,-.8,.13,1.6,1.6,.92,.045,-.03,1.2,.75));U(r,ear(h*.9+vec3(0,.03,0))*.74,30.);
  float st=strand(h);vec3 q=vec3(abs(h.x),h.yz);
  float hr=ell(h-vec3(0,.2,-.2),vec3(.86,.72,.82))+st*1.3;hr=max(hr,h.y-.62-.1*ns(h*5.));hr=smax(hr,-ell(h-vec3(0,.1,.75),vec3(.76,.9,.86)),.06);U(r,hr*.74*.55,32.);
 }else U(r,(length(h)-2.1)*.74,30.);
 // barba
 vec3 b=p-vec3(.0,.35,.92);float st=strand(p*vec3(1.1,.9,1.1));float sw=.1*sin(p.y*2.4);
 float ta=clamp((1.2-p.y)/2.7,0.,1.);float bw=mix(.74,.16,pow(ta,1.25));float bz=mix(.82,1.12,smoothstep(0.,.4,ta));float x=p.x-sw*ta;
 float bd=length(vec2(x/bw,(p.z-bz+.12)/(.46-.16*ta)))-1.;bd*=min(bw,.3);bd=max(bd,max(p.y-1.12+.55*abs(p.x)*0.-.22*smoothstep(.2,.55,abs(p.x)),-1.45+.35*ns(vec3(p.x*6.,1.,p.z*6.))-p.y));bd+=st*1.9+.05*sin(x*13.+2.*sin(p.y*2.));{vec3 z=vec3(abs(p.x),p.yz);bd=smin(bd,cap(z,vec3(.6,1.75,.42),vec3(.42,.95,.8),.13,.26)+st*1.6,.16);}U(r,bd*.5,32.);
 vec3 mq=vec3(abs(p.x),p.yz);U(r,(horn(mq,vec3(.04,1.32,1.06),vec3(.42,1.28,1.02),vec3(.62,.72,.86),.135,.03)+st*1.1)*.55,32.);
 float ann=max(abs(length(vec2(x,p.z-.86))-.2)-.03,abs(p.y+.72)-.09);U(r,ann*.8,2.);
 // torso ancho
 float t=torso(p,vec3(0,.62,0),vec3(0,-1.25,0),.98,1.12);t=smin(t,ell(p-vec3(0,-.62,.22),vec3(.86,.72,.66)),.3);vec3 q=vec3(abs(p.x),p.yz);t=smin(t,ell(q-vec3(.42,.35,.42),vec3(.42,.32,.2)),.15);t=smin(t,cap(q,vec3(.25,1.05,.05),vec3(.95,.72,0),.3,.32),.2);U(r,t,30.);
 U(r,ring(p,vec3(0,1.08,.2),vec3(0,1,-.3),.68,.11),2.);
 vec3 Sl=vec3(-1.2,.62,0),El=vec3(-1.6,-.42,.05),Wl=vec3(-1.42,-1.35,.5),Sr=vec3(1.2,.62,0),Er=vec3(1.62,-.4,-.02),Wr=vec3(1.5,-1.4,.35);
 U(r,smin(arm(p,Sl,El,Wl,.36),t,.12),30.);U(r,smin(arm(p,Sr,Er,Wr,.36),t,.12),30.);
 U(r,hand(p,Wl,vec3(.1,-1,.25),vec3(.95,0,.3),1.22,1.45,-1.),30.);U(r,hand(p,Wr,vec3(-.05,-1,.2),vec3(-.95,0,.3),1.22,1.45,1.),30.);
 U(r,ring(p,mix(Wl,El,.1),El-Wl,.25,.13),2.);U(r,ring(p,mix(Wr,Er,.1),Er-Wr,.25,.13),2.);U(r,chain(p,Wl+vec3(-.18,-.02,.22),4.,1.25),2.);
 vec3 Kl=vec3(-.62,-2.35,.22),Al=vec3(-.68,-3.45,0),Kr=vec3(.62,-2.35,.22),Ar=vec3(.72,-3.45,.05);
 U(r,min(leg(p,vec3(-.45,-1.4,0),Kl,Al,.44),leg(p,vec3(.45,-1.4,0),Kr,Ar,.44)),30.);
 float tr=min(cap(p,vec3(-.45,-1.45,0),Kl,.58,.47),cap(p,Kl,Al,.47,.4));tr=min(tr,min(cap(p,vec3(.45,-1.45,0),Kr,.58,.47),cap(p,Kr,Ar,.47,.4)));tr=smin(tr,ell(p-vec3(0,-1.35,.03),vec3(.92,.5,.62)),.2);tr=max(tr+ns(p*vec3(3,2.,3))*.14-.05+.02*sin(p.y*11.+5.*ns(p*2.)),max(p.y+1.12+.1*p.z,-(p.y+3.05-.4*ns(p*vec3(5.,1.,5.)))));U(r,tr*.6,33.);
 {vec3 c=p-vec3(0,-1.2,.03);c.y+=.12*c.z;float l=length(c.xz*vec2(1.,1.3))-.92;U(r,(max(abs(l)-.05,abs(c.y)-.14)-.02)*.7,4.);U(r,max(box(c-vec3(0,0,.74),vec3(.2,.19,.05),.03),-box(c-vec3(0,0,.74),vec3(.12,.1,.2),.02)),2.);}
 U(r,min(foot(p,Al,.25,1.12),foot(p,Ar,-.3,1.12)),30.);
 U(r,ring(p,Ar+vec3(0,.08,0),vec3(0,1,0),.27,.1),2.);
 vec3 B=vec3(1.62,-3.42,.75);U(r,length(p-B)-.46+.02*fbm(p*5.),2.);U(r,(length(vec2(length((p-B).xz)-.0,0.))*0.+link1((p-B-vec3(0,.5,0))/1.5)*1.5),2.);
 for(int i=0;i<6;i++){float k=float(i)/5.;vec3 c=mix(Ar+vec3(.3,.03,.1),B+vec3(-.02,.62,0),k);c.y-=.35*sin(k*PI);vec3 v=p-c;v.xy=rt(1.5-1.6*k)*v.xy;if(i%2==1)v=v.zyx;U(r,link1(v/1.5)*1.5*.8,2.);}
 return r;}

vec2 orc(vec3 p){vec2 r=vec2(1e3,0);
 vec3 H=vec3(-.05,2.42,.98);vec3 h=p-H;h.xz=rt(-.15)*h.xz;h.yz=rt(-.05)*h.yz;h/=.68;
 if(length(h)<2.4){head(r,h,.68,F(.8,-1.02,.02,1.5,1.9,.8,.04,-.09,1.3,1.));
  vec3 q=vec3(abs(h.x),h.yz);float jw=ell(h-vec3(0,-.72,.42),vec3(.66,.32,.44));if(jw*.68<r.x+.1){r.x=smin(r.x,jw*.68*.8,.1);}
  float tk=horn(q,vec3(.27,-.62,.76),vec3(.36,-.5,.98),vec3(.33,-.12,.93),.085,.015);if(p.x>H.x)tk=max(tk,h.y+.33+.05*ns(h*20.));U(r,tk*.68,21.);
  U(r,lear(h,vec3(1.0,.05,0),vec3(1.32,.42,-.3),.24)*.68,30.);U(r,(length(vec2(length((h-vec3(-1.12,.02,.02)).xy)-.12,h.z-.02))-.025)*.68,3.);
  float st=strand(h);float tkn=smin(ell(h-vec3(0,1.02,-.2),vec3(.2,.16,.2)),horn(h,vec3(0,1.1,-.2),vec3(.1,1.75,-.4),vec3(.75,.95,-.6),.2,.09),.08)+st*.6-.02;U(r,tkn*.68*.55,32.);U(r,ring(h,vec3(0,1.16,-.22),vec3(0,1,0),.15,.05)*.68,4.);
 }else U(r,(length(h)-2.)*.68,30.);
 float t=torso(p,vec3(0,1.75,.12),vec3(0,-.5,-.05),1.25,1.35);vec3 q=vec3(abs(p.x),p.yz);
 t=smin(t,cap(q,vec3(.2,2.25,.4),vec3(1.2,1.85,.05),.42,.42),.25);t=smin(t,ell(q-vec3(.52,1.35,.62),vec3(.56,.4,.24)),.14);
 for(int i=0;i<3;i++)t=smin(t,ell(q-vec3(.2,.52-.36*float(i),.52-.04*float(i)),vec3(.2,.17,.1)),.07);
 for(int i=0;i<4;i++)t=smin(t,cap(q,vec3(.52,.85-.21*float(i),.6),vec3(1.0,1.02-.22*float(i),.2),.05,.05),.09);
 t=smin(t,cap(p,vec3(0,2.,.35),vec3(-.05,2.4,.7),.46,.42),.2);U(r,t,30.);
 vec3 Sl=vec3(-1.62,1.75,.1),El=vec3(-2.12,.3,.15),Wl=vec3(-1.75,-.95,.75),Sr=vec3(1.62,1.75,.1),Er=vec3(2.05,.3,.0),Wr=vec3(1.95,-1.1,.45);
 U(r,smin(arm(p,Sl,El,Wl,.47),t,.15),30.);U(r,smin(arm(p,Sr,Er,Wr,.47),t,.15),30.);
 U(r,hand(p,Wl,vec3(.15,-1,.25),vec3(.95,0,.35),1.42,1.4,-1.),30.);U(r,hand(p,Wr,vec3(-.03,-1,.12),vec3(-.95,0,.35),1.42,.6,1.),30.);
 U(r,ring(p,mix(Wl,El,.12),El-Wl,.33,.17),2.);U(r,ring(p,mix(Wr,Er,.12),Er-Wr,.33,.17),2.);U(r,chain(p,Wl+vec3(-.3,.05,.3),7.,1.6),2.);U(r,chain(p,Wr+vec3(.28,.0,.28),3.,1.6),2.);
 vec3 Kl=vec3(-.78,-2.35,.42),Al=vec3(-.88,-3.9,-.05),Kr=vec3(.75,-2.3,.35),Ar=vec3(.95,-3.9,0);
 U(r,min(leg(p,vec3(-.52,-.7,-.05),Kl,Al,.5),leg(p,vec3(.52,-.7,-.05),Kr,Ar,.5)),30.);
 U(r,skirt(p,-.42,-2.25,.86,1.0,1.18,.78,3.),33.);
 {vec3 c=p-vec3(0,-.5,-.02);float l=length(c.xz*vec2(1.,1.25))-1.0;U(r,(length(max(abs(vec2(l,c.y+.05*sin(c.x*3.)))-vec2(.04,.13),0.))-.04+.05*ns(p*vec3(12.,5.,12.)))*.6,34.);}
 float pl=max(box(p-vec3(.05,-1.25,.93+.09*sin(p.x*5.+p.y)),vec3(.36,.85,.03),.03),-(p.y+1.95-.35*ns(vec3(p.x*7.,1.,3.))));U(r,pl*.6,34.);
 U(r,min(foot(p,Al,.25,1.25),foot(p,Ar,-.35,1.25)),30.);
 U(r,(cap(p,mix(Kl,Al,.35),mix(Kl,Al,.92),.32,.27)+.02*sin(p.y*26.+p.x*9.))*.7,35.);
 return r;}

vec2 goblin(vec3 p){vec2 r=vec2(1e3,0);
 vec3 H=vec3(.12,1.35,.85);vec3 h=p-H;h.xy=rt(.16)*h.xy;h.xz=rt(.18)*h.xz;h/=.82;
 if(length(h)<3.1){head(r,h,.82,F(.5,-.86,.42,1.25,1.15,1.35,.095,.11,1.2,.7));
  vec3 q=vec3(abs(h.x),h.yz);U(r,lear(h,vec3(1.35,.1,0),vec3(2.15,.62,-.5),.3)*.82,30.);
  float te=cap(q,vec3(0,-.53,.73),vec3(.24,-.42,.6),.05,.03)+.03*smoothstep(.03,.0,abs(fract(h.x*9.)-.5)/9.);U(r,te*.82*.7,21.);
  U(r,horn(q,vec3(.17,-.5,.72),vec3(.18,-.56,.79),vec3(.17,-.68,.76),.035,.006)*.82,21.);
  float st=strand(h);float hr=1e3;for(int i=0;i<5;i++){float a=float(i)-2.;hr=min(hr,horn(h,vec3(a*.1,.98,-.1),vec3(a*.22,1.35,-.25),vec3(a*.4+.1,1.3-.1*abs(a),-.65),.06,.008));}U(r,(hr+st*.3)*.82*.7,32.);
  U(r,(length(vec2(length((h-vec3(1.42,.02,-.02)).xy)-.1,h.z+.02))-.022)*.82,3.);U(r,length(h-vec3(.2,-.1,.98))*.82-.045,30.);
 }else U(r,(length(h)-2.7)*.82,30.);
 float t=torso(p,vec3(0,.25,.05),vec3(-.05,-1.5,-.2),.5,.72);t=smin(t,cap(p,vec3(0,.2,.1),vec3(.1,.95,.6),.19,.17),.15);U(r,t,30.);
 float tu=smin(t-.07+.08*ns(p*vec3(3.5,2.,3.5)),skirt(p-vec3(-.05,0,-.12),-.55,-2.25,.4,.52,.74,.85,7.),.12);tu=max(tu,p.y-.42+.35*p.x+.1*ns(p*6.));U(r,tu*.6,33.);
 {vec3 b=p-vec3(-.05,-1.12,-.1);float l=length(b.xz*vec2(1.,1.12))-.55;U(r,(length(vec2(l,b.y+.12*b.x))-.055+.015*sin(atan(b.x,b.z)*36.+b.y*40.))*.6,7.);vec3 u=p-vec3(.52,-1.42,.22);U(r,(ell(u,vec3(.24,.3,.2))+.05*ns(u*6.))*.7,4.);}
 for(int i=0;i<5;i++){float a=(float(i)-2.)*.42;vec3 c=vec3(.03+sin(a)*.42,.02-.22*cos(a),.05+cos(a)*.44);U(r,cap(p,c,c+vec3(sin(a)*.03,-.2,.05),.045,.008),21.);}
 {vec3 b=p-vec3(.03,.13,.05);b.y+=.5*b.z*.5;U(r,length(vec2(length(b.xz)-.43,b.y+.05))-.022,4.);}
 vec3 Sl=vec3(-.58,.2,.05),El=vec3(-1.15,-.72,.2),Wl=vec3(-.52,-.42,1.02),Sr=vec3(.58,.2,.05),Er=vec3(1.18,-.62,.1),Wr=vec3(.42,-.3,1.05);
 U(r,arm(p,Sl,El,Wl,.135),30.);U(r,arm(p,Sr,Er,Wr,.135),30.);
 U(r,hand(p,Wl,vec3(.75,.55,.25),vec3(.3,-.4,-.8),1.,.75,-1.),30.);U(r,hand(p,Wr,vec3(-.55,.75,.2),vec3(-.4,-.2,-.8),1.,.8,1.),30.);
 vec3 Kl=vec3(-.95,-2.1,.55),Al=vec3(-.62,-3.45,-.05),Kr=vec3(.85,-2.2,.62),Ar=vec3(.75,-3.45,.2);
 U(r,min(leg(p,vec3(-.3,-1.6,-.15),Kl,Al,.21),leg(p,vec3(.25,-1.6,-.15),Kr,Ar,.21)),30.);
 U(r,min(foot(p,Al,.4,1.12),foot(p,Ar,-.35,1.12)),30.);U(r,ring(p,Al+vec3(0,.12,.02),vec3(0,1,.1),.17,.08),2.);U(r,chain(p,Al+vec3(-.2,.08,.12),2.,1.2),2.);
 U(r,(cap(p,mix(Wr,Er,.1),mix(Wr,Er,.6),.105,.13)+.015*sin(p.x*40.+p.y*20.))*.7,35.);
 return r;}

vec2 elf(vec3 p){vec2 r=vec2(1e3,0);
 vec3 H=vec3(0,3.12,.12);vec3 h=p-H;h.xz=rt(-.16)*h.xz;h.yz=rt(.05)*h.yz;h/=.52;
 if(length(h)<2.6){head(r,h,.52,F(.54,-.88,.07,.72,.55,1.08,.072,.01,1.08,.3));
  U(r,lear(h,vec3(1.02,.18,0),vec3(1.42,.78,-.45),.2)*.52,30.);
 }else U(r,(length(h)-2.2)*.52,30.);
 vec3 g=(p-H)/.52;float st=strand(p*vec3(1.7,.8,1.7));
 float hr=ell(g-vec3(0,.36,-.16),vec3(.8,.82,.9))*.52;float fall=max(length(vec2(p.x/.6,(p.z+.14)/.32))-1.,max(p.y-3.3,1.25+.3*ns(vec3(p.x*7.,1.,p.z*5.))-p.y))*.26;hr=smin(hr,fall,.12);
 hr=smax(hr,-ell(g-vec3(.04,-.2,.9),vec3(.6,.92,.85))*.52,.04);vec3 qq=vec3(abs(p.x),p.yz);float lk=min(horn(qq,vec3(.1,3.72,.3),vec3(.5,3.45,.3),vec3(.46,2.2,.36),.13,.12),cap(qq,vec3(.46,2.25,.36),vec3(.36,1.25,.5),.13,.03));hr=smin(hr,lk,.06);U(r,(hr+st*.55-.02)*.55,32.);
 U(r,cap(p,vec3(0,2.1,0),vec3(0,2.85,.06),.17,.15),30.);
 float t=torso(p,vec3(0,2.05,0),vec3(0,.05,-.06),.6,.76);U(r,smin(t,cap(vec3(abs(p.x),p.yz),vec3(0,2.38,0),vec3(.6,2.12,0),.12,.13),.15),30.);
 float w=ns(p*vec3(4.,1.4,4.))*.07+.02*sin(p.x*16.+3.*ns(p*2.));
 float tu=smin(t-.15+w,skirt(p,.6,-2.55,.42,.6,.88,.78,5.),.16);
 vec3 Sl=vec3(-.64,2.02,0),El=vec3(-.95,.75,-.02),Wl=vec3(-1.12,-.38,.36),Sr=vec3(.64,2.02,0),Er=vec3(.98,.76,-.05),Wr=vec3(1.08,-.42,.28);
 float sv=max(cap(p,Sl,El,.24,.3),-(p.y-.92-.16*ns(p*5.)));sv=min(sv,max(cap(p,Sr,Er,.24,.3),-(p.y-.92-.16*ns(p*5.))));tu=smin(tu,sv+w,.1);tu=max(tu,-(ell(p-vec3(0,2.42,.22),vec3(.34,.36,.4))));U(r,tu*.6,33.);
 {vec3 b=p-vec3(0,.62,0);float l=length(b.xz*vec2(1.,1.36))-.55;U(r,(length(vec2(l,b.y-.1*b.x))-.05+.014*sin(atan(b.x,b.z)*44.+b.y*44.))*.6,7.);U(r,horn(p,vec3(-.14,.6,.44),vec3(-.2,.2,.6),vec3(-.16,-.5,.56),.04,.025),7.);U(r,horn(p,vec3(-.1,.6,.44),vec3(-.04,.25,.62),vec3(-.06,-.2,.56),.04,.025),7.);}
 U(r,arm(p,Sl,El,Wl,.15),30.);U(r,arm(p,Sr,Er,Wr,.15),30.);
 U(r,hand(p,Wl,vec3(-.05,-1,.22),vec3(.95,0,.35),.76,.35,-1.),30.);U(r,hand(p,Wr,vec3(.02,-1,.2),vec3(-.95,0,.35),.76,.35,1.),30.);
 U(r,ring(p,mix(Wl,El,.1),El-Wl,.15,.12),2.);U(r,ring(p,mix(Wr,Er,.1),Er-Wr,.15,.12),2.);U(r,chain(p,Wl+vec3(-.14,.02,.14),6.,1.1),2.);U(r,chain(p,Wr+vec3(.14,.0,.14),3.,1.1),2.);
 vec3 Kl=vec3(-.28,-2.1,.08),Al=vec3(-.32,-3.92,-.08),Kr=vec3(.3,-2.1,.2),Ar=vec3(.42,-3.92,.08);
 U(r,min(leg(p,vec3(-.2,-.2,-.08),Kl,Al,.21),leg(p,vec3(.2,-.2,-.08),Kr,Ar,.21)),30.);U(r,min(foot(p,Al,.15,.76),foot(p,Ar,-.3,.76)),30.);
 return r;}
vec2 map(vec3 p){return FN(p);}
vec3 nrm(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float hgt(vec3 p,float m){
 if(m>29.5){int i=int(m+.5);
  if(i==30)return .010*fbm(p*7.)+.0035*ns(p*34.);if(i==31)return 0.;
  if(i==32)return .02*ns(p*vec3(34.,2.5,34.))+.01*ns(p*vec3(70.,4.,70.));
  return .03*fbm(p*5.)+.0016*(sin(p.x*110.+p.z*60.)+sin(p.y*120.))*.6+.01*ns(p*20.);}
 if(m>9.5){int i=int(m+.5);
  if(i==10)return .035*fbm(p*4.)+.012*fbm(p*vec3(16.,5.,16.))+.008*smoothstep(.6,.75,ns(p*18.));
  if(i==11)return .02*fbm(p*6.)+.008*fbm(p*20.);
  if(i==14)return .02*fbm(p*4.)+.012*fbm(p*13.);
  if(i==15||i==22){vec2 q=vec2(atan(p.z,p.x)*(i==15?5.:3.),p.y*9.);float v=abs(sin(q.x+q.y))*abs(sin(q.x-q.y));return i==15?.022*sqrt(v):.02*fbm(p*9.);}
  if(i==17)return .006*fbm(p*2.)+.0008*ns(p*vec3(60.,4.,20.));
  if(i==18)return .010*fbm(p*7.)+.003*ns(p*36.);
  if(i==19||i==23)return .03*fbm(p*vec3(10.,1.1,10.))+.01*ns(p*vec3(34.,2.5,34.));
  if(i==20)return .012*fbm(p*13.);if(i==21)return .008*fbm(p*vec3(6.));return 0.;}
 if(m<1.5)return .010*fbm(p*vec3(2.,1.3,2.))+.0006*ns(p*vec3(6.,70.,6.))+.0022*smoothstep(.62,.8,fbm(p*9.));
 if(m<2.5)return .022*fbm(p*3.)+.007*fbm(p*12.)+.004*smoothstep(.55,.7,ns(p*22.));
 if(m<3.5)return .014*fbm(p*7.)+.003*ns(p*40.);
 if(m<4.5)return .02*fbm(p*11.)+.005*ns(p*55.);
 if(m<5.5)return .035*fbm(p*vec3(11.,1.1,11.))+.016*ns(p*vec3(38.,2.5,38.));
 if(m<6.5)return .012*fbm(p*4.);
 if(m<7.5)return .004*ns(p*50.);
 if(m<8.5)return .012*fbm(p*vec3(14.,1.2,14.));
 return .004*fbm(p*6.);}
vec3 env(vec3 d){
 if(rim.x>=0.){vec3 c=vec3(.012,.012,.02);
  c+=smoothstep(.78,.95,dot(d,normalize(vec3(-.55,.62,.55))))*vec3(7.,6.2,5.2);
  c+=smoothstep(.72,.93,dot(d,normalize(vec3(.95,-.1,-.05))))*(rim*.75+.06)*6.;
  c+=smoothstep(.8,.95,dot(d,normalize(vec3(-.9,-.45,.0))))*rim*3.;
  c+=smoothstep(.5,1.,dot(d,normalize(vec3(.3,-.3,.95))))*mix(vec3(.3),rim,.3)*.6;return c;}
 vec3 c=mix(vec3(.022,.022,.028),vec3(.12,.13,.16),smoothstep(-.6,1.,d.y));
 float k=smoothstep(.72,.93,dot(d,normalize(vec3(-.62,.52,.6))));c+=k*vec3(6.6,6.1,5.4);
 float r=smoothstep(.8,.95,dot(d,normalize(vec3(.93,.15,.12))));c+=r*vec3(3.2,3.9,5.);
 float f=smoothstep(.55,1.,dot(d,normalize(vec3(.35,-.25,.95))));c+=f*vec3(.42,.42,.46);
 float t=smoothstep(.8,.97,dot(d,normalize(vec3(.1,.95,.4))));c+=t*vec3(2.);
 return c;}
void main(){
 ivec2 ip=ivec2(gl_FragCoord.xy);sd=uint(ip.x)*1973u+uint(ip.y)*9277u+uint(frame)*26699u+1u;rnd();rnd();
 vec2 uv=(gl_FragCoord.xy+(mode==0?vec2(rnd(),rnd())-.5:vec2(0))-.5*res)/res.y*span-off;
 {float a=cos(rotZ),b=sin(rotZ);uv=vec2(a*uv.x+b*uv.y,-b*uv.x+a*uv.y);}
 float c=cos(rotY),s=sin(rotY);mat3 M=mat3(c,0,s,0,1,0,-s,0,c);{float a=cos(TILT),b=sin(TILT);M=M*mat3(1,0,0,0,a,-b,0,b,a);}
 vec3 ro=M*vec3(uv,5.),rd=M*vec3(0,0,-1);
 vec3 L=vec3(0),T=vec3(1);float alpha=0.;
 for(int b=0;b<3;b++){
  float t=0.,m=0.;bool hit=false;
  for(int i=0;i<190;i++){vec3 p=ro+rd*t;vec2 h=map(p);if(h.x<.0009){hit=true;m=h.y;break;}t+=h.x;if(t>13.||(b>0&&dot(p.xz,p.xz)>12.))break;}
  if(!hit){if(b>0){vec3 q=transpose(M)*rd;float a=cos(rotZ),b=sin(rotZ);q.xy=vec2(a*q.x-b*q.y,b*q.x+a*q.y);L+=T*env(q);};break;}
  if(b==0)alpha=1.;
  vec3 p=ro+rd*t;vec3 n=nrm(p);vec3 gn=n;
  float thin=smoothstep(.55,.95,clamp(-map(p-n*.07).x/.05,0.,1.));float edge=1.-thin;
  float occ=clamp(map(p+n*.13).x/.09,0.,1.);
  float h0=hgt(p,m),e=.004;vec3 g=vec3(hgt(p+vec3(e,0,0),m),hgt(p+vec3(0,e,0),m),hgt(p+vec3(0,0,e),m))-h0;g/=e;
  n=normalize(n-(g-dot(g,n)*n)*.8);
  if(dot(n,rd)>0.)n=normalize(n-1.05*dot(n,rd)*rd);
  float N1=fbm(p*2.3+3.),N2=fbm(p*8.+9.);
  vec3 al=vec3(.5),em=vec3(0);float ro_=.4;bool met=true;
  float grime=(1.-occ)*.85;
  if(m<1.5){al=vec3(.60,.59,.575);ro_=.2+.22*N1+.12*N2;float st=smoothstep(.52,.72,N1*.6+N2*.5);al*=mix(1.,.55,st*.8);ro_+=.15*st;
    al=mix(al,vec3(.16,.12,.09),grime*.8);ro_+=grime*.3;
    if(W==0&&abs(p.x)<.085&&p.y>-2.1&&p.y<1.55){float cy=p.y/.21;float gl=glyph(vec2(p.x/.13,fract(cy)-.5)*vec2(1.,1.1),floor(cy));float q=smoothstep(.1,.05,gl);al=mix(al,vec3(.78,.52,.2),q);ro_=mix(ro_,.3,q);}
  }else if(m<2.5){al=vec3(.085,.08,.08)*(.6+.9*N2);ro_=.36+.25*N1;float w=smoothstep(.35,.9,edge+N2*.35-.1);al=mix(al,vec3(.34,.32,.30),w*.6);ro_=mix(ro_,.27,w);
    float ru=smoothstep(.56,.7,N1*.55+N2*.55)*(1.-w);if(ru>rnd()*1.3){met=false;al=mix(vec3(.13,.05,.022),vec3(.26,.10,.04),N2);ro_=.9;}
    al=mix(al,vec3(.05,.04,.035),grime*.7);
    if(W==1){vec2 q=p.xy-vec2(-.25,2.75);float ee=1.75-length(q-vec2(.1,-.15));if(q.x>.3){
      float ht=exp(-max(ee,0.)*3.6)*(.55+.9*N2);float cr=1.-abs(2.*fbm(p*vec3(3.2,3.2,1.)+2.)-1.);cr=smoothstep(.955,.995,cr)*smoothstep(1.35,.35,ee);
      float he=clamp(ht*1.05+cr*.75,0.,1.3);em=vec3(1.,.17,.02)*pow(he,2.2)*3.2+vec3(1.,.6,.2)*pow(max(he-.62,0.),2.)*9.;al*=1.-.4*min(he,1.);}}
    if(W==2&&p.y>2.2){vec3 q=p-vec3(0,3.05,0);vec3 wv=q+.22*vec3(fbm(q*2.5),fbm(q*2.5+5.),fbm(q*2.5+9.));
      float l1=abs(fbm(wv*1.9+1.7)-.47),l2=abs(fbm(wv*4.3+4.)-.47);float li=smoothstep(.013,.0,l1)+.5*smoothstep(.014,0.,l2)*smoothstep(.1,.0,l1);
      em=vec3(.28,.6,1.)*li*2.6+vec3(.1,.25,.6)*smoothstep(.06,0.,l1)*.35;}
  }else if(m<3.5){al=mix(vec3(.62,.42,.19),vec3(.80,.60,.32),edge);al*=.65+.5*N2;ro_=.27+.25*N1;al=mix(al,vec3(.07,.05,.03),clamp(grime+smoothstep(.55,.7,N2)*.35,0.,1.));
  }else if(m<4.5){met=false;al=mix(vec3(.055,.028,.018),vec3(.15,.075,.042),N2);if(W==2||W==0)al*=vec3(.7,.75,.85);al=mix(al,vec3(.22,.13,.08),edge*.5);al*=1.-grime*.6;ro_=.5;
  }else if(m<5.5){met=false;float gr=fbm(p*vec3(13.,1.,13.));al=mix(vec3(.05,.026,.014),vec3(.24,.135,.07),smoothstep(.3,.7,gr));if(W==1||W==5)al*=.62;al=mix(al,vec3(.3,.18,.1),edge*.3);al*=1.-grime*.6;ro_=.48;
    if(W==5&&p.y<1.5&&p.y>-.05&&p.z>0.){float cy=p.y/.34;float bx=p.x-.1*sin(p.y*1.1+.5);float gl=glyph(vec2(bx/.17,fract(cy)-.5)*vec2(1.,1.15),floor(cy)+7.);float q=smoothstep(.11,.05,gl);al*=1.-.8*q;em=vec3(.1,.75,.6)*q*1.5;}
  }else if(m<6.5){met=false;ro_=.07;if(GEM.x>=0.){al=GEM;em=GEM*.1;}else if(W==0)al=vec3(.30,.008,.012);else{float v=fbm(p*vec3(3.5,2.,3.5)+1.);al=mix(vec3(.006,.05,.055),vec3(.03,.2,.18),v);em=vec3(.06,.75,.62)*pow(v,3.)*3.2*(.4+smoothstep(1.,-.6,abs(p.y-3.)));}
  }else if(m<7.5){met=false;al=vec3(.36,.29,.2)*(.6+.6*N2);ro_=.7;
  }else if(m<8.5){met=false;float v=fbm(p*vec3(16.,1.2,16.));al=mix(vec3(.035,.025,.02),vec3(.42,.31,.19),smoothstep(.38,.72,v+smoothstep(3.3,4.1,abs(p.y))*.25));ro_=.28;
  }else if(m>29.5){int i=int(m+.5);met=false;map(p);vec3 H=HP;vec3 hq=vec3(abs(H.x),H.yz);bool fc=length(H)<1.6;
   if(i==30){al=SKIN;float bl=fbm(p*3.+2.);al*=.78+.45*bl;al=mix(al,SKIN2,smoothstep(.45,.75,N2)*.5);
     float dirt=smoothstep(.40,.66,fbm(p*2.6+11.)*.7+N2*.35);al=mix(al,vec3(.07,.05,.038),dirt*.62);
     if(fc){float ns_=exp(-dot(H-vec3(0,-.2,.95),H-vec3(0,-.2,.95))*9.),ck=exp(-dot(hq-vec3(.45,-.15,.6),hq-vec3(.45,-.15,.6))*12.);al=mix(al,SKIN2*1.1,clamp(ns_+ck,0.,1.)*.55);
       float es=exp(-dot((hq-vec3(.3,.06,.72))*vec3(3.6,5.5,3.),(hq-vec3(.3,.06,.72))*vec3(3.6,5.5,3.)));al*=1.-.3*es;
       float lp=smoothstep(.10,.05,length(vec2(max(hq.x-.12,0.),(H.y+.525)))) *step(.5,H.z);al=mix(al,LIP,lp*.75);}
     al*=1.-grime*.65;ro_=.46-.1*N1;}
   else if(i==31){vec2 e_=vec2(H.x-sign(H.x)*.3-GAZE,H.y-.085);float R=length(e_)/EYS;float ir=smoothstep(.088,.078,R);vec3 ic=IRIS*(.45+1.1*smoothstep(.03,.085,R))*(.7+.6*ns(vec3(atan(e_.y,e_.x)*7.,R*20.,1.)));al=mix(vec3(.56,.49,.42),ic,ir);al*=1.-smoothstep(.04,.034,R);al*=mix(1.,.35,smoothstep(.02,.1,H.y-.07));ro_=.05;}
   else if(i==32){float v=ns(p*vec3(22.,1.6,22.));al=mix(HAIR*.35,HAIR*1.25,v*.7+N2*.3);al*=1.-grime*.5;ro_=.42;}
   else{al=i==33?CLA:i==34?CLB:i==36?CLA*.62+vec3(.012,.014,.02):vec3(.34,.29,.21);al*=.55+.85*N1;float w=smoothstep(.5,.68,fbm(p*1.7+5.));al=mix(al,al*.38,w);al=mix(al,al*1.5+.02,edge*.35);al=mix(al,vec3(.05,.035,.025),smoothstep(-2.,-4.2,p.y+N2)*.6);al*=1.-grime*.75;ro_=.95;}
  }else if(m>9.5){int i=int(m+.5);met=false;
   if(i==10){al=mix(vec3(.62,.52,.36),vec3(.28,.19,.10),smoothstep(.35,.7,N2*.6+N1*.45));al=mix(al,vec3(.72,.65,.5),edge*.4);al*=1.-grime*1.05;ro_=.5;}
   else if(i==11){float v=smoothstep(.4,.62,N1*.6+N2*.5+grime*.3-edge*.15);met=v<rnd();al=met?vec3(.55,.36,.17):mix(vec3(.05,.22,.2),vec3(.16,.42,.35),N2);ro_=met?.3:.7;al*=1.-grime*.6;}
   else if(i==13){ro_=.3;al=vec3(.5);vec3 c=C1;float f=max(dot(n,-rd),0.);em=c*(.25+2.6*pow(f,2.2)+1.6*(fbm(p*5.)-.45));}
   else if(i==14){met=true;al=vec3(.055,.045,.05)*(.6+.9*N2);ro_=.32+.25*N1;al=mix(al,vec3(.5,.47,.46),smoothstep(.6,1.,edge+N2*.3-.1)*.5);
     float cr=1.-abs(2.*fbm(p*vec3(2.4,2.,1.)+4.)-1.);cr=smoothstep(.925,.99,cr);float c2=smoothstep(.55,.0,occ);float he=clamp(cr*.8+c2*1.1,0.,1.3);em=vec3(1.,.13,.015)*he*he*2.6+vec3(1.,.55,.15)*pow(max(he-.65,0.),2.)*9.;}
   else if(i==15){vec2 q=vec2(atan(p.z,p.x)*5.,p.y*9.);float v=abs(sin(q.x+q.y))*abs(sin(q.x-q.y));al=mix(vec3(.012,.03,.018),vec3(.07,.2,.07),v);al=mix(al,vec3(.42,.36,.1),smoothstep(.55,.7,ns(p*vec3(2.,2.6,2.)))*v);ro_=.28;}
   else if(i==16){vec2 e_=p.xy-vec2(.02,3.);e_=mat2(cos(rotY),0,0,1)*vec2(p.x*cos(rotY)-p.z*sin(rotY)*1.,p.y-3.);float R=length(e_);float an=atan(e_.y,e_.x);float ir=smoothstep(.36,.33,R);vec3 ic=mix(vec3(1.,.62,.05),vec3(.55,.08,.01),smoothstep(.08,.34,R)+.5*(ns(vec3(an*9.,R*4.,1.))-.5));
     al=mix(mix(vec3(.6,.5,.36),vec3(.45,.05,.03),smoothstep(.5,.62,fbm(p*6.))*.7),ic,ir);float sl=smoothstep(.012,-.012,abs(e_.x)-.075*sqrt(max(1.-pow(e_.y/.31,2.),0.)))*step(abs(e_.y),.31);al*=1.-sl;em=ic*ir*(1.-sl)*.9;ro_=.06;}
   else if(i==17){met=true;al=mix(vec3(.17,.21,.30),vec3(.36,.39,.45),N1);al=mix(al,vec3(.82,.83,.84),smoothstep(.3,.85,edge+N2*.2-.05));ro_=.2+.15*N2;al=mix(al,vec3(.05,.05,.07),grime*.6);}
   else if(i==18){met=true;al=mix(vec3(.66,.42,.14),vec3(.95,.72,.36),edge);al*=.7+.45*N2;ro_=.24+.2*N1;al=mix(al,vec3(.08,.05,.025),clamp(grime+smoothstep(.58,.72,N2)*.25,0.,1.));}
   else if(i==19){al=mix(vec3(.014,.011,.014),vec3(.085,.055,.045),smoothstep(.3,.7,fbm(p*vec3(12.,1.,12.))));al*=1.-grime*.5;ro_=.36;}
   else if(i==20){al=mix(vec3(.018,.014,.018),vec3(.075,.045,.05),N2)*(1.-grime*.6);ro_=.45;}
   else if(i==21){al=mix(vec3(.78,.7,.52),vec3(.4,.24,.1),smoothstep(.45,.7,N1*.5+N2*.5+grime*.4));ro_=.22;}
   else if(i==22){al=mix(vec3(.16,.03,.06),vec3(.4,.12,.12),N2);al=mix(al,vec3(.6,.35,.28),edge*.4);ro_=.18;}
   else{al=mix(vec3(.5,.42,.3),vec3(.24,.17,.1),smoothstep(.35,.7,fbm(p*vec3(12.,1.,12.))));al*=1.-grime*.7;ro_=.42;}
  }else{met=false;al=mix(vec3(.11,.008,.01),vec3(.24,.02,.016),N1);float w=smoothstep(.6,.72,N2+edge*.12);al=mix(al,vec3(.1,.055,.03),w);ro_=.2+.4*w;
    float gy=abs(p.y);float vn=abs(p.z+.07*sin(gy*7.))-.008;float q=smoothstep(.012,.0,vn)*step(1.65,gy)*step(gy,3.35)*(1.-w*.7);if(q>rnd()){met=true;al=vec3(.75,.5,.2);ro_=.3;}}
  if(mode==1){o=vec4((transpose(M)*gn).xy,t,1.);return;}
  if(mode==2){o=vec4(al,m+min(.9,dot(em,vec3(.25))));return;}
  L+=T*em;
  ro_=clamp(ro_,.05,1.);float a2=ro_*ro_;a2*=a2;float r1=rnd(),r2=rnd();
  vec3 up=abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0);vec3 tx=normalize(cross(up,n)),ty=cross(n,tx);
  float ct=sqrt((1.-r1)/(1.+(a2-1.)*r1)),st_=sqrt(max(0.,1.-ct*ct));vec3 H=normalize((tx*cos(2.*PI*r2)+ty*sin(2.*PI*r2))*st_+n*ct);
  float vh=max(dot(-rd,H),0.);float fr=pow(1.-vh,5.);vec3 nd;
  if(met){nd=reflect(rd,H);T*=al+(1.-al)*fr;if(dot(nd,n)<0.)nd=normalize(nd-2.*dot(nd,n)*n);}
  else{float F=.045+.955*fr*(1.-ro_*.6);if(rnd()<F){nd=reflect(rd,H);if(dot(nd,n)<0.)nd=normalize(nd-2.*dot(nd,n)*n);}else{float q=sqrt(r1);nd=normalize((tx*cos(2.*PI*r2)+ty*sin(2.*PI*r2))*q+n*sqrt(1.-r1));T*=al;}}
  ro=p+n*.006;rd=nd;
 }
 if(mode>0){o=vec4(0);return;}
 L=min(L,vec3(9.));
 o=texelFetch(prev,ip,0)+vec4(L*alpha,alpha);
}
