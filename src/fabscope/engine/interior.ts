/* 운반 보기에서 겉면을 걷었을 때 보이는 장비 속. mesh.ts의 기본 뼈대 위에 속벽 · 배선 · 배관 · 챔버 단면 · 구동부를 채워요.
   좌표는 장비 하나 기준(앞쪽이 +z)이고, 모양은 공개된 장비 구조를 참고해 직접 만든 교육용 모형이에요. */
import * as T from 'three'
import type { Glow, Shape, V } from './mesh.ts'
import type { Frame } from './process.ts'

const cube = new T.BoxGeometry(),
  tube = new T.CylinderGeometry(1, 1, 1, 24),
  torus = new T.TorusGeometry(1, 0.046, 6, 40),
  PI = Math.PI,
  up = new T.Vector3(0, 1, 0)
const X: V = [0, 0, PI / 2],
  Z: V = [PI / 2, 0, 0]
/* 금속 */
const IRON = 0x353a3f,
  ALLOY = 0x626c73,
  STEEL = 0x89959a,
  SILVER = 0xa7afb2,
  INOX = 0xb6bbbe,
  COPPER = 0xe18b49,
  GOLD = 0xd0a85c
/* 칠 · 수지 · 세라믹 */
const WALL = 0x8b959c,
  WALL2 = 0x78838b,
  PAINT = 0xdfe2e3,
  PALE = 0xc7cdd0,
  DARK = 0x2a3036,
  RUBBER = 0x161d22,
  CERAMIC = 0xf4f1e6,
  GRAPHITE = 0x3b3d42,
  FELT = 0x9a938a,
  WIRE = 0x23282e,
  BLUE = 0x2f6ea3,
  ORANGE = 0xd9822b,
  RED = 0xb8402f,
  LED = 0x46ffac,
  LIGHT = 0xd1e3ea,
  PCB = 0x1f6b50
export const RAIL = 0xc2c8cb

function kit() {
  const list: Shape[] = []
  let key = '내부'
  const put = (geo: T.BufferGeometry, x: number, y: number, z: number, w: number, h: number, d: number, color: number, rot?: V | T.Quaternion, finish?: number) => {
    const q = rot instanceof T.Quaternion ? rot : rot ? new T.Quaternion().setFromEuler(new T.Euler(...rot)) : new T.Quaternion()
    list.push({ geo, key, color, shine: false, finish, mat: new T.Matrix4().compose(new T.Vector3(x, y, z), q, new T.Vector3(w, h, d)) })
  }
  const b = (x: number, y: number, z: number, w: number, h: number, d: number, c: number, r?: V) => put(cube, x, y, z, w, h, d, c, r)
  const c = (x: number, y: number, z: number, r: number, h: number, col: number, rot?: V, finish?: number) => put(tube, x, y, z, r, h, r, col, rot, finish)
  const o = (x: number, y: number, z: number, r: number, col: number, rot: V = [PI / 2, 0, 0]) => put(torus, x, y, z, r, r, r, col, rot)
  const rod = (p: V, q: V, r: number, col: number, extra = 0) => {
    const a = new T.Vector3(...p),
      z = new T.Vector3(...q),
      l = a.distanceTo(z)
    if (l < 1e-4) return
    const m = a.clone().lerp(z, 0.5)
    put(tube, m.x, m.y, m.z, r, l + extra, r, col, new T.Quaternion().setFromUnitVectors(up, z.sub(a).normalize()))
  }
  /** 부드럽게 휘는 전선 · 호스 */
  const wire = (pts: V[], r: number, col: number, n = 5) => {
    const line = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'catmullrom', 0.35),
      all = line.getPoints((pts.length - 1) * n)
    for (let i = 1; i < all.length; i++) rod(all[i - 1].toArray(), all[i].toArray(), r, col, r * 0.7)
  }
  /** 꺾이는 곳만 둥근 금속관 */
  const pipe = (pts: V[], r: number, col: number, bend = 0.07) => {
    const v = pts.map((p) => new T.Vector3(...p)),
      path: T.Vector3[] = [v[0]]
    for (let i = 1; i < v.length - 1; i++) {
      const a = v[i - 1].clone().sub(v[i]),
        z = v[i + 1].clone().sub(v[i]),
        k = Math.min(bend, a.length() / 2.2, z.length() / 2.2),
        p = v[i].clone().addScaledVector(a.normalize(), k),
        q = v[i].clone().addScaledVector(z.normalize(), k)
      for (let j = 0; j <= 4; j++) {
        const u = j / 4
        path.push(p.clone().multiplyScalar((1 - u) ** 2).addScaledVector(v[i], 2 * u * (1 - u)).addScaledVector(q, u * u))
      }
    }
    path.push(v[v.length - 1])
    for (let i = 1; i < path.length; i++) rod(path[i - 1].toArray(), path[i].toArray(), r, col, r * 0.4)
  }
  /** 주름관 */
  const bellows = (x: number, y: number, z: number, r: number, h: number, n: number, col: number, rot?: V) => {
    c(x, y, z, r * 0.86, h, col, rot)
    const dir = new T.Vector3(0, 1, 0)
    if (rot) dir.applyEuler(new T.Euler(...rot))
    for (let i = 0; i < n; i++) {
      const k = ((i + 0.5) / n - 0.5) * h
      c(x + dir.x * k, y + dir.y * k, z + dir.z * k, r, (h / n) * 0.52, col, rot)
    }
  }
  const bolts = (x: number, y: number, z: number, r: number, n: number, s = 0.011, a0 = 0, a1 = PI * 2) => {
    for (let i = 0; i < n; i++) {
      const a = a0 + ((a1 - a0) * (i + 0.5)) / n
      c(x + r * Math.sin(a), y, z + r * Math.cos(a), s, 0.016, IRON)
    }
  }
  /** 둥근 벽의 단면. 각도 0이 앞(+z), PI가 뒤 */
  const arc = (x: number, z: number, r: number, y: number, h: number, a0: number, a1: number, n: number, t: number, col: number) => {
    const w = 2 * (r + t / 2) * Math.tan((a1 - a0) / n / 2) + 0.002
    for (let i = 0; i < n; i++) {
      const a = a0 + ((a1 - a0) * (i + 0.5)) / n
      put(cube, x + r * Math.sin(a), y, z + r * Math.cos(a), w, h, t, col, [0, a, 0])
    }
  }
  const label = (x: number, y: number, z: number, w: number, h: number, id: number) => {
    put(cube, x, y, z, w, h, 0.003, 0xe0e6e6, undefined, id)
  }
  const gauge = (x: number, y: number, z: number, r = 0.045) => {
    c(x, y, z, r, 0.03, IRON, Z)
    c(x, y, z + 0.017, r * 0.84, 0.004, CERAMIC, Z)
    b(x + r * 0.2, y + r * 0.2, z + 0.021, r * 0.7, 0.005, 0.003, RED, [0, 0, 0.8])
  }
  const valve = (x: number, y: number, z: number, col = PAINT) => {
    b(x, y, z, 0.05, 0.05, 0.05, INOX)
    c(x, y + 0.055, z, 0.026, 0.07, col)
    c(x, y + 0.095, z, 0.018, 0.012, IRON)
  }
  /** 케이블 덕트: 빗살이 있는 회색 통로 */
  const duct = (x: number, y: number, z: number, len: number, across = true, col = PALE) => {
    if (across) {
      b(x, y, z, len, 0.075, 0.055, col)
      const n = Math.round(len / 0.055)
      for (let i = 0; i < n; i++) b(x - len / 2 + ((i + 0.5) * len) / n, y - 0.012, z + 0.0285, 0.014, 0.05, 0.003, WALL2)
    } else {
      b(x, y, z, 0.075, len, 0.055, col)
      const n = Math.round(len / 0.055)
      for (let i = 0; i < n; i++) b(x - 0.012, y - len / 2 + ((i + 0.5) * len) / n, z + 0.0285, 0.05, 0.014, 0.003, WALL2)
    }
  }
  /** 제어 상자: 방열 틈, 표시등, 커넥터 */
  const driver = (x: number, y: number, z: number, w: number, h: number, col = DARK) => {
    b(x, y, z, w, h, 0.12, col)
    b(x, y + h * 0.36, z + 0.061, w * 0.82, h * 0.16, 0.004, PAINT)
    for (let i = 0; i < 3; i++) b(x - w * 0.28 + i * 0.022, y + h * 0.2, z + 0.062, 0.01, 0.01, 0.004, i ? 0x6c7780 : LED)
    for (let i = 0; i < 5; i++) b(x, y + h * 0.02 - i * h * 0.065, z + 0.0605, w * 0.7, h * 0.022, 0.003, RUBBER)
    b(x, y - h * 0.44, z + 0.062, w * 0.6, h * 0.07, 0.014, IRON)
  }
  /** 직선 안내 레일과 그 위를 달리는 블록 */
  const slide = (a: V, z: V, col = RAIL, n = 2) => {
    const dx = z[0] - a[0],
      dz = z[2] - a[2],
      len = Math.hypot(dx, dz),
      turn = Math.atan2(dx, dz),
      m: V = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2, (a[2] + z[2]) / 2]
    b(m[0], m[1], m[2], 0.034, 0.026, len, col, [0, turn, 0])
    b(m[0], m[1] + 0.008, m[2], 0.042, 0.006, len, SILVER, [0, turn, 0])
    const s = Math.floor(len / 0.11)
    for (let i = 0; i < s; i++) {
      const u = (i + 0.5) / s
      c(a[0] + dx * u, m[1] + 0.0125, a[2] + dz * u, 0.007, 0.004, IRON)
    }
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0.5 : 0.28 + (0.44 * i) / (n - 1)
      b(a[0] + dx * u, m[1] + 0.022, a[2] + dz * u, 0.075, 0.032, 0.1, ALLOY, [0, turn, 0])
    }
  }
  /** 케이블 체인: 위아래로 접히는 관절 */
  const chain = (x: number, y: number, z: number, len: number, bend: number, along: 'x' | 'z', w = 0.07) => {
    const link = 0.045,
      n = Math.round(len / link),
      m = 7
    const at = (u: number, h: number, a: number) => (along === 'x' ? b(x + u, y + h, z, link * 0.86, 0.034, w, WIRE, [0, 0, a]) : b(x, y + h, z + u, w, 0.034, link * 0.86, WIRE, [-a, 0, 0]))
    for (let i = 0; i < n; i++) {
      at(i * link, 0, 0)
      if (i < n * 0.6) at(len - i * link, bend * 2, 0)
    }
    for (let i = 0; i < m; i++) {
      const a = -PI / 2 + ((i + 0.5) / m) * PI
      at(len + Math.cos(a) * bend, bend + Math.sin(a) * bend, a + PI / 2)
    }
  }
  /** 속벽: 뒷벽과 옆벽 일부, 위쪽 조명, 배선 통로 */
  const room = (l: number, r: number, back: number, low: number, top: number, side = 0.9, n = 3, wall = WALL) => {
    const w = r - l,
      m = (l + r) / 2,
      h = top - low
    b(m, low + h / 2, back - 0.03, w, h, 0.03, WALL2)
    for (let i = 0; i < n; i++) {
      const x = l + (w / n) * (i + 0.5)
      b(x, low + h / 2, back, w / n - 0.014, h - 0.02, 0.026, wall)
      for (const s of [-1, 1]) for (const t of [-1, 1]) c(x + s * (w / n / 2 - 0.05), low + h / 2 + t * (h / 2 - 0.06), back + 0.015, 0.012, 0.006, SILVER, Z)
    }
    for (const x of [l, r]) {
      b(x, low + h / 2, back + side / 2, 0.034, h, side, wall)
      b(x, low + h / 2, back + side, 0.05, h, 0.03, PAINT)
      b(x + (x === l ? 0.026 : -0.026), low + h * 0.5, back + side * 0.5, 0.02, h, 0.045, PALE)
    }
    b(m, top + 0.055, back + 0.22, w + 0.05, 0.06, 0.52, PAINT)
    b(m, top + 0.02, back + 0.28, w * 0.86, 0.018, 0.09, ALLOY)
    b(m, top + 0.008, back + 0.28, w * 0.84, 0.012, 0.055, LIGHT)
  }
  return { list, b, c, o, rod, wire, pipe, bellows, bolts, arc, label, gauge, valve, duct, driver, slide, chain, room, as: (k: string) => (key = k) }
}
type Kit = ReturnType<typeof kit>

