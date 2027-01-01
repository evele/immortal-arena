import { mkdirSync } from 'fs';

const [, , out, names, sppArg, hArg] = process.argv;
const spp = Number(sppArg || 20);
const H = Number(hArg || 1000);
mkdirSync(out, { recursive: true });

const post = await Bun.file(import.meta.dir + '/post.js').text();

const weapons = [
  { n: 'soul-slicer-espectral', i: 0, r: 0.28, span: 9.8, off: [0, 0.0] },
  { n: 'soul-slicer-solar', i: 1, r: 0.26, span: 9.8, off: [0, 0.0] },
  { n: 'soul-slicer-obsidiana', i: 2, r: 0.24, span: 9.8, off: [0, 0.0] },
  { n: 'storm-hammer-yunque', i: 3, r: -0.45, span: 9.6, off: [0, 0.0] },
  { n: 'storm-hammer-tempestad', i: 4, r: -0.42, span: 9.6, off: [0, 0.0] },
  { n: 'storm-hammer-viento', i: 5, r: -0.46, span: 9.8, off: [0, 0.0] },
  { n: 'soul-piercer-hueso', i: 6, r: 0.42, span: 9.5, off: [0.05, 0.0] },
  { n: 'soul-piercer-elfico', i: 7, r: 0.42, span: 9.5, off: [0.05, 0.0] },
  { n: 'soul-piercer-ceniza', i: 8, r: 0.40, span: 9.5, off: [0.05, 0.0] },
];

const jobs = names === 'all' ? weapons : weapons.filter((w) => names.split(',').includes(w.n));

const page = `<canvas id=c></canvas><script>onerror=(m,s,l)=>{fetch('/log',{method:'POST',body:'JS '+m+' '+l}).then(()=>fetch('/done'))}</script><script src=/post.js></script><script type=module>
const log = m => fetch('/log', { method: 'POST', body: String(m) });
try {
  const c = document.getElementById('c');
  const g = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!g) throw 'No WebGL2';
  const di = g.getExtension('WEBGL_debug_renderer_info');
  await log('GL: ' + (di ? g.getParameter(di.UNMASKED_RENDERER_WEBGL) : '?'));
  g.getExtension('EXT_color_buffer_float');
  const vs = '#version 300 es\\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
  const pr = f => {
    const p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, f]]) {
      const h = g.createShader(t);
      g.shaderSource(h, s);
      g.compileShader(h);
      const l = g.getShaderInfoLog(h);
      if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw l;
      g.attachShader(p, h);
    }
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw g.getProgramInfoLog(p);
    return p;
  };
  const A = pr(await (await fetch('/scene')).text());
  const mk = (w, H) => {
    const t = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, t);
    g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA32F, w, H);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
    const f = g.createFramebuffer();
    g.bindFramebuffer(g.FRAMEBUFFER, f);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
    return { t, f };
  };
  const H = ${H};
  const u = n => g.getUniformLocation(A, n);
  async function shot(j, w, H, spp) {
    let a = mk(w, H), b = mk(w, H);
    g.viewport(0, 0, w, H);
    g.useProgram(A);
    g.uniform2f(u('res'), w, H);
    g.uniform1i(u('W'), j.i);
    g.uniform1f(u('rotY'), j.r);
    g.uniform1f(u('rotZ'), 0);
    g.uniform1f(u('span'), j.span);
    g.uniform2f(u('off'), j.off[0], j.off[1]);
    g.uniform3f(u('rim'), -1, 0, 0);
    const clr = q => { g.bindFramebuffer(g.FRAMEBUFFER, q.f); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); };
    const read = q => { g.bindFramebuffer(g.FRAMEBUFFER, q.f); const d = new Float32Array(w * H * 4); g.readPixels(0, 0, w, H, g.RGBA, g.FLOAT, d); return d; };
    const run = s => {
      g.bindFramebuffer(g.FRAMEBUFFER, b.f);
      g.bindTexture(g.TEXTURE_2D, a.t);
      g.uniform1f(u('frame'), s);
      g.enable(g.SCISSOR_TEST);
      for (let y = 0; y < H; y += 200) {
        g.scissor(0, y, w, 200);
        g.drawArrays(g.TRIANGLES, 0, 3);
        g.flush();
      }
      g.disable(g.SCISSOR_TEST);
      g.finish();
    };
    clr(a); clr(b);
    const f = { w, h: H };
    g.uniform1i(u('mode'), 1); run(1); f.n = read(b);
    g.uniform1i(u('mode'), 2); run(1); f.m = read(b);
    g.uniform1i(u('mode'), 0); clr(a);
    for (let s = 1; s <= spp; s++) {
      run(s);
      [a, b] = [b, a];
      if (s % 4 === 0) await new Promise(r => setTimeout(r));
    }
    f.col = read(a);
    for (let i = 0; i < f.col.length; i++) f.col[i] /= spp;
    for (const q of [a, b]) { g.deleteTexture(q.t); g.deleteFramebuffer(q.f); }
    return f;
  }
  const save = async (n, c) => fetch('/save/' + n, { method: 'POST', body: await c.convertToBlob({ type: 'image/webp', quality: 0.92 }) });
  for (const j of ${JSON.stringify(jobs)}) {
    const t0 = performance.now();
    const w = Math.round(H * 0.4);
    const f = await shot(j, w, H, ${spp});
    await save(j.n + '.webp', toCanvas(outline(paint(f, 0.34, 4, 0.78, 1.38), w, H, 3, [0.05, 0.03, 0.04]), w, H));
    await log(j.n + ' ' + Math.round(performance.now() - t0) + 'ms');
  }
} catch (e) {
  await log('ERR ' + e);
}
await fetch('/done');
</script>`;

const s = Bun.serve({
  port: 0,
  hostname: '127.0.0.1',
  idleTimeout: 255,
  async fetch(r) {
    const p = new URL(r.url).pathname;
    if (p === '/') return new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    if (p === '/post.js') return new Response(post, { headers: { 'content-type': 'text/javascript; charset=utf-8' } });
    if (p === '/scene') return new Response(Bun.file(import.meta.dir + '/scene.glsl'));
    if (p === '/log') { console.log((await r.text()).slice(0, 2000)); return new Response(''); }
    if (p.startsWith('/save/')) { await Bun.write(out + '/' + decodeURIComponent(p.slice(6)), await r.arrayBuffer()); return new Response(''); }
    if (p === '/done') setTimeout(() => { ch.kill(); process.exit(0); }, 200);
    return new Response('');
  }
});

const ch = Bun.spawn([
  'google-chrome', '--headless=new', '--no-first-run',
  '--user-data-dir=' + (process.env.TMPDIR || '/tmp') + '/ia-alt' + process.pid,
  '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--use-angle=gl-egl',
  'http://127.0.0.1:' + s.port + '/'
], { stdout: 'ignore', stderr: 'ignore' });
