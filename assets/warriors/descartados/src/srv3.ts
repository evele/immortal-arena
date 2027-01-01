import {mkdirSync} from 'fs'
const [,,out,names,spp,H]=process.argv; mkdirSync(out,{recursive:true})
const post=await Bun.file(import.meta.dir+'/post.js').text()
const D:any={'human-wretch':['human',0.3,`#define SKIN vec3(.50,.31,.21)\n#define SKIN2 vec3(.52,.20,.14)\n#define LIP vec3(.36,.15,.12)\n#define HAIR vec3(.13,.085,.055)\n#define CLA vec3(.23,.165,.105)\n#define CLB vec3(.13,.125,.11)\n#define IRIS vec3(.16,.24,.28)\n#define GAZE .02\n#define EYS .95\n`],'dwarf-slave':['dwarf',-0.3,`#define SKIN vec3(.54,.32,.21)\n#define SKIN2 vec3(.58,.19,.12)\n#define LIP vec3(.40,.16,.12)\n#define HAIR vec3(.30,.10,.035)\n#define CLA vec3(.14,.13,.13)\n#define CLB vec3(.1,.1,.1)\n#define IRIS vec3(.12,.2,.1)\n#define GAZE -.02\n#define EYS .95\n`],'wretched-orc':['orc',0.28,`#define SKIN vec3(.175,.195,.125)\n#define SKIN2 vec3(.23,.17,.10)\n#define LIP vec3(.17,.11,.08)\n#define HAIR vec3(.025,.02,.02)\n#define CLA vec3(.19,.115,.065)\n#define CLB vec3(.10,.06,.035)\n#define IRIS vec3(.75,.28,.04)\n#define GAZE .02\n#define EYS .8\n`],'scrawny-goblin':['goblin',-0.32,`#define SKIN vec3(.30,.29,.11)\n#define SKIN2 vec3(.42,.19,.09)\n#define LIP vec3(.25,.12,.07)\n#define HAIR vec3(.05,.04,.03)\n#define CLA vec3(.27,.22,.14)\n#define CLB vec3(.1,.1,.1)\n#define IRIS vec3(.95,.62,.05)\n#define GAZE -.03\n#define EYS 1.25\n`],'elf-slave':['elf',0.3,`#define SKIN vec3(.62,.45,.35)\n#define SKIN2 vec3(.60,.28,.21)\n#define LIP vec3(.46,.21,.18)\n#define HAIR vec3(.62,.50,.33)\n#define CLA vec3(.36,.35,.32)\n#define CLB vec3(.2,.2,.2)\n#define IRIS vec3(.12,.40,.30)\n#define GAZE .02\n#define EYS 1.1\n`]}
const all=Object.keys(D),rot=all.map(k=>D[k][1])
const jobs=(names==='all'?all:names.split(',')).map(n=>({n,i:all.indexOf(n),r:rot[all.indexOf(n)],d:('#define FN '+D[n][0]+'\n#define C1 vec3(1.)\n#define GEM vec3(.3,0.,0.)\n#define TILT .13\n'+D[n][2]).replaceAll('\n','\\n')}))
const page=`<canvas id=c></canvas><script>onerror=(m,s,l)=>{fetch('/log',{method:'POST',body:'JS '+m+' '+l}).then(()=>fetch('/done'))}</script><script src=/post.js></script><script type=module>
const log=m=>fetch('/log',{method:'POST',body:String(m)});
try{
const c=document.getElementById('c');const g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
const di=g.getExtension('WEBGL_debug_renderer_info');await log(di?g.getParameter(di.UNMASKED_RENDERER_WEBGL):'?');
g.getExtension('EXT_color_buffer_float');
const vs='#version 300 es\\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
const pr=f=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);const l=g.getShaderInfoLog(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw l;g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw g.getProgramInfoLog(p);return p};
let A;const src=await(await fetch('/scene')).text();
const mk=(w,H)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA32F,w,H);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f}};
const H=${H};
const T=[['Sword of Damocles','Espada · Nivel 50 · Cortante',[1,.62,.2]],['Fire Axe','Hacha · Nivel 50 · Cortante',[1,.26,.05]],['Thunder Hammer','Martillo · Nivel 34 · Contundente',[.16,.42,1]],['Halberd','Asta · Nivel 30 · Perforante',[.75,.09,.1]],['HeartSeeker','Arco · Nivel 15 · Perforante',[.95,.12,.24]],['Rune Staff','Báculo · Nivel 20 · Contundente',[.05,.75,.6]]];
const u=n=>g.getUniformLocation(A,n);
async function shot(j,w,H,spp,o){let a=mk(w,H),b=mk(w,H);g.viewport(0,0,w,H);g.useProgram(A);
g.uniform2f(u('res'),w,H);g.uniform1i(u('W'),j.i+10);g.uniform1f(u('rotY'),j.r);g.uniform1f(u('rotZ'),o.z||0);g.uniform1f(u('span'),o.span||9.3);g.uniform2f(u('off'),...(o.off||[0,0]));g.uniform3f(u('rim'),...(o.rim||[-1,0,0]));
const clr=q=>{g.bindFramebuffer(g.FRAMEBUFFER,q.f);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)};
const read=q=>{g.bindFramebuffer(g.FRAMEBUFFER,q.f);const d=new Float32Array(w*H*4);g.readPixels(0,0,w,H,g.RGBA,g.FLOAT,d);return d};
const run=(s)=>{g.bindFramebuffer(g.FRAMEBUFFER,b.f);g.bindTexture(g.TEXTURE_2D,a.t);g.uniform1f(u('frame'),s);g.enable(g.SCISSOR_TEST);for(let y=0;y<H;y+=200){g.scissor(0,y,w,200);g.drawArrays(g.TRIANGLES,0,3);g.flush()}g.disable(g.SCISSOR_TEST);g.finish()};
clr(a);clr(b);const f={w,h:H};g.uniform1i(u('mode'),1);run(1);f.n=read(b);g.uniform1i(u('mode'),2);run(1);f.m=read(b);g.uniform1i(u('mode'),0);clr(a);
for(let s=1;s<=spp;s++){run(s);[a,b]=[b,a];if(s%8==0)await new Promise(r=>setTimeout(r))}
f.col=read(a);for(let i=0;i<f.col.length;i++)f.col[i]/=spp;for(const q of[a,b]){g.deleteTexture(q.t);g.deleteFramebuffer(q.f)}return f}
const save=async(n,c,type='image/webp')=>fetch('/save/'+n,{method:'POST',body:await c.convertToBlob({type,quality:.92})});
for(const j of ${JSON.stringify(jobs)}){const t0=performance.now(),w=Math.round(H*.4);A=pr(src.replace('precision highp int;','precision highp int;\\n'+j.d.replaceAll('\\\\n','\\n')));
const K={'human-wretch':[8.3,[0,.45],2.9,[-.25,-2.35]],'dwarf-slave':[7.3,[-.1,.55],3.6,[.1,-1.35]],'wretched-orc':[8.7,[0,.4],3.9,[-.2,-2.2]],'scrawny-goblin':[6.8,[0,.5],4,[.15,-1.1]],'elf-slave':[9.3,[0,.05],2.9,[0,-2.8]]}[j.n];
const W1=Math.round(H*.62);const f=await shot(j,W1,H,${spp},{span:K[0],off:K[1]});await save(j.n+'.webp',toCanvas(outline(clean(paint(f,.31,4,.7,1.0),W1,H),W1,H,3,[.05,.03,.04]),W1,H));
const Q=Math.round(H*.6);const k=await shot(j,Q,Q,${spp},{span:K[2],off:K[3]});await save(j.n+'-retrato.webp',toCanvas(outline(clean(paint(k,.31,4,.55,1.0),Q,Q),Q,Q,3,[.05,.03,.04]),Q,Q));
await log(j.n+' '+Math.round(performance.now()-t0)+'ms')}
}catch(e){await log('ERR '+e)}
await fetch('/done');
</script>`
const s=Bun.serve({port:0,hostname:'127.0.0.1',idleTimeout:255,async fetch(r){const p=new URL(r.url).pathname
 if(p==='/')return new Response(page,{headers:{'content-type':'text/html; charset=utf-8'}})
 if(p==='/post.js')return new Response(post,{headers:{'content-type':'text/javascript; charset=utf-8'}})
 if(p==='/scene')return new Response(Bun.file(import.meta.dir+'/scene3.glsl'))
 if(p==='/log'){console.log((await r.text()).slice(0,1500));return new Response('')}
 if(p.startsWith('/save/')){await Bun.write(out+'/'+decodeURIComponent(p.slice(6)),await r.arrayBuffer());return new Response('')}
 if(p==='/done')setTimeout(()=>{ch.kill();process.exit(0)},200)
 return new Response('')}})
const ch=Bun.spawn(['google-chrome','--headless=new','--no-first-run','--user-data-dir='+(process.env.TMPDIR||'/tmp')+'/ia-prof'+process.pid,'--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--use-angle=gl-egl','http://127.0.0.1:'+s.port+'/'],{stdout:'ignore',stderr:'ignore'})
