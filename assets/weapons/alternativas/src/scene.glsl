#version 300 es
precision highp float; precision highp int;
uniform sampler2D prev; uniform float frame; uniform vec2 res; uniform int W; uniform float rotY; uniform float rotZ; uniform float span; uniform vec2 off; uniform int mode; uniform vec3 rim;
out vec4 o;
#define PI 3.14159265

uint sd;
float rnd(){sd=sd*747796405u+2891336453u;uint w=((sd>>((sd>>28)+4u))^sd)*277803737u;return float((w>>22)^w)/4294967296.;}
float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){
  vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(
    mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),
    f.z
  );
}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h){vec2 q=vec2(length(p.xz)-r,abs(p.y)-h);return length(max(q,0.))+min(max(q.x,q.y),0.);}
float cylX(vec3 p,float r,float h){vec2 q=vec2(length(p.yz)-r,abs(p.x)-h);return length(max(q,0.))+min(max(q.x,q.y),0.);}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
float torZ(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
void U(inout vec2 r,float d,float m){if(d<r.x)r=vec2(d,m);}
float wrap(vec3 p,float r,float h,float k){
  float a=atan(p.z,p.x)/(2.*PI);
  float f=fract(p.y*k+a);
  return cyl(p,r+.032*f-.036*smoothstep(.9,1.,f),h)*.7;
}
float coneY(vec3 p,float r1,float r2,float h){
  float t=clamp((p.y+h)/(2.*h),0.,1.);
  float rr=mix(r1,r2,t);
  return max(length(p.xz)-rr,abs(p.y)-h)*.8;
}
float glyph(vec2 p,float id){
  float a=fract(sin(id*12.9)*4375.5),b=fract(sin(id*78.2)*4375.5);
  float d=abs(p.x+.24)+max(abs(p.y)-.42,0.);
  vec2 q=p-vec2(0.,.2-a*.3);float s=a>.5?1.:-1.;
  d=min(d,abs(q.y+s*q.x*.8)*.78+max(abs(q.x)-.26,0.));
  if(b>.35){q=p-vec2(0.,-.2+b*.15);d=min(d,abs(q.y-s*q.x*.8)*.78+max(abs(q.x)-.26,0.));}
  return d;
}

// Materials:
// 1 steel/silver  2 dark iron/obsidian  3 bronze/gold  4 leather
// 5 dark wood     6 glowing core/gem    7 string/cord  8 ivory/bone  9 lacquer

// ---------------------------------------------------------------------------
// 0: Soul Slicer — A · Espectral (hoja hendida + núcleo cian + guarda alada)
// ---------------------------------------------------------------------------
vec2 ss_espectral(vec3 p){
  vec2 r=vec2(1e3,0);
  float y=p.y+2.05;
  float t=clamp(y/6.3,0.,1.);
  float ax=abs(p.x);
  // Wide tapering outer silhouette with flared shoulder
  float w=.56-.16*t+.10*smoothstep(.0,.12,t)*smoothstep(.3,.08,t);
  float tip=(6.3-y)*.52;
  w=min(w,tip);
  float edgeTh=min((w-ax)*.45,.04+.06*(1.-ax/max(w,.01)));
  float bl=max(max(ax-w,abs(p.z)-edgeTh),-y);
  // Split center slot exposing spectral soul core
  float slotW=(.15+.05*sin(t*PI))*smoothstep(0.,.08,t)*smoothstep(.92,.65,t);
  float slot=box(vec3(p.x,y-2.5,p.z),vec3(slotW,2.35,.5),.04);
  bl=max(bl,-slot);
  // Small notches near upper blade for ethereal silhouette
  float n1=box(vec3(ax-(w+.04),y-4.2,p.z),vec3(.13,.16,.5),.04);
  bl=max(bl,-n1);
  U(r,bl*.7,1.);

  // Spectral core blade inside slot
  float cw=max(.04,slotW*.72*(1.-.45*pow(max(0.,t-.55)/.45,1.4)));
  float core=max(max(ax-cw,abs(p.z)-.035),max(-y+.15,y-5.2));
  U(r,core*.7,6.);
  // Inner floating ring bridge near base of blade
  U(r,box(p-vec3(0,-.55,0),vec3(.24,.09,.095),.025)*.8,1.);
  U(r,box(p-vec3(0,.95,0),vec3(.21,.075,.085),.025)*.8,1.);

  // Swept winged crossguard
  vec3 g=p-vec3(0,-2.12,0);
  float gx=abs(g.x);
  g.y-=.32*pow(clamp(gx/1.35,0.,1.),1.6)-.08*sin(gx*2.4);
  float gw=box(g,vec3(1.38,.12+.14*smoothstep(.25,0.,gx)+.05*smoothstep(.95,1.38,gx),.13),.04);
  float wing=box(vec3(gx-.85,g.y+.24-gx*.18,g.z),vec3(.52,.075,.09),.03);
  U(r,smin(gw,wing,.12)*.75,2.);
  U(r,box(p-vec3(0,-2.1,0),vec3(.26,.24,.21),.05)*.8,1.);
  U(r,length((p-vec3(0,-2.1,.13))*vec3(1,.8,1.5))-.14,6.);
  U(r,length((p-vec3(0,-2.1,-.13))*vec3(1,.8,1.5))-.14,6.);

  // Grip & collars
  vec3 h=p-vec3(0,-3.05,0);h.xz*=vec2(1.,1.18);
  U(r,wrap(h,.145,.82,4.8),4.);
  U(r,cyl(p-vec3(0,-2.35,0),.18,.06)-.015,1.);
  U(r,cyl(p-vec3(0,-3.82,0),.175,.06)-.015,1.);

  // Pointed pommel with glowing shard
  vec3 pm=p-vec3(0,-4.14,0);
  float pmd=max(abs(pm.x)+abs(pm.z)-.23,abs(pm.y)-.22)*.7;
  U(r,pmd,2.);
  U(r,coneY(p-vec3(0,-4.42,0),.02,.13,.16),6.);
  return r;
}

// ---------------------------------------------------------------------------
// 1: Soul Slicer — B · Segadora de Oro (hoja ancha ceremonial + gema carmesí)
// ---------------------------------------------------------------------------
vec2 ss_solar(vec3 p){
  vec2 r=vec2(1e3,0);
  float y=p.y+2.1;
  float t=clamp(y/6.35,0.,1.);
  float ax=abs(p.x);
  // Broad ceremonial greatsword tapering slightly toward an ogive tip
  float w=.48-.08*t+.09*smoothstep(.58,.72,t)*smoothstep(.92,.72,t);
  float tip=(6.35-y)*.58;
  w=min(w,tip);
  float th=min((w-ax)*.48,.055+.08*(1.-ax/max(w,.01)));
  // Twin recessed fullers
  float ful=smoothstep(.04,.01,abs(ax-.16))*smoothstep(4.6,3.9,y)*smoothstep(.1,.4,y);
  th-=ful*.04;
  float bl=max(max(ax-w,abs(p.z)-th),-y);
  U(r,bl*.7,1.);

  // Gold spine rib running proud on both faces of blade center
  float rib=max(max(ax-.068,abs(p.z)-(.135-.025*t)),max(-y+.08,y-5.5));
  U(r,rib*.75,3.);

  // Sun-crest bronze crossguard
  vec3 g=p-vec3(0,-2.12,0);
  float gx=abs(g.x);
  g.y+=.12*gx*gx;
  float gd=box(g,vec3(1.25,.13+.05*smoothstep(.7,1.25,gx),.13),.04);
  U(r,gd*.8,3.);
  // Sun rays flaring up alongside blade ricasso
  for(int i=-1;i<=1;i+=2){
    vec3 sp=p-vec3(float(i)*.48,-1.72,0);
    sp.xy=mat2(.86,float(i)*.5,-float(i)*.5,.86)*sp.xy;
    U(r,coneY(sp,.11,.025,.38),3.);
    U(r,length(p-vec3(float(i)*1.24,-2.28,0))-.16,3.);
  }
  U(r,torZ(p-vec3(0,-2.08,0),.32,.08),3.);
  U(r,length((p-vec3(0,-2.08,.11))*vec3(1,1,1.35))-.19,6.);
  U(r,length((p-vec3(0,-2.08,-.11))*vec3(1,1,1.35))-.19,6.);

  // Grip
  vec3 h=p-vec3(0,-3.05,0);h.xz*=vec2(1.,1.12);
  U(r,wrap(h,.155,.80,4.2),5.);
  U(r,tor(p-vec3(0,-2.65,0),.175,.04),3.);
  U(r,tor(p-vec3(0,-3.45,0),.175,.04),3.);
  U(r,cyl(p-vec3(0,-3.84,0),.19,.065)-.015,3.);

  // Sun-disk pommel
  U(r,max(length(p.xy-vec2(0,-4.16))-.28,abs(p.z)-.14)*.75,3.);
  U(r,length((p-vec3(0,-4.16,.10))*vec3(1,1,1.5))-.135,6.);
  U(r,length((p-vec3(0,-4.16,-.10))*vec3(1,1,1.5))-.135,6.);
  return r;
}

// ---------------------------------------------------------------------------
// 2: Soul Slicer — C · Filo de Obsidiana (hoja dentada + grietas violeta)
// ---------------------------------------------------------------------------
vec2 ss_obsidiana(vec3 p){
  vec2 r=vec2(1e3,0);
  float y=p.y+2.05;
  float t=clamp(y/6.25,0.,1.);
  // Slight wicked curve
  float cx=.14*sin(t*PI*1.15);
  float lx=p.x-cx;
  float leftW=.44-.12*t;
  float saw=.09*max(0.,sin(y*3.2)) * smoothstep(.3,.9,y) * smoothstep(5.6,4.6,y);
  float rightW=.30+.05*t+saw;
  float tip=(6.25-y)*.5;
  leftW=min(leftW,tip); rightW=min(rightW,tip);
  float d2=max(-lx-leftW,lx-rightW);
  float dep=max(-d2,0.);
  float th=min(dep*.42,.05+.09*(1.-smoothstep(0.,.45,abs(lx))));
  float bl=max(max(d2,abs(p.z)-th),-y);
  U(r,bl*.7,2.);

  // Glowing amethyst seam inside blade
  float sx=lx-.05*sin(y*4.5);
  float core=max(max(abs(sx)-.048,abs(p.z)-(th+.008)),max(-y+.25,y-5.45));
  U(r,core*.75,6.);

  // Horned dark-iron guard
  vec3 g=p-vec3(0,-2.1,0);
  float gx=abs(g.x);
  g.y-=.42*pow(clamp(gx/1.15,0.,1.),1.55);
  float gd=box(g,vec3(1.15,.11+.08*smoothstep(.35,0.,gx),.13),.04);
  U(r,gd*.78,2.);
  // Down-curving fangs
  for(int i=-1;i<=1;i+=2){
    vec3 fp=p-vec3(float(i)*.42,-2.35,0);
    fp.xy=mat2(.85,-float(i)*.52,float(i)*.52,.85)*fp.xy;
    U(r,coneY(fp,.02,.10,.30),2.);
  }
  U(r,length((p-vec3(0,-2.05,.12))*vec3(1,1,1.3))-.18,6.);
  U(r,length((p-vec3(0,-2.05,-.12))*vec3(1,1,1.3))-.18,6.);

  // Grip
  vec3 h=p-vec3(0,-3.02,0);h.xz*=vec2(1.,1.15);
  U(r,wrap(h,.155,.78,5.0),4.);
  U(r,cyl(p-vec3(0,-2.3,0),.19,.055)-.01,3.);
  U(r,cyl(p-vec3(0,-3.76,0),.19,.055)-.01,3.);

  // Clawed pommel holding glowing violet sphere
  vec3 pm=p-vec3(0,-4.15,0);
  U(r,length(pm)-.175,6.);
  for(int i=0;i<4;i++){
    float a=float(i)*PI*.5+.4;
    vec3 cp=pm;
    cp.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*cp.xz;
    cp.x-=.2;
    cp.x+=.35*(cp.y+.05)*(cp.y+.05);
    U(r,max(length(cp.xz)-.048,abs(cp.y+.04)-.26)*.75,2.);
  }
  return r;
}

// ---------------------------------------------------------------------------
// 3: Storm hammer — A · Yunque Celeste (cabeza octagonal + bandas bronce)
// ---------------------------------------------------------------------------
vec2 sh_yunque(vec3 p){
  vec2 r=vec2(1e3,0);
  vec3 q=p-vec3(0,2.75,0);
  vec3 a=abs(q);
  float dent=.03*smoothstep(.58,.82,fbm(q*2.9));
  float d=box(q,vec3(1.52,.78,.72),.05);
  d=max(d,(a.x+a.y-2.02)*.707);
  d=max(d,(a.x+a.z-1.94)*.707);
  d=max(d,(a.y+a.z-1.26)*.707);
  // Subtle recessed waist
  float waist=box(q,vec3(.55,.85,.85),.02);
  d=min(d+dent,waist*.8);
  U(r,d*.7,1.);

  // Bronze collar straps wrapping the hammer head
  for(int i=-1;i<=1;i+=2){
    vec3 bp=q-vec3(float(i)*.72,0,0);
    vec3 ba=abs(bp);
    float band=max(box(bp,vec3(.13,.84,.78),.03),(ba.y+ba.z-1.36)*.707);
    U(r,band*.78,3.);
    for(int j=-1;j<=1;j++){
      U(r,length(bp-vec3(0,float(j)*.36,.77))-.06,3.);
      U(r,length(bp-vec3(0,float(j)*.36,-.77))-.06,3.);
    }
  }
  // Top storm finial
  U(r,coneY(p-vec3(0,3.82,0),.24,.03,.32),3.);
  U(r,length(p-vec3(0,3.72,0))-.15,6.);

  // Thick haft + iron langets
  U(r,cyl(p-vec3(0,-.55,0),.175+.01*sin(p.y*2.),3.25)*.88,5.);
  U(r,box(vec3(p.x,p.y-1.35,abs(p.z)-.18),vec3(.095,.82,.04),.02),2.);
  U(r,cyl(p-vec3(0,1.95,0),.26,.11)-.02,3.);
  U(r,cyl(p-vec3(0,.55,0),.22,.06)-.015,3.);
  U(r,wrap(p-vec3(0,-2.1,0),.215,1.25,3.2),4.);
  U(r,cyl(p-vec3(0,-.8,0),.235,.06)-.015,3.);
  U(r,cyl(p-vec3(0,-3.42,0),.245,.075)-.015,3.);

  // Octagonal buttcap
  vec3 k=p-vec3(0,-3.85,0);
  float kd=max(box(k,vec3(.31,.30,.31),.03),(abs(k.x)+abs(k.y)-.44)*.707);
  U(r,kd*.8,1.);
  return r;
}

// ---------------------------------------------------------------------------
// 4: Storm hammer — B · Maza de Tempestad (doble tambor + esfera eléctrica)
// ---------------------------------------------------------------------------
vec2 sh_tempestad(vec3 p){
  vec2 r=vec2(1e3,0);
  vec3 q=p-vec3(0,2.72,0);
  // Central glowing electric orb trapped in a bronze cage
  U(r,length(q)-.52,6.);
  // 4 curved bronze ribs cradling the orb
  for(int i=0;i<4;i++){
    float ang=float(i)*PI*.5+PI*.25;
    vec3 rp=q;
    rp.yz=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*rp.yz;
    float rib=max(abs(length(rp.xy)-.68)-.07,abs(rp.z)-.065);
    U(r,rib*.75,3.);
  }
  // Twin cylindrical storm drums flanking left and right
  for(int i=-1;i<=1;i+=2){
    vec3 dp=q-vec3(float(i)*1.08,0,0);
    float dr=cylX(dp,.68,.44)-.04;
    U(r,dr*.78,2.);
    // Bronze rim rings on each drum
    U(r,cylX(dp-vec3(float(i)*.34,0,0),.74,.08)-.02,3.);
    U(r,cylX(dp-vec3(-float(i)*.34,0,0),.72,.08)-.02,3.);
    // Striking domed face cap
    U(r,length((dp-vec3(float(i)*.48,0,0))*vec3(1.8,1,1))-.44,1.);
    // Fin spikes on drum rim
    for(int j=0;j<4;j++){
      float a=float(j)*PI*.5;
      vec3 fp=dp-vec3(0,cos(a)*.74,sin(a)*.74);
      U(r,box(fp,vec3(.24,.09,.09),.02),1.);
    }
  }
  // Top lightning spike
  U(r,coneY(p-vec3(0,3.62,0),.18,.02,.46),1.);

  // Haft socket
  U(r,cyl(p-vec3(0,1.92,0),.28,.22)-.02,3.);
  U(r,cyl(p-vec3(0,-.55,0),.175,3.2)*.9,5.);
  U(r,wrap(p-vec3(0,-2.05,0),.215,1.25,3.4),4.);
  U(r,cyl(p-vec3(0,-.75,0),.24,.06)-.015,3.);
  U(r,cyl(p-vec3(0,-3.38,0),.25,.075)-.015,3.);
  U(r,coneY(p-vec3(0,-3.82,0),.03,.28,.34),2.);
  return r;
}

// ---------------------------------------------------------------------------
// 5: Storm hammer — C · Martillo de Viento Negro (piramidal + púa dorada)
// ---------------------------------------------------------------------------
vec2 sh_viento(vec3 p){
  vec2 r=vec2(1e3,0);
  vec3 q=p-vec3(0,2.78,0);
  vec3 a=abs(q);
  // Angular diamond/beveled dark iron striking head
  float wing=max(box(q,vec3(1.62,.76,.62),.04),(a.y+a.z-.98)*.707);
  // Taper top & bottom inward slightly like a battle pick-hammer
  wing=max(wing,(a.y-.68+a.x*.08));
  float center=box(q,vec3(.68,.92,.76),.04);
  U(r,smin(wing,center,.14)*.75,2.);

  // Gold chevron plates on front and back
  for(int s=-1;s<=1;s+=2){
    vec3 cp=q-vec3(0,0,float(s)*.68);
    float ch=box(vec3(cp.x,cp.y-.18*abs(cp.x),cp.z),vec3(.88,.11,.06),.02);
    U(r,ch*.8,3.);
    float ch2=box(vec3(cp.x,cp.y+.18*abs(cp.x),cp.z),vec3(.88,.11,.06),.02);
    U(r,ch2*.8,3.);
  }
  // Striking face gold plates
  for(int s=-1;s<=1;s+=2){
    U(r,box(q-vec3(float(s)*1.60,0,0),vec3(.09,.48,.42),.03),3.);
  }
  // Tall lightning-rod spire on top
  U(r,coneY(p-vec3(0,4.05,0),.24,.025,.60),3.);
  U(r,tor(p-vec3(0,3.62,0),.22,.055),6.);

  // Dark haft with diagonal gold bands
  U(r,cyl(p-vec3(0,-.55,0),.175,3.2)*.9,5.);
  U(r,cyl(p-vec3(0,1.72,0),.26,.14)-.02,3.);
  U(r,wrap(p-vec3(0,-1.95,0),.21,1.3,3.0),4.);
  U(r,cyl(p-vec3(0,-.62,0),.24,.06)-.015,3.);
  U(r,cyl(p-vec3(0,-3.32,0),.25,.08)-.015,3.);
  U(r,coneY(p-vec3(0,-3.76,0),.04,.27,.36),3.);
  return r;
}

// ---------------------------------------------------------------------------
// 6: Soul Piercer — A · Arco de Hueso Pálido (marfil tallado + gema cian)
// ---------------------------------------------------------------------------
vec2 sp_hueso(vec3 p){
  vec2 r=vec2(1e3,0);
  float ay=abs(p.y);
  float u=clamp(ay/4.05,0.,1.);
  // Swept recurve bone profile
  float cx=-.78+2.45*pow(u,1.95)-1.50*pow(u,6.2);
  float dx=(2.45*1.95*pow(max(u,.001),.95)-1.50*6.2*pow(max(u,.001),5.2))/4.05;
  float cs=1./sqrt(1.+dx*dx);
  float s=(p.x-cx)*cs;
  float tw=mix(.19,.075,u)+.06*smoothstep(.15,.0,u)+.05*sin(u*PI*5.)*(1.-u*.5);
  float zw=mix(.17,.085,u)+.10*smoothstep(.12,.38,u)*smoothstep(1.,.5,u);
  vec2 e=vec2(s/tw,p.z/zw);
  float d=(length(e)-1.)*min(tw,zw);
  d=max(d,ay-4.05);
  U(r,d*.7,8.);

  // Dorsal carved bone spines along upper & lower limbs
  for(int i=1;i<=4;i++){
    float ui=.18+float(i)*.16;
    float yi=ui*4.05;
    float xi=-.78+2.45*pow(ui,1.95)-1.50*pow(ui,6.2);
    vec3 bp=vec3(p.x-(xi-.19),ay-yi,p.z);
    bp.xy=mat2(.7,.7,-.7,.7)*bp.xy;
    U(r,coneY(bp,.10,.02,.20),8.);
  }

  // Grip leather wrap aligned to bow riser + central cyan soul gem
  U(r,wrap(p-vec3(-.78,0,0),.20,.56,4.2),4.);
  U(r,length((p-vec3(-.98,0,0))*vec3(1.4,1,1))-.16,6.);
  U(r,torZ(p-vec3(-.80,0,0),.23,.05),2.);

  // String
  float sx=-.78+2.45*pow(.92,1.95)-1.50*pow(.92,6.2)+.06;
  U(r,max(length(vec2(p.x-sx,p.z))-.028,ay-3.75),7.);
  U(r,max(length(vec2(p.x-sx,p.z))-.044,ay-.22),4.);
  return r;
}

// ---------------------------------------------------------------------------
// 7: Soul Piercer — B · Recurvo Elfo-Ámbar (laca esmeralda + oro)
// ---------------------------------------------------------------------------
vec2 sp_elfico(vec3 p){
  vec2 r=vec2(1e3,0);
  float ay=abs(p.y);
  float u=clamp(ay/4.1,0.,1.);
  float cx=-.82+2.35*pow(u,2.15)-1.25*pow(u,6.8);
  float dx=(2.35*2.15*pow(max(u,.001),1.15)-1.25*6.8*pow(max(u,.001),5.8))/4.1;
  float cs=1./sqrt(1.+dx*dx);
  float s=(p.x-cx)*cs;
  float tw=mix(.17,.065,u)+.08*smoothstep(.25,.0,u);
  float zw=mix(.15,.08,u)+.14*smoothstep(.1,.38,u)*smoothstep(1.,.45,u);
  vec2 e=vec2(s/tw,p.z/zw);
  float l=pow(pow(abs(e.x),2.4)+pow(abs(e.y),2.4),1./2.4);
  float d=(l-1.)*min(tw,zw);
  d=max(d,ay-4.1);
  // Gold tip caps & lacquered body
  float mat=u>.86?3.:(s<-.01?9.:3.);
  U(r,d*.7,mat);

  // Ornate gold ferrules along the limbs
  for(int i=0;i<3;i++){
    float c=i==0?.68:i==1?1.85:3.0;
    float dd=max(d-.03,abs(ay-c)-.11)*.65;
    U(r,dd,3.);
  }
  // Golden leaf-guard in front of riser
  vec3 gp=p-vec3(-1.02,0,0);
  U(r,box(gp,vec3(.07,.48,.16),.04)*.8,3.);
  U(r,length((p-vec3(-1.06,0,0))*vec3(1.4,1,1))-.14,6.);

  // Cord-wrapped grip
  float f=fract(p.y*5.2+atan(p.z/zw,s/tw)/(2.*PI));
  U(r,max(d-.03-.03*f+.03*smoothstep(.9,1.,f),ay-.54)*.65,4.);

  // String
  float sx=-.82+2.35*pow(.91,2.15)-1.25*pow(.91,6.8)+.06;
  U(r,max(length(vec2(p.x-sx,p.z))-.026,ay-3.75),7.);
  U(r,max(length(vec2(p.x-sx,p.z))-.04,ay-.22),3.);
  return r;
}

// ---------------------------------------------------------------------------
// 8: Soul Piercer — C · Arco de Ceniza Violeta (hierro negro + filo + amatista)
// ---------------------------------------------------------------------------
vec2 sp_ceniza(vec3 p){
  vec2 r=vec2(1e3,0);
  float ay=abs(p.y);
  float u=clamp(ay/4.05,0.,1.);
  // Sharper angular warbow curve
  float cx=-.86+2.50*pow(u,1.75)-1.45*pow(u,5.2);
  float dx=(2.50*1.75*pow(max(u,.001),.75)-1.45*5.2*pow(max(u,.001),4.2))/4.05;
  float cs=1./sqrt(1.+dx*dx);
  float s=(p.x-cx)*cs;
  float tw=mix(.20,.085,u)+.08*smoothstep(.12,.0,u);
  float zw=mix(.17,.08,u)+.11*smoothstep(.1,.35,u)*smoothstep(1.,.48,u);
  float d=(max(abs(s)/tw,abs(p.z)/zw)-1.)*min(tw,zw);
  d=max(d,ay-4.05);
  U(r,d*.7,2.);

  // Outer steel cutting edge on the bow back
  float backEdge=max(max(abs(s+.14)-.045,abs(p.z)-.035),max(ay-3.7,.5-ay));
  U(r,backEdge*.72,1.);

  // Glowing amethyst rune seam along belly
  float seam=max(max(abs(s-.10)-.032,abs(p.z)-.055),max(ay-3.4,.55-ay));
  U(r,seam*.75,6.);

  // Crimson grip wrap aligned to bow riser
  U(r,wrap(p-vec3(-.86,0,0),.205,.52,4.4),9.);
  U(r,cyl(p-vec3(-.85,.56,0),.22,.06)-.015,1.);
  U(r,cyl(p-vec3(-.85,-.56,0),.22,.06)-.015,1.);

  // Heavy hooked steel nock tips
  vec3 tp=vec3(p.x-cx,ay-3.95,p.z);
  U(r,coneY(vec3(tp.x+.12,tp.y,tp.z),.10,.02,.25),1.);

  // Taut string
  float sx=-.86+2.50*pow(.92,1.75)-1.45*pow(.92,5.2)+.06;
  U(r,max(length(vec2(p.x-sx,p.z))-.028,ay-3.74),7.);
  U(r,max(length(vec2(p.x-sx,p.z))-.044,ay-.22),1.);
  return r;
}

vec2 map(vec3 p){
  if(W==0)return ss_espectral(p);
  if(W==1)return ss_solar(p);
  if(W==2)return ss_obsidiana(p);
  if(W==3)return sh_yunque(p);
  if(W==4)return sh_tempestad(p);
  if(W==5)return sh_viento(p);
  if(W==6)return sp_hueso(p);
  if(W==7)return sp_elfico(p);
  return sp_ceniza(p);
}

vec3 nrm(vec3 p){
  vec2 e=vec2(.0012,-.0012);
  return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);
}

