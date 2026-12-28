import type { Model } from './mesh.ts'
import type { Camera } from './render.ts'
import { installSurfaces } from './render.ts'
import { pose } from './tracer.ts'
import { seed, stream, packLights } from './surfaces.ts'
function payload(name: string) {
  const txt = document.getElementById(name)?.textContent
  if (!txt) throw Error('No offline render data')
  const raw = atob(txt),
    buf = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i)
  return buf
}
async function readLighting() {
  const decoded = new Blob([payload('illumination')]).stream().pipeThrough(new DecompressionStream('gzip'))
  const ambient = new Uint8Array(await new Response(decoded).arrayBuffer())
  const bitmap = await createImageBitmap(new Blob([payload('markings')], { type: 'image/png' }))
  const bmp = document.createElement('canvas')
  bmp.width = bmp.height = 2048
  const ctx = bmp.getContext('2d')!
  ctx.drawImage(bitmap, 0, 0)
  bitmap.close()
  const prints = new Uint8Array(ctx.getImageData(0, 0, 2048, 2048).data.buffer)
  const layout = packLights(seed())
  if (layout.height > 3200) throw Error('Outdated light map')
  installSurfaces({ ambient, prints, layout })
  return { ambient, prints, layout, bmp }
}
let cached: ReturnType<typeof readLighting> | undefined
export function lighting() {
  return (cached ??= readLighting())
}
type Finish = {
  c: Camera
  width: number
  height: number
  w: number
  h: number
  z: Float32Array
  parts: Uint16Array
}
type Job = Finish & {
  id: number
  pixels: Uint8ClampedArray
  pending: number
  tiles: number[][]
  samples: number
}

export function optics(
  canvas: HTMLCanvasElement,
  world: Model,
  part: string,
  quality: number,
  report: (s: string) => void,
) {
  const pool: Worker[] = []
  const idle = new Set<Worker>()
  const ctx = canvas.getContext('2d', { alpha: false })!
  let ready = false
  let current: Finish | undefined,
    job: Job | undefined,
    last = -1,
    timer = 0,
    disposed = false,
    failed = false,
    url = '',
    available = false
  let request: Pick<Finish, 'c' | 'width' | 'height'> | undefined

  const count = Math.max(2, Math.min(6, (navigator.hardwareConcurrency || 5) - 1))
  const stop = () => {
    for (const w of pool) w.terminate()
    pool.length = 0
    idle.clear()
    if (url) URL.revokeObjectURL(url)
    url = ''
  }
  const hide = () => {
    canvas.style.opacity = '0'
    ready = false
    current = undefined

    job = undefined
    clearTimeout(timer)
  }
  function disable() {
    if (disposed || failed) return
    failed = true
    hide()
    stop()
    report('기본 화질')
  }
  function schedule(wk: Worker) {
    const tile = job?.tiles.pop()
    if (!tile || !job) {
      idle.add(wk)
      return
    }
    idle.delete(wk)
    const { w, h, c, id, samples } = job
    const [x, y, dx, dy] = tile
    wk.postMessage({ type: 'tile', camera: pose(w, h, c), id, x, y, w: dx, h: dy, samples })
  }
  function start() {
    if (!available || !request || disposed || failed || job || current) return
    const { width, height, c } = request
    const scale = Math.min(
      quality === 2
        ? Math.max(1.5, Math.min(devicePixelRatio, 2))
        : Math.min(1.4, Math.max(1, devicePixelRatio)),
      (quality === 2 ? 3200 : 2304) / width,
      Math.sqrt((quality === 2 ? 5400000 : 2920000) / (width * height)),
    )
    const w = Math.max(1, Math.round(width * scale)),
      h = Math.max(1, Math.round(height * scale))
    const tiles: number[][] = []
    for (let y = 0; y < h; y += 80)
      for (let x = 0; x < w; x += 96) tiles.push([x, y, Math.min(96, w - x), Math.min(80, h - y)])
    job = {
      c,
      width,
      height,
      w,
      h,
      z: new Float32Array(w * h),
      parts: new Uint16Array(w * h),
      pixels: new Uint8ClampedArray(w * h * 4),
      id: ++last,
      tiles,
      pending: tiles.length,
      samples: quality === 2 ? 4 : 2,
    }
    report('조명 계산 중')
    for (const wk of [...idle]) schedule(wk)
  }
  function done(q: Job) {
    canvas.width = q.w
    canvas.height = q.h
    const image = new ImageData(q.pixels as Uint8ClampedArray<ArrayBuffer>, q.w, q.h)
    ctx.putImageData(image, 0, 0)
    const { width, height, c, z, w, h, parts } = q
    current = { width, height, c, z, w, h, parts }
    job = undefined
    ready = true
  }
  function handler(wk: Worker, e: MessageEvent) {
    const tile = e.data
    if (disposed || failed) return
    if (job && tile.id === job.id) {
      const { x, y, w, h, z, parts, rgba } = tile
      for (let l = 0; l < h; l++) {
        const dst = x + (l + y) * job.w
        job.z.set(z.subarray(l * w, l * w + w), dst)
        job.parts.set(parts.subarray(l * w, l * w + w), dst)
        job.pixels.set(rgba.subarray(4 * l * w, 4 * (l * w + w)), 4 * dst)
      }
      if (--job.pending === 0) done(job)
    }
    schedule(wk)
  }
  async function init() {
    const [data, wasm] = await Promise.all([lighting(), WebAssembly.compile(payload('rays'))])
    if (disposed) return
    const code = wasm
    const { prints, ambient, layout } = data
    available = true
    const scene = stream(world, layout, part)
    url = URL.createObjectURL(new Blob([payload('tile-worker')], { type: 'text/javascript' }))
    for (let i = 0; i < count; i++) {
      const wk = new Worker(url)
      pool.push(wk)
      wk.onerror = () => disable()
      wk.onmessage = (e) => handler(wk, e)
      wk.postMessage({ type: 'start', binary: code, prints, ambient })
      wk.postMessage({ type: 'update', scene })
    }
    if (request) {
      clearTimeout(timer)
      timer = window.setTimeout(start, 340)
    }
  }
  if (quality) {
    report('이동 중')
    init().catch(disable)
  } else report('기본 화질')
  return {
    move(c: Camera, width: number, height: number) {
      if (!quality || failed) return
      hide()
      request = { c, width, height }
      report('이동 중')
      timer = window.setTimeout(start, 380)
    },
    present() {
      if (ready && current) {
        ready = false
        canvas.style.opacity = '1'
        report(quality === 2 ? '초고화질' : '고화질')
      }
      return current ? { depth: current.z, w: current.w, h: current.h } : undefined
    },
    active: () => !!current,
    hit(x: number, y: number) {
      if (!current) return ''
      const i = Math.floor(x * current.w) + current.w * Math.floor(y * current.h)
      return world.pieces[current.parts[i] - 1]?.key || ''
    },
    dispose() {
      disposed = true
      stop()
      hide()
    },
  }
}
