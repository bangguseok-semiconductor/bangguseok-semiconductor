/* 식각 비교 그림 열 개: 애싱 · 약액으로 감광막 없애기 · ICP · CCP · 건식 · 습식 · 실리콘 가스 둘(SF₆, HBr·Cl₂) · 산화막 가스 둘(C₄F₈, C₄F₆).
   사이트에서는 미리 그려 둔 짧은 영상을 보여 줘요(render.py). 모형은 모두 여기서 직접 만들어요 */
import * as T from 'three'
import { E, glaze, h, kit, looks, mix, type Tag, type World } from '../../src/fabscope/engine/micro/kit.ts'
/** ICP·CCP는 이 길이로 끊김 없이 되풀이돼요 */
export const LOOP = 4
type Kit = ReturnType<typeof kit>
type Ring = [r0: number, r1: number, y0: number, y1: number]
/* 둥근 부품을 반으로 자른 모습. 잘린 면은 따로 채워요 */
function half(k: Kit, [r0, r1, y0, y1]: Ring, m: T.Material, face = m, bevel = 0.04) {
  const b = Math.min(bevel, (y1 - y0) / 2.2, (r1 - r0) / 2.2),
    pts = [[r0, y0], [r1 - b, y0], [r1, y0 + b], [r1, y1 - b], [r1 - b, y1], [r0, y1], [r0, y0]].map(([x, y]) => new T.Vector2(Math.max(x, 0.0001), y))
  const o = k.put(new T.LatheGeometry(pts, 96, Math.PI / 2, Math.PI), m)
  ;(o.material as T.MeshPhysicalMaterial).side = T.DoubleSide
  for (const e of [-1, 1]) {
    const f = k.put(new T.ShapeGeometry(new T.Shape(pts.slice(0, 6).map((p) => new T.Vector2(e * p.x, p.y)))), face, 0, 0, 0.002)
    face.side = T.DoubleSide
    f.castShadow = false
  }
  return o
}
const wall = () => glaze(0x3b4558, { metalness: 0.5, roughness: 0.5, flat: true }),
  cutFace = () => glaze(0x8d99ac, { metalness: 0.15, roughness: 0.55, flat: true }),
  copper = () => glaze(0xff8a3a, { metalness: 0.2, roughness: 0.4, rim: 0.25, rimColor: 0xffc79a, flat: true }),
  ringy = () => glaze(0x6d7890, { roughness: 0.6, flat: true }),
  waferTop = () => glaze(0x8a929c, { metalness: 0.5, roughness: 0.25, rim: 0.2, rimColor: 0xe6ecf2, flat: true }),
  waferCut = () => glaze(0x9aa1aa, { metalness: 0.2, roughness: 0.4, flat: true })