float hgt(vec3 p,float m){
  if(m<1.5)return .010*fbm(p*vec3(2.,1.3,2.))+.0007*ns(p*vec3(6.,65.,6.));
  if(m<2.5)return .022*fbm(p*3.)+.007*fbm(p*12.);
  if(m<3.5)return .014*fbm(p*7.)+.003*ns(p*38.);
  if(m<4.5)return .02*fbm(p*11.)+.005*ns(p*52.);
  if(m<5.5)return .034*fbm(p*vec3(11.,1.1,11.))+.015*ns(p*vec3(36.,2.5,36.));
  if(m<6.5)return .012*fbm(p*4.);
  if(m<7.5)return .004*ns(p*50.);
  if(m<8.5)return .013*fbm(p*vec3(14.,1.5,14.));
  return .005*fbm(p*6.);
}

vec3 env(vec3 d){
  vec3 c=mix(vec3(.024,.024,.032),vec3(.13,.14,.18),smoothstep(-.6,1.,d.y));
  c+=smoothstep(.72,.93,dot(d,normalize(vec3(-.62,.52,.6))))*vec3(6.8,6.2,5.5);
  c+=smoothstep(.80,.95,dot(d,normalize(vec3(.93,.15,.12))))*vec3(3.4,4.0,5.2);
  c+=smoothstep(.55,1.,dot(d,normalize(vec3(.35,-.25,.95))))*vec3(.45,.45,.50);
  c+=smoothstep(.80,.97,dot(d,normalize(vec3(.1,.95,.4))))*vec3(2.2);
  return c;
}

