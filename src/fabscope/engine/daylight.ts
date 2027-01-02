/* 미리 계산해 둔 빛. 천장 등에서 나온 빛이 벽 · 바닥 · 장비에 튕기는 것까지 tools/light 에서 한 번 계산해 두고,
   여기서는 조각마다 그 그림(light.webp)의 어느 칸을 쓰는지만 찾아요 */
import type { Shape } from './mesh.ts'
import { load } from './host.ts'
import { fingerprint } from './surfaces.ts'
export const hash = (p: Shape) => {
  let h = 0x811c9dc5
  for (const c of fingerprint(p)) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193)
  return h >>> 0
}
/** 큰 칸부터 줄지어 채워요. bake.cpp 의 pack() 과 똑같은 순서여야 해요 */
export function pack(sizes: Uint16Array, width: number, gap: number) {
  const n = sizes.length / 2,
    rects = new Float32Array(n * 4),
    order = Array.from({ length: n }, (_, i) => i).filter((i) => sizes[i * 2])
  order.sort((a, b) => sizes[b * 2 + 1] - sizes[a * 2 + 1] || sizes[b * 2] - sizes[a * 2] || a - b)
  let x = 0, y = 0, tall = 0
  for (const i of order) {
    const w = sizes[i * 2] + gap * 2, h = sizes[i * 2 + 1] + gap * 2
    if (x + w > width) { y += tall; x = tall = 0 }
    rects.set([x + gap, y + gap, w - gap * 2, h - gap * 2], i * 4)
    tall = Math.max(tall, h)
    x += w
  }
  return { rects, height: y + tall }
}
async function read() {
  const [bin, image] = await Promise.all([load('light.bin'), load('light.webp')])
  const raw = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  /* 머리말: 조각 수 · 그림 너비 · 높이 · 여백 · 공기 칸 x y z */
  const [count, width, height, gap, nx, ny, nz] = new Uint32Array(raw, 0, 7),
    ids = new Uint32Array(raw, 32, count),
    sizes = new Uint16Array(raw, 32 + count * 4, (count * 6 + 1) * 2),
    air = new Uint8Array(raw, 32 + count * 4 + sizes.byteLength, nx * ny * nz * 6),
    { rects, height: tall } = pack(sizes, width, gap)
  if (tall > height) throw Error('Outdated light')
  const where = new Map<number, Float32Array>()
  ids.forEach((id, i) => where.set(id, rects.subarray((i * 6 + 1) * 4, (i * 6 + 7) * 4)))
  const bitmap = await createImageBitmap(new Blob([image], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
  return { where, floor: rects.subarray(0, 4), width, height, air, grid: [nx, ny, nz] as const, bitmap }
}
let cached: ReturnType<typeof read> | undefined
export const daylight = () => (cached ??= read())
