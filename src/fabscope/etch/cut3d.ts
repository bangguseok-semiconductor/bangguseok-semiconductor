import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
/* 잘라 놓은 재료 블록. 자른 면(z=0)은 늘 정면이라 그 위에 얹는 글씨와 선이 2D 좌표 그대로 맞고,
   뒤로 물러난 윗면과 구멍 안쪽이 비스듬히 보여요. 그리는 기계 하나로 그려서 여러 그림판에 옮겨 담아요 */
/** 구멍: 가운데 x, 높이 y에서의 반지름, 바닥의 y */
export type Hole = { x: number; r: (y: number) => number; end: number }
export type Cut = {
  view: [x: number, y: number, w: number, h: number]
  /** 위에서부터 감광막 · 산화막 · 실리콘이 시작하는 y */
  mask: number
  top: number
  base: number
  low: number
  holes: Hole[]
  /** 감광막 모서리가 닳은 [가로, 세로] */
  facet?: [number, number]
  /** 벽에 붙은 막의 두께와 종류 */
  coat?: { t: number; kind: 'film' | 'crumb' }
  /** 구멍을 채운 금속(0~1), 위에 덮인 금속 두께, 위쪽 배선 */
  metal?: number
  over?: number
  wire?: number
  /** 금속 속 빈자리 */
  gap?: { x: number; y: number; rx: number; ry: number }
  /** 구멍 아래의 회로 */
  pads?: number
  /** 실리콘만 깎는 그림 */
  bare?: boolean
  /** 블록의 두께 */
  back?: number
}
const SLANT = 0.3,
  LIFT = 0.46
type Name = 'resist' | 'oxide' | 'si' | 'metal' | 'crumb' | 'film' | 'pad' | 'dark'
/* 실제 재료에 가까운 색: 감광막은 호박색으로 비치고, 산화막은 유리, 실리콘은 거울 같은 짙은 회색이에요.
   구멍 아래의 회로만 알아보기 쉽게 옅은 청록을 섞었어요 */
