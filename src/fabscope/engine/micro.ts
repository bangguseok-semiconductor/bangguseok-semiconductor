/* 운반 보기의 '크게 보기': 웨이퍼 한 조각을 원자·입자 크기로 들여다봐요.
   움직임은 모두 시각 s(0~15초)만의 함수라서, 멈추면 그대로 멈추고 언제 봐도 같아요.
   크기·색·개수는 이해를 돕기 위한 것이고, 모형은 모두 여기서 직접 만들어요 */
import * as T from 'three'
export type Tag = { text: string; at: [number, number, number]; from?: number; to?: number }
type World = { group: T.Group; step: (s: number) => void; tags: Tag[] }
const SI = 0x8d9aa9,
  OX = 0xd6e0e9,
  PR = 0xd98a9c,
  CU = 0xc97b45,
  ION = 0xf2862b,
  TEAL = 0x1f9d97,
  BLUE = 0x3a86d8,
  DUST = 0x6c7784
const W = 6,
  D = 2.6
const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n))
const E = (s: number, a: number, b: number) => {
  const u = clamp((s - a) / (b - a))
  return u * u * (3 - 2 * u)
}
const mix = (a: number, b: number, u: number) => a + (b - a) * u
/* 늘 같은 값이 나오고, 한쪽에 몰리지 않는 흩뿌리기 */
const STEPS = [0.61803, 0.75488, 0.56984, 0.8191, 0.67104, 0.54971, 0.85667, 0.73391, 0.62877, 0.79237, 0.58813, 0.70711]
const h = (i: number, n = 0) => {
  const v = (i + 1) * STEPS[n % STEPS.length] + n * 0.3719
  return v - Math.floor(v)
}
const unit = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 20, 14)
function kit() {
  const group = new T.Group(),
    dummy = new T.Object3D()
  const mat = (color: number, o: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, ...o })
  /** 밑면 y에 놓인 상자. size()로 높이를 바꿔요 */
  const slab = (x: number, y: number, z: number, w: number, t: number, d: number, color: number, o?: T.MeshStandardMaterialParameters) => {
    const m = new T.Mesh(unit, mat(color, o))
    const size = (t2: number, y2 = y) => {
      m.visible = t2 > 0.002
      m.scale.set(w, Math.max(0.002, t2), d)
      m.position.set(m.position.x, y2 + t2 / 2, m.position.z)
    }
    m.position.set(x, y, z)
    size(t)
    m.castShadow = m.receiveShadow = !o?.transparent
    group.add(m)
    return { m, size }
  }
  /** 같은 모양 여러 개를 한 번에. r이 0이면 숨겨요 */
  const swarm = (n: number, color: number, geo: T.BufferGeometry = ball, o?: T.MeshStandardMaterialParameters) => {
    const m = new T.InstancedMesh(geo, mat(color, { roughness: 0.42, ...o }), n)
    m.frustumCulled = false
    m.castShadow = true
    m.receiveShadow = true
    group.add(m)
    const c = new T.Color()
    return {
      m,
      set(i: number, x: number, y: number, z: number, r: number, ry = r, rz = r) {
        dummy.position.set(x, y, z)
        dummy.scale.set(r, ry, rz)
        dummy.updateMatrix()
        m.setMatrixAt(i, dummy.matrix)
      },
      tint(i: number, color: T.Color) {
        m.setColorAt(i, c.copy(color))
      },
      done() {
        m.instanceMatrix.needsUpdate = true
        if (m.instanceColor) m.instanceColor.needsUpdate = true
      },
    }
  }
  /** 플라즈마처럼 은은하게 빛나는 자리 */
  const haze = (color: string, y: number, w: number, t: number) => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')!,
      r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    r.addColorStop(0, color + 'cc')
    r.addColorStop(0.5, color + '66')
    r.addColorStop(1, color + '00')
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }))
    s.position.set(0, y, -0.6)
    s.scale.set(w, t, 1)
    group.add(s)
    return s.material
  }
  return { group, slab, swarm, haze }
}
/** 홈이 난 자리: 가운데 x와 폭 */
const GAPS = [-1.45, 1.45],
  GW = 1.15
/* 홈 사이에 남는 벽 [가운데, 폭] */
const walls = (): [number, number][] => {
  const edge = [-W / 2, ...GAPS.flatMap((g) => [g - GW / 2, g + GW / 2]), W / 2]
  return [0, 2, 4].map((i) => [(edge[i] + edge[i + 1]) / 2, edge[i + 1] - edge[i]])
}

