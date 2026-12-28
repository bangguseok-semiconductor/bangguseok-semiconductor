import * as T from 'three'
import type { Model, Shape } from './mesh.ts'
import { order } from './line.ts'
import type { Robot, V2 } from './sequence.ts'
const box = new T.BoxGeometry(),
  round = new T.CylinderGeometry(1, 1, 1, 40)
const steel = 0xb1c2cd,
  dark = 0x30475b,
  mid = 0x6a8094,
  white = 0xebf0ee,
  black = 0x142332
const math = Math.PI
export function mechanism(s: Robot, k: number) {
  const pieces: Shape[] = []
  function part(
    key: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    a = 0,
    cylinder = false,
    shine = false,
  ) {
    const mat = new T.Matrix4()
      .makeRotationY(-a)
      .scale(new T.Vector3(w, h, d))
      .setPosition(x, y, z)
    pieces.push({ key, mat, color, geo: cylinder ? round : box, shine })
  }
  const disc = (
    key: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    color: number,
    shine = false,
  ) => part(key, x, y, z, r, h, r, color, 0, true, shine)
  const base = (x: number, z: number, w: number, d: number, id: string) => {
    part(id, x, 0.85, z, w, 0.41, d, dark)
    part(id, x, 1.056, z, w + 0.012, 0.053, d + 0.01, steel)
    part(id, x, 1.088, z, w - 0.073, 0.016, d - 0.074, mid)
    part(id, x, 0.951, z + d / 2 + 0.007, w - 0.12, 0.14, 0.015, black)
    for (let j = 0; j < 3; j++)
      part(
        id,
        x - w / 2 + 0.12 + 0.06 * j,
        0.957,
        z + d / 2 + 0.019,
        0.03,
        0.03,
        0.014,
        j === 0 ? 0x42e5b1 : mid,
        0,
        false,
        !j,
      )
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        disc(id, x + (w / 2 - 0.072) * a, 1.099, z + (d / 2 - 0.072) * b, 0.021, 0.012, dark)
  }
  base(-2.54, 0, 0.85, 1.17, '로드 포트')
  base(-1.25, -0.35, 1.643, 2.4, 'EFEM')
  base(0, 0, 0.835, 1.56, '로드 록')
  base(1.25, 0, 1.63, 1.87, 'VTM')
  base(2.54, 0, 0.9, 1.44, '공정실')
  for (const [x, z, r, key] of [
    [-1.25, -1.13, 0.311, '얼라이너'],
    [0, 0, 0.31, '로드 록'],
    [2.54, 0, 0.4, '공정실'],
  ] as const) {
    disc(key, x, 1.127, z, r, 0.07, dark)
    disc(key, x, 1.199, z, r * 0.94, 0.076, steel)
    disc(key, x, 1.261, z, r * 0.89, 0.053, black)
    disc(key, x, 1.29, z, r * 0.71, 0.019, mid)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) disc('리프트 핀', x + 0.142 * a, 1.355, z + 0.142 * b, 0.012, 0.12, 0xb7d4de)
  }
  for (const a of [-1, 1]) {
    part('FOUP', -2.55, 1.43, 0.36 * a, 0.72, 0.69, 0.049, 0xad6416)
    part('FOUP', -2.55, 1.78, 0.36 * a, 0.75, 0.034, 0.072, 0xf5b543)
    for (let i = -3; i <= 3; i++)
      part('슬롯', -2.54, 1.401 + i * 0.096, 0.319 * a, 0.69, 0.022, 0.078, 0xffb947)
    part('로드 록', 0, 1.264, 0.61 * a, 0.78, 0.35, 0.15, steel)
    part('로드 록', 0, 1.455, 0.61 * a, 0.72, 0.041, 0.159, dark)
    part('챔버 벽', 2.54, 1.278, 0.487 * a, 0.88, 0.37, 0.159, steel)
    part('챔버 벽', 2.54, 1.483, 0.487 * a, 0.85, 0.05, 0.144, dark)
    part('EFEM', -1.25, 1.19, -1.1 + 0.232 * a, 0.797, 0.177, 0.042, dark)
  }
  part('FOUP', -2.934, 1.427, 0, 0.061, 0.684, 0.759, 0xe49b31)
  for (const i of [-2, -1]) disc('대기 웨이퍼', -2.54, 1.423 + 0.096 * i, 0, 0.309, 0.014, 0x8298b4)
  const gates: [[number, number, string], [number, number, string], [number, number, string]] = [
    [-0.43, s.atmosphere, '대기 측 도어'],
    [0.43, s.vacuum, '진공 측 게이트'],
    [2.06, s.chamber, '슬롯 밸브'],
  ]
  for (const [x, u, key] of gates) {
    for (const b of [-1, 1]) {
      part(key, x, 1.356, b * 0.44, 0.116, 0.59, 0.1, mid)
      part(key, x, 1.65, b * 0.44, 0.118, 0.035, 0.103, steel)
    }
    part(key, x, 1.412 - 0.384 * u, 0, 0.065, 0.374, 0.786, 0xa5b4bc)
    part(key, x, 1.603 - 0.384 * u, 0, 0.077, 0.027, 0.792, 0xe8eded)
    part(key, x, 1.687, 0.44, 0.075, 0.032, 0.07, u > 0.95 ? 0x21e8ab : 0xff9140, 0, false, true)
  }
  function rod(a: V2, b: V2, y: number, w: number, h: number, c: number, key: string) {
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]]
    part(key, (a[0] + b[0]) * 0.5, y, (a[1] + b[1]) * 0.5, Math.hypot(dx, dz), h, w, c, Math.atan2(dz, dx))
  }
  for (const r of [s.atm, s.vtm]) {
    const id = r === s.atm ? 'ATM RBT' : 'VTM RBT',
      col = r === s.atm ? 0x1fa6d1 : 0xe8ab4e
    const x = r.base,
      y = r.lift * 0.041
    disc(id, x, 1.134, 0, 0.229, 0.078, dark)
    disc(id, x, 1.184, 0, 0.19, 0.065, steel)
    disc(id, x, 1.228 + y / 2, 0, 0.122, 0.062 + y, mid)
    const el = r.elbow,
      wr = r.wrist
    rod([x, 0], el, 1.26 + y, 0.13, 0.085, white, id)
    rod([x, 0], el, 1.306 + y, 0.072, 0.008, col, id)
    disc(id, x, 1.283 + y, 0, 0.096, 0.098, white)
    disc(id, x, 1.334 + y, 0, 0.062, 0.009, dark)
    disc(id, el[0], 1.302 + y, el[1], 0.091, 0.135, steel)
    rod(el, wr, 1.353 + y, 0.113, 0.069, steel, id)
    rod(el, wr, 1.39 + y, 0.053, 0.012, col, id)
    for (const [a, b] of [el, wr]) {
      disc(id, a, 1.36 + y, b, 0.078, 0.08, white)
      disc(id, a, 1.403 + y, b, 0.048, 0.018, dark)
      disc(id, a, 1.415 + y, b, 0.024, 0.009, col, true)
    }
    const ff = (d: number, o: number): V2 => [
      wr[0] + Math.cos(r.angle) * d - Math.sin(r.angle) * o,
      wr[1] + Math.sin(r.angle) * d + Math.cos(r.angle) * o,
    ]
    rod(ff(0.015, 0), ff(0.125, 0), 1.39 + y, 0.17, 0.021, white, id + ' 포크')
    for (const sign of [-1, 1])
      rod(ff(0.102, 0.073 * sign), ff(0.546, 0.073 * sign), 1.39 + y, 0.043, 0.018, white, id + ' 포크')
  }
  const [x, z] = s.pos,
    y = 1.425 + s.lift * 0.041
  disc('이송 웨이퍼', x, y, z, 0.309, 0.024, 0xcee8fd)
  disc('이송 웨이퍼', x, y + 0.014, z, 0.302, 0.01, s.out ? (k === 4 ? 0x996ce7 : 0x6194c2) : 0x427eae, true)
  for (let i = -4; i <= 4; i++) {
    const d = Math.sqrt(0.294 ** 2 - (i * 0.064) ** 2) * 2
    const dx = 0.064 * i * Math.cos(s.notch),
      dz = 0.064 * i * Math.sin(s.notch)
    part('다이 경계', x + dx, y + 0.021, z + dz, 0.004, 0.002, d, 0xa6d7ff, s.notch)
    part('다이 경계', x - dz, y + 0.021, z + dx, d, 0.002, 0.004, 0xa6d7ff, s.notch)
  }
  part(
    '노치',
    x + 0.29 * Math.cos(s.notch),
    y + 0.025,
    z + 0.29 * Math.sin(s.notch),
    0.04,
    0.005,
    0.041,
    white,
    s.notch,
    false,
    true,
  )
  return {
    pieces,
    parts: [],
    anchors: [],
    path: [],
    route: [],
    owner: order[k],
    w: 7,
    h: 3,
    focus: [0, 1.4, 0],
  } as Model
}