/** 진공 방 하나의 단면: 뒤쪽 절반만 남긴 두꺼운 벽, 안감, 뷰포트, 받침, 배기 */
function chamber(q: Kit, x: number, z: number, r: number, low: number, top: number) {
  const { b, c, o, arc, bolts, pipe, bellows } = q,
    a0 = PI * 0.56,
    a1 = PI * 1.44,
    h = top - low
  arc(x, z, r, low + h / 2, h, a0, a1, 26, 0.075, INOX)
  arc(x, z, r - 0.05, low + h / 2 - 0.01, h - 0.03, a0 + 0.03, a1 - 0.03, 26, 0.018, 0xcfd3d2)
  arc(x, z, r, top + 0.016, 0.032, a0 - 0.02, a1 + 0.02, 26, 0.12, STEEL)
  arc(x, z, r - 0.012, top + 0.034, 0.006, a0, a1, 26, 0.012, RUBBER)
  bolts(x, top + 0.04, z, r + 0.032, 11, 0.012, a0, a1)
  /* 잘린 면 */
  for (const a of [a0, a1]) b(x + r * Math.sin(a), low + h / 2, z + r * Math.cos(a), 0.012, h, 0.08, 0xe7a04a, [0, a + PI / 2, 0])
  /* 뒤쪽 들여다보는 창 */
  c(x, low + h * 0.56, z - r + 0.01, 0.085, 0.05, STEEL, Z)
  c(x, low + h * 0.56, z - r + 0.037, 0.062, 0.02, 0x263739, Z)
  /* 바닥판과 배기 틈 */
  c(x, low - 0.012, z, r - 0.03, 0.03, SILVER)
  o(x, low + 0.006, z, r - 0.09, IRON)
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * PI * 2
    b(x + (r - 0.15) * Math.sin(a), low + 0.005, z + (r - 0.15) * Math.cos(a), 0.012, 0.006, 0.07, IRON, [0, a, 0])
  }
  /* 벽 온도 조절관과 압력계 */
  pipe([[x + r + 0.05, low + 0.03, z - 0.12], [x + r + 0.05, top - 0.05, z - 0.12], [x + r + 0.05, top - 0.05, z - 0.34]], 0.012, COPPER, 0.04)
  bellows(x - r - 0.09, low + 0.1, z - 0.1, 0.045, 0.16, 7, SILVER)
}

/** 다중 챔버 장비(식각 · 증착)의 공통 속 */
function cluster(q: Kit, etch: boolean) {
  const { b, c, o, wire, pipe, bolts, arc, duct, driver, gauge, valve, room, label, as } = q
  as('내부')
  room(-2.12, 2.12, -2.42, 0.1, 2.76, 1.25, 4)
  /* 가운데 이송실: 뒤쪽 벽을 조금 남기고 안쪽 바닥을 보여 줘요 */
  arc(0, -0.411, 0.72, 1.08, 0.3, PI * 0.62, PI * 0.86, 7, 0.06, INOX)
  arc(0, -0.411, 0.72, 1.08, 0.3, PI * 1.14, PI * 1.38, 7, 0.06, INOX)
  c(0, 0.948, -0.411, 0.66, 0.02, 0xcfd3d2)
  o(0, 0.955, -0.411, 0.7, RUBBER)
  bolts(0, 0.945, -0.411, 0.735, 20, 0.012)
  /* 웨이퍼 드나드는 틈(슬릿)과 문 */
  const zs = -1.182
  b(0, 1.13, zs, 0.62, 0.05, 0.12, STEEL)
  for (const s of [-1, 1]) b(s * 0.29, 1.2, zs, 0.05, 0.18, 0.12, STEEL)
  b(0, 1.29, zs, 0.62, 0.04, 0.12, STEEL)
  b(0, 1.02, zs + 0.02, 0.5, 0.12, 0.03, GOLD)
  /* 배선과 배관 */
  duct(0, 2.52, -2.36, 3.9)
  duct(-1.05, 1.75, -2.36, 1.5, false)
  duct(1.05, 1.75, -2.36, 1.5, false)
  for (let i = 0; i < 3; i++) {
    driver(-0.62 - 0.0 + i * 0.0, 2.1 - i * 0.42, -2.33, 0.26, 0.34, i === 1 ? 0x37424c : DARK)
    wire([[-0.62, 1.93 - i * 0.42, -2.26], [-0.8, 1.88 - i * 0.42, -2.22], [-1.0, 1.95 - i * 0.42, -2.31]], 0.012, i === 1 ? BLUE : WIRE)
  }
  for (let i = 0; i < 4; i++) {
    const x = 0.44 + i * 0.13
    pipe([[x, 2.46, -2.33], [x, 1.62, -2.33], [x * 0.6 + 0.1, 1.5, -2.28], [0.12 + i * 0.03, 1.5, -2.2]], 0.011, i === 3 ? COPPER : SILVER, 0.06)
    valve(x, 2.08 - (i % 2) * 0.17, -2.32, i === 1 ? BLUE : i === 2 ? ORANGE : PAINT)
  }
  gauge(0.92, 2.2, -2.36)
  gauge(0.92, 2.04, -2.36)
  label(-0.62, 2.33, -2.385, 0.16, 0.08, 25)
  void etch
}

