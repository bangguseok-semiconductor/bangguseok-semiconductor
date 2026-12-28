import { make, type V } from './mesh.ts'
import { bake, home, draw } from './render.ts'
import { order } from './line.ts'
// Camera intrinsics and extrinsics match the 36 mm sensor used in art/render.py.
export function surface(k: number, ctx: CanvasRenderingContext2D) {
  const targets = [
    [-0.192, 2.068, -0.3],
    [0, 1.548, -0.036],
    [0, 1.634, -0.36],
    [0, 1.249, -0.287],
    [0, 1.249, -0.287],
    [0, 1.052, -0.333],
    [0, 1.398, -0.16],
    [0, 1.198, 0],
  ]
  const eye = [
    [4.51, 4.711, 9.83],
    [4.151, 4.52, 8.6],
    [-4.193, 5.571, 9.236],
    [4.553, 6.22, 7.454],
    [4.458, 6.119, 8.037],
    [4.234, 6.445, 7.086],
    [-3.596, 4.418, 8.7],
    [3.126, 4.97, 7.922],
  ][k] as V
  const mm = [43, 42, 41, 40, 40, 41, 44, 44][k]
  const [x, y, z] = eye.map((a, j) => a - targets[k][j] + [0, 0.14, -0.097][j])
  const v = {
    id: order[k],
    cut: true,
    detail: true,
    exploded: 0,
    utility: -1,
    removed: [],
    part: '',
    floor: 1,
    xray: false,
    oht: false,
  }
  const m = make(v),
    a = bake(m, v)
  const w = ctx.canvas.width,
    h = ctx.canvas.height
  const result = draw(
    ctx,
    m,
    v,
    {
      ...home(),
      at: eye,
      walk: true,
      pitch: Math.atan2(y, Math.hypot(x, z)),
      yaw: Math.atan2(x, z),
      zoom: (w * mm) / 36 / (h * 0.735),
    },
    a,
  )
  const { hit, keys } = result
  const targetsByKey: Record<string, number[]> = {}
  // Estimate the center of a visible surface from the distance transform of its silhouette.
  const dist = new Uint16Array(hit.length)
  for (let j = w; j < hit.length - w; j++) {
    const p = hit[j]
    if (p) dist[j] = 1 + Math.min(hit[j - 1] === p ? dist[j - 1] : 0, hit[j - w] === p ? dist[j - w] : 0)
  }
  for (let j = hit.length - w - 1; j >= w; j--) {
    const p = hit[j]
    if (!p) continue
    const d = (dist[j] = Math.min(
      dist[j],
      1 + Math.min(hit[j + 1] === p ? dist[j + 1] : 0, hit[j + w] === p ? dist[j + w] : 0),
    ))
    const name = keys[p]
    if (!targetsByKey[name] || targetsByKey[name][2] < d)
      targetsByKey[name] = [((j % w) + 0.5) / w, (Math.floor(j / w) + 0.5) / h, d]
  }
  return {
    targetsByKey,
    pick: (x: number, y: number) => keys[hit[Math.floor(x * w) + Math.floor(y * h) * w]],
  }
}
