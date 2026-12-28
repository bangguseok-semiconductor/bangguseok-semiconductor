import type { Model, Shape } from './mesh.ts'
import { make } from './mesh.ts'
import { order } from './line.ts'
export const WIDTH = 2048
export const seed = () =>
  make({
    id: order[4],
    detail: false,
    fp: true,
    cut: false,
    xray: false,
    exploded: 0,
    oht: true,
    utility: -1,
    part: '',
    removed: [],
    floor: 1,
  })
export const fingerprint = (p: Shape) =>
  [p.color, ...p.mat.elements.map((n) => Math.round(n * 10000))].join('/')
export function packLights(model: Model) {
  let y = 0
  const coordinates = new Map<string, number[]>()
  for (const p of model.pieces) {
    const a = p.mat.elements
    const r = [0, 4, 8].map((i) => Math.hypot(a[i], a[i + 1], a[i + 2]))
    const faces: number[] = []
    const floor = a[13] < 0
    const wall = Math.abs(a[14]) > 7.1 || Math.abs(a[12]) > 11
    const density = floor ? 34 : a[13] > 4.2 ? 18 : wall ? 16 : Math.abs(a[14]) < 3.37 ? 54 : 24
    for (let face = 0; face < 6; face++) {
      const axis = face >> 1
      const tiny =
        p.geo.type !== 'BoxGeometry' || (floor && face !== 2) || p.shine || p.finish || Math.min(...r) < 0.001
      const size = (v: number) => (tiny ? 1 : Math.max(1, Math.min(512, Math.ceil(v * density))))
      const w = size(r[(axis + 1) % 3]),
        h = size(r[(axis + 2) % 3])
      faces.push(0, 0, w, h)
    }
    coordinates.set(fingerprint(p), faces)
  }
  const tiles = [...coordinates.values()].flatMap((a) => [0, 4, 8, 12, 16, 20].map((i) => ({ a, i })))
  tiles.sort((t, q) => q.a[q.i + 3] - t.a[t.i + 3])
  let x = 0,
    r = 0
  for (const { a, i } of tiles) {
    if (x + a[i + 2] > WIDTH) {
      y += r
      x = r = 0
    }
    a[i] = x
    a[i + 1] = y
    r = Math.max(r, a[i + 3])
    x += a[i + 2]
  }
  y += r
  return { coordinates, height: y }
}
export type LightMap = ReturnType<typeof packLights>
export function stream(m: Model, layout: LightMap, highlight = '') {
  const result = new Float32Array(m.pieces.length * 44)
  for (let i = 0; i < m.pieces.length; i++) {
    const p = m.pieces[i],
      j = i * 44
    result[j] = p.geo.type === 'BoxGeometry' ? 0 : p.geo.type === 'CylinderGeometry' ? 1 : 2
    result[j + 1] = highlight && p.key === 'PART:' + highlight ? 0x12d4e8 : p.color
    result[j + 2] = p.finish || 0
    result[j + 3] = p.shine ? 1 : 0
    result.set(p.mat.elements, j + 4)
    const map = layout.coordinates.size ? layout.coordinates.get(fingerprint(p)) : undefined
    if (map) result.set(map, j + 20)
  }
  return result
}
