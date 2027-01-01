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

vec2 sword(vec3 p){vec2 r=vec2(1e3,0);
 float y=p.y+2.35; float t=clamp(y/6.6,0.,1.);
 float w=.335-.13*t; float tip=(6.6-y)*.42; w=min(w,tip*(1.-.18*clamp(tip/.3,0.,1.)));
 float ax=abs(p.x)+.006*ns(vec3(p.x*3.,p.y*7.,2.));
 float th=min((w-ax)*.62,.035+.075*(1.-ax/max(w,.01))*(1.-.45*t));
 float fu=smoothstep(.095,.06,ax)*smoothstep(4.5,4.1,y);
 th-=fu*.05;
 float d=max(max(ax-w,abs(p.z)-th),-y)*.7;U(r,d,1.);
 vec3 g=p-vec3(0,-2.42,0);float gx=abs(g.x);g.y-=gx*gx*.09;
 float gd=box(g,vec3(1.12,.085+.05*smoothstep(.7,1.12,gx),.1+.03*smoothstep(.8,1.12,gx)),.035);
 gd=smin(gd,box(p-vec3(0,-2.4,0),vec3(.2,.17,.17),.05),.12);U(r,gd*.8,3.);
 U(r,(length(vec3(gx-1.12,g.y,g.z)*vec3(1,1,1))-.15),3.);
 vec3 h=p-vec3(0,-3.2,0);h.xz*=vec2(1.,1.15);float br=.135+.025*cos(h.y*2.4);
 U(r,wrap(h,br,.66,5.2),4.);
 U(r,tor(p-vec3(0,-2.57,0),.14,.035),3.);U(r,tor(p-vec3(0,-3.2,0),.165,.035),3.);U(r,tor(p-vec3(0,-3.85,0),.14,.035),3.);
 vec3 q=p-vec3(0,-4.13,0);float R=length(q.xy);
 float pd=max(R-.29,abs(q.z)-(.17-.1*smoothstep(.17,.29,R)));pd=max(pd,-(length(q-vec3(0,0,.27))-.17));U(r,pd*.7,3.);
 U(r,length((q-vec3(0,0,.085))*vec3(1,1,1.5))-.095,6.);
 return r;}
vec2 fireaxe(vec3 p){vec2 r=vec2(1e3,0);
 p.x+=.35;float bend=.09*sin(p.y*.75+.4);vec3 b=p;b.x-=bend;
 vec3 q=p-vec3(.1,2.75,0);
 float hd=axe(q.xy,q.z,1.75,.82);
 float ey=box(q-vec3(-.02,0,0),vec3(.27,.5,.27),.1);
 float po=box(q-vec3(-.43,0,0),vec3(.25,.27-.0*q.x,.22),.05);
 U(r,min(smin(hd,ey,.16),smin(ey,po,.1))*.9,2.);
 vec3 s=b;s.z*=1.15;U(r,(cyl(s-vec3(0,-.45,0),.155+.018*sin(p.y*1.3)+.07*smoothstep(-3.7,-4.25,p.y),3.85)-.01)*.85,5.);
 U(r,wrap(s-vec3(0,-2.6,0),.185,.95,3.6),4.);
 U(r,wrap(s-vec3(0,1.75,0),.18,.3,5.),4.);
 U(r,cyl(b-vec3(0,-4.2,0),.25,.1)-.02,2.);
 return r;}
vec2 hammer(vec3 p){vec2 r=vec2(1e3,0);
 vec3 q=p-vec3(0,3.05,0);vec3 a=abs(q);
 float dent=.035*smoothstep(.55,.8,fbm(q*2.7));
 float hs=.62+.1*smoothstep(.62,.8,a.x)-.0;
 float d=box(q,vec3(1.42,hs,hs*.88),.03);
 d=max(d,(a.x+a.y-1.88)*.707);d=max(d,(a.x+a.z-1.8)*.707);d=max(d,(a.y+a.z-hs*1.55)*.707);
 d=max(d,-(box(vec3(a.x-.62,q.yz),vec3(.045,.9,.9),.01)+.0+ -0.0) - 0. - max(0.,.08-(hs*.88-a.z))*0. );
 d=max(d,min(-1e-3,0.)+d);
 U(r,(d+dent)*.7,2.);
 U(r,(box(q,vec3(.6,.56,.49),.02))*.8,2.);
 U(r,max(box(q,vec3(.2,.69,.61),.04),(a.y+a.z-1.16)*.707)*.8,3.);
 for(int i=-1;i<=1;i++)U(r,length((q-vec3(0,float(i)*.33,.6))*vec3(1,1,1.3))-.075,2.);
 U(r,box(p-vec3(0,3.85,0),vec3(.13,.16,.13),.05),2.);
 U(r,cyl(p-vec3(0,-.6,0),.165+.012*sin(p.y*2.),3.3)*.9,5.);
 U(r,box(vec3(p.x,p.y-1.75,abs(p.z)-.17),vec3(.085,.75,.035),.02),2.);
 for(int i=0;i<3;i++)U(r,length(vec3(p.x,p.y-1.25-float(i)*.42,abs(p.z)-.2))-.045,3.);
 U(r,cyl(p-vec3(0,2.28,0),.245,.09)-.02,3.);U(r,cyl(p-vec3(0,.88,0),.21,.05)-.02,2.);
 U(r,wrap(p-vec3(0,-2.3,0),.2,1.35,2.8),4.);
 U(r,cyl(p-vec3(0,-.92,0),.23,.06)-.02,3.);U(r,cyl(p-vec3(0,-3.7,0),.24,.07)-.02,3.);
 vec3 k=p-vec3(0,-4.02,0);float kd=max(box(k,vec3(.29,.25,.29),.02),max((abs(k.x)+abs(k.y)-.38)*.707,(abs(k.z)+abs(k.y)-.38)*.707));
 U(r,kd*.8,2.);
 return r;}
