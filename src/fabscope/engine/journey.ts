/* 웨이퍼 한 장의 여정: 통(FOUP)에서 나와 → 로봇 팔로 장비 안에 들어가고 → 공정을 거쳐 → 다시 통에 담겨요.
   장비 하나의 좌표(앞쪽이 +z)에서 계산해서, 1인칭 라인과 설비 상세가 같은 장면을 써요.
   움직임과 시간은 이해를 돕기 위한 모의 값이에요. */
import * as T from 'three'
import { make, type Model, type Shape, type V, type View } from './mesh.ts'
import { actuate } from './actuators.ts'
import { phase, total } from './process.ts'
import { order } from './line.ts'
import { furnish, lights } from './interior.ts'

export type Flow = {
  k: number
  /** wait 통만 와 있음 · in 꺼내 넣기 · run 공정(t 0~5) · slice 잉곳 자르기 · out 통에 담기 */
  stage: 'wait' | 'in' | 'run' | 'slice' | 'out'
  p: number
  t?: number
  /** 설비 상세에서만: 통이 위에서 내려오고(1→0) 다시 올라가요(0→1) */
  above?: number
}
const box = new T.BoxGeometry(),
  tube = new T.CylinderGeometry(1, 1, 1, 24),
  ring = new T.TorusGeometry(1, 0.046, 6, 40),
  still = new T.Quaternion()
const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n))
const mix = (a: number, b: number, u: number) => a + (b - a) * u
const ease = (p: number, a: number, b: number) => {
  const u = clamp((p - a) / (b - a))
  return u * u * u * (u * (u * 6 - 15) + 10)
}
const POD: V = [0, 0.96, 2.36],
  SLOT = 1.245,
  R = 0.215
const INOX = 0xb6bbbe,
  IRON = 0x353a3f,
  JOINT = 0x626c73,
  WHITE = 0xf9f6e5
/** 공정을 마칠 때마다 달라지는 웨이퍼 겉모습. 0번이 갓 만든 웨이퍼예요 */
export const looks = [0xd3dbe0, 0x6e93d6, 0xd98a9c, 0x4f86a8, 0xa594ea, 0xe0944a, 0x3dbd98, 0x3dbd98]

type Leg = { key: string; from: [number, number]; to: [number, number]; a: V; b: V; turn: 1 | -1; link: number }
type Pose = { base: [number, number]; th: number; r: number; y: number }
const FORK = 0.5
/** 집어서 옮겨 놓기 한 번: 뻗기 → 들기 → 접기 → 돌기 → 뻗기 → 놓기 → 접기 */
function carry(leg: Leg, p: number): { pose: Pose; at: V } {
  const { a, b, from, to } = leg
  const [ax, az] = [a[0] - from[0], a[2] - from[1]],
    [bx, bz] = [b[0] - to[0], b[2] - to[1]]
  const tuck = FORK + 0.07,
    t0 = Math.atan2(ax, az)
  let t1 = Math.atan2(bx, bz)
  while (leg.turn > 0 && t1 < t0) t1 += Math.PI * 2
  while (leg.turn < 0 && t1 > t0) t1 -= Math.PI * 2
  const u = ease(p, 0.4, 0.7)
  const base: [number, number] = [mix(from[0], to[0], u), mix(from[1], to[1], u)],
    th = mix(t0, t1, u)
  const r =
    p < 0.5
      ? tuck + (Math.hypot(ax, az) - tuck) * (ease(p, 0, 0.2) - ease(p, 0.25, 0.47))
      : tuck + (Math.hypot(bx, bz) - tuck) * (ease(p, 0.64, 0.84) - ease(p, 0.87, 1))
  const up = ease(p, 0.2, 0.25) - ease(p, 0.84, 0.88)
  const y = mix(a[1], b[1], ease(p, 0.44, 0.68)) - 0.028 + 0.046 * up
  const tip: V = [base[0] + r * Math.sin(th), y + 0.016, base[1] + r * Math.cos(th)]
  return { pose: { base, th, r, y }, at: p < 0.22 ? a : p > 0.865 ? b : tip }
}
/** 웨이퍼가 놓이는 공정 자리 */
const SEAT: V[] = [
  [-0.51, 1.5, -0.447],
  [-0.55, 1.244, -0.456],
  [-1.429, 1.208, -0.132],
  [0, 1.186, -1.782],
  [0.639, 1.19, -1.764],
  [0.035, 1.146, -0.141],
  [0.036, 1.482, -0.117],
  [-0.863, 1.216, 0.239],
]
const LOCK: V = [0.379, 1.284, 0.642],
  STAND: V = [0.08, 1.3, 0.56],
  STAGE: V = [0.295, 1.342, -0.637],
  DRYER: V = [1.247, 1.482, -0.034],
  CUTS: V = [-0.1, 1.3, 0.72]