const build: ((q: Kit) => void)[] = [
  /* 1 단결정 성장로 */
  (q) => {
    const { b, c, o, arc, bolts, pipe, bellows, wire, duct, driver, gauge, valve, room, rod, label, as } = q,
      x = -0.51,
      z = -0.447
    as('내부')
    room(-1.86, 2.16, -1.6, 0.1, 2.9, 0.9, 4)
    /* 성장 방의 뒤쪽 절반: 바깥 물 재킷, 안쪽 단열 흑연 */
    const a0 = PI * 0.53,
      a1 = PI * 1.47
    arc(x, z, 0.8, 1.2, 1.24, a0, a1, 34, 0.05, INOX)
    arc(x, z, 0.735, 1.18, 1.2, a0 + 0.02, a1 - 0.02, 34, 0.07, FELT)
    arc(x, z, 0.69, 1.18, 1.18, a0 + 0.03, a1 - 0.03, 34, 0.02, GRAPHITE)
    for (const [y, t] of [[0.6, 0.06], [1.84, 0.07]] as const) {
      arc(x, z, 0.82, y, t, a0 - 0.02, a1 + 0.02, 34, 0.14, STEEL)
      bolts(x, y + t / 2 + 0.006, z, 0.855, 17, 0.015, a0, a1)
    }
    for (const a of [a0, a1]) {
      b(x + 0.8 * Math.sin(a), 1.2, z + 0.8 * Math.cos(a), 0.01, 1.24, 0.06, 0xe7a04a, [0, a + PI / 2, 0])
      b(x + 0.735 * Math.sin(a), 1.18, z + 0.735 * Math.cos(a), 0.01, 1.2, 0.075, 0xb9b1a6, [0, a + PI / 2, 0])
    }
    /* 어깨와 목 */
    for (let i = 0; i < 22; i++) {
      const u = i / 21
      arc(x, z, 0.8 - 0.46 * (1 - Math.cos(u * 1.5)) / 0.93, 1.88 + 0.26 * Math.sin(u * 1.5), 0.022, a0, a1, 24, 0.05, INOX)
    }
    arc(x, z, 0.33, 2.56, 0.84, a0, a1, 18, 0.04, INOX)
    for (const y of [2.17, 2.98]) {
      arc(x, z, 0.35, y, 0.05, a0 - 0.03, a1 + 0.03, 18, 0.1, STEEL)
      bolts(x, y + 0.03, z, 0.375, 9, 0.013, a0, a1)
    }
    /* 열 차폐 고깔: 결정 둘레의 열을 막아요 */
    for (let i = 0; i < 6; i++) arc(x, z, 0.3 + i * 0.045, 1.42 + i * 0.05, 0.055, a0, a1, 22, 0.014, GRAPHITE)
    /* 도가니를 받치는 흑연 그릇과 석영 */
    c(x, 0.93, z, 0.53, 0.4, GRAPHITE)
    c(x, 1.135, z, 0.545, 0.03, GRAPHITE)
    c(x, 1.15, z, 0.515, 0.06, CERAMIC)
    c(x, 0.6, z, 0.16, 0.3, STEEL)
    /* 온도 · 지름을 보는 카메라 */
    c(x + 0.44, 2.16, z + 0.34, 0.05, 0.2, DARK, [0.75, 0, -0.62])
    c(x + 0.36, 2.06, z + 0.26, 0.062, 0.05, STEEL, [0.75, 0, -0.62])
    wire([[x + 0.5, 2.24, z + 0.4], [x + 0.62, 2.42, z + 0.3], [x + 0.72, 2.3, z - 0.3], [x + 0.8, 2.0, z - 1.02]], 0.011, WIRE)
    /* 냉각수와 아르곤 */
    pipe([[x - 0.86, 0.72, z - 0.3], [x - 1.04, 0.72, z - 0.3], [x - 1.04, 2.46, z - 0.3], [x - 0.36, 2.46, z - 0.12]], 0.022, BLUE, 0.09)
    pipe([[x - 0.9, 1.7, z - 0.46], [x - 1.12, 1.7, z - 0.46], [x - 1.12, 0.62, z - 0.46]], 0.022, RED, 0.09)
    pipe([[x + 0.3, 2.8, z - 0.2], [x + 0.62, 2.8, z - 0.2], [x + 0.62, 2.8, z - 1.05], [x + 0.62, 1.2, z - 1.05]], 0.015, SILVER, 0.08)
    valve(x + 0.62, 1.9, z - 1.03)
    valve(x + 0.62, 1.55, z - 1.03, BLUE)
    gauge(x - 1.04, 1.52, z - 0.26, 0.055)
    bellows(x, 3.2, z, 0.085, 0.4, 12, SILVER)
    for (const s of [-1, 1]) {
      rod([x + s * 0.24, 2.5, z], [x + s * 0.24, 3.82, z], 0.02, INOX)
      pipe([[x + s * 0.66, 1.3, z], [x + s * 1.24, 1.3, z], [x + s * 1.24, 0.24, z], [x + s * 1.24, 0.24, z - 0.8]], 0.095, SILVER, 0.2)
      bellows(x + s * 0.93, 1.3, z, 0.12, 0.18, 7, INOX, X)
      bellows(x + s * 1.24, 0.76, z, 0.12, 0.24, 9, INOX)
      c(x + s * 0.7, 1.3, z, 0.135, 0.04, STEEL, X)
      c(x + s * 1.24, 0.58, z, 0.135, 0.03, STEEL)
    }
    duct(0.05, 2.56, -1.55, 3.6)
    duct(0.62, 1.7, -1.55, 1.7, false)
    driver(-1.5, 2.2, -1.53, 0.3, 0.4)
    driver(-1.5, 1.72, -1.53, 0.3, 0.36, 0x37424c)
    wire([[-1.5, 2.0, -1.46], [-1.28, 1.92, -1.42], [-1.2, 2.2, -1.46], [-1.18, 2.5, -1.52]], 0.013, WIRE)
    label(-1.5, 2.5, -1.58, 0.17, 0.085, 25)
    /* 흑연 히터: 위아래로 꺾이는 살 */
    as('저항 히터')
    const n = 40
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2
      b(x + 0.612 * Math.sin(a), 0.87, z + 0.612 * Math.cos(a), 0.066, 0.4, 0.022, 0x5a4136, [0, a, 0])
      const m = ((i + 0.5) / n) * PI * 2
      b(x + 0.612 * Math.sin(m), i % 2 ? 1.05 : 0.69, z + 0.612 * Math.cos(m), 0.1, 0.045, 0.022, 0x5a4136, [0, m, 0])
    }
    /* 결정의 어깨를 매끈하게 */
    as('단결정 잉곳')
    for (let i = 0; i < 20; i++) {
      const u = i / 19
      c(x, 2.424 + u * 0.2, z, 0.181 * Math.cos(u * 1.42) + 0.006, 0.0125, 0xa7afb2)
    }
  },
  /* 2 수직 산화로 */
  (q) => {
    const { b, c, o, arc, bolts, pipe, bellows, wire, duct, driver, gauge, valve, room, slide, rod, label, as } = q,
      x = -0.55,
      z = -0.456
    as('내부')
    room(-1.86, 1.86, -2.06, 0.42, 3.3, 1.3, 4)
    const a0 = PI * 0.55,
      a1 = PI * 1.45
    /* 단열재와 겉통의 뒤쪽 절반 */
    arc(x, z, 0.6, 2.42, 1.3, a0, a1, 30, 0.03, PAINT)
    arc(x, z, 0.52, 2.42, 1.28, a0 + 0.02, a1 - 0.02, 30, 0.12, 0xe6dfd2)
    for (const a of [a0, a1]) b(x + 0.53 * Math.sin(a), 2.42, z + 0.53 * Math.cos(a), 0.01, 1.28, 0.15, 0xe7a04a, [0, a + PI / 2, 0])
    for (const y of [1.76, 3.09]) {
      arc(x, z, 0.56, y, 0.05, a0 - 0.03, a1 + 0.03, 30, 0.2, STEEL)
      bolts(x, y + 0.03, z, 0.61, 13, 0.014, a0, a1)
    }
    /* 관 아래 입구와 받침 */
    c(x, 1.715, z, 0.36, 0.04, INOX)
    c(x, 1.69, z, 0.34, 0.012, RUBBER)
    for (const s of [-1, 1]) {
      b(x + s * 0.5, 1.2, z - 0.36, 0.07, 1.56, 0.07, PAINT)
      b(x + s * 0.45, 1.69, z - 0.1, 0.16, 0.05, 0.6, STEEL)
    }
    /* 보트 오르내리는 축 */
    rod([x + 0.62, 0.44, z - 0.34], [x + 0.62, 1.74, z - 0.34], 0.022, INOX)
    for (let i = 0; i < 22; i++) c(x + 0.62, 0.5 + i * 0.055, z - 0.34, 0.027, 0.008, STEEL)
    b(x + 0.62, 1.78, z - 0.34, 0.12, 0.1, 0.12, DARK)
    c(x + 0.62, 0.47, z - 0.34, 0.05, 0.07, ALLOY)
    slide([x - 0.62, 0.45, z - 0.5], [x - 0.62, 0.45, z + 0.5])
    /* 가스 판넬: 벽에 붙은 관 여섯 줄이 관 위쪽으로 모여요 */
    b(1.14, 1.9, -2.0, 1.16, 1.9, 0.05, PAINT)
    b(1.14, 2.88, -1.95, 1.2, 0.05, 0.16, ALLOY)
    for (let i = 0; i < 6; i++) {
      const px = 0.7 + i * 0.176
      pipe([[px, 0.98, -1.93], [px, 2.72, -1.93], [px, 2.72, -1.8]], 0.013, i === 5 ? COPPER : SILVER, 0.05)
      valve(px, 1.16, -1.92, [BLUE, PAINT, ORANGE, PAINT, BLUE, PAINT][i])
      b(px, 1.55, -1.9, 0.09, 0.28, 0.13, DARK)
      b(px, 1.6, -1.833, 0.064, 0.05, 0.004, PAINT)
      b(px - 0.02, 1.5, -1.833, 0.012, 0.012, 0.004, LED)
      valve(px, 1.94, -1.92)
      c(px, 2.3, -1.93, 0.03, 0.18, INOX)
    }
    pipe([[1.6, 2.72, -1.8], [0.5, 2.72, -1.8], [0.5, 3.18, -1.8], [x, 3.18, -1.4], [x, 3.18, z], [x, 3.0, z]], 0.02, SILVER, 0.12)
    gauge(1.72, 2.4, -1.96, 0.05)
    gauge(1.72, 2.24, -1.96, 0.05)
    /* 배기 */
    pipe([[x - 0.34, 1.8, z - 0.1], [x - 0.86, 1.8, z - 0.1], [x - 0.86, 1.8, -1.72], [x - 0.86, 2.95, -1.72]], 0.05, SILVER, 0.12)
    bellows(x - 0.86, 2.3, -1.72, 0.068, 0.3, 9, SILVER)
    duct(-0.5, 3.12, -2.0, 1.9)
    driver(-0.02, 2.56, -1.98, 0.28, 0.38)
    driver(-0.02, 2.08, -1.98, 0.28, 0.36, 0x37424c)
    wire([[-0.02, 2.36, -1.91], [0.2, 2.3, -1.86], [0.26, 2.7, -1.92], [0.2, 3.08, -1.97]], 0.013, WIRE)
    wire([[-0.02, 1.89, -1.91], [-0.3, 1.8, -1.8], [x, 2.0, z - 0.66]], 0.014, ORANGE)
    label(0.62, 2.64, -1.97, 0.17, 0.085, 25)
    /* 온도 재는 센서 다섯 */
    as('열전대')
    for (let i = 0; i < 5; i++) {
      c(x + 0.52, 1.95 + i * 0.24, z - 0.3, 0.012, 0.22, SILVER, X)
      c(x + 0.64, 1.95 + i * 0.24, z - 0.3, 0.024, 0.05, CERAMIC, X)
      wire([[x + 0.66, 1.95 + i * 0.24, z - 0.3], [x + 0.78, 1.98 + i * 0.22, z - 0.42], [x + 0.8, 2.5, z - 1.0], [0.24, 3.08, -1.97]], 0.006, i % 2 ? RED : ORANGE, 4)
    }
    /* 히터: 뒤쪽 반만 남긴 저항선 */
    as('히터')
    for (let j = 0; j < 17; j++) arc(x, z, 0.43, 1.86 + j * 0.07, 0.03, a0 + 0.05, a1 - 0.05, 22, 0.03, 0xa55c2c)
    as('웨이퍼 보트')
    for (const y of [1.205, 2.405]) c(x, y, z, 0.225, 0.036, CERAMIC)
    for (let i = 0; i < 4; i++) c(x, 1.16 - i * 0.036, z, 0.17, 0.031, i % 2 ? CERAMIC : 0xe6e0d2)
  },
  /* 3 노광기와 트랙 */
  (q) => {
    const { b, c, o, bolts, pipe, wire, duct, driver, gauge, valve, room, slide, chain, rod, label, as } = q,
      lx = 0.295,
      lz = -0.637
    as('내부')
    room(-2.14, 2.14, -2.3, 0.1, 2.76, 1.5, 4, 0x969b97)
    /* 렌즈: 렌즈 묶음마다 다른 굵기, 고정 고리와 볼트 */
    const barrel: [number, number, number, number][] = [
      [1.405, 0.13, 0.05, IRON], [1.45, 0.175, 0.05, SILVER], [1.52, 0.235, 0.09, PAINT], [1.572, 0.262, 0.018, IRON], [1.64, 0.262, 0.12, PAINT],
      [1.712, 0.31, 0.03, STEEL], [1.79, 0.29, 0.13, PAINT], [1.862, 0.3, 0.016, IRON], [1.94, 0.29, 0.14, PAINT], [2.02, 0.345, 0.036, STEEL],
      [2.1, 0.27, 0.13, PAINT], [2.172, 0.28, 0.016, IRON], [2.24, 0.25, 0.12, PAINT], [2.315, 0.3, 0.03, STEEL],
    ]
    for (const [y, r, h, col] of barrel) c(lx, y, lz, r, h, col)
    bolts(lx, 1.732, lz, 0.29, 18, 0.01)
    bolts(lx, 2.044, lz, 0.325, 20, 0.01)
    for (let i = 0; i < 4; i++) {
      const a = 0.5 + i * 1.57
      b(lx + 0.3 * Math.sin(a), 1.79, lz + 0.3 * Math.cos(a), 0.07, 0.07, 0.06, DARK, [0, a, 0])
      wire([[lx + 0.33 * Math.sin(a), 1.82, lz + 0.33 * Math.cos(a)], [lx + 0.42 * Math.sin(a), 2.0, lz + 0.42 * Math.cos(a)], [lx + 0.36 * Math.sin(a), 2.33, lz + 0.36 * Math.cos(a)]], 0.009, WIRE, 4)
    }
    /* 렌즈를 받치는 틀 */
    b(lx + 0.4, 2.03, lz - 0.62, 1.7, 0.12, 0.2, PAINT)
    b(lx - 0.42, 2.03, lz - 0.2, 0.14, 0.12, 0.9, PAINT)
    b(lx + 0.44, 2.03, lz - 0.2, 0.14, 0.12, 0.9, PAINT)
    b(lx, 2.03, lz - 0.42, 0.9, 0.12, 0.16, PAINT)
    /* 웨이퍼 위치를 재는 간섭계와 거울 */
    for (const s of [0, 1]) {
      b(lx - 0.52, 1.36, lz - 0.28 + s * 0.4, 0.12, 0.09, 0.1, DARK)
      c(lx - 0.45, 1.37, lz - 0.28 + s * 0.4, 0.025, 0.04, 0x3f8fb0, X)
    }
    chain(1.02, 1.16, 0.02, 0.6, 0.055, 'x', 0.08)
    /* 자석 판 */
    for (let i = 0; i < 10; i++) for (let j = 0; j < 9; j++) b(-0.2 + i * 0.22, 1.134, -1.78 + j * 0.24, 0.2, 0.006, 0.22, (i + j) % 2 ? 0x4c545b : 0x434a51)
    /* 트랙: 층마다 선반, 기둥, 노즐 팔 */
    for (const [px, pz] of [[-2.06, -2.14], [-0.78, -2.14], [-2.06, 0.24]] as const) b(px, 1.6, pz, 0.05, 1.42, 0.05, PAINT)
    for (const y of [1.62, 2.3]) {
      b(-1.43, y, -0.95, 1.3, 0.03, 2.4, PALE)
      b(-0.775, y, -0.95, 0.03, 0.05, 2.4, PAINT)
    }
    for (let j = 0; j < 3; j++)
      for (const h of [1.02, 1.76]) {
        const cz = -1.784 + j * 0.826
        for (const [dy, r, col] of [[-0.05, 0.36, ALLOY], [0.02, 0.35, SILVER], [0.07, 0.33, INOX], [0.1, 0.305, 0xd6d9d8]] as const) c(-1.429, h + dy, cz, r, 0.05, col)
        c(-1.429, h + 0.127, cz, 0.275, 0.006, 0x474e55)
        o(-1.429, h + 0.128, cz, 0.3, INOX)
        c(-1.429, h + 0.15, cz, 0.05, 0.05, IRON)
        /* 감광액 노즐 */
        c(-1.79, h + 0.16, cz - 0.24, 0.03, 0.3, STEEL)
        b(-1.63, h + 0.31, cz - 0.13, 0.4, 0.026, 0.045, INOX, [0, -0.6, 0])
        c(-1.475, h + 0.28, cz - 0.024, 0.014, 0.07, CERAMIC)
        wire([[-1.79, h + 0.32, cz - 0.24], [-1.66, h + 0.4, cz - 0.16], [-1.475, h + 0.32, cz - 0.024]], 0.008, ORANGE, 4)
      }
    duct(-0.2, 2.62, -2.24, 3.6)
    for (let i = 0; i < 4; i++) {
      driver(0.9 + i * 0.3, 2.32, -2.21, 0.24, 0.34, i % 2 ? 0x37424c : DARK)
    }
    for (let i = 0; i < 5; i++) {
      pipe([[-0.62 + i * 0.09, 2.58, -2.22], [-0.62 + i * 0.09, 1.2, -2.22]], 0.012, [SILVER, COPPER, SILVER, BLUE, SILVER][i], 0.05)
      valve(-0.62 + i * 0.09, 1.9 - (i % 2) * 0.16, -2.2, i % 2 ? PAINT : ORANGE)
    }
    gauge(-0.1, 2.36, -2.25)
    label(-0.1, 2.2, -2.283, 0.16, 0.08, 25)
    /* 빛이 오는 길 */
    pipe([[1.7, 2.62, -1.6], [1.7, 2.62, -0.9]], 0.06, SILVER)
    as('레티클 스테이지')
    for (const s of [-1, 1]) slide([lx - 0.34 * s, 2.474, lz - 0.52], [lx - 0.34 * s, 2.474, lz + 0.5], RAIL, 0)
    void rod
  },
  /* 4 식각기 */
  (q) => {
    const { b, c, o, bolts, pipe, wire, rod, bellows, as } = q,
      x = 0,
      z = -1.782
    cluster(q, true)
    as('내부')
    chamber(q, x, z, 0.5, 1.04, 1.53)
    /* 아래 전극 묶음 */
    c(x, 1.055, z, 0.32, 0.03, ALLOY)
    c(x, 1.09, z, 0.292, 0.05, CERAMIC)
    c(x, 1.125, z, 0.285, 0.022, IRON)
    c(x, 1.152, z, 0.3, 0.03, CERAMIC)
    c(x, 1.168, z, 0.232, 0.016, 0xd8d3c4)
    o(x, 1.172, z, 0.262, GRAPHITE)
    o(x, 1.17, z, 0.286, CERAMIC)
    for (let i = 0; i < 3; i++) c(x + 0.13 * Math.sin(i * 2.094), 1.172, z + 0.13 * Math.cos(i * 2.094), 0.009, 0.018, CERAMIC)
    /* 위쪽 세라믹 창과 가스 고리 */
    c(x, 1.558, z, 0.44, 0.045, CERAMIC)
    c(x, 1.586, z, 0.36, 0.014, 0xe6e0d2)
    c(x, 1.51, z, 0.05, 0.05, SILVER)
    for (let i = 0; i < 10; i++) {
      const a = PI * 0.6 + (i / 9) * PI * 0.8
      rod([x + 0.45 * Math.sin(a), 1.46, z + 0.45 * Math.cos(a)], [x + 0.36 * Math.sin(a), 1.44, z + 0.36 * Math.cos(a)], 0.011, SILVER)
    }
    /* 코일 받침과 정합기 */
    for (let i = 0; i < 4; i++) {
      const a = i * 1.571 + 0.785
      b(x + 0.33 * Math.sin(a), 1.75, z + 0.33 * Math.cos(a), 0.03, 0.34, 0.05, 0xd9cfae, [0, a, 0])
    }
    rod([x + 0.2, 1.9, z + 0.05], [x + 0.2, 2.03, z + 0.05], 0.017, COPPER)
    rod([x - 0.2, 1.9, z + 0.05], [x - 0.2, 2.03, z + 0.05], 0.017, COPPER)
    b(x, 2.01, z, 0.6, 0.02, 0.56, ALLOY)
    c(x + 0.17, 2.335, z - 0.05, 0.07, 0.05, IRON)
    c(x - 0.17, 2.335, z - 0.05, 0.07, 0.05, IRON)
    wire([[x + 0.17, 2.36, z - 0.05], [x + 0.2, 2.5, z - 0.2], [x + 0.1, 2.52, z - 0.5]], 0.024, WIRE)
    bellows(x - 0.2, 1.68, z - 0.42, 0.03, 0.2, 7, SILVER)
    pipe([[x, 1.6, z], [x, 1.63, z], [x, 1.63, z - 0.44], [x, 2.46, z - 0.52]], 0.013, SILVER, 0.04)
    void bolts
    as('유도 코일')
    for (const r of [0.13, 0.19, 0.25]) o(x, 1.632, z, r, 0xa55c2c)
  },
  /* 5 증착기 */
  (q) => {
    const { b, c, o, pipe, wire, rod, bellows, bolts, as } = q,
      x = 0.639,
      z = -1.764
    cluster(q, false)
    as('내부')
    chamber(q, x, z, 0.44, 1.04, 1.42)
    c(x, 1.05, z, 0.12, 0.05, ALLOY)
    bellows(x, 0.99, z, 0.085, 0.12, 6, SILVER)
    /* 가스가 고르게 퍼지는 두 겹 판과 절연 고리 */
    c(x, 1.444, z, 0.4, 0.03, CERAMIC)
    c(x, 1.462, z, 0.385, 0.012, ALLOY)
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6 + j * 6; i++) {
      const a = (i / (6 + j * 6)) * PI * 2
      c(x + (0.06 + j * 0.065) * Math.sin(a), 1.398, z + (0.06 + j * 0.065) * Math.cos(a), 0.0065, 0.006, RUBBER)
    }
    bolts(x, 1.54, z, 0.32, 14, 0.012)
    /* 위쪽 가스 주입구와 고주파 막대 */
    c(x, 1.62, z, 0.07, 0.1, SILVER)
    rod([x + 0.13, 1.56, z], [x + 0.13, 1.74, z], 0.02, COPPER)
    pipe([[x, 1.66, z - 0.02], [x, 1.7, z - 0.36], [x + 0.02, 1.7, z - 0.5], [x + 0.02, 2.46, z - 0.56]], 0.013, SILVER, 0.05)
    b(x, 1.72, z, 0.56, 0.02, 0.54, ALLOY)
    c(x + 0.16, 2.06, z - 0.05, 0.06, 0.04, IRON)
    wire([[x + 0.16, 2.08, z - 0.05], [x + 0.2, 2.24, z - 0.2], [x + 0.08, 2.46, z - 0.52]], 0.022, WIRE)
    as('서셉터')
    c(x, 1.118, z, 0.286, 0.014, 0xd8d3c4)
    o(x, 1.166, z, 0.25, CERAMIC)
    as('히터')
    c(x, 1.03, z, 0.05, 0.12, ALLOY)
  },
  /* 6 연마기 */
  (q) => {
    const { b, c, o, bolts, pipe, wire, duct, driver, gauge, valve, room, chain, slide, rod, bellows, label, as } = q
    as('내부')
    room(-2.06, 2.06, -2.32, 0.94, 2.76, 1.4, 4)
    const at = [[-1.245, -0.141], [-0.082, -0.141], [-0.62, -1.352]]
    for (const [i, [x, z]] of at.entries()) {
      /* 물받이와 배수 */
      c(x, 0.985, z, 0.625, 0.02, ALLOY)
      o(x, 1.0, z, 0.6, SILVER)
      c(x, 1.02, z, 0.548, 0.05, ALLOY)
      /* 헤드: 누르는 고리, 짐벌, 공기 호스 */
      const h = x + 0.117
      as('캐리어 헤드')
      c(h, 1.185, z, 0.268, 0.034, CERAMIC)
      c(h, 1.212, z, 0.272, 0.02, SILVER)
      c(h, 1.35, z, 0.235, 0.03, SILVER)
      bolts(h, 1.366, z, 0.225, 12, 0.011)
      bellows(h, 1.62, z, 0.1, 0.16, 7, IRON)
      as('내부')
      for (let j = 0; j < 4; j++) {
        const a = j * 1.571 + 0.5
        wire([[h + 0.17 * Math.sin(a), 1.57, z + 0.17 * Math.cos(a)], [h + 0.21 * Math.sin(a), 1.66, z + 0.21 * Math.cos(a)], [h + 0.09 * Math.sin(a), 1.71, z + 0.09 * Math.cos(a)]], 0.011, j % 2 ? BLUE : WIRE, 4)
      }
      as('내부')
      b(h, 1.955, z + 0.21, 0.3, 0.1, 0.012, DARK)
      b(h - 0.1, 1.975, z + 0.218, 0.012, 0.012, 0.004, LED)
      c(h, 2.2, z, 0.12, 0.09, IRON)
      /* 컨디셔너: 다이아몬드 판을 든 팔 */
      const ax = x - 0.36
      c(ax, 1.02, z + 0.366, 0.12, 0.05, ALLOY)
      c(ax, 1.125, z + 0.035, 0.112, 0.022, SILVER)
      c(ax, 1.15, z + 0.035, 0.09, 0.03, DARK)
      wire([[ax, 1.44, z + 0.36], [ax - 0.1, 1.54, z + 0.4], [ax - 0.2, 1.3, z + 0.42], [ax - 0.2, 1.0, z + 0.4]], 0.014, WIRE)
      if (i < 2) valve(x + 0.414, 1.13, z - 0.38, BLUE)
      gauge(x + 0.414, 1.36, z - 0.35, 0.034)
      as('연마 정반 ' + (i + 1))
      c(x, 1.124, z, 0.49, 0.014, 0xb9ab78, undefined, 60)
      as('내부')
    }
    /* 헤드를 옮기는 큰 틀 */
    for (const z of [-1.62, -0.744, 0.13]) b(-0.548, 2.19, z, 1.94, 0.07, 0.12, PAINT)
    chain(-1.1, 2.24, -0.4, 0.7, 0.06, 'x', 0.1)
    /* 구역을 나누는 낮은 칸막이 */
    b(0.6, 1.2, -1.2, 0.025, 0.46, 2.05, PALE)
    b(0.6, 1.44, -1.2, 0.04, 0.03, 2.08, SILVER)
    /* 세정부: 솔 두 쌍과 분사관 */
    for (let j = 0; j < 2; j++) {
      const z = -1.809 + j * 0.741
      b(1.243, 1.0, z, 1.2, 0.04, 0.72, ALLOY)
      for (const s of [-1, 1]) {
        b(1.243 + s * 0.53, 1.34, z, 0.07, 0.34, 0.5, PAINT)
        c(1.243 + s * 0.6, 1.36, z + 0.1, 0.06, 0.1, DARK, X)
        c(1.243 + s * 0.6, 1.36, z - 0.12, 0.06, 0.1, DARK, X)
      }
      pipe([[0.76, 1.6, z], [1.72, 1.6, z]], 0.014, SILVER)
      for (let i = 0; i < 7; i++) c(0.86 + i * 0.13, 1.574, z, 0.009, 0.04, BLUE)
      wire([[1.72, 1.6, z], [1.86, 1.6, z - 0.1], [1.92, 1.9, z - 0.1], [1.9, 2.5, -2.2]], 0.014, BLUE)
    }
    /* 건조기: 튀는 물을 막는 컵과 집게 */
    const dx = 1.247,
      dz = -0.034
    for (const [y, r, h, col] of [[1.33, 0.47, 0.04, SILVER], [1.37, 0.45, 0.05, INOX], [1.41, 0.425, 0.04, 0xd6d9d8]] as const) c(dx, y, dz, r, h, col)
    c(dx, 1.432, dz, 0.39, 0.006, 0x4a5157)
    o(dx, 1.432, dz, 0.415, INOX)
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047
      c(dx + 0.218 * Math.sin(a), 1.47, dz + 0.218 * Math.cos(a), 0.012, 0.06, CERAMIC)
    }
    c(1.72, 1.3, 0.3, 0.035, 0.66, STEEL)
    b(1.56, 1.64, 0.2, 0.36, 0.03, 0.05, INOX, [0, 0.55, 0])
    c(1.42, 1.6, 0.115, 0.014, 0.08, CERAMIC)
    duct(-0.2, 2.6, -2.26, 3.3)
    for (let i = 0; i < 5; i++) driver(-1.7 + i * 0.32, 2.28, -2.23, 0.25, 0.34, i % 2 ? 0x37424c : DARK)
    for (let i = 0; i < 6; i++) {
      pipe([[0.2 + i * 0.11, 2.56, -2.24], [0.2 + i * 0.11, 1.0, -2.24]], 0.014, i % 3 === 1 ? BLUE : SILVER, 0.05)
      valve(0.2 + i * 0.11, 1.95 - (i % 2) * 0.17, -2.22, i % 2 ? PAINT : BLUE)
    }
    gauge(1.0, 2.2, -2.27)
    gauge(1.14, 2.2, -2.27)
    label(1.45, 2.22, -2.303, 0.17, 0.085, 25)
    void slide
    void rod
  },
  /* 7 검사기 */
  (q) => {
    const { b, c, o, bolts, wire, duct, driver, gauge, room, chain, slide, rod, bellows, label, as } = q,
      x = 0.036,
      z = -0.117
    as('내부')
    room(-2.16, 1.86, -1.8, 0.1, 2.76, 0.95, 4)
    /* 스테이지: 레일, 볼 나사, 모터, 케이블 체인 */
    for (const s of [-1, 1]) slide([x + s * 0.65, 1.226, z - 0.66], [x + s * 0.65, 1.226, z + 0.66])
    rod([x, 1.072, z - 0.74], [x, 1.072, z + 0.86], 0.02, INOX)
    b(x, 1.075, z + 0.86, 0.13, 0.12, 0.14, DARK)
    b(x, 1.075, z + 0.935, 0.09, 0.08, 0.012, PAINT)
    rod([x - 0.72, 1.262, z + 0.36], [x + 0.6, 1.262, z + 0.36], 0.017, INOX)
    b(x + 0.7, 1.262, z + 0.36, 0.14, 0.11, 0.11, DARK)
    chain(x - 0.96, 1.07, z + 0.72, 0.72, 0.05, 'x', 0.07)
    chain(x - 0.92, 1.05, z - 0.5, 0.8, 0.055, 'z', 0.08)
    for (const [px, pz] of [[-1.1, 0.62], [1.42, 0.62], [-1.1, -1.6], [1.42, -1.6]]) {
      c(px, 1.05, pz, 0.075, 0.05, ALLOY)
      c(px, 1.085, pz, 0.05, 0.03, IRON)
    }
    /* 검사 회로판: 보강 고리, 단자, 부품 */
    as('프로브 카드')
    c(x, 1.553, z, 0.45, 0.026, PCB)
    c(x, 1.584, z, 0.3, 0.024, SILVER)
    c(x, 1.532, z, 0.115, 0.026, CERAMIC)
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * PI * 2
      b(x + 0.39 * Math.sin(a), 1.5635, z + 0.39 * Math.cos(a), 0.022, 0.004, 0.05, GOLD, [0, a, 0])
      if (i % 2) b(x + 0.335 * Math.sin(a), 1.541, z + 0.335 * Math.cos(a), 0.024, 0.012, 0.016, i % 4 === 1 ? DARK : 0xc9b27a, [0, a, 0])
    }
    /* 바늘: 가운데로 모이는 가는 선 */
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * PI * 2
      rod([x + 0.2 * Math.sin(a), 1.536, z + 0.2 * Math.cos(a)], [x + 0.052 * Math.sin(a), 1.507, z + 0.052 * Math.cos(a)], 0.0026, GOLD)
      rod([x + 0.052 * Math.sin(a), 1.508, z + 0.052 * Math.cos(a)], [x + 0.048 * Math.sin(a), 1.492, z + 0.048 * Math.cos(a)], 0.0024, GOLD)
    }
    /* 테스트 헤드 */
    as('테스트 헤드')
    c(x, 1.62, z, 0.4, 0.04, GOLD)
    c(x, 1.655, z, 0.44, 0.04, STEEL)
    bolts(x, 1.678, z, 0.42, 20, 0.012)
    c(x, 1.7, z, 0.36, 0.06, IRON)
    b(x, 2.0, z, 1.24, 0.5, 1.14, PAINT)
    b(x, 1.76, z, 1.16, 0.05, 1.06, ALLOY)
    b(x, 2.262, z, 1.16, 0.03, 1.06, PALE)
    b(x - 0.2, 2.02, z + 0.573, 0.62, 0.3, 0.012, DARK)
    b(x + 0.384, 2.02, z + 0.576, 0.34, 0.34, 0.02, IRON)
    b(x + 0.384, 2.02, z + 0.587, 0.31, 0.31, 0.004, 0x10161b)
    for (let i = 0; i < 11; i++) b(x - 0.462 + i * 0.0525, 2.02, z + 0.581, 0.016, 0.25, 0.008, 0x59636b)
    b(x - 0.38, 1.815, z + 0.574, 0.2, 0.045, 0.008, DARK)
    for (let i = 0; i < 4; i++) b(x - 0.44 + i * 0.03, 1.815, z + 0.58, 0.014, 0.014, 0.004, i < 2 ? LED : 0x6c7780)
    for (const s of [-1, 1]) {
      rod([x + s * 0.72, 1.94, z - 0.3], [x + s * 0.72, 1.94, z + 0.42], 0.022, STEEL)
      for (const d of [-0.28, 0.4]) rod([x + s * 0.62, 1.94, z + d], [x + s * 0.72, 1.94, z + d], 0.018, STEEL)
      b(x + s * 0.622, 2.06, z + 0.1, 0.01, 0.28, 0.6, PALE)
    }
    label(x - 0.02, 1.812, z + 0.577, 0.13, 0.065, 25)
    /* 헤드를 드는 기둥 */
    as('헤드 매니퓰레이터')
    c(1.227, 1.06, z, 0.24, 0.08, ALLOY)
    bolts(1.227, 1.11, z, 0.2, 10, 0.016)
    b(0.9, 2.0, z, 0.36, 0.2, 0.32, PALE)
    c(1.227, 2.0, z, 0.21, 0.3, PALE)
    for (const d of [-0.1, 0.1]) c(1.227, 2.0 + d, z, 0.218, 0.02, IRON)
    slide([1.227, 1.2, z + 0.15], [1.227, 1.2, z + 0.16], RAIL, 0)
    /* 테스터로 가는 굵은 선 */
    as('테스터 케이블')
    for (let j = 0; j < 7; j++) {
      const cz = -0.62 + j * 0.1
      wire([[-1.5 - (j % 2) * 0.05, 2.14, cz - 0.05], [-1.42, 2.5 + (j % 2) * 0.05, cz], [-1.05, 2.66 + (j % 2) * 0.05, cz], [-0.68, 2.56 + (j % 2) * 0.04, cz], [-0.46, 2.27, cz]], 0.036, j % 3 === 1 ? 0x30485e : WIRE, 7)
    }
    b(-1.05, 2.67, -0.32, 0.05, 0.13, 0.8, SILVER)
    b(-0.46, 2.28, -0.32, 0.18, 0.06, 0.8, IRON)
    /* 벽 */
    as('내부')
    duct(0.2, 2.6, -1.7, 2.5)
    for (let i = 0; i < 4; i++) driver(-0.5 + i * 0.36, 2.28, -1.67, 0.27, 0.34, i % 2 ? 0x37424c : DARK)
    for (let i = 0; i < 4; i++) wire([[-0.5 + i * 0.36, 2.1, -1.6], [-0.4 + i * 0.36, 1.98, -1.56], [-0.32 + i * 0.36, 2.2, -1.62], [-0.32 + i * 0.36, 2.56, -1.68]], 0.012, i % 2 ? BLUE : WIRE, 4)
    gauge(1.2, 2.3, -1.71)
    gauge(1.36, 2.3, -1.71)
    label(1.28, 2.14, -1.743, 0.17, 0.085, 25)
    /* 정렬 카메라 */
    b(x - 0.62, 1.62, z + 0.42, 0.12, 0.2, 0.14, DARK)
    c(x - 0.62, 1.49, z + 0.42, 0.035, 0.08, STEEL)
    b(x - 0.78, 1.36, z + 0.42, 0.06, 0.7, 0.08, PAINT)
    b(x - 0.7, 1.68, z + 0.42, 0.14, 0.05, 0.08, PAINT)
    as('웨이퍼 척')
    c(x, 1.44, z, 0.315, 0.05, GOLD)
    c(x, 1.468, z, 0.305, 0.008, 0xdcb870)
    c(x, 1.36, z, 0.34, 0.05, IRON)
    for (const r of [0.1, 0.2, 0.28]) o(x, 1.4685, z, r, 0xb08a42)
    void bellows
  },
  /* 8 본더 */
  (q) => {
    const { b, c, o, bolts, wire, duct, driver, gauge, room, chain, slide, rod, label, as } = q
    as('내부')
    room(-1.86, 1.86, -1.36, 1.0, 2.76, 0.75, 4)
    /* 웨이퍼 틀: 푸른 테이프를 금속 고리가 팽팽하게 */
    const x = -0.863,
      z = 0.239
    c(x, 1.105, z, 0.6, 0.03, ALLOY)
    bolts(x, 1.124, z, 0.575, 16, 0.013)
    o(x, 1.2, z, 0.505, SILVER)
    for (let i = 0; i < 4; i++) {
      const a = i * 1.571 + 0.785
      b(x + 0.545 * Math.sin(a), 1.19, z + 0.545 * Math.cos(a), 0.09, 0.05, 0.07, DARK, [0, a, 0])
      c(x + 0.545 * Math.sin(a), 1.22, z + 0.545 * Math.cos(a), 0.014, 0.012, SILVER)
    }
    /* 기판 길 */
    for (const s of [-1, 1]) {
      b(1.0, 1.292, 0.224 + s * 0.147, 1.94, 0.012, 0.02, SILVER)
      for (let i = 0; i < 12; i++) c(0.1 + i * 0.165, 1.2, 0.224 + s * 0.228, 0.022, 0.014, IRON, Z)
      b(1.0, 1.2, 0.224 + s * 0.24, 1.86, 0.026, 0.006, RUBBER)
    }
    b(1.07, 1.24, 0.224, 0.5, 0.05, 0.24, 0x8a5a3a)
    for (let j = 0; j < 6; j++) {
      const px = 0.214 + j * 0.286
      o(px, 1.291, 0.224, 0.001, GOLD)
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b(px - 0.108 + i * 0.027, 1.2895, 0.224 + s * 0.118, 0.012, 0.004, 0.016, GOLD)
    }
    /* 대들보: 선형 모터와 레일 */
    slide([-1.42, 2.05, -0.3], [1.42, 2.05, -0.3], RAIL, 0)
    slide([-1.42, 2.05, -0.43], [1.42, 2.05, -0.43], RAIL, 0)
    for (let i = 0; i < 34; i++) b(-1.42 + i * 0.086, 1.91, -0.192, 0.074, 0.07, 0.008, i % 2 ? 0x59636b : 0x6d7880)
    chain(-1.3, 2.1, -0.56, 1.5, 0.07, 'x', 0.1)
    for (const s of [-1, 1]) {
      b(s * 1.539, 1.16, -0.363, 0.34, 0.12, 0.42, ALLOY)
      bolts(s * 1.539, 1.225, -0.363, 0.17, 6, 0.016)
    }
    /* 카메라의 고리 조명 */
    c(0.717, 1.455, 0.208, 0.13, 0.035, DARK)
    o(0.717, 1.438, 0.208, 0.108, 0xffffff)
    b(0.717, 1.98, 0.275, 0.2, 0.1, 0.012, PAINT)
    wire([[0.717, 2.08, 0.0], [0.7, 2.24, -0.1], [0.5, 2.26, -0.4], [0.3, 2.18, -0.54]], 0.017, WIRE)
    /* 접착제 바르는 바늘 */
    b(0.2, 1.86, 0.06, 0.14, 0.3, 0.16, PAINT)
    c(0.2, 1.62, 0.14, 0.035, 0.24, 0xe9e2cf)
    c(0.2, 1.47, 0.14, 0.007, 0.1, SILVER)
    c(0.2, 1.755, 0.14, 0.04, 0.03, ORANGE)
    wire([[0.2, 1.77, 0.14], [0.24, 1.98, 0.2], [0.24, 2.2, -0.1], [0.1, 2.18, -0.5]], 0.012, BLUE)
    b(0.2, 1.92, -0.12, 0.2, 0.24, 0.14, ALLOY)
    /* 벽 */
    duct(0, 2.6, -1.3, 3.2)
    for (let i = 0; i < 5; i++) driver(-1.4 + i * 0.34, 2.28, -1.27, 0.26, 0.34, i % 2 ? 0x37424c : DARK)
    for (let i = 0; i < 5; i++) wire([[-1.4 + i * 0.34, 2.1, -1.2], [-1.3 + i * 0.34, 1.98, -1.16], [-1.22 + i * 0.34, 2.2, -1.22], [-1.22 + i * 0.34, 2.56, -1.28]], 0.012, i % 2 ? BLUE : WIRE, 4)
    gauge(0.6, 2.3, -1.31)
    gauge(0.76, 2.3, -1.31)
    for (let i = 0; i < 4; i++) rod([1.0 + i * 0.11, 1.1, -1.29], [1.0 + i * 0.11, 2.56, -1.29], 0.013, i === 1 ? BLUE : SILVER)
    for (let i = 0; i < 4; i++) q.valve(1.0 + i * 0.11, 1.95 - (i % 2) * 0.16, -1.27, i % 2 ? ORANGE : PAINT)
    label(0.68, 2.13, -1.343, 0.17, 0.085, 25)
    /* 칩을 집는 머리 */
    as('픽업 헤드')
    const h = -0.624
    b(h, 1.84, 0.02, 0.3, 0.42, 0.3, PAINT)
    b(h, 1.84, 0.176, 0.22, 0.3, 0.012, DARK)
    b(h, 1.9, 0.184, 0.15, 0.1, 0.006, PALE)
    b(h - 0.07, 1.76, 0.184, 0.013, 0.013, 0.004, LED)
    b(h, 1.98, -0.16, 0.36, 0.26, 0.1, ALLOY)
    c(h, 1.6, 0.183, 0.05, 0.12, DARK)
    c(h, 1.51, 0.183, 0.062, 0.06, STEEL)
    c(h, 1.44, 0.183, 0.035, 0.09, SILVER)
    c(h, 1.36, 0.183, 0.022, 0.08, INOX)
    c(h, 1.305, 0.183, 0.03, 0.03, 0xc98a3e)
    c(h, 1.283, 0.183, 0.022, 0.016, RUBBER)
    wire([[h + 0.05, 1.5, 0.2], [h + 0.16, 1.56, 0.24], [h + 0.19, 1.8, 0.2], [h + 0.16, 2.04, 0.08]], 0.011, BLUE)
    void 0
  },
]