const paint: Record<Name, [color: number, metal: number, rough: number, clear: number]> = {
  resist: [0xa4501f, 0, 0.3, 0.35],
  oxide: [0xbfd6db, 0, 0.16, 0.6],
  si: [0x6b727b, 0.45, 0.3, 0.3],
  metal: [0xd6d8da, 1, 0.3, 0],
  crumb: [0x4a3a30, 0, 0.45, 0.4],
  film: [0x6a5240, 0, 0.35, 0.5],
  pad: [0x5b8583, 0.5, 0.34, 0],
  dark: [0x101317, 0, 0.8, 0],
}
/* 자른 면의 아주 고운 결 */
function grain(fade = false) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!,
    d = g.createImageData(256, 256)
  let s = 7
  for (let i = 0; i < 65536; i++) {
    s = (s * 16807) % 2147483647
    const v = (fade ? 250 - 62 * ((i >> 8) / 255) + 7 * Math.sin((i >> 8) / 40 + ((i & 255) * Math.PI) / 128) : 238) + (s % (fade ? 9 : 18))
    d.data.set([v, v, v, 255], i * 4)
  }
  g.putImageData(d, 0, 0)
  const t = new T.CanvasTexture(c)
  t.wrapS = T.RepeatWrapping
  t.wrapT = fade ? T.ClampToEdgeWrapping : T.RepeatWrapping
  t.colorSpace = T.SRGBColorSpace
  return t
}
class Studio {
  gl: T.WebGLRenderer
  scene = new T.Scene()
  cam = new T.Camera()
  mats = {} as Record<Name, T.MeshPhysicalMaterial>
  /** 자른 면: 거칠게 잘려 빛을 덜 튕겨요 */
  cuts = {} as Record<Name, T.MeshPhysicalMaterial>
  constructor() {
    const gl = (this.gl = new T.WebGLRenderer({ antialias: true, alpha: true }))
    gl.toneMapping = T.NeutralToneMapping
    gl.toneMappingExposure = 1.02
    gl.shadowMap.enabled = true
    gl.shadowMap.type = T.PCFSoftShadowMap
    const pm = new T.PMREMGenerator(gl)
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture
    this.scene.environmentIntensity = 0.55
    const sun = new T.DirectionalLight(0xffffff, 2.5)
    sun.position.set(-170, 420, 330)
    sun.target.position.set(300, -200, -40)
    sun.position.add(new T.Vector3(300, 0, 0))
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.radius = 5
    sun.shadow.normalBias = 1.2
    Object.assign(sun.shadow.camera, { left: -420, right: 420, top: 360, bottom: -360, near: 1, far: 1400 })
    const fill = new T.DirectionalLight(0xe8efff, 0.55)
    fill.position.set(200, 60, 400)
    this.scene.add(sun, sun.target, fill)
    const map = grain(),
      fade = grain(true)
    for (const [n, [color, metalness, roughness, clearcoat]] of Object.entries(paint)) this.mats[n as Name] = new T.MeshPhysicalMaterial({ color, metalness, roughness, clearcoat, clearcoatRoughness: 0.25, map, vertexColors: true, side: T.DoubleSide })
    for (const n of Object.keys(paint) as Name[]) {
      const m = (this.cuts[n] = this.mats[n].clone())
      m.map = fade
      m.clearcoat = 0
      m.roughness = n === 'metal' ? 0.42 : n === 'si' ? 0.36 : n === 'oxide' || n === 'resist' ? 0.16 : 0.6
      if (n === 'oxide' || n === 'resist') {
        m.transparent = true
        m.opacity = n === 'oxide' ? 0.62 : 0.8
        m.depthWrite = false
        m.clearcoat = 0.6
      }
    }
    /* 비스듬히 내려다보는 눈. 정면으로 계산하면 윗면이 어두워져요 */
    const look = T.ShaderChunk.lights_fragment_begin.replace('vec3( 0, 0, 1 )', `normalize( vec3( ${-SLANT}, ${LIFT}, 1.0 ) )`)
    for (const m of [...Object.values(this.mats), ...Object.values(this.cuts)]) m.onBeforeCompile = (q) => { q.fragmentShader = q.fragmentShader.replace('#include <lights_fragment_begin>', look) }
    this.cam.matrixAutoUpdate = false
    ;(this.cam as unknown as { isOrthographicCamera: boolean }).isOrthographicCamera = true
  }
  draw(out: HTMLCanvasElement, c: Cut) {
    const [vx, vy, vw, vh] = c.view,
      w = out.width,
      h = out.height
    this.gl.setPixelRatio(1)
    this.gl.setSize(w, h, false)
    /* 화면 = 자른 면의 좌표 + 뒤로 간 만큼 오른쪽 위로 */
    const a = 2 / vw,
      b = 2 / vh
    this.cam.projectionMatrix.set(a, 0, -a * SLANT, -1 - a * vx, 0, b, -b * LIFT, 1 + b * vy, 0, 0, -0.004, 0, 0, 0, 0, 1)
    this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert()
    const model = build(c, this.mats, this.cuts)
    this.scene.add(model)
    this.gl.setClearColor(0, 0)
    this.gl.render(this.scene, this.cam)
    this.scene.remove(model)
    model.traverse((o) => (o as T.Mesh).geometry?.dispose())
    const g = out.getContext('2d')!
    g.clearRect(0, 0, w, h)
    g.drawImage(this.gl.domElement, 0, 0)
  }
}
type P = [number, number]
function build(c: Cut, mats: Studio['mats'], cuts: Studio['mats']) {
  const root = new T.Group(),
    L = -140,
    R = 740,
    BACK = c.back ?? 110,
    N = 40
  const mesh = (pos: number[], nor: number[], col: number[], index: number[], m: Name, cut = false) => {
    if (!index.length) return
    /* 삼각형이 도는 방향을 법선에 맞춰요 */
    const A = new T.Vector3(),
      B = new T.Vector3(),
      C = new T.Vector3()
    for (let i = 0; i < index.length; i += 3) {
      const [p, q, r] = index.slice(i, i + 3)
      A.fromArray(pos, p * 3)
      B.fromArray(pos, q * 3).sub(A)
      C.fromArray(pos, r * 3).sub(A)
      if (B.cross(C).dot(A.fromArray(nor, p * 3)) < 0) [index[i + 1], index[i + 2]] = [r, q]
    }
    const g = new T.BufferGeometry(),
      uv: number[] = []
    for (let i = 0; i < pos.length; i += 3) cut ? uv.push(pos[i] / 190, 1 - (-pos[i + 1] - c.mask) / (c.low - c.mask)) : uv.push((pos[i] + pos[i + 2]) / 190, (pos[i + 1] + pos[i + 2] * 0.6) / 190)
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(index)
    const q = new T.Mesh(g, (cut ? cuts : mats)[m])
    q.castShadow = q.receiveShadow = true
    root.add(q)
  }
  /* 2D 다각형을 자른 면에 */
  const face = (pts: P[], m: Name, z = 0, holes: P[][] = [], shade = 1) => {
    const v = pts.map(([x, y]) => new T.Vector2(x, -y)),
      inner = holes.map((q) => q.map(([x, y]) => new T.Vector2(x, -y))),
      tri = T.ShapeUtils.triangulateShape(v, inner),
      all = [...v, ...inner.flat()]
    mesh(all.flatMap((p) => [p.x, p.y, z]), all.flatMap(() => [0, 0, 1]), all.flatMap(() => [shade, shade, shade]), tri.flat(), m, true)
  }
  /* 윗면: 반원만큼 파인 판 */
  const lid = (y: number, cuts: [x: number, r: number][], m: Name, x0 = L, x1 = R) => {
    const out: T.Vector2[] = [new T.Vector2(x0, 0)]
    for (const [x, r] of cuts) for (let i = 0; i <= N; i++) out.push(new T.Vector2(x - r * Math.cos((Math.PI * i) / N), r * Math.sin((Math.PI * i) / N)))
    out.push(new T.Vector2(x1, 0), new T.Vector2(x1, BACK), new T.Vector2(x0, BACK))
    const tri = T.ShapeUtils.triangulateShape(out, [])
    mesh(out.flatMap((p) => [p.x, -y, -p.y]), out.flatMap(() => [0, 1, 0]), out.flatMap(() => (m === 'resist' ? [0.62, 0.62, 0.62] : [0.92, 0.92, 0.92])), tri.flat(), m)
  }
  const disc = (x: number, y: number, r: number, m: Name, shade = 0.8, bump?: (a: number, u: number) => number) => {
    const pos: number[] = [],
      nor: number[] = [],
      col: number[] = [],
      ix: number[] = [],
      K = 10
    for (let j = 0; j <= K; j++)
      for (let i = 0; i <= N; i++) {
        const a = (Math.PI * i) / N,
          u = j / K
        pos.push(x + r * u * Math.cos(a), -y + (bump?.(a, u) ?? 0), -r * u * Math.sin(a))
        nor.push(0, 1, 0)
        const s = shade * (1 - 0.35 * u ** 3)
        col.push(s, s, s)
        if (j < K && i < N) {
          const k = j * (N + 1) + i
          ix.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1)
        }
      }
    mesh(pos, nor, col, ix, m)
  }
  /* 구멍의 뒤쪽 반. 깊을수록 어두워요 */
  const well = (q: Hole, y0: number, y1: number, m: Name, from = y0, span = 1, r = (y: number, _a: number) => q.r(y)) => {
    if (y1 - y0 < 0.3) return
    const rows = 26,
      pos: number[] = [],
      nor: number[] = [],
      col: number[] = [],
      ix: number[] = []
    for (let j = 0; j <= rows; j++) {
      const y = y0 + ((y1 - y0) * j) / rows
      for (let i = 0; i <= N; i++) {
        const a = (Math.PI * i) / N,
          k = r(y, a),
          slope = (r(y + 1, a) - r(y - 1, a)) / 2,
          s = (m === 'oxide' ? 0.66 : 0.9) - 0.42 * Math.min(1, Math.max(0, (y - from) / span)) - 0.12 * Math.sin(a)
        pos.push(q.x + k * Math.cos(a), -y, -k * Math.sin(a))
        const turn = (r(y, a + 0.05) - r(y, a - 0.05)) / 0.1 / Math.max(6, k),
            n = new T.Vector3(-Math.cos(a) - turn * Math.sin(a), -slope, Math.sin(a) - turn * Math.cos(a)).normalize()
        nor.push(n.x, n.y, n.z)
        col.push(s, s, s)
        if (j < rows && i < N) {
          const t = j * (N + 1) + i
          ix.push(t, t + 1, t + N + 1, t + 1, t + N + 2, t + N + 1)
        }
      }
    }
    mesh(pos, nor, col, ix, m)
  }
  const walls = (q: Hole, y0: number, y1: number, e: number): P[] => Array.from({ length: 25 }, (_, i) => { const y = y0 + ((y1 - y0) * i) / 24; return [q.x + e * q.r(y), y] as P })
  /* 한 층의 자른 면: 구멍 자리를 파낸 띠 */
  const layer = (y0: number, y1: number, m: Name, r?: (q: Hole, y: number) => number) => {
    const open = c.holes.filter((q) => q.end > y0 + 0.3),
      pick = (q: Hole): Hole => (r ? { ...q, r: (y) => r(q, y) } : q)
    const thru = open.filter((q) => q.end >= y1 - 0.01)
    if (thru.length === open.length && open.length) {
      /* 다 뚫린 층은 토막으로 나눠 그려요 */
      const edge: (Hole | null)[] = [null, ...open, null]
      for (let i = 0; i < edge.length - 1; i++) {
        const a = edge[i],
          b = edge[i + 1]
        face([...(a ? walls(pick(a), y0, y1, 1) : [[L, y0], [L, y1]] as P[]), ...(b ? walls(pick(b), y0, y1, -1).reverse() : [[R, y1], [R, y0]] as P[])], m)
      }
      return
    }
    const pts: P[] = [[L, y0]]
    for (const q of open) {
      const end = Math.min(q.end, y1 - 0.4)
      pts.push(...walls(pick(q), y0, end, -1), ...walls(pick(q), y0, end, 1).reverse())
    }
    pts.push([R, y0], [R, y1], [L, y1])
    face(pts, m)
  }
  const plane = (y0: number, y1: number, m: Name, shade: number) => mesh([L, -y0, -BACK, R, -y0, -BACK, R, -y1, -BACK, L, -y1, -BACK], [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], [...Array(6).fill(shade), ...Array(6).fill(shade * 0.8)], [0, 1, 2, 0, 2, 3], m)
  const rim = (y: number, m: Name, r: (q: Hole) => number) => {
    let x = L
    for (const q of [...c.holes, null]) {
      const to = q ? q.x - r(q) : R
      face([[x, y], [to, y], [to, y + 1.8], [x, y + 1.8]], m, 0.5, [], 1.9)
      if (q) x = q.x + r(q)
    }
  }
  const deep = Math.max(1, c.low - c.mask),
    hasMask = c.top - c.mask > 0.5,
    film: Name = c.bare ? 'si' : 'oxide',
    [fx, fy] = c.facet ?? [0, 0]
  /* 실리콘 */
  if (!c.bare) {
    layer(c.base, c.low, 'si')
    for (const q of c.holes) if (q.end > c.base + 0.3) well(q, c.base, q.end, 'si', c.mask, deep)
  }
  /* 유리 같은 막 너머로 보이는 바닥과 뒷면 */
  if (!c.bare) {
    lid(c.base, c.holes.map((q) => [q.x, q.end > c.base + 0.3 ? q.r(c.base) : 0.01]), 'si')
    plane(c.top, c.base, 'oxide', 0.8)
  }
  if (c.top - c.mask > 0.5) plane(c.mask, c.top, 'resist', 0.75)
  /* 깎는 막 */
  const bottom = c.bare ? c.low : c.base
  layer(c.top, bottom, film)
  for (const q of c.holes) {
    if (q.end <= c.top + 0.3) continue
    well(q, c.top, Math.min(q.end, bottom), film, c.mask, deep)
    disc(q.x, q.end, q.r(q.end), q.end >= c.base - 0.5 || c.bare ? 'si' : film, 0.62)
  }
  if (!c.over || c.over < 1) lid(c.top, c.holes.map((q) => [q.x, q.end > c.top + 0.3 ? q.r(c.top) : 0.01]), film)
  if (!hasMask && !c.over && !c.wire) rim(c.top, film, (q) => (q.end > c.top + 0.3 ? q.r(c.top) : 0))
  /* 구멍 아래의 회로 */
  if (c.pads)
    for (const q of c.holes) {
      const y = c.base,
        x = q.x,
        k = c.pads
      face([[x - k, y + 0.4], [x + k, y + 0.4], [x + k - 5, y + 20], [x + k - 26, y + 32], [x - k + 26, y + 32], [x - k + 5, y + 20]], 'pad', 0.4)
      disc(x, y + 0.2, q.end > c.base - 1 ? q.r(c.base) : 0.1, 'pad', 0.8)
    }
  /* 감광막: 위쪽 모서리가 닳으면 구멍이 나팔처럼 벌어져요 */
  if (hasMask) {
    const wide = (q: Hole, y: number) => q.r(c.top) + fx * Math.max(0, 1 - (y - c.mask) / Math.max(1, fy))
    const save = c.holes
    c = { ...c, holes: save.map((q) => ({ ...q, end: Math.max(q.end, c.top) })) }
    layer(c.mask, c.top, 'resist', wide)
    for (const q of c.holes) well(q, c.mask, c.top, 'resist', c.mask, deep, (y) => wide(q, y))
    lid(c.mask, c.holes.map((q) => [q.x, wide(q, c.mask)]), 'resist')
    rim(c.mask, 'resist', (q) => wide(q, c.mask))
    c = { ...c, holes: save }
  }
  /* 벽에 붙은 막 · 찌꺼기 */
  if (c.coat && c.coat.t > 0.2)
    for (const q of c.holes) {
      if (q.end < c.top + 4) continue
      const { t, kind } = c.coat,
        rough = kind === 'crumb' ? 1 : 0,
        th = (y: number, a: number) => t * (1 + rough * (0.45 * Math.sin(y * 0.15 + q.x) * Math.cos(a * 4) + 0.3 * Math.sin(y * 0.09 + 2) * Math.cos(a * 7 + 1) + 0.15 * Math.sin(y * 0.31) * Math.cos(a * 11))),
        y0 = c.top + 0.5,
        y1 = q.end - 0.5,
        ys = Array.from({ length: 49 }, (_, i) => y0 + ((y1 - y0) * i) / 48)
      for (const e of [-1, 1]) face([...ys.map((y) => [q.x + e * q.r(y), y] as P), ...[...ys].reverse().map((y) => [q.x + e * (q.r(y) - th(y, e > 0 ? 0 : Math.PI)), y] as P)], kind, 0.5)
      well(q, y0, y1, kind, c.mask, deep, (y, a) => q.r(y) - th(y, a))
      const rb = q.r(q.end) - 1,
        hump = (x: number) => (kind === 'crumb' ? t * (1.1 + 0.35 * Math.sin(x * 0.12 + q.x) + 0.15 * Math.sin(x * 0.27)) : t * 0.5),
        xs = Array.from({ length: 31 }, (_, i) => -rb + (2 * rb * i) / 30)
      if (kind === 'crumb') {
        face([...xs.map((x) => [q.x + x, q.end - hump(x)] as P), [q.x + rb, q.end], [q.x - rb, q.end]], kind, 0.6)
        disc(q.x, q.end, rb, kind, 0.85, (a, u) => hump(rb * u * Math.cos(a)) * (1 - 0.3 * Math.sin(a)))
      }
    }
  /* 금속 */
  if (c.metal && c.metal > 0.01)
    for (const q of c.holes) {
      const y0 = q.end - (q.end - c.top) * c.metal,
        r = (y: number) => q.r(y) - (c.coat?.t ?? 0) * 0.6,
        H: Hole = { ...q, r },
        hole = c.gap && Math.abs(c.gap.x - q.x) < 20 && c.gap.rx > 1 ? [Array.from({ length: 32 }, (_, i) => [c.gap!.x + c.gap!.rx * Math.cos((i * Math.PI) / 16), c.gap!.y + c.gap!.ry * Math.sin((i * Math.PI) / 16)] as P)] : []
      face([...walls(H, y0, q.end, -1), ...walls(H, y0, q.end, 1).reverse()], 'metal', 0.8, hole)
      if (hole.length) {
        face(hole[0], 'dark', -6)
      }
      if (c.metal < 0.99) disc(q.x, y0, r(y0), 'metal', 1)
    }
  const slab = (x0: number, x1: number, y0: number, y1: number) => {
    face([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 'metal', 0.8)
    lid(y0, [], 'metal', x0, x1)
    /* 오른쪽 옆면 */
    mesh([x1, -y0, 0, x1, -y0, -BACK, x1, -y1, -BACK, x1, -y1, 0], [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0], Array(12).fill(0.7), [0, 1, 2, 0, 2, 3], 'metal')
  }
  if (c.over && c.over > 0.5) slab(L, R, c.top - c.over, c.top)
  if (c.wire && c.wire > 0.5) for (const q of c.holes) slab(q.x - 88, q.x + 88, c.top - c.wire, c.top)
  return root
}
let studio: Studio | null | undefined
/** 그림판에 그려요. 3D를 못 쓰는 기기면 false */
export function paintCut(out: HTMLCanvasElement, c: Cut) {
  if (studio === undefined)
    try {
      studio = new Studio()
    } catch {
      studio = null
    }
  if (!studio) return false
  studio.draw(out, c)
  return true
}
