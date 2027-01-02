import { order, station, carrier, rail, names, lineup } from './line.ts'
import * as T from 'three'
import { tools, get, utilities, type Tool } from './data.ts'
export type V = [number, number, number]
export type View = {
  access?: number
  fp?: boolean
  car?: number
  cycle?: number
  /** 왼쪽에서 고른 공정 단계를 이 장비가 직접 움직여 보여 주는 중 */
  play?: boolean
  /** 속을 연 장비 앞에 로드 포트를 남겨 둬요(웨이퍼 여정용) */
  port?: boolean
  /** 반송차에서 통만 빼고 그려요. 통은 여정 쪽에서 열어 보여 줘요 */
  podless?: boolean
  floor: number
  id: string
  detail: boolean
  exploded: number
  /** 부품마다 얼마나 떨어졌는지(0~1). 없으면 모두 떨어진 모습이에요 */
  apart?: Record<string, number>
  xray: boolean
  cut: boolean
  part: string
  utility: number
  oht: boolean
  mini?: boolean
  removed: string[]
}
export type Anchor = { text: string; pos: V; id: string }
export type Shape = {
  geo: T.BufferGeometry
  mat: T.Matrix4
  color: number
  key: string
  finish?: number
  /** 무늬가 쓰는 값(검사를 마친 칸 수 + 1) */
  data?: number
  shine: boolean
  /** 라인에서 몇 번째 장비의 조각인지(1~8). 겉면을 걷어 낼 때 써요 */
  bay?: number
}
/** 부피가 있는 빛: 0 플라즈마 · 1 투명한 석영관 · 2 흐르는 기체 · 3 빛줄기. h는 높이의 반 */
export type Glow = { kind: 0 | 1 | 2 | 3; at: V; r: number; h: number; color: number; power: number; lamp?: number }
export type Model = {
  pieces: Shape[]
  /** 분해할 때 부품이 움직이는 거리 */
  dirs?: Record<string, number>
  glow?: Glow[]
  emission?: { center: V; radius: number; half: number; intensity: number }
  anchors: Anchor[]
  parts: string[]
  path: V[]
  route: V[]
  w: number
  h: number
  focus: V
  owner: string
}
const PI = Math.PI,
  white = 0xe8eae8,
  silver = 0xa7afb2,
  steel = 0x717d82,
  dark = 0x34424a,
  black = 0x1e252b,
  blue = 0x485d70,
  cyan = 0x80919a,
  ice = 0xd1e3ea,
  amber = 0xd1962c,
  brass = 0xe18b49,
  glass = 0x367293,
  green = 0x46ffac,
  grey = 0xd0d6d7
const cube = new T.BoxGeometry(),
  tube = new T.CylinderGeometry(1, 1, 1, 24),
  rod = new T.CylinderGeometry(1, 1, 1, 8),
  ring = new T.TorusGeometry(1, 0.046, 5, 32)
const xyz = (v: V) => new T.Vector3(...v),
  up = new T.Vector3(0, 1, 0)
