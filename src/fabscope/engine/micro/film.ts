import * as T from 'three'
import { E, clamp, glaze, h, kit, looks, mix, type V3, type World } from './kit.ts'
/* 2. 빛을 받은 감광막만 현상액에 녹아요 */
export function photo(): World {
  const k = kit(),
    W = 18,
    DEEP = 14,
    PITCH = 1.7,
    GW = 0.85,
    TH = 1,
    N = 8
  k.put(new T.BoxGeometry(2 * W, 8, DEEP), looks.silicon(), 0, -4.8, -DEEP / 2)
  k.block(0, -0.8, -DEEP / 2, 2 * W, 0.8, DEEP, looks.silicon(), 0.01)
  const keep = looks.resist(),
    hit = looks.resist(),
    was = hit.color.clone(),
    lit = new T.Color(0xff9db0),
    gone: T.Mesh[] = []
  for (let i = -N; i <= N; i++) {
    gone.push(k.block(i * PITCH, 0, -DEEP / 2, GW + 0.012, TH - 0.006, DEEP - 0.01, hit, 0.008))
    k.block((i + 0.5) * PITCH, 0, -DEEP / 2, PITCH - GW, TH, DEEP, keep, 0.06)
  }
  /* 그림판 → 렌즈 → 감광막: 위에서 넓고 아래에서 좁아져요 */
  const MY = 5.3,
    BIG = 1.75,
    air = k.light(0x8f6bff, 0.55, { transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }),
    rig = new T.Group()
  k.group.add(rig)
  for (let i = -2; i <= 2; i++) {
    const a = GW / 2,
      x = i * PITCH,
      s = new T.Shape([new T.Vector2(x - a, TH), new T.Vector2(x + a, TH), new T.Vector2((x + a) * BIG, MY), new T.Vector2((x - a) * BIG, MY)]),
      g = new T.ShapeGeometry(s)
    /* 얇은 빛을 몇 겹 겹쳐서 빛줄기처럼 */
    for (let j = 0; j < 5; j++) {
      const m = new T.Mesh(g, air)
      m.position.z = -0.1 - j * 0.6
      m.userData.air = true
      k.group.add(m)
    }
  }
  const chrome = glaze(0x20262f, { metalness: 0.8, roughness: 0.3 })
  for (let i = -2; i <= 1; i++) {
    const m = new T.Mesh(new T.BoxGeometry((PITCH - GW) * BIG, 0.1, 3.2), chrome)
    m.position.set((i + 0.5) * PITCH * BIG, MY, -1.4)
    rig.add(m)
  }
  for (const e of [-1, 1]) {
    const m = new T.Mesh(new T.BoxGeometry(2.6, 0.1, 3.2), chrome)
    m.position.set(e * ((2 * PITCH + GW / 2) * BIG + 1.3), MY, -1.4)
    rig.add(m)
  }
  const pane = new T.Mesh(new T.BoxGeometry(14, 0.16, 3.2), glaze(0xbfe4ff, { transparent: true, opacity: 0.22, roughness: 0.06, rim: 0.5, rimColor: 0xbfe4ff, flat: true }))
  pane.position.set(0, MY + 0.14, -1.4)
  rig.add(pane)
  const lens = new T.Mesh(new T.SphereGeometry(1, 48, 32), glaze(0xa9dcff, { transparent: true, opacity: 0.3, roughness: 0.03, clearcoat: 1, rim: 1.1, rimColor: 0xc9ecff, flat: true, depthWrite: false }))
  lens.scale.set(4.3, 0.62, 2.4)
  lens.position.set(0, 3.1, -1.4)
  rig.add(lens)
  const wet = k.block(0, 0, -DEEP / 2 + 0.03, 2 * W, 1, DEEP, glaze(0x3fb4ff, { transparent: true, opacity: 0.34, roughness: 0.05, rim: 0.7, rimColor: 0x9fe0ff, flat: true, depthWrite: false }), 0.02)
  wet.castShadow = false
  const bits = k.swarm(130, looks.atom(0xff8ba3, 0.6), 'plain'),
    rain = k.swarm(60, k.light(0xb69bff, 2.2)),
    spark = k.lamp(0x8f6bff, 7)
  spark.position.set(0, 2.4, 1)
  return {
    group: k.group,
    sky: { top: '#4a3f3a', mid: '#2a2529', low: '#121218', glow: '#ffc878' },
    fog: [12, 26],
    key: 0xffe7c2,
    fill: 0xffb870,
    shots: [
      [0, [0, 2.7, -0.6], 11, 0.28, 0.09],
      [4.3, [0, 2.7, -0.6], 10.4, 0.18, 0.09],
      [6, [0, 0.9, 0], 5, 0.16, 0.24],
      [9.3, [0, 0.8, 0], 4.8, -0.02, 0.22],
      [11, [0, 0.7, 0], 7, -0.14, 0.3],
      [15, [0, 0.55, 0], 6.6, 0.06, 0.34],
    ],
    tags: [
      { text: '회로 그림판', at: [-1.49, MY - 0.05, 0.3], from: 0.4, to: 4.4 },
      { text: '렌즈 · 그림을 줄여요', at: [2.4, 3.1, 0.6], from: 1.2, to: 4.5 },
      { text: '감광막', at: [2.55, 0.5, 0.1], from: 0.4, to: 4.8 },
      { text: '빛을 받은 곳', at: [0, 0.5, 0.1], from: 6, to: 9.8 },
      { text: '가려진 곳', at: [PITCH / 2, TH, -0.3], from: 6, to: 9.6, line: 1 },
      { text: '현상액', at: [-1.9, 1.45, 0.1], from: 10.6, to: 12.8 },
      { text: '남은 감광막이 가림막이 돼요', at: [PITCH / 2, 0.5, 0.1], from: 13.4, to: 15 },
    ],
    step(s) {
      const on = E(s, 0.6, 1.8) * (1 - E(s, 9.3, 10)),
        up = E(s, 9.3, 10.6)
      air.opacity = 0.2 * on
      spark.intensity = 9 * on
      rig.position.y = up * 7
      rig.visible = up < 1
      hit.color.lerpColors(was, lit, E(s, 4.8, 9))
      hit.emissive.set(0xff5a86)
      hit.emissiveIntensity = 0.38 * E(s, 4.8, 9)
      const melt = E(s, 11.2, 13.3)
      gone.forEach((m) => {
        m.visible = melt < 0.995
        m.scale.y = Math.max(0.01, 1 - melt)
        m.position.y = ((TH - 0.006) * m.scale.y) / 2
      })
      const level = 1.55 * E(s, 10.1, 11) * (1 - E(s, 13.2, 14.1))
      wet.visible = level > 0.02
      wet.scale.y = Math.max(0.01, level)
      wet.position.y = level / 2 + 0.01
      for (let i = 0; i < 130; i++) {
        const t0 = 11.2 + h(i) * 1.9,
          u = clamp((s - t0) / 1.3),
          x0 = (Math.round((h(i, 1) - 0.5) * 8) + 0) * PITCH + (h(i, 2) - 0.5) * GW * 0.8
        bits.set(i, x0 + 0.5 * u * Math.sin(i), mix(TH * (1 - E(t0, 11.2, 13.3)), 1.35, E(u, 0, 0.8)), 0.06 - h(i, 3) * 4, u > 0 && u < 1 && level > 0.6 ? 0.075 * (1 - u) + 0.015 : 0)
      }
      bits.done()
      for (let i = 0; i < 60; i++) {
        const v = (s * 0.5 + h(i)) % 1,
          x = ((i % 5) - 2) * PITCH + (h(i, 1) - 0.5) * GW * 0.8,
          y = mix(MY, TH, v)
        rain.set(i, x * mix(1, BIG, (y - TH) / (MY - TH)), y, -0.1 - h(i, 2) * 2.3, 0.032 * on)
      }
      rain.done()
    },
  }
}
/* 4. 가스 조각이 내려앉아 한 층씩 쌓여요 */
export function deposit(): World {
  const k = kit(),
    W = 18,
    DEEP = 16,
    GAP = 0.4,
    NX = 31,
    NZ = 12,
    NY = 4,
    PER = NX * NZ
  k.put(new T.BoxGeometry(2 * W, 8, DEEP), looks.silicon(), 0, -4, -DEEP / 2)
  const skin = looks.atom(0x7f9bff, 0.55),
    film = k.swarm(PER * NY, skin, 'plain'),
    /* 멀리 있는 막은 한 덩어리로 */
    far = [k.block(0, 0, -DEEP / 2 - NZ * GAP * 0.86 - 0.1, 2 * W, 1, DEEP, glaze(0x8ba4f5, { rim: 0.4, rimColor: 0xa9bdff, roughness: 0.4 }), 0.05), ...[-1, 1].map((e) => k.block(e * (W / 2 + (NX * GAP) / 2 + 0.05), 0, -3, W, 1, 6, glaze(0x8ba4f5, { rim: 0.4, rimColor: 0xa9bdff, roughness: 0.4 }), 0.05))],
    M = 10,
    mol = Array.from({ length: M }, (_, i) => ({ x: i ? (i - 5) * 1.7 + (h(i) - 0.5) : 0, y: i ? 4 + h(i, 1) * 1.5 : 4.2, z: i ? -1.4 - h(i, 2) * 3 : 0.2, t: i ? 1.4 + h(i, 3) * 1.7 : 2 })),
    core = k.swarm(M, looks.atom(0x7f9bff, 0.7)),
    arms = k.swarm(M * 4, looks.atom(0xc9d2e2, 0.35)),
    bonds = k.swarm(M * 4, looks.steel(), 'rod'),
    ring = k.puff(0xb9c8ff, 0, 0, 0, 0.9, 0.9, 0),
    clouds = Array.from({ length: 7 }, (_, i) => k.puff(i % 2 ? 0x4f7bff : 0x8f6bff, (i - 3) * 2.7, 6 + h(i), -3 - h(i, 1) * 3, 9, 4.4, 0.3))
  const site = (id: number) => {
    const j = Math.floor(id / PER),
      n = id % PER,
      row = Math.floor(n / NX)
    return { j, x: ((n % NX) - (NX - 1) / 2) * GAP + (row % 2 ? GAP / 2 : 0) + (j % 2 ? GAP / 2 : 0), y: 0.18 + j * GAP * 0.82, z: -0.08 - row * GAP * 0.86 - (j % 2 ? GAP * 0.29 : 0) }
  }
  /* 첫 층은 천천히, 물러서면 빠르게 */
  const when = (id: number, j: number) => (j === 0 ? 4.9 + h(id) * 4.2 : 8 + (j - 1) * 1.75 + h(id) * 2)
  /* 가까이 볼 때의 주인공: 앞줄 가운데 */
  const star = (NX - 1) / 2,
    tStar = 6.1,
    dirs: V3[] = [
      [0.94, 0.33, 0], [-0.94, 0.33, 0], [0, -0.33, 0.94], [0, 0.6, -0.8],
    ]
  const fall = (s: number, id: number) => {
    const a = site(id),
      t0 = id === star ? tStar : when(id, a.j),
      long = id === star ? 2.2 : 1,
      u = clamp((s - t0) / long),
      land = clamp(u / 0.6),
      slip = 1 - E(u, 0.6, 1),
      off = id === star ? -1.15 : (h(id, 3) - 0.5) * 1.3
    return { u, x: a.x + slip * off, y: mix(a.y + 3.4, a.y + (id === star ? 0.3 : 0.1) * slip, land * (0.5 + 0.5 * land)), z: a.z + slip * (id === star ? 0.1 : (h(id, 4) - 0.5) * 0.5), t0, long }
  }
  /* 쪼개진 가스의 한 팔이 가 있는 곳 */
  const heart = (i: number, s: number): V3 => {
    const m = mol[i]
    return [m.x + 0.1 * Math.sin(s * 0.9 + i * 2), m.y + 0.08 * Math.cos(s * 1.1 + i) - E(s, m.t, m.t + 1.1) * 0.55 * E(s, m.t, 6), m.z]
  }
  const arm = (i: number, j: number, s: number): V3 => {
    const d = dirs[j],
      open = E(s, mol[i].t, mol[i].t + 1.1),
      a = s * 0.5 + i,
      q = (i ? 0.8 : 1.15) * (0.44 + open * (1 + 0.5 * h(i, 5 + j))),
      [x, y, z] = heart(i, s)
    return [x + (d[0] * Math.cos(a) + d[2] * Math.sin(a)) * q, y + d[1] * q + open * (0.5 + 0.9 * h(i, 9 + j)), z + (d[2] * Math.cos(a) - d[0] * Math.sin(a)) * q]
  }
  /* 이름을 붙일 조각: 설명판 아래에 머무는 것 */
  const FREE = [4, 2]
  return {
    group: k.group,
    sky: { top: '#26357c', mid: '#171d3c', low: '#0c0f18', glow: '#6f8dff' },
    fog: [11, 25],
    key: 0xd6e0ff,
    fill: 0x7f93ff,
    shots: [
      [0, [0, 3.2, 0], 8, 0.16, 0.06],
      [4.3, [0, 3, 0], 7.4, 0.08, 0.08],
      [6, [-0.2, 0.75, 0], 4.3, 0.12, 0.34],
      [9.3, [0, 0.6, 0], 4, -0.04, 0.32],
      [11, [0, 1, 0], 8.2, -0.12, 0.16],
      [15, [0, 0.95, 0], 7.6, 0.02, 0.16],
    ],
    tags: [
      { text: '재료 가스', at: [0, 3.7, 0.5], from: 0.3, to: 2.1, line: -1 },
      { text: '막이 될 조각', at: (s) => { const p = heart(0, s); return [p[0], p[1] - 0.3, p[2]] }, from: 2.9, to: 4.9, line: -1 },
      { text: '떨어져 나간 조각', at: (s) => { const p = arm(FREE[0], FREE[1], s); return [p[0], p[1] - 0.13, p[2]] }, from: 2.9, to: 4.9, line: -1 },
      { text: '자리를 찾아 붙어요', at: (s) => { const p = fall(s, star); return [p.x, p.y + 0.2, p.z] }, from: 7.5, to: 9.4, line: 1 },
      { text: '새로 쌓인 막', at: (s) => [1.9, 0.1 + 0.34 * mix(1, 4, E(s, 9, 14)) * 0.5, 0.25], from: 11, to: 15 },
      { text: '웨이퍼', at: [1.9, -0.75, 0.2], from: 11, to: 15 },
    ],
    step(s) {
      for (let id = 0; id < PER * NY; id++) {
        const p = fall(s, id)
        film.set(id, p.x, p.y, p.z, p.u > 0 ? mix(0.12, 0.215, E(p.u, 0.5, 0.9)) * Math.min(1, p.u * 8) : 0)
      }
      film.done()
      const thick = NY * GAP * 0.82 * E(s, 5, 14)
      far.forEach((m) => {
        m.visible = thick > 0.02
        m.scale.y = Math.max(0.01, thick)
        m.position.y = thick / 2
      })
      const p = fall(s, star),
        tap = E(p.u, 0.55, 0.64) * (1 - E(p.u, 0.64, 0.9)),
        lock = E(p.u, 0.94, 1) * (1 - E(s, tStar + 2.3, tStar + 3))
      ring.position.set(p.x, p.y + 0.12, p.z)
      ring.material.opacity = 0.9 * Math.max(0.75 * E(p.u, 0, 0.1) * (1 - E(p.u, 0.9, 1)), tap, lock)
      mol.forEach((m, i) => {
        const open = E(s, m.t, m.t + 1.1),
          big = i ? 0.8 : 1.15,
          fade = 1 - E(s, 4.7, 5.6),
          [x, y] = heart(i, s)
        core.set(i, x, y, m.z, 0.25 * big * fade)
        dirs.forEach((_, j) => {
          const [ax, ay, az] = arm(i, j, s)
          arms.set(4 * i + j, ax, ay, az, 0.15 * big * fade)
          bonds.link(4 * i + j, x, y, m.z, ax, ay, az, open < 0.12 ? 0.045 * big * fade : 0)
        })
      })
      core.done()
      arms.done()
      bonds.done()
      clouds.forEach((c, i) => {
        c.position.x = (i - 3) * 2.7 + 0.6 * Math.sin(s * 0.35 + i * 1.7)
        c.material.opacity = (0.22 + 0.1 * Math.sin(s * 0.9 + i * 2.1)) * E(s, 0.2, 1.6)
      })
    },
  }
}
