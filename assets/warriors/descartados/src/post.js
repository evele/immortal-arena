// Filtros por estilo. f={w,h,col(premult lineal),a,n(nx,ny,t,hit),m(albedo,mat+emision)}
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const hs=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
const fb=(x,y,o=5)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);x=x*2.03+13.7;y=y*2.03+5.1;a*=.5}return s};
const lum=(r,g,b)=>.3*r+.59*g+.11*b;
const aces=c=>Math.pow(cl(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14)),1/2.2);
function tone(f,ex){const n=f.w*f.h,o=new Float32Array(n*4);for(let i=0;i<n;i++){const a=f.col[i*4+3];if(a>0)for(let k=0;k<3;k++)o[i*4+k]=aces(f.col[i*4+k]/a*ex)*a;o[i*4+3]=a}return o}
function kuwahara(s,w,h,R,q=8){const o=new Float32Array(s.length),off=[];
 for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const d=Math.hypot(x,y);if(d>R+.3)continue;const g=Math.exp(-d*d/(R*R*.7));if(!x&&!y){for(let k=0;k<8;k++)off.push([0,0,k,g]);continue}
  let a=(Math.atan2(y,x)/(Math.PI/4)+8)%8;off.push([x,y,Math.floor(a)%8,g])}
 const S=new Float64Array(8*7);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(s[i+3]<=0)continue;S.fill(0);
  for(const[dx,dy,k,g]of off){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const j=(Y*w+X)*4,a=s[j+3];if(a<=0)continue;const b=k*7,r=s[j]/a,gg=s[j+1]/a,bb=s[j+2]/a,l=lum(r,gg,bb),W=g*a;S[b]+=W;S[b+1]+=r*W;S[b+2]+=gg*W;S[b+3]+=bb*W;S[b+4]+=l*W;S[b+5]+=l*l*W}
  let T=0,r=0,g=0,b=0;for(let k=0;k<8;k++){const c=k*7,W=S[c];if(W<=1e-4)continue;const m=S[c+4]/W,v=Math.sqrt(Math.max(0,S[c+5]/W-m*m)),wt=Math.pow(1/(1e-2+v),q)*Math.min(1,W);T+=wt;r+=wt*S[c+1]/W;g+=wt*S[c+2]/W;b+=wt*S[c+3]/W}
  const a=s[i+3];o[i]=r/T*a;o[i+1]=g/T*a;o[i+2]=b/T*a;o[i+3]=a}return o}
// lineas: silueta, cambio de material, quiebre de normal o profundidad
function edges(f,d){const{w,h}=f,e=new Float32Array(w*h);for(let y=d;y<h-d;y++)for(let x=d;x<w-d;x++){const i=y*w+x;let v=0;for(const j of[i+d,i+d*w]){const a=i*4,b=j*4,A=f.n[a+3]>0,B=f.n[b+3]>0;if(!A&&!B)continue;if(A!==B){v=1;continue}
  const dn=Math.hypot(f.n[a]-f.n[b],f.n[a+1]-f.n[b+1]),dt=Math.abs(f.n[a+2]-f.n[b+2]);v=Math.max(v,ss(.35,.9,dn),ss(.06,.16,dt),Math.floor(f.m[a+3])!==Math.floor(f.m[b+3])?.85:0)}e[i]=v}return e}