const sky = { top: '#3a2470', mid: '#1d1838', low: '#0e1018', glow: '#8b5cff' }
/* 공통: 방 벽과 바닥, 웨이퍼 받침 */
function chamber(k: Kit, top: number) {
  half(k, [3.05, 3.4, -0.9, top], wall(), cutFace())
  half(k, [0, 3.4, -1.15, -0.9], wall(), cutFace())
}
/* 내려오는 이온 */
function rain(k: Kit, n: number, from: number, to: number, size: number, speed: number) {
  const ion = k.swarm(n, k.light(0xffa64d, 2.6)),
    tail = k.swarm(n, k.trail(0xff7a1e, 1.3), 'tail')
  return (s: number) => {
    for (let i = 0; i < n; i++) {
      const v = ((s / LOOP) * speed + h(i)) % 1,
        x = (i / (n - 1) - 0.5) * 3.5,
        z = -0.12 - h(i, 2) * 1.1 * Math.sqrt(Math.max(0, 1 - (x / 2) ** 2)),
        y = mix(from, to, v * v * 0.5 + v * 0.5),
        r = size * Math.min(1, v * 8, (1 - v) * 14)
      ion.set(i, x, y, z, r)
      tail.set(i, x, y, z, r * 0.85, 0.5 * r / size * (size / 0.05))
    }
    ion.done()
    tail.done()
  }
}
/* 플라즈마: 부드러운 빛 덩어리를 겹쳐서 방 안에 고르게 퍼진 빛 */
function glow(k: Kit, y: number, rx: number, ry: number, gain: number) {
  const mist = Array.from({ length: 15 }, (_, i) => {
    const u = ((i % 5) - 2) / 2.35,
      v = Math.floor(i / 5) - 1,
      o = gain * (1 - 0.35 * u * u) * (v ? 0.75 : 1)
    return { o, x: u * rx, y: y + v * ry * 0.45, p: k.puff([0x8a4dff, 0xb45cff, 0x7a5cff][i % 3], u * rx, y + v * ry * 0.45, -0.35 - 0.5 * h(i), 2.9, ry * 2.3, o) }
  })
  const hot = k.puff(0xffc8ff, 0, y, -0.1, rx * 1.9, ry * 1.1, 0.5 * gain),
    l = k.lamp(0xa06bff, 6)
  l.position.set(0, y, 0.2)
  return (s: number) => {
    const a = (2 * Math.PI * s) / LOOP
    mist.forEach(({ o, x, p }, i) => {
      p.position.x = x + 0.14 * Math.sin(a + i * 2)
      p.material.opacity = o * (1 + 0.16 * Math.sin(a + i * 2.1))
    })
    hot.material.opacity = gain * (0.5 + 0.06 * Math.sin(a))
    l.intensity = 3 + 0.3 * Math.sin(a)
  }
}
function icp(): World {
  const k = kit()
  chamber(k, 2.55)
  /* 코일의 힘이 지나가는 창 */
  half(k, [0, 3.4, 2.55, 2.85], glaze(0xa9b8cc, { transparent: true, opacity: 0.5, roughness: 0.15, flat: true, depthWrite: false }), glaze(0xc9d6e6, { roughness: 0.4, flat: true }))
  const cu = copper()
  for (const r of [0.6, 1.25, 1.9, 2.55]) {
    const t = k.put(new T.TorusGeometry(r, 0.17, 24, 96, Math.PI), cu, 0, 3.12, 0)
    t.rotation.x = -Math.PI / 2
    for (const e of [-1, 1]) k.put(new T.CircleGeometry(0.17, 32), cu, e * r, 3.12, 0.004)
  }
  half(k, [0, 2.45, -0.9, -0.1], wall(), cutFace())
  half(k, [2.1, 2.5, -0.1, 0.12], ringy(), cutFace())
  half(k, [0, 2.02, -0.08, 0.06], waferTop(), waferCut())
  const g = glow(k, 1.45, 2.3, 1.05, 0.3),
    r = rain(k, 9, 0.95, 0.1, 0.05, 1)
  return {
    group: k.group, sky, fog: [20, 40], key: 0xb9b6cc, fill: 0x7a6fc0,
    shots: [[0, [0, 1.1, 0], 11.3, 0.14, 0.24], [15, [0, 1.1, 0], 11.3, 0.14, 0.24]],
    tags: [
      { text: '코일', at: [0, 3.3, 0.1], from: 0, to: 15 },
      { text: '플라즈마', at: [0, 1.5, 0.3], from: 0, to: 15 },
      { text: '웨이퍼', at: [0, -0.02, 0.1], from: 0, to: 15 },
    ],
    step(s) { g(s); r(s) },
  }
}
function ccp(): World {
  const k = kit()
  chamber(k, 3.05)
  half(k, [0, 3.4, 3.05, 3.3], wall(), cutFace())
  const cu = glaze(0xaeb5bd, { metalness: 0.5, roughness: 0.35, rim: 0.2, rimColor: 0xffffff, flat: true })
  /* 위쪽 전극판. 작은 구멍으로 가스도 나와요 */
  half(k, [0, 2.5, 1.95, 2.55], cu)
  for (let i = -5; i <= 5; i++) k.block(i * 0.42, 1.95, 0.006, 0.07, 0.6, 0.012, glaze(0x2a2f36, { roughness: 1, flat: true }), 0.005)
  half(k, [0, 0.35, 2.55, 3.05], wall(), cutFace())
  half(k, [0, 2.45, -0.75, -0.08], cu)
  half(k, [0, 1.6, -0.9, -0.75], glaze(0xe9eef6, { roughness: 0.4, flat: true }))
  half(k, [2.1, 2.5, -0.08, 0.12], ringy(), cutFace())
  half(k, [0, 2.02, -0.06, 0.02], waferTop(), waferCut())
  half(k, [0, 2.02, 0.02, 0.12], glaze(0xa8c4cb, { roughness: 0.25, rim: 0.25, rimColor: 0xe0eff2, flat: true }), glaze(0xbfd8de, { roughness: 0.35, flat: true }), 0.01)
  const g = glow(k, 1.25, 2.1, 0.75, 0.32),
    r = rain(k, 17, 0.98, 0.14, 0.066, 2)
  return {
    group: k.group, sky, fog: [20, 40], key: 0xb9b6cc, fill: 0x7a6fc0,
    shots: [[0, [0, 1.1, 0], 11.3, 0.14, 0.24], [15, [0, 1.1, 0], 11.3, 0.14, 0.24]],
    tags: [
      { text: '위쪽 전극판', at: [0, 2.25, 0.1], from: 0, to: 15 },
      { text: '플라즈마', at: [0, 1.35, 0.3], from: 0, to: 15 },
      { text: '아래쪽 전극판', at: [0, -0.42, 0.1], from: 0, to: 15 },
    ],
    step(s) { g(s); r(s) },
  }
}
/* 실제 재료에 가까운 색: 감광막은 호박색, 실리콘은 짙은 회색 */
const amber = () => glaze(0x94582f, { roughness: 0.45, rim: 0.2, rimColor: 0xd9a06c }),
  gray = () => glaze(0x62676e, { metalness: 0.3, roughness: 0.45 })