/** 잉곳을 눕혀 놓고 자르는 자리: 성장로 앞. 축은 x 방향이에요 */
const SAW = { from: -1.3, to: -0.4, y: 1.24, z: 0.78, r: 0.182, n: 15 }
const slot: V = [POD[0], SLOT, POD[2]]
const atm = (b: V, x: number, z = 1.5, link = 0.56): Leg => ({
  key: '대기 이송부 EFEM',
  from: [0, z],
  to: [x, z],
  a: slot,
  b,
  turn: 1,
  link,
})
const vtm = (k: number): Leg => ({
  key: '진공 로봇',
  from: [0, -0.411],
  to: [0, -0.411],
  a: LOCK,
  b: SEAT[k],
  turn: 1,
  link: 0.53,
})
const boat: Leg = {
  key: '웨이퍼 이송 로봇',
  from: [0.32, -0.12],
  to: [0.32, -0.12],
  a: STAND,
  b: SEAT[1],
  turn: -1,
  link: 0.4,
}
const inward: Leg[][] = [
  [atm(CUTS, 0.1, 1.42, 0.42)],
  [atm(STAND, 0.1, 1.5, 0.42), boat],
  [atm(SEAT[2], -1.12)],
  [atm(LOCK, 0.2, 1.5, 0.42), vtm(3)],
  [atm(LOCK, 0.2, 1.5, 0.42), vtm(4)],
  [atm(SEAT[5], 0.02, 1.5, 0.6)],
  [atm(SEAT[6], 0.02, 1.5, 0.6)],
  [atm(SEAT[7], -0.4, 1.46, 0.46)],
]
/** 나올 때는 거꾸로. 연마한 웨이퍼만 건조기에서 나와요 */
const outward = inward.map((legs, k) => (k === 5 ? [atm(DRYER, 0.42, 1.5, 0.64)] : legs))
/* 장비 안에서 자리를 옮기는 로봇. 포토: 감광액 바르는 자리 ↔ 노광 받침대, CMP: 연마 패드 → 건조기 */
const DOCK: V = [STAGE[0] + 0.27, STAGE[1], STAGE[2]]
const inner: (Leg | null)[] = [
  null,
  null,
  { key: '웨이퍼 이송 로봇', from: [-0.47, 0.34], to: [-0.47, 0.34], a: SEAT[2], b: DOCK, turn: 1, link: 0.45 },
  null,
  null,
  { key: '웨이퍼 이송 로봇', from: [0.66, 0.66], to: [0.66, 0.66], a: SEAT[5], b: DRYER, turn: -1, link: 0.36 },
  null,
  null,
]
/** 안쪽 로봇이 일하는 시각 [갈 때 시작, 끝, 올 때 시작, 끝] */
const SHIFT: Record<number, number[]> = { 2: [1, 1.5, 4, 4.5], 5: [4.3, 4.9, 9, 9] }
function travel(legs: Leg[], p: number): { poses: Pose[]; at: V } {
  if (legs.length === 1) {
    const c = carry(legs[0], p)
    return { poses: [c.pose], at: c.at }
  }
  const p1 = clamp(p / 0.54),
    p2 = clamp((p - 0.46) / 0.54),
    a = carry(legs[0], p1),
    b = carry(legs[1], p2)
  return { poses: [a.pose, b.pose], at: p2 > 0.2 ? b.at : a.at }
}

const bodies = new Map<string, Model>()
export function body(k: number, fp: boolean) {
  const id = k + (fp ? 'p' : '')
  let m = bodies.get(id)
  if (!m) {
    const v: View = {
      id: order[k],
      detail: true,
      cut: true,
      port: true,
      fp,
      floor: 1,
      part: '',
      xray: false,
      exploded: 0,
      oht: false,
      utility: -1,
      removed: [],
    }
    m = make(v)
    /* 로봇 팔과 웨이퍼는 여기서 직접 움직여 그려요 */
    m.pieces = m.pieces.filter((s) => !['진공 로봇', '웨이퍼 이송 로봇', '웨이퍼'].includes(s.key))
    if (fp) m.pieces = furnish(k, m.pieces)
    bodies.set(id, m)
  }
  return m
}
const pods = new Map<boolean, Shape[]>()
function podShapes(fp: boolean) {
  let list = pods.get(fp)
  if (!list) {
    const m = make({ car: 4, fp, id: order[0], detail: false, floor: 1, part: '', cut: false, xray: false, exploded: 0, oht: true, utility: -1, removed: [] })
    const back = new T.Matrix4().makeTranslation(8.25, -0.96, 2.44)
    list = m.pieces.filter((s) => s.key === 'FOUP').map((s) => ({ ...s, mat: s.mat.clone().premultiply(back) }))
    pods.set(fp, list)
  }
  return list
}