function blur(e,w,h,r){let s=e;for(let p=0;p<2;p++)for(const[dx,W,H,st,ln]of[[1,w,h,1,w],[w,h,w,w,1]]){const o=new Float32Array(w*h);for(let l=0;l<H;l++){let b=l*ln,c=0;for(let i=-r;i<W+r;i++){if(i+r<W)c+=s[b+(i+r)*st];if(i-r-1>=0)c-=s[b+(i-r-1)*st];if(i>=0&&i<W)o[b+i*st]=c/(2*r+1)}}s=o}return s}
function toCanvas(p,w,h){const c=new OffscreenCanvas(w,h),x=c.getContext('2d'),d=x.createImageData(w,h);for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=(y*w+X)*4,j=((h-1-y)*w+X)*4,a=p[i+3];if(a>0){for(let k=0;k<3;k++)d.data[j+k]=cl(p[i+k]/a)*255;d.data[j+3]=cl(a)*255}}x.putImageData(d,0,0);return c}
function paint(f,ex,R,line,sat){const{w,h}=f;let s=tone(f,ex);
 // desvio de pincel
 const o=new Float32Array(s.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(s[i+3]<=0)continue;const u=cl(Math.round(x+(vn(x/9,y/9)-.5)*3),0,w-1),v=cl(Math.round(y+(vn(x/9+50,y/9)-.5)*3),0,h-1);let j=(v*w+u)*4;if(s[j+3]<.99)j=i;const a=s[i+3],b=s[j+3];for(let k=0;k<3;k++)o[i+k]=s[j+k]/b*a;o[i+3]=a}
 s=kuwahara(o,w,h,R);const e=blur(edges(f,2),w,h,1);
 for(let i=0;i<w*h;i++){const a=s[i*4+3];if(a<=0)continue;let c=[s[i*4]/a,s[i*4+1]/a,s[i*4+2]/a],l=lum(...c);const x=i%w,y=i/w|0,st=(fb(x/40+y/70,y/5-x/7,3)-.44)*.13,lk=1-line*cl(e[i]*1.3);
  c=c.map((v,k)=>{v=l+(v-l)*sat;v=v+(v*v*(3-2*v)-v)*.55;v+=st*(.4+l);v+=[-.012,-.004,.028][k]*(1-l);return cl(v)*lk+[.05,.03,.04][k]*(1-lk)});for(let k=0;k<3;k++)s[i*4+k]=c[k]*a}
 return s}
function outline(s,w,h,r,c){const A=new Float32Array(w*h);for(let i=0;i<w*h;i++)A[i]=s[i*4+3];const B=blur(A,w,h,r);for(let i=0;i<w*h;i++){const x=i%w,y=i/w|0,a=A[i],t=.1+.22*vn(x/22,y/22),o=ss(t,t+.12,B[i]);if(o>a){const add=o*(1-a);for(let k=0;k<3;k++)s[i*4+k]+=c[k]*add;s[i*4+3]=a+add}}return s}
const RAMP={1:'2b2f45 4a5572 7787a0 a9bbc6 dfe9e6',2:'1f1d2b 37364a 565a6e 80869a b4bcc4',3:'3d2030 7a4230 b5763a e0ad52 f8e08c',4:'25161f 43242a 6a3a32 8f563f b57f55',5:'2c1a22 4f2e2c 7a4b36 a56f47 cf9f68',6:'0d2b3f 13586a 1f9490 57d0b0 c8f7da',7:'4a3a3c 7d6656 ab9474 d3c199 efe6c4',8:'2e2026 5a3f36 8e6b4c c29f6e eadbaa',9:'2e0c1c 5c1226 921e2e c63c38 ee7a58'};
const EM={1:'8a1c1c d8431f f58a24 ffd050 fff3b8',2:'23408c 3d7fd6 74c4f5 c5f0ff ffffff',5:'13586a 1f9490 57d0b0 8fe8c8 c8f7da'};
const hx=s=>s.split(' ').map(v=>[0,2,4].map(i=>parseInt(v.slice(i,i+2),16)/255));
function pixel(f,id,ex,N){const{w,h}=f,s=tone(f,ex),k=h/N,W=Math.round(w/k),g=[];
 for(let y=0;y<N;y++)for(let x=0;x<W;x++){const cnt={},L={};let em=0,cov=0,t=0;for(let v=Math.floor(y*k);v<(y+1)*k&&v<h;v++)for(let u=Math.floor(x*k);u<(x+1)*k&&u<w;u++){t++;const i=(v*w+u)*4;if(f.n[i+3]<=0||s[i+3]<=0)continue;cov++;const q=f.m[i+3],m=Math.floor(q+1e-3);cnt[m]=(cnt[m]||0)+1;L[m]=(L[m]||0)+lum(s[i],s[i+1],s[i+2])/s[i+3];em+=q-m}
  const ks=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);const m=+ks[0];g.push(cov/t>(m===7?.12:.42)?{m,l:L[m]/cnt[m],e:em/cov}:null)}
 const by={};g.forEach(c=>c&&(by[c.m]??=[]).push(c.l));for(const m in by){by[m].sort((a,b)=>a-b)}
 const o=new Float32Array((W+2)*(N+2)*4),at=(x,y)=>x<0||y<0||x>=W||y>=N?null:g[y*W+x];
 for(let y=-1;y<=N;y++)for(let x=-1;x<=W;x++){const c=at(x,y),i=((y+1)*(W+2)+x+1)*4;let col;
  if(c){const b=by[c.m],lo=b[b.length*.04|0],hi=b[b.length*.96|0];let l=hi-lo>.03?(c.l-lo)/(hi-lo)*4.2:2;const dn=at(x,y-1),rt=at(x+1,y),up=at(x,y+1),lf=at(x-1,y);if(!dn||!rt||(dn.m!==c.m))l-=.9;if((!up||!lf)&&c.m!==7)l+=.7;l=cl(Math.round(l),0,4);
   let R=RAMP[c.m];if(c.m===6&&id===0)R='3a0d22 7a1230 b8243a ee5a50 ffb09a';if(EM[id]&&c.m!==6&&c.e>(id===2?.13:.09)){R=EM[id];l=cl(Math.round((c.e-.05)*(id===2?9:5)),0,4)}col=hx(R)[l]}
  else if(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1))col=[.075,.06,.1];
  if(col){o[i]=col[0];o[i+1]=col[1];o[i+2]=col[2];o[i+3]=1}}
 return toCanvas(o,W+2,N+2)}
