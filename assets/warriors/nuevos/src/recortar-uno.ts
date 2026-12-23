const [,,img,out,name]=process.argv
const page=`<script type=module>
const log=m=>fetch('/log',{method:'POST',body:String(m)});
try{
const b=await createImageBitmap(await(await fetch('/img')).blob()),w=b.width,h=b.height,c=new OffscreenCanvas(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);const im=x.getImageData(0,0,w,h),d=im.data,n=w*h;
const L=new Float32Array(n),C=new Float32Array(n);for(let i=0;i<n;i++){const r=d[i*4],g=d[i*4+1],q=d[i*4+2];L[i]=.3*r+.59*g+.11*q;C[i]=Math.max(r,g,q)-Math.min(r,g,q)}
const cut=d[3]>0;const k=w/2576,bg=new Uint8Array(n),fl=(seed,ok)=>{const s=[seed];const seen=[seed];M[seed]=1;while(s.length){const j=s.pop(),X=j%w;for(const m of[X?j-1:-1,X<w-1?j+1:-1,j-w,j+w])if(m>=0&&m<n&&!M[m]&&ok(m)){M[m]=1;s.push(m);seen.push(m)}}return seen};
let M=new Uint8Array(n);const A=new Float32Array(n).fill(1);if(cut){const floor=h*.80;
const ok=i=>C[i]<13&&L[i]<152&&L[i]>(i/w>floor?44:112);
for(const j of fl(0,ok))bg[j]=1;
// huecos encerrados (eslabones, brazos): mismo gris y parejos
M=new Uint8Array(n);let holes=0;for(let i=0;i<n;i++)if(!bg[i]&&!M[i]&&C[i]<9&&Math.abs(L[i]-133)<9){const r=fl(i,j=>!bg[j]&&C[j]<11&&Math.abs(L[j]-133)<14);let u=0,v=0;for(const j of r){u+=L[j];v+=L[j]*L[j]}u/=r.length;const sd=Math.sqrt(Math.max(0,v/r.length-u*u));if(r.length>60*k*k&&sd<4.5){holes++;for(const j of r)bg[j]=1}}
// alfa: el contorno es oscuro, se despega del gris de fondo
const R=Math.max(2,Math.round(2*k));for(let i=0;i<n;i++)if(bg[i])A[i]=0;
for(let y=R;y<h-R;y++)for(let X=R;X<w-R;X++){const i=y*w+X;if(bg[i])continue;let s=0,cnt=0;for(let v=-R;v<=R;v++)for(let u=-R;u<=R;u++){const j=i+v*w+u;if(bg[j]){s+=L[j];cnt++}}if(!cnt)continue;const B=s/cnt;if(L[i]<B&&C[i]<40){const a=Math.min(1,(B-L[i])/(B-38));A[i]=a;if(a>0)for(let q=0;q<3;q++)d[i*4+q]=Math.max(0,Math.min(255,(d[i*4+q]-(1-a)*B)/a))}else if(C[i]<12&&L[i]<B+30)A[i]=.25}
for(let i=0;i<n;i++)d[i*4+3]=A[i]*255;
}else for(let i=0;i<n;i++)A[i]=d[i*4+3]/255;

M=new Uint8Array(n);let q=[];for(let i=0;i<n;i++)if(!M[i]&&A[i]>.3){const r=fl(i,j=>A[j]>.1);if(r.length>q.length)q=r}
let x0=w,x1=0,y0=h,y1=0;for(const j of q){const X=j%w,Y=j/w|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
const m=6,W=x1-x0+1+2*m,H=y1-y0+1+2*m,o=new OffscreenCanvas(W,H),y=o.getContext('2d'),z=y.createImageData(W,H);for(const j of q){const t=(((j/w|0)-y0+m)*W+j%w-x0+m)*4,s=j*4;z.data[t]=d[s];z.data[t+1]=d[s+1];z.data[t+2]=d[s+2];z.data[t+3]=d[s+3]}y.putImageData(z,0,0);
await fetch('/save/${name}',{method:'POST',body:await o.convertToBlob({type:'image/webp',quality:.93})});await log(JSON.stringify({f:'${name}',w,x0:x0-m,y0:y0-m,W,H}));
}catch(e){await log('ERR '+e+e.stack)}await fetch('/done')</script>`
const s=Bun.serve({port:0,hostname:'127.0.0.1',idleTimeout:120,async fetch(r){const p=new URL(r.url).pathname
if(p==='/')return new Response(page,{headers:{'content-type':'text/html; charset=utf-8'}})
if(p==='/img')return new Response(Bun.file(img))
if(p==='/log')console.log(await r.text())
if(p.startsWith('/save/'))await Bun.write(out+'/'+p.slice(6)+'.webp',await r.arrayBuffer())
if(p==='/done')setTimeout(()=>{ch.kill();process.exit(0)},100)
return new Response('')}})
const ch=Bun.spawn(['google-chrome','--headless=new','--user-data-dir='+import.meta.dir+'/cp-'+name,'http://127.0.0.1:'+s.port+'/'],{stdout:'ignore',stderr:'ignore'})