/** 공정 장면의 진행(0~1) → 공정 시각(0~5). 칩을 하나씩 재는 구간은 눈으로 따라갈 수 있게 늘려요 */
const PACE: Record<number, [number, number][]> = {
  /* 웨이퍼를 옮기는 동안은 로봇 팔이 보이게 천천히 */
  2: [[0, 0], [0.13, 1], [0.35, 1.5], [0.66, 4], [0.88, 4.5], [1, 5]],
  5: [[0, 0], [0.7, 4.3], [0.96, 4.9], [1, 5]],
}
const along = (list: [number, number][], u: number) => {
  const i = Math.max(1, list.findIndex(([a]) => a >= u)),
    [a, x] = list[i - 1],
    [b, y] = list[i]
  return x + ((y - x) * clamp(u - a, 0, b - a)) / (b - a)
}
export const workTime = (k: number, u: number) =>
  PACE[k] ? along(PACE[k], clamp(u)) : k === 6 ? (u < 0.28 ? (u / 0.28) * 3 : u < 0.9 ? 3 + (u - 0.28) / 0.62 : 4 + (u - 0.9) * 10) : 5 * u
export function journey(flow: Flow, fp = false): Model {
  const { k, stage } = flow,
    p = clamp(flow.p),
    t = stage === 'run' ? clamp(flow.t ?? 0, 0, 5) : stage === 'slice' || stage === 'out' ? 5 : 0
  const base = body(k, fp)
  let f = phase(k, (t / 5) * total)
  /* 단계 끝에서 장비가 되돌아가는 움직임은 웨이퍼를 꺼낼 자리에 맞춰 다듬어요 */
  if (k === 3 || k === 4) f = { ...f, insert: 1 }
  if (k === 6) f = { ...f, sx: f.sx * (1 - ease(t, 4.1, 4.9)), sy: f.sy * (1 - ease(t, 4.1, 4.9)) }
  const busy = stage === 'run' || stage === 'slice',
    done = f.done
  const out: Shape[] = []
  const add = (key: string, x: number, y: number, z: number, w: number, h: number, d: number, color: number, geo: T.BufferGeometry = box, turn = 0, shine = false) => {
    if (Math.min(w, h, d) <= 0.0001) return
    out.push({
      key,
      geo,
      color,
      shine,
      mat: new T.Matrix4().compose(
        new T.Vector3(x, y, z),
        turn ? new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), turn) : still,
        new T.Vector3(w, h, d),
      ),
    })
  }
  /* 1. 웨이퍼가 지금 어디에 있는지 */
  let at: V | null = null,
    poses: Pose[] = [],
    legs = inward[k],
    seated = busy,
    level = k - 1,
    spin = 0
  if (stage === 'wait') {
    poses = travel(legs, 0).poses
    at = k ? slot : null
  } else if (stage === 'in') {
    if (k) {
      const s = travel(legs, p)
      poses = s.poses
      at = s.at
      seated = p > (legs.length > 1 ? 0.95 : 0.865)
    } else poses = travel(legs, 1).poses
  } else if (stage === 'out') {
    legs = outward[k]
    level = k
    if (k === 7) poses = travel(legs, 1).poses
    else {
      const s = travel(legs, 1 - p)
      poses = s.poses
      at = s.at
    }
  } else {
    const a = travel(legs, 1).poses,
      b = travel(outward[k], 1).poses,
      u = ease(t, 3.6, 4.5)
    poses = a.map((q, i) => ({
      base: [mix(q.base[0], b[i].base[0], u), mix(q.base[1], b[i].base[1], u)],
      th: mix(q.th, b[i].th, u),
      r: mix(q.r, b[i].r, u),
      y: mix(q.y, b[i].y, u),
    }))
  }
  const drop = k === 1 ? 1.07 * f.boat : 0
  const scan = k === 2 ? 0.07 * Math.sin(Math.max(0, t - 2) * 5) * (t > 2 && t < 4 ? 1 : 0) : 0
  if (busy) {
    level = t > 3.5 ? k : k - 1
    if (k === 1) {
      at = [SEAT[1][0], SEAT[1][1] + drop, SEAT[1][2]]
      level = f.film > 0.24 ? 1 : 0
    } else if (k === 2) {
      /* 노광 받침대는 웨이퍼를 받은 뒤 렌즈 아래로 가고, 다 찍으면 받은 자리로 돌아와요 */
      const seat: V = [STAGE[0] + 0.27 * (1 - ease(t, 1.5, 2) + ease(t, 3.6, 4)) + scan, STAGE[1], STAGE[2]]
      at = t < 1 || t >= 4.5 ? SEAT[2] : t > 1.5 && t < 4 ? seat : carry(inner[2]!, within(t, 2)).at
      if (t < 1) spin = t * 10
      level = t > 4.5 ? 2 : 1
    } else if (k === 3) at = SEAT[3]
    else if (k === 4) at = [SEAT[4][0], SEAT[4][1] + 0.103 * f.heat, SEAT[4][2]]
    else if (k === 5) {
      at = carry(inner[5]!, within(t, 5)).at
      spin = Math.min(t, 4.3) * 6
    } else if (k === 6) at = [SEAT[6][0] - f.sx * 0.14, SEAT[6][1] + 0.27 * f.zTouch, SEAT[6][2] - f.sy * 0.14]
  }
  if (stage === 'out' && k === 7) at = null

  /* 2. 장비: 지금 순간의 모습으로 */
  const open =
    stage === 'wait' ? 0 : stage === 'in' ? ease(p, 0, 0.1) : stage === 'out' ? 1 - ease(p, 0.93, 1) : 1
  const loaded = k === 1 ? (stage === 'in' ? Math.round(37 * ease(p, 0.8, 1)) : stage === 'wait' ? 0 : stage === 'out' ? Math.round(37 * (1 - ease(p, 0, 0.2))) : 37) : 37
  const live = actuate(base, k === 0 && stage === 'slice' ? phase(0, total * 0.95) : k === 7 && !busy && stage !== 'out' ? phase(7, 0) : f)
  let disc = 0
  for (const s of live.pieces) {
    if (fp && s.color === 0x8c6bed) s.color = 0x626c73
    if (fp && /^(가스 흐름|플라즈마|DUV|패턴|증착막|검사 맵|O₂|회전 표시)$/.test(s.key)) continue
    const m = s.mat.elements,
      x = m[12],
      y = m[13],
      z = m[14]
    if (k === 0) {
      /* 다 자란 잉곳은 식을 때까지 성장로 안에 매달려 있어요. 자르는 것은 먼저 식혀 눕혀 둔 잉곳이에요 */
      const crystal = s.key === '단결정 잉곳' || s.key === '회전 표시'
      if (crystal && !(stage === 'run' || stage === 'slice' || stage === 'out')) continue
    }
    if (k === 1 && s.key === '웨이퍼 보트' && s.geo.type === 'CylinderGeometry' && m[5] < 0.03 && 36 - disc++ >= loaded) continue
    if (k === 2 && s.key === '듀얼 웨이퍼 스테이지') {
      m[12] += 0.96 * ease3(t, 3, 3.42) + (x < 0.9 ? scan : 0)
      if (s.color === 0x39485c && base.pieces.length && m[12] < 0.9) continue
    }
    if ((k === 3 || k === 4) && !seated && (s.key === '패턴' || s.key === '증착막')) continue
    if (k === 6) {
      /* 검사 바늘과 웨이퍼 사이가 보이도록 테스트 헤드를 조금 들어 두고, 웨이퍼가 올라가 닿아요 */
      if (/테스트 헤드|프로브 카드|헤드 매니퓰레이터/.test(s.key) && y > (fp ? 1.45 : 1.5)) m[13] += 0.27
      if (s.key === '테스터 케이블' && (y > 2.1 || (s.color === 0x353a3f && y > 2))) m[13] += 0.27
      if (s.key === '웨이퍼 척' && s.color === 0x39485c) continue
      if (s.key === '웨이퍼 척') m[13] += 0.239 * f.zTouch
      if (s.key === '검사 맵') {
        if (!seated && stage !== 'out') continue
        if (stage === 'out') continue
        m[13] += 0.239 * f.zTouch + 0.012
      }
    }
    if (k === 7 && s.key === '다이싱 프레임' && s.color === 0x39485c && !(busy || stage === 'out')) continue
    /* 로드 포트의 문과 윗부분은 로봇 팔을 가려서 걷어 내고, 통 받침만 남겨요 */
    if (s.key === '로드 포트' && z < 2.12) {
      if (y > 1) continue
      if (y > 0.9 && m[5] > 1.4) {
        m[5] = 0.6
        m[13] = 0.49
      }
    }
    out.push(s)
  }
  if (k === 0) {
    /* 눕혀 둔 잉곳을 가는 줄 여러 가닥으로 한 번에 잘라요. 실제로는 다른 방에 있는 설비예요 */
    const { from, to, y, z, r, n } = SAW,
      cut = stage === 'slice' ? ease(p, 0.1, 0.62) : stage === 'out' ? 1 : 0,
      go = stage === 'slice' ? ease(p, 0.64, 0.94) : stage === 'out' ? 1 : 0,
      step = (to - from) / n,
      web = mix(y + 0.34, y - 0.235, cut),
      apart = 0.012 * ease(cut, 0.85, 1)
    const turned = (key: string, x: number, yy: number, zz: number, rr: number, h: number, color: number, tilt = Math.PI / 2) =>
      out.push({ key, geo: tube, color, shine: false, mat: new T.Matrix4().compose(new T.Vector3(x, yy, zz), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), tilt), new T.Vector3(rr, h, rr)) })
    /* 받침 */
    add('잉곳 받침', (from + to) / 2, 0.42, z, to - from + 0.16, 0.78, 0.42, 0xd5d9d9)
    add('잉곳 받침', (from + to) / 2, 0.83, z, to - from + 0.2, 0.04, 0.46, INOX)
    add('잉곳 받침', (from + to) / 2, 0.925, z, to - from, 0.15, 0.1, JOINT)
    /* 잘린 조각. 오른쪽 끝 한 장은 로봇이 집을 자리로 눕혀요 */
    for (let i = 0; i < n; i++) {
      const last = i === n - 1,
        x = from + step * (i + 0.5) + (i - n / 2) * apart
      if (last && go > 0) continue
      turned('단결정 잉곳', x, y, z, r, mix(step * 1.002, step * 0.5, ease(cut, 0.85, 1)), i % 2 && cut > 0.85 ? 0x89959a : 0x9aa7ad)
    }
    /* 줄 여러 가닥과 양쪽 롤러 */
    for (const a of [-1, 1]) {
      turned('와이어 쏘', (from + to) / 2, web, z + a * 0.3, 0.045, to - from + 0.1, IRON)
      for (const e of [from - 0.07, to + 0.07]) add('와이어 쏘', e, web, z + a * 0.3, 0.05, 0.13, 0.13, INOX)
    }
    for (const e of [from - 0.07, to + 0.07]) {
      add('와이어 쏘', e, web, z, 0.04, 0.05, 0.6, INOX)
      for (const a of [-1, 1]) add('와이어 쏘', e, 1.2, z + a * 0.36, 0.035, 0.78, 0.035, JOINT)
    }
    for (let i = 1; i < n; i++) add('와이어 쏘', from + step * i, web + 0.045, z, 0.004, 0.004, 0.6, 0xd1962c)
    /* 한 장을 눕히는 받침 */
    add('웨이퍼 받침', CUTS[0], 0.64, CUTS[2], 0.07, 1.26, 0.07, JOINT)
    add('웨이퍼 받침', CUTS[0], CUTS[1] - 0.035, CUTS[2], 0.12, 0.02, 0.12, IRON, tube)
    if (go > 0 && go < 1) {
      const x0 = to - step / 2 + (n / 2) * apart,
        tilt = (Math.PI / 2) * (1 - ease(go, 0.3, 1)),
        x = mix(x0, CUTS[0], ease(go, 0, 0.8)),
        yy = mix(y, CUTS[1], go),
        zz = mix(z, CUTS[2], go)
      turned('웨이퍼', x, yy, zz, mix(r, R, go), 0.012, 0xb9c1c6, tilt)
      /* 웨이퍼를 잡고 함께 눕는 판 */
      turned('웨이퍼 받침', x + 0.02 * Math.sin(tilt), yy - 0.02 * Math.cos(tilt), zz, 0.1, 0.02, IRON, tilt)
    }
    if (stage === 'slice') {
      at = go >= 1 ? CUTS : null
      level = 0
    }
  }

  /* 눈에 잘 띄지 않던 기체 · 플라즈마 · 빛을 조금 크게 */
  if (stage === 'run' && !fp && (k === 3 || k === 4)) {
    const [cx, , cz] = SEAT[k],
      top = k === 3 ? 1.5 : 1.385,
      low = SEAT[k][1] + (k === 4 ? 0.103 * f.heat : 0) + 0.03
    for (let i = 0; i < 26 * f.gas; i++) {
      const a = i * 2.4 + t * 0.5,
        q = 0.05 + 0.17 * ((i * 0.618) % 1)
      add('가스 흐름', cx + q * Math.cos(a), top - ((t * 1.6 + i * 0.147) % 1) * (top - low), cz + q * Math.sin(a), 0.008, 0.022, 0.008, 0x3fc3ee, box, 0, true)
    }
    for (let i = 0; i < 70 * f.rf; i++) {
      const a = i * 3.73 + t * (1.2 + (i % 5) * 0.25),
        q = 0.02 + 0.215 * Math.sqrt((i * 0.618) % 1)
      add('플라즈마', cx + q * Math.cos(a), mix(low, top, 0.12 + 0.6 * ((i * 0.381) % 1)) + 0.012 * Math.sin(i + t * 16), cz + q * Math.sin(a), 0.017, 0.017, 0.017, i % 3 ? 0x9b63ff : 0xf09cff, box, a, true)
    }
  }
  if (k === 2 && stage === 'run' && !fp && f.pulse && at) {
    const u = ((t * 3) % 1) * 2 - 1
    add('DUV', 0.295 + 0.09 * Math.round(Math.sin(t * 9)), 1.372, -0.637 + 0.12 * u, 0.11, 0.044, 0.05, 0x8e5cff, box, 0, true)
  }

  if (k === 6 && f.zTouch > 0.02) add('웨이퍼 척', SEAT[6][0] - f.sx * 0.14, 1.34 + 0.13 * f.zTouch, SEAT[6][2] - f.sy * 0.14, 0.12, 0.27 * f.zTouch, 0.12, 0x89959a, tube)

  /* 검사 결과가 칸마다 채워지는 화면 */
  if (k === 6 && fp) {
    const [sx, sy, sz] = [0.42, 2.29, 0.477]
    out.push({ key: '검사 화면', geo: tube, color: 0xb9c1c6, shine: false, finish: 46, data: busy ? done + 1 : 0, mat: new T.Matrix4().makeRotationX(Math.PI / 2).multiply(new T.Matrix4().makeScale(0.135, 0.004, 0.135)).setPosition(sx, sy, sz) })
  }

  /* 3. 로봇 팔 */
  const helper = inner[k],
    arms = helper ? [...legs, helper] : legs
  if (helper) poses = [...poses, carry(helper, busy ? within(t, k) : stage === 'out' && k === 5 ? 1 : 0).pose]
  arms.forEach((leg, i) => {
    const q = poses[i]
    if (!q) return
    const [bx, bz] = q.base,
      s = Math.sin(q.th),
      c = Math.cos(q.th),
      w = Math.max(0.02, q.r - FORK),
      side = Math.sqrt(Math.max(0, leg.link ** 2 - (w / 2) ** 2)) * leg.turn
    /* 팔꿈치는 늘 장비 안쪽으로 굽어요 */
    const ex = bx + (w / 2) * s + side * c,
      ez = bz + (w / 2) * c - side * s,
      wx = bx + w * s,
      wz = bz + w * c
    if (fp) {
      /* 1인칭용 팔: 둥근 끝을 가진 두 마디, 관절 덮개, 얇은 세라믹 손 */
      const own = k === 0 || k === 7 || leg === helper,
        foot = own ? 0.8 : i ? (k === 1 ? 0.42 : 0.95) : 0.8,
        shell = 0xe2e5e6,
        seam = 0x4a525a
      const bone = (x0: number, z0: number, x1: number, z1: number, y: number, r0: number, r1: number) => {
        const l = Math.hypot(x1 - x0, z1 - z0),
          a = Math.atan2(x1 - x0, z1 - z0),
          mx = (x0 + x1) / 2,
          mz = (z0 + z1) / 2,
          wd = (r0 + r1) * 0.94
        add(leg.key, mx, y, mz, wd, 0.034, l, shell, box, a)
        add(leg.key, mx, y + 0.0175, mz, wd * 0.62, 0.003, l * 0.72, 0xcdd2d5, box, a)
        add(leg.key, mx, y - 0.0185, mz, wd * 0.9, 0.004, l * 0.96, seam, box, a)
        for (const [x, z, r] of [[x0, z0, r0], [x1, z1, r1]]) {
          add(leg.key, x, y, z, r, 0.034, r, shell, tube)
          add(leg.key, x, y - 0.0185, z, r * 0.96, 0.005, r * 0.96, seam, tube)
          add(leg.key, x, y + 0.0195, z, r * 0.62, 0.006, r * 0.62, 0x89959a, tube)
          add(leg.key, x, y + 0.0235, z, r * 0.18, 0.004, r * 0.18, IRON, tube)
        }
      }
      if (own) {
        add(leg.key, bx, 0.41, bz, 0.34, 0.8, 0.34, 0xd5d9d9)
        add(leg.key, bx, 0.45, bz + 0.172, 0.27, 0.6, 0.004, 0xc3c9cc)
      }
      add(leg.key, bx, foot + 0.012, bz, 0.155, 0.03, 0.155, 0x626c73, tube)
      add(leg.key, bx, (foot + q.y - 0.12) / 2, bz, 0.092, q.y - 0.12 - foot, 0.092, 0xb6bbbe, tube)
      for (let j = 0; j < 3; j++) add(leg.key, bx, q.y - 0.15 - j * 0.02, bz, 0.1, 0.008, 0.1, seam, tube)
      add(leg.key, bx, q.y - 0.118, bz, 0.118, 0.034, 0.118, shell, tube)
      bone(bx, bz, ex, ez, q.y - 0.082, 0.07, 0.056)
      bone(ex, ez, wx, wz, q.y - 0.04, 0.056, 0.046)
      add(leg.key, wx, q.y - 0.012, wz, 0.04, 0.022, 0.04, 0x626c73, tube)
      const at = (d: number, o: number): [number, number] => [bx + d * s + o * c, bz + d * c - o * s],
        [px, pz] = at(w + 0.075, 0)
      add(leg.key, px, q.y - 0.001, pz, 0.112, 0.014, 0.13, 0xb6bbbe, box, q.th)
      for (const o of [-1, 1]) {
        const [sx, sz] = at(w + 0.05, o * 0.036)
        add(leg.key, sx, q.y + 0.0075, sz, 0.008, 0.004, 0.008, IRON, tube)
      }
      const [hx, hz] = at(w + 0.17, 0)
      add(leg.key, hx, q.y + 0.001, hz, 0.156, 0.008, 0.08, WHITE, box, q.th)
      for (const o of [-1, 1]) {
        const [fx, fz] = at(q.r - 0.13, o * 0.062)
        add(leg.key, fx, q.y + 0.001, fz, 0.026, 0.0075, 0.42, WHITE, box, q.th)
        for (const d of [0.05, -0.26]) {
          const [tx, tz] = at(q.r + d, o * 0.062)
          add(leg.key, tx, q.y + 0.0062, tz, 0.0085, 0.004, 0.0085, 0x161d22, tube)
        }
        const [ex2, ez2] = at(q.r + 0.08, o * 0.062)
        add(leg.key, ex2, q.y + 0.001, ez2, 0.013, 0.0075, 0.013, WHITE, tube)
      }
      return
    }
    const link = (x0: number, z0: number, x1: number, z1: number, y: number) =>
      add(leg.key, (x0 + x1) / 2, y, (z0 + z1) / 2, 0.085, 0.036, Math.hypot(x1 - x0, z1 - z0) + 0.05, INOX, box, Math.atan2(x1 - x0, z1 - z0))
    const foot = i && leg !== helper ? 0.72 : 0.8
    if (k === 0 || k === 7 || leg === helper) add(leg.key, bx, 0.41, bz, 0.34, 0.8, 0.34, 0xd5d9d9)
    add(leg.key, bx, (foot + q.y - 0.12) / 2, bz, 0.1, q.y - 0.12 - foot, 0.1, 0x89959a, tube)
    add(leg.key, bx, q.y - 0.115, bz, 0.125, 0.03, 0.125, IRON, tube)
    link(bx, bz, ex, ez, q.y - 0.082)
    link(ex, ez, wx, wz, q.y - 0.042)
    add(leg.key, ex, q.y - 0.06, ez, 0.058, 0.085, 0.058, JOINT, tube)
    add(leg.key, wx, q.y - 0.022, wz, 0.05, 0.05, 0.05, JOINT, tube)
    const mid = q.r - 0.24
    add(leg.key, wx + 0.08 * s, q.y, wz + 0.08 * c, 0.15, 0.016, 0.14, WHITE, box, q.th)
    for (const a of [-1, 1])
      add(leg.key, bx + (mid + 0.04) * s + a * 0.062 * c, q.y, bz + (mid + 0.04) * c - a * 0.062 * s, 0.03, 0.014, 0.44, WHITE, box, q.th)
  })

  /* 4. 웨이퍼. 공정을 마칠 때마다 색과 무늬가 달라져요 */
  const wafer = (x: number, y: number, z: number, lv: number, full: boolean, turn = 0) => {
    if (fp) {
      /* 1인칭에서는 막의 색과 칩 무늬를 겉면에 그려요. 따라가는 한 장에만 가는 주황 테두리 */
      const kind = 40 + Math.max(0, lv)
      if (full) out.push({ key: '웨이퍼', geo: tube, color: 0xf0852d, shine: false, mat: new T.Matrix4().makeScale(R * 1.04, 0.006, R * 1.04).setPosition(x, y - 0.0015, z) })
      out.push({ key: '웨이퍼', geo: tube, color: full ? 0xb9c1c6 : 0x9aa5ac, shine: false, finish: kind, data: k === 6 && busy ? done + 1 : 0, mat: new T.Matrix4().makeRotationY(turn).multiply(new T.Matrix4().makeScale(R, full ? 0.009 : 0.006, R)).setPosition(x, y + (full ? 0.001 : 0), z) })
      return
    }
    add('웨이퍼', x, y, z, R, full ? 0.012 : 0.007, R, looks[Math.max(0, lv)], tube, 0, full)
    if (!full) return
    /* 따라가는 한 장에만 주황 테두리 */
    out.push({ key: '웨이퍼', geo: ring, color: 0xf0852d, shine: false, mat: new T.Matrix4().makeRotationX(Math.PI / 2).premultiply(new T.Matrix4().makeScale(R, R * 2.6, R)).setPosition(x, y, z) })
    add('웨이퍼', x + (R - 0.012) * Math.sin(turn), y + 0.0065, z + (R - 0.012) * Math.cos(turn), 0.02, 0.003, 0.02, IRON, box, turn)
    if (lv >= 2)
      for (let i = -2; i <= 2; i++) {
        const o = i * 0.076,
          l = 2 * Math.sqrt((R - 0.012) ** 2 - o * o),
          c = Math.cos(turn),
          s = Math.sin(turn)
        add('웨이퍼', x + o * c, y + 0.0072, z - o * s, 0.006, 0.003, l, 0xf4f6f7, box, turn)
        add('웨이퍼', x + o * s, y + 0.0072, z + o * c, l, 0.003, 0.006, 0xf4f6f7, box, turn)
      }
  }
  /* 통과 함께 오르내릴 때는 통 안의 자리를 따라가요 */
  const above = flow.above ?? 0,
    lift = 1.7 * ease(above, 0, 0.62),
    aside = 3.4 * ease(above, 0.55, 1)
  if (above >= 1) at = null
  else if (at && above > 0) at = [at[0] + aside, at[1] + lift, at[2]]
  if (at && !(k === 7 && busy)) wafer(at[0], at[1], at[2], level, true, spin)

  /* 5. 웨이퍼 통: 위에서부터 걷혀서 안에 꽂힌 웨이퍼가 보여요 */
  const py = POD[1] + lift,
    plane = mix(0.72, 0.1, open)
  if (above < 1) {
    for (const s of podShapes(fp)) {
      const m = s.mat.clone(),
        e = m.elements,
        h = Math.abs(e[5]) || Math.abs(e[6]) || 0.02,
        post = s.color === 0xd1962c && h > 0.4
      if (!post) {
        const low = e[13] - h / 2
        if (low >= plane) continue
        if (e[13] + h / 2 > plane) {
          if (!e[5]) continue
          e[5] = plane - low
          e[13] = low + e[5] / 2
        }
      }
      e[12] += POD[0] + aside
      e[13] += py
      e[14] += POD[2]
      out.push({ ...s, mat: m })
    }
    if (open > 0.02) {
      const ours = 4,
        leaving = stage === 'out',
        /* 웨이퍼 제조는 빈 통에 채워지고, 산화는 한꺼번에 들어갔다 나오고, 패키징은 비워서 보내요 */
        count =
          k === 0 ? (leaving ? Math.round(9 * ease(p, 0.72, 0.95)) : 0)
          : k === 1 ? (stage === 'in' ? Math.round(9 * (1 - ease(p, 0.3, 0.95))) : leaving ? Math.round(9 * ease(p, 0.3, 0.92)) : 0)
          : k === 7 ? (stage === 'in' || stage === 'wait' ? 9 : 0)
          : 9
      for (let i = 0; i < count; i++)
        if (i !== ours)
          wafer(POD[0] + aside, py + (SLOT - POD[1]) + (i - ours) * 0.045, POD[2], leaving && (k < 2 || i / 9 < p * 1.4) ? k : k - 1, false)
    }
    if (flow.above !== undefined && above > 0.001) {
      add('그리퍼', aside, py + 0.78, POD[2], 0.548, 0.142, 0.445, 0x717d82)
      for (const a of [-1, 1]) for (const b of [-1, 1]) add('승강 벨트', aside + a * 0.2, py + 1.45, POD[2] + b * 0.165, 0.03, 1.2, 0.023, 0x1e252b)
    }
  }
  return { ...live, pieces: out, glow: fp ? lights(k, f, busy, t) : undefined, parts: base.parts, owner: order[k] }
}
/* 설비 상세에서 눈이 머무는 곳: 통 앞에서 시작해 공정 자리로 갔다가 다시 통으로 */
const work: [V, number][] = [
  [[-0.45, 1.85, -0.35], 1.25],
  [[-0.5, 1.75, -0.4], 1.5],
  [[-0.55, 1.35, -0.35], 1.5],
  [[0.05, 1.35, -1.7], 2.1],
  [[0.64, 1.35, -1.7], 2.1],
  [[0.45, 1.25, -0.15], 1.6],
  [[0.05, 1.6, -0.1], 1.75],
  [[0.05, 1.25, 0.2], 1.5],
]
/** 설비 상세에서 움직임을 볼 때 서는 방향. 앞쪽 방이 일하는 방을 가리지 않는 쪽이에요 */
export const standAt = (k: number) => [0.637, 0.637, 0.637, 0.2, -0.16, 0.637, 0.637, 0.637][k] ?? 0.637
export function gaze(f: Flow): { at: V; zoom: number } {
  const [seat, near] = work[f.k],
    deep = f.stage === 'in' ? ease(f.p, 0.35, 0.95) : f.stage === 'out' ? 1 - ease(f.p, 0.15, 0.75) : f.stage === 'wait' ? 0 : 1,
    far = ease(f.above ?? 0, 0, 0.6)
  const door: V = [0, 1.2, 1.55]
  return {
    at: [mix(mix(door[0], seat[0], deep), 0, far), mix(mix(door[1], seat[1], deep), 1.6, far), mix(mix(door[2], seat[2], deep), 0.4, far)],
    zoom: mix(mix(1.6, near, deep), 1.05, far),
  }
}
/** 안쪽 로봇의 지금 순간(0: 집기 전, 1: 내려놓은 뒤) */
const within = (t: number, k: number) => {
  const [a, b, c, d] = SHIFT[k]
  return t < c ? clamp((t - a) / (b - a)) : 1 - clamp((t - c) / (d - c))
}
const ease3 = (t: number, a: number, b: number) => {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