function grimoire(f,ex,id){const{w,h}=f,s=kuwahara(tone(f,ex),w,h,4),o=new Float32Array(w*h*4),e1=edges(f,2),e2=blur(e1,w,h,1),A=new Float32Array(w*h);for(let i=0;i<w*h;i++)A[i]=f.n[i*4+3]>0?1:0;const AB=blur(A,w,h,2);
 const hat=(q,sp,c)=>{const v=Math.abs(q/sp-Math.floor(q/sp)-.5)*2;return ss(c+.16,c-.16,v)*ss(.02,.12,c)};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,j=i*4,a=A[i];const wx=(vn(x/30,y/30)-.5)*7,pr=.6+.75*vn(x/13+9,y/13);let ink=ss(.18,.42,e2[i]*pr*1.25);
  const sil=a?1-ss(.62,.98,AB[i]):ss(.12,.3,AB[i]*pr);ink=Math.max(ink,sil);let al=0,c=[0,0,0];
  if(a){const b=s[j+3]||1,l=cl(lum(s[j],s[j+1],s[j+2])/b),dk=1-l,nx=f.n[j],ny=f.n[j+1],bend=nx*nx*16;
   ink=Math.max(ink,hat(x*.45+y*.9+wx+bend,8,cl((dk-.3)*1.05*pr,0,.8)),hat(x*.95-y*.4+wx,8.5,cl((dk-.58)*1.35*pr,0,.75)),hat(y+wx*.6+bend,7,cl((dk-.78)*2.1,0,.8)));
   const q=f.m[j+3],mt=Math.floor(q+1e-3),em=q-mt;const r=s[j]/b,g=s[j+1]/b,bl=s[j+2]/b,mm=Math.max(r,g,bl,.05);const wash=cl(.34+.36*dk+.3*(fb(x/60,y/60,4)-.45),.12,.7);
   const hue=[r,g,bl].map(v=>Math.pow(v/mm,1.15)*(.42+.42*l));al=wash;c=hue.map((v,k)=>v*.8+[.17,.13,.08][k]);if(mt===1||mt===2){c=c.map((v,k)=>v*.75+[.09,.105,.12][k])}
   if(em>.08){const t=cl(em*2.6);al=Math.max(al,.9*t);const E=hx(EM[id]||RAMP[6]),z=E[id===1?(em>.5?2:1):id===2?1:1];c=c.map((v,k)=>v*(1-t)+z[k]*.9*t);ink*=1-.6*t}}
  ink*=.86+.14*vn(x/3,y/3);const O=ink+al*(1-ink);for(let k=0;k<3;k++)o[j+k]=[.125,.085,.065][k]*ink+c[k]*al*(1-ink);o[j+3]=O}
 return toCanvas(o,w,h)}
