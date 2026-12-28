import type { Camera } from './render.ts'
export type Lens = ReturnType<typeof initRenderer>
export const pose = (w: number, h: number, c: Camera) => [
  w,
  h,
  ...c.at,
  Math.sin(c.yaw),
  Math.cos(c.yaw),
  Math.sin(c.pitch),
  Math.cos(c.pitch),
  c.zoom,
]
export function initRenderer(binary: WebAssembly.Module, prints: Uint8Array, ambient?: Uint8Array) {
  const instance = new WebAssembly.Instance(binary)
  const r = instance.exports as unknown as {
    memory: WebAssembly.Memory
    lettering: () => number
    lights: () => number
    storage: () => number
    setup: (n: number) => number
    camera: (...args: number[]) => void
    render: (...args: number[]) => void
    rgbOut: () => number
    depthOut: () => number
    idOut: () => number
  }
  const mem = r.memory.buffer
  const byte = new Uint8Array(mem)
  if (prints.byteLength !== 2048 * 2048 * 4) throw Error('Incorrect decal data')
  byte.set(prints, r.lettering())
  if (ambient) {
    if (ambient.byteLength !== 2048 * 3200) throw Error('Incorrect light map dimensions')
    byte.set(ambient, r.lights())
  }
  return {
    load: (data: Float32Array) => {
      const n = data.length / 44
      if (n > 15000 || n < 1 || n % 1) throw Error('Invalid scene')
      new Float32Array(mem, r.storage(), data.length).set(data)
      if (r.setup(n) < 1) throw Error('Scene could not be indexed')
    },
    camera: (parameters: number[]) => r.camera(...parameters),
    tile: (x: number, y: number, w: number, h: number, samples: number) => {
      const n = w * h
      if (n > 65536) throw Error('Oversize tile')
      r.render(x, y, w, h, samples)
      return {
        rgba: new Uint8ClampedArray(mem, r.rgbOut(), 4 * n),
        z: new Float32Array(mem, r.depthOut(), n),
        parts: new Uint16Array(mem, r.idOut(), n),
      }
    },
  }
}
