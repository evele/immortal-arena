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

// 10 hueso 11 bronce verde 12 roca 13 luz 14 hierro con lava 15 escamas 16 ojo 17 acero pavonado 18 oro 19 madera negra
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 q=b-a;float h=clamp(dot(p-a,q)/dot(q,q),0.,1.);return length(p-a-q*h)-mix(ra,rb,h);}
float horn(vec3 p,vec3 a,vec3 b,vec3 c,float r0,float r1){float d=1e3;vec3 o=a;for(int i=1;i<=9;i++){float t=float(i)/9.;vec3 q=mix(mix(a,b,t),mix(b,c,t),t);d=min(d,cap(p,o,q,mix(r0,r1,t-1./9.),mix(r0,r1,t)));o=q;}return d;}
float torz(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
float ell(vec3 p,vec3 r){float k=length(p/r);return (k-1.)*min(r.x,min(r.y,r.z));}
float skull(vec3 p){vec3 q=vec3(abs(p.x),p.yz);
 float d=ell(p-vec3(0,.3,-.08),vec3(.78,.76,.86));
 d=smin(d,box(p-vec3(0,-.42,.3),vec3(.36,.34,.36),.14),.3);
 d=smin(d,length(q-vec3(.54,-.16,.38))-.17,.22);
 d=smin(d,cap(q,vec3(.08,.2,.8),vec3(.56,.27,.55),.09,.1),.14);
 d=max(d,-smin(ell(q-vec3(.31,-.02,.8),vec3(.23,.2,.4)),1e2,.1));
 d=max(d,-max(cap(q,vec3(.0,-.2,.8),vec3(.1,-.4,.8),.03,.05),-1.));
 d=max(d,-(cap(q,vec3(.62,-.42,.45),vec3(.42,-.6,.3),.12,.12)));
 float tx=abs(fract(p.x*8.+.5)-.5)/8.;
 float up=box(p-vec3(0,-.76,.36),vec3(.31,.11,.29),.09)+.03*smoothstep(.02,.0,tx);d=min(d,up*.8);
 float ja=smin(box(p-vec3(0,-1.17,.3),vec3(.33,.13,.31),.1),cap(q,vec3(.38,-1.12,.12),vec3(.56,-.45,-.1),.1,.09),.15);
 ja=min(ja,(box(p-vec3(0,-.98,.36),vec3(.28,.09,.26),.08)+.03*smoothstep(.02,.0,tx))*.8);
 return min(d,ja);}

vec2 devilblade(vec3 p){vec2 r=vec2(1e3,0);
 float t=clamp((p.y+1.9)/6.2,0.,1.);float cx=.3*sin(p.y*.8+.3)*t+.45*t*t*t;float s=p.x-cx;
 float tp=pow(1.-t,.55);float f=fract(p.y*.82+.25);
 float wr=(.30+.36*f*f*smoothstep(1.,.93,f))*tp*(1.+.25*t),wl=(.36+.12*sin(p.y*2.1))*tp;
 float dep=min(wr-s,wl+s);float th=min(dep*.6,.05+dep*.22);
 float sl=abs(s-.03*sin(p.y*7.)-.03*sin(p.y*17.));th-=.09*smoothstep(.075,.03,sl)*smoothstep(.8,.7,t);
 U(r,max(max(-dep,abs(p.z)-th),max(-1.9-p.y,p.y-4.3))*.5,14.);
 vec3 q=vec3(abs(p.x),p.yz);
 U(r,horn(q,vec3(.15,-2.05,0),vec3(1.15,-2.75,.05),vec3(1.3,-1.,.1),.2,.015)*.9,8.);
 U(r,horn(q,vec3(.15,-2.2,.05),vec3(.6,-2.7,.1),vec3(.85,-3.1,.05),.11,.012)*.9,8.);
 vec3 k=(p-vec3(0,-1.98,.12))/.42;U(r,skull(k)*.42*.8,10.);
 vec3 ek=vec3(abs(k.x),k.yz)-vec3(.31,-.02,.5);U(r,(length(ek)-.13)*.42,13.);
 U(r,wrap(p-vec3(0,-3.1,0),.13,.62,4.5),4.);
 U(r,cyl(p-vec3(0,-3.7,0),.18,.05)-.02,2.);
 for(int i=0;i<4;i++){float a=float(i)*PI*.5+.6;vec3 d=vec3(cos(a),0,sin(a));U(r,horn(p,vec3(0,-3.7,0)+d*.1,vec3(0,-3.95,0)+d*.45,vec3(0,-4.4,0)+d*.06,.075,.015)*.9,2.);}
 U(r,length(p-vec3(0,-3.98,0))-.17,6.);return r;}
vec2 razorsword(vec3 p){vec2 r=vec2(1e3,0);
 for(int i=0;i<2;i++){float g=i==0?1.:-1.;float top=i==0?4.35:3.35;float x=p.x*g;float t=clamp((p.y+1.8)/(top+1.8),0.,1.);
  float in_=.085+.05*sin(t*PI);float w=(.36-.1*t)*smoothstep(0.,.06,t+.03);float o_=in_+w;float cut=top-(x-in_)*2.6;
  float dep=min(o_-x,(cut-p.y)*.36);float ins=x-in_;float th=min(dep*.42,.075);th=min(th,ins*1.5+.05);
  U(r,max(max(-dep,-ins),max(abs(p.z)-th,-1.85-p.y))*.7,17.);}
 for(int i=0;i<3;i++){vec3 q=p-vec3(0,-.75+float(i)*1.45,0);U(r,box(q,vec3(.19,.07,.1),.03),18.);U(r,length(q-vec3(0,0,.09))-.055,18.);}
 vec3 g=p-vec3(0,-2.05,0);U(r,torz(g*vec3(1.,1.5,1),.55,.075)*.66,18.);U(r,torz(vec3(abs(g.x)-.72,g.y,g.z),.2,.05),18.);
 U(r,box(g,vec3(.5,.1,.13),.05),18.);
 float a=atan(p.z,p.x);vec3 h=p-vec3(0,-3.15,0);float x1=abs(sin(h.y*8.+a)),x2=abs(sin(h.y*8.-a));
 U(r,(cyl(h,.135+.03*max(smoothstep(.5,1.,x1),smoothstep(.5,1.,x2)),.85))*.7,20.);
 U(r,cyl(p-vec3(0,-2.32,0),.17,.05)-.02,18.);U(r,cyl(p-vec3(0,-4.,0),.17,.05)-.02,18.);U(r,torz(p-vec3(0,-4.27,0),.16,.045),18.);return r;}
vec2 slicer(vec3 p){vec2 r=vec2(1e3,0);
 vec2 q=p.xy-vec2(.12,2.55);float e=length(q)-1.62;float in_=1.2-length(q-vec2(-.42,.3));
 float d=max(e,in_);float dep=-e,di=-in_;float th=min(min(dep*.38,.1),di*.8+.015);
 float en=min(abs(dep-.36),abs(dep-.42));th-=.018*smoothstep(.02,.008,en);
 U(r,max(d,abs(p.z)-th)*.7,1.);
 float ang=atan(q.y,q.x);for(int i=0;i<5;i++){float a=-1.75+float(i)*.42;vec2 c=vec2(cos(a),sin(a))*1.06;if(i>0&&i<5)U(r,length(vec3(q-c,abs(p.z)-.085))-.05,18.);}
 U(r,horn(p,vec3(0,1.25,0),vec3(-.95,1.2,0),vec3(-1.15,2.2,0),.13,.012)*.9,18.);
 U(r,horn(p,vec3(0,1.6,0),vec3(-.05,2.3,0),vec3(-.32,2.55,0),.1,.05)*.9,18.);
 U(r,ell(p-vec3(-.36,2.88,0),vec3(.2,.31,.18)),6.);
 U(r,box(p-vec3(0,1.3,0),vec3(.2,.34,.19),.07),18.);
 float rr=.13+.02*sin(p.y*2.);U(r,cyl(p-vec3(0,-1.55,0),rr,2.6)*.9,19.);
 float a=atan(p.z,p.x);float hx_=(fract(p.y*.75-a/(2.*PI)+.5)-.5)/.75;U(r,max(length(vec2(length(p.xz)-rr,hx_*.8))-.035,abs(p.y+.6)-1.45)*.6,18.);
 U(r,wrap(p-vec3(0,-3.,0),.155,.75,4.),20.);U(r,cyl(p-vec3(0,-2.15,0),.19,.05)-.02,18.);
 U(r,cap(p,vec3(0,-3.85,0),vec3(0,-4.4,0),.2,.02),18.);return r;}
vec2 devilcutter(vec3 p){vec2 r=vec2(1e3,0);
 vec3 A=vec3(-.35,3.35,0),B=vec3(1.45,4.1,0),C=vec3(1.05,1.15,0);
 float d=horn(p,A,B,C,.27,.17);d=smin(d,length((p-vec3(-.4,3.3,0))*vec3(1,1,1.3))-.36,.25);
 d=smin(d,horn(p,vec3(-.1,1.95,0),vec3(.55,1.75,0),vec3(1.05,1.35,0),.17,.16),.25);d+=.02*fbm(p*4.);
 U(r,d*.8,10.);
 for(int i=0;i<9;i++){float t=.2+float(i)*.096;vec3 c=mix(mix(A,B,t),mix(B,C,t),t);vec3 g=normalize(mix(B-A,C-B,t));vec3 n=vec3(-g.y,g.x,0);float L=.5+.22*sin(float(i)*2.3)+.12*sin(t*PI);
  vec3 b=c+n*.12;vec3 q=p-b;U(r,horn(q,vec3(0),n*L*.6-g*.02,n*L+g*.2,.125,.008)*.8,21.);}
 vec3 b=p;b.x+=.08*sin(p.y*.9);
 U(r,horn(p,vec3(-.35,3.2,0),vec3(-1.15,3.35,0),vec3(-1.35,2.35,0),.2,.012)*.9,8.);
 float kn=.035*ns(p*vec3(3.,1.2,3.));U(r,(cyl(b-vec3(0,-.35,0),.17+kn+.04*sin(p.y*3.)*sin(p.y*1.3),3.8)-.02)*.7,5.);
 for(int i=0;i<3;i++){float y=i==0?3.05:i==1?1.95:-.6;float w=i==2?.18:.24;U(r,(cyl(b-vec3(0,y,0),.25+.02*sin(p.y*70.+atan(p.z,p.x)*2.),w))*.6,7.);}
 U(r,(length(vec2(abs(p.x-.0)-.0,0.))*0.+cap(p,vec3(-.2,2.8,.26),vec3(.2,3.35,.26),.05,.05)),7.);U(r,cap(p,vec3(.2,2.8,.26),vec3(-.2,3.35,.26),.05,.05),7.);
 U(r,wrap(b-vec3(0,-2.8,0),.2,.95,2.6),4.);
 U(r,(length((b-vec3(0,-4.1,0))*vec3(1,.9,1))-.27+.04*ns(p*5.)),10.);
 for(int i=0;i<3;i++){vec3 h=vec3(-.24-.06*float(i),1.55-.12*float(i),.12);U(r,cap(p,h,h+vec3(-.08,-.5-.18*float(i),0),.018,.018),7.);U(r,horn(p,h+vec3(-.08,-.5-.18*float(i),0),h+vec3(-.16,-.75-.18*float(i),0),h+vec3(-.02,-.95-.18*float(i),0),.065,.01),21.);}
 return r;}
vec2 deathhammer(vec3 p){vec2 r=vec2(1e3,0);
 vec3 k=p-vec3(0,3.05,.12);U(r,skull(k)*.8,10.);
 vec3 q=vec3(abs(k.x),k.y-.22,k.z+.15);
 float f=box(q-vec3(1.2,0,0),vec3(.42,.66,.6),.05);f=max(f,(q.y>0.?q.y:-q.y)+abs(q.z)-1.02);f=max(f,-(box(q-vec3(1.13,0,0),vec3(.05,.9,.9),.01)-.0)-0.);
 U(r,f*.7,2.);U(r,(length(vec2(length(q.yz)-.0,0.))*1.-.48+max(0.,abs(q.x-1.05)-.42)*3.)*.4,2.);
 U(r,max((length(q.yz)*.9+(q.x-1.55)*1.1-.3),1.5-q.x)*.6,2.);
 for(int i=0;i<4;i++){float a=float(i)*PI*.5+PI*.25;vec3 c=vec3(1.38,cos(a)*.42,sin(a)*.42);U(r,cap(q,c,c+vec3(.36,0,0),.1,.01),2.);}
 vec3 e=vec3(abs(k.x),k.yz)-vec3(.31,-.02,.52);U(r,length(e)-.11,13.);
 float cr=max(abs(length(k.xz*vec2(1.,.92)+vec2(0,.08))-.77)-.05,abs(k.y-.5)-.09);U(r,cr*.7,2.);
 for(int i=0;i<5;i++){float a=PI*.5+(float(i)-2.)*.55;vec3 c=vec3(cos(a)*.76,.55,sin(a)*.83-.09);U(r,cap(k,c,c+vec3(0,.62-.12*abs(float(i)-2.),0),.095,.01),2.);}
 float y=(p.y-.1)/.42;float id=floor(y);vec3 v=vec3(p.x,(fract(y)-.5)*.42,p.z);
 float vb=max(cyl(v,.17-.05*cos(v.y*14.),.17),abs(p.y+.12)-1.75);float pr=max(cap(vec3(abs(v.x),v.yz),vec3(.1,0,0),vec3(.38,-.12,.02),.07,.03),abs(p.y+.12)-1.75);
 U(r,smin(vb,pr,.06)*.7,10.);U(r,cyl(p-vec3(0,-.2,0),.09,3.7),2.);
 U(r,wrap(p-vec3(0,-3.,0),.17,1.,3.2),20.);U(r,cyl(p-vec3(0,-1.95,0),.24,.08)-.02,2.);U(r,cyl(p-vec3(0,1.72,0),.3,.1)-.02,2.);
 U(r,cyl(p-vec3(0,-4.02,0),.22,.06)-.02,2.);U(r,cap(p,vec3(0,-4.05,0),vec3(0,-4.45,0),.17,.01),2.);return r;}
vec2 mjollir(vec3 p0){vec2 r=vec2(1e3,0);float K=1.14;vec3 p=p0/K;
 vec3 q=p-vec3(0,1.75,0);float ax=abs(q.x);
 float top=.62+.62*pow(max(1.-ax/1.05,0.),1.6);float bot=-.62-.16*smoothstep(.5,.0,ax);
 float d=max(ax-1.4,max((q.y-top)*.75,bot-q.y));float zz=.56-.1*smoothstep(.9,1.05,ax)*smoothstep(1.2,1.05,ax);
 d=max(d,abs(q.z)-zz);d=max(d,(abs(q.z)+abs(q.y)-1.02)*.707+min(0.,-max(q.y-.45,0.)*.6));d=max(d,(ax+abs(q.y)-1.84)*.707);
 d+=.03*smoothstep(.5,.75,fbm(q*3.1));
 // nudo grabado
 float w=.27;float a1=abs(q.y-w*sin(q.x*4.2)),a2=abs(q.y+w*sin(q.x*4.2));float kn=min(a1,a2)*.68;
 float tr=smoothstep(.075,.05,kn)*smoothstep(1.02,.95,ax);
 U(r,d*.65,2.);U(r,(max(d-.025,(kn-.055)))*.6,18.);
 U(r,max(d-.03,abs(ax-1.02)-.05)*.65,18.);U(r,max(d-.03,abs(ax-1.33)-.05)*.65,18.);
 U(r,(length((q-vec3(0,.78,.5))*vec3(1,1,1.2))-.16),6.);U(r,torz(q-vec3(0,.78,.55),.18,.04),18.);
 U(r,cyl(p-vec3(0,.98,0),.27,.12)-.03,18.);
 float a=atan(p.z,p.x);float br=(abs(sin(p.y*7.+a*1.))+abs(sin(p.y*7.-a)))*.02;
 U(r,cyl(p-vec3(0,-.35,0),.17+br,1.25)*.7,4.);U(r,cyl(p-vec3(0,-1.62,0),.25,.1)-.03,18.);
 U(r,torz(p-vec3(0,-1.98,0),.2,.065),18.);
 U(r,horn(p,vec3(.02,-2.15,0),vec3(.7,-2.5,.1),vec3(.12,-3.2,.05),.05,.05),4.);U(r,horn(p,vec3(-.02,-2.15,0),vec3(-.6,-2.6,-.1),vec3(.12,-3.2,.05),.05,.05),4.);U(r,cap(p,vec3(.1,-3.15,.05),vec3(.16,-3.42,.05),.085,.05),4.);
 r.x*=K;return r;}
vec2 trident(vec3 p){vec2 r=vec2(1e3,0);
 vec3 q=vec3(abs(p.x),p.yz);
 float c=horn(q,vec3(.05,1.55,0),vec3(1.65,1.55,0),vec3(.85,3.0,0),.17,.1);c=min(c,horn(q,vec3(.85,3.,0),vec3(.62,3.45,0),vec3(.98,4.05,0),.1,.012));
 c=min(c,horn(q,vec3(.93,2.75,0),vec3(1.3,2.75,0),vec3(1.4,2.25,0),.09,.012));
 float m=cap(p,vec3(0,1.6,0),vec3(0,3.5,0),.15,.1);U(r,min(c,m)*.8,11.);
 vec2 h=vec2(q.x,p.y-3.35);float dp=min((1.05-h.y)*.3-h.x,(h.y+.25)*.8-h.x*.6+.0);dp=min(dp,.4-h.x);U(r,max(-dp,abs(p.z)-min(dp*.5,.1))*.6,11.);
 for(int i=0;i<3;i++){float s=float(i-1);U(r,length(p-vec3(s*.62,1.72+.0*abs(s),.12))-.12,6.);}
 // caracola
 vec3 s=p-vec3(0,1.75,.12);U(r,(length(s*vec3(1,1,.9))-.36+.025*sin(atan(s.y,s.x)*14.))*.8,21.);
 float a=atan(p.z,p.x);float rr=.12+.018*cos(a*4.-p.y*5.);U(r,cyl(p-vec3(0,-1.2,0),rr,2.75)*.8,11.);
 // tentaculo
 float th=mix(.13,.035,clamp((1.2-p.y)/3.6,0.,1.));float R=.13+th*.8;float hy=(fract(p.y*.95-a/(2.*PI)+.5)-.5)/.95;
 float td=length(vec2(length(p.xz)-R,hy*.78))-th;float sk=.02*smoothstep(.4,.9,sin(a*9.+p.y*6.))*step(0.,hy);
 U(r,max(td-sk,max(p.y-1.3,-2.4-p.y))*.6,22.);
 U(r,cyl(p-vec3(0,-3.05,0),.17,.05)-.02,11.);U(r,cap(p,vec3(0,-3.9,0),vec3(0,-4.45,0),.17,.015),11.);U(r,horn(q,vec3(0,-3.85,0),vec3(.45,-3.9,0),vec3(.42,-3.45,0),.09,.012),11.);return r;}
vec2 fauchard(vec3 p){vec2 r=vec2(1e3,0);
 for(int i=0;i<7;i++){float fi=float(i);vec3 q=p-vec3(-.32+.035*fi,1.55-.1*fi,-.05+.028*fi);float an=.12+.235*fi;q.xy=rt(an)*q.xy;
  float L=2.8-.27*fi;float t=clamp(q.y/L,0.,1.);float x=q.x-.32*t*t;float w=(.1+.27*sin(min(t*1.25,1.)*PI*.55))*pow(max(1.-t,0.),.42);
  float dep=w-abs(x);float th=min(dep*.35,.045)+.02*smoothstep(.03,.0,abs(x))*(1.-t);float bb=.012*smoothstep(.0,.6,abs(sin((q.y*1.+abs(x)*1.4)*24.)));
  U(r,max(max(-dep,-q.y),max(abs(q.z)-th-bb*.4,q.y-L))*.6,17.);}
 vec3 q=p-vec3(-.2,1.35,.08);q.xy=rt(.75)*q.xy;
 {vec2 h=q.xy-vec2(0,.12);float an=atan(h.x,h.y);float pl=max(length(h)-.62-.05*cos(an*9.),-h.y-.42);float gv=.03*smoothstep(.04,.0,abs(length(h)-.48))+.03*smoothstep(.06,.0,abs(fract(an*9./(2.*PI))-.5))*step(.2,length(h))*step(length(h),.46);U(r,max(pl,abs(q.z-.05)-.17+gv+.12*length(h))*.6,18.);}
 U(r,horn(p,vec3(-.3,1.55,0),vec3(-1.15,1.75,0),vec3(-1.3,.9,0),.13,.01)*.9,18.);
 U(r,length((p-vec3(-.13,1.42,.24))*vec3(1,1,1.2))-.13,6.);
 U(r,cyl(p-vec3(0,.72,0),.17,.4)-.02,18.);
 vec3 a=abs(p);U(r,max(max(max(a.x,a.z)-.115,(a.x+a.z)*.707-.12),abs(p.y+1.6)-2.3)*.9,19.);
 for(int i=0;i<3;i++)U(r,cyl(p-vec3(0,-.3-float(i)*1.15,0),.15,.05)-.015,18.);
 U(r,wrap(p-vec3(0,-2.02,0),.13,.5,4.5),20.);
 vec3 k=p-vec3(0,-3.85,0);U(r,cap(k,vec3(0),vec3(0,-.55,0),.16,.012),18.);return r;}
float bx(float y,float a,float b){float u=abs(y)/4.1;return -.85+a*pow(u,2.1)-b*pow(u,7.);}
vec2 destruction(vec3 p){vec2 r=vec2(1e3,0);
 float ay=abs(p.y);float u=ay/4.1;float cx=bx(p.y,2.35,1.35);float dx=(2.35*2.1*pow(u,1.1)-1.35*7.*pow(u,6.))/4.1;float cs=1./sqrt(1.+dx*dx);
 float st=.36;float id=clamp(floor(ay/st),1.,8.);
 for(int o_=0;o_<2;o_++){float k=clamp(id+float(o_)-0.,1.,9.);float yc=(k+.0)*st+.18;if(o_==0)yc=k*st+.18;float uu=yc/4.1;float c=bx(yc,2.35,1.35);float sl=(2.35*2.1*pow(uu,1.1)-1.35*7.*pow(uu,6.))/4.1;float s=mix(1.15,.55,uu);
  vec3 q=vec3(p.x-c,ay-yc,p.z);q.xy=rt(atan(sl))*q.xy;
  float d=cyl(q,(.135-.045*cos(q.y*17.))*s,.145)-.015;
  d=smin(d,horn(q,vec3(-.05,0,0),vec3(-.4*s,.0,0),vec3(-.78*s,.26*s,0),.085*s,.012),.07);
  d=smin(d,cap(vec3(q.xy,abs(q.z)),vec3(0,0,.05),vec3(.1,-.05,.3*s),.06*s,.03),.06);U(r,d*.75,10.);}
 float s=(p.x-cx)*cs;U(r,max(length(vec2(s-.04,p.z))-.06,ay-3.4)*.7,20.);
 vec3 q=vec3(p.x,ay,p.z);float e=bx(3.35,2.35,1.35);U(r,horn(q,vec3(e,3.3,0),vec3(e+.45,3.95,0),vec3(e-.25,4.4,0),.12,.015)*.9,8.);
 vec3 k=(p-vec3(-.88,0,.05))/.46;U(r,wrap(p-vec3(-.82,0,0),.17,.42,4.),20.);
 U(r,cyl(vec3(p.x+.82,ay-.42,p.z),.2,.05)-.02,2.);
 float sx=e+.2;U(r,max(length(vec2(p.x-sx,p.z))-.02,ay-3.62),7.);U(r,max(length(vec2(p.x-sx,p.z))-.04,ay-.22),4.);return r;}
vec2 hellfire(vec3 p){vec2 r=vec2(1e3,0);
 float ay=abs(p.y);float u=ay/4.2;float cx=-.75+2.0*pow(u,2.)-1.55*pow(u,6.);float dx=(4.*u-9.3*pow(u,5.))/4.2;float cs=1./sqrt(1.+dx*dx);float s=(p.x-cx)*cs;
 float f=fract(ay*.95+.12);float fl=f*f*f*smoothstep(1.,.94,f);float tp=pow(max(1.-u,0.),.5);
 float wl=(.15+1.0*fl*(1.05-.55*u))*tp*smoothstep(.1,.2,u)+.1;float wr=(.12+.05*sin(ay*4.))*tp+.03;
 float dep=min(wr-s,wl+s);float th=min(dep*.55,.05+dep*.2);U(r,max(max(-dep,abs(p.z)-th),ay-4.2)*.45,14.);
 vec3 q=vec3(p.x+.75,ay,p.z);U(r,horn(q,vec3(.05,.45,0),vec3(.55,.75,0),vec3(.35,1.25,0),.09,.01)*.9,2.);
 U(r,wrap(p-vec3(-.75,0,0),.16,.42,4.),20.);U(r,cyl(q-vec3(0,.47,0),.21,.06)-.02,18.);
 float sx=-.75+2.*pow(.88,2.)-1.55*pow(.88,6.)+.1;U(r,max(length(vec2(p.x-sx,p.z))-.034,ay-3.7),13.);return r;}
vec2 stafflight(vec3 p){vec2 r=vec2(1e3,0);
 vec3 q=p-vec3(0,2.95,0);U(r,length(q)-.4,13.);
 vec3 a=q;a.yz=rt(.5)*a.yz;a.xz=rt(.35)*a.xz;U(r,box(vec3(length(a.xy)-1.12,a.z,0.),vec3(.045,.1,.1),.02),18.);
 vec3 b=q;b.yz=rt(1.25)*b.yz;b.xy=rt(.5)*b.xy;b.xz=rt(-.35)*b.xz;U(r,box(vec3(length(b.xy)-.92,b.z,0.),vec3(.035,.08,.1),.02),18.);
 vec3 c=q;c.xz=rt(1.15)*c.xz;c.xy=rt(.4)*c.xy;U(r,box(vec3(length(c.xy)-.72,c.z,0.),vec3(.03,.06,.1),.02),18.);
 float an=atan(a.y,a.x);float n=12.;float id=floor(an/(2.*PI)*n+.5);float aa=id*2.*PI/n;vec3 d=a;d.xy=rt(-aa)*d.xy;d.xy=vec2(cos(aa)*a.x+sin(aa)*a.y,-sin(aa)*a.x+cos(aa)*a.y);
 U(r,cap(d,vec3(1.14,0,0),vec3(mod(id,2.)==0.?1.62:1.36,0,0),.075,.008)*.8,18.);
 vec3 m=vec3(abs(p.x),p.yz);U(r,horn(m,vec3(.02,1.15,0),vec3(.65,1.35,0),vec3(.42,1.98,0),.1,.03),18.);U(r,cap(p,vec3(0,1.1,0),vec3(0,1.8,0),.13,.05),18.);
 U(r,cyl(p-vec3(0,1.08,0),.2,.09)-.03,18.);
 float t=atan(p.z,p.x);U(r,cyl(p-vec3(0,-1.5,0),.125+.028*cos(t*3.-p.y*3.2),2.55)*.75,23.);
 for(int i=0;i<3;i++)U(r,cyl(p-vec3(0,.2-float(i)*1.7,0),.17,.06)-.02,18.);
 U(r,length(p-vec3(0,.2,.17))-.075,6.);U(r,cap(p,vec3(0,-3.95,0),vec3(0,-4.45,0),.17,.02),18.);return r;}
vec2 sorcerer(vec3 p){vec2 r=vec2(1e3,0);
 vec3 o_=p-vec3(0,3.,0);U(r,length(o_)-.52,16.);
 for(int i=0;i<3;i++){float a=float(i)*2.*PI/3.+.5;vec3 d=vec3(cos(a),0,sin(a));U(r,horn(p,vec3(0,1.9,0),vec3(0,2.1,0)+d*.75,vec3(0,2.95,0)+d*.56,.14,.02)*.9,19.);}
 float a=atan(p.z,p.x);U(r,(cyl(p-vec3(0,-1.1,0),.14+.03*ns(p*vec3(3,1,3)),3.05)-.02)*.8,19.);
 float ye=3.75;float R=.27+.42*smoothstep(1.7,2.7,p.y)-.14*smoothstep(3.2,3.75,p.y);float pit=mix(1.05,1.05,1.);float th=mix(.03,.155,smoothstep(-3.4,-.5,p.y))-.02*smoothstep(2.5,3.7,p.y);
 R-=(.155-th);float h=(fract(p.y/pit-a/(2.*PI)+.5)-.5)*pit;float sl=2.*PI*R/pit;float s=length(vec2(length(p.xz)-R,h*sl/sqrt(1.+sl*sl)))-th;
 U(r,max(s,max(p.y-ye,-3.5-p.y))*.55,15.);
 float ae=ye/pit*2.*PI;vec3 E=vec3(cos(ae)*.55,ye,sin(ae)*.55);vec3 H=vec3(.3,4.05,.62);
 U(r,horn(p,E+vec3(0,-.03,0),E+vec3(-.25,.42,.1),H,.135,.13)*.9,15.);
 vec3 k=p-H;k.xy=rt(.5)*k.xy;vec3 m=vec3(k.x,k.y,abs(k.z));
 float hd=ell(k-vec3(.18,.04,0),vec3(.34,.13,.2));hd=smin(hd,ell(k-vec3(.02,.03,0),vec3(.2,.15,.23)),.1);U(r,hd*.8,15.);U(r,cap(k,vec3(.02,-.1,0),vec3(.42,-.2,0),.09,.05),15.);
 U(r,length(m-vec3(.2,.11,.13))-.045,13.);U(r,horn(m,vec3(.44,-.0,.07),vec3(.47,-.12,.07),vec3(.42,-.24,.07),.03,.005),21.);
 U(r,cyl(p-vec3(0,1.85,0),.23,.08)-.03,18.);U(r,cap(p,vec3(0,-4.1,0),vec3(0,-4.45,0),.17,.02),18.);U(r,cyl(p-vec3(0,-4.05,0),.18,.06)-.02,18.);return r;}
vec2 map(vec3 p){return FN(p);}
vec3 nrm(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float hgt(vec3 p,float m){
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
 float c=cos(rotY),s=sin(rotY);mat3 M=mat3(c,0,s,0,1,0,-s,0,c);
 vec3 ro=M*vec3(uv,3.),rd=M*vec3(0,0,-1);
 vec3 L=vec3(0),T=vec3(1);float alpha=0.;
 for(int b=0;b<3;b++){
  float t=0.,m=0.;bool hit=false;
  for(int i=0;i<150;i++){vec3 p=ro+rd*t;vec2 h=map(p);if(h.x<.0009){hit=true;m=h.y;break;}t+=h.x;if(t>9.||(abs(p.x)>2.4&&p.x*rd.x>0.))break;}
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
  }else if(m<2.5){al=vec3(.17,.165,.17)*(.6+.9*N2);ro_=.36+.25*N1;float w=smoothstep(.35,.9,edge+N2*.35-.1);al=mix(al,vec3(.55,.53,.51),w*.8);ro_=mix(ro_,.27,w);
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