function parchment(w,h,seed){const c=new OffscreenCanvas(w,h),x=c.getContext('2d'),d=x.createImageData(w,h);for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=(y*w+X)*4,n=fb(X/150+seed,y/150,6),g=fb(X/7,y/2.4+seed,2),st=ss(.6,.72,fb(X/210+seed*3,y/210+4,5)),ed=Math.min(X,y,w-X,h-y)+(n-.5)*70,v=.72+.28*ss(-8,120,ed),k=(.86+(n-.47)*.2+(g-.38)*.07)*v*(1-.05*st);d.data[i]=cl(k*.965)*255;d.data[i+1]=cl(k*.865)*255;d.data[i+2]=cl(k*.68)*255;d.data[i+3]=255}x.putImageData(d,0,0);return c}
function page(f,ex,info,seed){const g=grimoire(f,ex,info.id),W=1000,H=1400,c=parchment(W,H,seed),x=c.getContext('2d');x.globalCompositeOperation='multiply';const hh=1190,ww=hh*f.w/f.h;x.drawImage(g,(W-ww)/2,22,ww,hh);
 x.fillStyle='#2a1a12';x.strokeStyle='#2a1a12';x.textAlign='center';x.font='italic 58px "Palatino Linotype","URW Palladio L","P052",Georgia,serif';x.fillText(info.t,W/2,1268);x.font='italic 29px "P052",Georgia,serif';x.globalAlpha=.8;x.fillText(info.s,W/2,1315);return c}
