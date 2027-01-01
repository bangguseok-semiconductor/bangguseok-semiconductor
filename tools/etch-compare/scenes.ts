/* 식각 비교 그림 네 개: ICP · CCP · 건식 · 습식.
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
  waferTop = () => glaze(0x2c4a7c, { metalness: 0.35, roughness: 0.3, rim: 0.35, rimColor: 0x8fb4f0, flat: true }),
  waferCut = () => glaze(0x6f8fc4, { metalness: 0.2, roughness: 0.4, flat: true })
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
  const cu = copper()
  /* 위쪽 전극판. 작은 구멍으로 가스도 나와요 */
  half(k, [0, 2.5, 1.95, 2.55], cu)
  for (let i = -5; i <= 5; i++) k.block(i * 0.42, 1.95, 0.006, 0.07, 0.6, 0.012, glaze(0x5b2c10, { roughness: 1, flat: true }), 0.005)
  half(k, [0, 0.35, 2.55, 3.05], wall(), cutFace())
  half(k, [0, 2.45, -0.75, -0.08], cu)
  half(k, [0, 1.6, -0.9, -0.75], glaze(0xe9eef6, { roughness: 0.4, flat: true }))
  half(k, [2.1, 2.5, -0.08, 0.12], ringy(), cutFace())
  half(k, [0, 2.02, -0.06, 0.02], waferTop(), waferCut())
  half(k, [0, 2.02, 0.02, 0.12], glaze(0x4f9be0, { roughness: 0.25, rim: 0.4, rimColor: 0x9ad2ff, flat: true }), glaze(0x7cc4ff, { roughness: 0.35, flat: true }), 0.01)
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
/* 건식과 습식: 같은 막, 같은 가림막, 같은 깊이. 옆으로 깎이는지만 달라요 */
const W = 12, TH = 3, OPEN = 0.95, DEEP = 9, FULL = 1.75
function film(k: Kit) {
  const mat = glaze(0x5f9fdc, { roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.3, rim: 0.3, rimColor: 0xa5d2ff }),
    mesh = k.put(new T.BufferGeometry(), mat)
  k.put(new T.BoxGeometry(2 * W, 4, DEEP), looks.silicon(), 0, -6, -DEEP / 2)
  for (const e of [-1, 1]) k.block(e * (OPEN + W / 2), TH, -DEEP / 2, W, 0.5, DEEP, looks.resist(), 0.07)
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
export const makers: (() => World)[] = [icp, ccp, dry, wet]
export const tagsOf = (w: World): Tag[] => w.tags
