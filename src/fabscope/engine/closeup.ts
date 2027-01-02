import * as T from 'three'
import type { Model, Shape, V, View } from './mesh.ts'
import { bake, draw, frameProjection, type Camera } from './render.ts'
/* 부품을 고르면 그 부품이 크게 보이는 자리로 눈을 옮겨요. 같은 부품이 여러 개면 가장 잘 보이는 하나를 골라요 */
export type Lump = { box: T.Box3; at: V; size: V }
const GAP = 0.06
/** 이름이 같은 조각을 서로 붙은 덩어리끼리 묶어요 */
export function lumps(pieces: Shape[], name: string): Lump[] {
  let all: T.Box3[] = []
  for (const p of pieces) {
    if (p.key !== name) continue
    if (!p.geo.boundingBox) p.geo.computeBoundingBox()
    let b = p.geo.boundingBox!.clone().applyMatrix4(p.mat)
    /* 새 조각이 닿는 덩어리를 모두 하나로 합쳐요 */
    for (let again = true; again; ) {
      again = false
      const near = b.clone().expandByScalar(GAP)
      all = all.filter((o) => {
        if (!near.intersectsBox(o)) return true
        b = b.union(o)
        again = true
        return false
      })
    }
    all.push(b)
  }
  return all.map((box) => ({ box, at: box.getCenter(new T.Vector3()).toArray() as V, size: box.getSize(new T.Vector3()).toArray() as V }))
}
/** 덩어리가 화면 가운데(y는 높이 비율)에 오고 화면의 fill만큼 차게 맞춘 눈 */
export function aim(m: Model, v: View, base: Camera, l: Lump, w: number, h: number, y = 0.42, fill = 0.24): Camera {
  const c = { ...base, dx: 0, dy: 0, zoom: 1 },
    f = frameProjection(m, v, c, w, h)
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9
  for (let i = 0; i < 8; i++) {
    const [X, Y] = f.project(i & 1 ? l.box.max.x : l.box.min.x, i & 2 ? l.box.max.y : l.box.min.y, i & 4 ? l.box.max.z : l.box.min.z)
    x0 = Math.min(x0, X)
    x1 = Math.max(x1, X)
    y0 = Math.min(y0, Y)
    y1 = Math.max(y1, Y)
  }
  const zoom = Math.min(3, Math.max(1, Math.min((w * fill) / Math.max(1, x1 - x0), (h * fill * 0.9) / Math.max(1, y1 - y0))))
  const near = { ...c, zoom },
    [X, Y] = frameProjection(m, v, near, w, h).project(...l.at)
  return { ...near, dx: 0.5 - X / w, dy: y - Y / h }
}
/** 다른 부품에 가리지 않고 가장 크게 보이는 눈을 찾아요. 지금 보던 방향과 비슷한 쪽을 먼저 쳐요 */
export function closeup(m: Model, v: View, base: Camera, w: number, h: number): Camera | null {
  const all = lumps(m.pieces, v.part)
  if (!all.length || w < 2 || h < 2) return null
  const c = document.createElement('canvas')
  c.width = 120
  c.height = Math.max(60, Math.round((120 * h) / w))
  const ctx = c.getContext('2d', { willReadFrequently: true })!,
    raw = bake(m, v),
    key = raw.keys.indexOf(v.part)
  let best: Camera | null = null,
    top = -1
  /* 휴대폰은 설명이 그림 밖(아래 시트)에 있어서 한가운데에 둬요 */
  const phone = innerWidth <= 600
  /* 큰 덩어리부터 넷까지만 */
  const some = all.sort((a, b) => b.size[0] * b.size[1] + b.size[2] * b.size[1] + b.size[0] * b.size[2] - (a.size[0] * a.size[1] + a.size[2] * a.size[1] + a.size[0] * a.size[2])).slice(0, 4)
  for (const l of some)
    for (const pitch of [0.4, 0.72])
      for (const turn of [0, 0.7, -0.7, 1.4, -1.4]) {
        const cam = aim(m, v, { ...base, yaw: base.yaw + turn, pitch }, l, w, h, phone ? 0.52 : 0.42),
          r = draw(ctx, m, v, cam, raw)
        let n = 0
        for (let y = Math.floor(r.h * 0.12); y < r.h * 0.74; y++) for (let x = 0; x < r.w; x++) if (r.hit[y * r.w + x] === key) n++
        const score = n * (1 - Math.abs(turn) * 0.16)
        if (score > top) {
          top = score
          best = cam
        }
      }
  return best
}
