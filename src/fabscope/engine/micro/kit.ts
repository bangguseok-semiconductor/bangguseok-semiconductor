/* '웨이퍼 속 크게 보기'의 재료 상자: 질감 · 모양 · 여러 개를 한 번에 그리는 도구.
   그림 파일 없이 모두 코드로 만들어요 */
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export type V3 = [number, number, number]
/** 이름표. from~to초 사이에만 보여요 */
/** line: 이름표를 대상에서 띄우고 짧은 선으로 이어요. 위로 띄우면 1, 아래로 띄우면 -1 */
export type Tag = { text: string; at: V3 | ((s: number) => V3); from: number; to: number; line?: 1 | -1 }
/** 카메라: 시각, 보는 곳, 거리, 옆으로 도는 각, 내려다보는 각 */
export type Shot = [t: number, at: V3, far: number, turn: number, down: number]
export type World = {
  group: T.Group
  step: (s: number) => void
  tags: Tag[]
  shots: Shot[]
  sky: { top: string; mid: string; low: string; glow?: string }
  /** 안개: 시작 거리와 끝 거리 */
  fog: [number, number]
  /** 위에서 비추는 빛 색 */
  key: number
  fill: number
}
export const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n))
export const E = (s: number, a: number, b: number) => {
  const u = clamp((s - a) / (b - a))
  return u * u * (3 - 2 * u)
}
export const mix = (a: number, b: number, u: number) => a + (b - a) * u
/* 늘 같은 값이 나오고, 한쪽에 몰리지 않는 흩뿌리기 */
const STEPS = [0.61803, 0.75488, 0.56984, 0.8191, 0.67104, 0.54971, 0.85667, 0.73391, 0.62877, 0.79237, 0.58813, 0.70711]
export const h = (i: number, n = 0) => {
  const v = (i + 1) * STEPS[n % STEPS.length] + n * 0.3719
  return v - Math.floor(v)
}
/* 겉면의 아주 작은 요철 */
let grain: T.CanvasTexture | null = null
const rough = () => {
  if (grain) return grain
  const n = 256,
    c = document.createElement('canvas')
  c.width = c.height = n
  const g = c.getContext('2d')!,
    d = g.createImageData(n, n)
  let r = 7
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  /* 크기가 다른 무늬를 겹쳐서 */
  const lay = [32, 8, 2].map((cell) => {
    const m = n / cell,
      v = Float32Array.from({ length: m * m }, rnd)
    return (x: number, y: number) => {
      const fx = x / cell,
        fy = y / cell,
        i = Math.floor(fx),
        j = Math.floor(fy),
        u = fx - i,
        w = fy - j,
        at = (a: number, b: number) => v[((b % m) * m + (a % m)) | 0]
      return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), w)
    }
  })
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const v = 255 * (0.45 * lay[0](x, y) + 0.33 * lay[1](x, y) + 0.22 * lay[2](x, y)),
        i = 4 * (y * n + x)
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v
      d.data[i + 3] = 255
    }
  g.putImageData(d, 0, 0)
  grain = new T.CanvasTexture(c)
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.repeat.set(0.35, 0.35)
  return grain
}
/** 가장자리가 은은하게 빛나는 재질. 유리·수지처럼 속이 비치는 느낌을 내요 */
export function glaze(color: number, o: T.MeshPhysicalMaterialParameters & { rim?: number; rimColor?: number; flat?: boolean } = {}) {
  const { rim = 0, rimColor = 0xffffff, flat = false, ...rest } = o
  const m = new T.MeshPhysicalMaterial({ color, roughness: 0.35, metalness: 0, ...(flat ? {} : { bumpMap: rough(), bumpScale: 0.6 }), ...rest })
  if (rim) {
    const c = new T.Color(rimColor)
    m.onBeforeCompile = (s) => {
      s.uniforms.rimC = { value: c }
      s.uniforms.rimK = { value: rim }
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 rimC; uniform float rimK;')
        .replace('#include <opaque_fragment>', 'outgoingLight += rimC * rimK * pow(1.0 - saturate(dot(normalize(normal), normalize(vViewPosition))), 2.6);\n#include <opaque_fragment>')
    }
    m.customProgramCacheKey = () => 'rim'
  }
  return m
}
export const looks = {
  silicon: () => glaze(0x66758c, { metalness: 0.45, roughness: 0.36, rim: 0.18, rimColor: 0x9fb4d8 }),
  oxide: () => glaze(0x9fc3e6, { roughness: 0.16, clearcoat: 0.7, clearcoatRoughness: 0.2, rim: 0.5, rimColor: 0xbfe0ff }),
  resist: () => glaze(0xd1385f, { roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.2, rim: 0.5, rimColor: 0xff8fae, flat: true }),
  copper: () => glaze(0xe8823f, { metalness: 0.55, roughness: 0.32, rim: 0.25, rimColor: 0xffc49a }),
  gold: () => glaze(0xffc65c, { metalness: 0.9, roughness: 0.28, flat: true }),
  steel: () => glaze(0xc9d2de, { metalness: 0.8, roughness: 0.3, flat: true, rim: 0.25, rimColor: 0xe6eefb }),
  atom: (color: number, rim = 0.5) => glaze(color, { roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.18, rim, rimColor: color, flat: true }),
}
const fine = new T.SphereGeometry(1, 24, 16),
  plain = new T.SphereGeometry(1, 14, 10),
  rod = new T.CylinderGeometry(1, 1, 1, 10, 1, true)
