/* 8대 공정 라인의 꾸밈: 장비 지붕의 배기관 · 팬 · 케이블, 옆면의 가스 배관판.
   이미 있는 부품과 부딪치지 않는 자리만 골라 놓고, 겉면을 걷을 때 함께 사라지도록 장비 번호(bay)를 붙여요 */
import * as T from 'three'
import type { Model, Shape } from './mesh.ts'
import { station } from './line.ts'
const cube = new T.BoxGeometry(),
  tube = new T.CylinderGeometry(1, 1, 1, 24),
  Y = new T.Vector3(0, 1, 0)
const shell = 0xe9e9e4,
  inox = 0xb6bbbe,
  polished = 0x89959a,
  iron = 0x353a3f,
  rubber = 0x161d22,
  blue = 0x2f6fb0,
  red = 0xb3261e,
  yellow = 0xe0a81c
type Box = [number, number, number, number, number, number]
const extent = (p: Shape): Box => {
  const e = p.mat.elements,
    h = p.geo.type === 'BoxGeometry' ? [0.5, 0.5, 0.5] : p.geo.type === 'CylinderGeometry' ? [1, 0.5, 1] : [1.05, 1.05, 1.05],
    r = [0, 1, 2].map((i) => Math.abs(e[i]) * h[0] + Math.abs(e[4 + i]) * h[1] + Math.abs(e[8 + i]) * h[2])
  return [e[12] - r[0], e[13] - r[1], e[14] - r[2], e[12] + r[0], e[13] + r[1], e[14] + r[2]]
}
export function dressLine(m: Model): Model {
  const extra: Shape[] = []
  for (let bay = 1; bay <= 8; bay++) {
    const s = station(bay - 1),
      own = m.pieces.filter((p) => p.bay === bay),
      name = own[0]?.key ?? '',
      boxes = own.map(extent),
      all = [...boxes, ...m.pieces.filter((p) => !p.bay).map(extent).filter((b) => b[3] > s.x - 2.8 && b[0] < s.x + 2.8 && b[1] < 4.9)]
    if (!boxes.length) continue
    const put = (geo: T.BufferGeometry, x: number, y: number, z: number, a: number, b: number, c: number, color: number, q = new T.Quaternion()) =>
      void extra.push({ geo, key: name, color, shine: false, bay, mat: new T.Matrix4().compose(new T.Vector3(x, y, z), q, new T.Vector3(a, b, c)) })
    const b = (x: number, y: number, z: number, w: number, h: number, d: number, c: number) => put(cube, x, y, z, w, h, d, c)
    const cy = (x: number, y: number, z: number, r: number, h: number, c: number) => put(tube, x, y, z, r, h, r, c)
    const rod = (p: T.Vector3, q: T.Vector3, r: number, c: number) => {
      const d = q.clone().sub(p),
        len = d.length()
      if (len > 1e-4) put(tube, (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2, r, len + r * 0.5, r, c, new T.Quaternion().setFromUnitVectors(Y, d.normalize()))
    }
    const wire = (pts: [number, number, number][], r: number, c: number, n = 14) => {
      const path = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'centripetal').getPoints(n)
      for (let i = 1; i < path.length; i++) rod(path[i - 1], path[i], r, c)
    }
    /* 이 자리의 지붕 높이: 위에서 내려다볼 때 처음 닿는 넓은 판 */
    const roof = (x: number, z: number) => {
      let y = 0
      for (const q of boxes) if (q[4] < 3.6 && q[0] < x && q[3] > x && q[2] < z && q[5] > z && (q[3] - q[0]) * (q[5] - q[2]) > 0.35) y = Math.max(y, q[4])
      return y
    }
    /* 공정 이름판 앞은 비워 둬요 */
    const signs = all.filter((q) => q[1] > 3.1 && q[4] < 3.7 && q[3] - q[0] > 1.4 && q[3] - q[0] < 1.7 && q[5] - q[2] < 0.08)
    const hides = (x: number, z: number, h: number) => h > 1 && signs.some((q) => x > q[0] - 0.2 && x < q[3] + 0.2 && Math.abs(z) < Math.abs(q[2]) + 0.25)
    const clear = (q: Box) => !all.some((o) => o[0] < q[3] && o[3] > q[0] && o[1] < q[4] && o[4] > q[1] && o[2] < q[5] && o[5] > q[2])
    /** 지붕에서 w x d 크기가 평평하게 비어 있는 자리 찾기 */
    const spots: Box[] = []
    const find = (w: number, d: number, h: number, from: number, lift = 0.01) => {
      for (let i = 0; i < 420; i++) {
        const u = ((i * 0.618 + from) % 1) * 2 - 1,
          v = ((i * 0.7549 + from * 0.5) % 1) * 2 - 1,
          x = s.x + u * 1.9,
          z = s.z + v * 1.9 + s.side * 0.2,
          y = roof(x, z)
        if (y < 1.7 || hides(x, z, h)) continue
        if ([[-1, -1], [1, -1], [-1, 1], [1, 1]].some(([a, c]) => Math.abs(roof(x + (a * w) / 2, z + (c * d) / 2) - y) > 0.01)) continue
        const q: Box = [x - w / 2, y + lift, z - d / 2, x + w / 2, y + h, z + d / 2]
        if (!clear(q) || spots.some((o) => o[0] < q[3] + 0.06 && o[3] > q[0] - 0.06 && o[2] < q[5] + 0.06 && o[5] > q[2] - 0.06)) continue
        spots.push(q)
        return { x, y, z }
      }
      return null
    }
    /* 주름 배기관 두 개 */
    for (let n = 0; n < 2; n++) {
      const a = find(0.34, 0.34, 2.4, 0.13 + n * 0.37 + bay * 0.071, 0.03)
      if (!a) continue
      const top = 4.95,
        r = 0.1
      b(a.x, a.y + 0.02, a.z, 0.32, 0.04, 0.32, inox)
      for (const i of [-1, 1]) for (const j of [-1, 1]) cy(a.x + i * 0.13, a.y + 0.046, a.z + j * 0.13, 0.012, 0.014, iron)
      cy(a.x, (a.y + top) / 2, a.z, r, top - a.y, inox)
      for (let y = a.y + 0.12; y < top; y += 0.16) cy(a.x, y, a.z, r * 1.09, 0.03, polished)
      cy(a.x, a.y + 0.5, a.z, r * 1.28, 0.05, iron)
    }
    /* 팬 필터 */
    for (let n = 0; n < 2; n++) {
      let k = 1,
        a = find(0.62, 0.62, 0.3, 0.41 + n * 0.29 + bay * 0.053)
      for (const size of [0.8, 0.62]) if (!a) a = find(0.62 * (k = size), 0.62 * size, 0.3, 0.41 + n * 0.29 + bay * 0.053)
      if (!a) continue
      b(a.x, a.y + 0.07, a.z, 0.6 * k, 0.14, 0.6 * k, shell)
      b(a.x, a.y + 0.143, a.z, 0.5 * k, 0.008, 0.5 * k, iron)
      for (let i = -6; i <= 6; i++) b(a.x + i * 0.038 * k, a.y + 0.152, a.z, 0.012, 0.014, 0.5 * k, polished)
      b(a.x, a.y + 0.156, a.z, 0.5 * k, 0.012, 0.014, inox)
      wire([[a.x + 0.3 * k, a.y + 0.07, a.z + 0.1], [a.x + 0.4, a.y + 0.1, a.z + 0.12], [a.x + 0.44, a.y + 0.02, a.z + 0.2]], 0.011, rubber, 6)
    }
    /* 천장에서 내려와 지붕으로 들어가는 케이블 묶음 */
    const a = find(0.3, 0.2, 1.6, 0.77 + bay * 0.03, 0.03)
    if (a) {
      b(a.x, a.y + 0.04, a.z, 0.3, 0.08, 0.16, iron)
      ;[rubber, rubber, blue, rubber, yellow].forEach((c, i) => {
        const o = (i - 2) * 0.05
        wire([[a.x + o, a.y + 0.06, a.z], [a.x + o * 1.1, a.y + 0.5, a.z + 0.01 * i], [a.x + o * 1.6 + 0.08, a.y + 1.2, a.z + 0.05], [a.x + o * 0.6 + 0.02, 4.1, a.z + 0.02 * i], [a.x + o * 0.5, 4.95, a.z]], 0.013 + (i % 2) * 0.005, c)
      })
    }
    /* 옆면의 가스 배관판: 이웃 장비 사이로 보이는 자리 */
    for (const dir of [-1, 1]) {
      const z = s.z + s.side * 0.55
      let wall = -Infinity
      for (const q of boxes) if (q[1] < 0.9 && q[4] > 1.75 && q[2] < z - 0.34 && q[5] > z + 0.34 && q[5] - q[2] > 0.7) wall = Math.max(wall, dir > 0 ? q[3] : -q[0])
      if (!Number.isFinite(wall)) continue
      const x0 = dir * wall,
        q: Box = [Math.min(x0 + dir * 0.012, x0 + dir * 0.17), 0.75, z - 0.33, Math.max(x0 + dir * 0.012, x0 + dir * 0.17), 1.8, z + 0.33]
      if (!clear(q)) continue
      b(x0 + dir * 0.012, 1.28, z, 0.024, 0.98, 0.62, inox)
      for (let i = 0; i < 4; i++) {
        const zz = z - 0.22 + i * 0.145,
          x = x0 + dir * 0.07
        cy(x, 1.3, zz, 0.013, 1.02, polished)
        b(x, 1.5, zz, 0.05, 0.055, 0.05, inox)
        cy(x + dir * 0.001, 1.55, zz, 0.024, 0.05, polished)
        cy(x, 1.59, zz, 0.027, 0.03, [blue, blue, red, blue][i])
        b(x + dir * 0.01, 1.2, zz, 0.075, 0.16, 0.06, shell)
        b(x + dir * 0.01, 1.295, zz, 0.06, 0.03, 0.05, iron)
        cy(x, 0.95, zz, 0.022, 0.03, inox)
      }
    }
  }
  /* 방에 붙은 설비: 스프링클러 · 감지기 · 벽 아래 둥근 마감 · 소화기 */
  const room = (geo: T.BufferGeometry, x: number, y: number, z: number, a: number, b: number, c: number, color: number, r?: [number, number, number]) =>
    void extra.push({ geo, key: 'ROOM', color, shine: false, mat: new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...(r ?? [0, 0, 0]))), new T.Vector3(a, b, c)) })
  for (let x = -9; x <= 9; x += 6)
    for (const z of [-5.83, -1.83, 2.17, 6.17]) {
      room(tube, x, 5.19, z, 0.045, 0.012, 0.045, shell)
      room(tube, x, 5.15, z, 0.014, 0.08, 0.014, inox)
      room(tube, x, 5.105, z, 0.034, 0.006, 0.034, polished)
    }
  for (let x = -7; x <= 7; x += 7) {
    room(tube, x, 5.17, 0.17, 0.075, 0.05, 0.075, shell)
    room(tube, x, 5.135, 0.17, 0.05, 0.026, 0.05, iron)
  }
  for (const s of [-1, 1]) {
    room(cube, 0, 0.045, s * 7.66, 23.4, 0.07, 0.03, inox)
    for (const z of [-1.75, 1.75]) {
      const x = s * 11.62
      room(tube, x, 0.36, z, 0.078, 0.44, 0.078, red)
      room(tube, x, 0.62, z, 0.034, 0.09, 0.034, iron)
      room(cube, x - s * 0.03, 0.68, z, 0.13, 0.03, 0.03, iron)
      room(cube, x - s * 0.08, 0.37, z, 0.006, 0.16, 0.09, shell)
      room(cube, x, 0.11, z, 0.2, 0.05, 0.2, iron)
    }
  }
  return extra.length ? { ...m, pieces: [...m.pieces, ...extra] } : m
}
