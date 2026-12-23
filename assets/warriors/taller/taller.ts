// Taller de guerreros: genera variantes en tu placa, por tandas cortas, y guarda la que elijas.
// Uso: bun assets/warriors/taller/taller.ts  ->  http://127.0.0.1:4400
import { existsSync, mkdirSync, readdirSync, renameSync, copyFileSync, writeFileSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { WARRIOR_CATALOG } from '../../../src/combat/catalog'
import { ESTILO, FICHAS, RASGOS } from './fichas'

const num = (k: string, d: number) => Number(process.env[k] ?? d)
const IA = process.env.TALLER_IA ?? homedir() + '/ia-imagenes'
const VAR = IA + '/taller'
const ELE = process.env.TALLER_ELEGIDOS ?? import.meta.dir + '/../elegidos'
const PORT = num('TALLER_PUERTO', 4400)
const TOTAL = num('TALLER_IMAGENES', 6)
const MAX_MS = num('TALLER_MAX_SEG', 720) * 1000 // corte duro de la tanda
const T_CORTE = 85 // °C: se corta la tanda
const T_SEGUIR = 75 // °C: por encima, espera antes de la imagen siguiente
mkdirSync(VAR, { recursive: true }); mkdirSync(ELE, { recursive: true })

const razas = ['Orc', 'Human', 'Goblin', 'Elf', 'Dwarf']
const lista = razas.flatMap(raza => WARRIOR_CATALOG.filter(w => w.race === raza).sort((a, b) => a.unlockLordLevel - b.unlockLordLevel)
  .map((w, i, a) => ({ id: w.id, nombre: w.className, raza, nivel: w.unlockLordLevel, escalon: i + 1, anterior: a[i - 1]?.id ?? (existsSync(`${ELE}/${w.id}-original.png`) && FICHAS[w.id] ? w.id + '-original' : null), // el nivel 1 se rehace desde su original
    oro: w.cost, stats: w.stats })))
const porId = new Map(lista.map(g => [g.id, g]))
const png = (id: string) => `${ELE}/${id}.png`
const variantes = (id: string) => existsSync(`${VAR}/${id}`) ? readdirSync(`${VAR}/${id}`).filter(f => /^\d+\.png$/.test(f)).map(f => parseInt(f)).sort((a, b) => a - b) : []
const DATOS = ELE + '/elegidos.js'
const elegidos: Record<string, any> = existsSync(DATOS) ? JSON.parse(readFileSync(DATOS, 'utf8').replace(/^window\.ELEGIDOS=/, '')) : {}

function temp() {
  try {
    for (const c of readdirSync('/sys/class/drm')) {
      const d = `/sys/class/drm/${c}/device/hwmon`
      if (/^card\d+$/.test(c) && existsSync(d)) for (const h of readdirSync(d)) return Number(readFileSync(`${d}/${h}/temp1_input`, 'utf8')) / 1000
    }
  } catch {}
  return null
}

type Tanda = { id: string; hechas: number; total: number; inicio: number; fin?: number; tmax: number; activa: boolean; mensaje: string }
let tanda: Tanda | null = null
let proc: ReturnType<typeof Bun.spawn> | null = null
let cortar = ''

async function correr(t: Tanda, cambio: string, nota: string) {
  const g = porId.get(t.id)!
  const dir = `${VAR}/${t.id}`; mkdirSync(dir, { recursive: true })
  const texto = `Change this ${g.raza.toLowerCase()}'s pose and equipment. ${RASGOS[g.raza]} ${cambio} ${nota} ${ESTILO}`.replace(/\s+/g, ' ')
  const corte = (m: string) => { if (!cortar) { cortar = m; proc?.kill() } }
  const vigia = setInterval(() => {
    const c = temp(); if (c) t.tmax = Math.max(t.tmax, c)
    if (c && c >= T_CORTE) corte(`Corté: la placa llegó a ${c} °C.`)
    if (Date.now() - t.inicio >= MAX_MS) corte('Corté: se cumplió el tiempo máximo.')
  }, 1000)
  try {
    for (let i = 0; i < TOTAL && !cortar; i++) {
      // no arranca una imagen que no entra en el tiempo
      if (i && (Date.now() - t.inicio) * (i + 1) / i > MAX_MS) { cortar = 'Terminó antes para no pasarse de tiempo.'; break }
      while (!cortar && (temp() ?? 0) > T_SEGUIR) { t.mensaje = 'Esperando que la placa se enfríe'; await Bun.sleep(1000) }
      if (cortar) break
      t.mensaje = 'Generando'
      const usados = existsSync(dir + '/descartadas') ? readdirSync(dir + '/descartadas').map(f => parseInt(f)) : []
      const n = Math.max(0, ...variantes(t.id), ...usados) + 1
      const semilla = Math.floor(Math.random() * 2 ** 31), tmp = `${dir}/en-curso.png`
      proc = Bun.spawn(['nice', '-n', '10', IA + '/programa/sd/sd-cli', '--diffusion-model', 'modelos/klein.gguf', '--llm', 'modelos/qwen.gguf', '--vae', 'modelos/vae.safetensors',
        '--backend', 'te=cpu', '--offload-to-cpu', '--vae-tiling', '--cfg-scale', '1.0', '--steps', '4', '--sampling-method', 'euler', '-W', '640', '-H', '960',
        '-s', String(semilla), '-r', png(g.anterior!), '-p', texto, '-o', tmp],
        { cwd: IA, env: { ...process.env, LD_LIBRARY_PATH: IA + '/programa/sd' }, stdout: Bun.file(dir + '/ultimo.log'), stderr: 'ignore' })
      const cod = await proc.exited; proc = null
      if (cortar) break
      if (cod || !existsSync(tmp)) { cortar = `Falló el generador (código ${cod}). Mirá ${dir}/ultimo.log`; break }
      renameSync(tmp, `${dir}/${n}.png`)
      writeFileSync(`${dir}/${n}.json`, JSON.stringify({ semilla, texto, referencia: g.anterior }, null, 1))
      t.hechas++
    }
  } catch (e) { cortar = 'Error: ' + e }
  clearInterval(vigia); proc = null
  t.activa = false; t.fin = Date.now(); t.mensaje = cortar || 'Tanda lista. Ya podés elegir.'
  console.log(`${t.id}: ${t.hechas}/${t.total} en ${Math.round((t.fin - t.inicio) / 1000)} s, máximo ${t.tmax} °C. ${t.mensaje}`)
}

const mal = (m: string, status = 400) => Response.json({ error: m }, { status })
const archivo = (p: string) => existsSync(p) ? new Response(Bun.file(p), { headers: { 'cache-control': 'no-cache' } }) : mal('No existe', 404)
const servidor = Bun.serve({
  hostname: '127.0.0.1', port: PORT, idleTimeout: 60,
  async fetch(r) {
    const u = new URL(r.url), p = u.pathname
    if (!/^(127\.0\.0\.1|localhost):\d+$/.test(r.headers.get('host') ?? '')) return mal('Origen no permitido', 403)
    if (r.method === 'GET') {
      if (p === '/') return archivo(import.meta.dir + '/index.html')
      if (p === '/recorte.js') return archivo(import.meta.dir + '/recorte.js')
      if (p === '/api/estado') return Response.json({
        temp: temp(), maxMin: MAX_MS / 60000, total: TOTAL, ahora: Date.now(), tanda,
        guerreros: lista.map(g => ({ ...g, ...FICHAS[g.id], variantes: variantes(g.id), elegida: elegidos[g.id]?.n ?? null, lista: !!g.anterior && existsSync(png(g.anterior)) })),
      })
      const m = p.match(/^\/(variante|elegida)\/([a-z-]+)(?:\/(\d+))?\.png$/)
      if (m && porId.has(m[2].replace(/-original$/, ''))) return archivo(m[1] === 'elegida' ? png(m[2]) : `${VAR}/${m[2]}/${m[3]}.png`)
      return mal('No existe', 404)
    }
    if (r.method !== 'POST') return mal('No permitido', 405)
    if (r.headers.get('origin') !== 'http://' + r.headers.get('host')) return mal('Origen no permitido', 403)
    if (p === '/api/parar') { if (tanda?.activa && !cortar) { cortar = 'La paraste vos.'; proc?.kill() } return Response.json({ ok: true }) }
    const g = porId.get(u.searchParams.get('id') ?? '')
    if (!g || !g.anterior) return mal('Guerrero desconocido')
    if (p === '/api/tanda') {
      if (tanda?.activa) return mal('Ya hay una tanda en marcha', 409)
      if (!existsSync(png(g.anterior))) return mal('Primero elegí el nivel anterior')
      const b: any = await r.json().catch(() => ({}))
      if (tanda?.activa) return mal('Ya hay una tanda en marcha', 409)
      cortar = ''; tanda = { id: g.id, hechas: 0, total: TOTAL, inicio: Date.now(), tmax: 0, activa: true, mensaje: 'Generando' }
      correr(tanda, String(b.cambio || FICHAS[g.id].cambio).slice(0, 1500), String(b.nota ?? '').slice(0, 1500))
      return Response.json({ ok: true })
    }
    const n = Number(u.searchParams.get('n')); const origen = `${VAR}/${g.id}/${n}.png`
    if (!Number.isInteger(n) || !existsSync(origen)) return mal('Esa variante no existe', 404)
    if (p === '/api/descartar') {
      if (elegidos[g.id]?.n === n) return mal('Esa es la elegida. Elegí otra antes de descartarla.')
      mkdirSync(`${VAR}/${g.id}/descartadas`, { recursive: true }); renameSync(origen, `${VAR}/${g.id}/descartadas/${n}.png`)
      return Response.json({ ok: true })
    }
    if (p === '/api/elegir') {
      const b = new Uint8Array(await r.arrayBuffer()), w = Number(u.searchParams.get('w')), h = Number(u.searchParams.get('h'))
      if (b.length > 5e6 || new TextDecoder().decode(b.slice(8, 12)) !== 'WEBP' || !(w > 0 && h > 0)) return mal('Recorte inválido')
      writeFileSync(`${ELE}/${g.id}.webp`, b); copyFileSync(origen, png(g.id))
      elegidos[g.id] = { n, w, h, nombre: g.nombre, raza: g.raza, nivel: g.nivel, escalon: g.escalon, oro: g.oro, stats: g.stats, idea: FICHAS[g.id].idea }
      writeFileSync(DATOS, 'window.ELEGIDOS=' + JSON.stringify(elegidos, null, 1))
      return Response.json({ ok: true })
    }
    return mal('No existe', 404)
  },
})
const salir = () => { proc?.kill(); process.exit(0) }
process.on('SIGINT', salir); process.on('SIGTERM', salir)
console.log(`Taller listo: http://127.0.0.1:${servidor.port}`)
