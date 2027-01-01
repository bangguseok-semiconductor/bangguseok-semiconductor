import * as T from 'three'
import { E, clamp, glaze, h, holed, kit, looks, mix, type V3, type World } from './kit.ts'
/* 식각: 반응 입자가 붙고 → 이온이 때리고 → 조각이 날아가요.
   실리콘 구멍 바닥을 원자로 채워서, 맞은 자리의 원자가 정말로 떨어져 나가요 */
export function etching(): World {
  const k = kit(),
    TH = 2.1,
    MASK = 0.5,
    R = 0.82,
    GAP = 3.1,
    SP = 0.285,
    LAYERS = 8
  const fronts = [-GAP, 0, GAP]
  const spots: [number, number, number][] = []
  for (let r = 0; r < 5; r++) for (let i = -5; i <= 5; i++) spots.push([i * GAP + (r % 2 ? GAP / 2 : 0), r * 2.5, R])
  const W = 18,
    DEEP = 16
  /* 이 장면의 주인공이라 다른 장면의 실리콘보다 조금 밝게 */
  const si = () => glaze(0x8796b2, { metalness: 0.35, roughness: 0.4, rim: 0.2, rimColor: 0xa9bde0 })
  k.put(new T.BoxGeometry(2 * W, 8, DEEP), si(), 0, -4, -DEEP / 2)
  k.plate(holed(W, DEEP, spots), 0, TH, si(), 0)
  k.plate(holed(W, DEEP, spots), TH, MASK, looks.resist(), 0.07)
  /* 구멍 속에 아직 남은 실리콘 */
  const half = new T.Shape()
  half.absarc(0, 0, R + 0.03, 0, Math.PI, false)
  half.closePath()
  const body = new T.ExtrudeGeometry(half, { depth: 1, bevelEnabled: false, curveSegments: 40 })
  body.rotateX(-Math.PI / 2)
  const ox = si(),
    plugs = spots.map(([x, d]) => {
      const m = d === 0 ? k.put(body, ox, x, 0, 0.004) : k.put(new T.CylinderGeometry(R - 0.004, R - 0.004, 1, 40).translate(0, 0.5, 0), ox, x, 0, -d)
      return m
    })
  /* 앞줄 세 구멍의 원자. 한 층을 네 무리로 나누고, 무리마다 이온 하나가 맡아요 */
  type Atom = { hole: number; x: number; y: number; z: number; t: number; id: number }
  const atoms: Atom[] = []
  const hits: { hole: number; x: number; y: number; z: number; t: number }[] = []
  /* 가까이 볼 때는 천천히, 멀리서 볼 때는 빠르게 */
  const when = (e: number) => (e < 7 ? 5.5 + e * 0.68 : 10.1 + (e - 7) * 0.148)
  for (let l = 0; l < LAYERS; l++) {
    const y = TH - SP * 0.45 - l * (TH / LAYERS),
      ring: [number, number][] = []
    for (let a = -3; a <= 3; a++)
      for (let b = 0; b <= 3; b++) {
        const x = (a + (b % 2 ? 0.5 : 0)) * SP,
          z = -b * SP * 0.87 - 0.1
        if (Math.hypot(x, z) < R - 0.1) ring.push([x, z])
      }
    for (const hole of [0, 1, 2]) {
      const order = [2, 0, 3, 1]
      for (let q = 0; q < 4; q++) {
        const e = l * 4 + order.indexOf(q),
          t = when(e) + (hole === 1 ? 0 : hole ? 0.24 : -0.2)
        const mine = ring.filter(([x, z]) => Math.min(3, Math.floor(((x + R) / (2 * R)) * 4)) === q)
        if (!mine.length) continue
        mine.forEach(([x, z]) => atoms.push({ hole, x: fronts[hole] + x, y, z, t, id: atoms.length }))
        hits.push({ hole, x: fronts[hole] + mine.reduce((m, p) => m + p[0], 0) / mine.length, y: y + 0.1, z: mine.reduce((m, p) => m + p[1], 0) / mine.length, t })
      }
    }
  }
  const grains = k.swarm(atoms.length, looks.atom(0xa9b8d4, 0.35)),
    fluor = k.swarm(atoms.length, looks.atom(0x1fd1b2, 0.9)),
    ion = k.swarm(hits.length, k.light(0xff9a3c, 3.2)),
    streak = k.swarm(hits.length, k.trail(0xff7a1e, 1.5), 'tail'),
    burst = k.swarm(hits.length, k.light(0xffb061, 0.8, { transparent: true, opacity: 0.12, blending: T.AdditiveBlending, depthWrite: false })),
    flash = k.lamp(0xff9a4a, 5)
  /* 가운데 가스 분자 하나가 주인공이고, 나머지는 뒤에서 흐리게 */
  const mol = Array.from({ length: 9 }, (_, i) => ({ x: i ? (i - 4.5) * 1.75 + (h(i) - 0.5) : 0, y: i ? 4.3 + h(i, 1) * 1.3 : 4.35, z: i ? -1.2 - h(i, 2) * 3.5 : 0.2, t: i ? 1.2 + h(i, 3) * 1.8 : 1.9 })),
    core = k.swarm(mol.length, looks.atom(0xf2cf4a, 0.5)),
    arms = k.swarm(mol.length * 6, looks.atom(0x1fd1b2, 0.9)),
    bonds = k.swarm(mol.length * 6, looks.steel(), 'rod'),
    hero = k.swarm(1, k.light(0xff9a3c, 3)),
    halo = k.puff(0xff8a2e, 0, 0, 0, 1.6, 1.6, 0)
  const dirs: V3[] = [
    /* 육불화황(SF₆): 가운데 황 하나에 불소 여섯 */
    [0.87, 0.28, 0.4], [-0.87, -0.28, -0.4], [-0.35, 0.28, 0.89], [0.35, -0.28, -0.89], [0, 1, 0], [0, -1, 0],
  ]
  const clouds = Array.from({ length: 7 }, (_, i) => k.puff(i % 2 ? 0x8a5cff : 0xb06bff, (i - 3) * 2.6, 6 + h(i) * 1.1, -3 - h(i, 1) * 3, 9, 4.6, 0.3))
  return {
    group: k.group,
    sky: { top: '#3a2470', mid: '#1d1838', low: '#0e1018', glow: '#8b5cff' },
    fog: [11, 26],
    key: 0xd9ccff,
    fill: 0x8f7bff,
    shots: [
      [0, [0, 3.5, 0], 8.2, 0.16, 0.06],
      [4.2, [0, 3.2, 0], 7.6, 0.08, 0.08],
      [5.9, [0, 2.15, -0.1], 4.6, 0.12, 0.42],
      [9.4, [0, 1.95, -0.1], 4.2, -0.06, 0.4],
      [11, [0, 1.5, 0], 8.6, -0.1, 0.17],
      [15, [0, 1.35, 0], 8, 0.02, 0.15],
    ],
    tags: [
      { text: '가스', at: [0, 4.75, 0.2], from: 0, to: 1.9, line: 1 },
      { text: '불소 입자', at: [1.55, 4.55, 0.4], from: 2.6, to: 5 },
      { text: '이온', at: [-1.15, 4.0, 0.3], from: 2.9, to: 5 },
      { text: '감광막', at: [-1.15, TH + 0.25, 0.1], from: 6, to: 9.6 },
      { text: '실리콘', at: [0, 1.25, 0.1], from: 6, to: 9.6 },
      { text: '감광막 · 남아요', at: [1.55, TH + 0.25, 0.1], from: 10.8, to: 15 },
      { text: '구멍이 생겨요', at: [0, 0.95, 0.1], from: 12.6, to: 15 },
    ],
    step(s) {
      /* 지금까지 사라진 층만큼 속이 내려가요 */
      let bright = 0
      const gone = [0, 0, 0]
      hits.forEach((e, i) => {
        if (s > e.t) gone[e.hole] += 1 / 4
        const u = clamp((s - (e.t - 0.42)) / 0.42),
          on = u > 0 && u < 1,
          top = e.y + 4.6,
          y = mix(top, e.y, u * u * 0.4 + u * 0.6)
        ion.set(i, e.x, y, e.z, on ? 0.075 : 0)
        streak.set(i, e.x, y, e.z, on ? 0.065 : 0, 1.9)
        const f = (s - e.t) / 0.34
        burst.set(i, e.x, e.y, e.z, f > 0 && f < 1 ? 0.08 + 0.3 * Math.sqrt(f) * (1 - f) * 2 : 0)
        if (e.hole === 1 && f > -0.2 && f < 1.4) {
          const b = f < 0 ? 0 : Math.exp(-f * 2.6)
          if (b > bright) {
            bright = b
            flash.position.set(e.x, e.y + 0.35, e.z + 0.3)
          }
        }
      })
      flash.intensity = 4.5 * bright
      ion.done()
      streak.done()
      burst.done()
      const STEP = TH / LAYERS
      plugs.forEach((p, i) => {
        const [x, d] = spots[i],
          hole = d === 0 ? fronts.indexOf(x) : -1,
          lay = hole >= 0 ? gone[hole] : LAYERS * E(s, 5.4, 14.4)
        const y = hole >= 0 ? TH - (Math.floor(lay + 1e-6) + 0.66) * STEP - 0.34 * STEP * (lay % 1) : TH - lay * STEP
        p.visible = y > 0.01
        p.scale.y = Math.max(0.01, y)
      })
      for (const a of atoms) {
        const u = clamp((s - a.t) / 1.5),
          go = u > 0,
          /* 떨어진 조각은 살짝 튄 뒤 펌프 쪽으로 떠올라요 */
          fx = a.x + (h(a.id) - 0.5) * 2.6 * u * u + 0.16 * Math.sin(u * 7 + a.id),
          fy = a.y + (4.6 + 1.6 * h(a.id, 6)) * u * (0.5 + 0.5 * u),
          fz = a.z + (0.2 + 0.7 * h(a.id, 1)) * u,
          /* 빠르게 깎일 때는 절반쯤만 날려서 어지럽지 않게 */
          few = a.t > 10 && h(a.id, 7) > 0.42,
          keep = u >= 1 ? 0 : 1 - E(u, few ? 0.02 : 0.72, few ? 0.16 : 1)
        /* 겉에 드러난 층만 보여요 */
        const shown = gone[a.hole] >= Math.round((TH - a.y) / STEP - 0.4) - 0.02 || go
        grains.set(a.id, go ? fx : a.x, go ? fy : a.y, go ? fz : a.z, shown ? 0.155 * keep * (1 - 0.35 * u) : 0)
        /* 반응 입자는 맞기 전에 먼저 와서 붙어요 */
        const slow = a.t < 10,
          t1 = slow ? Math.max(3.4, a.t - 1.1 - h(a.id, 2) * 1.2) : a.t - 0.3,
          v = clamp((s - t1) / (slow ? 1.1 : 0.25)),
          ang = a.id * 2.4,
          ox2 = a.x + 0.06 * Math.cos(ang),
          oy = a.y + 0.19,
          oz = a.z + 0.06 * Math.sin(ang)
        fluor.set(
          a.id,
          go ? fx + 0.14 * Math.cos(ang + s * 5) : mix(a.x + (h(a.id, 3) - 0.5) * 1.1, ox2, E(v, 0, 1)),
          go ? fy + 0.14 * Math.sin(ang + s * 5) : mix(a.y + 2.1 + h(a.id, 4), oy, E(v, 0, 1)),
          go ? fz : mix(a.z * 0.6, oz, E(v, 0, 1)),
          v > 0 ? 0.095 * keep * Math.min(1, v * 5) : 0,
        )
      }
      grains.done()
      fluor.done()
      mol.forEach((m, i) => {
        const open = E(s, m.t, m.t + 1.1),
          big = i ? 0.8 : 1.15,
          fade = 1 - E(s, 4.6, 5.5),
          x = m.x + 0.1 * Math.sin(s * 0.9 + i * 2),
          y = m.y + 0.08 * Math.cos(s * 1.1 + i)
        core.set(i, x, y, m.z, 0.24 * big * fade)
        dirs.forEach((d, j) => {
          const turn = s * 0.5 + i,
            c = Math.cos(turn),
            n = Math.sin(turn),
            q = big * (0.44 + open * (0.85 + 0.4 * h(i, 5 + j))),
            dx = d[0] * c + d[2] * n,
            dz = d[2] * c - d[0] * n,
            ax = x + dx * q,
            ay = y + d[1] * q - open * 0.35 * h(i, 9 + j),
            az = m.z + dz * q
          arms.set(6 * i + j, ax, ay, az, 0.17 * big * fade)
          bonds.link(6 * i + j, x, y, m.z, ax, ay, az, open < 0.12 ? 0.045 * big * fade : 0)
        })
      })
      core.done()
      arms.done()
      bonds.done()
      /* 전자를 잃고 이온이 된 하나 */
      const born = E(s, 2.5, 3.1) * (1 - E(s, 4.7, 5.2)),
        iy = 3.65 + 0.06 * Math.sin(s * 3) - 2.2 * E(s, 4.5, 5.2)
      hero.set(0, -0.75, iy, 0.45, 0.15 * born)
      halo.position.set(-0.75, iy, 0.45)
      halo.material.opacity = (0.85 + 0.1 * Math.sin(s * 9)) * born
      hero.done()
      clouds.forEach((c, i) => {
        c.position.x = (i - 3) * 2.6 + 0.6 * Math.sin(s * 0.35 + i * 1.7)
        c.material.opacity = (0.24 + 0.1 * Math.sin(s * 0.9 + i * 2.1)) * E(s, 0.2, 1.6)
      })
    },
  }
}