/* 건식과 습식: 같은 막, 같은 가림막, 같은 깊이. 옆으로 깎이는지만 달라요 */
const W = 12, TH = 3, OPEN = 0.95, DEEP = 9, FULL = 1.75
function film(k: Kit) {
  const mat = glaze(0x86aab3, { roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.3, rim: 0.2, rimColor: 0xd5e8ec }),
    mesh = k.put(new T.BufferGeometry(), mat)
  k.put(new T.BoxGeometry(2 * W, 4, DEEP), gray(), 0, -6, -DEEP / 2)
  for (const e of [-1, 1]) k.block(e * (OPEN + W / 2), TH, -DEEP / 2, W, 0.5, DEEP, amber(), 0.07)
  /* side: 옆으로 파인 정도 */
  return (d: number, side: number) => {
    const s = new T.Shape()
    s.moveTo(-W, -4)
    s.lineTo(W, -4)
    s.lineTo(W, TH)
    if (d > 0.01) {
      const a = OPEN + side
      s.lineTo(a, TH)
      if (side > 0.02) {
        s.absellipse(OPEN, TH, side, d, 0, -Math.PI / 2, true, 0)
        s.lineTo(-OPEN, TH - d)
        s.absellipse(-OPEN, TH, side, d, -Math.PI / 2, -Math.PI, true, 0)
      } else {
        s.lineTo(a, TH - d + 0.06)
        s.quadraticCurveTo(a, TH - d, a - 0.06, TH - d)
        s.lineTo(-a + 0.06, TH - d)
        s.quadraticCurveTo(-a, TH - d, -a, TH - d + 0.06)
        s.lineTo(-a, TH)
      }
    }
    s.lineTo(-W, TH)
    s.closePath()
    mesh.geometry.dispose()
    const g = new T.ExtrudeGeometry(s, { depth: DEEP, bevelEnabled: false, curveSegments: 40 })
    g.translate(0, 0, -DEEP)
    mesh.geometry = g
    return s
  }
}
const grow = (s: number) => FULL * (0.1 + 0.9 * Math.min(1, s / 4.2))
function dry(): World {
  const k = kit(),
    cut = film(k),
    n = 7,
    ion = k.swarm(n, k.light(0xffa64d, 2.8)),
    tail = k.swarm(n, k.trail(0xff7a1e, 1.5), 'tail'),
    out = k.swarm(16, looks.atom(0x7cc0ff, 0.5)),
    spot = k.lamp(0xff9a4a, 4)
  for (let i = 0; i < 5; i++) k.puff(i % 2 ? 0x8a5cff : 0xb06bff, (i - 2) * 2.4, 6.1, -2.5, 7, 3.6, 0.32)
  return {
    group: k.group, sky, fog: [16, 32], key: 0xb8b0cc, fill: 0x7f74c8,
    shots: [[0, [0, 2.5, 0], 9.2, 0.17, 0.24], [15, [0, 2.5, 0], 9.2, 0.17, 0.24]],
    tags: [
      { text: '가림막', at: [-2.1, TH + 0.25, 0.1], from: 0, to: 15 },
      { text: '이온', at: [0, 4.35, 0.1], from: 0, to: 15 },
    ],
    step(s) {
      const d = grow(s),
        on = 1 - E(s, 4.1, 4.5)
      cut(d, 0)
      for (let i = 0; i < n; i++) {
        const v = (s * 0.9 + h(i)) % 1,
          x = (i / (n - 1) - 0.5) * 1.5,
          y = mix(5.2, TH - d + 0.06, v),
          r = 0.07 * on * Math.min(1, v * 8, (1 - v) * 12)
        ion.set(i, x, y, -0.15 - h(i, 2) * 0.7, r)
        tail.set(i, x, y, -0.15 - h(i, 2) * 0.7, r * 0.85, r ? 0.85 : 0)
      }
      ion.done()
      tail.done()
      for (let i = 0; i < 16; i++) {
        const v = (s * 0.42 + h(i, 3)) % 1,
          x = (h(i, 4) - 0.5) * (1.3 + 1.8 * v)
        out.set(i, x, mix(TH - d + 0.1, 5.3, v), 0.05 - h(i, 5) * 0.9, 0.085 * on * Math.min(1, v * 7) * (1 - v * v))
      }
      out.done()
      spot.position.set(0, TH - d + 0.5, 0.2)
      spot.intensity = 2.6 * on
    },
  }
}
function wet(): World {
  const k = kit(),
    cut = film(k),
    water = k.put(new T.BufferGeometry(), glaze(0x39b6d8, { transparent: true, opacity: 0.42, roughness: 0.04, rim: 0.6, rimColor: 0xa8ecff, flat: true, depthWrite: false })),
    bits = k.swarm(34, looks.atom(0x7cc0ff, 0.6))
  water.castShadow = false
  water.renderOrder = 2
  return {
    group: k.group,
    sky: { top: '#1d5a74', mid: '#143242', low: '#0c161d', glow: '#7fe0ff' }, fog: [16, 32], key: 0xb4ccd4, fill: 0x6fb4cc,
    shots: [[0, [0, 2.5, 0], 9.2, 0.17, 0.24], [15, [0, 2.5, 0], 9.2, 0.17, 0.24]],
    tags: [
      { text: '가림막', at: [-2.1, TH + 0.25, 0.1], from: 0, to: 15 },
      { text: '약액', at: [0, 4.05, 0.1], from: 0, to: 15 },
    ],
    step(s) {
      const d = grow(s),
        side = d * 0.92
      cut(d, side)
      const p = new T.Shape(),
        top = 4.35
      p.moveTo(-W, TH + 0.5)
      p.lineTo(-OPEN, TH + 0.5)
      p.lineTo(-OPEN, TH)
      p.lineTo(-OPEN - side, TH)
      p.absellipse(-OPEN, TH, side, d, Math.PI, 1.5 * Math.PI, false, 0)
      p.lineTo(OPEN, TH - d)
      p.absellipse(OPEN, TH, side, d, -Math.PI / 2, 0, false, 0)
      p.lineTo(OPEN, TH)
      p.lineTo(OPEN, TH + 0.5)
      p.lineTo(W, TH + 0.5)
      p.lineTo(W, top)
      p.lineTo(-W, top)
      p.closePath()
      water.geometry.dispose()
      water.geometry = new T.ExtrudeGeometry(p, { depth: DEEP, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -DEEP + 0.01)
      /* 녹아 나온 알갱이는 사방에서 떨어져 나와요 */
      for (let i = 0; i < 34; i++) {
        const v = (s * 0.3 + h(i)) % 1,
          a = Math.PI * (1.02 + 0.96 * h(i, 1)),
          ex = Math.cos(a) * (OPEN + side * 0.96),
          ey = TH + Math.sin(a) * d * 0.96,
          u = E(v, 0, 1)
        bits.set(i, mix(ex, ex * 0.25 + 0.5 * Math.sin(i), u), mix(Math.min(ey, TH - 0.12), 4.1, u), 0.03 - h(i, 2) * 0.9, 0.055 * Math.min(1, v * 6, (1 - v) * 5) * (1 - E(s, 4.1, 4.5)))
      }
      bits.done()
    },
  }
}
/* ── 가스 비교 ── 벽 모양을 함수로 받아서 홈을 파고, 옆벽 보호막도 그 모양을 따라가요 */
type Bulge = (v: number) => number
const N = 44
const side = (d: number, w: Bulge, inset = 0, bottom = 0) =>
  Array.from({ length: N + 1 }, (_, i) => {
    const v = i / N
    return [Math.max(0.06, OPEN + w(v) - inset), TH - (d - bottom) * v] as const
  })
function trench(k: Kit, mat: T.Material) {
  const mesh = k.put(new T.BufferGeometry(), mat)
  for (const e of [-1, 1]) k.block(e * (OPEN + W / 2), TH, -DEEP / 2, W, 0.5, DEEP, looks.resist(), 0.07)
  return (d: number, w: Bulge) => {
    const r = side(d, w),
      s = new T.Shape()
    s.moveTo(-W, -4)
    s.lineTo(W, -4)
    s.lineTo(W, TH)
    for (const [x, y] of r) s.lineTo(x, y)
    for (const [x, y] of [...r].reverse()) s.lineTo(-x, y)
    s.lineTo(-W, TH)
    s.closePath()
    mesh.geometry.dispose()
    mesh.geometry = new T.ExtrudeGeometry(s, { depth: DEEP, bevelEnabled: false }).translate(0, 0, -DEEP)
  }
}
/* 옆벽과 바닥에 붙은 보호막. 앞 단면이 잘 보이게 아주 조금 앞으로 나와요 */
function lining(k: Kit, mat: T.Material) {
  const mesh = k.put(new T.BufferGeometry(), mat)
  return (d: number, w: Bulge, t: number, floor: number) => {
    const a = side(d, w),
      b = side(d, w, t, floor),
      s = new T.Shape()
    s.moveTo(a[0][0], a[0][1])
    for (const [x, y] of a) s.lineTo(x, y)
    for (const [x, y] of [...a].reverse()) s.lineTo(-x, y)
    for (const [x, y] of b) s.lineTo(-x, y)
    for (const [x, y] of [...b].reverse()) s.lineTo(x, y)
    s.closePath()
    mesh.geometry.dispose()
    mesh.geometry = new T.ExtrudeGeometry(s, { depth: DEEP, bevelEnabled: false }).translate(0, 0, -DEEP + 0.012)
  }
}
type Atom = [x: number, y: number, z: number, kind: number]
/* 떠다니는 분자. 모양은 실제 결합 순서를 따르고, 크기는 이해용이에요 */
function gas(k: Kit, models: Atom[][], kinds: [color: number, r: number][], places: [x: number, y: number, z: number, which: number][], size: number) {
  const max = places.length * Math.max(...models.map((m) => m.length)),
    balls = kinds.map(([c]) => k.swarm(max, looks.atom(c, 0.5))),
    e = new T.Euler(),
    v = new T.Vector3()
  return (s: number, on: number) => {
    const n = kinds.map(() => 0)
    places.forEach(([x, y, z, w], i) => {
      e.set(0.5 * Math.sin(s * 0.5 + i), i * 1.7 + s * 0.35, i * 0.9 + 0.3 * Math.sin(s * 0.6 + i * 2))
      for (const [ax, ay, az, kind] of models[w]) {
        v.set(ax, ay, az).applyEuler(e).multiplyScalar(size)
        balls[kind].set(n[kind]++, x + 0.08 * Math.sin(s * 0.7 + i) + v.x, y + 0.07 * Math.cos(s * 0.8 + i * 2) + v.y, z + v.z, kinds[kind][1] * size * on)
      }
    })
    balls.forEach((b, j) => {
      for (let i = n[j]; i < max; i++) b.set(i, 0, 0, 0, 0)
      b.done()
    })
  }
}
const SPOTS: [number, number, number, number][] = [[-2.35, 4.55, -0.5, 0], [-1.25, 5.25, -1.6, 1], [2.5, 4.5, -0.5, 1], [1.35, 5.35, -1.7, 0], [-4.1, 5.15, -1.5, 1], [4.1, 5.05, -1.4, 0]]
/* 이온은 아래로, 깎인 조각은 위로. 네 장면이 같이 써요 */
function beam(k: Kit, n = 6) {
  const ion = k.swarm(n, k.light(0xffa64d, 2.8)),
    tail = k.swarm(n, k.trail(0xff7a1e, 1.5), 'tail'),
    spot = k.lamp(0xff9a4a, 4)
  return (s: number, d: number, on: number, room: number) => {
    for (let i = 0; i < n; i++) {
      const v = (s * 0.8 + h(i)) % 1,
        x = (i / (n - 1) - 0.5) * room,
        r = 0.065 * on * Math.min(1, v * 8, (1 - v) * 12)
      ion.set(i, x, mix(5.2, TH - d + 0.1, v), -0.15 - h(i, 2) * 0.6, r)
      tail.set(i, x, mix(5.2, TH - d + 0.1, v), -0.15 - h(i, 2) * 0.6, r * 0.85, r ? 0.8 : 0)
    }
    ion.done()
    tail.done()
    spot.position.set(0, TH - d + 0.5, 0.2)
    spot.intensity = 2.2 * on
  }
}
const stage = (k: Kit) => {
  for (let i = 0; i < 5; i++) k.puff(i % 2 ? 0x8a5cff : 0xb06bff, (i - 2) * 2.4, 6.1, -2.8, 7, 3.6, 0.3)
  const at: [number, [number, number, number], number, number, number] = [0, [0, 3.05, 0], 10.4, 0.17, 0.2]
  return { group: k.group, sky, fog: [16, 32] as [number, number], key: 0xb8b0cc, fill: 0x7f74c8, shots: [at, [15, ...at.slice(1)]] as World['shots'] }
}
const stop = (s: number) => 1 - E(s, 4.1, 4.5)
const silicon = () => glaze(0x7f90b0, { metalness: 0.3, roughness: 0.42, rim: 0.2, rimColor: 0xa9bde0 })
const GREEN = 0x3fd6a4
const SF6: Atom[] = [[0, 0, 0, 0], [1, 0, 0, 1], [-1, 0, 0, 1], [0, 1, 0, 1], [0, -1, 0, 1], [0, 0, 1, 1], [0, 0, -1, 1]]
/* SF₆만 쓰면: 불소가 사방으로 붙어서 옆벽도 깎여요 */
function sf6(): World {
  const k = kit(),
    cut = trench(k, silicon()),
    mol = gas(k, [SF6], [[0xf2cf4a, 0.62], [GREEN, 0.42]], SPOTS.map(([x, y, z]) => [x, y, z, 0]), 0.3),
    fire = beam(k, 5),
    f = k.swarm(30, looks.atom(GREEN, 0.55))
  return {
    ...stage(k),
    tags: [{ text: 'SF₆', at: [-2.35, 3.95, 0], from: 0, to: 15 }, { text: '불소', at: [0, 3.9, 0.1], from: 0, to: 15 }, { text: '언더컷', at: [1.75, 2.72, 0.1], from: 0, to: 15 }, { text: '실리콘', at: [-3.1, 1.2, 0.1], from: 0, to: 15 }],
    step(s) {
      const d = grow(s),
        on = stop(s),
        w: Bulge = (v) => d * 0.56 * Math.sqrt(Math.max(0, 1 - (v * 0.98) ** 2.6))
      cut(d, w)
      mol(s, 1)
      fire(s, d, on, 1.3)
      for (let i = 0; i < 30; i++) {
        const v = (s * 0.5 + h(i)) % 1,
          a = (h(i, 1) - 0.5) * 2,
          deep = 0.08 + 0.9 * h(i, 4),
          x = Math.sign(a) * (OPEN + w(deep) - 0.09) * Math.min(1, Math.abs(a) * 1.9),
          u = E(v, 0, 0.8)
        f.set(i, mix((h(i, 2) - 0.5) * 1.5, x, u), mix(4.6, Math.abs(a) > 0.53 ? TH - d * deep : TH - d + 0.1, u), 0.02 - h(i, 3) * 0.7, 0.085 * on * Math.min(1, v * 7, (1 - v) * 9))
      }
      f.done()
    },
  }
}
/* HBr·Cl₂: 옆으로 깎이는 속도가 느려서 벽이 곧아요 */
function hbr(): World {
  const k = kit(),
    cut = trench(k, silicon()),
    film = lining(k, glaze(0xf0b48a, { roughness: 0.45, flat: true })),
    mol = gas(k, [[[0, 0, 0, 0], [0.82, 0, 0, 1]], [[-0.48, 0, 0, 2], [0.48, 0, 0, 2]]], [[0xc8553d, 0.74], [0xf4f6fa, 0.36], [0xb9e04c, 0.58]], SPOTS, 0.34),
    fire = beam(k, 7),
    bits = k.swarm(16, looks.atom(0xa9b8d4, 0.45))
  return {
    ...stage(k),
    tags: [{ text: 'HBr', at: [-2.35, 4.0, 0], from: 0, to: 15 }, { text: 'Cl₂', at: [2.5, 3.95, 0], from: 0, to: 15 }, { text: '곧은 벽', at: [1.75, 2.2, 0.1], from: 0, to: 15 }, { text: '실리콘', at: [-3.1, 1.2, 0.1], from: 0, to: 15 }],
    step(s) {
      const d = grow(s),
        on = stop(s)
      cut(d, () => 0)
      film(d, () => 0, 0.055, 0.018)
      mol(s, 1)
      fire(s, d, on, 1.4)
      for (let i = 0; i < 16; i++) {
        const v = (s * 0.42 + h(i, 3)) % 1
        bits.set(i, (h(i, 4) - 0.5) * (1.2 + 1.8 * v), mix(TH - d + 0.1, 5.3, v), 0.05 - h(i, 5) * 0.9, 0.08 * on * Math.min(1, v * 7) * (1 - v * v))
      }
      bits.done()
    },
  }
}
const quarter = (i: number) => (i * Math.PI) / 2 + Math.PI / 4
/* 고리 모양 탄소 넷에 불소 여덟 */
const C4F8: Atom[] = [0, 1, 2, 3].flatMap((i) => {
  const c = Math.cos(quarter(i)), n = Math.sin(quarter(i))
  return [[c * 0.72, n * 0.72, 0, 0], [c * 1.2, n * 1.2, 0.56, 1], [c * 1.2, n * 1.2, -0.56, 1]] as Atom[]
})
/* 지그재그 사슬 모양 탄소 넷에 불소 여섯 */
const C4F6: Atom[] = [
  [-1.25, -0.25, 0, 0], [-0.45, 0.25, 0, 0], [0.45, -0.25, 0, 0], [1.25, 0.25, 0, 0],
  [-1.3, -1, 0, 1], [-1.95, 0.15, 0, 1], [-0.42, 1, 0, 1], [0.42, -1, 0, 1], [1.3, 1, 0, 1], [1.95, -0.15, 0, 1],
]
const oxide = () => glaze(0x5f9fdc, { roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.3, rim: 0.3, rimColor: 0xa5d2ff })
const FILM = 0xffc14d
function carbon(model: Atom[], t: number, w: (d: number) => Bulge, floor: number, where: number, name: string, gasName: string): World {
  const k = kit(),
    cut = trench(k, oxide()),
    film = lining(k, glaze(FILM, { roughness: 0.45, flat: true })),
    mol = gas(k, [model], [[0x39414f, 0.5], [GREEN, 0.4]], SPOTS.map(([x, y, z]) => [x, y, z, 0]), 0.27),
    fire = beam(k, 7)
  return {
    ...stage(k),
    tags: [{ text: gasName, at: [-2.35, 3.9, 0], from: 0, to: 15 }, { text: name, at: [1.75, where, 0.1], from: 0, to: 15 }, { text: '산화막', at: [-3.1, 1.2, 0.1], from: 0, to: 15 }],
    step(s) {
      const d = grow(s),
        q = Math.min(1, s / 4.2)
      cut(d, w(d))
      film(d, w(d), t * (0.3 + 0.7 * q), floor * q)
      mol(s, 1)
      fire(s, d, stop(s), 1.1)
    },
  }
}
const c4f8 = () => carbon(C4F8, 0.07, (d) => (v) => 0.17 * d * Math.exp(-(((v - 0.42) / 0.24) ** 2)), 0.02, 2.2, '얇은 보호막', 'C₄F₈')
const c4f6 = () => carbon(C4F6, 0.2, () => () => 0, 0.16, 2.2, '두꺼운 보호막', 'C₄F₆')
/* ── 감광막 없애기 ── 식각이 끝난 구멍에서 시작해요. 태우면 위에서부터 얇아지고, 약액은 모서리부터 둥글게 녹여요 */
const RESIST = 0.62
function done(k: Kit) {
  const mesh = k.put(new T.BufferGeometry(), oxide()),
    coat = [-1, 1].map(() => k.put(new T.BufferGeometry(), looks.resist())),
    s = new T.Shape()
  k.put(new T.BoxGeometry(2 * W, 4, DEEP), looks.silicon(), 0, TH - FULL - 2, -DEEP / 2)
  s.moveTo(-W, TH - FULL - 0.01)
  s.lineTo(-OPEN, TH - FULL - 0.01)
  s.lineTo(-OPEN, TH)
  s.lineTo(-W, TH)
  s.closePath()
  const r = new T.Shape(s.getPoints().map((p) => new T.Vector2(-p.x, p.y)).reverse()),
    opt = { depth: DEEP, bevelEnabled: false }
  mesh.geometry = new T.ExtrudeGeometry([s, r], opt).translate(0, 0, -DEEP)
  /* left: 남은 두께(0~1), back: 모서리가 물러난 정도 */
  return (left: number, back: number) =>
    coat.forEach((m, i) => {
      const e = i ? 1 : -1,
        t = Math.max(0.0001, RESIST * left),
        b = Math.min(t * 0.98, 0.06 + back)
      const q = new T.Shape()
      q.moveTo(OPEN + back * 1.4, TH)
      q.lineTo(W, TH)
      q.lineTo(W, TH + t)
      q.lineTo(OPEN + back * 1.4 + b, TH + t)
      q.quadraticCurveTo(OPEN + back * 1.4, TH + t, OPEN + back * 1.4, TH + t - b)
      q.closePath()
      m.visible = left > 0.02
      m.geometry.dispose()
      const g = new T.ExtrudeGeometry(q, { depth: DEEP, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, -DEEP + 0.006)
      if (e < 0) g.applyMatrix4(new T.Matrix4().makeRotationY(Math.PI)).translate(0, 0, -DEEP + 0.012)
      m.geometry = g
    })
}
/* 벽과 바닥에 남은 찌꺼기 */
const CRUMB = Array.from({ length: 26 }, (_, i) => {
  const a = h(i, 7),
    low = a > 0.62,
    x = low ? (h(i, 8) - 0.5) * 1.7 : (h(i, 9) > 0.5 ? 1 : -1) * (OPEN - 0.03)
  return [x, low ? TH - FULL + 0.05 : TH - FULL * (0.15 + 0.8 * h(i, 8)), 0.02 - h(i, 10) * 0.7, 0.05 + 0.05 * h(i, 11)] as const
})
const shot2: [number, [number, number, number], number, number, number] = [0, [0, 2.75, 0], 9.4, 0.17, 0.24]
function ash(): World {
  const k = kit(),
    coat = done(k),
    crumb = k.swarm(CRUMB.length, looks.atom(FILM, 0.6)),
    O = 0xff6b5a,
    ox = k.swarm(40, looks.atom(O, 0.6)),
    co = [k.swarm(22, looks.atom(0x39414f, 0.5)), k.swarm(44, looks.atom(O, 0.5))]
  for (let i = 0; i < 5; i++) k.puff(i % 2 ? 0x8a5cff : 0xff8a9a, (i - 2) * 2.4, 6.1, -2.5, 7, 3.6, 0.3)
  return {
    ...stage(k),
    shots: [shot2, [15, ...shot2.slice(1)]] as World['shots'],
    tags: [{ text: '산소', at: [0, 4.6, 0.1], from: 0, to: 15 }, { text: '찌꺼기', at: [1.6, 1.9, 0.1], from: 0, to: 15 }, { text: '산화막', at: [-2.9, 2, 0.1], from: 0, to: 15 }],
    step(s) {
      const u = Math.min(1, Math.max(0, s - 0.3) / 4.2),
        left = 1 - u,
        y = TH + RESIST * left,
        on = 1 - E(s, 4.4, 4.9)
      coat(left, 0)
      CRUMB.forEach(([x, cy, z, r], i) => crumb.set(i, x, cy, z, r))
      crumb.done()
      for (let i = 0; i < 40; i++) {
        const v = (s * 0.55 + h(i)) % 1,
          x = (((i * 0.618) % 1) - 0.5) * 8.4,
          land = Math.abs(x) > OPEN ? y + 0.06 : TH - 0.4
        ox.set(i, x + 0.1 * Math.sin(s * 2 + i), mix(5.9, land, v), 0.05 - h(i, 2) * 1.2, 0.08 * Math.min(1, v * 7, (1 - v) * 9) * (0.45 + 0.55 * on))
      }
      ox.done()
      /* 탄소와 산소가 만나 기체(CO₂)로 날아가요 */
      for (let i = 0; i < 22; i++) {
        const v = (s * 0.4 + h(i, 3)) % 1,
          x = (i % 2 ? 1 : -1) * (OPEN + 0.25 + 3 * ((i * 0.618) % 1)),
          z = 0.05 - ((i * 0.382 + 0.2) % 1),
          cy = mix(y + 0.05, 6, v),
          r = on * Math.min(1, v * 7, (1 - v) * 5),
          a = s * 1.1 + i
        co[0].set(i, x, cy, z, 0.085 * r)
        for (const e of [0, 1]) co[1].set(i * 2 + e, x + (e ? 1 : -1) * 0.13 * Math.cos(a), cy + (e ? 1 : -1) * 0.13 * Math.sin(a), z, 0.066 * r)
      }
      co.forEach((c) => c.done())
    },
  }
}
function soak(): World {
  const k = kit(),
    coat = done(k),
    crumb = k.swarm(CRUMB.length, looks.atom(FILM, 0.6)),
    bits = k.swarm(46, looks.atom(0xe04a72, 0.5)),
    water = k.put(new T.BoxGeometry(2 * W, 5.2 - (TH - FULL), DEEP), glaze(0x39b6d8, { transparent: true, opacity: 0.3, roughness: 0.04, rim: 0.5, rimColor: 0xa8ecff, flat: true, depthWrite: false }), 0, (5.2 + TH - FULL) / 2, -DEEP / 2 + 0.03)
  water.castShadow = false
  water.renderOrder = 2
  return {
    group: k.group,
    sky: { top: '#1d5a74', mid: '#143242', low: '#0c161d', glow: '#7fe0ff' }, fog: [16, 32], key: 0xb4ccd4, fill: 0x6fb4cc,
    shots: [shot2, [15, ...shot2.slice(1)]] as World['shots'],
    tags: [{ text: '약액', at: [0, 4.6, 0.1], from: 0, to: 15 }, { text: '산화막', at: [-2.9, 2, 0.1], from: 0, to: 15 }],
    step(s) {
      const u = Math.min(1, Math.max(0, s - 0.3) / 4.2),
        on = 1 - E(s, 4.4, 4.9)
      coat(1 - u, u * 0.5)
      CRUMB.forEach(([x, cy, z, r], i) => {
        const gone = E(s, 0.8 + 2.6 * h(i, 12), 1.8 + 2.6 * h(i, 12))
        crumb.set(i, x * (1 - 0.4 * gone), cy + 0.7 * gone, z, r * (1 - gone))
      })
      crumb.done()
      for (let i = 0; i < 46; i++) {
        const v = (s * 0.32 + h(i, 3)) % 1,
          x = (i % 2 ? 1 : -1) * (OPEN + 0.1 + 3.2 * ((i * 0.618) % 1))
        bits.set(i, x + 0.3 * Math.sin(v * 4 + i), mix(TH + RESIST * (1 - u), 5, v), 0.05 - h(i, 5), 0.075 * on * Math.min(1, v * 7) * (1 - v))
      }
      bits.done()
    },
  }
}
export const makers: (() => World)[] = [icp, ccp, dry, wet, sf6, hbr, c4f8, c4f6, ash, soak]
export const tagsOf = (w: World): Tag[] => w.tags