export const sector = ['소재', '산화·확산', '포토', '식각', '증착', '금속배선', 'EDS', '패키징', '계측']
export const defaults = [
  'AHU-01',
  'PECVD-300',
  'DRY-PUMP-01',
  'UPW-01',
  'TOWER-01',
  'CRYSTAL-PULLER-01',
  'DICING-300',
]
const slots = [
  'FURNACE-300',
  'DUV-LITHO-300',
  'ICP-ETCH-300',
  'TRACK-300',
  'PECVD-300',
  'ION-IMPLANT-300',
  'CMP-300',
  'WAFER-PROBER-300',
  'CD-SEM',
]
export function layout(floor: number, id: string) {
  const list =
    floor === 1
      ? slots.slice()
      : tools
          .filter((t) => t.floor === floor)
          .map((t) => t.id)
          .slice(0, 9)
  if (!list.includes(id) && get(id)?.floor === floor) {
    const i = floor === 1 ? list.findIndex((k) => get(k).step === get(id).step) : -1
    list[i < 0 ? list.length - 1 : i] = id
  }
  return list
}
export function make(v: View): Model {
  const pieces: Shape[] = [],
    anchors: Anchor[] = [],
    parts: string[] = [],
    dirs: Record<string, number> = {},
    path: V[] = [],
    route: V[] = []
  const local = v.detail || v.mini
  let inAccess = false,
    origin: V = [0, 0, 0],
    shift: V = [0, 0, 0],
    scale = 1,
    key = '',
    disabled = false,
    current = ''
  function part(name: string, dir: V = [0, 0, 0], housing = false) {
    if (
      (local || inAccess) &&
      !(housing && (inAccess || v.cut || v.exploded > 0 || v.xray)) &&
      !parts.includes(name)
    )
      parts.push(name)
    key = local ? name : inAccess ? 'PART:' + name : current
    disabled = !!(
      (inAccess && housing) ||
      (v.detail &&
        (v.removed.includes(name) || (v.xray && housing) || ((v.cut || v.exploded > 0) && housing)))
    )
    if (v.detail && !housing) dirs[name] = Math.max(dirs[name] ?? 0, Math.hypot(...dir))
    const far = v.exploded * (v.apart ? 1.25 * (v.apart[name] ?? 0) : 1)
    shift = dir.map((x) => x * far) as V
  }
  function shape(
    geo: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    color: number,
    rot?: T.Quaternion | V,
  ) {
    if (disabled) return
    const q =
      rot instanceof T.Quaternion
        ? rot
        : rot
          ? new T.Quaternion().setFromEuler(new T.Euler(...rot))
          : new T.Quaternion()
    const mat = new T.Matrix4().compose(
      new T.Vector3(
        origin[0] + (x + shift[0]) * scale,
        origin[1] + (y + shift[1]) * scale,
        origin[2] + (z + shift[2]) * scale,
      ),
      q,
      new T.Vector3(a * scale, b * scale, c * scale),
    )
    pieces.push({ geo, mat, color, key, shine: [green, ice, 0xfcffff].includes(color) })
  }
  function b(x: number, y: number, z: number, w: number, h: number, d: number, c: number, r?: V) {
    shape(cube, x, y, z, w, h, d, c, r)
  }
  function mark(x: number, y: number, z: number, w: number, h: number, id: number, rot?: V) {
    if (disabled || !v.fp) return
    b(x, y, z, w, h, 0.0016, 0xe0e6e6, rot)
    pieces[pieces.length - 1].finish = id
  }
  function cy(x: number, y: number, z: number, r: number, h: number, c: number, rot?: V) {
    shape(r < 0.1 ? rod : tube, x, y, z, r, h, r, c, rot)
  }
  function rim(x: number, y: number, z: number, r: number, c: number, rot: V = [PI / 2, 0, 0]) {
    shape(ring, x, y, z, r, r, r, c, rot)
  }
  function pipe(points: V[], r: number, color: number) {
    for (let i = 1; i < points.length; i++) {
      const p = xyz(points[i - 1]),
        q = xyz(points[i]),
        mid = p.clone().lerp(q, 0.5),
        len = p.distanceTo(q)
      if (len > 0.001)
        shape(
          rod,
          mid.x,
          mid.y,
          mid.z,
          r,
          len + r * 0.55,
          r,
          color,
          new T.Quaternion().setFromUnitVectors(up, q.sub(p).normalize()),
        )
    }
  }
  function frame(x: number, y: number, z: number, w: number, d: number, c: number, t = 0.035) {
    for (const i of [-1, 1]) {
      b(x + (i * w) / 2, y, z, t, t, d, c)
      b(x, y, z + (i * d) / 2, w, t, t, c)
    }
  }
  function bolts(x: number, y: number, z: number, r: number, n = 8) {
    for (let i = 0; i < n; i++)
      cy(x + r * Math.sin((i * 2 * PI) / n), y, z + r * Math.cos((i * 2 * PI) / n), 0.032, 0.032, dark)
  }
  function panel(x: number, y: number, z: number, w: number, h: number, screen = false) {
    b(x, y, z, w, h, 0.04, screen ? black : silver)
    b(x, y, z + 0.025, w - 0.048, h - 0.055, 0.025, screen ? 0x12496d : white)
    if (screen) {
      for (let i = 0; i < 3; i++)
        b(
          x - 0.08 * w,
          y + h * (0.19 - i * 0.17),
          z + 0.05,
          w * (0.55 - i * 0.085),
          0.025,
          0.02,
          i === 0 ? ice : 0x389de4,
        )
    } else {
      b(x + w * 0.32, y, z + 0.05, 0.036, h * 0.25, 0.042, dark)
      b(x - w * 0.21, y + h * 0.34, z + 0.045, w * 0.28, 0.06, 0.025, steel)
    }
  }
  function column(x: number, z: number, y: number, r: number, c: number) {
    cy(x, y / 2 + 0.1, z, r, y, c)
    for (const h of [0.17, 0.27, y * 0.65, y + 0.02, y + 0.11])
      cy(x, h, z, r * 1.04, 0.065, h === y * 0.65 ? blue : steel)
    cy(x, y + 0.19, z, r * 0.75, 0.14, white)
    cy(x, y + 0.32, z, 0.09, 0.13, brass)
  }
  function foup(x: number, y: number, z: number) {
    b(x, y, z, 0.58, 0.5, 0.52, 0x8a5212)
    for (const s of [-1, 1]) for (const t of [-1, 1]) cy(x + s * 0.28, y, z + t * 0.25, 0.035, 0.5, 0xe39a35)
    b(x, y - 0.255, z, 0.62, 0.05, 0.56, black)
    b(x, y + 0.26, z, 0.5, 0.05, 0.44, black)
    b(x, y + 0.325, z, 0.3, 0.04, 0.28, dark)
    for (let i = 0; i < 6; i++) b(x, y - 0.17 + 0.065 * i, z + 0.262, 0.44, 0.016, 0.012, 0xe2ad68)
  }
  function chamber(x: number, z: number, r: number, etch = false) {
    b(x, 0.48, z, r * 1.96, 0.78, r * 1.94, silver)
    panel(x, 0.5, z + r * 0.97, r * 1.75, 0.64)
    cy(x, 1.01, z, r, 0.29, steel)
    cy(x, 1.21, z, r * 1.05, 0.12, dark)
    cy(x, 1.43, z, r, 0.36, grey)
    cy(x, 1.67, z, r * 1.04, 0.13, white)
    cy(x, 1.79, z, r * 0.9, 0.11, steel)
    cy(x, 1.88, z, r * 0.77, 0.1, white)
    rim(x, 1.95, z, r * 0.61, etch ? brass : blue)
    bolts(x, 1.947, z, r * 0.67)
    cy(x, 2.01, z, r * 0.31, 0.16, dark)
    cy(x, 2.15, z, r * 0.24, 0.19, etch ? brass : grey)
    if (etch) for (let j = 0; j < 3; j++) rim(x, 2.03 + j * 0.075, z, r * 0.5, amber)
    pipe(
      [
        [x, 2.22, z],
        [x, 2.38, z],
        [x * 0.7, 2.38, z - 0.24],
        [x * 0.7, 1.8, z - 0.24],
      ],
      0.045,
      etch ? brass : silver,
    )
    b(x, 1.43, z + r, 0.48, 0.17, 0.06, dark)
    b(x, 1.43, z + r + 0.04, 0.34, 0.072, 0.03, cyan)
  }
  function fan(x: number, y: number, z: number, r: number) {
    cy(x, y, z, r, 0.07, dark)
    rim(x, y + 0.046, z, r, silver)
    cy(x, y + 0.068, z, r * 0.23, 0.1, grey)
    for (let i = 0; i < 8; i++) {
      let a = (i * PI) / 4
      b(x + r * 0.55 * Math.sin(a), y + 0.055, z + r * 0.55 * Math.cos(a), r * 0.26, 0.04, r * 0.55, steel, [
        0,
        a + 0.37,
        0,
      ])
    }
  }
  // Each assembly is defined once. Removing skins keeps process parts at their installed coordinates.
  function engineered(t: Tool, open: boolean) {
    const i = order.indexOf(t.id)
    if (i < 0) return false
    const S = [-1, 1],
      shell = 0xe9e9e4,
      pale = 0xd5d9d9,
      inox = 0xb6bbbe,
      polished = 0x89959a,
      alloy = 0x626c73,
      iron = 0x353a3f,
      rubber = 0x161d22,
      warm = 0x674321,
      oxide = 0xa55c2c,
      window = 0x263739,
      honey = 0x97550d,
      ceramic = 0xf9f6e5,
      si = 0x39485c,
      trim = [0x56616a, 0x5b6d7b, 0x466875, 0x335476, 0x5a6c72, 0x476569, 0x547384, 0x474f59][i]
    const fine = !v.mini && (local || v.fp)
    const X: V = [0, 0, Math.PI / 2],
      Z: V = [Math.PI / 2, 0, 0]
    function plate(x: number, y: number, z: number, w: number, h: number, c = shell) {
      b(x, y, z, w, h, 0.04, c)
      b(x + w * 0.34, y + 0.01, z + 0.024, 0.036, Math.min(0.19, h * 0.55), 0.011, iron)
      if (fine) {
        for (const a of S)
          for (const d of S)
            cy(x + a * (w / 2 - 0.027), y + d * (h / 2 - 0.029), z + 0.021, 0.007, 0.008, polished, Z)
        for (const a of S) b(x - w / 2 + 0.012, y + a * h * 0.31, z + 0.027, 0.024, 0.087, 0.019, inox)
        if (w > 0.32 && h > 0.26) {
          b(x - w * 0.29, y + h * 0.326, z + 0.022, 0.124, 0.065, 0.005, 0xfdfdf9)
          b(x - w * 0.29, y + h * 0.326 + 0.017, z + 0.025, 0.121, 0.017, 0.002, 0xf5a322)
          b(x - w * 0.29, y + h * 0.326 - 0.007, z + 0.025, 0.097, 0.006, 0.003, iron)
          mark(x - w * 0.29, y + h * 0.326, z + 0.029, 0.124, 0.065, 25)
        }
      }
    }
    function skid(x: number, z: number, w: number, d: number, H: number, n = 3, c = shell) {
      b(x, 0.112, z, w - 0.07, 0.13, d - 0.09, iron)
      b(x, H / 2 + 0.072, z, w, H - 0.144, d - 0.06, alloy)
      for (let j = 0; j < n; j++) {
        const a = x - w * 0.5 + (w / n) * (j + 0.5)
        plate(a, H / 2 + 0.077, z + d / 2 - 0.009, w / n - 0.009, H - 0.168, c)
        if (fine && H > 0.53)
          for (let k = 0; k < 6; k++)
            b(a, 0.23 + k * 0.018, z + d / 2 + 0.014, (w / n) * 0.49, 0.007, 0.008, alloy)
      }
      for (const a of S) {
        b(x + (a * w) / 2, H / 2 + 0.074, z, 0.036, H - 0.15, d - 0.03, c)
        for (const f of S) cy(x + a * (w / 2 - 0.12), 0.056, z + f * (d / 2 - 0.11), 0.068, 0.09, polished)
      }
      b(x, H, z, w + 0.04, 0.035, d + 0.02, inox)
    }
    function tower(x: number, z: number, h: number) {
      cy(x, h + 0.135, z, 0.019, 0.27, polished)
      cy(x, h + 0.024, z, 0.055, 0.05, alloy)
      for (let j = 0; j < 4; j++)
        cy(x, h + 0.276 + j * 0.067, z, 0.041, 0.063, [iron, 0x0eef88, 0xb56517, 0x9d3129][j])
      cy(x, h + 0.52, z, 0.043, 0.025, iron)
    }
    function hmi(x: number, z: number, y = 1.48) {
      const beforePanel = key
      if (v.fp && !local && !inAccess) key = 'SCREEN:' + i
      b(x, y - 0.13, z, 0.099, 0.44, 0.23, alloy)
      b(x, y, z + 0.12, 0.579, 0.381, 0.077, rubber)
      b(x, y, z + 0.161, 0.531, 0.324, 0.006, 0x476a85)
      b(x, y - 0.329, z + 0.168, 0.608, 0.039, 0.31, inox)
      b(x, y - 0.294, z + 0.187, 0.41, 0.028, 0.16, iron)
      if (fine) {
        for (let j = 0; j < 5; j++) b(x, y - 0.275, z + 0.133 + j * 0.028, 0.384, 0.012, 0.021, polished)
        cy(x + 0.249, y - 0.299, z + 0.16, 0.039, 0.045, rubber)
        for (let j = 0; j < 4; j++)
          b(x - 0.206 + j * 0.101, y + 0.133, z + 0.166, 0.096, 0.031, 0.005, 0x83b7d1)
        for (let j = 0; j < 2; j++)
          for (let k = 0; k < 3; k++)
            b(
              x - 0.161 + j * 0.158,
              y + 0.055 - 0.084 * k,
              z + 0.166,
              0.149,
              0.076,
              0.006,
              j + k === 1 ? 0x82bfa2 : 0xd0dde2,
            )
        for (let j = 0; j < 7; j++)
          b(x + 0.16, y + 0.076 - j * 0.03, z + 0.167, 0.145, 0.018, 0.005, j === 2 ? 0x34bb84 : 0x94acbe)
      }
      if (v.fp && !disabled) {
        mark(x, y, z + 0.174, 0.531, 0.325, 1 + i)
        mark(x - 0.035, y - 0.238, z + 0.15, 0.18, 0.062, 26)
        for (let j = 0; j < 4; j++)
          for (let p = 0; p < 14; p++)
            b(x - 0.179 + p * 0.027, y - 0.266, z + 0.142 + j * 0.025, 0.024, 0.01, 0.022, iron)
        for (const a of S) cy(x + a * 0.274, y - 0.256, z + 0.185, 0.005, 0.006, polished, Z)
        b(x, y - 0.213, z + 0.124, 0.218, 0.059, 0.09, alloy)
        b(x - 0.22, y - 0.181, z + 0.163, 0.034, 0.005, 0.006, green)
      }
      cy(x + 0.221, y - 0.24, z + 0.135, 0.041, 0.03, 0xf4bb25, Z)
      cy(x + 0.221, y - 0.24, z + 0.167, 0.023, 0.04, 0xce2616, Z)
      key = beforePanel
    }
    function arm(x: number, y: number, z: number) {
      cy(x, y - 0.21, z, 0.148, 0.38, polished)
      cy(x, y - 0.046, z, 0.18, 0.055, iron)
      for (let j = 0; j < 2; j++) {
        b(x + 0.165, y + 0.062 * j, z - 0.092 - j * 0.19, 0.396, 0.05, 0.101, inox, [0, j ? -0.54 : 0.54, 0])
        cy(x + (j ? 0 : 0.33), y + 0.026 + 0.062 * j, z - (j ? 0.38 : 0.19), 0.066, 0.072, alloy)
      }
      for (const s of S) b(x + s * 0.058, y + 0.112, z - 0.593, 0.026, 0.018, 0.444, ceramic)
      b(x, y + 0.108, z - 0.395, 0.136, 0.026, 0.094, ceramic)
    }
    function frameGlass(x: number, y: number, z: number, w: number, h: number, c: number) {
      b(x, y, z, w, h, 0.037, rubber)
      b(x, y, z + 0.021, w - 0.033, h - 0.033, 0.009, c)
      for (const s of S) b(x + s * (w / 2 - 0.011), y, z + 0.022, 0.008, h - 0.023, 0.012, inox)
    }
    function bank(
      x: number,
      z: number,
      w: number,
      d: number,
      h: number,
      bottom: number,
      n: number,
      col = shell,
    ) {
      b(x, (h + bottom) / 2, z, w - 0.04, h - bottom, d - 0.08, alloy)
      for (const s of S) {
        for (let k = 0; k < n; k++) {
          let zz = z - d / 2 + (d / n) * (k + 0.5)
          b(x + s * (w / 2 - 0.012), (h + bottom) / 2, zz, 0.041, h - bottom - 0.008, d / n - 0.008, col)
          b(x + s * (w / 2 + 0.012), (h + bottom) / 2, zz + (0.24 * d) / n, 0.014, 0.15, 0.032, iron)
        }
      }
      for (let j = 0; j < n; j++)
        plate(
          x - w / 2 + (w / n) * (j + 0.5),
          (h + bottom) / 2,
          z + d / 2 - 0.018,
          w / n - 0.008,
          h - bottom - 0.01,
          col,
        )
      b(x, h + 0.014, z, w, 0.032, d, pale)
      b(x, h - 0.084, z + d / 2 + 0.011, w, 0.04, 0.02, trim)
    }
    function port(x: number, occupied: boolean, independent = false) {
      if (!local) key = 'LP:' + i
      if (independent) {
        b(x, 0.418, 2.241, 0.49, 0.725, 0.46, pale)
        b(x, 0.089, 2.24, 0.68, 0.126, 0.586, alloy)
        b(x, 0.721, 2.24, 0.52, 0.05, 0.49, polished)
      } else {
        b(x, 0.956, 1.912, 0.743, 1.532, 0.164, pale)
        b(x, 1.279, 2, 0.675, 0.644, 0.03, rubber)
        b(x, 1.286, 2.026, 0.589, 0.561, 0.032, polished)
        b(x, 1.284, 2.046, 0.491, 0.478, 0.015, inox)
        for (let j = 0; j < 2; j++) {
          b(x + (j - 0.5) * 0.341, 1.282, 2.063, 0.039, 0.087, 0.022, iron)
          b(x + (j - 0.5) * 0.341, 1.282, 2.078, 0.011, 0.048, 0.014, pale)
        }
        plate(x, 0.52, 2.006, 0.716, 0.543, pale)
        if (v.fp) {
          mark(
            x + 0.125,
            1.652,
            2.022,
            0.23,
            0.046,
            17 + Math.max(0, Math.min(3, Math.round(x / 0.87) + (i === 4 ? 2 : i === 6 ? 0 : 1))),
          )
          mark(x + 0.086, 1.081, 2.055, 0.159, 0.049, 22)
          mark(x - 0.106, 1.498, 2.056, 0.162, 0.042, 23)
          for (const a of S) {
            b(x + 0.327 * a, 1.307, 2.027, 0.013, 0.528, 0.021, iron)
            b(x + 0.285 * a, 1.306, 2.042, 0.012, 0.536, 0.019, pale)
            for (const d of S) {
              cy(x + 0.21 * a, 1.286 + 0.207 * d, 2.056, 0.009, 0.012, polished, Z)
              cy(x + 0.318 * a, 1.291 + 0.283 * d, 2.024, 0.012, 0.012, polished, Z)
              cy(x + 0.19 * a, 1.286 + 0.153 * d, 2.055, 0.013, 0.008, alloy, Z)
              cy(x + 0.19 * a, 1.286 + 0.153 * d, 2.061, 0.006, 0.005, rubber, Z)
            }
          }
        }
        b(x, 1.652, 2.003, 0.526, 0.058, 0.033, rubber)
        for (let j = 0; j < 5; j++)
          b(x - 0.213 + j * 0.048, 1.651, 2.022, 0.023, 0.015, 0.011, j === 0 ? green : alloy)
        if (fine)
          for (const s of S) {
            b(x + s * 0.348, 1.288, 2, 0.029, 0.673, 0.037, inox)
            b(x + s * 0.251, 0.529, 2.07, 0.067, 0.47, 0.135, shell)
            b(x + s * 0.251, 0.721, 2.208, 0.076, 0.09, 0.37, inox)
          }
      }
      b(x, 0.835, 2.328, 0.744, 0.14, 0.642, pale)
      b(x, 0.896, 2.36, 0.713, 0.038, 0.615, iron)
      b(x, 0.937, 2.36, 0.695, 0.046, 0.59, inox)
      b(x, 0.823, 2.655, 0.649, 0.065, 0.016, iron)
      for (let k = 0; k < 4; k++)
        b(x - 0.226 + k * 0.038, 0.821, 2.666, 0.021, 0.021, 0.007, k === 1 ? green : polished)
      for (const s of S) {
        b(x + s * 0.344, 0.975, 2.426, 0.021, 0.049, 0.22, alloy)
        cy(x + s * 0.238, 0.963, 2.246, 0.019, 0.022, polished)
      }
      if (v.fp) {
        mark(x + 0.186, 0.823, 2.666, 0.225, 0.052, 21)
        for (const a of S) {
          b(x + a * 0.262, 0.963, 2.565, 0.078, 0.007, 0.128, iron)
          cy(x + a * 0.262, 0.971, 2.565, 0.023, 0.015, polished)
          cy(x + a * 0.262, 0.982, 2.565, 0.009, 0.009, rubber)
          b(x + a * 0.292, 0.823, 2.667, 0.028, 0.031, 0.01, polished)
        }
        for (const off of [-0.19, 0.19]) b(x + off, 0.961, 2.405, 0.014, 0.004, 0.224, steel)
        b(x, 0.962, 2.407, 0.28, 0.004, 0.16, alloy)
        b(x, 0.965, 2.407, 0.203, 0.004, 0.115, iron)
      }
      if (occupied) {
        if (!local) key = 'POD:' + i
        pod(x, 0.96, 2.36)
      }
      if (!local) key = current
    }
    function loader(a: number[], left: number, right: number, h: number, g: number) {
      const w = right - left,
        x = (left + right) / 2,
        z = 1.393
      part('대기 이송부 EFEM', [0, 0, 0.52])
      skid(x, z, w, 0.954, 0.796, Math.max(2, a.length))
      b(x, 0.921, z, w - 0.18, 0.078, 0.18, iron)
      if (!v.port) arm(x, 1.214, z + 0.151)
      else {
        part('로드 포트', [0, 0, 0.6])
        for (const p of a) port(p, p === -0.87)
      }
      if (!open) {
        part('EFEM 외장', [0, 0, 1], true)
        b(x, 1.311, 1.814, w, 1.035, 0.087, shell)
        for (const s of S) {
          b(x + (s * w) / 2, (h + 0.8) / 2, z, 0.057, h - 0.8, 0.94, pale)
          b(x + s * (w / 2 + 0.031), 1.342, z, 0.015, 0.76, 0.62, window)
        }
        b(x, (1.801 + h) / 2, z, w + 0.033, h - 1.793, 0.989, shell)
        b(x, 1.83, 1.9, w + 0.027, 0.037, 0.028, trim)
        for (let j = 0; j < Math.ceil(w); j++) {
          const xx = left + ((j + 0.5) * w) / Math.ceil(w)
          b(xx, h + 0.038, z, 0.8, 0.074, 0.78, inox)
          if (fine)
            for (let k = 0; k < 10; k++) b(xx, h + 0.08, z - 0.332 + k * 0.074, 0.759, 0.017, 0.025, alloy)
        }
        if (v.fp) {
          mark(left + 0.357, (1.84 + h) / 2, 1.896, 0.592, Math.min(0.103, h - 1.84), 9 + i)
          mark(right - 0.249, (1.84 + h) / 2, 1.896, 0.362, 0.061, 24)
          b(x, 1.796, 1.882, w - 0.03, 0.014, 0.04, alloy)
          for (let n = 0; n < a.length; n++) {
            b(a[n], 1.755, 1.897, 0.689, 0.048, 0.056, inox)
            b(a[n], 1.75, 1.928, 0.6, 0.021, 0.009, iron)
          }
          for (const j of S) {
            b(x + j * (w * 0.5 - 0.041), 1.28, 1.863, 0.028, 0.947, 0.014, polished)
            for (const y of [0.862, 1.693]) cy(x + j * (w * 0.5 - 0.041), y, 1.875, 0.009, 0.012, iron, Z)
          }
        }
        tower(left + 0.154, 1.62, h)
        hmi(g, 1.974)
        part('로드 포트', [0, 0, 0.6])
        for (const p of a) port(p, p === -0.87)
      }
    }
    if (i === 0) {
      const x = -0.51,
        z = -0.447
      part('인상 프레임')
      skid(x, z, 2.35, 2.02, 0.52, 3, pale)
      for (const a of S)
        for (const f of S) {
          b(x + a * 0.934, 2.421, z + f * 0.763, 0.119, 3.866, 0.123, polished)
          for (let j = 0; j < 3; j++)
            b(x + a * 0.934, 0.63 + 1.782 * j, z + f * 0.763, 0.179, 0.168, 0.184, alloy)
        }
      for (const j of [0.61, 2.52, 4.31]) frame(x, j, z, 1.867, 1.528, inox, 0.134)
      part('석영 도가니', [0, -0.1, 0.35])
      cy(x, 0.937, z, 0.568, 0.42, iron)
      cy(x, 1.16, z, 0.506, 0.073, ceramic)
      part('실리콘 융액', [0, 0.08, 0.46])
      cy(x, 1.201, z, 0.475, 0.026, 0xc7531c)
      part('단결정 잉곳', [0, 0.26, 0.49])
      cy(x, 1.815, z, 0.182, 1.236, si)
      for (let j = 0; j < 7; j++) cy(x, 2.424 + j * 0.028, z, 0.179 - j * 0.019, 0.03, polished)
      part('인상축', [0, 0.39, 0])
      cy(x, 3.203, z, 0.027, 1.26, polished)
      cy(x, 3.99, z, 0.35, 0.376, iron)
      cy(x, 4.234, z, 0.416, 0.103, inox)
      b(x, 4.45, z, 0.91, 0.246, 0.81, shell)
      cy(x + 0.54, 4.442, z, 0.134, 0.326, alloy, X)
      part('저항 히터', [-0.44, 0, 0])
      for (let j = 0; j < 9; j++) rim(x, 0.757 + j * 0.072, z, 0.622, oxide)
      if (!open) {
        part('수냉 성장 챔버', [0, 0, 0], true)
        for (const [y, r, h, c] of [
          [0.784, 0.762, 0.374, alloy],
          [1.293, 0.829, 0.744, inox],
          [1.875, 0.677, 0.448, polished],
          [2.128, 0.475, 0.21, inox],
          [2.958, 0.29, 1.599, inox],
        ])
          cy(x, y, z, r, h, c)
        for (const [y, r] of [
          [0.943, 0.863],
          [1.62, 0.876],
          [1.774, 0.724],
          [2.089, 0.665],
          [2.278, 0.345],
          [2.54, 0.338],
          [3.583, 0.348],
          [3.79, 0.386],
        ]) {
          cy(x, y, z, r, 0.082, polished)
          rim(x, y + 0.033, z, r, iron)
          if (fine) bolts(x, y + 0.045, z, r * 0.928, 14)
        }
        for (const s of S) {
          cy(x + s * 0.287, 1.827, z + 0.662, 0.159, 0.189, inox, Z)
          cy(x + s * 0.287, 1.827, z + 0.762, 0.123, 0.023, rubber, Z)
          cy(x + s * 0.287, 1.827, z + 0.78, 0.096, 0.018, warm, Z)
        }
      }
      part('배기 배관', [0.57, 0, 0])
      for (const s of S) {
        pipe(
          [
            [x + s * 0.6, 1.3, z],
            [x + s * 1.26, 1.3, z],
            [x + s * 1.26, 0.24, z],
            [x + s * 1.26, 0.24, z - 0.75],
          ],
          0.105,
          polished,
        )
        for (let j = 0; j < 6; j++) cy(x + s * 1.26, 0.45 + j * 0.087, z, 0.128, 0.026, inox)
      }
      part('전원 캐비닛', [0.5, 0, 0])
      skid(1.514, -0.418, 1.089, 1.756, 0.69, 2)
      bank(1.514, -0.418, 1.089, 1.756, 2.405, 0.713, 2)
      hmi(1.446, 0.55)
      tower(1.77, 0.212, 2.47)
    } else if (i === 1) {
      part('보트 승강축', [0, 0, 0.32])
      skid(0, -0.639, 3.67, 2.768, 0.406, 4)
      for (const s of S) b(-0.55 + 0.382 * s, 1.27, -0.727, 0.045, 1.73, 0.062, polished)
      cy(-0.55, 0.733, -0.456, 0.12, 0.675, polished)
      cy(-0.55, 1.124, -0.456, 0.389, 0.125, alloy)
      part('웨이퍼 보트', [0, 0, 0.76])
      for (const s of S)
        for (const k of S) cy(-0.55 + s * 0.153, 1.805, -0.456 + k * 0.138, 0.018, 1.207, ceramic)
      for (let j = 0; j < 37; j++) cy(-0.55, 1.241 + j * 0.031, -0.456, 0.205, 0.011, j % 5 ? si : polished)
      part('석영관', [0, 0.39, 0])
      for (const j of [1.828, 1.93, 2.832, 2.939]) rim(-0.55, j, -0.456, 0.32, ceramic)
      cy(-0.55, 2.97, -0.456, 0.328, 0.057, ceramic)
      part('히터', [-0.41, 0.135, 0])
      for (let j = 0; j < 14; j++) rim(-0.55, 1.872 + j * 0.081, -0.456, 0.391, oxide)
      part('열전대', [0.46, 0, 0])
      cy(-0.12, 2.41, -0.456, 0.021, 1.065, alloy)
      part('웨이퍼 이송 로봇', [0.34, 0, 0.44])
      arm(0.521, 1.371, 0.412)
      part('가스 매니폴드', [0.47, 0, 0])
      for (let j = 0; j < 6; j++) {
        const x = 0.93 + 0.125 * j
        pipe(
          [
            [x, 0.45, -0.036],
            [x, 2.447 + j * 0.077, -0.034],
            [0.283, 2.447 + j * 0.077, -0.034],
            [0.283, 3.11, -0.456],
            [-0.55, 3.11, -0.456],
            [-0.55, 2.913, -0.456],
          ],
          0.016,
          inox,
        )
        b(x, 1.646, -0.036, 0.072, 0.311, 0.111, iron)
        cy(x, 1.204, -0.036, 0.047, 0.145, polished)
      }
      if (!open) {
        part('수직로 외함', [0, 0, 0], true)
        bank(0, -0.75, 3.676, 2.67, 3.347, 0.431, 4)
        bank(0, 0.765, 3.683, 0.351, 2.871, 0.401, 4, pale)
        for (let j = 0; j < 3; j++) frameGlass(-1.21 + j * 1.21, 2.436, 0.958, 1.06, 0.513, window)
      }
      loader([-0.87, 0, 0.87], -1.57, 2.04, 2.077, 1.675)
    } else if (i === 2) {
      const x = 0.787,
        z = -0.787
      part('방진 베이스')
      skid(0.724, -0.681, 2.764, 3.153, 0.657, 3, pale)
      for (const s of S)
        for (const p of S) {
          cy(x + s * 0.79, 0.81, z + p * 0.83, 0.157, 0.305, iron)
          cy(x + s * 0.79, 0.933, z + p * 0.83, 0.175, 0.049, inox)
        }
      b(x, 1.027, z, 2.22, 0.21, 2.308, iron)
      part('듀얼 웨이퍼 스테이지', [0, 0, 0.694])
      for (const a of [-0.492, 0.492]) {
        b(x + a, 1.199, z + 0.15, 0.88, 0.128, 1.068, inox)
        cy(x + a, 1.296, z + 0.15, 0.323, 0.062, rubber)
        cy(x + a, 1.33, z + 0.15, 0.249, 0.01, si)
      }
      part('투영 렌즈', [0, 0.387, 0])
      for (let j = 0; j < 12; j++) {
        let r = 0.263 + 0.107 * Math.sin((j / 11) * Math.PI)
        cy(x - 0.492, 1.417 + j * 0.077, z + 0.15, r, 0.076, j % 3 ? polished : iron)
        rim(x - 0.492, 1.449 + j * 0.077, z + 0.15, r, inox)
      }
      part('레티클 스테이지', [0.398, 0.379, 0])
      b(x, 2.397, z, 1.773, 0.129, 1.355, alloy)
      b(x - 0.492, 2.483, z + 0.15, 0.521, 0.034, 0.494, si)
      part('조명 광학계', [0.585, 0.332, 0])
      b(x + 0.335, 2.914, z, 1.012, 0.672, 0.866, inox)
      cy(x - 0.492, 2.819, z + 0.15, 0.316, 0.402, alloy)
      pipe(
        [
          [x + 0.511, 3.183, z],
          [x - 0.492, 3.183, z + 0.15],
          [x - 0.492, 2.901, z + 0.15],
        ],
        0.156,
        polished,
      )
      for (const s of S) for (const k of S) b(x + s * 0.96, 2.092, z + k * 0.987, 0.132, 2.055, 0.153, pale)
      part('코팅·현상 트랙', [-0.47, 0, 0])
      skid(-1.433, -0.94, 1.378, 2.583, 0.886, 2)
      for (let j = 0; j < 3; j++)
        for (const h of [1.02, 1.76]) {
          const zz = -1.784 + j * 0.826
          cy(-1.429, h, zz, 0.381, 0.176, inox)
          cy(-1.429, h + 0.099, zz, 0.341, 0.038, iron)
          cy(-1.429, h + 0.144, zz, 0.223, 0.064, si)
          pipe(
            [
              [-1.907, h - 0.09, zz],
              [-1.907, h + 0.405, zz],
              [-1.429, h + 0.405, zz],
              [-1.429, h + 0.31, zz],
            ],
            0.035,
            polished,
          )
        }
      if (!open) {
        part('스캐너 외장', [0, 0, 0], true)
        bank(0.724, -0.681, 2.764, 3.153, 3.441, 0.677, 3)
        bank(1.486, 1.32, 1.23, 0.831, 2.756, 0.131, 2, pale)
        bank(-1.433, -0.94, 1.378, 2.583, 2.591, 0.91, 2)
        frameGlass(-1.428, 1.687, 0.384, 1.105, 1.216, honey)
        frameGlass(1.47, 1.474, 1.774, 0.916, 0.622, window)
      }
      loader([-0.87, 0], -2.058, 0.653, 2.225, -1.689)
    } else if (i === 3 || i === 4) {
      const etch = i === 3
      part('진공 이송실')
      skid(0, -0.431, 1.41, 1.368, 0.713, 2, pale)
      for (const y of [0.844, 1.418]) {
        if (open && y > 1) continue
        cy(0, y, -0.411, 0.774, 0.194, inox)
        bolts(0, y + 0.101, -0.411, 0.694, 12)
      }
      if (!open) cy(0, 1.113, -0.411, 0.741, 0.433, polished)
      part('진공 로봇', [0, 0.49, 0.09])
      arm(0, 1.091, -0.228)
      part('로드 록', [0, 0, 0.448])
      for (const s of S) {
        b(s * 0.379, 0.706, 0.642, 0.678, 0.732, 0.692, pale)
        b(s * 0.379, 1.115, 0.642, 0.665, 0.188, 0.704, polished)
        rim(s * 0.379, 1.225, 0.642, 0.24, rubber)
        cy(s * 0.379, 1.247, 0.642, 0.221, 0.038, open ? si : inox)
        for (const k of S) b(s * 0.379 + k * 0.31, 1.217, 0.642, 0.041, 0.058, 0.729, iron)
      }
      part('게이트 밸브', [0, 0.26, 0.41])
      for (const s of S) {
        b(s * 0.337, 1.174, 0.245, 0.596, 0.281, 0.116, inox)
        b(s * 0.337, 1.194, 0.316, 0.487, 0.064, 0.032, rubber)
        cy(s * 0.337, 1.412, 0.245, 0.064, 0.219, alloy)
      }
      const modules = etch
        ? [
            [0, -1.782],
            [-1.39, -0.411],
            [1.39, -0.411],
          ]
        : [
            [0.639, -1.764],
            [-0.639, -1.764],
            [-1.34, -0.813],
            [-1.34, 0.241],
            [1.34, -0.813],
            [1.34, 0.241],
          ]
      const r = etch ? 0.545 : 0.455
      for (const [idx, [x, z]] of modules.entries()) {
        const d: V = [x * 0.39, 0, z * 0.286]
        part((etch ? '식각 모듈 ' : '듀얼 스테이션 ') + (etch ? idx + 1 : Math.floor(idx / 2) + 1), d)
        skid(x, z, r * 2.01, r * 2.03, 0.693, 1)
        cy(x, 0.812, z, r, 0.206, polished)
        cy(x, 0.949, z, r * 1.038, 0.075, inox)
        cy(x, 1.012, z, r * 0.985, 0.056, iron)
        if (!open) {
          cy(x, 1.242, z, r, 0.421, inox)
          cy(x, 1.482, z, r * 1.056, 0.072, polished)
          cy(x, 1.572, z, r * 0.978, 0.103, pale)
          cy(x, 1.659, z, r * 0.78, 0.1, alloy)
          bolts(x, 1.627, z, r * 0.875, 10)
          cy(x, 1.232, z + r, 0.103, 0.106, alloy, Z)
          cy(x, 1.232, z + r + 0.059, 0.078, 0.014, rubber, Z)
          if (etch) cy(x, 1.819, z, 0.32, 0.271, shell)
        }
        if (etch) {
          part('유도 코일', [d[0], 0.644, d[2]])
          for (let j = 0; j < 5; j++) rim(x, 1.661 + 0.064 * j, z, 0.301, oxide)
          part('유전체 창', [d[0], 0.465, d[2]])
          cy(x, 1.565, z, 0.352, 0.052, ceramic)
        } else {
          part('샤워헤드', [d[0], 0.539, d[2]])
          cy(x, 1.486, z, 0.361, 0.093, inox)
          cy(x, 1.419, z, 0.309, 0.038, alloy)
          cy(x, 1.545, z, 0.128, 0.073, polished)
          if (fine)
            for (let k = 0; k < 13; k++)
              cy(
                x + 0.257 * Math.cos(k * 0.483),
                1.398,
                z + 0.257 * Math.sin(k * 0.483),
                0.009,
                0.008,
                rubber,
              )
        }
        part('히터', [d[0], 0.09, d[2]])
        cy(x, 1.078, z, 0.262, 0.086, oxide)
        part(etch ? '정전척 ESC' : '서셉터', [d[0], 0.27, d[2]])
        cy(x, 1.142, z, 0.267, 0.058, etch ? ceramic : polished)
        if (etch) {
          part('포커스 링', [d[0], 0.4, d[2]])
          rim(x, 1.189, z, 0.278, ceramic)
        }
        if (!idx) {
          part('웨이퍼', [0, 0.297, 0.535])
          cy(x, 1.18, z, 0.236, 0.012, si)
        }
        part('매칭 네트워크', [d[0], 0.789, d[2]])
        const yy = etch ? 2.157 : 1.889
        b(x, yy, z, 0.528, 0.312, 0.522, pale)
        b(x, yy, z + 0.265, 0.444, 0.18, 0.032, alloy)
        cy(x, yy - 0.181, z, 0.093, 0.171, polished)
        if (fine)
          for (let j = 0; j < 9; j++) b(x - 0.169 + j * 0.037, yy, z + 0.286, 0.011, 0.109, 0.012, iron)
        part('압력 센서', [d[0] + 0.34, 0.37, d[2]])
        cy(x + 0.372, 1.739, z + 0.118, 0.031, 0.449, polished)
        cy(x + 0.372, 1.938, z + 0.118, 0.076, 0.164, alloy)
        part('APC 밸브', [d[0] - 0.279, 0, d[2]])
        cy(x - 0.409, 0.876, z + 0.143, 0.112, 0.246, alloy, X)
        b(x - 0.454, 0.903, z + 0.28, 0.15, 0.158, 0.176, rubber)
      }
      part('가스 매니폴드', [0.56, 0, 0])
      for (const a of S) {
        const x = 1.748 * a
        b(x, 1.19, -1.872, 0.672, 2.292, 0.389, pale)
        b(x, 1.561, -1.657, 0.594, 1.305, 0.06, alloy)
        for (let j = 0; j < 4; j++) {
          const xx = x - 0.219 + j * 0.143
          pipe(
            [
              [xx, 0.995, -1.583],
              [xx, 2.437 + j * 0.042, -1.583],
              [a * 0.86, 2.437 + j * 0.042, -1.583],
              [a * 0.86, 2.437 + j * 0.042, -0.412],
              [a * 1.345, 2.437 + j * 0.042, -0.412],
              [a * 1.345, 1.793, -0.412],
            ],
            0.012,
            polished,
          )
          cy(xx, 1.212, -1.583, 0.039, 0.131, inox)
        }
      }
      part('MFC', [0.46, 0, 0.51])
      for (const a of S)
        for (let j = 0; j < 4; j++) {
          const x = 1.748 * a - 0.219 + j * 0.143
          b(x, 1.641, -1.581, 0.082, 0.32, 0.124, inox)
          b(x, 1.641, -1.468, 0.096, 0.283, 0.108, iron)
          b(x, 1.686, -1.411, 0.068, 0.039, 0.01, ceramic)
        }
      if (!open) {
        part('가스 박스 커버', [0, 0, 0], true)
        for (const s of S) plate(1.748 * s, 1.555, -1.379, 0.671, 1.327)
      }
      if (etch) loader([-0.87, 0, 0.87], -1.441, 1.963, 2.129, 1.591)
      else loader([-1.74, -0.87, 0, 0.87], -2.172, 2.063, 2.003, 1.694)
    } else if (i === 5) {
      part('습식 데크')
      skid(0, -0.739, 4.031, 3.055, 0.958, 5)
      for (let j = 0; j < 3; j++) {
        const x = [-1.245, -0.082, -0.62][j],
          z = [-0.141, -0.141, -1.352][j]
        part('연마 정반 ' + (j + 1), [x * 0.311, 0.028, z * 0.25])
        cy(x, 1.036, z, 0.542, 0.113, polished)
        cy(x, 1.104, z, 0.492, 0.03, 0xc6b881)
        for (let k = 0; k < 4; k++) rim(x, 1.124, z, 0.151 + k * 0.101, 0xdacead)
        part('캐리어 헤드', [x * 0.182, 0.564, z * 0.19])
        cy(x + 0.117, 1.265, z, 0.263, 0.184, iron)
        cy(x + 0.117, 1.444, z, 0.201, 0.255, inox)
        cy(x + 0.117, 1.748, z, 0.078, 0.425, polished)
        b(x + 0.117, 1.952, z, 0.437, 0.164, 0.411, pale)
        part('패드 컨디셔너', [-0.381, 0.131, 0])
        cy(x - 0.372, 1.234, z + 0.366, 0.082, 0.375, alloy)
        b(x - 0.362, 1.416, z + 0.19, 0.126, 0.066, 0.392, inox)
        cy(x - 0.358, 1.263, z + 0.035, 0.108, 0.232, polished)
        part('슬러리 노즐', [0, 0.182, 0.45])
        pipe(
          [
            [x + 0.414, 0.99, z - 0.38],
            [x + 0.414, 1.559, z - 0.38],
            [x - 0.153, 1.559, z - 0.38],
            [x - 0.153, 1.348, z - 0.38],
          ],
          0.024,
          ceramic,
        )
      }
      part('헤드 이송축', [0, 0.62, 0])
      b(-0.548, 2.096, -0.744, 1.874, 0.123, 1.821, inox)
      for (const s of S) b(-0.598 + s * 1.207, 1.571, -0.764, 0.093, 1.415, 0.106, alloy)
      part('브러시 세정기', [0.54, 0, 0])
      for (let j = 0; j < 2; j++) {
        b(1.243, 1.122, -1.809 + j * 0.741, 1.125, 0.29, 0.686, pale)
        for (const a of S) cy(1.23, 1.337, -1.809 + j * 0.741 + a * 0.114, 0.103, 0.911, ceramic, X)
      }
      part('스핀 건조기', [0.47, 0, 0.39])
      cy(1.247, 1.184, -0.034, 0.502, 0.283, inox)
      cy(1.247, 1.334, -0.034, 0.42, 0.041, alloy)
      cy(1.247, 1.411, -0.034, 0.204, 0.119, si)
      if (!open) {
        part('습식 장비 방호창', [0, 0, 0], true)
        bank(0, -0.739, 4.03, 3.055, 2.383, 1, 4)
        for (let j = 0; j < 4; j++) frameGlass(-1.49 + j * 0.989, 1.743, 0.817, 0.829, 0.939, honey)
        for (const s of S)
          for (let j = 0; j < 3; j++) {
            b(s * 2.041, 1.762, -1.731 + j, 0.019, 0.835, 0.832, rubber)
            b(s * 2.055, 1.762, -1.731 + j, 0.016, 0.805, 0.799, honey)
          }
      }
      loader([-0.87, 0], -1.365, 0.493, 1.946, -1.723)
    } else if (i === 6) {
      part('정반')
      skid(0.176, -0.496, 2.825, 2.489, 0.852, 4, pale)
      b(0.176, 0.948, -0.496, 2.798, 0.17, 2.456, iron)
      part('XYθ 스테이지', [0, 0, 0.392])
      for (let j = 0; j < 2; j++) {
        b(0.036, 1.123 + j * 0.15, -0.117, 1.53 - j * 0.486, 0.121, 1.442 - j * 0.487, polished)
        for (const s of S)
          b(0.036 + s * (0.65 - j * 0.22), 1.179 + j * 0.154, -0.117, 0.071, 0.078, 1.35 - j * 0.457, iron)
      }
      part('웨이퍼 척', [0, 0.123, 0.416])
      cy(0.036, 1.401, -0.117, 0.375, 0.114, inox)
      cy(0.036, 1.466, -0.117, 0.309, 0.014, si)
      part('프로브 카드', [0, 0.327, 0])
      cy(0.036, 1.557, -0.117, 0.396, 0.041, 0x326a57)
      for (let j = 0; j < 18; j++)
        cy(
          0.036 + 0.288 * Math.cos(j * 0.349),
          1.527,
          -0.117 + 0.288 * Math.sin(j * 0.349),
          0.009,
          0.044,
          brass,
        )
      part('테스트 헤드', [0, 0.861, 0])
      cy(0.036, 1.68, -0.117, 0.458, 0.165, iron)
      b(0.036, 2.012, -0.117, 1.284, 0.557, 1.197, alloy)
      for (let j = 0; j < 7; j++) {
        b(0.036, 1.795 + j * 0.068, 0.488, 1.168, 0.042, 0.035, iron)
        for (const s of S) b(0.036 + s * 0.654, 1.795 + j * 0.068, -0.117, 0.046, 0.044, 1.154, polished)
      }
      b(0.036, 2.323, -0.117, 1.348, 0.076, 1.22, pale)
      part('헤드 매니퓰레이터', [0.659, 0, 0])
      cy(1.227, 1.911, -0.117, 0.144, 1.721, inox)
      for (let j = 0; j < 3; j++) cy(1.227, 1.711 + j * 0.259, -0.117, 0.215, 0.216, iron)
      b(0.981, 2.012, -0.117, 0.815, 0.245, 0.427, alloy)
      part('테스터 케이블', [0.49, 0, -0.16])
      skid(-1.711, -0.634, 0.833, 2.244, 0.846, 1)
      bank(-1.711, -0.634, 0.833, 2.244, 2.05, 0.869, 1)
      for (let j = 0; j < 5; j++) {
        const z = -0.659 + j * 0.142
        pipe(
          [
            [-1.736, 2.024, z],
            [-1.736, 2.477, z],
            [-1.59, 2.703, z],
            [-1.363, 2.774, z],
            [-0.932, 2.736, z],
            [-0.628, 2.502, z],
            [-0.39, 2.332, z],
          ],
          0.064,
          iron,
        )
      }
      if (!open) {
        part('프로버 하우징', [0, 0, 0], true)
        bank(0.174, -0.451, 2.815, 2.471, 1.526, 1.032, 3)
        frameGlass(0.112, 1.299, 0.817, 1.123, 0.353, window)
      }
      loader([0], -0.536, 1.39, 1.855, 0.965)
    } else {
      part('본딩 베이스')
      skid(0, -0.15, 3.613, 2.315, 0.97, 4)
      b(0, 1.034, -0.15, 3.57, 0.125, 2.242, iron)
      part('다이싱 프레임', [-0.5, 0.6, 0.55])
      cy(-0.863, 1.134, 0.239, 0.546, 0.084, polished)
      cy(-0.863, 1.187, 0.239, 0.46, 0.025, 0x7792b5)
      rim(-0.863, 1.211, 0.239, 0.459, inox)
      for (let a = -5; a <= 5; a++)
        for (let d = -5; d <= 5; d++)
          if (a * a + d * d < 29) b(-0.863 + a * 0.068, 1.211, 0.239 + d * 0.068, 0.063, 0.016, 0.062, si)
      part('이젝터', [-0.5, 0.16, 0.55])
      cy(-0.863, 1.062, 0.239, 0.115, 0.269, inox)
      part('기판 이송 레일', [0.55, 0, 0.36])
      for (const s of S) b(1.009, 1.204, 0.224 + s * 0.173, 1.962, 0.174, 0.101, polished)
      for (let j = 0; j < 6; j++) {
        const x = 0.214 + j * 0.286
        b(x, 1.28, 0.224, 0.266, 0.016, 0.264, 0x236b56)
        for (const s of S)
          for (const k of S)
            b(x + s * 0.058, 1.302, 0.224 + k * 0.058, 0.105, 0.017, 0.105, j < 3 ? brass : si)
      }
      part('본딩 갠트리', [0, 0.531, 0])
      for (const s of S) b(s * 1.539, 1.529, -0.363, 0.185, 0.92, 0.241, inox)
      b(0, 1.912, -0.363, 3.261, 0.254, 0.332, polished)
      for (const s of S) b(0, 1.911 + s * 0.083, -0.185, 3.211, 0.044, 0.056, iron)
      part('픽업 헤드', [-0.55, 0.269, 0])
      b(-0.624, 1.804, 0.046, 0.486, 0.52, 0.43, pale)
      cy(-0.624, 1.466, 0.183, 0.09, 0.197, alloy)
      cy(-0.624, 1.327, 0.183, 0.027, 0.104, polished)
      part('정렬 카메라', [0.508, 0.264, 0])
      b(0.717, 1.853, 0.043, 0.284, 0.433, 0.444, alloy)
      cy(0.717, 1.57, 0.208, 0.103, 0.267, rubber)
      rim(0.717, 1.444, 0.208, 0.106, ceramic)
      part('매거진', [0.392, 0, 0])
      b(1.754, 1.475, 0.218, 0.478, 0.565, 0.501, alloy)
      for (let j = 0; j < 10; j++) b(1.754, 1.262 + j * 0.047, 0.476, 0.413, 0.019, 0.042, inox)
      if (!open) {
        part('본더 보호 커버', [0, 0, 0], true)
        for (const s of S)
          for (const a of S) b(s * 1.749, 1.656, -0.15 + a * 1.097, 0.106, 1.188, 0.108, pale)
        for (const s of S) {
          frameGlass(s * 0.834, 1.648, 0.959, 1.666, 1.042, window)
          b(s * 0.097, 1.598, 1.034, 0.034, 0.34, 0.067, inox)
          b(s * 1.761, 1.626, -0.398, 0.033, 1, 0.976, window)
        }
        b(0, 2.298, -0.15, 3.624, 0.23, 2.311, shell)
        b(0, 2.213, 1.012, 3.62, 0.034, 0.021, trim)
        tower(-1.56, 0.631, 2.42)
        hmi(1.481, 1.161)
      }
    }
    if ((i === 0 || i === 7) && v.port) part('로드 포트', [0, 0, 0.6])
    if ((i === 0 || i === 7) && (v.port || (!local && !open))) port(0, false, true)
    return true
  }

  function exterior(t: Tool) {
    if (engineered(t, false)) return

    const k = t.kind,
      proc = t.step >= 0
    const chambers = ['etch', 'cvd', 'ald', 'pvd', 'heat'].includes(k)
    part('베이스 프레임', [0, -0.48, 0])
    b(0, 0.14, 0, 3.54, 0.25, 2.82, dark)
    b(0, 0.27, 0, 3.54, 0.056, 2.82, steel)
    if (chambers) {
      part('진공 이송실')
      cy(0, 0.88, -0.05, 0.96, 1.19, silver)
      cy(0, 1.53, -0.05, 0.95, 0.15, white)
      cy(0, 1.63, -0.05, 0.73, 0.12, dark)
      cy(0, 1.71, -0.05, 0.6, 0.084, glass)
      rim(0, 1.78, -0.05, 0.5, cyan)
      part('로드록', [0, 0, 0.56])
      for (const x of [-0.56, 0.56]) {
        b(x, 1.04, 0.68, 0.89, 0.72, 0.76, white)
        b(x, 1.41, 0.68, 0.86, 0.05, 0.7, steel)
      }
      for (let i = 0; i < 4; i++) {
        const x = (i % 2 ? 1 : -1) * (i < 2 ? 0.82 : 1.39),
          z = i < 2 ? -1.05 : 0.21
        part('공정 챔버 ' + 'ABCD'[i], [x * 0.78, 0.35, z * 0.9])
        if ((k === 'heat' || k === 'ald') && i > 1) {
          b(x, 1.03, z, 0.89, 1.6, 1.09, white)
          fan(x, 1.844, z, 0.36)
        } else chamber(x, z, i < 2 ? 0.73 : 0.65, k === 'etch')
      }
      for (const s of [-1, 1]) {
        part(s < 0 ? '가스 박스' : 'RF 전원', [s * 1.35, 0, -0.65])
        b(s * 1.69, 0.94, -1.16, 0.55, 1.45, 0.9, grey)
        for (let i = 0; i < 5; i++) b(s * 1.974, 1.19 + i * 0.07, -1.16, 0.031, 0.035, 0.64, steel)
      }
      part('EFEM 전면 모듈', [0, 0, 1.2], true)
      b(0, 0.91, 1.03, 3.72, 1.72, 0.54, grey)
      b(0, 1.78, 1.03, 3.78, 0.13, 0.62, white)
      b(0, 1.49, 1.31, 3.68, 0.33, 0.03, black)
      b(0, 1.65, 1.34, 3.68, 0.046, 0.056, blue)
      for (let i = 0; i < 3; i++) {
        const x = -1.35 + i * 0.97
        b(x, 0.78, 1.32, 0.82, 1.1, 0.08, white)
        b(x, 0.97, 1.37, 0.6, 0.61, 0.08, steel)
        b(x, 0.92, 1.41, 0.54, 0.48, 0.06, dark)
        b(x, 0.66, 1.56, 0.78, 0.12, 0.52, steel)
        b(x, 0.43, 1.42, 0.71, 0.36, 0.15, white)
        b(x, 1.47, 1.347, 0.31, 0.042, 0.04, i === 1 ? amber : green)
        if (i !== 1) foup(x, 1, 1.63)
      }
      panel(1.39, 1.05, 1.4, 0.69, 0.52, true)
      b(1.4, 0.68, 1.52, 0.6, 0.06, 0.27, steel)
      b(1.6, 1.94, 1, 0.055, 0.26, 0.055, dark)
      cy(1.6, 2.14, 1, 0.067, 0.18, green)
    } else if (['oven', 'pull', 'tank', 'gas'].includes(k)) {
      part('외부 캐비닛', [-1.1, 0, 0], true)
      b(-1.15, 1.48, 0, 1, 2.5, 2.56, white)
      panel(-1.15, 1.99, 1.31, 0.75, 0.51, true)
      panel(-1.15, 0.98, 1.31, 0.84, 1.13)
      const count = k === 'gas' ? 4 : k === 'tank' ? 3 : k === 'pull' ? 1 : 2
      for (let i = 0; i < count; i++) {
        const x = count === 1 ? 0.48 : count === 3 && i === 2 ? 0.48 : i % 2 ? 1.09 : -0.085,
          z = i > 1 ? 0.58 : -0.64
        part(proc ? '반응관 ' + (i + 1) : '저장 용기 ' + (i + 1), [x, i % 2, 0])
        column(
          x,
          z,
          count === 1 ? 3.2 : 2.44,
          count === 1 ? 0.84 : count === 4 ? 0.39 : 0.51,
          proc ? grey : i % 2 ? white : 0x69a2cb,
        )
        pipe(
          [
            [x, 2.74, z],
            [x, 3.01, z],
            [-1.15, 3.01, z],
            [-1.15, 2.68, z],
          ],
          0.055,
          i % 2 ? brass : steel,
        )
      }
      if (proc) {
        part('엘리베이터', [0, 0, 1])
        b(0.48, 0.69, 0.78, 2.13, 0.85, 1, white)
        for (let j = 0; j < 12; j++) cy(0.48, 1.16 + j * 0.074, 0.8, 0.4, 0.033, j % 3 ? 0x51749e : silver)
        for (const s of [-1, 1]) b(0.48 + s * 0.41, 1.64, 0.8, 0.045, 1, 0.05, white)
      }
    } else if (['lens', 'mirror', 'track', 'rack', 'stocker', 'air', 'fan'].includes(k)) {
      const tall = k === 'lens' || k === 'mirror' || k === 'stocker',
        h = tall ? 2.66 : k === 'fan' ? 1.24 : 2.03
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 1.2,
          H = h - (tall && i === 2 ? 0.35 : 0)
        part('하우징 ' + (i + 1), [x, 0, 0], !['track', 'stocker'].includes(k))
        b(x, 0.21 + H / 2, 0, 1.17, H, 2.65, i === 2 ? grey : white)
        b(x, H + 0.227, 0, 1.11, 0.033, 2.53, silver)
        if (['fan', 'air', 'rack'].includes(k)) {
          for (const z of [-0.63, 0.63]) fan(x, H + 0.28, z, 0.52)
        } else {
          b(x, H + 0.27, -0.22, 1.06, 0.09, 1.82, grey)
          for (let j = 0; j < 6; j++) b(x, H + 0.33, -0.89 + j * 0.115, 0.8, 0.04, 0.045, steel)
        }
        b(x, H * 0.74, 1.34, 1.17, H * 0.23, 0.05, k === 'track' ? 0x955529 : black)
        b(x, H * 0.74, 1.37, 1.02, H * 0.18, 0.025, k === 'track' ? 0xee9b32 : glass)
        b(x, H * 0.74 + H * 0.15, 1.35, 1.17, 0.076, 0.05, blue)
        panel(x, H * 0.33 + 0.1, 1.33, 1.03, H * 0.45)
        if (k === 'stocker') for (let l = 0; l < 3; l++) foup(x, 0.65 + l * 0.83, 1.56)
      }
      if (proc && k !== 'rack') {
        part('로드 포트', [0, 0, 1])
        for (const x of [-1.15, 0]) {
          b(x, 0.86, 1.51, 0.88, 0.15, 0.61, steel)
          foup(x, 1.21, 1.59)
        }
        panel(1.2, 1.56, 1.42, 0.81, 0.56, true)
      }
      for (let i = 0; i < 8; i++) b(1.817, 0.63 + i * 0.128, 0, 0.043, 0.07, 1.87, steel)
      if (k === 'mirror') {
        part('광학계 상부', [0, 1, 0])
        cy(0.1, 3.14, 0, 0.78, 0.5, silver)
        rim(0.1, 3.4, 0, 0.7, dark)
      }
    } else if (['pump', 'roots', 'turbo', 'claw', 'pipe'].includes(k)) {
      part(k === 'pipe' ? '포어라인' : '모터', [-1.2, 0, 0])
      cy(-1.05, 0.98, 0, 0.63, 1.32, blue, [0, 0, PI / 2])
      for (let i = 0; i < 8; i++) cy(-1.48 + i * 0.13, 0.98, 0, 0.67, 0.068, glass, [0, 0, PI / 2])
      part('냉각 재킷', [0.71, 0, 0.7], true)
      b(0.5, 1, 0, 1.67, 1.29, 1.78, silver)
      for (let i = 0; i < 6; i++) b(-0.26 + i * 0.29, 1, 0, 0.086, 1.4, 1.85, white)
      for (let i = 0; i < 2; i++) {
        const x = i ? 1.43 : -0.1
        part(i ? '토출부' : '흡입부', [0, 1, 0])
        pipe(
          [
            [x, 1.11, 0],
            [x, 2.08, 0],
            [x, 2.08, -1.44],
          ],
          0.18,
          i ? brass : steel,
        )
        cy(x, 1.86, 0, 0.264, 0.1, dark)
      }
    } else if (k === 'ion') {
      part('이온원', [-1, 0, 0])
      b(-1.32, 1.44, 0, 1.2, 2.47, 2.15, white)
      panel(-1.3, 1.62, 1.08, 0.93, 0.75, true)
      part('빔라인', [0, 0.85, 0])
      cy(0.01, 1.5, 0, 0.33, 2.3, silver, [0, 0, PI / 2])
      for (let i = 0; i < 6; i++)
        cy(-0.6 + i * 0.24, 1.5, 0, 0.52, 0.13, i % 2 ? brass : dark, [0, 0, PI / 2])
      part('엔드 스테이션', [1, 0, 0])
      column(1.32, 0, 2, 0.63, grey)
      b(0.21, 0.53, 0, 2.53, 0.53, 2.3, grey)
    } else if (k === 'oht') {
      part('레일', [0, 1, 0])
      b(0, 2.45, 0, 4, 0.18, 0.31, steel)
      b(0, 2.39, 0.18, 4, 0.08, 0.05, cyan)
      part('주행부', [0, 0.45, 0])
      b(0, 2, 0, 1.46, 0.76, 0.96, white)
      b(0, 1.62, 0, 1.34, 0.12, 0.93, blue)
      part('FOUP', [0, -0.3, 0])
      foup(0, 1.21, 0)
    } else {
      part('하부 캐비닛', [0, -0.25, 0], true)
      b(0, 0.7, 0, 3.53, 0.91, 2.83, grey)
      for (let i = -1; i < 2; i++) panel(i * 1.16, 0.69, 1.44, 1.1, 0.81)
      const wide = ['polish', 'bath', 'saw'].includes(k)
      b(0, 1.19, 0, 3.6, 0.11, 2.89, white)
      part('회전 스테이지', [0, 0.49, 0])
      for (const x of wide ? [-0.86, 0.86] : [0]) {
        cy(x, 1.27, 0.29, 0.8, 0.09, dark)
        cy(x, 1.35, 0.29, 0.71, 0.1, k === 'bath' ? 0x32bcea : silver)
        cy(x, 1.42, 0.29, 0.53, 0.048, 0x4688b7)
        if (k === 'polish') {
          part(x < 0 ? '연마 헤드 A' : '연마 헤드 B', [x, 0.814, 0.38])
          rim(x, 1.42, 0.29, 0.633, brass)
          cy(x, 1.64, 0.26, 0.42, 0.32, grey)
          cy(x, 1.81, 0.26, 0.32, 0.12, blue)
          part('회전 스테이지', [0, 0.49, 0])
        }
        if (k === 'stack')
          for (let i = 0; i < 6; i++) b(x, 1.49 + i * 0.061, 0.28, 0.75, 0.049, 0.65, i % 2 ? brass : dark)
      }
      part(k === 'test' ? '프로브 카드' : '구동 헤드', [0, 1.3, 0])
      b(0, 1.79, -1.06, 3.53, 1.17, 0.58, white)
      for (const x of wide ? [-0.86, 0.86] : [0]) {
        b(x, 2.16, -0.4, 0.42, 0.26, 1.61, silver)
        cy(x, 2.04, 0.3, 0.21, 0.37, dark)
      }
      if (k === 'test') {
        part('테스트 헤드', [0, 1.42, 0])
        cy(0, 2.29, 0.25, 0.72, 0.33, steel)
        cy(0, 2.49, 0.25, 0.67, 0.09, white)
        rim(0, 2.55, 0.25, 0.52, blue)
        bolts(0, 2.55, 0.25, 0.6)
        for (const x of [-1.33, 1.33]) {
          cy(x, 1.87, 0.25, 0.084, 1.4, dark)
          b(x, 2.54, 0.25, 0.25, 0.087, 0.25, silver)
        }
        part('검사 웨이퍼', [0, 0.5, 0.12])
        cy(0, 1.48, 0.29, 0.61, 0.035, 0x37669b)
        for (let l = -3; l < 4; l++) {
          const w = Math.sqrt(0.36 - (l * 0.16) ** 2) * 2
          b(0.16 * l, 1.504, 0.29, 0.016, 0.01, w, ice)
          b(0, 1.504, 0.29 + 0.16 * l, w, 0.01, 0.016, ice)
        }
      }
      if (k === 'scope') {
        part('전자 광학 컬럼', [0, 1, 0])
        column(0, -0.44, 2.97, 0.42, grey)
        b(-1.26, 1.42, 0, 0.78, 0.45, 1.89, silver)
        panel(-1.19, 1.98, 0.69, 0.76, 0.54, true)
        pipe(
          [
            [0, 2.77, -0.44],
            [0.82, 2.77, -0.44],
            [0.82, 2.55, -0.44],
            [1.33, 2.55, -0.44],
            [1.33, 1.15, -0.44],
          ],
          0.08,
          brass,
        )
      }
      if (k === 'saw') cy(0, 1.77, 0.31, 0.45, 0.084, steel, [PI / 2, 0, 0])
      panel(1.3, 2.03, -0.72, 0.74, 0.51, true)
    }
  }
  function interior(t: Tool) {
    if (engineered(t, true)) return

    const k = t.kind
    if (['cvd', 'ald', 'pvd', 'etch', 'heat'].includes(k)) {
      part('챔버 벽', [0, 0, 0], true)
      cy(0, 1.35, 0, 1.34, 1.87, silver)
      part('베이스 프레임', [0, -0.69, 0])
      cy(0, 0.2, 0, 1.5, 0.35, steel)
      cy(0, 0.394, 0, 1.43, 0.07, white)
      bolts(0, 0.446, 0, 1.34, 16)
      part('히터', [0, -0.38, 0])
      cy(0, 0.61, 0, 0.66, 0.37, dark)
      cy(0, 0.811, 0, 1.04, 0.09, brass)
      for (let i = 0; i < 5; i++) rim(0, 0.87, 0, 0.36 + i * 0.14, amber)
      part(k === 'etch' ? '정전척 ESC' : '서셉터', [0, 0, 0])
      cy(0, 0.99, 0, 1.08, 0.18, grey)
      part('웨이퍼', [0, 0.34, 0.38])
      cy(0, 1.118, 0, 0.9, 0.052, 0x4573bd)
      rim(0, 1.14, 0, 0.886, ice)
      part('포커스 링', [0, 0.48, 0])
      rim(0, 1.14, 0, 1.016, dark)
      part(k === 'pvd' ? '타깃' : '샤워헤드', [0, 1.04, 0])
      cy(0, 1.986, 0, 1.17, 0.14, grey)
      for (let j = 0; j < 3; j++) bolts(0, 2.07, 0, 0.42 + j * 0.28, 16)
      part('상부 전극', [0, 1.58, 0])
      cy(0, 2.187, 0, 1.34, 0.155, steel)
      cy(0, 2.33, 0, 1.18, 0.15, white)
      bolts(0, 2.43, 0, 1, 12)
      part('가스 매니폴드', [0, 2, 0])
      pipe(
        [
          [0, 2.44, 0],
          [0, 2.77, 0],
          [-1.89, 2.77, 0],
          [-1.89, 1.76, 0],
        ],
        0.068,
        brass,
      )
      part('MFC', [-1.12, 1.25, 0])
      b(-1.89, 1.7, 0, 0.54, 0.69, 0.49, blue)
      b(-1.89, 1.69, 0.26, 0.37, 0.27, 0.032, black)
      b(-1.89, 1.72, 0.29, 0.27, 0.056, 0.02, green)
      part('솔레노이드 밸브', [-1.12, 0.64, 0])
      cy(-1.89, 1.17, 0, 0.157, 0.41, silver)
      b(-1.89, 1.21, 0.2, 0.32, 0.29, 0.22, dark)
      part('압력 센서', [-1, 0.1, 0])
      cy(-1.56, 0.79, 0, 0.21, 0.61, steel, [0, 0, PI / 2])
      part('게이트 밸브', [0, 0, 1.52])
      b(0, 0.69, 1.39, 1.32, 0.47, 0.18, grey)
      b(0, 0.72, 1.5, 1.13, 0.161, 0.06, dark)
      part('APC 밸브', [1.36, 0, 0])
      cy(1.65, 0.72, 0, 0.32, 0.8, silver, [0, 0, PI / 2])
      cy(1.88, 0.72, 0, 0.4, 0.07, blue, [0, 0, PI / 2])
      part('매칭 네트워크', [1.2, 1.5, 0])
      b(1.68, 2.14, 0, 0.62, 0.62, 0.69, white)
      pipe(
        [
          [0.99, 2.36, 0],
          [1.68, 2.36, 0],
        ],
        0.049,
        brass,
      )
      part('RF 발생기', [1.37, 0.84, 0])
      b(1.69, 1.39, 0, 0.72, 0.68, 0.74, dark)
      panel(1.69, 1.39, 0.39, 0.53, 0.31, true)
    } else if (['pump', 'roots', 'claw', 'turbo'].includes(k)) {
      part('베이스 프레임', [0, -0.83, 0])
      b(0, 0.07, 0, 3.89, 0.18, 2.26, steel)
      part('모터', [-1.24, 0, 0])
      cy(-1.36, 1.06, 0, 0.68, 1.05, blue, [0, 0, PI / 2])
      part('냉각 재킷', [0, 1.8, 0], true)
      b(0.38, 1.06, 0, 2.44, 1.22, 2.1, silver)
      for (const s of [-1, 1]) {
        part(
          k === 'roots'
            ? '루츠 로터 ' + s
            : k === 'claw'
              ? '클로 로터 ' + s
              : k === 'turbo'
                ? '터빈 ' + s
                : '스크루 로터 ' + s,
          [0.42, 0, s * 0.84],
        )
        const z = s * 0.48
        cy(0.38, 1.06, z, 0.21, 2.58, steel, [0, 0, PI / 2])
        for (let i = 0; i < 36; i++) {
          const a = k === 'pump' ? s * i * 0.57 : k === 'turbo' ? (i * PI) / 4 : s === 1 ? 0 : PI / 2
          const x = -0.63 + i * 0.058
          if (k === 'roots') {
            for (const sign of [-1, 1])
              cy(
                x,
                1.06 + Math.sin(a) * 0.22 * sign,
                z + Math.cos(a) * 0.22 * sign,
                0.228,
                0.068,
                i % 4 ? grey : silver,
                [0, 0, PI / 2],
              )
          } else b(x, 1.06, z, 0.065, k === 'turbo' ? 0.094 : 0.33, 0.9, i % 3 ? grey : white, [a, 0, 0])
          if (k === 'claw')
            b(x, 1.06 + Math.cos(a) * 0.17, z + Math.sin(a) * 0.17, 0.067, 0.14, 0.4, brass, [a, 0.1, 0])
        }
        part('베어링 ' + s, [1.42, 0, s * 0.84])
        cy(1.56, 1.06, z, 0.34, 0.23, dark, [0, 0, PI / 2])
        rim(1.69, 1.06, z, 0.28, silver, [0, PI / 2, 0])
      }
      part('퍼지 유입부', [0.25, 1.16, 0])
      pipe(
        [
          [0.69, 1.54, 0],
          [0.69, 1.91, 0],
          [0.69, 1.91, -1.4],
        ],
        0.09,
        brass,
      )
    } else if (k === 'pull') {
      part('성장로 프레임', [0, -0.42, 0])
      cy(0, 0.16, 0, 1.29, 0.27, steel)
      cy(0, 0.32, 0, 1.22, 0.081, silver)
      bolts(0, 0.38, 0, 1.12, 16)
      for (const s of [-1, 1]) {
        cy(s * 1.14, 1.84, -0.12, 0.062, 3.03, steel)
        cy(s * 1.14, 3.31, -0.12, 0.13, 0.19, dark)
      }
      b(0, 3.33, -0.12, 2.45, 0.16, 0.31, grey)
      part('석영 도가니', [0, -0.15, 0])
      cy(0, 0.69, 0, 0.95, 0.62, white)
      rim(0, 1.015, 0, 0.93, silver)
      part('용융 실리콘', [0, 0.24, 0])
      cy(0, 1.02, 0, 0.847, 0.079, 0xffb257)
      rim(0, 1.073, 0, 0.764, 0xffd886)
      part('가열부', [1.49, 0, 0])
      for (let i = 0; i < 4; i++) rim(0, 0.53 + i * 0.114, 0, 1.02, brass)
      part('단결정 잉곳', [0, 0.66, 0])
      cy(0, 1.72, 0, 0.428, 1.39, 0x516f86)
      for (let i = 0; i < 13; i++) cy(0, 2.415 + i * 0.023, 0, 0.426 - i * 0.026, 0.024, 0x708696)
      part('종자 결정', [0, 1, 0])
      cy(0, 2.855, 0, 0.073, 0.35, grey)
      cy(0, 3.125, 0, 0.178, 0.23, steel)
      cy(0, 3.49, 0, 0.31, 0.22, blue)
    } else if (k === 'oven') {
      part('외부 히터', [1.34, 0.2, 0], true)
      cy(0, 1.81, 0, 0.99, 2.75, silver)
      part('석영관', [0, 1.53, 0])
      for (let i = 0; i < 10; i++) rim(0, 0.59 + i * 0.27, 0, 0.836, i % 2 ? amber : brass)
      part('웨이퍼 보트', [0, 0.21, 0])
      for (let i = 0; i < 17; i++) cy(0, 0.78 + i * 0.119, 0, 0.63, 0.04, i % 2 ? steel : glass)
      for (const s of [-1, 1]) b(s * 0.65, 1.65, 0, 0.062, 2.15, 0.062, white)
      part('엘리베이터', [0, -0.85, 0])
      cy(0, 0.39, 0, 0.83, 0.26, dark)
      cy(0, 0.15, 0, 0.28, 0.29, steel)
      part('열전대', [-0.8, 0, 0])
      cy(-1.03, 1.78, 0, 0.06, 2.91, brass)
      part('가스 인젝터', [1, 0, 0])
      pipe(
        [
          [1.52, 0.4, 0],
          [1.12, 0.4, 0],
          [1.12, 2.8, 0],
        ],
        0.08,
        steel,
      )
    } else if (k === 'bond' || k === 'stack') {
      part('본딩 스테이지', [0, -0.65, 0])
      b(0, 0.38, 0, 3.78, 0.71, 2.47, dark)
      b(0, 0.804, 0, 3.88, 0.19, 2.58, silver)
      part('다이 공급부', [-1.34, 0, 0])
      cy(-0.93, 0.951, 0.11, 0.791, 0.102, steel)
      cy(-0.93, 1.01, 0.11, 0.706, 0.064, glass)
      for (let i = -3; i <= 3; i++)
        for (let j = -3; j <= 3; j++)
          if (Math.hypot(i, j) <= 3.37)
            b(-0.93 + i * 0.185, 1.06, 0.11 + j * 0.185, 0.171, 0.034, 0.171, 0x203665)
      part('패키지 기판', [1, 0.11, 0])
      b(0.84, 0.961, 0.18, 1.45, 0.091, 1.577, 0x147366)
      for (let i = 0; i < 3; i++)
        for (let j = -1; j <= 1; j++) {
          b(0.38 + i * 0.46, 1.019, 0.18 + j * 0.47, 0.37, 0.045, 0.349, brass)
          b(0.38 + i * 0.46, 1.066, 0.18 + j * 0.47, 0.29, 0.057, 0.264, black)
        }
      part('이송 축', [0, 0.59, -0.67])
      for (const x of [-1.74, 1.74]) b(x, 1.62, -0.66, 0.172, 1.56, 0.252, dark)
      b(0, 2.32, -0.66, 3.72, 0.261, 0.37, white)
      b(0, 2.314, -0.458, 3.46, 0.079, 0.047, steel)
      part('픽업 헤드', [0, 1.45, 0])
      b(0.31, 2.337, -0.18, 0.54, 0.511, 0.84, grey)
      cy(0.31, 1.921, 0.11, 0.157, 0.414, blue)
      cy(0.31, 1.57, 0.11, 0.073, 0.312, steel)
      b(0.31, 1.39, 0.11, 0.21, 0.066, 0.21, black)
      part('정렬 카메라', [0.74, 1.2, 0])
      cy(0.86, 1.99, 0.11, 0.154, 0.46, dark)
      cy(0.86, 1.76, 0.11, 0.135, 0.075, glass)
      rim(0.86, 1.73, 0.11, 0.107, cyan)
    } else if (k === 'lens' || k === 'mirror') {
      part('웨이퍼 스테이지', [0, -0.6, 0])
      b(0, 0.266, 0, 3.87, 0.434, 2.58, steel)
      b(0, 0.55, 0, 3.344, 0.128, 2.209, white)
      for (const x of [-1.21, 1.21]) b(x, 0.681, 0, 0.114, 0.105, 2.12, dark)
      part('웨이퍼', [0, 0, 1.35])
      cy(0, 0.703, 0.14, 0.737, 0.149, grey)
      cy(0, 0.79, 0.14, 0.619, 0.043, glass)
      part('광학계 지지대', [-1.1, 0.06, -0.5])
      for (const x of [-1.29, 1.29]) {
        cy(x, 1.756, -0.7, 0.104, 2.241, steel)
        cy(x, 0.96, -0.7, 0.172, 0.59, grey)
      }
      b(0, 2.771, -0.607, 2.82, 0.213, 0.623, white)
      part(k === 'lens' ? '투영 렌즈' : '반사경', [0, 0.61, 0])
      for (let j = 0; j < 4; j++) {
        const y = 1.117 + j * 0.34,
          x = k === 'lens' ? 0 : j % 2 ? 0.622 : -0.622
        cy(x, y, 0, 0.479, 0.122, glass, k === 'mirror' ? [j % 2 ? 0.5 : -0.5, 0, 0] : [0, 0, 0])
        rim(x, y, 0, 0.494, silver)
      }
      part('레티클 스테이지', [0, 1.14, 0])
      b(0, 2.56, 0, 1.725, 0.191, 1.71, dark)
      b(0, 2.683, 0, 0.86, 0.064, 0.863, silver)
      for (let i = -3; i < 4; i++) b(0.106 * i, 2.727, 0, 0.037, 0.028, 0.78, glass)
    } else {
      exterior(t)
      if (['air', 'rack', 'fan', 'lens', 'mirror'].includes(k)) {
        if (k === 'air' || k === 'fan') {
          part('열교환기', [-1, 0, 0])
          for (let i = 0; i < 8; i++) b(-1.1, 0.97, -0.93 + i * 0.24, 0.89, 1.36, 0.12, silver)
          part('압축기', [0, 0.8, 0])
          column(0.05, 0, 1.48, 0.46, steel)
          part('순환 펌프', [1, 0, 0])
          cy(1.11, 0.73, 0, 0.42, 1.53, blue, [PI / 2, 0, 0])
        } else {
          ;['PLC', 'I/O 컨트롤러', '히터 컨트롤러'].forEach((n, i) => {
            part(n, [i - 1, i * 0.38, 0])
            b(i - 1, 1.05, 0, 0.93, 1.4, 1, dark)
            panel(i - 1, 1.07, 0.51, 0.7, 0.45, true)
          })
        }
      }
    }
  }
  function base(w: number, d: number) {
    b(0, -0.42, 0, w + 0.26, 0.64, d + 0.26, 0x405977)
    b(0, -0.14, 0, w + 0.17, 0.22, d + 0.17, silver)
    b(0, -0.03, 0, w, 0.046, d, 0xadbed0)
    for (const s of [-1, 1]) {
      b(s * (w / 2 + 0.14), -0.48, 0, 0.06, 0.095, d, cyan)
      b(0, -0.48, s * (d / 2 + 0.14), w, 0.095, 0.06, cyan)
      for (let x = -w / 2 + 0.5; x < w / 2; x += 1.06)
        b(x, -0.424, s * (d / 2 + 0.164), 0.89, 0.384, 0.058, steel)
      for (let z = -d / 2 + 0.5; z < d / 2; z += 1.06)
        b(s * (w / 2 + 0.164), -0.424, z, 0.058, 0.384, 0.89, steel)
    }
    for (let i = 0; i < w; i++)
      for (let j = 0; j < d; j++) {
        const x = i - w / 2 + 0.5,
          z = j - d / 2 + 0.5
        b(x, -0.015, z, 0.986, 0.043, 0.986, (i * 7 + j) % 6 === 0 ? 0xc7cccd : 0xced3d5)
        if ((j === 4 || j === 9) && !(i % 2))
          for (let l = 0; l < 6; l++) b(x - 0.32 + l * 0.13, 0.012, z, 0.034, 0.01, 0.69, steel)
      }
    for (const z of [-2.37, 2.37]) {
      b(0, 0.022, z, w - 0.55, 0.015, 0.089, blue)
      for (let x = -w / 2 + 0.42; x < w / 2; x += 0.64) b(x, 0.025, z + 0.13, 0.31, 0.018, 0.069, amber)
    }
  }
  function wall(w: number, d: number) {
    for (let j = 0; j < 2; j++) {
      const n = j ? d : w
      function wb(x: number, y: number, f: number, a: number, h: number, l: number, c: number) {
        if (j) b(-w / 2 + f, y, x, l, h, a, c)
        else b(x, y, -d / 2 + f, a, h, l, c)
      }
      for (let i = 0; i < n / 2; i++) {
        let x = -n / 2 + 1 + i * 2
        wb(x, 1.52, -0.02, 1.97, 3.05, 0.18, grey)
        wb(x, 1.6, 0.093, 1.71, 1.32, 0.08, steel)
        wb(x, 1.6, 0.14, 1.59, 1.17, 0.03, 0x273e44)
        wb(x, 1.91, 0.164, 1.57, 0.38, 0.031, 0x425a64)
        wb(x, 1.6, 0.18, 0.048, 1.2, 0.032, silver)
        wb(x, 0.6, 0.118, 1.82, 0.59, 0.135, white)
        wb(x, 2.66, 0.1, 1.86, 0.57, 0.12, white)
        for (let a = 0; a < 4; a++) wb(x, 2.49 + a * 0.085, 0.17, 1.47, 0.04, 0.043, steel)
        wb(x - 1, 1.6, 0.12, 0.12, 3.28, 0.34, white)
        wb(x, 3.1, 0.25, 1.68, 0.084, 0.07, ice)
      }
      wb(0, 3.23, 0, n + 0.1, 0.18, 0.58, steel)
      wb(0, 0.16, 0.17, n, 0.19, 0.19, blue)
      for (let i = 0; i < 3; i++) {
        wb(0, 3.43 + i * 0.142, -0.06, n, 0.106, 0.117, [blue, silver, brass][i])
        for (let x = -n / 2 + 0.4; x < n / 2; x += 2) wb(x, 3.51, 0.04, 0.095, 0.52, 0.31, dark)
      }
    }
  }
  const list = layout(v.floor, v.id),
    cols = list.length === 4 ? 2 : 3,
    rows = Math.ceil(list.length / cols),
    w = cols * 6,
    d = rows === 3 ? 14 : 10
  let focus: V = [0, 1.24, 0]
  function portion(start: number, x: number, y: number, z: number, angle: number) {
    const transform = new T.Matrix4().makeRotationY(angle).setPosition(x, y, z)
    for (let a = start; a < pieces.length; a++) pieces[a].mat.premultiply(transform)
  }
  /* 웨이퍼 통(FOUP): 주황빛으로 비치는 몸통, 둥근 모서리, 검은 뚜껑과 손잡이. 안에는 선반에 꽂힌 웨이퍼가 보여요 */
  function pod(x: number, bt: number, z: number) {
    const S = [-1, 1],
      mid = bt + 0.307,
      n = 13,
      at = (i: number) => bt + 0.105 + i * 0.0335
    b(x, bt + 0.032, z, 0.66, 0.064, 0.57, black)
    for (const s of S) b(x + s * 0.2, bt + 0.07, z + 0.27, 0.1, 0.02, 0.05, dark)
    /* 둥근 모서리 기둥과 위아래 테두리 */
    for (const s of S) for (const t of S) cy(x + s * 0.276, mid, z + t * 0.244, 0.032, 0.49, v.fp ? 0xe39a35 : 0xf5b543)
    for (const y of [bt + 0.078, bt + 0.54]) {
      for (const t of S) b(x, y, z + t * 0.262, 0.55, 0.03, 0.026, v.fp ? 0xe39a35 : 0xf5b543)
      for (const s of S) b(x + s * 0.295, y, z, 0.026, 0.03, 0.49, v.fp ? 0xe39a35 : 0xf5b543)
    }
    if (v.fp) {
      /* 멀리서 보는 라인: 비쳐 보이는 속을 짙은 바탕과 웨이퍼 테두리로 그려요 */
      b(x, mid, z, 0.572, 0.46, 0.506, 0x7a470f)
      for (let i = 0; i < n; i++) {
        const c = i % 4 === 1 ? 0xf0c48a : 0xc98f4a
        b(x, at(i), z + 0.252, 0.43, 0.011, 0.012, c)
        for (const s of S) b(x + s * 0.285, at(i), z, 0.012, 0.011, 0.36, c)
      }
      for (const s of S) for (const t of S) b(x + s * 0.289, mid, z + t * 0.13, 0.014, 0.43, 0.014, 0xa8641a)
    } else {
      for (const s of S) b(x + s * 0.296, mid, z, 0.012, 0.44, 0.46, 0xad6416)
      b(x, mid, z + 0.262, 0.52, 0.44, 0.012, 0xad6416)
      b(x, bt + 0.085, z, 0.54, 0.012, 0.48, 0xe49b31)
      for (let i = 0; i < n; i++) {
        cy(x, at(i), z - 0.01, 0.226, 0.007, 0x39485c)
        for (const s of S) b(x + s * 0.262, at(i) - 0.008, z - 0.01, 0.046, 0.007, 0.36, grey)
      }
    }
    /* 검은 뚜껑과 천장 운반차가 집는 손잡이 */
    b(x, bt + 0.562, z, 0.57, 0.022, 0.51, v.fp ? 0xd58a2a : 0xf5b543)
    b(x, bt + 0.585, z, 0.46, 0.03, 0.4, black)
    cy(x, bt + 0.622, z, 0.075, 0.05, dark)
    b(x, bt + 0.66, z, 0.36, 0.03, 0.31, black)
    for (const s of S) b(x + s * 0.12, bt + 0.68, z, 0.06, 0.012, 0.24, dark)
    /* 옆 손잡이 */
    for (const s of S) {
      for (const t of S) b(x + s * 0.318, bt + 0.3, z + t * 0.13, 0.05, 0.05, 0.04, black)
      b(x + s * 0.345, bt + 0.3, z, 0.03, 0.06, 0.32, black)
    }
    /* 장비 쪽 문 */
    b(x, bt + 0.302, z - 0.283, 0.55, 0.47, 0.04, grey)
    for (const s of S) b(x + 0.15 * s, bt + 0.302, z - 0.316, 0.052, 0.098, 0.014, black)
    /* 이름표 */
    b(x, bt + 0.2, z + 0.275, 0.17, 0.096, 0.012, white)
    for (let i = 0; i < 9; i++) b(x - 0.065 + i * 0.016, bt + 0.2, z + 0.283, i % 3 ? 0.005 : 0.01, 0.057, 0.004, black)
    if (v.fp) mark(x, bt + 0.2, z + 0.287, 0.154, 0.085, 27)
  }
  function shuttle(seconds: number) {
    const { x, z, angle, bottom, claw } = carrier(seconds)
    const y = 4.55,
      start = pieces.length
    key = 'OHT 주행 모듈'
    b(0, y - 0.185, 0, 1.13, 0.192, 0.41, dark)
    for (const s of [-1, 1]) {
      b(0.37 * s, y - 0.11, 0, 0.297, 0.237, 0.488, steel)
      cy(0.37 * s, y - 0.085, 0.25, 0.096, 0.049, black, [PI / 2, 0, 0])
      b(s * 0.506, y - 0.774, 0, 0.178, 0.93, 0.908, white)
      b(s * 0.506, y - 1.252, 0, 0.183, 0.082, 0.892, blue)
      for (let i = 0; i < 5; i++) b(s * 0.602, y - 0.61 - i * 0.052, 0.08, 0.01, 0.022, 0.42, steel)
    }
    b(0, y - 0.413, 0, 1.222, 0.28, 0.94, grey)
    b(0, y - 0.478, 0, 1.227, 0.13, 0.95, white)
    for (const s of [-1, 1]) {
      b(0, y - 0.398, s * 0.482, 0.93, 0.125, 0.021, black)
      b(-0.338, y - 0.398, s * 0.497, 0.16, 0.036, 0.015, green)
      b(0.233, y - 0.397, s * 0.497, 0.267, 0.063, 0.02, ice)
    }
    if (v.fp)
      for (const a of [-1, 1]) {
        for (const k of [-1, 1]) {
          b(a * 0.516, y - 0.861, k * 0.459, 0.138, 0.586, 0.013, 0xdedfdc)
          b(a * 0.516, y - 0.766, k * 0.467, 0.083, 0.032, 0.006, steel)
          b(a * 0.516, y - 0.632, k * 0.47, 0.127, 0.037, 0.01, 0x343d47)
          cy(a * 0.517, y - 0.63, k * 0.479, 0.014, 0.015, green, [PI / 2, 0, 0])
        }
        b(a * 0.604, y - 0.919, -0.038, 0.019, 0.059, 0.739, blue)
        b(a * 0.614, y - 0.46, 0, 0.036, 0.162, 0.888, white)
        b(a * 0.611, y - 0.379, 0, 0.027, 0.037, 0.92, 0x23292c)
        mark(a * 0.635, y - 0.465, 0.016, 0.464, 0.123, 28, [0, (a * PI) / 2, 0])
        mark(a * 0.603, y - 1.04, 0, 0.24, 0.124, 25, [0, (a * PI) / 2, 0])
        cy(a * 0.619, y - 0.647, -0.303, 0.061, 0.025, black, [0, 0, PI / 2])
        cy(a * 0.636, y - 0.647, -0.303, 0.036, 0.012, 0x263739, [0, 0, PI / 2])
      }
    key = '승강 벨트'
    for (const a of [-1, 1])
      for (const c of [-1, 1])
        b(a * 0.199, (claw + 0.095 + 3.98) / 2, c * 0.165, 0.03, Math.max(0.02, 3.885 - claw), 0.023, black)
    key = '그리퍼'
    b(0, claw + 0.072, 0, 0.548, 0.142, 0.445, steel)
    for (const s of [-1, 1]) {
      b(s * 0.22, claw, 0, 0.056, 0.157, 0.38, black)
      b(0, claw + 0.073, s * 0.227, 0.245, 0.032, 0.014, cyan)
    }
    key = 'FOUP'
    if (!v.podless) pod(0, bottom, 0)
    portion(start, x, 0, z, -angle)
  }
  if (v.car !== undefined) {
    shuttle(v.car)
    return { pieces, anchors, parts, dirs, path, route, focus, w: 24, h: 16, owner: v.id }
  }
  if (!local && v.floor === 1) {
    const row = lineup(v.id),
      fp = !!v.fp
    if (!fp) base(24, 16)
    else {
      b(0, -0.058, 0, 24, 0.098, 16, 0x6a7376)
      for (let j = -20; j < 20; j++)
        for (let l = -13; l < 13; l++) {
          b(
            0.3 + 0.6 * j,
            -0.012,
            0.3 + 0.6 * l,
            0.598,
            0.03,
            0.598,
            l === -2 || l === 1 ? 0xabb5b6 : 0xcfd3d4,
          )
        }
      for (const s of [-1, 1]) {
        for (let j = 0; j < 5; j++)
          cy(0, 4.7 - j * 0.091, s * (3.55 + j * 0.117), 0.048, 23.95, j % 2 ? 0xa7afb2 : 0xe8eae8, [
            0,
            0,
            PI / 2,
          ])
        for (let j = -11; j <= 11; j += 2) {
          b(j, 4.248, 3.78 * s, 0.076, 0.081, 0.789, steel)
          for (const k of [-1, 1]) cy(j, 4.77, 3.78 * s + k * 0.365, 0.014, 1.02, steel)
          b(j, 5.181, 0.883 * s, 1.941, 0.06, 0.19, 0xfcffff)
        }
      }
    }
    if (!v.cut) {
      wall(24, 16)
      if (fp) {
        let start = pieces.length
        wall(24, 16)
        portion(start, 0, 0, 0, PI)
      }
    }
    // A liftable ceiling, with independent filters, lighting, trusses and rail hangers.
    if (fp) {
      for (const sign of [-1, 1]) {
        const start = pieces.length
        if (sign > 0)
          for (let j = -12; j <= 12; j += 2) {
            b(j, 5.278, 0, 0.062, 0.198, 15.9, 0xc6cccc)
            b(j, 5.178, 0, 0.033, 0.022, 15.9, 0xeceeea)
          }
        for (let j = sign > 0 ? 0 : 2; j <= 6; j += 2) b(0, 5.294, j, 23.95, 0.125, 0.055, 0xe1e4e4)
        for (let j = -11; j <= 11; j += 2) {
          b(j, 5.239, 2.868, 2, 0.088, 0.256, 0x6f787f)
          b(j, 4.61, 2.258, 0.355, 0.102, 0.015, 0x424f57)
          for (const a of [-1, 1]) b(j + a * 0.121, 4.613, 2.245, 0.024, 0.026, 0.012, silver)
        }
        // Double glazed access doors at each cross aisle
        b(11.58, 1.372, 0, 0.169, 2.721, 2.369, steel)
        for (const d of [-1, 1]) {
          b(11.486, 1.355, d * 0.577, 0.064, 2.682, 1.146, 0xe6e8e6)
          b(11.446, 1.646, d * 0.577, 0.055, 1.62, 0.892, dark)
          b(11.411, 1.643, d * 0.577, 0.031, 1.546, 0.84, 0x273e44)
          b(11.446, 0.242, d * 0.577, 0.038, 0.385, 1.118, silver)
          b(11.393, 1.231, d * 0.115, 0.073, 0.474, 0.046, steel)
          b(11.371, 1.231, d * 0.115, 0.047, 0.456, 0.049, silver)
          b(11.387, 1.529, d * 0.577, 0.008, 0.083, 0.835, 0xa2b1b7)
        }
        b(11.514, 2.778, 0, 0.318, 0.209, 2.48, 0xe5e9e8)
        b(11.326, 2.824, 0, 0.089, 0.212, 0.628, dark)
        mark(11.277, 2.824, 0, 0.608, 0.193, 29, [0, -PI / 2, 0])
        for (const n of [-1, 1]) {
          b(11.516, 1.495, n * 1.288, 0.241, 2.98, 0.142, white)
          b(11.376, 1.264, n * 1.288, 0.078, 0.158, 0.118, black)
          b(11.326, 1.301, n * 1.288, 0.018, 0.025, 0.076, green)
        }
        portion(start, 0, 0, 0, sign > 0 ? 0 : PI)
      }
      b(0, 5.46, 0, 24, 0.12, 16, 0x9faebb)
      for (const s of [-1, 1]) {
        b(0, 4.37, s * 7.96, 24, 2.13, 0.16, grey)
        b(s * 11.96, 4.37, 0, 0.16, 2.13, 16, grey)
      }
      for (let i = -11; i <= 11; i += 2)
        for (let j = -7; j <= 7; j += 2) {
          b(i, 5.374, j, 1.947, 0.09, 1.951, 0xe6edf1)
          b(i, 5.296, j, 1.484, 0.072, 1.45, silver)
          b(i, 5.252, j, 1.446, 0.039, 1.38, grey)
          for (let l = -3; l <= 3; l++) b(i, 5.221, j + l * 0.166, 1.28, 0.03, 0.026, silver)
          b(i, 5.22, j + 0.866, 1.92, 0.094, 0.195, 0xfcffff)
        }
    }
    for (let j = -11; j <= 11; j += 2)
      for (const s of [-1, 1]) {
        b(j, 0.007, 1.44 * s, 1.999, 0.005, 0.049, 0x455e79)
        b(j, 0.007, 1.51 * s, 1.999, 0.005, 0.08, amber)
        if (!fp) b(j, 0.023, 0.84 * s, 1.89, 0.023, 0.61, 0x9dabb6)
        if (!fp)
          for (let i = 0; i < 13; i++) b(j - 0.85 + i * 0.142, 0.039, 0.84 * s, 0.042, 0.012, 0.474, 0x596876)
      }
    if (fp)
      for (const s of [-1, 1])
        for (let x = -11; x < 12; x += 2) {
          b(x, 4.33, s * 7.76, 1.98, 1.54, 0.1, white)
          b(x, 4.89, s * 7.66, 1.74, 0.196, 0.147, silver)
          b(x, 4.89, s * 7.574, 1.652, 0.132, 0.028, 0xfcffff)
        }
    for (let i = 0; i < 8; i++) {
      const t = get(row[i]),
        { x, z, angle, side, portZ } = station(i),
        start = pieces.length
      current = t.id
      key = current
      shift = [0, 0, 0]
      disabled = false
      scale = 1
      if (v.id === t.id) {
        focus = [x, 2.39, z]
        if (!fp) frame(0, 0.083, 0, 4.73, 4.11, 0x4889b4, 0.044)
      }
      inAccess = v.access === i
      if (inAccess) interior(t)
      else exterior(t)
      for (let a = start; a < pieces.length; a++) pieces[a].bay = i + 1
      if (!order.includes(t.id) && !inAccess) {
        key = 'LP:' + i
        b(0, 0.459, 2.36, 0.57, 0.874, 0.45, grey)
        b(0, 0.927, 2.36, 0.709, 0.066, 0.644, silver)
      }
      inAccess = false
      disabled = false
      shift = [0, 0, 0]
      if (fp) {
        key = t.id
        const u = 1.63,
          yy = 3.413
        for (const a of [-1, 1]) {
          cy(u + a * 0.551, 4.462, 0.962, 0.01, 1.822, steel)
          b(u + a * 0.551, 3.625, 0.962, 0.046, 0.097, 0.057, steel)
        }
        b(u, yy, 0.962, 1.55, 0.393, 0.063, steel)
        mark(u, yy, 0.997, 1.524, 0.37, 9 + i)
        // Service conduits and the overhead connections on the rear of the tool.
        const rear = pieces.length
        for (let j = 0; j < 4; j++) {
          const k = 0.92 + j * 0.121
          cy(k, 3.49, -1.39, 0.041, 3.61, j === 3 ? 0xe8eae8 : silver)
          for (const y of [2.67, 3.78, 4.06, 4.88]) cy(k, y, -1.39, 0.051, 0.061, j === 3 ? blue : steel)
        }
        for (const y of [3.6, 4.686]) b(1.1, y, -1.387, 0.544, 0.048, 0.146, steel)
        /* 겉면을 걷을 때 뒤쪽 배관도 함께 치워서 속이 가려지지 않아요 */
        for (let a = rear; a < pieces.length; a++) pieces[a].bay = i + 1
      }
      portion(start, x, 0.0, z, angle)
      if (!fp)
        anchors.push({
          id: t.id,
          text: i + 1 + '  ' + (t.step === 8 ? '세정·계측' : names[i]),
          pos: [x, i === 0 ? 3.54 : i === 1 || i === 2 ? 3.18 : 2.54, z - side * 0.58],
        })
    }
    current = key = ''
    scale = 1
    disabled = false
    if (v.oht) {
      path.push(...rail())
      key = 'OHT'
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1],
          q = path[i],
          l = Math.hypot(a[0] - q[0], a[2] - q[2]),
          r: V = [0, -Math.atan2(q[2] - a[2], q[0] - a[0]), 0]
        for (const [h, c, t, d] of [
          [0, steel, 0.12, 0.346],
          [0.108, grey, 0.093, 0.392],
          [0.185, white, 0.058, 0.266],
          [-0.068, dark, 0.06, 0.216],
          [0.042, cyan, 0.031, 0.352],
        ])
          b((a[0] + q[0]) / 2, 4.55 + h, (a[2] + q[2]) / 2, l + 0.032, t, d, c, r)
      }
      for (let x = -8.25; x <= 8.25; x += 2.75)
        for (const s of [-1, 1]) {
          b(x, 4.784, s * 2.44, 0.248, 0.105, 0.49, steel)
          for (const a of [-1, 1]) b(x, 5.07, s * 2.44 + a * 0.169, 0.048, 0.578, 0.048, silver)
        }
      if (!fp) for (let x = -8.25; x <= 8.25; x += 5.5) b(x, 5.38, 0, 0.087, 0.087, 5.48, silver)
    }
    if (v.utility >= 0) {
      key = 'utility'
      route.push(
        [-11, 0.2, -6.9],
        [-11, 3.98, -6.9],
        [focus[0], 3.98, -6.9],
        [focus[0], 3.98, focus[2]],
        [focus[0], 2.25, focus[2]],
      )
      if ([3, 7, 8, 9].includes(v.utility)) route.reverse()
      pipe(route, 0.091, parseInt(utilities[v.utility][4].slice(1), 16))
    }
    return { pieces, anchors, parts, dirs, path, route, focus, w: 24, h: 16, owner: v.id }
  }

  if (!local) {
    base(w, d)
    if (!v.cut && v.floor !== 4) wall(w, d)
    list.forEach((id, i) => {
      current = id
      const x = ((i % cols) - (cols - 1) / 2) * 5.48,
        z = (Math.floor(i / cols) - (rows - 1) / 2) * 4.25
      origin = [x, 0.03, z]
      shift = [0, 0, 0]
      scale = 0.99
      const t = get(id)
      if (v.id === id) {
        focus = [x, 2.37, z]
        key = id
        frame(0, 0.08, 0, 4.56, 3.94, cyan, 0.11)
      }
      exterior(t)
      if (id === v.id || [0, 2, 6, 8].includes(i) || (rows < 3 && i % 2 === 0))
        anchors.push({
          id,
          text: id === v.id ? t.name : t.step >= 0 && v.floor === 1 ? sector[t.step] : t.name,
          pos: [x, t.kind === 'oven' ? 3.35 : t.kind === 'scope' ? 3.1 : 2.46, z],
        })
    })
    current = key = ''
    origin = shift = [0, 0, 0]
    scale = 1
    disabled = false
    if ([0, 2, 3, 4].includes(v.floor))
      for (let i = 0; i < 4; i++) {
        const j = 1.83 + i * 0.215
        pipe(
          [
            [-w / 2 + 1, 0.09, j],
            [-w / 2 + 1, 2.93, j],
            [w / 2 - 0.72, 2.93, j],
            [w / 2 - 0.72, 0.19, j],
          ],
          0.085,
          [blue, grey, brass, 0x48c7c4][i],
        )
        for (const x of [-5.5, 0, 5.5])
          pipe(
            [
              [x, 2.93, j],
              [x, 1.58, j],
              [x, 1.58, j - 1.19],
            ],
            0.051,
            steel,
          )
      }
    if (v.utility >= 0) {
      key = 'utility'
      const n = v.utility,
        back = [3, 7, 8, 9].includes(n),
        z = ((n % 3) - 1) * 1.25
      route.push(
        [-w / 2 + 1, 0.28, d / 2 - 0.5],
        [-w / 2 + 1, 3.94, d / 2 - 0.5],
        [-w / 2 + 1, 3.94, z],
        [focus[0], 3.94, z],
        [focus[0], 3.94, focus[2]],
        [focus[0], 2.3, focus[2]],
      )
      if (back) route.reverse()
      pipe(route, 0.094, parseInt(utilities[n][4].slice(1), 16))
    }
  } else {
    current = v.id
    if (v.detail && (v.cut || v.xray || v.exploded > 0)) interior(get(v.id))
    else exterior(get(v.id))
  }
  return { pieces, anchors, parts, dirs, path, route, focus, w: local ? 4.3 : w, h: local ? 3.9 : d, owner: v.id }
}