vec2 halberd(vec3 p){vec2 r=vec2(1e3,0);
 vec3 q=p-vec3(-.12,2.2,0);vec2 m=vec2(-q.x,q.y);
 float hd=axe(m,q.z,1.42,.95);
 for(int i=-1;i<=1;i++)hd=max(hd,.075-length(m-vec2(.55+.12*float(1-abs(i)),float(i)*.17-.02)));
 vec3 s=p-vec3(.1,2.25,0);float t=clamp(s.x/1.3,0.,1.);float hh=.23*(1.-t)+.0;
 float sy=abs(s.y+.42*t*t);float bk=max(max(sy-hh,abs(s.z)-min((hh-sy)*.5,.09*(1.-t)+.01)),max(-s.x,s.x-1.3))*.65;
 float so=box(p-vec3(0,2.2,0),vec3(.21,.55,.2),.05);
 float f=smin(smin(hd,so,.08),bk,.08);
 vec3 k=p-vec3(0,2.7,0);float u=k.y/1.75;float kw=.2*(1.-u)*(1.-.35*sin(clamp(u,0.,1.)*PI));
 float sp=max((abs(k.x)*.9+abs(k.z)*1.25-kw),-k.y)*.6;f=min(f,sp);U(r,f,1.);
 U(r,cyl(p-vec3(0,2.82,0),.175,.045)-.02,2.);
 vec3 a=abs(p);float oc=max(max(a.x,a.z)-.13,(a.x+a.z)*.707-.135);
 U(r,max(oc,abs(p.y+.9)-2.85)*.9,5.);
 U(r,box(vec3(p.x,p.y-.95,abs(p.z)-.135),vec3(.065,.85,.025),.015),2.);
 for(int i=0;i<4;i++)U(r,length(vec3(p.x,p.y-.3-float(i)*.42,abs(p.z)-.155))-.038,1.);
 U(r,length(vec3(p.x,p.y-1.95,abs(p.z)-.19))-.05,2.);U(r,length(vec3(p.x,p.y-2.4,abs(p.z)-.19))-.05,2.);
 U(r,wrap(p-vec3(0,-1.7,0),.145,.75,4.2),4.);
 float c=-(p.y+3.75)/.65;U(r,max(length(p.xz)-.17*(1.-clamp(c,0.,1.)),max(p.y+3.75,-p.y-4.4))*.8,2.);
 U(r,cyl(p-vec3(0,-3.75,0),.17,.05)-.015,2.);
 return r;}
vec2 bow(vec3 p){vec2 r=vec2(1e3,0);
 float ay=abs(p.y);float u=ay/4.1;
 float x=-.85+2.35*pow(u,2.1)-1.35*pow(u,7.);float dx=(2.35*2.1*pow(u,1.1)-1.35*7.*pow(u,6.))/4.1;
 float cs=1./sqrt(1.+dx*dx);float s=(p.x-x)*cs;
 float tw=mix(.15,.06,u)+.07*smoothstep(.2,.02,u);float zw=mix(.15,.085,u)+.13*smoothstep(.1,.35,u)*smoothstep(1.,.45,u);
 vec2 e=vec2(s/tw,p.z/zw);float l=pow(pow(abs(e.x),2.6)+pow(abs(e.y),2.6),1./2.6);
 float d=(l-1.)*min(tw,zw);d=max(d,ay-4.1);
 float m=s<-.02?9.:8.;if(u>.9)m=8.;U(r,d*.7,m);
 vec3 lp=vec3(s,p.y,p.z);
 float gg=smoothstep(.15,.12,u);
 float f=fract(p.y*4.4+atan(p.z/zw,s/tw)/(2.*PI));
 U(r,max(d-.025-.03*f+.03*smoothstep(.9,1.,f),ay-.52)*.65,4.);
 float bd=1e3;for(int i=0;i<4;i++){float c=i==0?.6:i==1?1.45:i==2?2.5:3.55;float w=i==0?.07:i==2?.16:.11;
  float dd=max(d-.02-.008*sin(p.y*95.),abs(ay-c)-w)*.65;U(r,dd,i==0?3.:7.);}
 float sx=-.85+2.35*pow(.915,2.1)-1.35*pow(.915,7.)+.07;
 U(r,(length(vec2(p.x-sx-.004*0.,p.z))-.02+max(0.,ay-3.76)),7.);
 U(r,max(length(vec2(p.x-sx,p.z))-.034,ay-.22),4.);
 return r;}