void main(){
  ivec2 ip=ivec2(gl_FragCoord.xy);
  sd=uint(ip.x)*1973u+uint(ip.y)*9277u+uint(frame)*26699u+1u;rnd();rnd();
  vec2 uv=(gl_FragCoord.xy+(mode==0?vec2(rnd(),rnd())-.5:vec2(0))-.5*res)/res.y*span-off;
  {float a=cos(rotZ),b=sin(rotZ);uv=vec2(a*uv.x+b*uv.y,-b*uv.x+a*uv.y);}
  float c=cos(rotY),s=sin(rotY);mat3 M=mat3(c,0,s,0,1,0,-s,0,c);
  vec3 ro=M*vec3(uv,3.),rd=M*vec3(0,0,-1);
  vec3 L=vec3(0),T=vec3(1);float alpha=0.;
  for(int b=0;b<3;b++){
    float t=0.,m=0.;bool hit=false;
    for(int i=0;i<150;i++){
      vec3 p=ro+rd*t;
      vec2 h=map(p);
      if(h.x<.0009){hit=true;m=h.y;break;}
      t+=h.x;
      if(t>9.||(abs(p.x)>2.6&&p.x*rd.x>0.))break;
    }
    if(!hit){
      if(b>0){
        vec3 q=transpose(M)*rd;
        float a=cos(rotZ),bb=sin(rotZ);
        q.xy=vec2(a*q.x-bb*q.y,bb*q.x+a*q.y);
        L+=T*env(q);
      }
      break;
    }
    if(b==0)alpha=1.;
    vec3 p=ro+rd*t;vec3 n=nrm(p);vec3 gn=n;
    float thin=smoothstep(.55,.95,clamp(-map(p-n*.07).x/.05,0.,1.));
    float edge=1.-thin;
    float occ=clamp(map(p+n*.13).x/.09,0.,1.);
    float h0=hgt(p,m),e=.004;
    vec3 g=vec3(hgt(p+vec3(e,0,0),m),hgt(p+vec3(0,e,0),m),hgt(p+vec3(0,0,e),m))-h0;g/=e;
    n=normalize(n-(g-dot(g,n)*n)*.75);
    if(dot(n,rd)>0.)n=normalize(n-1.05*dot(n,rd)*rd);
    float N1=fbm(p*2.3+3.),N2=fbm(p*8.+9.);
    vec3 al=vec3(.5),em=vec3(0);float ro_=.4;bool met=true;
    float grime=(1.-occ)*.8;

    if(m<1.5){
      al=vec3(.62,.63,.66);
      if(W==0)al=vec3(.58,.68,.74);
      if(W==1)al=vec3(.68,.64,.58);
      if(W==3)al=vec3(.56,.62,.68);
      ro_=.2+.22*N1+.12*N2;
      al*=mix(1.,.62,smoothstep(.52,.72,N1*.6+N2*.5)*.7);
      al=mix(al,vec3(.14,.12,.11),grime*.7);
      // Lightning veins on Storm Hammer A steel head
      if(W==3&&p.y>1.9){
        vec3 q=p-vec3(0,2.75,0);
        vec3 wv=q+.22*vec3(fbm(q*2.5),fbm(q*2.5+5.),fbm(q*2.5+9.));
        float l1=abs(fbm(wv*2.1+1.3)-.47);
        float li=smoothstep(.016,0.,l1);
        em=vec3(.25,.68,1.)*li*2.8+vec3(.08,.28,.65)*smoothstep(.07,0.,l1)*.38;
      }
    }else if(m<2.5){
      al=vec3(.16,.155,.17)*(.65+.85*N2);
      ro_=.36+.24*N1;
      float w=smoothstep(.35,.9,edge+N2*.3-.1);
      al=mix(al,vec3(.52,.50,.55),w*.78);
      ro_=mix(ro_,.26,w);
      al=mix(al,vec3(.04,.035,.04),grime*.7);
      // Subtle amber storm cracks on Storm Hammer C
      if(W==5&&p.y>2.0){
        vec3 q=p-vec3(0,2.78,0);
        vec3 wv=q+.2*vec3(fbm(q*2.8),fbm(q*2.8+4.),fbm(q*2.8+8.));
        float l1=abs(fbm(wv*2.4+2.1)-.47);
        float li=smoothstep(.016,0.,l1);
        em=vec3(1.,.62,.12)*li*2.8+vec3(.65,.22,.02)*smoothstep(.07,0.,l1)*.35;
      }
      // Faint violet sheen veins on Soul Slicer C
      if(W==2&&p.y>-1.9){
        float l1=abs(fbm(p*2.6+1.1)-.48);
        float li=smoothstep(.015,0.,l1)*smoothstep(-1.8,-.5,p.y);
        em=vec3(.68,.18,1.)*li*1.8;
      }
    }else if(m<3.5){
      al=mix(vec3(.64,.44,.18),vec3(.86,.66,.34),edge);
      al*=.68+.48*N2;ro_=.26+.22*N1;
      al=mix(al,vec3(.09,.06,.03),clamp(grime*.85,0.,1.));
    }else if(m<4.5){
      met=false;
      al=mix(vec3(.06,.03,.02),vec3(.18,.09,.05),N2);
      if(W==0||W==3||W==6)al*=vec3(.75,.82,.92);
      al=mix(al,vec3(.24,.14,.09),edge*.45);
      al*=1.-grime*.55;ro_=.5;
    }else if(m<5.5){
      met=false;
      float gr=fbm(p*vec3(13.,1.,13.));
      al=mix(vec3(.06,.03,.016),vec3(.26,.14,.07),smoothstep(.3,.7,gr));
      al=mix(al,vec3(.32,.18,.10),edge*.28);
      al*=1.-grime*.55;ro_=.48;
    }else if(m<6.5){
      met=false;ro_=.08;
      float v=.55+.45*fbm(p*vec3(3.5,2.2,3.5)+1.);
      if(W==0||W==6){
        al=vec3(.05,.25,.30);em=vec3(.12,.92,.98)*pow(v,1.4)*2.4;
      }else if(W==1){
        al=vec3(.35,.04,.04);em=vec3(1.,.18,.14)*pow(v,1.3)*2.5;
      }else if(W==2||W==8){
        al=vec3(.20,.05,.32);em=vec3(.78,.24,1.)*pow(v,1.3)*2.6;
      }else if(W==3||W==4){
        al=vec3(.05,.18,.38);em=vec3(.24,.70,1.)*pow(v,1.2)*2.9;
      }else{
        al=vec3(.35,.22,.03);em=vec3(1.,.72,.16)*pow(v,1.2)*2.7;
      }
    }else if(m<7.5){
      met=false;al=vec3(.48,.42,.34)*(.65+.5*N2);ro_=.65;
    }else if(m<8.5){
      met=false;
      float v=fbm(p*vec3(14.,1.5,14.));
      al=mix(vec3(.36,.32,.25),vec3(.82,.77,.65),smoothstep(.25,.75,v));
      al=mix(al,vec3(.18,.16,.13),grime*.75);
      ro_=.32;
    }else{
      met=false;
      if(W==7){
        // Emerald elf lacquer
        al=mix(vec3(.03,.16,.10),vec3(.09,.36,.22),N1);
        ro_=.22+.2*N2;
      }else{
        // Crimson ash wrap
        al=mix(vec3(.22,.025,.03),vec3(.42,.06,.05),N1);
        ro_=.45;
      }
      al*=1.-grime*.5;
    }

    if(mode==1){o=vec4((transpose(M)*gn).xy,t,1.);return;}
    if(mode==2){o=vec4(al,m+min(.9,dot(em,vec3(.25))));return;}
    L+=T*em;
    ro_=clamp(ro_,.05,1.);float a2=ro_*ro_;a2*=a2;float r1=rnd(),r2=rnd();
    vec3 up=abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0);vec3 tx=normalize(cross(up,n)),ty=cross(n,tx);
    float ct=sqrt((1.-r1)/(1.+(a2-1.)*r1)),st_=sqrt(max(0.,1.-ct*ct));
    vec3 H=normalize((tx*cos(2.*PI*r2)+ty*sin(2.*PI*r2))*st_+n*ct);
    float vh=max(dot(-rd,H),0.);float fr=pow(1.-vh,5.);vec3 nd;
    if(met){nd=reflect(rd,H);T*=al+(1.-al)*fr;if(dot(nd,n)<0.)nd=normalize(nd-2.*dot(nd,n)*n);}
    else{
      float F=.045+.955*fr*(1.-ro_*.6);
      if(rnd()<F){nd=reflect(rd,H);if(dot(nd,n)<0.)nd=normalize(nd-2.*dot(nd,n)*n);}
      else{float q=sqrt(r1);nd=normalize((tx*cos(2.*PI*r2)+ty*sin(2.*PI*r2))*q+n*sqrt(1.-r1));T*=al;}
    }
    ro=p+n*.006;rd=nd;
  }
  if(mode>0){o=vec4(0);return;}
  L=min(L,vec3(9.));
  o=texelFetch(prev,ip,0)+vec4(L*alpha,alpha);
}