/** 새 모형으로 바꿔서 더는 그리지 않는 기본 조각 */
const gone: ((s: Shape, y: number, x: number, z: number) => boolean)[] = [
  (s, y, _x, z) => s.key === '저항 히터' || s.key === '배기 배관' || (s.key === '인상 프레임' && y > 2.4 && y < 2.6 && z > 0.3 && s.color === 0xb6bbbe) || (s.key === '석영 도가니') || (s.key === '단결정 잉곳' && y > 2.4),
  (s, y, x) => s.key === '가스 매니폴드' || s.key === '히터' || s.key === '열전대' || s.key === '석영관' || (s.key === '보트 승강축' && Math.abs(x + 0.55) > 0.2 && y > 1),
  (s, y, x, z) => s.key === '투영 렌즈' || (s.key === '조명 광학계' && s.color === 0xd5d9d9 && z > 0) || (s.key === '코팅·현상 트랙' && y > 0.95 && !(Math.abs(x + 1.429) < 0.01 && s.color === 0x39485c)) || (s.key === '듀얼 웨이퍼 스테이지' && s.color === 0x39485c && z > 9),
  (s, y, x, z) => (s.key === '히터' || s.key === '정전척 ESC' || s.key === '포커스 링' || s.key === '유전체 창') && Math.abs(x) < 0.1 && z < -1.5,
  () => false,
  (s, y) => (s.key.startsWith('연마 정반') && y > 1.12) || (s.key === '스핀 건조기' && y > 1.3) || (s.key === '패드 컨디셔너' && s.color === 0x89959a),
  (s, y) => s.key === '프로브 카드' || s.key === '테스트 헤드' || (s.key === '테스터 케이블' && s.color === 0x353a3f && s.geo.type === 'CylinderGeometry' && y > 2) || (s.key === '웨이퍼 척' && y > 1.3) || (s.key === '헤드 매니퓰레이터' && s.color === 0x353a3f),
  (s) => s.key === '픽업 헤드',
]
/* 반짝이던 크롬 기둥은 칠한 철골로 */
const paint: Record<string, [number, number]> = { '인상 프레임': [0x89959a, 0xd3d7d9], '본딩 갠트리': [0x89959a, 0xd3d7d9], '헤드 이송축': [0xb6bbbe, 0xd3d7d9] }

