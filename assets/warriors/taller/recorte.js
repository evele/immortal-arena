// Recorta la figura: toma el gris de los bordes de cada imagen, así sirve aunque cambie el tono.
export async function recortar(url){
const b=await createImageBitmap(await(await fetch(url)).blob()),w=b.width,h=b.height,c=new OffscreenCanvas(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);
const im=x.getImageData(0,0,w,h),d=im.data,n=w*h,L=new Float32Array(n),P=new Float32Array(n),Q=new Float32Array(n);
for(let i=0;i<n;i++){const r=d[i*4],g=d[i*4+1],a=d[i*4+2];L[i]=.3*r+.59*g+.11*a;P[i]=r-g;Q[i]=a-g}
const med=(A,I)=>{const v=I.map(i=>A[i]).sort((p,q)=>p-q);return v[v.length>>1]},bor=[];for(let y=0;y<h;y+=4)for(let k=2;k<8;k++)bor.push(y*w+k,y*w+w-1-k);for(let X=0;X<w;X+=4)bor.push(3*w+X);
const p0=med(P,bor),q0=med(Q,bor),fila=new Float32Array(h);for(let y=0;y<h;y++){const I=[];for(let v=Math.max(0,y-6);v<=Math.min(h-1,y+6);v++)for(let k=2;k<8;k++)I.push(v*w+k,v*w+w-1-k);fila[y]=med(L,I)}
const C=i=>Math.abs(P[i]-p0)+Math.abs(Q[i]-q0),D=i=>L[i]-fila[i/w|0];
let M;const inunda=(s0,ok)=>{const s=[s0],r=[s0];M[s0]=1;while(s.length){const j=s.pop(),X=j%w;for(const m of[X?j-1:-1,X<w-1?j+1:-1,j-w,j+w])if(m>=0&&m<n&&!M[m]&&ok(m)){M[m]=1;s.push(m);r.push(m)}}return r};
// El modelo aclara u oscurece el fondo cerca de la figura: la inundacion sigue ese cambio suave
// (cada pixel compara con el promedio que trae su vecino) y frena en el contorno, que es un salto.
const bg=new Uint8Array(n),piso=h*.78,el=new Float32Array(n),ep=new Float32Array(n),eq=new Float32Array(n);
const lim=i=>i/w>piso?C(i)<26&&D(i)<40&&D(i)>-95:C(i)<26&&D(i)<48&&D(i)>-42;
const suave=s0=>{const s=[s0],r=[s0];M[s0]=1;el[s0]=L[s0];ep[s0]=P[s0];eq[s0]=Q[s0];while(s.length){const j=s.pop(),X=j%w;for(const m of[X?j-1:-1,X<w-1?j+1:-1,j-w,j+w])if(m>=0&&m<n&&!M[m]&&!bg[m]&&lim(m)&&Math.abs(L[m]-el[j])<(m/w>piso?11:7)&&Math.abs(P[m]-ep[j])+Math.abs(Q[m]-eq[j])<8){M[m]=1;el[m]=el[j]*.8+L[m]*.2;ep[m]=ep[j]*.8+P[m]*.2;eq[m]=eq[j]*.8+Q[m]*.2;s.push(m);r.push(m)}}return r};
M=new Uint8Array(n);for(const i of bor)if(!M[i]&&lim(i))for(const j of suave(i))bg[j]=1;
// huecos encerrados: solo si son lisos y del gris del fondo
// y si coinciden con el fondo que los rodea (si no, el metal liso pasa por hueco); a los grandes y muy lisos se les perdona más color
const fuera=bg.slice(),cerca=(r,u,tol)=>{let p=0,q=0,cx=0,cy=0;for(const j of r){p+=P[j];q+=Q[j];cx+=j%w;cy+=j/w|0}const N=r.length;p/=N;q/=N;cx=cx/N|0;cy=cy/N|0;
for(let R=30;R<=120;R+=30){const l=[],a=[],b=[];for(let y=Math.max(0,cy-R);y<Math.min(h,cy+R);y+=2)for(let X=Math.max(0,cx-R);X<Math.min(w,cx+R);X+=2){const j=y*w+X;if(fuera[j]){l.push(L[j]);a.push(P[j]);b.push(Q[j])}}
if(l.length>80){const m=A=>A.sort((x,y)=>x-y)[A.length>>1];return Math.abs(u-m(l))<12&&Math.abs(p-m(a))+Math.abs(q-m(b))<tol}}return false};
M=new Uint8Array(n);for(let i=0;i<n;i++)if(!bg[i]&&!M[i]&&C(i)<18&&Math.abs(D(i))<34){const r=suave(i);let u=0,v=0;for(const j of r){u+=L[j];v+=L[j]*L[j]}u/=r.length;const sd=Math.sqrt(Math.max(0,v/r.length-u*u));if(r.length>60&&sd<7&&cerca(r,u,r.length>1000&&sd<4?10:6))for(const j of r)bg[j]=1}
// puntitos sueltos rodeados de fondo
for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){const i=y*w+X;if(!bg[i]&&lim(i)&&bg[i-1]+bg[i+1]+bg[i-w]+bg[i+w]>2)bg[i]=1}
const A=new Float32Array(n).fill(1),R=2;for(let i=0;i<n;i++)if(bg[i])A[i]=0;
for(let y=R;y<h-R;y++)for(let X=R;X<w-R;X++){const i=y*w+X;if(bg[i])continue;let s=0,m=0;for(let v=-R;v<=R;v++)for(let u=-R;u<=R;u++){const j=i+v*w+u;if(bg[j]){s+=L[j];m++}}if(!m)continue;const B=s/m;
if(L[i]<B&&C(i)<45){const a=Math.min(1,(B-L[i])/Math.max(20,B-38));A[i]=a;if(a>0)for(let q=0;q<3;q++)d[i*4+q]=Math.max(0,Math.min(255,(d[i*4+q]-(1-a)*B)/a))}else if(C(i)<12&&L[i]<B+30)A[i]=.25}
for(let i=0;i<n;i++)d[i*4+3]=A[i]*255;
M=new Uint8Array(n);let q=[];for(let i=0;i<n;i++)if(!M[i]&&A[i]>.3){const r=inunda(i,j=>A[j]>.1);if(r.length>q.length)q=r}
let x0=w,x1=0,y0=h,y1=0;for(const j of q){const X=j%w,Y=j/w|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
const m=4,W=x1-x0+1+2*m,H=y1-y0+1+2*m,o=new OffscreenCanvas(W,H),z=o.getContext('2d'),t=z.createImageData(W,H);for(const j of q){const e=(((j/w|0)-y0+m)*W+j%w-x0+m)*4;for(let v=0;v<4;v++)t.data[e+v]=d[j*4+v]}z.putImageData(t,0,0);
return{blob:await o.convertToBlob({type:'image/webp',quality:.94}),w:W,h:H}}