vec2 staff(vec3 p){vec2 r=vec2(1e3,0);
 vec3 b=p;b.x-=.1*sin(p.y*1.1+.5)*smoothstep(2.4,1.2,p.y);b.z-=.07*cos(p.y*1.4)*smoothstep(2.4,1.2,p.y);
 float an=atan(b.z,b.x);float rr=.165+.03*sin(an*3.+p.y*2.6)+.035*ns(vec3(b.xz*2.,p.y*1.3))-.05*smoothstep(-2.,-4.4,p.y)+.06*smoothstep(1.4,2.2,p.y);
 float kn=length((b-vec3(.13,.55,.05))*vec3(1,.7,1))-.13;kn=min(kn,length((b-vec3(-.12,-2.1,.06))*vec3(1,.7,1))-.11);
 float d=smin(max(length(b.xz)-rr,abs(p.y+.75)-3.0),kn,.15);
 for(int i=0;i<5;i++){float a=float(i)*2.*PI/5.+.35;vec2 di=vec2(cos(a),sin(a));float t=clamp((p.y-1.95)/2.35,0.,1.);
  float w=.6+.12*sin(float(i)*4.);float R=.1+w*sin(pow(t,.8)*PI*.86)*1.;float tg=a+.5*t+.14*sin(t*7.+float(i)*2.);di=vec2(cos(tg),sin(tg));
  float hi=1.95+2.1+.25*sin(float(i)*2.7);float c=length(p.xz-di*R)*.62-.085*(1.-t*.8);d=smin(d,max(c,max(1.95-p.y,p.y-hi)),.09);}
 U(r,d*.7,5.);
 vec3 c=p-vec3(0,3.02,0);c.xy=mat2(.985,-.17,.17,.985)*c.xy;float cd=-1e3;
 for(int i=0;i<6;i++){float a=float(i)*PI/3.+.25*sin(float(i)*3.);vec2 di=vec2(cos(a),sin(a));float k=dot(c.xz,di);
  cd=max(cd,k-.27-.03*sin(float(i)*5.));cd=max(cd,(k*.85+c.y*.5-.42-.05*sin(float(i)*2.)));cd=max(cd,(k*.85-c.y*.5-.4));}
 U(r,cd*.9,6.);
 U(r,cyl(b-vec3(0,1.72,0),.26,.1)-.02,2.);U(r,wrap(b-vec3(0,-.9,0),.2,.62,3.6),4.);
 U(r,cyl(b-vec3(0,-.2,0),.225,.04)-.015,2.);U(r,cyl(b-vec3(0,-1.6,0),.225,.04)-.015,2.);
 float e=-(p.y+3.95)/.5;U(r,max(length(b.xz)-.16*(1.-.8*clamp(e,0.,1.)),max(p.y+3.7,-p.y-4.42))*.8,2.);
 return r;}
vec2 map(vec3 p){return W==0?sword(p):W==1?fireaxe(p):W==2?hammer(p):W==3?halberd(p):W==4?bow(p):staff(p);}
vec3 nrm(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float hgt(vec3 p,float m){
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
  }else if(m<6.5){met=false;ro_=.07;if(W==0)al=vec3(.30,.008,.012);else{float v=fbm(p*vec3(3.5,2.,3.5)+1.);al=mix(vec3(.006,.05,.055),vec3(.03,.2,.18),v);em=vec3(.06,.75,.62)*pow(v,3.)*3.2*(.4+smoothstep(1.,-.6,abs(p.y-3.)));}
  }else if(m<7.5){met=false;al=vec3(.36,.29,.2)*(.6+.6*N2);ro_=.7;
  }else if(m<8.5){met=false;float v=fbm(p*vec3(16.,1.2,16.));al=mix(vec3(.035,.025,.02),vec3(.42,.31,.19),smoothstep(.38,.72,v+smoothstep(3.3,4.1,abs(p.y))*.25));ro_=.28;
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