export function furnish(k: number, base: Shape[]): Shape[] {
  const q = kit()
  build[k](q)
  const kept = base.filter((s) => {
    const m = s.mat.elements
    return !gone[k](s, m[13], m[12], m[14])
  })
  for (const s of kept) {
    if (k === 7 && s.key === '이젝터') s.mat.scale(new T.Vector3(0.22, 1, 0.22))
    const p = paint[s.key]
    if (p && s.color === p[0]) s.color = p[1]
  }
  return kept.concat(q.list)
}

/** 부피가 있는 빛: 플라즈마, 석영관, 노광 빛, 뜨거운 히터의 온기 */
export function lights(k: number, f: Frame, busy: boolean, t: number): Glow[] {
  const out: Glow[] = []
  if (k === 0) out.push({ kind: 0, at: [-0.51, 1.3, -0.447], r: 0.5, h: 0.2, color: 0xff7a24, power: 0.16, lamp: t > 0.4 ? 0.34 : 0.05 })
  if (k === 1) {
    if (f.heat > 0.05) out.push({ kind: 0, at: [-0.55, 2.42, -0.456], r: 0.42, h: 0.68, color: 0xff6a1c, power: 0.1 * f.heat, lamp: 0.5 * f.heat })
    if (busy && f.gas > 0.01) out.push({ kind: 2, at: [-0.55, 2.42, -0.456], r: 0.3, h: 0.62, color: 0x59b7ff, power: 0.12 * f.gas })
    out.push({ kind: 1, at: [-0.55, 2.42, -0.456], r: 0.325, h: 0.64, color: 0xdfeaf0, power: 1 })
  }
  if (k === 2 && busy && f.pulse) out.push({ kind: 3, at: [0.295, 1.378, -0.637], r: 0.1, h: 0.032, color: 0x8a5cff, power: 0.9, lamp: 0.22 })
  if ((k === 3 || k === 4) && busy) {
    const x = k === 3 ? 0 : 0.639,
      z = k === 3 ? -1.782 : -1.764,
      low = k === 3 ? 1.2 : 1.2 + 0.103 * f.heat,
      top = k === 3 ? 1.52 : 1.392,
      h = (top - low) / 2
    if (f.gas > 0.01) out.push({ kind: 2, at: [x, low + h, z], r: 0.25, h, color: 0x4fb4e8, power: 0.2 * f.gas })
    if (f.rf > 0.01) out.push({ kind: 0, at: [x, low + h, z], r: 0.33, h, color: k === 3 ? 0xa24dff : 0x7b6bff, power: (k === 3 ? 0.4 : 0.8) * f.rf, lamp: 0.55 * f.rf })
  }
  return out
}
