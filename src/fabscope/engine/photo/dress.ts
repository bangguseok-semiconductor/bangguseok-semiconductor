/* 장비의 꾸밈: 받침 캐비닛 · 문 · 나사 · 배관 · 밸브 · 케이블 · 라벨. 공정 설명과는 관계없는 겉모습이에요 */
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Shape } from '../mesh.ts'
import type { Print } from './prints.ts'
const box = new T.BoxGeometry(),
  round = new T.CylinderGeometry(1, 1, 1, 40)
const paint = 0xe9e9e4,
  inox = 0xb6bbbe,
  polished = 0x89959a,
  dark = 0x353a3f,
  rubber = 0x161d22
const yellow = 0xf2c200,
  red = 0xc8102e,
  blue = 0x2f6fb0,
  black = 0x0f1214,
  white = 0xdad9d2,
  chrome = 0xc0c4c6,
  satin = 0x9fa4a6
type P = [number, number, number]
const Y = new T.Vector3(0, 1, 0)
/* 부품을 찍어 내는 손 */
function bench() {
  const out: Shape[] = [],
    labels: Print[] = []
  const put = (geo: T.BufferGeometry, at: P, size: P, color: number, shine = false, turn = new T.Quaternion()) =>
    void out.push({ key: '', geo, color, shine, mat: new T.Matrix4().compose(new T.Vector3(...at), turn, new T.Vector3(...size)) })
  const face = (d: P) => new T.Quaternion().setFromUnitVectors(Y, new T.Vector3(...d).normalize())
  const b = (x: number, y: number, z: number, w: number, h: number, d: number, c: number, shine = false, yaw = 0) => put(box, [x, y, z], [w, h, d], c, shine, yaw ? new T.Quaternion().setFromAxisAngle(Y, yaw) : undefined)
  const cy = (x: number, y: number, z: number, r: number, h: number, c: number, shine = false) => put(round, [x, y, z], [r, h, r], c, shine)
  /** 옆으로 누운 기둥 */
  const rod = (at: P, dir: P, r: number, len: number, c: number, shine = false) => put(round, at, [r, len, r], c, shine, face(dir))
  const tube = (pts: P[], r: number, c: number, soft = 0.09) => {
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
    put(new T.TubeGeometry(path as unknown as T.Curve<T.Vector3>, v.length * 20, r, 10), [0, 0, 0], [1, 1, 1], c)
  }
  /** 늘어진 케이블 */
  const cable = (pts: P[], r: number, c: number) => put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'centripetal'), pts.length * 16, r, 10), [0, 0, 0], [1, 1, 1], c)
  /** 주름관 */
  const bellows = (x: number, y: number, z: number, r: number, h: number, n: number) => {
    cy(x, y, z, r * 0.84, h, satin)
    for (let i = 0; i < n; i++) cy(x, y - h / 2 + (h * (i + 0.5)) / n, z, r, (h / n) * 0.5, chrome)
  }
  /** 둘레 볼트 */
  const ring = (x: number, y: number, z: number, r: number, n: number, size: number, c = chrome, from = 0, to = Math.PI * 2) => {
    for (let i = 0; i < n; i++) {
      const a = from + ((to - from) * (i + 0.5)) / n
      cy(x + Math.cos(a) * r, y, z - Math.sin(a) * r, size, size * 1.1, c)
      cy(x + Math.cos(a) * r, y + size * 0.56, z - Math.sin(a) * r, size * 0.5, size * 0.1, black)
    }
  }
  /** 가스 밸브 한 줄: 너트 · 몸통 · 파란 뚜껑 */
  const valve = (x: number, y: number, z: number, s = 1) => {
    b(x, y, z, 0.046 * s, 0.05 * s, 0.046 * s, chrome)
    cy(x, y + 0.05 * s, z, 0.024 * s, 0.05 * s, satin)
    cy(x, y + 0.088 * s, z, 0.027 * s, 0.03 * s, blue)
  }
  const emo = (x: number, y: number, z: number, s = 1) => {
    b(x, y, z, 0.13 * s, 0.13 * s, 0.045 * s, yellow)
    rod([x, y, z + 0.032 * s], [0, 0, 1], 0.03 * s, 0.03 * s, black)
    rod([x, y, z + 0.056 * s], [0, 0, 1], 0.043 * s, 0.03 * s, red)
  }
  const label = (cell: Print['cell'], at: P, w: number, h: number, to: P = [0, 0, 1], up?: P) => void labels.push({ cell, at, w, h, to, up })
  /** 관과 케이블은 같은 색끼리 한 덩어리로 묶어서 가볍게 그려요 */
  const done = () => {
    const sets = new Map<string, Shape[]>(),
      rest = out.filter((p) => {
        if (p.geo === box || p.geo === round) return true
        const id = p.color + p.geo.type
        sets.set(id, [...(sets.get(id) ?? []), p])
        return false
      })
    for (const l of sets.values()) {
      const geo = mergeGeometries(l.map((p) => p.geo.clone().applyMatrix4(p.mat)))
      if (geo) rest.push({ ...l[0], geo, mat: new T.Matrix4() })
    }
    return { still: rest, labels }
  }
  return { done, out, labels, put, b, cy, rod, tube, cable, bellows, ring, valve, emo, label }
}
/* 받침 캐비닛: 문짝 · 경첩 · 손잡이 · 통풍구 · 높이 조절 발 */
function cabinet(k: ReturnType<typeof bench>, x: number, z: number, w: number, d: number, doors: number, vent: number, top = 1.086) {
  const { b, cy, rod } = k,
    f = z + d / 2
  b(x, 0.375, z, w - 0.012, 0.54, d - 0.012, paint)
  b(x, 0.085, z, w - 0.08, 0.05, d - 0.08, dark)
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    cy(x + s * (w / 2 - 0.09), 0.045, z + t * (d / 2 - 0.09), 0.014, 0.07, chrome)
    cy(x + s * (w / 2 - 0.09), 0.011, z + t * (d / 2 - 0.09), 0.042, 0.022, black)
  }
  for (let i = 0; i < doors; i++) {
    const dw = w / doors,
      cx = x - w / 2 + dw * (i + 0.5)
    b(cx, 0.375, f + 0.006, dw - 0.016, 0.5, 0.024, paint)
    b(cx + dw / 2 - 0.065, 0.4, f + 0.02, 0.034, 0.12, 0.012, dark)
    b(cx + dw / 2 - 0.065, 0.41, f + 0.03, 0.014, 0.07, 0.014, chrome)
    for (const t of [-1, 1]) {
      b(cx - dw / 2 + 0.016, 0.375 + t * 0.17, f + 0.022, 0.016, 0.06, 0.018, chrome)
      for (const s of [-1, 1]) rod([cx + s * (dw / 2 - 0.028), 0.375 + t * 0.225, f + 0.02], [0, 0, 1], 0.0085, 0.008, polished)
    }
    if (i === vent) for (let j = 0; j < 8; j++) b(cx - 0.02, 0.2 + j * 0.022, f + 0.019, dw * 0.5, 0.009, 0.006, dark)
  }
  const nx = Math.round(w / 0.2),
    nz = Math.round(d / 0.2)
  for (let i = 1; i < nx; i++) for (const s of [-1, 1]) cy(x - w / 2 + (w * i) / nx, top, z + s * (d / 2 - 0.019), 0.0085, 0.01, dark)
  for (let i = 1; i < nz; i++) for (const s of [-1, 1]) cy(x + s * (w / 2 - 0.019), top, z - d / 2 + (d * i) / nz, 0.0085, 0.01, dark)
}
export function dressCell(etch: boolean) {
  const k = bench(),
    { b, cy, rod, tube, cable, bellows, ring, valve, emo, label } = k
  cabinet(k, -2.54, 0, 0.85, 1.17, 1, -1)
  cabinet(k, -1.25, -0.35, 1.643, 2.4, 3, 2)
  cabinet(k, 0, 0, 0.835, 1.56, 1, 0)
  cabinet(k, 1.25, 0, 1.63, 1.87, 3, 0)
  cabinet(k, 2.54, 0, 0.9, 1.44, 1, 0)
  for (const [x, z, r] of [[0, 0, 0.302], [2.54, 0, 0.39], [-1.25, -1.13, 0.303]]) ring(x, 1.168, z, r, 20, 0.0105)
  for (const x of [-1.25, 1.25]) ring(x, 1.179, 0, 0.209, 12, 0.011)
  /* 로드 포트: 통을 받치는 판 · 위치 핀 · 번호 · 바코드 */
  b(-2.54, 1.107, 0, 0.72, 0.022, 0.72, satin)
  for (const [x, z] of [[-2.78, 0.26], [-2.3, 0.26], [-2.54, -0.28]]) cy(x, 1.128, z, 0.02, 0.03, chrome)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) b(-2.8 + i * 0.17, 1.43, s * 0.395, 0.018, 0.6, 0.02, 0xad6416)
    b(-2.55, 1.11, s * 0.37, 0.74, 0.03, 0.06, 0xf5b543)
  }
  label('code', [-2.62, 1.3, 0.388], 0.22, 0.11)
  label('num1', [-2.86, 0.955, 0.604], 0.085, 0.085)
  /* 진공 이송실: 덮개를 연 테두리와 고무 링 */
  for (const s of [-1, 1]) {
    b(1.25, 1.125, s * 0.885, 1.5, 0.07, 0.06, chrome)
    b(1.25, 1.163, s * 0.885, 1.5, 0.006, 0.014, black)
    for (let i = 0; i < 9; i++) cy(1.25 - 0.68 + i * 0.17, 1.165, s * 0.904, 0.011, 0.014, dark)
  }
  label('vac', [1.86, 1.0975, 0.7], 0.24, 0.12, [0, 1, 0], [0, 0, -1])
  label('pinch', [-1.78, 1.0975, 0.66], 0.26, 0.13, [0, 1, 0], [0, 0, -1])
  label('pinch', [0.66, 1.0975, 0.7], 0.24, 0.12, [0, 1, 0], [0, 0, -1])
  /* 앞면: 비상정지 · 이름판 · 주의 라벨 */
  emo(-0.62, 0.56, 0.875)
  emo(1.9, 0.56, 0.96)
  label(etch ? 'plate' : 'plate2', [1.52, 0.955, 0.9535], 0.33, 0.11)
  label('volt', [2.62, 0.52, 0.7395], 0.22, 0.11)
  label('grid', [-2.54, 0.33, 0.6045], 0.4, 0.26)
  /* 문을 움직이는 공기 실린더와 파란 호스 */
  for (const [x, z] of [[-0.43, -0.56], [0.43, -0.56], [2.06, -0.56]]) {
    b(x, 1.15, z, 0.1, 0.12, 0.1, satin)
    cy(x, 1.31, z, 0.036, 0.22, chrome)
    cy(x, 1.43, z, 0.042, 0.03, black)
    for (const o of [-1, 1]) cable([[x + 0.03 * o, 1.4, z - 0.03], [x + 0.05 * o, 1.46, z - 0.14], [x + 0.05 * o, 1.2, z - 0.24], [x + 0.03 * o, 1.09, z - 0.26]], 0.0095, blue)
  }
  /* 로드 록: 배기 주름관 · 압력계 · 질소 */
  bellows(0.14, 1.2, -0.66, 0.062, 0.2, 7)
  tube([[0.14, 1.3, -0.66], [0.14, 1.42, -0.66], [0.14, 1.42, -0.95], [0.14, 0.3, -0.95]], 0.046, chrome, 0.1)
  for (const y of [0.72, 1.12]) cy(0.14, y, -0.95, 0.066, 0.028, satin)
  cy(-0.17, 1.15, -0.68, 0.028, 0.1, chrome)
  cy(-0.17, 1.24, -0.68, 0.046, 0.09, white)
  cable([[-0.17, 1.28, -0.68], [-0.17, 1.36, -0.72], [-0.2, 1.3, -0.84], [-0.2, 0.9, -0.86]], 0.012, black)
  /* 챔버 뒤: 정합기 · 가스 상자 */
  b(2.54, 1.29, -0.98, 0.62, 0.38, 0.38, paint)
  b(2.54, 1.49, -0.98, 0.64, 0.02, 0.4, satin)
  label('grid', [2.54, 1.5015, -0.98], 0.4, 0.28, [0, 1, 0], [0, 0, -1])
  label('rf', [2.4, 1.36, -0.7885], 0.26, 0.13)
  for (const s of [-1, 1]) for (const t of [-1, 1]) rod([2.54 + s * 0.28, 1.29 + t * 0.155, -0.787], [0, 0, 1], 0.011, 0.012, chrome)
  rod([2.72, 1.3, -0.77], [0, 0, 1], 0.03, 0.05, chrome)
  cable([[2.72, 1.3, -0.75], [2.72, 1.3, -0.66], [2.8, 1.2, -0.6], [2.86, 1.12, -0.6]], 0.021, black)
  for (let i = 0; i < 4; i++) {
    const x = 1.72 + i * 0.085
    tube([[x, 0.5, -1.06], [x, 1.5 - i * 0.03, -1.06], [x, 1.5 - i * 0.03, -0.9 - i * 0.02], [2.24, 1.5 - i * 0.03 - 0.1, -0.9 - i * 0.02]], 0.0125, chrome, 0.05)
    valve(x, 1.2, -1.06, 1.1)
    b(x, 1.06, -1.05, 0.058, 0.13, 0.075, white)
    b(x, 1.145, -1.05, 0.05, 0.03, 0.06, blue)
  }
  label(etch ? 'gas' : 'gas2', [1.85, 0.94, -1.0], 0.36, 0.12)
  b(1.85, 0.94, -1.03, 0.44, 0.16, 0.05, satin)
  /* 공기 이송실 뒤: 케이블 받침과 묶음 */
  b(-1.0, 1.14, -1.49, 1.0, 0.03, 0.1, satin)
  for (let i = 0; i < 5; i++) cable([[-1.46, 1.17, -1.47 - i * 0.012], [-1.0, 1.168 + (i % 2) * 0.014, -1.47 - i * 0.012], [-0.5, 1.17, -1.46 - i * 0.012], [-0.4, 1.0, -1.3 - i * 0.02], [-0.4, 0.7, -1.2]], 0.011, [black, black, blue, 0xad6416, black][i])
  for (const x of [-1.3, -0.95, -0.62]) b(x, 1.176, -1.494, 0.018, 0.042, 0.084, black)
  /* 조작 화면 */
  tube([[-2.36, 1.08, -0.5], [-2.36, 1.98, -0.5]], 0.022, satin)
  cy(-2.36, 1.1, -0.5, 0.055, 0.03, dark)
  b(-2.36, 1.98, -0.455, 0.62, 0.4, 0.035, black)
  label(etch ? 'screen' : 'screen2', [-2.36, 1.98, -0.436], 0.585, 0.366)
  /* 경광등 */
  const lx = -1.97,
    lz = -1.44
  cy(lx, 1.32, lz, 0.017, 0.5, inox)
  cy(lx, 1.1, lz, 0.045, 0.02, dark)
  ;[0x2fd07a, 0xd98a1a, 0xb3261e].forEach((c, i) => {
    cy(lx, 1.6 + i * 0.09, lz, 0.042, 0.076, c, !i)
    cy(lx, 1.645 + i * 0.09, lz, 0.045, 0.012, black)
  })
  cy(lx, 1.85, lz, 0.044, 0.02, rubber)
  return k.done()
}
/** 확대한 챔버: 둥근 벽 · 관찰 창 · 볼트 · 코일 받침 · 가스관 · 고주파 케이블 · 냉각수. 좌표는 actuators.ts의 확대 장면과 같아요 */
export function dressChamber(etch: boolean) {
  const k = bench(),
    { b, cy, rod, tube, cable, ring, valve, label, put } = k
  const r = etch ? 0.52 : 0.445,
    lo = etch ? 1.046 : 1.193,
    hi = etch ? 1.567 : 1.634,
    base = etch ? 0.706 : 0.855,
    out = etch ? 0.566 : 0.472,
    lip = etch ? 0.988 : 1.135,
    rf = etch ? 2.16 : 2.04
  /* 뒤쪽 반원 벽과 위아래 테 */
  const arc = (inner: number, outer: number, h: number, y: number, c: number) => {
    const s = new T.Shape()
    s.absarc(0, 0, outer, -0.02, Math.PI + 0.02, false)
    s.absarc(0, 0, inner, Math.PI + 0.02, -0.02, true)
    s.closePath()
    const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 72 })
    g.rotateX(-Math.PI / 2)
    put(g, [0, y, 0], [1, 1, 1], c)
  }
  arc(r - 0.014, r + 0.03, hi - lo - 0.02, lo, satin)
  arc(r - 0.02, r + 0.075, 0.034, hi - 0.04, chrome)
  arc(r - 0.008, r + 0.055, 0.024, lo, chrome)
  ring(0, hi + 0.008, 0, r + 0.052, 13, 0.014, dark, 0.06, Math.PI - 0.06)
  /* 안쪽 벽의 관찰 창 */
  const a = 2.25,
    dir: P = [Math.cos(a), 0, -Math.sin(a)],
    mid = (lo + hi) / 2
  const on = (d: number): P => [dir[0] * d, mid, dir[2] * d]
  rod(on(r + 0.04), dir, 0.115, 0.1, chrome)
  rod(on(r - 0.02), dir, 0.108, 0.018, chrome)
  rod(on(r - 0.031), dir, 0.076, 0.012, 0x2b4a5c)
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4,
      side: P = [-dir[2], 0, dir[0]],
      c = on(r - 0.032)
    rod([c[0] + side[0] * Math.cos(t) * 0.092, c[1] + Math.sin(t) * 0.092, c[2] + side[2] * Math.cos(t) * 0.092], dir, 0.0085, 0.012, dark)
  }
  /* 아래 받침의 볼트와 이음매 */
  ring(0, lip, 0, out - 0.012, 30, 0.0125, dark)
  cy(0, base + 0.015, 0, out - 0.004, 0.03, chrome)
  cy(0, base + 0.1, 0, out - 0.0195, 0.006, black)
  /* 장비를 얹은 판과 캐비닛 */
  b(0, base - 0.03, -0.05, 1.72, 0.05, 1.5, chrome)
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) cy(-0.76 + i * 0.19, base - 0.003, -0.05 + s * 0.7, 0.012, 0.012, dark)
  for (let i = 1; i < 7; i++) for (const s of [-1, 1]) cy(s * 0.81, base - 0.003, -0.75 + i * 0.2, 0.012, 0.012, dark)
  b(0, base - 0.33, -0.05, 1.66, 0.55, 1.44, paint)
  for (const x of [-0.415, 0.415]) {
    b(x, base - 0.33, 0.676, 0.8, 0.5, 0.024, paint)
    b(x - Math.sign(x) * 0.33, base - 0.28, 0.692, 0.03, 0.12, 0.014, dark)
  }
  for (let j = 0; j < 7; j++) b(0.5, base - 0.44 + j * 0.022, 0.69, 0.38, 0.009, 0.006, dark)
  label(etch ? 'plate' : 'plate2', [0.52, base - 0.14, 0.6895], 0.3, 0.1)
  label('pinch', [-0.56, base - 0.18, 0.6895], 0.26, 0.13)
  /* 고주파 정합기: 나사 · 손잡이 · 통풍 · 케이블 */
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) rod([s * 0.243, rf + t * 0.135, 0.263], [0, 0, 1], 0.0095, 0.01, dark)
    rod([s * 0.266, rf - 0.02, 0.1], [s, 0, 0], 0.008, 0.07, chrome)
    rod([s * 0.266, rf - 0.02, -0.08], [s, 0, 0], 0.008, 0.07, chrome)
    rod([s * 0.3, rf - 0.02, 0.01], [0, 0, 1], 0.009, 0.2, chrome)
  }
  label('grid', [0, rf + 0.1575, -0.02], 0.3, 0.3, [0, 1, 0], [0, 0, -1])
  label('rf', [0.265, rf + 0.085, -0.15], 0.17, 0.085, [1, 0, 0])
  label('volt', [-0.265, rf + 0.085, 0.13], 0.17, 0.085, [-1, 0, 0])
  rod([-0.16, rf + 0.05, -0.29], [0, 0, 1], 0.035, 0.07, chrome)
  cable([[-0.16, rf + 0.05, -0.32], [-0.2, rf + 0.06, -0.46], [-0.52, rf - 0.1, -0.62], [-0.68, rf - 0.5, -0.64], [-0.7, base + 0.3, -0.64], [-0.7, base - 0.02, -0.64]], 0.026, black)
  rod([-0.7, base + 0.02, -0.64], [0, 1, 0], 0.044, 0.06, chrome)
  /* 코일 받침과 정합기로 올라가는 구리 띠 */
  if (etch) {
    for (let i = 0; i < 4; i++) {
      const t = Math.PI / 4 + (i * Math.PI) / 2
      b(Math.cos(t) * 0.327, 1.78, Math.sin(t) * 0.327, 0.03, 0.33, 0.022, white, false, -t)
    }
    for (const [x, y] of [[-0.2, 1.66], [0.18, 1.92]]) tube([[x * 1.1, y, -0.235], [x * 0.9, y + 0.02, -0.2], [x * 0.8, 2.02, -0.14]], 0.011, 0xe18b49, 0.03)
    ring(0, 1.598, 0, 0.335, 16, 0.009, chrome)
  } else ring(0, 1.692, 0, 0.325, 20, 0.0105, dark)
  /* 가스: 뒤쪽 배관판 → 밸브 → 챔버 위 */
  b(0.72, base + 0.65, -0.66, 0.24, 1.3, 0.03, satin)
  for (let i = 0; i < 3; i++) {
    const x = 0.64 + i * 0.08,
      z = -0.6
    tube([[x, base, z], [x, hi + 0.14 + i * 0.05, z], [x - 0.22 - i * 0.05, hi + 0.14 + i * 0.05, z + 0.02], [0.2 + i * 0.07, hi + 0.14 + i * 0.05, -r + 0.02], [0.2 + i * 0.07, hi, -r + 0.02]], 0.0105, chrome, 0.05)
    valve(x, base + 0.56, z, 1)
    b(x, base + 0.4, z, 0.055, 0.13, 0.07, white)
    b(x, base + 0.485, z, 0.046, 0.03, 0.055, blue)
    cy(x, base + 0.24, z, 0.018, 0.03, chrome)
    cable([[x, base + 0.66, z], [x + 0.02, base + 0.76, z - 0.02], [x + 0.1, base + 0.7, z - 0.03], [x + 0.14, base + 0.3, z], [0.84, base, z]], 0.006, blue)
  }
  label(etch ? 'gas' : 'gas2', [0.72, base + 1.225, -0.644], 0.222, 0.074)
  /* 냉각수: 파란 관으로 들어와 빨간 관으로 나가요 */
  ;[blue, red].forEach((c, i) => {
    const x = 0.2 + i * 0.1,
      z = Math.sqrt((out - 0.02) ** 2 - x * x)
    const n: P = [x / out, 0, z / out]
    rod([x + n[0] * 0.03, base + 0.16, z + n[2] * 0.03], n, 0.022, 0.07, chrome)
    cable([[x + n[0] * 0.06, base + 0.16, z + n[2] * 0.06], [x + n[0] * 0.13, base + 0.155, z + n[2] * 0.12], [x + n[0] * 0.17, base + 0.08, z + n[2] * 0.13], [x + n[0] * 0.17, base - 0.03, z + n[2] * 0.125]], 0.016, c)
  })
  label('hot', [-0.14, base + 0.13, Math.sqrt((out - 0.02) ** 2 - 0.02) + 0.004], 0.16, 0.08, [-0.25, 0, 1])
  return k.done()
}