/* 아래는 밝고 위로 갈수록 사라지는 꼬리 */
const tail = (() => {
  const g = new T.CylinderGeometry(0.12, 1, 1, 12, 1, true),
    p = g.attributes.position,
    c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const v = p.getY(i) < 0 ? 1 : 0
    c.set([v, v, v], i * 3)
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3))
  g.translate(0, 0.5, 0)
  return g
})()
export function kit() {
  const group = new T.Group()
  const put = (g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(g, m)
    o.position.set(x, y, z)
    o.castShadow = o.receiveShadow = true
    group.add(o)
    return o
  }
  /** 모서리가 둥근 상자. y는 밑면 */
  const block = (x: number, y: number, z: number, w: number, t: number, d: number, m: T.Material, r = 0.05) => put(new RoundedBoxGeometry(w, t, d, 3, Math.min(r, t / 2.1, w / 2.1)), m, x, y + t / 2, z)
  /** 앞에서 본 모양을 뒤로 길게 밀어낸 판. front가 잘린 앞면의 z */
  const extrude = (shape: T.Shape, depth: number, m: T.Material, front = 0, bevel = 0) => {
    const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 40 })
    g.translate(0, 0, front - depth)
    return put(g, m)
  }
  /** 위에서 본 모양(x, 뒤쪽 거리)에 두께를 준 판. y는 밑면, 앞면은 z=0 */
  const plate = (shape: T.Shape, y: number, t: number, m: T.Material, bevel = 0.05) => {
    const g = new T.ExtrudeGeometry(shape, { depth: t - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 48 })
    g.translate(0, 0, bevel)
    g.rotateX(-Math.PI / 2)
    return put(g, m, 0, y, 0)
  }
  /** 같은 모양 여러 개 */
  const swarm = (n: number, m: T.Material, kind: 'fine' | 'plain' | 'rod' | 'tail' = 'fine') => {
    const o = new T.InstancedMesh({ fine, plain, rod, tail }[kind], m, n),
      a = o.instanceMatrix.array as Float32Array
    o.frustumCulled = false
    const lit = kind === 'tail' || (m as T.MeshBasicMaterial).isMeshBasicMaterial
    o.castShadow = o.receiveShadow = !lit
    o.userData.air = lit
    a.fill(0)
    for (let i = 0; i < n; i++) a[16 * i + 15] = 1
    group.add(o)
    const c = new T.Color()
    return {
      o,
      set(i: number, x: number, y: number, z: number, r: number, ry = r) {
        const k = 16 * i
        a[k] = a[k + 10] = r
        a[k + 5] = r ? ry : 0
        a[k + 1] = a[k + 2] = a[k + 4] = a[k + 6] = a[k + 8] = a[k + 9] = 0
        a[k + 12] = x
        a[k + 13] = y
        a[k + 14] = z
      },
      /** 두 점을 잇는 막대(rod) */
      link(i: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number) {
        const k = 16 * i,
          dx = bx - ax,
          dy = by - ay,
          dz = bz - az,
          L = Math.hypot(dx, dy, dz) || 1e-6,
          flat = Math.hypot(dx, dz),
          ux = flat > 1e-4 ? dz / flat : 1,
          uz = flat > 1e-4 ? -dx / flat : 0
        /* u × d */
        const vx = (0 * dz - uz * dy) / L,
          vy = (uz * dx - ux * dz) / L,
          vz = (ux * dy - 0 * dx) / L
        a[k] = ux * r
        a[k + 1] = 0
        a[k + 2] = uz * r
        a[k + 4] = r ? dx : 0
        a[k + 5] = r ? dy : 0
        a[k + 6] = r ? dz : 0
        a[k + 8] = vx * r
        a[k + 9] = vy * r
        a[k + 10] = vz * r
        a[k + 12] = (ax + bx) / 2
        a[k + 13] = (ay + by) / 2
        a[k + 14] = (az + bz) / 2
      },
      tint(i: number, color: T.Color, gain = 1) {
        o.setColorAt(i, c.copy(color).multiplyScalar(gain))
      },
      done() {
        o.instanceMatrix.needsUpdate = true
        if (o.instanceColor) o.instanceColor.needsUpdate = true
      },
    }
  }
  /** 스스로 빛나는 재질. gain이 1보다 크면 주위로 번져요 */
  const light = (color: number, gain = 2, o: T.MeshBasicMaterialParameters = {}) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(gain), fog: false, ...o })
  const trail = (color: number, gain = 1) => light(color, gain, { vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide })
  /** 부드러운 빛 덩어리 */
  const puff = (color: number, x: number, y: number, z: number, w: number, t: number, opacity: number) => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: soft(), color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity, fog: false }))
    s.position.set(x, y, z)
    s.scale.set(w, t, 1)
    s.userData.air = true
    group.add(s)
    return s
  }
  const lamp = (color: number, reach: number) => {
    const l = new T.PointLight(color, 0, reach, 1.6)
    group.add(l)
    return l
  }
  return { group, put, block, extrude, plate, swarm, light, trail, puff, lamp }
}
let blob: T.CanvasTexture | null = null
const soft = () => {
  if (blob) return blob
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!,
    r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let i = 0; i <= 8; i++) r.addColorStop(i / 8, `rgba(255,255,255,${(1 - E(i / 8, 0, 1)) ** 1.4})`)
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return (blob = new T.CanvasTexture(c))
}
/** 여러 재질이 함께 쓰는 모양은 지우지 않아요 */
export const shared = new Set<T.BufferGeometry>([fine, plain, rod, tail])
/** 구멍이 뚫린 판의 모양. 앞줄 구멍은 반으로 잘려 속이 보여요 */
export function holed(W: number, D: number, holes: [x: number, back: number, r: number][]) {
  const s = new T.Shape(),
    front = holes.filter((o) => o[1] === 0).sort((a, b) => a[0] - b[0])
  s.moveTo(-W, 0)
  for (const [x, , r] of front) {
    s.lineTo(x - r, 0)
    s.absarc(x, 0, r, Math.PI, 0, true)
  }
  s.lineTo(W, 0)
  s.lineTo(W, D)
  s.lineTo(-W, D)
  s.closePath()
  for (const [x, d, r] of holes)
    if (d > 0) {
      const p = new T.Path()
      p.absarc(x, d, r, 0, 2 * Math.PI, true)
      s.holes.push(p)
    }
  return s
}
