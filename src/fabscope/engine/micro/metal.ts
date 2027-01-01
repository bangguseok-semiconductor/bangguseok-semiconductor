import * as T from 'three'
import { E, clamp, glaze, h, kit, looks, mix, type V3, type World } from './kit.ts'
/* 5. 넘친 구리를 갈아 홈 안에만 남겨요. 옆에서 본 단면으로 패드 · 알갱이 · 구리를 한눈에 */
export function polish(): World {
  const k = kit(),
    W = 17,
    DEEP = 14,
    PITCH = 3.1,
    GW = 1.25,
    TH = 1.5,
    N = 5,
    cu = looks.copper(),
    ox = looks.oxide()
  k.put(new T.BoxGeometry(2 * W, 8, DEEP), looks.silicon(), 0, -4.5, -DEEP / 2)
  k.block(0, -0.5, -DEEP / 2, 2 * W, 0.56, DEEP, ox, 0.01)
  for (let i = -N; i <= N; i++) {
    k.block(i * PITCH, 0.05, -DEEP / 2, GW + 0.02, TH - 0.056, DEEP - 0.01, cu, 0.01)
    k.block((i + 0.5) * PITCH, 0, -DEEP / 2, PITCH - GW, TH, DEEP, ox, 0.035)
  }
  /* 울퉁불퉁한 구리 윗면. 높은 곳부터 깎여요 */
  const dip = (x: number) => (((((x + PITCH / 2) % PITCH) + PITCH) % PITCH) - PITCH / 2) / 0.62,
    wave = (x: number) => 0.98 - 0.46 * Math.exp(-(dip(x) * dip(x))) + 0.03 * Math.sin(x * 3.1)
  const sheet = (m: T.Material, nx: number) => {
    const g = new T.BufferGeometry(),
      row = nx + 1,
      /* 앞면 아래 · 앞면 위 · 윗면 앞 · 윗면 뒤 */
      p = new Float32Array(row * 4 * 3),
      n = new Float32Array(row * 4 * 3),
      uv = new Float32Array(row * 4 * 2),
      idx: number[] = []
    for (let i = 0; i < nx; i++)
      for (const r of [0, 2]) {
        const a = r * row + i,
          b = a + row
        idx.push(a, a + 1, b, a + 1, b + 1, b)
      }
    g.setIndex(idx)
    g.setAttribute('position', new T.BufferAttribute(p, 3))
    g.setAttribute('normal', new T.BufferAttribute(n, 3))
    g.setAttribute('uv', new T.BufferAttribute(uv, 2))
    const o = k.put(g, m)
    o.frustumCulled = false
    const shape = (low: (x: number) => number, high: (x: number) => number) => {
      for (let i = 0; i <= nx; i++) {
        const x = (i / nx - 0.5) * 2 * 11,
          y0 = low(x),
          y1 = high(x),
          d = (high(x + 0.02) - high(x - 0.02)) / 0.04,
          l = Math.hypot(d, 1)
        const ys = [y0, y1, y1, y1],
          zs = [0, 0, 0, -DEEP]
        for (let r = 0; r < 4; r++) {
          const q = r * row + i
          p.set([x, ys[r], zs[r]], q * 3)
          n.set(r < 2 ? [0, 0, 1] : [-d / l, 1 / l, 0], q * 3)
          uv.set([x, r < 2 ? ys[r] : zs[r]], q * 2)
        }
      }
      for (const a of ['position', 'normal', 'uv']) g.attributes[a].needsUpdate = true
    }
    return { mesh: o, shape }
  }
  const body = sheet(cu, 260),
    skin = sheet(glaze(0x58d3b6, { transparent: true, opacity: 0.85, roughness: 0.4, rim: 0.4, rimColor: 0x9ff0dc, flat: true }), 260),
    wet = sheet(glaze(0x8fdcff, { transparent: true, opacity: 0.22, roughness: 0.1, rim: 0.3, rimColor: 0xcdf0ff, flat: true, depthWrite: false }), 200)
  wet.mesh.castShadow = false
  skin.mesh.castShadow = false
  const foam = glaze(0xe2dccd, { roughness: 1, flat: true }),
    pad = k.block(0, 0, -DEEP / 2, 24, 1.5, DEEP, foam, 0.04),
    BUMP = 150,
    bump = k.swarm(BUMP, foam, 'plain'),
    pore = k.swarm(54, k.light(0xa59e8f, 0.8)),
    G = 46,
    grit = k.swarm(G, looks.atom(0xdfe6f2, 0.25)),
    chip = k.swarm(G, looks.copper(), 'plain')
  /* 가까이 볼 때는 조금씩, 물러서면 끝까지 */
  const level = (s: number) => mix(mix(1.02, 0.66, E(s, 5.6, 9.6)), -0.02, E(s, 9.6, 12.3)),
    height = (s: number) => {
      const cap = level(s)
      return (x: number) => TH - 0.02 + Math.max(0, Math.min(wave(x), cap) + 0.02)
    },
    softly = (s: number) => E(s, 4.9, 6) * (1 - E(s, 11.6, 12.2)),
    along = (s: number) => Math.max(0, s - 3.4) * 1.15
  const ball = (i: number, s: number): V3 => {
    const x = ((((h(i, 7) * 18 + along(s) * 0.6) % 18) + 18) % 18) - 9
    return [x, height(s)(x) + 0.075 * softly(s) + 0.13, -0.02 - h(i, 8) * 2.6]
  }
  /* 가까이 보는 동안 화면 왼쪽을 지나는 앞쪽 알갱이 하나를 골라 이름을 붙여요 */
  let HERO = 0,
    best = 9
  for (let i = 0; i < G; i++) {
    const p = ball(i, 8.4),
      miss = Math.abs(p[0] - 1.4) + -p[2] * 0.8
    if (miss < best) [HERO, best] = [i, miss]
  }
  return {
    group: k.group,
    sky: { top: '#54708c', mid: '#2a3a4c', low: '#121a23', glow: '#b5dcff' },
    fog: [12, 26],
    key: 0xf3f8ff,
    fill: 0xbfd9ff,
    shots: [
      [0, [0, 1.4, 0], 8.6, 0.26, 0.2],
      [4.3, [0, 1.6, 0], 8, 0.16, 0.14],
      [6, [PITCH / 2, 2.15, 0], 4.6, 0.08, 0.045],
      [9.3, [PITCH / 2, 2.0, 0], 4.4, -0.04, 0.045],
      [11.4, [0, 1.5, 0], 8, -0.12, 0.12],
      [13.2, [0, 1.1, -0.4], 8.4, -0.2, 0.34],
      [15, [0, 1.1, -0.4], 8, -0.12, 0.36],
    ],
    tags: [
      { text: '넘친 구리', at: [PITCH / 2, TH + 0.55, 0.1], from: 0.4, to: 4.6 },
      { text: '홈', at: [0, 0.75, 0.1], from: 0.4, to: 4.6 },
      { text: '패드', at: [PITCH / 2 + 1.3, 2.95, 0.1], from: 6, to: 9.8 },
      { text: '하얀 알갱이', at: (s) => { const p = ball(HERO, s); return [p[0], p[1] + 0.13, p[2]] }, from: 7.3, to: 9.5, line: 1 },
      { text: '무르게 변한 겉', at: (s) => [PITCH / 2 + 0.75, height(s)(PITCH / 2 + 0.75) + 0.02, 0.02], from: 6, to: 9.8, line: -1 },
      { text: '구리 선', at: [0, 0.8, 0.1], from: 13, to: 15 },
      { text: '절연막', at: [PITCH / 2, 0.8, 0.1], from: 13, to: 15 },
    ],
    step(s) {
      const cap = level(s),
        top = height(s),
        peak = TH + Math.max(0, Math.min(1, cap)),
        down = E(s, 4.2, 5.4) * (1 - E(s, 12.4, 13.6)),
        py = mix(7.5, peak + 0.33, down),
        run = along(s),
        soft = softly(s)
      body.shape(() => TH - 0.03, top)
      body.mesh.visible = cap > 0
      skin.mesh.visible = soft > 0.02 && cap > 0.01
      if (skin.mesh.visible) skin.shape(top, (x) => top(x) + 0.075 * soft)
      wet.mesh.visible = down > 0.9
      if (wet.mesh.visible) wet.shape((x) => top(x) + 0.075 * soft, () => py)
      pad.visible = down > 0.01
      bump.o.visible = pore.o.visible = pad.visible
      pad.position.y = py + 0.75
      for (let i = 0; i < BUMP; i++) {
        const x = ((((h(i) * 20 + run) % 20) + 20) % 20) - 10
        bump.set(i, x, py + 0.06, -0.55 - h(i, 1) * 5, 0.34 + 0.12 * h(i, 2), 0.15 + 0.1 * h(i, 3))
      }
      bump.done()
      for (let i = 0; i < 54; i++) {
        const x = ((((h(i, 4) * 20 + run) % 20) + 20) % 20) - 10
        pore.set(i, x, py + 0.3 + h(i, 5) * 0.95, -0.055 * (0.9 + 0.1), 0.06 + 0.1 * h(i, 6))
      }
      pore.done()
      for (let i = 0; i < G; i++) {
        const [x, y, z] = ball(i, s),
          on = E(s, 5, 5.6) * (1 - E(s, 12.2, 12.8)),
          ride = wave(x) >= cap && cap > 0 ? 1 : 0
        grit.set(i, x, y, z, 0.13 * on)
        /* 튀어나온 곳을 지날 때만 구리 조각을 물고 가요 */
        const a = run * 5 + i
        chip.set(i, x + 0.15 * Math.cos(a), y + 0.15 * Math.sin(a), z + 0.05, 0.055 * on * ride)
      }
      grit.done()
      chip.done()
    },
  }
}
/* 칩 겉면의 촘촘한 회로 무늬 */
function etched(base: string, line: string, lit: string) {
  const n = 1024,
    c = document.createElement('canvas')
  c.width = c.height = n
  const g = c.getContext('2d')!
  g.fillStyle = base
  g.fillRect(0, 0, n, n)
  let r = 11
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(rnd() * 15) * 64 + 8,
      y = Math.floor(rnd() * 15) * 64 + 8,
      w = (1 + Math.floor(rnd() * 3)) * 64 - 16,
      t = (1 + Math.floor(rnd() * 3)) * 64 - 16
    g.strokeStyle = line
    g.lineWidth = 2
    g.globalAlpha = 0.55
    if (rnd() < 0.5) for (let j = 6; j < t; j += 9) { g.beginPath(); g.moveTo(x, y + j); g.lineTo(x + w, y + j); g.stroke() }
    else for (let j = 6; j < w; j += 9) { g.beginPath(); g.moveTo(x + j, y); g.lineTo(x + j, y + t); g.stroke() }
    g.globalAlpha = 0.9
    g.strokeStyle = lit
    g.strokeRect(x - 4, y - 4, w + 8, t + 8)
  }
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
/* 6. 바늘로 신호를 보내고 답을 받아요 */
export function probe(): World {
  const k = kit(),
    NEXT = 7.4,
    PX = 1.35,
    chipMat = () => {
      const m = glaze(0xffffff, { metalness: 0.3, roughness: 0.55, flat: true })
      m.map = etched('#243347', '#56749a', '#3c5474')
      m.emissive.set(0x000000)
      return m
    },
    dies = [chipMat(), chipMat()]
  k.put(new T.BoxGeometry(40, 8, 16), looks.silicon(), 3, -4.16, -4)
  for (const i of [-2, -1, 0, 1, 2])
    for (const j of [0, 1]) {
      const mine = j === 0 && (i === 0 || i === 1) ? dies[i] : undefined
      k.block(i * NEXT, -0.2, -0.9 - j * 5.6, 6.7, 0.2, 5, mine ?? (dies[2] ??= chipMat()), 0.04)
    }
  const metal = glaze(0xd3dbe5, { metalness: 0.5, roughness: 0.42 }),
    wire = (i: number) => {
      const m = glaze(0xffc873, { metalness: 0.85, roughness: 0.3, flat: true })
      m.emissive.set(i ? 0xff3b2e : 0xff9a3c)
      m.emissiveIntensity = 0
      return m
    },
    gold = [wire(0), wire(1)]
  const BACK = -2.2,
    FRONT = 0.35
  ;[0, NEXT].forEach((x, d) => {
    for (const e of [-1, 1]) {
      k.block(x + e * PX, 0, FRONT, 0.95, 0.07, 0.95, metal, 0.03)
      k.block(x + e * PX, 0, (FRONT + BACK) / 2 - 0.2, 0.13, 0.05, FRONT - BACK - 0.4, gold[d], 0.02)
    }
    if (!d) k.block(x, 0, BACK, 2 * PX + 0.13, 0.05, 0.13, gold[0], 0.02)
    else for (const e of [-1, 1]) k.block(x + e * (PX - 0.42), 0, BACK, 0.97, 0.05, 0.13, gold[1], 0.02)
  })
  /* 끊어진 자리 */
  const scar = k.swarm(7, glaze(0x39271f, { roughness: 1 }), 'plain'),
    alarm = k.lamp(0xff3b2e, 4),
    halo = k.puff(0xff4a3a, NEXT, 0.1, BACK, 1.6, 1.6, 0)
  for (let i = 0; i < 7; i++) scar.set(i, NEXT + (h(i) - 0.5) * 0.55, 0.02, BACK + (h(i, 1) - 0.5) * 0.22, 0.05 + 0.04 * h(i, 2), 0.03)
  scar.done()
  alarm.position.set(NEXT, 0.7, BACK + 0.3)
  const steel = looks.steel(),
    needle = [-1, 1].map((e) => {
      const g = new T.Group(),
        pts = [0.035, 0.055, 0.1, 0.13, 0.13].map((r, i) => new T.Vector2(r, [0, 0.16, 1, 2, 9][i])),
        m = new T.Mesh(new T.LatheGeometry([new T.Vector2(0, 0), ...pts], 28), steel)
      m.castShadow = true
      m.rotation.set(0.2, 0, -e * 0.42)
      g.add(m)
      k.group.add(g)
      return g
    })
  const P = 9,
    send = k.swarm(P, k.light(0xff9a3c, 3)),
    reply = k.swarm(P, k.light(0x35f0c0, 2.2)),
    follow = [k.lamp(0xff9a3c, 3.2), k.lamp(0x35f0c0, 3.2)]
  const trail = (cx: number): V3[] => [
    [cx - PX - 1.9, 4.3, FRONT + 0.85],
    [cx - PX, 0.16, FRONT],
    [cx - PX, 0.13, BACK],
    [cx + PX, 0.13, BACK],
    [cx + PX, 0.16, FRONT],
    [cx + PX + 1.9, 4.3, FRONT + 0.85],
  ]
  const along = (pts: V3[], u: number): V3 => {
    const len = pts.slice(1).map((p, i) => Math.hypot(...p.map((n, j) => n - pts[i][j])))
    let d = clamp(u) * len.reduce((a, b) => a + b, 0)
    for (let i = 0; i < len.length; i++) {
      if (d <= len[i]) return pts[i].map((n, j) => mix(n, pts[i + 1][j], d / len[i])) as V3
      d -= len[i]
    }
    return pts[pts.length - 1]
  }
  return {
    group: k.group,
    sky: { top: '#2b4a6b', mid: '#172534', low: '#0c1219', glow: '#7fc0ff' },
    fog: [13, 28],
    key: 0xeaf4ff,
    fill: 0x8fc2ff,
    shots: [
      [0, [-0.3, 1, 0], 8, 0.3, 0.36],
      [3, [-1, 0.5, 0.2], 4.6, 0.24, 0.3],
      [4.6, [-1, 0.5, 0.2], 4.4, 0.18, 0.3],
      [6.3, [0, 0.7, -0.6], 7.4, 0.06, 0.56],
      [9.6, [0, 0.7, -0.6], 7.2, -0.06, 0.56],
      [11.2, [NEXT, 0.7, -0.7], 7.4, 0.08, 0.58],
      [15, [NEXT, 0.5, -1], 6, -0.02, 0.6],
    ],
    tags: [
      { text: '바늘', at: [-PX - 0.9, 1.1, 0.7], from: 1.6, to: 4.8 },
      { text: '금속 패드', at: [-PX + 0.2, 0.1, FRONT + 0.75], from: 1.6, to: 4.8 },
      { text: '신호', at: [-PX - 0.75, 1, 0.6], from: 6, to: 9.6 },
      { text: '회로', at: [0, 0.2, BACK - 0.45], from: 6, to: 9.6 },
      { text: '답', at: [PX + 0.75, 1, 0.6], from: 6.6, to: 9.6 },
      { text: '끊긴 곳', at: [NEXT, 0.25, BACK - 0.5], from: 12.2, to: 15 },
      { text: '답이 없어요', at: [NEXT + PX + 0.3, 1.1, 0.5], from: 12.8, to: 15 },
    ],
    step(s) {
      const go = E(s, 9.9, 11.2),
        cx = NEXT * go,
        up = 1.5 * (1 - E(s, 0.8, 3) + E(s, 9.5, 10.1) - E(s, 10.9, 11.7)),
        slide = 0.09 * (E(s, 2.9, 3.4) - E(s, 9.5, 10) + E(s, 11.6, 11.9))
      needle.forEach((g, i) => g.position.set(cx + (i ? 1 : -1) * (PX - slide), 0.07 + Math.max(0, up), FRONT))
      const path = trail(cx),
        a = E(s, 5, 5.4) * (1 - E(s, 9.2, 9.6)),
        b = E(s, 11.8, 12.2)
      let lead = 0
      const near: [number, V3][] = []
      for (let i = 0; i < P; i++) {
        const u = (((s - 5) * 0.28 + i / P) % 1 + 1) % 1,
          p = along(path, u),
          /* 불량 칩에서는 끊긴 곳까지만 가요 */
          on = a > 0.5 || (b > 0.5 && u < 0.462),
          r = on ? 0.085 : 0
        send.set(i, ...p, u < 0.5 ? r : 0)
        reply.set(i, ...p, u >= 0.5 && a > 0.5 ? r : 0)
        if (on && u > 0.24 && u < 0.76) near.push([u, p])
        lead = Math.max(lead, on ? 1 : 0)
      }
      send.done()
      reply.done()
      follow.forEach((l, i) => {
        const q = near.find(([u]) => (i ? u >= 0.5 : u < 0.5))
        l.intensity = q ? 1.3 : 0
        if (q) l.position.set(q[1][0], q[1][1] + 0.35, q[1][2])
      })
      gold[0].emissiveIntensity = 0.35 * a
      gold[1].emissiveIntensity = 0
      dies[0].emissive.set(0x1fbf7a).multiplyScalar(0.28 * E(s, 8.2, 9.2))
      dies[1].emissive.set(0xe0382c).multiplyScalar(0.3 * E(s, 12.8, 13.8))
      const beat = b * (0.55 + 0.45 * Math.sin(s * 6))
      alarm.intensity = 2 * beat
      halo.material.opacity = 0.8 * beat
    },
  }
}
/* 7. 칩을 기판에 붙이고 가는 선으로 이어요 */
export function pack(): World {
  const k = kit(),
    board = glaze(0xffffff, { roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4, flat: true })
  board.map = etched('#1d6b50', '#2c8a69', '#237a5b')
  board.map.repeat.set(2, 1.4)
  board.map.wrapS = board.map.wrapT = T.RepeatWrapping
  k.block(0, -0.7, -3, 26, 0.7, 13, board, 0.05)
  const gold = looks.gold(),
    CW = 4.6,
    CD = 3.4,
    CT = 0.5,
    Z0 = -0.3,
    PZ = [-1.3, -0.65, 0, 0.65, 1.3],
    FAR = 3.5,
    NEAR = CW / 2 - 0.3
  for (const e of [-1, 1]) PZ.forEach((z) => k.block(e * FAR, 0, Z0 + z, 0.85, 0.05, 0.36, gold, 0.02))
  const top = glaze(0xffffff, { metalness: 0.4, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.15, flat: true })
  top.map = etched('#2c3d55', '#6686ad', '#465f80')
  const side = glaze(0x3b4758, { metalness: 0.5, roughness: 0.28 }),
    chip = new T.Group(),
    add = (g: T.BufferGeometry, m: T.Material | T.Material[], x: number, y: number, z: number) => {
      const o = new T.Mesh(g, m)
      o.position.set(x, y, z)
      o.castShadow = o.receiveShadow = true
      chip.add(o)
    }
  add(new T.BoxGeometry(CW, CT, CD), [side, side, top, side, side, side], 0, CT / 2, 0)
  for (const e of [-1, 1]) PZ.forEach((z) => add(new T.BoxGeometry(0.32, 0.03, 0.3), gold, e * NEAR, CT + 0.015, z))
  k.group.add(chip)
  const resin = glaze(0xffa63f, { roughness: 0.18, clearcoat: 1, rim: 0.6, rimColor: 0xffd59a, transparent: true, opacity: 0.94 }),
    glue = k.block(0, 0, Z0, 1, 1, 1, resin, 0.3),
    tool = new T.Group(),
    cup = new T.Mesh(new T.CylinderGeometry(0.75, 1.05, 0.55, 40), glaze(0x23282f, { roughness: 0.7 })),
    arm = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 8, 40), looks.steel())
  cup.position.y = 0.275
  arm.position.y = 4.5
  cup.castShadow = arm.castShadow = true
  tool.add(cup, arm)
  k.group.add(tool)
  const THIN = 0.13,
    ball = k.swarm(10, gold),
    lines = [-1, 1].flatMap((e, a) =>
      PZ.map((z, j) => {
        const y = THIN + CT + 0.06,
          c = new T.CatmullRomCurve3([new T.Vector3(e * NEAR, y, Z0 + z), new T.Vector3(e * (NEAR + 0.06), y + 0.62, Z0 + z), new T.Vector3(e * (NEAR + 0.75), y + 0.62, Z0 + z), new T.Vector3(e * (FAR - 0.05), 0.07, Z0 + z)]),
          g = new T.TubeGeometry(c, 56, 0.036, 12)
        k.put(g, gold)
        return { g, e, z, y, all: g.index!.count, t: 10.6 + j * 0.62 + a * 0.3 }
      }),
    ),
    tip = k.swarm(2, k.light(0xfff1c9, 2.4))
  return {
    group: k.group,
    sky: { top: '#66788c', mid: '#323e4b', low: '#151b22', glow: '#ffe3ba' },
    fog: [13, 28],
    key: 0xfff6ea,
    fill: 0xcfe0f5,
    shots: [
      [0, [0, 1.3, 0], 9.4, 0.42, 0.3],
      [4.3, [0, 0.9, 0], 8.6, 0.34, 0.28],
      [6, [1.7, 0.35, 1.2], 4, 0.42, 0.14],
      [9.2, [1.7, 0.3, 1.2], 3.8, 0.3, 0.14],
      [11, [0.9, 0.5, 0], 7.4, 0.34, 0.44],
      [15, [0.7, 0.4, 0], 7, 0.16, 0.46],
    ],
    tags: [
      { text: '칩', at: (s) => [-1.3, mix(3.1, 0.6, E(s, 0.8, 4.4)) , 1.5], from: 0.6, to: 4.8 },
      { text: '기판', at: [2.5, 0.05, 1.5], from: 0.6, to: 4.8 },
      { text: '접착층', at: [2.3, 0.05, 1.5], from: 6, to: 9.6, line: -1 },
      { text: '가는 금속 선', at: [2.95, 1.5, 0.2], from: 11.4, to: 15 },
    ],
    step(s) {
      const down = E(s, 0.6, 4.6),
        press = E(s, 5.6, 8.4),
        t = mix(0.3, THIN, press),
        y = mix(2.9, 0.01, down),
        x = mix(-0.7, 0, E(s, 0.4, 2.8))
      /* 눌리면서 가장자리로 살짝 밀려 나와요 */
      glue.scale.set(mix(CW - 0.25, CW + 0.34, press), t, mix(CD - 0.25, CD + 0.34, press))
      glue.position.set(x, y + t / 2, Z0)
      resin.emissive.set(0xff6a1a)
      resin.emissiveIntensity = 0.55 * E(s, 7, 8.6) * (1 - E(s, 9.6, 11))
      chip.position.set(x, y + t, Z0)
      tool.position.set(x, y + t + CT + 7 * E(s, 9.2, 10.6), Z0)
      tool.visible = s < 10.6
      let n = 0
      lines.forEach((l, i) => {
        const u = clamp((s - l.t) / 0.75)
        l.g.setDrawRange(0, Math.floor((l.all / 72) * u) * 72)
        ball.set(i, l.e * NEAR, l.y, Z0 + l.z, u > 0 ? 0.085 : 0, 0.06)
        if (u > 0 && u < 1 && n < 2) {
          const c = (l.g.parameters as unknown as { path: T.Curve<T.Vector3> }).path.getPointAt(u)
          tip.set(n++, c.x, c.y, c.z, 0.06)
        }
      })
      while (n < 2) tip.set(n++, 0, 0, 0, 0)
      tip.done()
      ball.done()
    },
  }
}
