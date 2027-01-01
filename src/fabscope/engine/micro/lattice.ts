import * as T from 'three'
import { E, clamp, h, kit, looks, mix, type World } from './kit.ts'
/* 실리콘 결정은 원자 하나가 이웃 넷과 이어진 다이아몬드 모양이에요 */
type Site = { x: number; z: number; layer: number; id: number }
function diamond(nx: number, nz: number, layers: number, a: number) {
  const sites: Site[] = [],
    key = new Map<string, number>(),
    /* 한 층(a/4)마다 두 자리씩 [x, z] */
    plan = [
      [[0, 0], [0.5, 0.5]],
      [[0.25, 0.25], [0.75, 0.75]],
      [[0.5, 0], [0, 0.5]],
      [[0.75, 0.25], [0.25, 0.75]],
    ]
  for (let l = 0; l < layers; l++)
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++)
        for (const [u, v] of plan[l % 4]) {
          const gx = i + u,
            gz = j + v
          key.set([l, gx, gz].join(), sites.length)
          sites.push({ x: (gx - nx / 2) * a, z: -gz * a, layer: l, id: sites.length })
        }
  /* 바로 아래층에서 대각선으로 가장 가까운 둘과 이어요 */
  const bonds: [number, number][] = []
  for (let l = 0; l < layers - 1; l++)
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++)
        for (const [u, v] of plan[l % 4])
          for (const d of [[0.25, 0.25], [-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25]]) {
            const q = key.get([l + 1, i + u + d[0], j + v + d[1]].join())
            if (q !== undefined) bonds.push([key.get([l, i + u, j + v].join())!, q])
          }
  return { sites, bonds }
}
const A = 1.3,
  ST = A / 4
