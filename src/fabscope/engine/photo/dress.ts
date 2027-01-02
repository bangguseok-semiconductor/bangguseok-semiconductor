/* 이송 장비의 꾸밈: 받침 캐비닛 · 문 · 나사 · 배관 · 경광등. 공정 설명과는 관계없는 겉모습이에요 */
import * as T from 'three'
import type { Shape } from '../mesh.ts'
const box = new T.BoxGeometry(),
  round = new T.CylinderGeometry(1, 1, 1, 40)
const paint = 0xe9e9e4,
  inox = 0xb6bbbe,
  polished = 0x89959a,
  dark = 0x353a3f,
  rubber = 0x161d22
type P = [number, number, number]
export function dressCell() {
  const out: Shape[] = [],
    up = new T.Vector3(0, 1, 0),
    q = new T.Quaternion()
  const put = (geo: T.BufferGeometry, at: P, size: P, color: number, shine = false, turn = new T.Quaternion()) =>
    out.push({ key: '', geo, color, shine, mat: new T.Matrix4().compose(new T.Vector3(...at), turn, new T.Vector3(...size)) })
  const b = (x: number, y: number, z: number, w: number, h: number, d: number, c: number, shine = false) => put(box, [x, y, z], [w, h, d], c, shine)
  const cy = (x: number, y: number, z: number, r: number, h: number, c: number, shine = false) => put(round, [x, y, z], [r, h, r], c, shine)
  const front = new T.Quaternion().setFromUnitVectors(up, new T.Vector3(0, 0, 1))
  /* 꺾이는 곳이 둥근 배관 */
  const pipe = (pts: P[], r: number, c: number, soft = 0.09) => {
    const path = new T.CurvePath<T.Vector3>(),
      v = pts.map((p) => new T.Vector3(...p))
    let from = v[0]
    for (let i = 1; i < v.length - 1; i++) {
      const a = v[i].clone().lerp(v[i - 1], Math.min(0.5, soft / v[i].distanceTo(v[i - 1]))),
        e = v[i].clone().lerp(v[i + 1], Math.min(0.5, soft / v[i].distanceTo(v[i + 1])))
      path.add(new T.LineCurve3(from, a))
      path.add(new T.QuadraticBezierCurve3(a, v[i], e))
      from = e
    }
    path.add(new T.LineCurve3(from, v[v.length - 1]))
    const g = new T.TubeGeometry(path as unknown as T.Curve<T.Vector3>, v.length * 22, r, 12)
    put(g, [0, 0, 0], [1, 1, 1], c)
  }
  const nut = (x: number, y: number, z: number, r: number) => cy(x, y, z, r, 0.05, inox)
  /* 받침 캐비닛 */
  const cab = (x: number, z: number, w: number, d: number, doors: number, vent: number) => {
    b(x, 0.36, z, w - 0.012, 0.57, d - 0.012, paint)
    b(x, 0.045, z, w - 0.1, 0.09, d - 0.1, rubber)
    const f = z + d / 2
    for (let i = 0; i < doors; i++) {
      const dw = w / doors,
        cx = x - w / 2 + dw * (i + 0.5)
      b(cx, 0.36, f + 0.006, dw - 0.018, 0.53, 0.024, paint)
      b(cx + dw / 2 - 0.07, 0.38, f + 0.024, 0.022, 0.13, 0.02, dark)
      for (const s of [-1, 1]) for (const t of [-1, 1]) put(round, [cx + s * (dw / 2 - 0.03), 0.36 + t * 0.235, f + 0.019], [0.009, 0.008, 0.009], polished, false, front)
      if (i === vent) for (let j = 0; j < 7; j++) b(cx - 0.02, 0.2 + j * 0.026, f + 0.019, dw * 0.52, 0.01, 0.006, dark)
    }
    /* 윗판 둘레 나사 */
    const nx = Math.round(w / 0.27),
      nz = Math.round(d / 0.27)
    for (let i = 1; i < nx; i++) for (const s of [-1, 1]) cy(x - w / 2 + (w * i) / nx, 1.086, z + s * (d / 2 - 0.019), 0.0085, 0.01, dark)
    for (let i = 1; i < nz; i++) for (const s of [-1, 1]) cy(x + s * (w / 2 - 0.019), 1.086, z - d / 2 + (d * i) / nz, 0.0085, 0.01, dark)
  }
  cab(-2.54, 0, 0.85, 1.17, 1, -1)
  cab(-1.25, -0.35, 1.643, 2.4, 3, 2)
  cab(0, 0, 0.835, 1.56, 1, 0)
  cab(1.25, 0, 1.63, 1.87, 3, 0)
  cab(2.54, 0, 0.9, 1.44, 1, 0)
  /* 둥근 받침 둘레 나사 */
  for (const [x, z, r] of [[0, 0, 0.31], [2.54, 0, 0.4], [-1.25, -1.13, 0.311]]) for (let i = 0; i < 20; i++) cy(x + Math.cos((i * Math.PI) / 10) * r * 0.975, 1.166, z + Math.sin((i * Math.PI) / 10) * r * 0.975, 0.0085, 0.014, polished)
  for (const x of [-1.25, 1.25]) for (let i = 0; i < 12; i++) cy(x + Math.cos((i * Math.PI) / 6) * 0.209, 1.177, Math.sin((i * Math.PI) / 6) * 0.209, 0.009, 0.014, polished)
  /* 챔버 뒤 정합기와 가스 배관 */
  b(2.54, 1.3, -1.0, 0.62, 0.42, 0.36, paint)
  b(2.54, 1.52, -1.0, 0.58, 0.02, 0.32, inox)
  for (let i = 0; i < 6; i++) b(2.4 + i * 0.056, 1.3, -0.815, 0.018, 0.2, 0.01, dark)
  pipe([[2.34, 1.34, -0.82], [2.34, 1.34, -0.7], [2.34, 1.17, -0.56]], 0.02, rubber, 0.06)
  for (let i = 0; i < 4; i++) {
    const z = -1.02 - i * 0.07
    pipe([[1.78 + i * 0.06, 0.5, z], [1.78 + i * 0.06, 1.24 + i * 0.045, z], [2.24, 1.24 + i * 0.045, z]], 0.014, inox)
    nut(1.78 + i * 0.06, 1.14, z, 0.022)
  }
  /* 진공 배기 굵은 관 */
  pipe([[0.14, 0.3, -0.98], [0.14, 1.3, -0.98], [0.14, 1.3, -0.72]], 0.05, inox, 0.14)
  for (const y of [0.7, 1.08]) cy(0.14, y, -0.98, 0.072, 0.03, inox)
  cy(-0.2, 1.17, -0.66, 0.04, 0.14, inox)
  cy(-0.2, 1.255, -0.66, 0.055, 0.045, dark)
  /* 경광등 */
  const lx = -1.97,
    lz = -1.44
  cy(lx, 1.32, lz, 0.017, 0.5, inox)
  ;[0x2fd07a, 0xd98a1a, 0xb3261e].forEach((c, i) => {
    cy(lx, 1.6 + i * 0.09, lz, 0.042, 0.082, c, !i)
  })
  cy(lx, 1.85, lz, 0.044, 0.02, rubber)
  return out
}