function card(f,ex,info,rgb,seed){const W=f.w,H=f.h,c=new OffscreenCanvas(W,H),x=c.getContext('2d'),d=x.createImageData(W,H),R=rgb;
 for(let y=0;y<H;y++)for(let X=0;X<W;X++){const u=(X-W/2)/W,v=(y-H*.42)/W,r=Math.hypot(u,v),a=Math.atan2(v,u),q=fb(u*4+seed,v*4,3),sm=fb(u*5+q*2.2+seed,v*5-q*1.5,6),ray=Math.pow(vn(a*7+40+seed,seed),2)*ss(.85,.1,r),g=Math.exp(-r*r*6.5),b=.018+g*(.1+.75*Math.pow(sm,1.5))+ray*.16*(.3+sm)+.09*ss(.45,.75,sm)*ss(.1,.8,v+.35),i=(y*W+X)*4,ht=g*g*sm*.32;for(let k=0;k<3;k++)d.data[i+k]=Math.pow(cl(b*R[k]*.55+ht*.45+[.006,.006,.012][k]),1/1.9)*255*ss(1.05,.35,r);d.data[i+3]=255}
 x.putImageData(d,0,0);const css=(a,m=1)=>`rgba(${R.map(v=>Math.round(cl(Math.pow(v*m,1/2.2))*255))},${a})`;
 const wp=toCanvas(paint(f,ex,4,.35,1.18),W,H);
 x.save();x.shadowColor=css(.6);x.shadowBlur=70;x.drawImage(wp,0,0);x.shadowColor='#000c';x.shadowBlur=26;x.shadowOffsetX=14;x.shadowOffsetY=20;x.drawImage(wp,0,0);x.restore();
 x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.2;x.filter='blur(14px) brightness(.8) contrast(1.9)';x.drawImage(wp,0,0);x.filter='none';x.globalAlpha=1;
 for(let i=0;i<120;i++){const X=hs(i,seed*9+1|0)*W,Y=hs(i,seed*9+2|0)*H*.85,z=Math.pow(hs(i,3),5)*5+.8,n=hs(i,4)*.8;x.save();x.translate(X,Y);x.rotate(hs(i,5)*1.2-.9);const G=x.createRadialGradient(0,0,0,0,0,z*4);G.addColorStop(0,`rgba(255,245,225,${n})`);G.addColorStop(.3,css(n*.8,1.4));G.addColorStop(1,css(0));x.fillStyle=G;x.scale(2.1,.8);x.beginPath();x.arc(0,0,z*4,0,7);x.fill();x.restore()}x.restore();
 const lg=x.createLinearGradient(0,H*.68,0,H);lg.addColorStop(0,'#0000');lg.addColorStop(.62,'#07060af0');x.fillStyle=lg;x.fillRect(0,H*.68,W,H*.32);
 const mg=x.createLinearGradient(0,0,W,H);[['0','#f3dca0'],['.18','#7b5528'],['.38','#d9b26a'],['.55','#5d3c1d'],['.78','#e6c684'],['1','#6b4722']].forEach(([o,k])=>mg.addColorStop(+o,k));
 const fr=(m,cut,lw,st)=>{x.beginPath();x.moveTo(m+cut,m);x.lineTo(W-m-cut,m);x.quadraticCurveTo(W-m-cut,m+cut,W-m,m+cut);x.lineTo(W-m,H-m-cut);x.quadraticCurveTo(W-m-cut,H-m-cut,W-m-cut,H-m);x.lineTo(m+cut,H-m);x.quadraticCurveTo(m+cut,H-m-cut,m,H-m-cut);x.lineTo(m,m+cut);x.quadraticCurveTo(m+cut,m+cut,m+cut,m);x.closePath();x.lineWidth=lw;x.strokeStyle=st;x.stroke()};
 x.strokeStyle='#0c090c';x.lineWidth=64;x.strokeRect(0,0,W,H);fr(24,52,17,'#0a0709');fr(24,52,11,mg);fr(42,46,3,mg);
 for(const[X,Y]of[[46,46],[W-46,46],[46,H-46],[W-46,H-46]]){x.save();x.translate(X,Y);x.rotate(Math.PI/4);x.fillStyle=mg;x.fillRect(-15,-15,30,30);x.fillStyle=css(1,.55);x.fillRect(-9,-9,18,18);x.fillStyle='#fff8';x.fillRect(-9,-9,9,4);x.restore()}
 x.textAlign='center';x.fillStyle=mg;x.fillRect(W*.2,H-172,W*.6,2);x.save();x.translate(W/2,H-171);x.rotate(Math.PI/4);x.fillRect(-7,-7,14,14);x.restore();
 x.shadowColor='#000';x.shadowBlur=12;x.fillStyle='#f4e3b8';x.font='bold 60px "P052",Georgia,serif';x.fillText(info.t,W/2,H-198);x.fillStyle='#d3c3a3';x.font='29px "P052",Georgia,serif';x.fillText(info.s,W/2,H-118);return c}
// quita motas sueltas: conserva solo las piezas grandes
function clean(s,w,h){const L=new Uint8Array(w*h),st=[];for(let i=0;i<w*h;i++){if(L[i]||s[i*4+3]<=0)continue;const c=[i];L[i]=1;for(let k=0;k<c.length;k++){const j=c[k],x=j%w;for(const n of[x?j-1:-1,x<w-1?j+1:-1,j-w,j+w])if(n>=0&&n<w*h&&!L[n]&&s[n*4+3]>0){L[n]=1;c.push(n)}}if(c.length<w*h/2500)for(const j of c)for(let k=0;k<4;k++)s[j*4+k]=0}return s}