/* 0. 녹은 원자가 결정의 줄을 따라 붙어요 */
export function crystal(): World {
  const k = kit(),
    LAY = 21,
    { sites, bonds } = diamond(8, 3, LAY, A),
    solid = k.swarm(sites.length, looks.atom(0xffffff, 0.4), 'plain'),
    stick = k.swarm(bonds.length, looks.atom(0x9fb4cf, 0.1), 'rod'),
    N = 300,
    melt = k.swarm(N, (() => {
      const m = looks.atom(0xff7a2e, 0.8)
      m.emissive.set(0xff4a0c)
      m.emissiveIntensity = 0.75
      return m
    })(), 'plain'),
    ring = k.puff(0xffb061, 0, 0, 0, 1.5, 1.5, 0),
    heat = k.lamp(0xff6a20, 12)
  heat.position.set(0, -2.4, 2)
  heat.intensity = 40
  k.puff(0xff5a14, 0, -4.2, -2, 24, 8, 0.5)
  const cold = new T.Color(0xa9c0dc),
    warm = new T.Color(0xff8a3c),
    c = new T.Color()
  /* 가까이 볼 때 자리를 찾아가는 원자 하나 */
  const star = sites.filter((q) => q.layer === 7 && q.z > -0.7).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]
  const pos = new Float32Array(sites.length * 3)
  /* 몇 층까지 붙었는지 */
  const front = (s: number) => 5 + 3.4 * E(s, 3.5, 9.5) + 10.6 * E(s, 9.2, 15)
  const join = (q: Site, s: number) => clamp((front(s) - q.layer - h(q.id) * 0.8) / 0.9)
  const where = (q: Site, s: number) => {
    const e = E(join(q, s), 0, 1),
      free = 1 - e
    return [q.x + free * (h(q.id, 1) - 0.5) * 1.6 + 0.012 * Math.sin(s * 7 + q.id), mix(-0.9 - h(q.id, 2) * 0.7, (front(s) - q.layer - 0.9) * ST, e), q.z + free * (h(q.id, 3) - 0.5) * 0.8]
  }
  return {
    group: k.group,
    sky: { top: '#3a4a66', mid: '#2a1d22', low: '#3a1508', glow: '#7ea6d8' },
    fog: [10, 22],
    key: 0xe8f0ff,
    fill: 0xffa066,
    shots: [
      [0, [0, -0.5, 0], 8.4, 0.24, 0.02],
      [4.4, [0, -0.3, 0], 7.6, 0.16, 0.02],
      [6, [star.x, 0.25, star.z], 4.3, 0.1, 0.1],
      [9.4, [star.x, 0.35, star.z], 4, -0.08, 0.1],
      [11.2, [0, 1.5, -0.5], 9.6, -0.16, 0.04],
      [15, [0, 1.7, -0.5], 9, -0.02, 0.04],
    ],
    tags: [
      { text: '줄을 맞춘 결정', at: [1.8, 1.25, 0.2], from: 0.6, to: 5 },
      { text: '녹은 실리콘', at: [-1.7, -1.9, 0.2], from: 0.6, to: 5 },
      { text: '빈자리에 쏙', at: (s) => { const p = where(star, s); return [p[0], p[1] - 0.2, p[2]] }, from: 8.3, to: 9.7, line: -1 },
      { text: '끊기지 않는 한 덩어리', at: [0, 2.6, 0.4], from: 11, to: 15 },
    ],
    step(s) {
      const f = front(s)
      for (const q of sites) {
        const [x, y, z] = where(q, s),
          on = join(q, s)
        pos.set([x, y, z], q.id * 3)
        solid.set(q.id, x, y, z, on > 0 ? 0.185 * Math.min(1, on * 6) : 0)
        solid.tint(q.id, c.lerpColors(warm, cold, clamp((f - q.layer - 0.8) / 2.6)))
      }
      solid.done()
      bonds.forEach(([a, b], i) => {
        const on = E(f - sites[b].layer - 0.8, 0.9, 1.3),
          p = a * 3,
          q = b * 3
        stick.link(i, pos[p], pos[p + 1], pos[p + 2], pos[q], pos[q + 1], pos[q + 2], 0.045 * on)
      })
      stick.done()
      for (let i = 0; i < N; i++) {
        const a = s * (0.9 + 0.7 * h(i, 3)) + i * 1.7
        melt.set(i, (h(i) - 0.5) * 12 + 0.24 * Math.sin(a * 1.9), -0.55 - h(i, 1) * 3.6 + 0.16 * Math.cos(a * 1.6), 0.5 - h(i, 2) * 4 + 0.2 * Math.sin(a * 1.2), 0.185)
      }
      melt.done()
      const u = clamp((f - 7 - h(star.id) * 0.8) / 0.9),
        g = u > 0.55 && s < 9.4 ? E(u, 0.55, 1) * (1 - E(s, 8.4, 9.3)) : 0
      ring.position.set(pos[star.id * 3], pos[star.id * 3 + 1], pos[star.id * 3 + 2])
      ring.material.opacity = 0.9 * g
    },
  }
}
/* 1. 산소가 실리콘 사이사이로 들어가 산화막이 돼요 */
export function oxide(): World {
  const k = kit(),
    LAY = 15,
    { sites, bonds } = diamond(9, 2, LAY, A),
    GROW = 0.4,
    si = k.swarm(sites.length, looks.atom(0xffffff, 0.35), 'plain'),
    stick = k.swarm(bonds.length, looks.atom(0x9fb0c6, 0.1), 'rod'),
    /* 산화막에서는 실리콘과 실리콘 사이에 산소가 하나씩 끼어요 */
    mid = k.swarm(bonds.length, looks.atom(0x2f9bff, 0.9), 'plain'),
    N = 22,
    gas = k.swarm(2 * N, looks.atom(0x2f9bff, 1)),
    neck = k.swarm(N, looks.atom(0x2f9bff, 0.6), 'rod'),
    mark = k.block(0, -0.012, 0.35, 16, 0.024, 0.03, k.light(0xffd08a, 1.5, { transparent: true, opacity: 0 }), 0.01),
    ember = k.lamp(0xff7a3c, 16)
  mark.castShadow = false
  mark.userData.air = true
  ember.position.set(5, 5, 3)
  ember.intensity = 26
  const grey = new T.Color(0x7d8ca2),
    pale = new T.Color(0xa9bfda),
    c = new T.Color(),
    pos = new Float32Array(sites.length * 3)
  /* 처음엔 빨리, 두꺼워지면 천천히 */
  const grown = (s: number) => 6.6 * Math.sqrt(clamp((s - 4.7) / 10.1))
  const part = (g: number, l: number) => clamp(g - l)
  const rise = (g: number, l: number) => {
    let n = 0
    for (let m = l; m < LAY; m++) n += part(g, m)
    return n * GROW
  }
  return {
    group: k.group,
    sky: { top: '#6a2a14', mid: '#2e1614', low: '#120d12', glow: '#ff8a4a' },
    fog: [10, 22],
    key: 0xfff0e2,
    fill: 0xff9a66,
    shots: [
      [0, [0, 1, 0], 8, 0.24, 0.12],
      [4.2, [0, 0.7, 0], 7, 0.16, 0.14],
      [6, [0.2, 0.3, 0], 5.6, 0.14, 0.14],
      [9.4, [0.2, 0.3, 0], 5.2, -0.04, 0.1],
      [11.2, [0, -0.35, 0], 10.4, -0.1, 0.04],
      [15, [0, -0.35, 0], 10, 0.02, 0.04],
    ],
    tags: [
      { text: '산소', at: [-1.3, 2.2, 0.3], from: 0.5, to: 4.6 },
      { text: '실리콘', at: [1.6, -0.45, 0.3], from: 0.5, to: 4.6 },
      { text: '사이사이에 산소가 끼어요', at: (s) => [1.2, rise(grown(s), 1) * 0.55 + 0.1, 0.4], from: 6, to: 9.6 },
      { text: '산화막', at: (s) => [2.3, rise(grown(s), 0) * 0.62, 0.4], from: 10.8, to: 15 },
      { text: '원래 겉면', at: [-2.5, 0, 0.5], from: 10.8, to: 15 },
      { text: '아직 실리콘', at: [2.1, -2.6, 0.4], from: 10.8, to: 15 },
    ],
    step(s) {
      const g = grown(s),
        lifts = Array.from({ length: LAY }, (_, l) => rise(g, l))
      for (const q of sites) {
        const u = part(g, q.layer),
          x = q.x + u * (h(q.id, 1) - 0.5) * 0.3,
          y = -q.layer * ST - 0.16 + lifts[q.layer] + u * (h(q.id, 2) - 0.5) * 0.16,
          z = q.z + u * (h(q.id, 3) - 0.5) * 0.3
        pos.set([x, y, z], q.id * 3)
        si.set(q.id, x, y, z, 0.185)
        si.tint(q.id, c.lerpColors(grey, pale, u))
      }
      si.done()
      bonds.forEach(([a, b], i) => {
        const p = a * 3,
          q = b * 3,
          u = E(part(g, sites[a].layer), 0.2 + 0.4 * h(i), 0.6 + 0.4 * h(i))
        stick.link(i, pos[p], pos[p + 1], pos[p + 2], pos[q], pos[q + 1], pos[q + 2], 0.045)
        mid.set(i, (pos[p] + pos[q]) / 2 + 0.05 * u * Math.sin(i), (pos[p + 1] + pos[q + 1]) / 2, (pos[p + 2] + pos[q + 2]) / 2 + 0.06 * u, 0.125 * u)
      })
      stick.done()
      mid.done()
      const top = lifts[0] + 0.1,
        face = -g * ST + 0.1
      for (let i = 0; i < N; i++) {
        /* 셋 중 하나는 막을 지나 실리콘까지, 나머지는 겉에서 튕겨요 */
        const through = i % 3 === 0,
          P = through ? 4.2 : 3 + h(i, 4),
          v = (s / P + h(i)) % 1,
          x0 = (h(i, 1) - 0.5) * 7,
          z0 = 0.35 - h(i, 2) * 3,
          a = s * 2.4 + i * 2,
          y = through ? (v < 0.5 ? mix(5.4, top, v * 2) : mix(top, Math.min(face, top), (v - 0.5) * 2)) : top + 0.1 + 5 * Math.abs(2 * v - 1),
          x = x0 + 0.5 * Math.sin(v * 7 + i) * (through && v > 0.5 ? 0.5 : 1),
          r = 0.13 * (v < 0.06 ? v / 0.06 : v > 0.95 ? (1 - v) / 0.05 : 1),
          dx = r * Math.cos(a),
          dy = r * Math.sin(a)
        gas.set(2 * i, x + dx, y + dy, z0, r)
        gas.set(2 * i + 1, x - dx, y - dy, z0, r)
        neck.link(i, x + dx, y + dy, z0, x - dx, y - dy, z0, r * 0.45)
      }
      gas.done()
      neck.done()
      ;(mark.material as T.MeshBasicMaterial).opacity = 0.9 * E(s, 10.4, 11.4)
    },
  }
}
