const [,,img,out]=process.argv
const page=`<script type=module>
const log=m=>fetch('/log',{method:'POST',body:String(m)});
try{
const b=await createImageBitmap(await(await fetch('/img')).blob()),w=b.width,h=b.height,c=new OffscreenCanvas(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);const im=x.getImageData(0,0,w,h),d=im.data,n=w*h;
const L=new Float32Array(n),C=new Float32Array(n);for(let i=0;i<n;i++){const r=d[i*4],g=d[i*4+1],q=d[i*4+2];L[i]=.3*r+.59*g+.11*q;C[i]=Math.max(r,g,q)-Math.min(r,g,q)}
const k=w/2576,bg=new Uint8Array(n),fl=(seed,ok)=>{const s=[seed];const seen=[seed];M[seed]=1;while(s.length){const j=s.pop(),X=j%w;for(const m of[X?j-1:-1,X<w-1?j+1:-1,j-w,j+w])if(m>=0&&m<n&&!M[m]&&ok(m)){M[m]=1;s.push(m);seen.push(m)}}return seen};
let M=new Uint8Array(n);const floor=h*.80;
const ok=i=>C[i]<13&&L[i]<152&&L[i]>(i/w>floor?44:112);
for(const j of fl(0,ok))bg[j]=1;
// huecos encerrados (eslabones, brazos): mismo gris y parejos
M=new Uint8Array(n);let holes=0;for(let i=0;i<n;i++)if(!bg[i]&&!M[i]&&C[i]<9&&Math.abs(L[i]-133)<9){const r=fl(i,j=>!bg[j]&&C[j]<11&&Math.abs(L[j]-133)<14);if(r.length>14*k*k){holes++;for(const j of r)bg[j]=1}}
// alfa: el contorno es oscuro, se despega del gris de fondo
const A=new Float32Array(n).fill(1);const R=Math.max(2,Math.round(2*k));for(let i=0;i<n;i++)if(bg[i])A[i]=0;
for(let y=R;y<h-R;y++)for(let X=R;X<w-R;X++){const i=y*w+X;if(bg[i])continue;let s=0,cnt=0;for(let v=-R;v<=R;v++)for(let u=-R;u<=R;u++){const j=i+v*w+u;if(bg[j]){s+=L[j];cnt++}}if(!cnt)continue;const B=s/cnt;if(L[i]<B&&C[i]<40){const a=Math.min(1,(B-L[i])/(B-38));A[i]=a;if(a>0)for(let q=0;q<3;q++)d[i*4+q]=Math.max(0,Math.min(255,(d[i*4+q]-(1-a)*B)/a))}else if(C[i]<12&&L[i]<B+30)A[i]=.25}
for(let i=0;i<n;i++)d[i*4+3]=A[i]*255;

const K=w/1568,path=(ps)=>{const q=new Path2D();ps.forEach(([X,Y],i)=>i?q.lineTo(X*K,Y*K):q.moveTo(X*K,Y*K));q.closePath();return q};
const mc=new OffscreenCanvas(w,h),mx=mc.getContext('2d',{willReadFrequently:true});mx.fillStyle='#fff';mx.fillRect(0,0,w,h);mx.fillStyle='#000';
const no=[[[755,365],[890,330],[1130,245],[1280,210],[1335,340],[1225,400],[930,490],[870,490],[780,440]],
[[140,660],[410,555],[420,490],[498,490],[515,560],[520,610],[480,665],[200,782],[145,750]],
[[264,735],[314,735],[307,880],[288,945],[260,880]],[[452,665],[524,665],[556,1080],[546,1190],[498,1130],[478,850]],
[[862,480],[938,480],[916,660],[912,752],[878,665]],[[1165,390],[1218,380],[1196,840],[1208,915],[1148,830]],
[[628,1140],[655,1062],[690,1062],[690,1100],[750,1140],[830,1160],[960,1142],[1050,1105],[1078,1070],[1072,1030],[1142,1050],[1135,1130],[1210,1500],[1185,1515],[1150,1405],[1110,1400],[1062,1335],[1050,1420],[985,1492],[985,1630],[910,1695],[825,1775],[740,1640],[738,1500],[690,1430],[640,1330],[525,1392]]];
no.forEach(q=>mx.fill(path(q)));mx.fillStyle='#fff';
mx.fill(path([[872,318],[905,283],[960,243],[1020,226],[1085,232],[1142,258],[1130,292],[1088,325],[1072,372],[1045,376],[1022,406],[985,410],[965,384],[935,388],[912,350],[885,340]]));
mx.fillStyle='#000';for(const[X,Y,a,b2]of[[547,515,17,8],[650,490,20,9],[570,601,12,17],[656,590,11,22],[612,606,30,9]]){mx.beginPath();mx.ellipse(X*K,Y*K,a*K,b2*K,0,0,7);mx.fill()}
mx.filter='blur('+2.2*K+'px)';mx.drawImage(mc,0,0);const m=mx.getImageData(0,0,w,h).data;
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
for(let i=0;i<n;i++){const X=(i%w)/K,Y=(i/w|0)/K;if(X>555&&X<612&&Y>860&&Y<1012&&C[i]<20&&L[i]>45){d[i*4+3]=0;continue}
 if(!d[i*4+3])continue;let r=d[i*4],g=d[i*4+1],q=d[i*4+2];const l=.3*r+.59*g+.11*q;const hand=Y>1370&&X<470||Y>1900||Y<420&&X>860||Y>1540;
 let k=m[i*4]/255*ss(14,52,l);const red=ss(1.22,1.5,r/(g+1));k*=1-(hand?.05:.85)*red;const hair=Y<760&&X<830&&Math.max(r,g,q)-Math.min(r,g,q)<14&&l<95?.8:0;k*=1-hair;
 const T=[.985,1.055,.70],v=.30;const N=[r,g,q].map((c,j)=>l*T[j]*(1-v)+c*v);d[i*4]=r+(N[0]-r)*k;d[i*4+1]=g+(N[1]-g)*k;d[i*4+2]=q+(N[2]-q)*k}
M=new Uint8Array(n);let best=[];for(let i=0;i<n;i++)if(!M[i]&&d[i*4+3]>60){const r=fl(i,j=>d[j*4+3]>25);if(r.length>best.length)best=r}
const keep=new Uint8Array(n);for(const j of best)keep[j]=1;for(let i=0;i<n;i++)if(!keep[i])d[i*4+3]=0;x.putImageData(im,0,0);
const save=async(o,nm)=>fetch('/save/'+nm,{method:'POST',body:await o.convertToBlob({type:'image/webp',quality:.95})});
await save(c,'orco-color');
const sx=1.13,cut=1180*K,ly=.80,o=new OffscreenCanvas(Math.round(w*sx),Math.round(cut+(h-cut)*ly+30*K)),y=o.getContext('2d');y.imageSmoothingQuality='high';
let Y=0;const f=t=>t<cut?1:1-(1-ly)*ss(cut,cut+120*K,t);
// remuestreo inverso, sin costuras
const inv=[];let acc=0;for(let t=0;t<h;t++){const e=f(t);while(inv.length<acc+e)inv.push(t+(inv.length-acc)/e);acc+=e}
for(let t=0;t<Math.min(inv.length,o.height);t++)y.drawImage(c,0,Math.min(h-1.01,inv[t]),w,1,0,t,o.width,1);
await save(o,'orco-macizo');await log(w+'x'+h+' ok');
}catch(e){await log('ERR '+e+e.stack)}await fetch('/done')</script>`
const s=Bun.serve({port:0,hostname:'127.0.0.1',idleTimeout:120,async fetch(r){const p=new URL(r.url).pathname
if(p==='/')return new Response(page,{headers:{'content-type':'text/html; charset=utf-8'}})
if(p==='/img')return new Response(Bun.file(img))
if(p==='/log')console.log(await r.text())
if(p.startsWith('/save/'))await Bun.write(out+'/'+p.slice(6)+'.webp',await r.arrayBuffer())
if(p==='/done')setTimeout(()=>{ch.kill();process.exit(0)},100)
return new Response('')}})
const ch=Bun.spawn(['google-chrome','--headless=new','--user-data-dir='+import.meta.dir+'/cp','http://127.0.0.1:'+s.port+'/'],{stdout:'ignore',stderr:'ignore'})