/* 0. 녹은 실리콘 원자가 결정에 줄을 맞춰 붙어요 */
function crystal(): World {
  const k = kit(),
    nx = 13,
    nz = 6,
    ny = 9,
    gap = 0.46,
    solid = k.swarm(nx * nz * ny, 0xffffff),
    melt = k.swarm(260, 0xffffff)
  const cold = new T.Color(0xa9b6c4),
    hot = new T.Color(0xf09a4a),
    c = new T.Color()
  return {
    group: k.group,
    tags: [
      { text: '줄을 맞춘 결정', at: [3.05, 1.75, 1.1] },
      { text: '녹은 실리콘', at: [2.9, -0.6, 1.1] },
      { text: '새로 붙는 곳', at: [-2.9, 0.75, 1.1], from: 5 },
    ],
    step(s) {
      /* 결정은 위로 올라가고, 아래쪽에 한 줄씩 새로 붙어요 */
      const rows = 3 + 3.8 * E(s, 4.2, 15),
        lift = rows * gap
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx * nz; i++) {
          const id = j * nx * nz + i,
            x = ((i % nx) - (nx - 1) / 2) * gap,
            z = (Math.floor(i / nx) - (nz - 1) / 2) * gap,
            join = clamp((rows - j - h(id) * 0.9) * 2.2),
            wob = (1 - join) * 0.34
          const y = 0.9 + lift - j * gap - 0.23
          k.group.visible = true
          solid.set(
            id,
            x + wob * Math.sin(s * 5 + id),
            mix(0.45, y, join) + wob * 0.5 * Math.cos(s * 4 + id * 1.7),
            z + wob * Math.cos(s * 4.4 + id),
            join > 0 && y < 5.2 ? 0.2 * clamp(join * 4) : 0,
          )
          solid.tint(id, c.lerpColors(hot, cold, clamp((rows - j - 1) * 0.9)))
        }
      solid.done()
      for (let i = 0; i < 260; i++) {
        const a = s * (1.1 + h(i, 3)) + i
        melt.set(i, (h(i) - 0.5) * 6 + 0.16 * Math.sin(a * 2.1), -1.15 + h(i, 1) * 1.75 + 0.1 * Math.cos(a * 1.7), (h(i, 2) - 0.5) * 2.6 + 0.16 * Math.sin(a * 1.3), 0.2)
        melt.tint(i, c.lerpColors(hot, new T.Color(0xe0702a), h(i, 4)))
      }
      melt.done()
    },
  }
}
/* 1. 실리콘이 산소와 만나 산화막으로 변해요 */
function oxide(): World {
  const k = kit(),
    nx = 15,
    nz = 6,
    ny = 6,
    gap = 0.4,
    si = k.swarm(nx * nz * ny, 0xffffff),
    ox = k.swarm(nx * nz * ny, 0x6fa9e6),
    gas = k.swarm(2 * 46, BLUE)
  const from = new T.Color(SI),
    to = new T.Color(0xe7eef5),
    c = new T.Color()
  /* 두께는 처음엔 빠르게, 갈수록 느리게 */
  const grown = (s: number) => 4.3 * Math.sqrt(clamp((s - 2.6) / 12.2))
  const top = (s: number) => grown(s) * gap * 0.9
  return {
    group: k.group,
    tags: [
      { text: '산소', at: [-2.2, 3.5, 0.6], to: 10 },
      { text: '산화막', at: [3.1, 0.55, 1.1], from: 5.6 },
      { text: '실리콘', at: [3.1, -1.75, 1.1] },
    ],
    step(s) {
      const g = grown(s)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx * nz; i++) {
          const id = j * nx * nz + i,
            x = ((i % nx) - (nx - 1) / 2) * gap,
            z = (Math.floor(i / nx) - (nz - 1) / 2) * gap,
            u = clamp((g - j - h(id) * 0.8) * 1.6)
          /* 변한 줄은 부풀어서 위로 밀려 올라가요 */
          const y = -j * gap - 0.2 + Math.max(0, g - j) * gap * 0.9,
            shake = 0.02 * Math.sin(s * 9 + id * 2)
          si.set(id, x + shake, y, z, 0.18)
          si.tint(id, c.lerpColors(from, to, u))
          ox.set(id, x + gap / 2, y + gap * 0.42 * u, z + 0.06, 0.115 * u)
        }
      si.done()
      ox.done()
      const floor = -g * gap
      for (let i = 0; i < 46; i++) {
        const P = 2.6 + h(i, 4) * 1.2,
          v = ((s / P + h(i)) % 1 + 1) % 1,
          x0 = (h(i, 1) - 0.5) * 5.6,
          z0 = (h(i, 2) - 0.5) * 2.2,
          deep = i % 2 === 0
        /* 절반은 막 속을 지나 실리콘까지, 절반은 겉에서 튕겨 나가요 */
        const surf = top(s) + 0.2
        const y = deep ? mix(4.2, s > 2.4 ? floor : surf, v) : surf + 4 * Math.abs(v - 0.5) * 2,
          x = x0 + 0.5 * Math.sin(v * 6 + i),
          a = s * 3 + i
        const r = deep && v > 0.93 ? (1 - v) / 0.07 : v < 0.05 ? v / 0.05 : 1
        for (const e of [0, 1]) gas.set(2 * i + e, x + (e ? 0.1 : -0.1) * Math.cos(a), y + (e ? 0.1 : -0.1) * Math.sin(a), z0, 0.125 * r)
      }
      gas.done()
    },
  }
}
/* 2. 빛을 받은 감광막만 현상액에 녹아요 */
function photo(): World {
  const k = kit(),
    T0 = 0.85
  k.slab(0, -1.5, 0, W, 1.1, D, SI)
  k.slab(0, -0.4, 0, W, 0.4, D, OX)
  walls().forEach(([x, w]) => k.slab(x, 0, 0, w, T0, D, PR))
  const open = GAPS.map((x) => k.slab(x, 0, 0, GW, T0, D, PR)),
    beams = GAPS.map((x) => k.slab(x, T0, 0, GW, 2.1, D * 0.96, 0x8a5cf0, { transparent: true, opacity: 0.3, depthWrite: false, emissive: 0x8a5cf0, emissiveIntensity: 0.5 })),
    lamp = k.slab(0, 3.3, 0, W, 1.6, D * 0.9, 0x8a5cf0, { transparent: true, opacity: 0.16, depthWrite: false, emissive: 0x8a5cf0, emissiveIntensity: 0.5 })
  const glass = k.slab(0, 3.02, 0, W, 0.16, D, 0xcfe3f0, { transparent: true, opacity: 0.55 })
  const chrome = walls().map(([x, w]) => k.slab(x, 2.93, 0, w, 0.09, D, 0x2f363f))
  const liquid = k.slab(0, 0, 0, W - 0.02, 0.3, D - 0.02, 0x4aa7e0, { transparent: true, opacity: 0.38, depthWrite: false, roughness: 0.15 })
  const bits = k.swarm(90, 0xf0c3cd),
    was = new T.Color(PR),
    lit = new T.Color(0xf4d3da)
  return {
    group: k.group,
    tags: [
      { text: '그림판', at: [-3.05, 3.05, 1.2], to: 9.6 },
      { text: '빛', at: [GAPS[1], 2.1, 1.2], from: 1.2, to: 8.6 },
      { text: '감광막', at: [0, 0.42, 1.3] },
      { text: '산화막', at: [-2.6, -0.2, 1.3], from: 10 },
      { text: '현상액', at: [2.6, 1.3, 1.2], from: 10.6, to: 13.4 },
    ],
    step(s) {
      const on = E(s, 0.8, 1.5) * (1 - E(s, 8.2, 8.9)),
        away = E(s, 9, 10.2)
      for (const b of beams) {
        b.m.visible = on > 0.01
        ;(b.m.material as T.MeshStandardMaterial).opacity = 0.34 * on
      }
      lamp.m.visible = on > 0.01
      ;(lamp.m.material as T.MeshStandardMaterial).opacity = 0.16 * on
      glass.m.position.y = 3.1 + away * 4
      chrome.forEach((c) => (c.m.position.y = 2.975 + away * 4))
      const melt = E(s, 11, 13.6)
      open.forEach((o) => {
        ;(o.m.material as T.MeshStandardMaterial).color.lerpColors(was, lit, E(s, 3.5, 8))
        o.size(T0 * (1 - melt))
      })
      const wet = E(s, 10.2, 10.9) * (1 - E(s, 13.6, 14.5))
      liquid.size(wet * (T0 + 0.35))
      for (let i = 0; i < 90; i++) {
        const t0 = 11 + h(i) * 2.2,
          u = clamp((s - t0) / 1.5)
        bits.set(i, GAPS[i % 2] + (h(i, 1) - 0.5) * GW * (1 + u), mix(T0 * (1 - E(t0, 11, 13.6)), 1.15, E(u, 0, 0.5)), (h(i, 2) - 0.5) * D * 0.9, u > 0 && u < 1 ? 0.07 * (1 - u) + 0.02 : 0)
      }
      bits.done()
    },
  }
}
/* 3. 반응 입자가 붙고, 이온이 때려서 떼어 내요 */
function etching(): World {
  const k = kit(),
    TH = 1.5,
    MASK = 0.5
  k.slab(0, -1.1, 0, W, 1.1, D, SI)
  walls().forEach(([x, w]) => {
    k.slab(x, 0, 0, w, TH, D, OX)
    k.slab(x, TH, 0, w, MASK, D, PR)
  })
  const floor = GAPS.map((x) => k.slab(x, 0, 0, GW, TH, D, OX)),
    glow = k.haze('#9a6bff', 3.9, 9, 3.2)
  const NI = 34,
    ions = k.swarm(NI, ION, undefined, { emissive: ION, emissiveIntensity: 0.35 }),
    /* 산화막 겉에 달라붙은 반응 입자 */
    NX = 5,
    NZ = 8,
    stuck = k.swarm(2 * NX * NZ, TEAL),
    dust = k.swarm(NI * 3, DUST),
    core = k.swarm(16, 0x3c4550),
    flo = k.swarm(16 * 4, TEAL)
  const cut = (s: number) => TH * (1 - E(s, 5.4, 13.8))
  const where = (i: number) => {
    /* 셋 중 둘은 열린 곳으로, 하나는 감광막 위로 */
    const masked = i % 3 === 2
    return { masked, x: masked ? [-2.55, 0, 2.55][i % 9 === 2 ? 0 : i % 9 === 5 ? 1 : 2] + (h(i, 1) - 0.5) * 0.7 : GAPS[i % 2] + (h(i, 1) - 0.5) * (GW - 0.25), z: (h(i, 2) - 0.5) * (D - 0.3) }
  }
  return {
    group: k.group,
    tags: [
      { text: '플라즈마', at: [0, 4.1, 0], to: 5 },
      { text: '이온', at: [GAPS[1] + 0.75, 3.2, 0.6], from: 5 },
      { text: '반응 입자', at: [GAPS[0] - 0.2, 2.75, 1], from: 2.2, to: 10 },
      { text: '날아가는 조각', at: [GAPS[0] + 0.2, 3.1, 1], from: 10 },
      { text: '감광막', at: [3.05, 1.75, 1.2] },
      { text: '산화막', at: [3.05, 0.75, 1.2] },
      { text: '실리콘', at: [3.05, -0.55, 1.2] },
    ],
    step(s) {
      const y0 = cut(s)
      floor.forEach((f) => f.size(y0))
      glow.opacity = 0.35 + 0.65 * E(s, 0.4, 2)
      const fire = E(s, 4.2, 5.4) * (1 - E(s, 13.9, 14.5))
      for (let i = 0; i < NI; i++) {
        const P = 1.5,
          v = (s / P + h(i)) % 1,
          { masked, x, z } = where(i),
          hit = masked ? TH + MASK : y0,
          fall = clamp(v / 0.5),
          y = mix(4.1, hit + 0.1, fall * fall)
        ions.set(i, x, y, z, ...(fire > 0.5 && v < 0.5 ? [0.08, 0.2, 0.08] : [0, 0, 0]) as [number, number, number])
        /* 맞은 자리에서 조각이 튀어 위로 날아가요 */
        const u = clamp((v - 0.5) / 0.5)
        for (let j = 0; j < 3; j++) {
          const away = masked || fire < 0.5 || u <= 0 || y0 < 0.02
          dust.set(3 * i + j, x + (h(i, 5 + j) - 0.5) * 1.1 * u, mix(hit + 0.1, 3.9, u * (0.7 + 0.3 * h(i, 8 + j))), z + (h(i, 11 + j) - 0.5) * 0.9 * u, away ? 0 : 0.085 * (1 - 0.5 * u))
        }
      }
      ions.done()
      dust.done()
      for (let g = 0; g < 2; g++)
        for (let i = 0; i < NX * NZ; i++) {
          const id = g * NX * NZ + i,
            come = E(s, 2.6 + h(id) * 2, 3.8 + h(id) * 2),
            /* 이온에 맞으면 조각과 함께 떨어져 나갔다가 다시 붙어요 */
            v = (s / 1.5 + h(id, 2)) % 1,
            gone = fire > 0.5 && v > 0.55 && v < 0.85 ? 0 : 1,
            x = GAPS[g] + ((i % NX) - (NX - 1) / 2) * 0.215,
            z = (Math.floor(i / NX) - (NZ - 1) / 2) * 0.315
          stuck.set(id, x, mix(3.4, y0 + 0.07, come), z, y0 > 0.02 && come > 0.02 ? 0.095 * gone : 0)
        }
      stuck.done()
      /* 가스 덩어리가 플라즈마에서 쪼개져요 */
      for (let i = 0; i < 16; i++) {
        const open = E(s, 1 + h(i) * 1.6, 2.6 + h(i) * 1.6),
          x = (h(i, 1) - 0.5) * 5.6 + 0.2 * Math.sin(s * 1.3 + i),
          y = 3.55 + (h(i, 2) - 0.5) * 1.2 + 0.1 * Math.cos(s * 1.7 + i),
          z = (h(i, 3) - 0.5) * 1.8
        core.set(i, x, y, z, 0.13)
        for (let j = 0; j < 4; j++) {
          const a = (j * Math.PI) / 2 + s * 0.8 + i,
            r = mix(0.19, 0.75 + 0.35 * h(i, 6 + j), open)
          flo.set(4 * i + j, x + r * Math.cos(a), y + r * 0.6 * Math.sin(a) - 0.45 * open * h(i, 9 + j), z + r * 0.5 * Math.sin(a * 1.7), 0.1)
        }
      }
      core.done()
      flo.done()
    },
  }
}
/* 4. 가스 조각이 내려앉아 한 층씩 쌓여요 */
function deposit(): World {
  const k = kit(),
    nx = 16,
    nz = 7,
    ny = 5,
    gap = 0.37,
    n = nx * nz * ny
  k.slab(0, -1.3, 0, W, 1.3, D, SI)
  const film = k.swarm(n, 0xffffff),
    core = k.swarm(18, 0x3c4550),
    arm = k.swarm(18 * 3, 0x7f9bea),
    glow = k.haze('#9a6bff', 3.9, 9, 2.8),
    c = new T.Color(),
    a0 = new T.Color(0x7f9bea),
    a1 = new T.Color(0xa9bdf2)
  const when = (id: number, j: number) => 3 + j * 2.15 + h(id) * 2.3
  return {
    group: k.group,
    tags: [
      { text: '막의 재료 가스', at: [-2.4, 4.3, 0.6], to: 5 },
      { text: '쪼개진 조각', at: [1.6, 2.9, 0.9], from: 2.6, to: 10 },
      { text: '쌓인 막', at: [3.05, 0.7, 1.2], from: 8 },
      { text: '웨이퍼', at: [3.05, -0.7, 1.2] },
    ],
    step(s) {
      glow.opacity = 0.3 + 0.6 * E(s, 0.6, 2)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx * nz; i++) {
          const id = j * nx * nz + i,
            t0 = when(id, j),
            u = clamp((s - t0) / 1.5),
            /* 겉에 닿으면 조금 미끄러지다 자리를 잡아요 */
            land = clamp(u / 0.72),
            slip = 1 - E(u, 0.72, 1),
            x = ((i % nx) - (nx - 1) / 2) * gap + (j % 2) * gap * 0.25 + slip * (h(id, 3) - 0.5) * 1.1,
            z = (Math.floor(i / nx) - (nz - 1) / 2) * gap + slip * (h(id, 4) - 0.5) * 0.6,
            y = 0.17 + j * gap * 0.84
          film.set(id, clamp(x, -2.95, 2.95), mix(3.6, y, land * land), clamp(z, -1.25, 1.25), u > 0 ? mix(0.11, 0.2, E(u, 0.7, 1)) : 0)
          film.tint(id, c.lerpColors(a0, a1, j % 2))
        }
      film.done()
      for (let i = 0; i < 18; i++) {
        const P = 4.4,
          v = (s / P + h(i)) % 1,
          x = (h(i, 1) - 0.5) * 5.6 + 0.3 * Math.sin(v * 5 + i),
          y = mix(5.2, 3.3, v),
          z = (h(i, 2) - 0.5) * 1.8,
          open = E(v, 0.45, 0.95) * E(s, 0.8, 2),
          r = v < 0.06 ? v / 0.06 : v > 0.9 ? (1 - v) / 0.1 : 1
        core.set(i, x, y, z, 0.15 * r)
        for (let j = 0; j < 3; j++) {
          const a = (j * 2 * Math.PI) / 3 + s + i,
            q = mix(0.21, 0.8, open)
          arm.set(3 * i + j, x + q * Math.cos(a), y + q * 0.7 * Math.sin(a), z + 0.1 * Math.sin(a), 0.115 * r)
        }
      }
      core.done()
      arm.done()
    },
  }
}
/* 5. 넘친 구리를 갈아 홈 안에만 남겨요 */
function polish(): World {
  const k = kit(),
    TH = 1.2,
    n = 120
  k.slab(0, -1.3, 0, W, 1.3, D, SI)
  walls().forEach(([x, w]) => k.slab(x, 0, 0, w, TH, D, OX))
  k.slab(0, 0, 0, W, 0.12, D, OX)
  GAPS.forEach((x) => k.slab(x, 0.12, 0, GW, TH - 0.12, D, CU, { metalness: 0.45, roughness: 0.38 }))
  /* 울퉁불퉁하게 넘친 구리를 가는 띠로 나눠서, 높은 곳부터 깎아요 */
  const high = Array.from({ length: n }, (_, i) => {
    const x = (i - (n - 1) / 2) * (W / n)
    return 0.85 - 0.42 * GAPS.reduce((m, g) => m + Math.exp(-(((x - g) / 0.62) ** 2)), 0)
  })
  const over = k.swarm(n, CU, unit, { metalness: 0.45, roughness: 0.38 })
  /* 패드는 앞쪽을 잘라 내서, 갈리는 자리가 보이게 */
  const BACK = 1.55,
    zc = -D / 2 + BACK / 2,
    pad = k.slab(0, 0, zc, 9, 0.5, BACK, 0x6b7683, { roughness: 0.95 }),
    knob = k.swarm(150, 0x5d6773),
    grit = k.swarm(64, 0xffffff),
    chips = k.swarm(60, CU)
  return {
    group: k.group,
    tags: [
      { text: '넘친 구리', at: [3.05, 1.6, 1.2], to: 9 },
      { text: '패드', at: [-3.05, 2.75, 1], from: 4.8, to: 12.4 },
      { text: '연마 알갱이', at: [-1.2, 2.2, 1.3], from: 5, to: 12 },
      { text: '구리 선', at: [GAPS[1], 0.65, 1.35], from: 10.6 },
      { text: '절연막', at: [0, 0.65, 1.35], from: 10.6 },
    ],
    step(s) {
      const cap = mix(0.95, 0, E(s, 5, 12.4)),
        top = Math.min(Math.max(...high), cap)
      high.forEach((t, i) => {
        const q = Math.min(t, cap)
        over.set(i, (i - (n - 1) / 2) * (W / n), TH + q / 2, 0, q > 0.003 ? W / n + 0.004 : 0, q, D)
      })
      over.done()
      const near = E(s, 3, 4.8) * (1 - E(s, 13, 14.4)),
        y = mix(5.2, TH + top + 0.16, near),
        run = Math.max(0, s - 3) * 1.5
      pad.size(0.5, y + 0.1)
      /* 거친 밑면 */
      for (let i = 0; i < 150; i++) {
        const x = ((((h(i) * 9 + run) % 9) + 9) % 9) - 4.5
        knob.set(i, x, y + 0.1, zc + (h(i, 1) - 0.5) * BACK, 0.15, 0.09, 0.13)
      }
      knob.done()
      for (let i = 0; i < 64; i++) {
        const x = ((((h(i, 2) * W + run * 0.62) % W) + W) % W) - W / 2,
          show = E(s, 4, 4.8) * (1 - E(s, 12.8, 13.6)),
          q = Math.min(high[clamp(Math.round((x / W) * n + (n - 1) / 2), 0, n - 1)], cap)
        grit.set(i, x, TH + q + 0.085, (h(i, 3) - 0.5) * (D - 0.2), 0.085 * show)
      }
      grit.done()
      const busy = E(s, 5, 5.6) * (1 - E(s, 12.2, 12.8))
      for (let i = 0; i < 60; i++) {
        const v = (s / 1.3 + h(i, 4)) % 1
        chips.set(i, (h(i, 5) - 0.5) * 5 + v * 1.6, TH + top + 0.06 + 0.16 * Math.sin(v * 3.1), (h(i, 6) - 0.5) * D, 0.04 * busy * (1 - v))
      }
      chips.done()
    },
  }
}
/* 6. 바늘로 신호를 보내고 답을 받아요 */
function probe(): World {
  const k = kit(),
    DIE = [-1.6, 1.6]
  k.slab(0, -1.1, 0, W + 0.5, 1, D + 0.3, SI)
  const die = DIE.map((x) => k.slab(x, -0.1, 0, 2.7, 0.22, 2.3, 0x566577)),
    pads = [-0.75, 0.75]
  DIE.forEach((x) => {
    pads.forEach((p) => k.slab(x + p, 0.12, 0.45, 0.52, 0.06, 0.52, 0xe6eaee, { metalness: 0.5, roughness: 0.3 }))
    /* 두 패드를 잇는 회로 */
    k.slab(x - 0.75, 0.12, -0.35, 0.09, 0.03, 1.1, 0xc9d2db)
    k.slab(x + 0.75, 0.12, -0.35, 0.09, 0.03, 1.1, 0xc9d2db)
  })
  k.slab(DIE[0], 0.12, -0.9, 1.59, 0.03, 0.09, 0xc9d2db)
  /* 불량 칩은 회로가 끊겨 있어요 */
  k.slab(DIE[1] - 0.52, 0.12, -0.9, 0.55, 0.03, 0.09, 0xc9d2db)
  k.slab(DIE[1] + 0.52, 0.12, -0.9, 0.55, 0.03, 0.09, 0xc9d2db)
  const needles = pads.map((p) => {
    const g = new T.Group(),
      m = new T.MeshStandardMaterial({ color: 0xb9c2cb, metalness: 0.6, roughness: 0.3 }),
      tip = new T.Mesh(new T.CylinderGeometry(0.1, 0.035, 0.7, 20), m),
      rod = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 3.4, 20), m)
    tip.position.y = 0.35
    rod.position.y = 2.4
    tip.castShadow = rod.castShadow = true
    g.add(tip, rod)
    g.rotation.z = p > 0 ? -0.16 : 0.16
    k.group.add(g)
    return g
  })
  const send = k.swarm(10, ION, ball, { emissive: ION, emissiveIntensity: 0.5 }),
    back = k.swarm(10, TEAL, ball, { emissive: TEAL, emissiveIntensity: 0.4 }),
    plain = new T.Color(0x566577),
    good = new T.Color(0x35a46f),
    bad = new T.Color(0xd9503f)
  /* 신호가 지나는 길: 왼쪽 바늘 → 패드 → 회로 → 패드 → 오른쪽 바늘 */
  const trail = (cx: number, lift: number): [number, number, number][] => [
    [cx - 1.28, 3.4 + lift, 0.45],
    [cx - 0.75, 0.2 + lift, 0.45],
    [cx - 0.75, 0.2, -0.9],
    [cx + 0.75, 0.2, -0.9],
    [cx + 0.75, 0.2 + lift, 0.45],
    [cx + 1.28, 3.4 + lift, 0.45],
  ]
  const along = (pts: [number, number, number][], u: number): [number, number, number] => {
    const len = pts.slice(1).map((p, i) => Math.hypot(...p.map((n, j) => n - pts[i][j]))),
      all = len.reduce((a, b) => a + b, 0)
    let d = clamp(u) * all
    for (let i = 0; i < len.length; i++) {
      if (d <= len[i]) return pts[i].map((n, j) => mix(n, pts[i + 1][j], d / len[i])) as [number, number, number]
      d -= len[i]
    }
    return pts[pts.length - 1]
  }
  return {
    group: k.group,
    tags: [
      { text: '바늘', at: [-2.95, 2.5, 0.6], to: 9.6 },
      { text: '금속 패드', at: [DIE[0] + 0.75, 0.25, 0.8], to: 5 },
      { text: '보낸 신호', at: [-2.9, 1.4, 0.9], from: 5, to: 9.6 },
      { text: '돌아온 답', at: [-0.3, 1.6, 0.9], from: 6.2, to: 9.6 },
      { text: '합격', at: [DIE[0], 0.2, 1.3], from: 9.2 },
      { text: '불량 · 회로가 끊겼어요', at: [DIE[1], 0.2, 1.3], from: 13 },
    ],
    step(s) {
      const move = E(s, 9.9, 11),
        cx = mix(DIE[0], DIE[1], move),
        lift = 1.1 * (1 - E(s, 1.4, 3.4) * (1 - E(s, 9.3, 9.9)) - E(s, 11, 11.7))
      needles.forEach((g, i) => g.position.set(cx + pads[i], 0.18 + Math.max(0, lift), 0.45))
      const path = trail(cx, Math.max(0, lift)),
        first = E(s, 5, 5.3) * (1 - E(s, 9, 9.3)),
        second = E(s, 11.7, 12)
      for (let i = 0; i < 10; i++) {
        const u = (s * 0.42 + i / 10) % 1,
          [x, y, z] = along(path, u),
          ok = first > 0.5,
          r = ok || (second > 0.5 && u < 0.475) ? 0.135 : 0
        send.set(i, x, y, z, u < 0.5 ? r : 0)
        back.set(i, x, y, z, u >= 0.5 && ok ? r : 0)
      }
      send.done()
      back.done()
      ;(die[0].m.material as T.MeshStandardMaterial).color.lerpColors(plain, good, E(s, 8.6, 9.2))
      ;(die[1].m.material as T.MeshStandardMaterial).color.lerpColors(plain, bad, E(s, 13, 13.6))
    },
  }
}
/* 7. 칩을 기판에 붙이고 가는 선으로 이어요 */
function pack(): World {
  const k = kit(),
    PX = [-2.55, 2.55],
    PZ = [-0.85, -0.28, 0.28, 0.85]
  k.slab(0, -0.9, 0, 6.6, 0.5, 3, 0x3f8a6a)
  k.slab(0, -0.4, 0, 3.7, 0.03, 2.5, 0x2f6e54)
  PX.forEach((x) => PZ.forEach((z) => k.slab(x, -0.4, z, 0.5, 0.05, 0.3, 0xe2b64c, { metalness: 0.55, roughness: 0.32 })))
  const chip = new T.Group(),
    part = (x: number, y: number, z: number, w: number, t: number, d: number, color: number, o: T.MeshStandardMaterialParameters = {}) => {
      const m = new T.Mesh(unit, new T.MeshStandardMaterial({ color, roughness: 0.5, ...o }))
      m.scale.set(w, t, d)
      m.position.set(x, y, z)
      m.castShadow = m.receiveShadow = true
      chip.add(m)
      return m
    }
  part(0, 0.25, 0, 3.4, 0.5, 2.3, 0x66758a)
  part(0, 0.51, 0, 2.3, 0.03, 1.8, 0x8494a8)
  ;[-1.42, 1.42].forEach((x) => PZ.forEach((z) => part(x, 0.515, z, 0.3, 0.04, 0.24, 0xe2b64c, { metalness: 0.55, roughness: 0.32 })))
  k.group.add(chip)
  const glue = k.slab(0, 0, 0, 3.4, 0.2, 2.3, 0xe9a35a),
    tool = new T.Group(),
    grip = new T.Mesh(unit, new T.MeshStandardMaterial({ color: 0x3a424c, roughness: 0.6 })),
    stem = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 3, 28), new T.MeshStandardMaterial({ color: 0xaab4be, metalness: 0.5, roughness: 0.35 }))
  grip.scale.set(2.1, 0.3, 1.5)
  grip.position.y = 0.15
  stem.position.y = 1.8
  grip.castShadow = stem.castShadow = true
  tool.add(grip, stem)
  k.group.add(tool)
  const BASE = -0.37,
    THIN = 0.11
  const wires = PX.flatMap((x, i) =>
    PZ.map((z, j) => {
      const sx = i ? 1 : -1,
        y = BASE + THIN + 0.54,
        curve = new T.CatmullRomCurve3([new T.Vector3(sx * 1.42, y, z), new T.Vector3(sx * 1.55, y + 0.52, z), new T.Vector3(sx * 2.15, y + 0.28, z), new T.Vector3(x, BASE + 0.03, z)]),
        geo = new T.TubeGeometry(curve, 40, 0.032, 10),
        m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xe2b64c, metalness: 0.6, roughness: 0.28 }))
      m.castShadow = true
      k.group.add(m)
      return { m, geo, all: geo.index!.count, t0: 10.4 + (i * 4 + j) * 0.4 }
    }),
  )
  return {
    group: k.group,
    tags: [
      { text: '칩', at: [-1.75, 0.65, 1.2], to: 10 },
      { text: '접착층', at: [1.9, -0.12, 1.25], from: 3.4, to: 10 },
      { text: '기판', at: [3.1, -0.65, 1.5] },
      { text: '가는 금속 선', at: [2.35, 1.0, 0.9], from: 11 },
    ],
    step(s) {
      const down = E(s, 1, 4.6),
        squeeze = E(s, 5, 7),
        t = mix(0.24, THIN, squeeze),
        y = BASE + mix(2.1, 0, down),
        side = mix(-0.5, 0, E(s, 0.4, 2.4))
      glue.size(t, y)
      glue.m.position.x = chip.position.x = side
      glue.m.scale.x = mix(3.3, 3.56, squeeze)
      glue.m.scale.z = mix(2.2, 2.44, squeeze)
      chip.position.y = y + t
      tool.position.set(side, y + t + 0.53 + 3.6 * E(s, 8.2, 9.8), 0)
      for (const w of wires) w.geo.setDrawRange(0, Math.floor((w.all / 60) * clamp((s - w.t0) / 0.6)) * 60)
    },
  }
}
const makers = [crystal, oxide, photo, etching, deposit, polish, probe, pack]
/* 장면마다 가운데 높이와, 위아래로 다 보여야 하는 길이 */
const views: [number, number][] = [
  [1.25, 5.8], [1.05, 7], [1.6, 7], [1.65, 6.6], [1.75, 7], [1.1, 5.6], [1.15, 5.6], [0.95, 5.4],
]
/* 아래쪽 단추가 차지하는 높이 */
const FOOT = 84
/** 장면 하나를 캔버스에 그려요. 3D를 못 쓰는 기기에서는 null */
export function microStage(canvas: HTMLCanvasElement) {
  let gl: T.WebGLRenderer
  try {
    gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  const SKY = 0xe9edf1,
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.1, 60)
  gl.setClearColor(SKY)
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  scene.add(new T.HemisphereLight(0xffffff, 0xb4bec9, 2.1))
  const sun = new T.DirectionalLight(0xffffff, 2.3)
  sun.position.set(-4, 9, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 5
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 24 })
  scene.add(sun)
  const cache = new Map<number, World>()
  let now = -1,
    size = ''
  const v = new T.Vector3()
  return {
    tags: (k: number) => get(k).tags,
    draw(k: number, s: number, w: number, hgt: number, top: number) {
      const world = get(k)
      if (now !== k) {
        if (now >= 0) scene.remove(get(now).group)
        scene.add(world.group)
        now = k
      }
      const id = w + 'x' + hgt
      if (id !== size) {
        size = id
        gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (w * hgt))))
        gl.setSize(w, hgt, false)
      }
      world.step(s)
      const [mid, need] = views[k],
        tall = w / hgt,
        half = 2 * Math.tan((15 * Math.PI) / 180),
        /* 위 설명판과 아래 단추 사이에 다 들어오고, 좁은 화면에서는 좌우도 잘리지 않게 */
        r = Math.max((need * hgt) / (half * (hgt - top - FOOT)), 7.9 / (half * tall)) * (1 - 0.05 * E(s, 0, 14)),
        a = mix(0.42, 0.24, E(s, 0, 15)),
        up = 0.3
      camera.aspect = tall
      camera.position.set(r * Math.sin(a) * Math.cos(up), mid + r * Math.sin(up), r * Math.cos(a) * Math.cos(up))
      camera.lookAt(0, mid, 0)
      /* 설명판과 단추 사이 한가운데로 */
      camera.setViewOffset(w, hgt, 0, (FOOT - top) / 2, w, hgt)
      camera.updateProjectionMatrix()
      gl.render(scene, camera)
      return world.tags.map((t) => {
        v.set(...t.at).project(camera)
        return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * hgt, on: s >= (t.from ?? 0) && s < (t.to ?? 99) }
      })
    },
    dispose() {
      cache.forEach(({ group }) =>
        group.traverse((o) => {
          const m = o as T.Mesh
          if (m.geometry && m.geometry !== unit && m.geometry !== ball) m.geometry.dispose()
          if (m.material) ([m.material].flat() as T.Material[]).forEach((x) => x.dispose())
        }),
      )
      gl.dispose()
      gl.forceContextLoss()
    },
  }
  function get(k: number) {
    let w = cache.get(k)
    if (!w) cache.set(k, (w = makers[k]()))
    return w
  }
}
