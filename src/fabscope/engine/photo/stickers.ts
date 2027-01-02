/* 장비 문짝에 있는 작은 흰 딱지 자리에 읽을 수 있는 라벨을 붙여요 */
import * as T from 'three'
import type { Shape } from '../mesh.ts'
import type { Print } from './prints.ts'
const near = (a: number, b: number) => Math.abs(a - b) < 0.004
export function stickers(list: Shape[]) {
  const labels: Print[] = [],
    hide = new Set<T.Matrix4>(),
    spots: T.Vector3[] = []
  const size = (m: T.Matrix4) => {
    const e = m.elements
    return [Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])]
  }
  for (const p of list) {
    if (p.color !== 0xfdfdf9) continue
    const [w, h] = size(p.mat)
    if (!near(w / h, 0.124 / 0.065) && Math.abs(w / h - 1.9) > 0.05) continue
    const e = p.mat.elements,
      at = new T.Vector3(e[12], e[13], e[14]),
      to = new T.Vector3(e[8], e[9], e[10]).normalize(),
      i = labels.length
    spots.push(at)
    hide.add(p.mat)
    labels.push({ cell: (['volt', 'pinch', 'hot'] as const)[i % 3], at: [at.x + to.x * 0.004, at.y + to.y * 0.004, at.z + to.z * 0.004], w: w * 1.15, h: w * 0.575, to: [to.x, to.y, to.z] })
  }
  /* 딱지 위의 색 띠와 줄은 라벨로 바뀌었으니 빼요 */
  const v = new T.Vector3()
  for (const p of list) {
    if (p.color !== 0xf5a322 && p.color !== 0x353a3f) continue
    const [w, h] = size(p.mat)
    if (w > 0.13 || h > 0.02) continue
    v.setFromMatrixPosition(p.mat)
    if (spots.some((s) => s.distanceTo(v) < 0.03)) hide.add(p.mat)
  }
  return { labels, hide }
}
